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
  source: string;
  scale: number;
  extension: string;
}

// Image set name React Native derives from the asset path at runtime
// (`RCTAssetCatalogNameForURL`), the same as `getAndroidResourceIdentifier`
// from `@react-native/asset-utils` that the React Native CLI names image sets with.
function getIosCatalogImageSetName(assetPath: string) {
  return assetPath
    .toLowerCase()
    .replace(/\//g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

// Keeps the 1x/2x/3x renditions. An image without any of them gets its next
// larger (or largest) variant as a single rendition, as in the React Native CLI
// (`getCatalogImages`).
function selectIosCatalogImages(images: IosCatalogImage[]) {
  const sorted = [...images].sort((a, b) => a.scale - b.scale);
  const supported = sorted.filter((image) =>
    iosCatalogScales.includes(image.scale)
  );
  if (supported.length > 0 || sorted.length === 0) {
    return supported;
  }

  const maxScale = iosCatalogScales[iosCatalogScales.length - 1];
  const fallback =
    sorted.find((image) => image.scale > maxScale) ?? sorted[sorted.length - 1];
  return [
    {
      ...fallback,
      scale: Math.min(maxScale, Math.max(1, Math.ceil(fallback.scale))),
    },
  ];
}

export class AssetsCopyProcessor {
  queue: Array<() => Promise<void>> = [];
  private readonly androidResources = new Set<string>();
  private readonly iosCatalogImageSets = new Map<string, IosCatalogImage[]>();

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
       */
      assetCatalogDest?: string;
      logger: {
        debug: (...args: string[]) => void;
        warn: (...args: string[]) => void;
      };
    },
    private filesystem = fs
  ) {}

  private collectIosCatalogImage(asset: string) {
    const match = iosCatalogImageRegExp.exec(asset.replace(/\\/g, '/'));
    if (!match) {
      return false;
    }

    const [, assetPath, scale, extension] = match;
    const name = getIosCatalogImageSetName(assetPath);
    const images = this.iosCatalogImageSets.get(name) ?? [];
    const image = {
      source: path.join(this.config.outputPath, asset),
      scale: scale ? Number.parseFloat(scale) : 1,
      extension,
    };

    // The same image can be emitted by more than one chunk.
    if (!images.some(({ scale }) => scale === image.scale)) {
      images.push(image);
    }
    this.iosCatalogImageSets.set(name, images);
    return true;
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

    const copiedAssets =
      platform === 'ios' && this.config.assetCatalogDest
        ? mediaAssets.filter((asset) => !this.collectIosCatalogImage(asset))
        : mediaAssets;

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
        // Same message as the React Native CLI.
        throw new Error(
          `Could not find asset catalog '${iosAssetCatalogName}' in ${assetCatalogDest}. ` +
            'Make sure to create it if it does not exist.'
        );
      }

      // Drop image sets left by a previous build.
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
        const files = selectIosCatalogImages(images).map((image) => ({
          ...image,
          filename: `${name}${image.scale === 1 ? '' : `@${image.scale}x`}.${image.extension}`,
        }));

        if (!images.some(({ scale }) => iosCatalogScales.includes(scale))) {
          for (const file of files) {
            logger.warn(
              `Image "${name}" has no 1x, 2x or 3x variant; using ${path.basename(file.source)} ` +
                `as its ${file.scale}x asset catalog rendition.`
            );
          }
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
