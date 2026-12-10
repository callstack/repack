import fs from 'node:fs';
import path from 'node:path';
import type { StatsChunk } from '@rspack/core';
import { vol } from 'memfs';
import { AssetsCopyProcessor } from '../AssetsCopyProcessor.js';

jest.mock('node:fs', () => jest.requireActual('memfs').fs);

const mkdirp = (path: string) => {
  return fs.mkdirSync(path, { recursive: true });
};
const write = (path: string, content: string) => {
  return fs.writeFileSync(path, content);
};
const read = (path: string) => {
  return fs.readFileSync(path, 'utf-8');
};
const makeChunk = (
  file: string,
  auxiliaryFiles: string[],
  isEntry = true
): StatsChunk => ({
  type: 'chunk',
  rendered: true,
  initial: isEntry,
  entry: isEntry,
  size: 0,
  files: [file],
  auxiliaryFiles,
});

describe('AssetsCopyProcessor', () => {
  beforeEach(() => {
    vol.reset();
  });

  describe('for ios', () => {
    const acpConfigStub = {
      platform: 'ios',
      outputPath: '/dist',
      bundleOutput: '/target/ios/build/Release-iphonesimulator/main.jsbundle',
      bundleOutputDir: '/target/ios/build/Release-iphonesimulator',
      sourcemapOutput:
        '/target/ios/build/Release-iphonesimulator/main.jsbundle.map',
      assetsDest: '/target/ios/build/Release-iphonesimulator/App.app',
      logger: { debug: jest.fn(), warn: jest.fn() },
    };

    it("should copy entry chunk's files into correct directories", async () => {
      mkdirp('/dist');
      write('/dist/index.bundle', '//# sourceMappingURL=index.bundle.map');
      write('/dist/index.bundle.map', 'content of index.bundle.map');
      mkdirp(
        '/dist/assets/node_modules/react-native/libraries/newappscreen/components'
      );
      write(
        '/dist/assets/node_modules/react-native/libraries/newappscreen/components/logo.png',
        'image'
      );

      const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
      acp.enqueueChunk(
        {
          files: ['index.bundle'],
          auxiliaryFiles: [
            'assets/node_modules/react-native/libraries/newappscreen/components/logo.png',
            'index.bundle.map',
          ],
        } as unknown as StatsChunk,
        { isEntry: true, sourceMapFile: 'index.bundle.map' }
      );
      await Promise.all(acp.execute());
      expect(1).toBe(1);

      expect(
        read('/target/ios/build/Release-iphonesimulator/main.jsbundle')
      ).toEqual('//# sourceMappingURL=main.jsbundle.map');
      expect(
        read('/target/ios/build/Release-iphonesimulator/main.jsbundle.map')
      ).toEqual('content of main.jsbundle.map');
      expect(
        read(
          '/target/ios/build/Release-iphonesimulator/App.app/assets/node_modules/react-native/libraries/newappscreen/components/logo.png'
        )
      ).toEqual('image');
    });

    it("should copy regular chunk's files into correct directories", async () => {
      mkdirp('/dist');
      write(
        '/dist/src_Async_js.chunk.bundle',
        'content of src_Async_js.chunk.bundle'
      );
      write(
        '/dist/src_Async_js.chunk.bundle.map',
        'content of src_Async_js.chunk.bundle.map'
      );
      write(
        '/dist/src_Async_js.chunk.bundle.json',
        'content of src_Async_js.chunk.bundle.json'
      );

      const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
      acp.enqueueChunk(
        {
          files: ['src_Async_js.chunk.bundle'],
          auxiliaryFiles: [
            'src_Async_js.chunk.bundle.map',
            'src_Async_js.chunk.bundle.json',
          ],
        } as unknown as StatsChunk,
        { isEntry: false, sourceMapFile: 'src_Async_js.chunk.bundle.map' }
      );
      await Promise.all(acp.execute());

      expect(
        read(
          '/target/ios/build/Release-iphonesimulator/App.app/src_Async_js.chunk.bundle'
        )
      ).toEqual('content of src_Async_js.chunk.bundle');
      expect(
        read(
          '/target/ios/build/Release-iphonesimulator/App.app/src_Async_js.chunk.bundle.map'
        )
      ).toEqual('content of src_Async_js.chunk.bundle.map');
      expect(
        read(
          '/target/ios/build/Release-iphonesimulator/App.app/src_Async_js.chunk.bundle.json'
        )
      ).toEqual('content of src_Async_js.chunk.bundle.json');
    });

    describe('with an asset catalog', () => {
      const appDir = '/target/ios/build/Release-iphonesimulator/App.app';
      const catalogDir = '/staging/rn-assets/RNAssets.xcassets';
      const catalogConfig = {
        ...acpConfigStub,
        assetCatalogDest: '/staging/rn-assets',
        logger: { debug: jest.fn(), warn: jest.fn() },
      };

      const writeAssets = (files: string[]) => {
        for (const file of files) {
          mkdirp(path.dirname(`/dist/${file}`));
          write(`/dist/${file}`, `content of ${path.basename(file)}`);
        }
      };

      const bundleWithCatalog = async (
        chunks: StatsChunk[],
        config: ConstructorParameters<
          typeof AssetsCopyProcessor
        >[0] = catalogConfig
      ) => {
        const acp = new AssetsCopyProcessor(config, fs as any);
        for (const chunk of chunks) {
          acp.enqueueChunk(chunk, { isEntry: chunk.entry });
        }
        acp.enqueueIosAssetCatalog();
        await Promise.all(acp.execute());
      };

      beforeEach(() => {
        mkdirp('/dist');
        mkdirp(catalogDir);
        write('/dist/index.bundle', 'content of index.bundle');
        catalogConfig.logger.warn.mockClear();
      });

      it('should put PNG and JPEG images into image sets and copy other assets', async () => {
        const assets = [
          'assets/src/Images/logo.png',
          'assets/src/Images/logo@1.5x.png',
          'assets/src/Images/logo@2x.png',
          'assets/src/Images/logo@3x.png',
          'assets/src/photo-1.jpeg',
          'assets/src/banner.jpg',
          'assets/src/animation.gif',
          'assets/src/fonts/Inter.ttf',
        ];
        writeAssets(assets);
        mkdirp(`${catalogDir}/stale.imageset`);

        await bundleWithCatalog([makeChunk('index.bundle', assets)]);

        expect(fs.readdirSync(catalogDir).sort()).toEqual([
          'src_banner.imageset',
          'src_images_logo.imageset',
          'src_photo1.imageset',
        ]);
        expect(
          fs.readdirSync(`${catalogDir}/src_images_logo.imageset`).sort()
        ).toEqual([
          'Contents.json',
          'src_images_logo.png',
          'src_images_logo@2x.png',
          'src_images_logo@3x.png',
        ]);
        expect(
          read(`${catalogDir}/src_images_logo.imageset/src_images_logo@2x.png`)
        ).toEqual('content of logo@2x.png');
        expect(
          JSON.parse(
            read(`${catalogDir}/src_images_logo.imageset/Contents.json`)
          )
        ).toEqual({
          images: [
            {
              filename: 'src_images_logo.png',
              idiom: 'universal',
              scale: '1x',
            },
            {
              filename: 'src_images_logo@2x.png',
              idiom: 'universal',
              scale: '2x',
            },
            {
              filename: 'src_images_logo@3x.png',
              idiom: 'universal',
              scale: '3x',
            },
          ],
          info: { author: 'xcode', version: 1 },
        });
        expect(
          read(`${catalogDir}/src_photo1.imageset/src_photo1.jpeg`)
        ).toEqual('content of photo-1.jpeg');
        expect(
          read(`${catalogDir}/src_banner.imageset/src_banner.jpg`)
        ).toEqual('content of banner.jpg');

        expect(fs.existsSync(`${appDir}/assets/src/Images`)).toBe(false);
        expect(fs.existsSync(`${appDir}/assets/src/photo-1.jpeg`)).toBe(false);
        expect(fs.existsSync(`${appDir}/assets/src/banner.jpg`)).toBe(false);
        expect(read(`${appDir}/assets/src/animation.gif`)).toEqual(
          'content of animation.gif'
        );
        expect(read(`${appDir}/assets/src/fonts/Inter.ttf`)).toEqual(
          'content of Inter.ttf'
        );
        expect(catalogConfig.logger.warn).not.toHaveBeenCalled();
      });

      it('should add an image emitted by several local chunks once', async () => {
        write('/dist/src_Async_js.chunk.bundle', 'content of async chunk');
        writeAssets(['assets/src/logo.png', 'assets/src/logo@2x.png']);

        await bundleWithCatalog([
          makeChunk('index.bundle', ['assets/src/logo.png']),
          makeChunk(
            'src_Async_js.chunk.bundle',
            ['assets/src/logo.png', 'assets/src/logo@2x.png'],
            false
          ),
        ]);

        expect(
          JSON.parse(read(`${catalogDir}/src_logo.imageset/Contents.json`))
            .images
        ).toEqual([
          { filename: 'src_logo.png', idiom: 'universal', scale: '1x' },
          { filename: 'src_logo@2x.png', idiom: 'universal', scale: '2x' },
        ]);
        expect(read(`${appDir}/src_Async_js.chunk.bundle`)).toEqual(
          'content of async chunk'
        );
      });

      it('should keep one image per image set and report the files left out', async () => {
        const assets = [
          'assets/src/logo.png',
          'assets/src/logo@2x.png',
          'assets/src/logo@1x.png',
          'assets/src/logo.jpeg',
          'assets/src/logo@3x.jpeg',
        ];
        write('/dist/src_Async_js.chunk.bundle', 'content of async chunk');
        writeAssets(assets);

        await bundleWithCatalog([
          makeChunk('index.bundle', assets),
          makeChunk(
            'src_Async_js.chunk.bundle',
            ['assets/src/logo.jpeg'],
            false
          ),
        ]);

        expect(fs.readdirSync(catalogDir)).toEqual(['src_logo.imageset']);
        expect(
          JSON.parse(read(`${catalogDir}/src_logo.imageset/Contents.json`))
            .images
        ).toEqual([
          { filename: 'src_logo.png', idiom: 'universal', scale: '1x' },
          { filename: 'src_logo@2x.png', idiom: 'universal', scale: '2x' },
        ]);
        expect(read(`${catalogDir}/src_logo.imageset/src_logo.png`)).toEqual(
          'content of logo.png'
        );
        expect(fs.existsSync(`${appDir}/assets`)).toBe(false);
        expect(catalogConfig.logger.warn.mock.calls).toEqual([
          [
            'Images assets/src/logo.png and assets/src/logo@1x.png both map to the 1x rendition of asset catalog image set "src_logo", so assets/src/logo@1x.png is left out of the app. Rename one of them.',
          ],
          [
            'Images assets/src/logo.png and assets/src/logo.jpeg both map to asset catalog image set "src_logo", so assets/src/logo.jpeg is left out of the app. Rename one of them.',
          ],
          [
            'Images assets/src/logo.png and assets/src/logo@3x.jpeg both map to asset catalog image set "src_logo", so assets/src/logo@3x.jpeg is left out of the app. Rename one of them.',
          ],
        ]);
      });

      it('should name image sets as React Native looks them up', async () => {
        const assets = [
          // Decomposed (NFD) "é", as some file systems store it.
          'assets/src/café.png',
          // "İ" lowercases to "i" and a combining dot in JavaScript.
          'assets/src/İcon.png',
          'assets/src/Photo-1.png',
        ];
        writeAssets(assets);

        await bundleWithCatalog([makeChunk('index.bundle', assets)]);

        expect(fs.readdirSync(catalogDir).sort()).toEqual([
          'src_caf.imageset',
          'src_con.imageset',
          'src_photo1.imageset',
        ]);
      });

      it('should use and report the next larger variant when an image has no 1x, 2x or 3x variant', async () => {
        const assets = [
          'assets/src/icon@1.5x.png',
          'assets/src/icon@4x.png',
          'assets/src/icon@5x.png',
        ];
        writeAssets(assets);

        await bundleWithCatalog([makeChunk('index.bundle', assets)]);

        expect(
          JSON.parse(read(`${catalogDir}/src_icon.imageset/Contents.json`))
            .images
        ).toEqual([
          { filename: 'src_icon@3x.png', idiom: 'universal', scale: '3x' },
        ]);
        expect(read(`${catalogDir}/src_icon.imageset/src_icon@3x.png`)).toEqual(
          'content of icon@4x.png'
        );
        expect(catalogConfig.logger.warn).toHaveBeenCalledWith(
          'Image "src_icon" has no 1x, 2x or 3x variant; using icon@4x.png as its 3x asset catalog rendition.'
        );
      });

      it('should fail when the asset catalog does not exist', async () => {
        vol.reset();
        mkdirp('/dist');
        write('/dist/index.bundle', 'content of index.bundle');
        writeAssets(['assets/src/logo.png']);

        await expect(
          bundleWithCatalog([
            makeChunk('index.bundle', ['assets/src/logo.png']),
          ])
        ).rejects.toThrow(
          "Could not find asset catalog 'RNAssets.xcassets' in /staging/rn-assets."
        );
      });

      it('should not need the asset catalog when there are no images', async () => {
        vol.reset();
        mkdirp('/dist');
        write('/dist/index.bundle', 'content of index.bundle');
        writeAssets(['assets/src/animation.gif']);

        await bundleWithCatalog([
          makeChunk('index.bundle', ['assets/src/animation.gif']),
        ]);

        expect(read(`${appDir}/assets/src/animation.gif`)).toEqual(
          'content of animation.gif'
        );
        expect(fs.existsSync('/staging/rn-assets')).toBe(false);
      });

      it('should copy images as before without an asset catalog destination', async () => {
        writeAssets(['assets/src/logo.png']);

        await bundleWithCatalog(
          [makeChunk('index.bundle', ['assets/src/logo.png'])],
          { ...catalogConfig, assetCatalogDest: undefined }
        );

        expect(read(`${appDir}/assets/src/logo.png`)).toEqual(
          'content of logo.png'
        );
        expect(fs.readdirSync(catalogDir)).toEqual([]);
      });
    });
  });

  describe('for android', () => {
    const acpConfigStub = {
      platform: 'android',
      outputPath: '/dist',
      bundleOutput:
        '/target/generated/assets/react/release/index.android.bundle',
      bundleOutputDir: '/target/generated/assets/react/release',
      sourcemapOutput:
        '/target/generated/sourcemaps/react/release/index.android.bundle.map',
      assetsDest: '/target/generated/res/react/release',
      logger: { debug: jest.fn(), warn: jest.fn() },
    };

    it("should copy entry chunk's files into correct directories", async () => {
      mkdirp('/dist');
      write('/dist/index.bundle', '//# sourceMappingURL=index.bundle');
      write('/dist/index.bundle.map', 'content of index.bundle.map');
      mkdirp('/dist/drawable-mdpi');
      write(
        '/dist/drawable-mdpi/node_modules_reactnative_libraries_newappscreen_components_logo.png',
        'image'
      );

      const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
      acp.enqueueChunk(
        {
          files: ['index.bundle'],
          auxiliaryFiles: [
            'drawable-mdpi/node_modules_reactnative_libraries_newappscreen_components_logo.png',
            'index.bundle.map',
          ],
        } as unknown as StatsChunk,
        { isEntry: true, sourceMapFile: 'index.bundle.map' }
      );
      acp.enqueueAndroidKeepFile();
      await Promise.all(acp.execute());

      expect(
        read('/target/generated/assets/react/release/index.android.bundle')
      ).toEqual('//# sourceMappingURL=index.android.bundle.map');
      expect(
        read(
          '/target/generated/sourcemaps/react/release/index.android.bundle.map'
        )
      ).toEqual('content of index.android.bundle.map');
      expect(
        read(
          '/target/generated/res/react/release/drawable-mdpi/node_modules_reactnative_libraries_newappscreen_components_logo.png'
        )
      ).toEqual('image');
      expect(read('/target/generated/res/react/release/raw/keep.xml')).toEqual(
        '<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@drawable/node_modules_reactnative_libraries_newappscreen_components_logo" />\n'
      );
    });

    it('should keep resources from all local chunks, deduplicating density variants', async () => {
      const entryAssets = [
        'drawable-mdpi/assets_logo.png',
        'raw/assets_inter.otf',
        'font/assets_inter.otf',
        'index.bundle.map',
        'index.bundle.json',
        'remote-assets/assets/remote.png',
      ];
      const chunkAssets = [
        'drawable-xhdpi/assets_logo.png',
        'raw/assets_clip.mp4',
        'font/assets_family.xml',
      ];
      for (const file of [
        'index.bundle',
        'async.chunk.bundle',
        ...entryAssets,
        ...chunkAssets,
      ]) {
        mkdirp(path.dirname(`/dist/${file}`));
        write(`/dist/${file}`, 'content');
      }

      const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
      acp.enqueueChunk(makeChunk('index.bundle', entryAssets), {
        isEntry: true,
        sourceMapFile: 'index.bundle.map',
      });
      acp.enqueueChunk(makeChunk('async.chunk.bundle', chunkAssets, false), {
        isEntry: false,
      });
      acp.enqueueAndroidKeepFile();
      await Promise.all(acp.execute());

      expect(read(`${acpConfigStub.assetsDest}/raw/keep.xml`)).toEqual(
        '<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@drawable/assets_logo,@font/assets_family,@font/assets_inter,@raw/assets_clip,@raw/assets_inter" />\n'
      );
      expect(read(`${acpConfigStub.assetsDest}/raw/assets_inter.otf`)).toBe(
        'content'
      );
      expect(read(`${acpConfigStub.assetsDest}/font/assets_inter.otf`)).toBe(
        'content'
      );
      expect(
        fs.existsSync(
          `${acpConfigStub.assetsDest}/remote-assets/assets/remote.png`
        )
      ).toBe(false);
    });

    it.each([{ assets: [] }, { assets: ['assets/Inter.otf'] }])(
      'should not create a keep file when no Android resources are copied ($assets)',
      async ({ assets }) => {
        mkdirp('/dist/assets');
        write('/dist/index.bundle', 'bundle');
        write('/dist/assets/Inter.otf', 'font');
        const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
        acp.enqueueChunk(makeChunk('index.bundle', assets), { isEntry: true });
        acp.enqueueAndroidKeepFile();
        await Promise.all(acp.execute());

        expect(fs.existsSync(`${acpConfigStub.assetsDest}/raw/keep.xml`)).toBe(
          false
        );
      }
    );

    it('should not create a keep file for iOS', async () => {
      mkdirp('/dist/raw');
      write('/dist/index.bundle', 'bundle');
      write('/dist/raw/inter.otf', 'font');
      const acp = new AssetsCopyProcessor(
        { ...acpConfigStub, platform: 'ios' },
        fs as any
      );
      acp.enqueueChunk(makeChunk('index.bundle', ['raw/inter.otf']), {
        isEntry: true,
      });
      acp.enqueueAndroidKeepFile();
      await Promise.all(acp.execute());

      expect(fs.existsSync(`${acpConfigStub.assetsDest}/raw/keep.xml`)).toBe(
        false
      );
    });

    it('should not create a keep file unless it is enqueued', async () => {
      mkdirp('/dist/raw');
      write('/dist/index.bundle', 'bundle');
      write('/dist/raw/inter.otf', 'font');
      const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
      acp.enqueueChunk(makeChunk('index.bundle', ['raw/inter.otf']), {
        isEntry: true,
      });
      await Promise.all(acp.execute());

      expect(read(`${acpConfigStub.assetsDest}/raw/inter.otf`)).toBe('font');
      expect(fs.existsSync(`${acpConfigStub.assetsDest}/raw/keep.xml`)).toBe(
        false
      );
    });

    it("should copy regular chunk's files into correct directories", async () => {
      mkdirp('/dist');
      write(
        '/dist/src_Async_js.chunk.bundle',
        'content of src_Async_js.chunk.bundle'
      );
      write(
        '/dist/src_Async_js.chunk.bundle.map',
        'content of src_Async_js.chunk.bundle.map'
      );
      write(
        '/dist/src_Async_js.chunk.bundle.json',
        'content of src_Async_js.chunk.bundle.json'
      );

      const acp = new AssetsCopyProcessor(acpConfigStub, fs as any);
      acp.enqueueChunk(
        {
          files: ['src_Async_js.chunk.bundle'],
          auxiliaryFiles: [
            'src_Async_js.chunk.bundle.map',
            'src_Async_js.chunk.bundle.json',
          ],
        } as unknown as StatsChunk,
        { isEntry: false, sourceMapFile: 'src_Async_js.chunk.bundle.map' }
      );
      await Promise.all(acp.execute());

      expect(
        read('/target/generated/assets/react/release/src_Async_js.chunk.bundle')
      ).toEqual('content of src_Async_js.chunk.bundle');
      expect(
        read(
          '/target/generated/sourcemaps/react/release/src_Async_js.chunk.bundle.map'
        )
      ).toEqual('content of src_Async_js.chunk.bundle.map');
      expect(
        read(
          '/target/generated/assets/react/release/src_Async_js.chunk.bundle.json'
        )
      ).toEqual('content of src_Async_js.chunk.bundle.json');
    });

    it('should ignore an asset catalog destination', async () => {
      mkdirp('/dist/drawable-mdpi');
      write('/dist/index.android.bundle', 'content of index.android.bundle');
      write('/dist/drawable-mdpi/src_logo.png', 'image');
      mkdirp('/staging/rn-assets/RNAssets.xcassets');

      const acp = new AssetsCopyProcessor(
        { ...acpConfigStub, assetCatalogDest: '/staging/rn-assets' },
        fs as any
      );
      acp.enqueueChunk(
        makeChunk('index.android.bundle', ['drawable-mdpi/src_logo.png']),
        { isEntry: true }
      );
      acp.enqueueIosAssetCatalog();
      await Promise.all(acp.execute());

      expect(
        read('/target/generated/res/react/release/drawable-mdpi/src_logo.png')
      ).toEqual('image');
      expect(fs.readdirSync('/staging/rn-assets/RNAssets.xcassets')).toEqual(
        []
      );
    });
  });
});
