import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { transformFileSync } from '@babel/core';
import { composeSourceMaps } from '../HermesBytecodePlugin/utils/composeSourceMaps.js';

const reactNativePath = path.dirname(
  require.resolve('react-native/package.json')
);

// `var a = 1;` in `src/a.js`, bundled to line 1, column 0.
const packagerMap = {
  version: 3,
  sources: ['src/a.js'],
  names: [],
  mappings: 'AAAA',
};

// Hermes output mapped back to the bundle, line 1, column 0.
const compilerMap = {
  version: 3,
  sources: ['bundle.js'],
  names: [],
  mappings: 'AAAA',
};

describe('composeSourceMaps', () => {
  let dir: string;
  let packagerMapPath: string;
  let compilerMapPath: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repack-compose-test-'));
    packagerMapPath = path.join(dir, 'a.chunk.bundle.map');
    compilerMapPath = path.join(dir, 'a.chunk.bundle.hbc.map');
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  function writeMaps(packager: object, compiler: object) {
    fs.writeFileSync(packagerMapPath, JSON.stringify(packager));
    fs.writeFileSync(compilerMapPath, JSON.stringify(compiler));
  }

  it('replaces the packager source map with the composed one', async () => {
    writeMaps(packagerMap, compilerMap);

    await composeSourceMaps({
      reactNativePath,
      packagerMapPath,
      compilerMapPath,
    });

    const composed = JSON.parse(fs.readFileSync(packagerMapPath, 'utf8'));
    expect(composed.sources).toEqual(['src/a.js']);
    expect(composed.mappings).toBe('AAAA');
    expect(fs.readdirSync(dir)).toEqual(['a.chunk.bundle.map']);
  });

  // Runs in a separate Node process: Jest's own resolver follows symlinks, Node's doesn't.
  it('finds metro-source-map next to a symlinked react-native, as in pnpm', () => {
    writeMaps(packagerMap, compilerMap);

    // store/{react-native,metro-source-map} and app/react-native -> store/react-native
    const storePath = path.join(dir, 'store', 'node_modules');
    const appPath = path.join(dir, 'app', 'node_modules');
    fs.mkdirSync(path.join(storePath, 'react-native'), { recursive: true });
    fs.mkdirSync(path.join(storePath, 'metro-source-map'));
    fs.mkdirSync(appPath, { recursive: true });
    fs.writeFileSync(
      path.join(storePath, 'metro-source-map', 'index.js'),
      'exports.composeSourceMaps = () => ({ composedBy: "store" });'
    );
    fs.symlinkSync(
      path.join(storePath, 'react-native'),
      path.join(appPath, 'react-native'),
      'junction'
    );

    const modulePath = path.join(dir, 'composeSourceMaps.js');
    const compiled = transformFileSync(
      require.resolve('../HermesBytecodePlugin/utils/composeSourceMaps.ts')
    );
    fs.writeFileSync(modulePath, compiled!.code!);

    const options = {
      reactNativePath: path.join(appPath, 'react-native'),
      packagerMapPath,
      compilerMapPath,
    };
    execFileSync(process.execPath, [
      '-e',
      `require(${JSON.stringify(modulePath)}).composeSourceMaps(${JSON.stringify(options)})`,
    ]);

    expect(JSON.parse(fs.readFileSync(packagerMapPath, 'utf8'))).toEqual({
      composedBy: 'store',
    });
  });

  it('rejects RAM bundle source maps', async () => {
    writeMaps({ ...packagerMap, x_facebook_offsets: [] }, compilerMap);

    await expect(
      composeSourceMaps({ reactNativePath, packagerMapPath, compilerMapPath })
    ).rejects.toThrow('x_facebook_offsets');
  });

  it('rejects compiler source maps with segments', async () => {
    writeMaps(packagerMap, { ...compilerMap, x_facebook_segments: {} });

    await expect(
      composeSourceMaps({ reactNativePath, packagerMapPath, compilerMapPath })
    ).rejects.toThrow('x_facebook_segments');
  });
});
