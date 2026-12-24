# @callstack/repack-init

## 5.6.0

No changes in this release.

## 5.5.1

No changes in this release.

## 5.5.0

No changes in this release.

## 5.4.6

No changes in this release.

## 5.4.5

No changes in this release.

## 5.4.4

No changes in this release.

## 5.4.3

No changes in this release.

## 5.4.2

### Patch Changes

- [#1482](https://github.com/callstack/repack/pull/1482) [`4139cf3`](https://github.com/callstack/repack/commit/4139cf3b9fa5f0f80260bfd0b783621543bf3949) Thanks [@jacekAtCK](https://github.com/jacekAtCK)! - Bootstrap new projects with React Native 0.87.1 and refresh the default bundler dependencies to `@rspack/core@^1.7.12`, `@swc/helpers@^0.5.23`, `webpack@^5.111.1` and `terser-webpack-plugin@^5.6.1`. Generated Rspack and webpack configs now enable package exports (`getResolveOptions({ enablePackageExports: true })`).

## 5.4.1

## 5.4.0

### Patch Changes

- [#1424](https://github.com/callstack/repack/pull/1424) [`8dcc116`](https://github.com/callstack/repack/commit/8dcc116c291fe7fb7eb9f0f6c9640058e83a9c50) Thanks [@jbroma](https://github.com/jbroma)! - Add the unified `@callstack/repack/commands` entry point with automatic bundler detection and a `--bundler` override. Re.Pack Init now uses it, while bundler-specific entry points remain available with deprecation warnings.

## 5.3.0

## 5.2.5

### Patch Changes

- [#1373](https://github.com/callstack/repack/pull/1373) [`1f81fe8`](https://github.com/callstack/repack/commit/1f81fe8d853610f927e9d314593657e5b29aa1d7) Thanks [@jbroma](https://github.com/jbroma)! - Add support for bootstrapping new Re.Pack projects with React Native 0.84.1 and refresh the default bundler dependency versions used during initialization.

- [#1370](https://github.com/callstack/repack/pull/1370) [`84acbdd`](https://github.com/callstack/repack/commit/84acbdde35e35132738b5540a0a5d38160718333) Thanks [@jbroma](https://github.com/jbroma)! - Fix npm-based project creation by using `npm exec ... -- rnc-cli` instead of a nested `npx` invocation, and pass a fully qualified React Native patch version to the React Native CLI.

## 5.2.4

## 5.2.3

## 5.2.2

## 5.2.1

## 5.2.0

### Minor Changes

- [#1232](https://github.com/callstack/repack/pull/1232) [`2fdeed7abb6c4ed9d1a0d58839ae4287427b837c`](https://github.com/callstack/repack/commit/2fdeed7abb6c4ed9d1a0d58839ae4287427b837c) Thanks [@jbroma](https://github.com/jbroma)! - Declare support for React Native 0.80

- [#1260](https://github.com/callstack/repack/pull/1260) [`6201bcd1c25673c4bf5a6fa194c6da022da55f2d`](https://github.com/callstack/repack/commit/6201bcd1c25673c4bf5a6fa194c6da022da55f2d) Thanks [@jbroma](https://github.com/jbroma)! - Declare support for React Native 0.81

## 5.1.3

### Patch Changes

- [#1188](https://github.com/callstack/repack/pull/1188) [`768e36f152a3ff0cb0ddc69e3d37520f4b3bfeb0`](https://github.com/callstack/repack/commit/768e36f152a3ff0cb0ddc69e3d37520f4b3bfeb0) Thanks [@jbroma](https://github.com/jbroma)! - Fix `@callstack/repack-init` installing unsupported versions of `react-native`

## 5.1.2

## 5.1.1

## 5.1.0

### Patch Changes

- [#1125](https://github.com/callstack/repack/pull/1125) [`1bb5e77`](https://github.com/callstack/repack/commit/1bb5e77f12a51094b0901945857210f6781ce9b6) Thanks [@jbroma](https://github.com/jbroma)! - Bump versions of dependencies for `repack-init`

## 5.1.0-rc.0

### Patch Changes

- [#1125](https://github.com/callstack/repack/pull/1125) [`1bb5e77`](https://github.com/callstack/repack/commit/1bb5e77f12a51094b0901945857210f6781ce9b6) Thanks [@jbroma](https://github.com/jbroma)! - Bump versions of dependencies for `repack-init`

## 5.0.6

## 5.0.5

## 5.0.4

### Patch Changes

- [#1093](https://github.com/callstack/repack/pull/1093) [`89de28f`](https://github.com/callstack/repack/commit/89de28f60638f365cfaff196cc0e68053228326a) Thanks [@jbroma](https://github.com/jbroma)! - Use newest minor version of Re.Pack when creating a project with `repack-init`

## 5.0.3

## 5.0.2

### Patch Changes

- [#1079](https://github.com/callstack/repack/pull/1079) [`2ac8f7b`](https://github.com/callstack/repack/commit/2ac8f7b26027686c1ed46ce8176c21c08f056337) Thanks [@jbroma](https://github.com/jbroma)! - Fix init picking up wrong root directory when migrating existing projects

## 5.0.1

### Patch Changes

- [#1067](https://github.com/callstack/repack/pull/1067) [`c9c01ee`](https://github.com/callstack/repack/commit/c9c01ee15291f08465345d5bdc614b0d37642a18) Thanks [@szymonrybczak](https://github.com/szymonrybczak)! - Override commit for new projects created with `npx @callstack/repack-init`.

## 5.0.0

### Minor Changes

- [#990](https://github.com/callstack/repack/pull/990) [`36f14c1`](https://github.com/callstack/repack/commit/36f14c13849985e57fae32189348d1f321ba3a5e) Thanks [@jbroma](https://github.com/jbroma)! - Make template configs slimmer & Use static config by default

- [#810](https://github.com/callstack/repack/pull/810) [`46330d7`](https://github.com/callstack/repack/commit/46330d70db99a372046baf8ee4565e4a21e5b4f3) Thanks [@jbroma](https://github.com/jbroma)! - Include `@rspack/plugin-react-refresh` with Re.Pack instead of requiring user to install it

- [#869](https://github.com/callstack/repack/pull/869) [`30fa495`](https://github.com/callstack/repack/commit/30fa4955008460fc94926a8d2cefb2efbd198cb5) Thanks [@jbroma](https://github.com/jbroma)! - Use `@react-native-community/cli` explictly iOS project settings (through `CLI_PATH`).

  Drop (unofficial) support for modyfing Android config for RN versions < 0.71.

### Patch Changes

- [#943](https://github.com/callstack/repack/pull/943) [`a4a9801`](https://github.com/callstack/repack/commit/a4a9801c0ee473ad7e87095d9a829ecc47fd4056) Thanks [@szymonrybczak](https://github.com/szymonrybczak)! - Hide `cd` log when project exsists

- [#1001](https://github.com/callstack/repack/pull/1001) [`078bc4c`](https://github.com/callstack/repack/commit/078bc4c551811d114619b7632bb8da1ccd683b53) Thanks [@jbroma](https://github.com/jbroma)! - Fix init failing when ran from within the monorepo

- [#1051](https://github.com/callstack/repack/pull/1051) [`f60b583`](https://github.com/callstack/repack/commit/f60b5838f8594309ec5cb52404e384be4b025235) Thanks [@jbroma](https://github.com/jbroma)! - Use gradient in welcome message

- [#998](https://github.com/callstack/repack/pull/998) [`2107f2c`](https://github.com/callstack/repack/commit/2107f2c9eef4de0aad047cdad207d0bc3460ae57) Thanks [@szymonrybczak](https://github.com/szymonrybczak)! - Remove `checkReactNative` util function.

## 5.0.0-rc.12

## 5.0.0-rc.11

### Minor Changes

- [#990](https://github.com/callstack/repack/pull/990) [`36f14c1`](https://github.com/callstack/repack/commit/36f14c13849985e57fae32189348d1f321ba3a5e) Thanks [@jbroma](https://github.com/jbroma)! - Make template configs slimmer & Use static config by default

### Patch Changes

- [#943](https://github.com/callstack/repack/pull/943) [`a4a9801`](https://github.com/callstack/repack/commit/a4a9801c0ee473ad7e87095d9a829ecc47fd4056) Thanks [@szymonrybczak](https://github.com/szymonrybczak)! - Hide `cd` log when project exsists

- [#1001](https://github.com/callstack/repack/pull/1001) [`078bc4c`](https://github.com/callstack/repack/commit/078bc4c551811d114619b7632bb8da1ccd683b53) Thanks [@jbroma](https://github.com/jbroma)! - Fix init failing when ran from within the monorepo

- [#998](https://github.com/callstack/repack/pull/998) [`2107f2c`](https://github.com/callstack/repack/commit/2107f2c9eef4de0aad047cdad207d0bc3460ae57) Thanks [@szymonrybczak](https://github.com/szymonrybczak)! - Remove `checkReactNative` util function.

## 5.0.0-rc.10

## 5.0.0-rc.9

## 5.0.0-rc.8

## 5.0.0-rc.7

### Minor Changes

- [#869](https://github.com/callstack/repack/pull/869) [`30fa495`](https://github.com/callstack/repack/commit/30fa4955008460fc94926a8d2cefb2efbd198cb5) Thanks [@jbroma](https://github.com/jbroma)! - Use `@react-native-community/cli` explictly iOS project settings (through `CLI_PATH`).

  Drop (unofficial) support for modyfing Android config for RN versions < 0.71.

## 5.0.0-rc.6

## 5.0.0-rc.5

## 5.0.0-rc.4

## 5.0.0-rc.3

### Minor Changes

- [#810](https://github.com/callstack/repack/pull/810) [`46330d7`](https://github.com/callstack/repack/commit/46330d70db99a372046baf8ee4565e4a21e5b4f3) Thanks [@jbroma](https://github.com/jbroma)! - Include `@rspack/plugin-react-refresh` with Re.Pack instead of requiring user to install it

## 5.0.0-rc.2

## 5.0.0-rc.1

## 5.0.0-rc.0

## 5.0.0-alpha.0

## 4.3.3

## 4.3.2

## 4.3.1

## 4.3.0

## 4.2.0

## 4.1.1

## 4.1.0

## 4.0.0

### Major Changes

- [#430](https://github.com/callstack/repack/pull/430) [`0d96b11`](https://github.com/callstack/repack/commit/0d96b11ff3a6e2c21eb622e21ff7947db29a3272) Thanks [@jbroma](https://github.com/jbroma)! - Upgrade to Node 18, drop support for Node 16

### Minor Changes

- [#557](https://github.com/callstack/repack/pull/557) [`8a57f57`](https://github.com/callstack/repack/commit/8a57f57912748efe806dbac52e29a8f4e238652d) Thanks [@jbroma](https://github.com/jbroma)! - Add `custom-version` flag for selecting custom Re.Pack version to install

### Patch Changes

- [#464](https://github.com/callstack/repack/pull/464) [`72c770b`](https://github.com/callstack/repack/commit/72c770bb4ac5540a3c73cf244ca861069a37b045) Thanks [@jbroma](https://github.com/jbroma)! - Upgrade TypeScript, ESLint, TypeDoc in the repository

## 4.0.0-rc.2

## 4.0.0-rc.1

### Minor Changes

- [#557](https://github.com/callstack/repack/pull/557) [`8a57f57`](https://github.com/callstack/repack/commit/8a57f57912748efe806dbac52e29a8f4e238652d) Thanks [@jbroma](https://github.com/jbroma)! - add `custom-version` flag

## 4.0.0-rc.0

### Major Changes

- [#430](https://github.com/callstack/repack/pull/430) [`0d96b11`](https://github.com/callstack/repack/commit/0d96b11ff3a6e2c21eb622e21ff7947db29a3272) Thanks [@jbroma](https://github.com/jbroma)! - BREAKING CHANGE: Upgrade to Node 18, drop support for Node 16.

### Patch Changes

- [#464](https://github.com/callstack/repack/pull/464) [`72c770b`](https://github.com/callstack/repack/commit/72c770bb4ac5540a3c73cf244ca861069a37b045) Thanks [@jbroma](https://github.com/jbroma)! - chore: upgrade TypeScript, ESLint, TypeDoc

## 1.1.0

### Minor Changes

- [#428](https://github.com/callstack/repack/pull/428) [`8a68670`](https://github.com/callstack/repack/commit/8a68670ed14a92341a68cd469330644df168bbeb) Thanks [@jbroma](https://github.com/jbroma)! - Init: Support bun for installing Re.Pack dependencies

## 1.0.4

### Patch Changes

- [#405](https://github.com/callstack/repack/pull/405) [`cbbb5b4`](https://github.com/callstack/repack/commit/cbbb5b485107dc46c4d2bb9f0578237bf4e50fdc) Thanks [@jbroma](https://github.com/jbroma)! - Fix bad behaviour of repack-init when run inside of a monorepo

## 1.0.3

### Patch Changes

- [#363](https://github.com/callstack/repack/pull/363) [`470f10a`](https://github.com/callstack/repack/commit/470f10a7b54ddebd8bd6f4ae65f290c00905d086) Thanks [@jbroma](https://github.com/jbroma)! - Fix bad package name when creating/updating react-native.config.js

## 1.0.2

### Patch Changes

- Build the package properly before publishing to npm 🤦

## 1.0.1

### Patch Changes

- [#357](https://github.com/callstack/repack/pull/357) [`c3e4777`](https://github.com/callstack/repack/commit/c3e4777f91089dcf01ff646c4bcb2e8c6c52b518) Thanks [@jbroma](https://github.com/jbroma)! - Fix executable config in package.json for `init` package

## 1.0.0

### Major Changes

- [#356](https://github.com/callstack/repack/pull/356) [`17faa69`](https://github.com/callstack/repack/commit/17faa69c727827e8ed62ca6a5c5d838d9995d7ce) Thanks [@jbroma](https://github.com/jbroma)! - Introducing `@callstack/repack-init`, which helps you setup RePack in your project in seconds!

  Usage:

  ```
  npx @callstack/repack-init
  ```
