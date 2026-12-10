import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  type EntryNormalized,
  ModuleFilenameHelpers,
  rspack,
  type StatsChunk,
} from '@rspack/core';
import RspackVirtualModulePlugin from 'rspack-plugin-virtual-module';
import {
  ASSET_CATALOG_DEST_ENV_KEY,
  ASSETS_DEST_ENV_KEY,
  BUNDLE_FILENAME_ENV_KEY,
} from '../../env.js';
import {
  OutputPlugin,
  type OutputPluginConfig,
} from '../OutputPlugin/index.js';

async function testCompile(code: string, expectThrow?: string) {
  // Create a temporary directory to write files to.
  const tempDir = await fs.mkdtemp(
    path.join(os.tmpdir(), 'output-plugin-test-')
  );

  // And then run the compiler with the provided code.
  try {
    const compiler = rspack({
      context: tempDir,
      mode: 'production',
      devtool: false,
      entry: 'index.js',
      output: {
        filename: 'index.bundle',
        path: path.join(tempDir, 'out'),
      },
      plugins: [
        new OutputPlugin({
          context: tempDir,
          platform: 'ios',
          output: {},
        }),
        new RspackVirtualModulePlugin({
          'index.js': code,
        }),
      ],
    });

    const promise = new Promise<void>((resolve, reject) =>
      compiler.run((error, _stats) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      })
    );

    // Depending on whether we expect an error or not, assert accordingly.
    if (expectThrow) {
      await expect(promise).rejects.toThrow(expectThrow);
    } else {
      await expect(promise).resolves.not.toThrow();
    }
  } finally {
    // Delete the temporary directory after the test
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

const makeChunk = ({
  name,
  entry = false,
  initial = false,
  parents = [],
  siblings = [],
  children = [],
}: {
  name: string;
  entry?: boolean;
  initial?: boolean;
  parents?: string[];
  siblings?: string[];
  children?: string[];
}) => {
  return {
    id: name,
    names: [name],
    entry,
    initial,
    parents,
    siblings,
    children,
  } as StatsChunk;
};

const getChunkMatcher = (plugin: OutputPlugin) => {
  return plugin.createChunkMatcher(ModuleFilenameHelpers.matchObject);
};

describe('OutputPlugin', () => {
  describe('classifyChunks', () => {
    let config: OutputPluginConfig;
    let entryOptions: EntryNormalized;

    beforeEach(() => {
      config = {
        context: '/path/to/context',
        platform: 'ios',
        output: {},
      };
      entryOptions = { main: { import: ['./src/index.js'] } };
    });

    describe('should classify the chunk as local', () => {
      it('main chunk', () => {
        const plugin = new OutputPlugin(config);
        const chunks = [
          makeChunk({ name: 'main', entry: true, initial: true }),
        ];

        const { localChunks, remoteChunks } = plugin.classifyChunks({
          chunks,
          chunkMatcher: getChunkMatcher(plugin),
          entryOptions,
        });

        expect(localChunks.size).toBe(1);
        expect(remoteChunks.size).toBe(0);

        expect(localChunks.has(chunks[0])).toBe(true); // main
      });

      it('every known entry && initial chunk', () => {
        const plugin = new OutputPlugin(config);
        const chunks = [
          makeChunk({ name: 'main', entry: true, initial: true }),
          makeChunk({ name: 'other', entry: true, initial: true }),
        ];

        entryOptions = {
          ...entryOptions,
          other: { import: ['./src/other.js'] },
        };

        const { localChunks, remoteChunks } = plugin.classifyChunks({
          chunks,
          chunkMatcher: getChunkMatcher(plugin),
          entryOptions,
        });

        expect(localChunks.size).toBe(2);
        expect(remoteChunks.size).toBe(0);

        expect(localChunks.has(chunks[0])).toBe(true); // main
        expect(localChunks.has(chunks[1])).toBe(true); // other
      });

      it('sibling of local chunk', () => {
        const plugin = new OutputPlugin(config);
        const chunks = [
          makeChunk({
            name: 'main',
            entry: true,
            initial: true,
            siblings: ['chunk1'],
          }),
          makeChunk({ name: 'chunk1', siblings: ['main'] }),
        ];

        const { localChunks, remoteChunks } = plugin.classifyChunks({
          chunks,
          chunkMatcher: getChunkMatcher(plugin),
          entryOptions,
        });

        expect(localChunks.size).toBe(2);
        expect(remoteChunks.size).toBe(0);

        expect(localChunks.has(chunks[0])).toBe(true); // main
        expect(localChunks.has(chunks[1])).toBe(true); // chunk1
      });

      it('chunk matching local spec', () => {
        const plugin = new OutputPlugin({
          ...config,
          extraChunks: [{ type: 'local', test: 'chunk1' }],
        });
        const chunks = [makeChunk({ name: 'chunk1' })];

        const { localChunks, remoteChunks } = plugin.classifyChunks({
          chunks,
          chunkMatcher: getChunkMatcher(plugin),
          entryOptions,
        });

        expect(localChunks.size).toBe(1);
        expect(remoteChunks.size).toBe(0);

        expect(localChunks.has(chunks[0])).toBe(true); // chunk1
      });

      it('all parents of local chunk', () => {
        const plugin = new OutputPlugin({
          ...config,
          extraChunks: [{ type: 'local', test: 'chunk4' }],
        });
        const chunks = [
          makeChunk({
            name: 'main',
            entry: true,
            initial: true,
            children: ['chunk1'],
          }),
          makeChunk({
            name: 'chunk1',
            parents: ['main'],
            children: ['chunk2'],
          }),
          makeChunk({
            name: 'chunk2',
            parents: ['chunk1'],
            children: ['chunk3'],
          }),
          makeChunk({
            name: 'chunk3',
            parents: ['chunk2'],
            children: ['chunk4'],
          }),
          makeChunk({
            name: 'chunk4',
            parents: ['chunk3'],
          }),
        ];

        const { localChunks, remoteChunks } = plugin.classifyChunks({
          chunks,
          chunkMatcher: getChunkMatcher(plugin),
          entryOptions,
        });

        expect(localChunks.size).toBe(5);
        expect(remoteChunks.size).toBe(0);

        chunks.forEach((chunk) => {
          expect(localChunks.has(chunk)).toBe(true);
        });
      });
    });

    describe('should classify the chunk as remote', () => {
      it('independent chunk', () => {
        const plugin = new OutputPlugin(config);
        const chunks = [makeChunk({ name: 'chunk1' })];

        const { localChunks, remoteChunks } = plugin.classifyChunks({
          chunks,
          chunkMatcher: getChunkMatcher(plugin),
          entryOptions,
        });

        expect(localChunks.size).toBe(0);
        expect(remoteChunks.size).toBe(1);

        expect(remoteChunks.has(chunks[0])).toBe(true); // chunk2
      });
    });
  });

  describe('apply', () => {
    it('should throw an error when compilation has errors', async () => {
      await testCompile(
        'const x = {{{',
        '[RepackOutputPlugin] Compilation failed:'
      );
    });

    it('should complete successfully when compilation succeeds', async () => {
      await testCompile('const x = {};');
    });

    describe('with an iOS asset catalog destination', () => {
      const envKeys = [
        BUNDLE_FILENAME_ENV_KEY,
        ASSETS_DEST_ENV_KEY,
        ASSET_CATALOG_DEST_ENV_KEY,
      ];
      let tempDir: string;

      beforeEach(async () => {
        tempDir = await fs.mkdtemp(
          path.join(os.tmpdir(), 'output-plugin-catalog-test-')
        );
      });

      afterEach(async () => {
        for (const key of envKeys) delete process.env[key];
        await fs.rm(tempDir, { recursive: true, force: true });
      });

      it('should put local images into the catalog and copy remote chunk images', async () => {
        const appDir = path.join(tempDir, 'App.app');
        const stagingDir = path.join(tempDir, 'rn-assets');
        await fs.mkdir(path.join(stagingDir, 'RNAssets.xcassets'), {
          recursive: true,
        });
        await fs.writeFile(
          path.join(tempDir, 'index.js'),
          "import logo from './logo@2x.png'; console.log(logo); import('./remote.js');"
        );
        await fs.writeFile(
          path.join(tempDir, 'remote.js'),
          "import icon from './icon.png'; console.log(icon);"
        );
        await fs.writeFile(path.join(tempDir, 'logo@2x.png'), 'logo');
        await fs.writeFile(path.join(tempDir, 'icon.png'), 'icon');

        // set by the `bundle` command from its CLI options
        process.env[BUNDLE_FILENAME_ENV_KEY] = path.join(
          appDir,
          'main.jsbundle'
        );
        process.env[ASSETS_DEST_ENV_KEY] = appDir;
        process.env[ASSET_CATALOG_DEST_ENV_KEY] = stagingDir;

        const compiler = rspack({
          context: tempDir,
          mode: 'production',
          devtool: false,
          entry: './index.js',
          output: {
            filename: 'index.bundle',
            chunkFilename: '[name].chunk.bundle',
            path: path.join(tempDir, 'out'),
          },
          // Re.Pack names chunks, which OutputPlugin relies on to find the entry chunk
          optimization: { chunkIds: 'named' },
          module: {
            rules: [
              {
                test: /\.png$/,
                type: 'asset/resource',
                generator: { filename: 'assets/[name][ext]' },
              },
            ],
          },
          plugins: [
            new OutputPlugin({ context: tempDir, platform: 'ios', output: {} }),
          ],
        });
        await new Promise<void>((resolve, reject) =>
          compiler.run((error) => (error ? reject(error) : resolve()))
        );

        const catalogDir = path.join(stagingDir, 'RNAssets.xcassets');
        expect(await fs.readdir(catalogDir)).toEqual(['logo.imageset']);
        expect(
          await fs.readFile(
            path.join(catalogDir, 'logo.imageset/logo@2x.png'),
            'utf-8'
          )
        ).toEqual('logo');
        await expect(
          fs.access(path.join(appDir, 'assets/logo@2x.png'))
        ).rejects.toThrow();
        expect(
          await fs.readFile(
            path.join(tempDir, 'build/outputs/ios/remotes/assets/icon.png'),
            'utf-8'
          )
        ).toEqual('icon');
      });
    });
  });
});
