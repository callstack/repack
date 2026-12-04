# E2E reviewer: background

The e2e tests of Re.Pack run its tester apps on an emulator or a simulator. Thus, the tests find bundling or runtime bugs before the merge. Each **lane** is one app and the dev servers that it loads code from.

## The lanes

| Lane | App | Dev servers | Bundler config | Workflow |
| --- | --- | --- | --- | --- |
| MF2 | `apps/tester-federation-v2` | 8081 host, 8082 MiniApp remote | `configs/rspack.host-app.mts`, `configs/rspack.mini-app.mts` | `.github/workflows/e2e.yml` |
| Expo | `apps/tester-expo` | 8081 host, 8082 `ExpoWidget` remote (built by `apps/tester-expo-widget`), 8083 `OrdinaryWidget` remote (built by `tester-federation-v2`) | `rspack.config.mjs`; 8082 from `apps/tester-expo-widget/rspack.config.mjs` (enables remote assets); 8083 from `tester-federation-v2/configs/rspack.expo-host-widget.mts` | `.github/workflows/e2e-expo.yml` |

- Both lanes run **Debug** builds. These builds load JavaScript from Re.Pack dev servers. The dev servers use **Rspack** to build the code.
- The Android emulator runs on each PR. The iOS simulator runs on each push to `main` and on manual dispatch.
- The device connects to each dev server as `localhost`. Android uses `adb reverse` for this.
- The build compiles the native code in the apps and in `packages/repack` from source. Thus, a native change runs when a Debug run with a dev server runs that code.
- In MF2, `babel-swc-loader` transforms the JavaScript. In Expo, the Re.Pack `babel-loader` transforms the JavaScript, and `expoBabelLoader` from `repack-expo` wraps that loader. Code that changes only `builtin:swc-loader` rules, for example rules from `getJsTransformRules`, runs in no lane.

## What runs in each lane test

All tests of a lane run the code that Re.Pack adds to each Debug build. Thus, a broken change in this code makes the lane fail at boot or at the first load. This code is:

- the bundler plugins, as the lane apps configure them, and the default Module Federation runtime plugins;
- the runtime modules that Re.Pack injects into each bundle, for example `guardedRequire` from `RepackTargetPlugin`, and `getDevServerLocation`;
- the asset route of the dev server, which serves each bundle, chunk and asset.

The tests use only success paths. No test makes a load fail (`runtime-events` asserts `error: 0`). But a test can get to the failure paths. For example, a lane screen can send a load to a URL that the dev server does not serve.

## What the lanes never reach

The lanes never run these items:

- Release or production builds: the bundle command, minifiers, Hermes bytecode, production source maps, Release code signing, embedded bundles and packaged Android resources;
- webpack;
- Module Federation v1;
- `apps/tester-app`;
- physical devices;
- behavior that is different on an emulator and on a real device.

## Rules to read a PR

- Find where code runs from the code itself. Do not use the location where the PR description tells that the bug occurs. A bug in a Release app is in reach if the changed code also runs in Debug.
- A PR that changes only `apps/**` changes the test setup, not Re.Pack.
- The bundler config of a lane tells which plugins the lane uses. The `package.json` of the app does not tell this: an app can list a plugin that it never uses.
- A dependency update changes the code of that package. For a package that changes only in the lockfile, examine the direct dependency that adds it. A change to a peer range does not change what the lanes install. If you cannot find where a package runs, say this, and do not answer `covered`.
- Examine code for iOS only as if the iOS job ran on the PR. This code runs on `main` after the merge.
- An e2e file that the PR adds counts for `covered` only if you can give a specific wrong change for it. This wrong change must be in the changed lines of the PR, and it must make the file fail.
- A skipped test never counts.

## Where coverage is documented

- `agent_context/e2e-oct2026/design.md`: the test conventions and, for each lane, the "What is covered" table. The table tells what each test file proves and which Re.Pack code it runs. This file is the primary reference for coverage.
- `apps/tester-federation-v2/e2e/*.e2e.ts` and `apps/tester-expo/e2e/*.e2e.ts`: the tests. The values that the tests assert come from the `<Report>` rows of each screen.

Read both from the branch that the PR merges into. If the PR changes them, also read the version in the PR. A test that the PR adds can count (refer to the rules above). But a `design.md` row that the PR adds or changes is only a claim. Compare it with the test code. It is never proof.
