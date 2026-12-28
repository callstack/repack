import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runAdbReverse } from '../runAdbReverse.js';

// fake `adb` with one unauthorized and one working device
const ADB_SCRIPT = `#!/bin/sh
echo "$@" >> "$ADB_LOG"
if [ "$1" = "devices" ]; then
  printf 'List of devices attached\\nphone\\tunauthorized\\nemulator-5554\\tdevice\\n\\n'
elif [ "$2" = "phone" ]; then
  echo "error: device unauthorized." >&2
  exit 1
fi
`;

// the fake `adb` is a shell script
const describeUnix = process.platform === 'win32' ? describe.skip : describe;

describeUnix('runAdbReverse', () => {
  const env = { ...process.env };
  let sdk: string;
  let adbLog: string;

  beforeEach(() => {
    sdk = fs.mkdtempSync(path.join(os.tmpdir(), 'android sdk '));
    adbLog = path.join(sdk, 'adb.log');
    fs.mkdirSync(path.join(sdk, 'platform-tools'));
    fs.writeFileSync(path.join(sdk, 'platform-tools', 'adb'), ADB_SCRIPT, {
      mode: 0o755,
    });
    process.env.ANDROID_HOME = sdk;
    process.env.ADB_LOG = adbLog;
  });

  afterEach(() => {
    process.env = { ...env };
    fs.rmSync(sdk, { recursive: true });
  });

  it('should reverse the port on every device when the SDK path has a space and one device fails', async () => {
    const logger = {
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    };

    await runAdbReverse({ logger, port: 8081, verbose: true });

    expect(fs.readFileSync(adbLog, 'utf8').trim().split('\n')).toEqual([
      'devices',
      '-s phone reverse tcp:8081 tcp:8081',
      '-s emulator-5554 reverse tcp:8081 tcp:8081',
    ]);
    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith(
      '[ADB] port reverse failed for phone: "device unauthorized."'
    );
    expect(logger.info).not.toHaveBeenCalled();
  });
});
