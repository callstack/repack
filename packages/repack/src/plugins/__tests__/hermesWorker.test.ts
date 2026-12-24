import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { transformFileSync } from '@babel/core';

const packagePath = path.join(__dirname, '../../..');
const sourcePath = path.join(packagePath, 'src');
const sourceDirs = ['helpers', 'plugins/HermesBytecodePlugin/utils'];

// Stands in for hermesc: `-out` gets the bundle prefixed with `bytecode:`.
const hermesc = `#!/bin/sh
while [ $# -gt 1 ]; do
  if [ "$1" = "-out" ]; then out="$2"; fi
  shift
done
case "$1" in *broken*) echo "invalid bundle" >&2; exit 1;; esac
printf 'bytecode:%s' "$(cat "$1")" > "$out"
`;

// Only exits by itself once every worker has exited.
const bundler = `
const { HermesWorkerPool } = require('./plugins/HermesBytecodePlugin/utils/HermesWorkerPool.js');
const [hermesCLIPath, ...bundlePaths] = process.argv.slice(2);
const pool = new HermesWorkerPool({ maxWorkers: 2 });

process.execArgv.push(...JSON.parse(process.env.BUNDLER_EXEC_ARGV));

Promise.allSettled(
  bundlePaths.map((bundlePath) =>
    pool.run({ hermesCLIPath, reactNativePath: '', bundlePath })
  )
).then((results) => {
  pool.close();
  console.log(
    JSON.stringify(results.map(({ value, reason }) => value ?? reason.message))
  );
});
`;

describe('hermesWorker', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repack-worker-test-'));
    fs.writeFileSync(path.join(dir, 'hermesc.sh'), hermesc, { mode: 0o755 });
    fs.writeFileSync(path.join(dir, 'bundler.js'), bundler);

    // Workers are separate Node processes, which can't run the TypeScript sources.
    for (const sourceDir of sourceDirs) {
      fs.mkdirSync(path.join(dir, sourceDir), { recursive: true });

      for (const file of fs.readdirSync(path.join(sourcePath, sourceDir))) {
        if (!file.endsWith('.ts')) {
          continue;
        }

        const { code } = transformFileSync(
          path.join(sourcePath, sourceDir, file),
          { cwd: packagePath }
        )!;
        fs.writeFileSync(
          path.join(dir, sourceDir, file.replace(/\.ts$/, '.js')),
          code!
        );
      }
    }
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  async function compile(names: string[], bundlerExecArgv: string[] = []) {
    const bundlePaths = names.map((name) => path.join(dir, name));
    for (const bundlePath of bundlePaths) {
      fs.writeFileSync(bundlePath, 'js');
    }

    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      [
        path.join(dir, 'bundler.js'),
        path.join(dir, 'hermesc.sh'),
        ...bundlePaths,
      ],
      {
        timeout: 15_000,
        env: {
          ...process.env,
          NODE_PATH: path.join(packagePath, 'node_modules'),
          BUNDLER_EXEC_ARGV: JSON.stringify(bundlerExecArgv),
        },
      }
    );

    return {
      stderr,
      results: JSON.parse(stdout),
      contents: bundlePaths.map((file) => fs.readFileSync(file, 'utf8')),
    };
  }

  it('compiles bundles in worker processes that exit when the pool closes', async () => {
    const { results, contents, stderr } = await compile([
      'a.bundle',
      'broken.bundle',
      'c.bundle',
    ]);

    expect(results).toEqual([
      { composedSourceMap: false },
      expect.stringMatching(/broken\.bundle.*invalid bundle/s),
      { composedSourceMap: false },
    ]);
    expect(contents).toEqual(['bytecode:js', 'js', 'bytecode:js']);
    expect(stderr).toBe('');
  }, 20_000);

  it('does not make workers wait for a debugger', async () => {
    const { results, stderr } = await compile(
      ['a.bundle'],
      ['--inspect-brk=0']
    );

    expect(results).toEqual([{ composedSourceMap: false }]);
    expect(stderr).toBe('');
  }, 20_000);
});
