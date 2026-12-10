import fs from 'node:fs';
import path from 'node:path';
import type { StatsChunk } from '@rspack/core';

const androidResourceRegExp =
  /^(drawable|raw|font)(?:-[^/]+)?\/([^/]+)\.[^/.]+$/;

const iosAssetCatalogName = 'RNAssets.xcassets';

// Images React Native 0.88+ loads from the asset catalog when the app enables
// `RCTUseAssetCatalog`: PNG and JPEG files under `assets/`. Captures the path
// without the `assets/` prefix, the optional scale and the extension.
const iosCatalogImageRegExp =
  /^assets\/(.+?)(?:@(\d+(?:\.\d+)?)x)?\.(png|jpe?g)$/;

// Scales an image set holds, as in the React Native CLI (`assetCatalogIOS`).
const iosCatalogScales = [1, 2, 3];

interface IosCatalogImage {
  // Emitted asset path, e.g. `assets/src/logo@2x.png`.
  asset: string;
  // The image this file is a rendition of, e.g. `src/logo.png`.
  image: string;
  // Image set name, e.g. `src_logo`.
  name: string;
  source: string;
  scale: number;
  extension: string;
}

// Image set name React Native looks the image up by at runtime
// (`RCTAssetCatalogNameForURL`): the path in precomposed (NFC) form, with `/`
// encoded as `_`, A-Z lowercased and any other character outside a-z, 0-9 and
// `_` dropped. For ASCII paths this is `getAndroidResourceIdentifier` from
// `@react-native/asset-utils`, which the React Native CLI names image sets with.
function getIosCatalogImageSetName(assetPath: string) {
  return assetPath
    .normalize('NFC')
    .replace(/\//g, '_')
    .replace(/[A-Z]/g, (char) => char.toLowerCase())
    .replace(/[^a-z0-9_]/g, '');
}

// Keeps the 1x/2x/3x renditions. An image without any of them gets its next
// larger (or largest) variant as a single rendition, as in the React Native CLI
// (`getCatalogImages`); `fallback` is that variant, so the caller can warn.
function selectIosCatalogImages(images: IosCatalogImage[]): {
  renditions: IosCatalogImage[];
  fallback?: IosCatalogImage;
} {
  const sorted = [...images].sort((a, b) => a.scale - b.scale);
  const supported = sorted.filter((image) =>
    iosCatalogScales.includes(image.scale)
  );
  if (supported.length > 0 || sorted.length === 0) {
    return { renditions: supported };
  }

  const maxScale = iosCatalogScales[iosCatalogScales.length - 1];
  const fallback =
    sorted.find((image) => image.scale > maxScale) ?? sorted[sorted.length - 1];
  return {
    renditions: [
      {
        ...fallback,
        scale: Math.min(maxScale, Math.max(1, Math.ceil(fallback.scale))),
      },
    ],
    fallback,
  };
}

// Returns the catalog image an emitted asset is, or `undefined` when it is not
// one (not a PNG/JPEG under `assets/`) and is copied to `assetsDest` as before.
function parseIosCatalogImage(
  asset: string,
  outputPath: string
): IosCatalogImage | undefined {
  const normalizedAsset = asset.replace(/\\/g, '/');
  const match = iosCatalogImageRegExp.exec(normalizedAsset);
  if (!match) {
    return undefined;
  }

  const [, assetPath, scale, extension] = match;
  return {
    asset: normalizedAsset,
    image: `${assetPath}.${extension}`,
    name: getIosCatalogImageSetName(assetPath),
    source: path.join(outputPath, asset),
    scale: scale ? Number.parseFloat(scale) : 1,
    extension,
  };
}

export class AssetsCopyProcessor {
  queue: Array<() => Promise<void>> = [];
  private readonly androidResources = new Set<string>();
  private readonly iosCatalogImageSets = new Map<string, IosCatalogImage[]>();
  private readonly iosCatalogSources = new Set<string>();

  constructor(
    public readonly config: {
      platform: string;
      outputPath: string;
      bundleOutput: string;
      bundleOutputDir: string;
      sourcemapOutput: string;
      assetsDest: string;
      /**
       * Directory with an `RNAssets.xcassets` asset catalog, passed by React Native's
       * `react-native-xcode.sh` as `--asset-catalog-dest` when the app enables
       * `RCTUseAssetCatalog`. Images go into the catalog instead of `assetsDest`.
       * Image sets already in the catalog are removed, as in the React Native CLI.
       */
      assetCatalogDest?: string;
      logger: {
        debug: (...args: string[]) => void;
        warn: (...args: string[]) => void;
      };
    },
    private filesystem = fs
  ) {}

  // Adds an image to its image set. Catalog images are never copied to
  // `assetsDest`: React Native does not look for them there.
  private addIosCatalogImage(image: IosCatalogImage) {
    // The same file can be emitted by more than one chunk.
    if (this.iosCatalogSources.has(image.source)) {
      return;
    }
    this.iosCatalogSources.add(image.source);

    const { name } = image;
    const images = this.iosCatalogImageSets.get(name);
    if (!images) {
      this.iosCatalogImageSets.set(name, [image]);
      return;
    }

    // React Native looks catalog images up by image set name alone, so an
    // image set holds one file per scale of a single image.
    const taken = images.find(
      (other) => other.image !== image.image || other.scale === image.scale
    );
    if (taken) {
      this.config.logger.warn(
        `Images ${taken.asset} and ${image.asset} both map to ` +
          `${taken.image === image.image ? `the ${image.scale}x rendition of ` : ''}` +
          `asset catalog image set "${name}", so ${image.asset} is left out of the app. ` +
          'Rename one of them.'
      );
      return;
    }

    images.push(image);
  }

  private async copyAsset(from: string, to: string) {
    this.config.logger.debug('Copying asset:', from, 'to:', to);
    await this.filesystem.promises.mkdir(path.dirname(to), { recursive: true });
    await this.filesystem.promises.copyFile(from, to);
  }

  enqueueChunk(
    chunk: StatsChunk,
    { isEntry, sourceMapFile }: { isEntry: boolean; sourceMapFile?: string }
  ) {
    const {
      outputPath,
      bundleOutput,
      sourcemapOutput,
      bundleOutputDir,
      assetsDest,
      platform,
    } = this.config;
    const sourcemapOutputDir = sourcemapOutput
      ? path.dirname(sourcemapOutput)
      : bundleOutputDir;

    // Chunk bundle e.g: `index.bundle`, `src_App_js.chunk.bundle`
    // There might be more than 1 file associated with the chunk -
    // this happens e.g. on web when importing CSS files into JS.
    // TBD whether this can ever occur in React Native.
    const chunkFile = chunk.files?.[0];

    // Sometimes there are no files associated with the chunk and the OutputPlugin fails
    // Skipping such chunks is a temporary workaround resulting in proper behaviour
    // This can happen when Module Federation is used and some chunks are not emitted
    // and are only used as temporary during compilation.
    if (!chunkFile) {
      return;
    }

    // Target file path where to save the bundle.
    const bundleDestination = isEntry
      ? bundleOutput
      : path.join(platform === 'ios' ? assetsDest : bundleOutputDir, chunkFile);

    // Target file path where to save the source map file.
    const sourceMapDestination = isEntry
      ? sourcemapOutput
      : path.join(
          platform === 'ios' ? assetsDest : sourcemapOutputDir,
          sourceMapFile ?? ''
        );

    // Entry chunks (main/index bundle) need to be processed differently to
    // adjust file name and the content of source mapping info to match values provided by:
    // - `--bundle-output` -> `bundleOutput`
    // - `--sourcemap-output` -> `sourcemapOutput`
    const shouldOverrideMappingInfo = isEntry && sourceMapFile;

    // Absolute path to chunk bundle file saved in `output.path`
    const chunkSource = path.join(outputPath, chunkFile);

    // If chunk is an entry chunk, meaning it's a main/index bundle,
    // save it based on `bundleDestination` and overwrite `sourceMappingURL`
    // to point to correct file name (e.g: `index.bundle.map` -> `main.jsbundle.map`).
    // Otherwise, simply copy the file to it's target `bundleDestination`.
    if (shouldOverrideMappingInfo) {
      this.queue.push(async () => {
        const bundleContent = await this.filesystem.promises.readFile(
          chunkSource,
          'utf-8'
        );
        await this.filesystem.promises.mkdir(path.dirname(bundleDestination), {
          recursive: true,
        });
        await this.filesystem.promises.writeFile(
          bundleDestination,
          bundleContent.replace(
            /\/\/# sourceMappingURL=.*$/,
            `//# sourceMappingURL=${path.basename(sourceMapDestination)}`
          )
        );
      });
    } else {
      this.queue.push(() => this.copyAsset(chunkSource, bundleDestination));
    }

    if (sourceMapFile) {
      const sourceMapSource = path.join(outputPath, sourceMapFile);

      // If chunk is an entry chunk, meaning it's a main/index bundle,
      // save the source map file for it based on `sourceMapDestination` and values inside it,
      // to point to a correct bundle file name (e.g: `index.bundle` -> `main.jsbundle`).
      // Otherwise, simply copy the file to it's target `sourceMapDestination`.
      if (isEntry) {
        this.queue.push(async () => {
          const sourceMapContent = await this.filesystem.promises.readFile(
            sourceMapSource,
            'utf-8'
          );
          await this.filesystem.promises.mkdir(
            path.dirname(sourceMapDestination),
            { recursive: true }
          );
          await this.filesystem.promises.writeFile(
            sourceMapDestination,
            sourceMapContent.replace(
              chunkFile,
              path.basename(bundleDestination)
            )
          );
        });
      } else {
        this.queue.push(() =>
          this.copyAsset(sourceMapSource, sourceMapDestination)
        );
      }
    }

    // Copy regular assets
    const mediaAssets = [...chunk.auxiliaryFiles!]
      .filter((file) => !/\.(map|bundle\.json)$/.test(file))
      .filter((file) => !/^remote-assets/.test(file));

    if (platform === 'android') {
      for (const asset of mediaAssets) {
        const resource = androidResourceRegExp.exec(asset.replace(/\\/g, '/'));

        if (resource) {
          this.androidResources.add(`@${resource[1]}/${resource[2]}`);
        }
      }
    }

    const useAssetCatalog =
      platform === 'ios' && !!this.config.assetCatalogDest;
    const copiedAssets: string[] = [];
    for (const asset of mediaAssets) {
      const catalogImage = useAssetCatalog
        ? parseIosCatalogImage(asset, outputPath)
        : undefined;
      if (catalogImage) {
        this.addIosCatalogImage(catalogImage);
      } else {
        copiedAssets.push(asset);
      }
    }

    this.queue.push(
      ...copiedAssets.map(
        (asset) => () =>
          this.copyAsset(
            path.join(outputPath, asset),
            path.join(assetsDest, asset)
          )
      )
    );

    // Manifest file name e.g: `index.bundle.json`, src_App_js.chunk.bundle.json`
    const [manifest] = [...chunk.auxiliaryFiles!].filter((file) =>
      /\.bundle\.json$/.test(file)
    );
    if (manifest) {
      const manifestSource = path.join(outputPath, manifest);
      const manifestDestination = path.join(
        platform === 'ios' ? assetsDest : bundleOutputDir,
        isEntry ? `${path.basename(bundleDestination)}.json` : manifest
      );

      // If chunk is an entry chunk, meaning it's a main bundle,
      // adjust chunk and source map names inside the manifest (e.g: `index.bundle` -> `main.jsbundle`,
      // `index.bundle.map` -> `main.jsbundle.map`).
      // Otherwise, simply copy the manifest.
      if (isEntry) {
        this.queue.push(async () => {
          const manifestContent = await this.filesystem.promises.readFile(
            manifestSource,
            'utf-8'
          );
          await this.filesystem.promises.mkdir(
            path.dirname(manifestDestination),
            { recursive: true }
          );
          await this.filesystem.promises.writeFile(
            manifestDestination,
            manifestContent
              .replace(chunkFile, path.basename(bundleDestination))
              .replace(
                sourceMapFile ?? /.^/,
                path.basename(sourceMapDestination)
              )
          );
        });
      } else {
        this.queue.push(() =>
          this.copyAsset(manifestSource, manifestDestination)
        );
      }
    }
  }

  // Resources loaded by name from JavaScript are invisible to the resource shrinker.
  // This mirrors Metro's createKeepFileAsync.
  enqueueAndroidKeepFile() {
    if (!this.androidResources.size) {
      return;
    }

    const keepPath = path.join(this.config.assetsDest, 'raw', 'keep.xml');
    const resources = [...this.androidResources].sort().join(',');

    this.queue.push(async () => {
      await this.filesystem.promises.mkdir(path.dirname(keepPath), {
        recursive: true,
      });

      await this.filesystem.promises.writeFile(
        keepPath,
        `<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="${resources}" />\n`
      );
    });
  }

  // Writes the collected images as image sets for `react-native-xcode.sh` to compile
  // into `RNAssets.bundle`. This mirrors `saveAssets` in the React Native CLI.
  enqueueIosAssetCatalog() {
    const { assetCatalogDest, platform, logger } = this.config;
    if (platform !== 'ios' || !assetCatalogDest) {
      return;
    }

    const catalogDir = path.join(assetCatalogDest, iosAssetCatalogName);
    const imageSets = [...this.iosCatalogImageSets];

    this.queue.push(async () => {
      try {
        await this.filesystem.promises.stat(catalogDir);
      } catch {
        // Nothing to write, so the missing catalog loses no image.
        if (imageSets.length === 0) {
          return;
        }
        // Same message as the React Native CLI.
        throw new Error(
          `Could not find asset catalog '${iosAssetCatalogName}' in ${assetCatalogDest}. ` +
            'Make sure to create it if it does not exist.'
        );
      }

      // Drop image sets left by a previous build, as the React Native CLI does
      // (`cleanAssetCatalog`). `react-native-xcode.sh` stages a new, empty
      // catalog for each build, so it holds no image sets of the app's own.
      for (const entry of await this.filesystem.promises.readdir(catalogDir)) {
        if (entry.endsWith('.imageset')) {
          await this.filesystem.promises.rm(path.join(catalogDir, entry), {
            recursive: true,
            force: true,
          });
        }
      }

      for (const [name, images] of imageSets) {
        const imageSetDir = path.join(catalogDir, `${name}.imageset`);
        const { renditions, fallback } = selectIosCatalogImages(images);
        const files = renditions.map((image) => ({
          ...image,
          filename: `${name}${image.scale === 1 ? '' : `@${image.scale}x`}.${image.extension}`,
        }));

        if (fallback) {
          logger.warn(
            `Image "${name}" has no 1x, 2x or 3x variant; using ${path.basename(fallback.source)} ` +
              `as its ${files[0].scale}x asset catalog rendition.`
          );
        }

        await this.filesystem.promises.mkdir(imageSetDir, { recursive: true });
        for (const file of files) {
          const destination = path.join(imageSetDir, file.filename);
          logger.debug(
            'Adding image to asset catalog:',
            file.source,
            'as:',
            destination
          );
          await this.filesystem.promises.copyFile(file.source, destination);
        }
        await this.filesystem.promises.writeFile(
          path.join(imageSetDir, 'Contents.json'),
          JSON.stringify({
            images: files.map((file) => ({
              filename: file.filename,
              idiom: 'universal',
              scale: `${file.scale}x`,
            })),
            info: { author: 'xcode', version: 1 },
          })
        );
      }
    });
  }

  execute() {
    const queue = this.queue;
    this.queue = [];
    return queue.map((work) => work());
  }
}
