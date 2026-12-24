# @callstack/repack-dev-server

## 5.6.0

No changes in this release.

## 5.5.1

No changes in this release.

## 5.5.0

No changes in this release.

## 5.4.6

### Patch Changes

- [#1534](https://github.com/callstack/repack/pull/1534) [`0f96980`](https://github.com/callstack/repack/commit/0f969807ee87bab4332bdea5f6c43ed371e646f2) Thanks [@dannyhw](https://github.com/dannyhw)! - Bump `fastify` to `^5.12.8` and `launch-editor` to `^2.14.2` to pick up security fixes.

## 5.4.5

### Patch Changes

- [`bc43364`](https://github.com/callstack/repack/commit/bc43364846275a47129738d4fcf86dd18413dd6b) Thanks [@dannyhw](https://github.com/dannyhw)! - Harden devtools endpoints (`/open-url`, `/open-stack-frame`, `/reload`): reject cross-origin browser requests and only open `http(s)` URLs.

## 5.4.4

No changes in this release.

## 5.4.3

### Patch Changes

- [#1513](https://github.com/callstack/repack/pull/1513) [`e0b86ba`](https://github.com/callstack/repack/commit/e0b86ba64453a53e2fcbbba126ea8297ffe612cb) Thanks [@dannyhw](https://github.com/dannyhw)! - Silence the fastify `FSTDEP023` deprecation warning printed on every dev server start by passing request log suppression through fastify's `logController` option instead of the deprecated top-level `disableRequestLogging` option

- [#1495](https://github.com/callstack/repack/pull/1495) [`44431b3`](https://github.com/callstack/repack/commit/44431b3cea3bca36de9cfb493221f11f3892a1c8) Thanks [@dannyhw](https://github.com/dannyhw)! - Fix dev server shutdown hanging on Node 18 with fastify 5.12+ by force-closing open connections on stop

- [#1486](https://github.com/callstack/repack/pull/1486) [`fd8e33e`](https://github.com/callstack/repack/commit/fd8e33e587e4a2866087aeea266b6f809562a5f2) Thanks [@dannyhw](https://github.com/dannyhw)! - Update `image-size` to v2 and `fastify` to 5.12.5 to resolve security advisories

## 5.4.2

## 5.4.1

## 5.4.0

### Patch Changes

- [#1434](https://github.com/callstack/repack/pull/1434) [`ed1003f`](https://github.com/callstack/repack/commit/ed1003fe1eec193001724ad239b279f543438b13) Thanks [@MikitasK](https://github.com/MikitasK)! - Fix development symbolication for Module Federation host and remote bundles. The host now follows a remote bundle's declared source map, invalid generated webpack source URLs no longer invalidate an otherwise usable map, symbolication continues when an individual frame cannot be mapped, and code frames use the matching source map's embedded source content. The dev server also logs the first useful symbolicated runtime frame as a fallback when opening the source file from the device is delayed.

- [#1470](https://github.com/callstack/repack/pull/1470) [`4a36980`](https://github.com/callstack/repack/commit/4a36980ad0b7a0d362b95cbab03474ff52be4ea4) Thanks [@dannyhw](https://github.com/dannyhw)! - Fix source map source names and development stack frames for files whose path
  URLs would encode.

  - `babel-loader` and `babel-swc-loader` no longer set `sourceRoot`. Webpack, and
    Rspack whenever Babel produced the map, prepended it to the absolute source
    path, so project files were named `src/<dir>/<absolute path>` in development
    and release source maps.
  - The dev server now returns symbolicated file names exactly as the bundler
    emitted them. Before, `source-map` percent-encoded them, so a frame outside the
    project root came back as `[projectRoot%5E2]/...`, and a path with a space or
    non-ASCII character came back encoded. The encoded name broke opening the file
    from LogBox and reading its source when the map has no embedded content.
  - Development asset requests with an encoded directory name no longer 404.

## 5.3.0

### Patch Changes

- [#1409](https://github.com/callstack/repack/pull/1409) [`742d575`](https://github.com/callstack/repack/commit/742d57551dc652b3e1803e72d8f021f9e22363de) Thanks [@dannyhw](https://github.com/dannyhw)! - Update dependencies to resolve reported security advisories.

  `@callstack/repack-dev-server` raises its minimum versions for `@fastify/middie`, `fastify`, `http-proxy-middleware`, `launch-editor` and `ws`. `@callstack/repack` raises `image-size`, and pins `terser-webpack-plugin` to 5.5.0: it no longer depends on the vulnerable `serialize-javascript`, and it is the last release before 5.6.0, which silently skips minification under Rspack and leaves production bundles unminified. All bumps stay within the existing major versions, so there are no API changes.

## 5.2.5

### Patch Changes

- [#1371](https://github.com/callstack/repack/pull/1371) [`1ab6e4e`](https://github.com/callstack/repack/commit/1ab6e4ee5e466f97b5583aad5940d1371f252299) Thanks [@jbroma](https://github.com/jbroma)! - Avoid crashing Android apps when opening React Native DevTools by handling cross-origin `Network.loadNetworkResource` requests inside the dev server.

## 5.2.4

### Patch Changes

- [#1346](https://github.com/callstack/repack/pull/1346) [`aaf3cc968666e91586fd655053b75e0b2cc11cb1`](https://github.com/callstack/repack/commit/aaf3cc968666e91586fd655053b75e0b2cc11cb1) Thanks [@jbroma](https://github.com/jbroma)! - Upgrade Fastify to v5 to resolve CVE-2026-25223 (HIGH severity). Updated `fastify`, `@fastify/middie`, `@fastify/sensible`, `fastify-plugin`, and `fastify-favicon` to their v5-compatible versions.

## 5.2.3

## 5.2.2

## 5.2.1

## 5.2.0

### Minor Changes

- [#1228](https://github.com/callstack/repack/pull/1228) [`e480ed6dd21cabc114601e8d42afd936ad2a6d75`](https://github.com/callstack/repack/commit/e480ed6dd21cabc114601e8d42afd936ad2a6d75) Thanks [@jbroma](https://github.com/jbroma)! - Drop dependency on `@react-native/dev-middleware` and obtain dev middleware dynamically depending on version of React Native in the project

- [#1227](https://github.com/callstack/repack/pull/1227) [`cc9c132dd29380b8e63b4b2c266d1de9c513100e`](https://github.com/callstack/repack/commit/cc9c132dd29380b8e63b4b2c266d1de9c513100e) Thanks [@jbroma](https://github.com/jbroma)! - Support RN 80 in React Native DevTools integration

- [#1234](https://github.com/callstack/repack/pull/1234) [`e0ffbc0816240150c13ec9008e8a14593177ecb5`](https://github.com/callstack/repack/commit/e0ffbc0816240150c13ec9008e8a14593177ecb5) Thanks [@jbroma](https://github.com/jbroma)! - Add support for adding custom middlewares to the DevServer through `setupMiddlewares` configuration option

### Patch Changes

- [#1172](https://github.com/callstack/repack/pull/1172) [`b15b7d77a60747c11d82fd9f7cf56833527e4caa`](https://github.com/callstack/repack/commit/b15b7d77a60747c11d82fd9f7cf56833527e4caa) Thanks [@jbroma](https://github.com/jbroma)! - Fix opening stack frame source file from LogBox

## 5.1.3

## 5.1.2

### Patch Changes

- [#1168](https://github.com/callstack/repack/pull/1168) [`71a989b82e97f5d5cdc12a8e6edfaad47636b13e`](https://github.com/callstack/repack/commit/71a989b82e97f5d5cdc12a8e6edfaad47636b13e) Thanks [@jbroma](https://github.com/jbroma)! - Fix React Native DevTools not showing source maps for MF2 remotes

## 5.1.1

## 5.1.0

### Minor Changes

- [#1073](https://github.com/callstack/repack/pull/1073) [`84952ac`](https://github.com/callstack/repack/commit/84952acfd2ac0f03c5512e13c66395c7b8526df6) Thanks [@jbroma](https://github.com/jbroma)! - Add support for setting up proxy in DevServer for redirecting requests

### Patch Changes

- [#1137](https://github.com/callstack/repack/pull/1137) [`996942f`](https://github.com/callstack/repack/commit/996942f8776a0777b99406918f673193b66cde19) Thanks [@jbroma](https://github.com/jbroma)! - Support `application/json` type of payload for `/symbolicate` requests

## 5.1.0-rc.0

### Minor Changes

- [#1073](https://github.com/callstack/repack/pull/1073) [`84952ac`](https://github.com/callstack/repack/commit/84952acfd2ac0f03c5512e13c66395c7b8526df6) Thanks [@jbroma](https://github.com/jbroma)! - Add support for setting up proxy in DevServer for redirecting requests

### Patch Changes

- [#1137](https://github.com/callstack/repack/pull/1137) [`996942f`](https://github.com/callstack/repack/commit/996942f8776a0777b99406918f673193b66cde19) Thanks [@jbroma](https://github.com/jbroma)! - Support `application/json` type of payload for `/symbolicate` requests

## 5.0.6

## 5.0.5

## 5.0.4

## 5.0.3

### Patch Changes

- [#1086](https://github.com/callstack/repack/pull/1086) [`8e8aad6`](https://github.com/callstack/repack/commit/8e8aad6cfe0669ef01d7071e86a680a498e1b811) Thanks [@jbroma](https://github.com/jbroma)! - Hide "JavaScriptLogs have moved..." message

## 5.0.2

### Patch Changes

- [#1081](https://github.com/callstack/repack/pull/1081) [`30d7330`](https://github.com/callstack/repack/commit/30d73301971ee27efabd7e8c8d9549dd94b38b69) Thanks [@jbroma](https://github.com/jbroma)! - Drop dependency on `@react-native-community/cli-server-api` in the DevServer

## 5.0.1

## 5.0.0

### Major Changes

- [#912](https://github.com/callstack/repack/pull/912) [`07d0566`](https://github.com/callstack/repack/commit/07d05663b9b758001e390635f75097b85a8b2436) Thanks [@jbroma](https://github.com/jbroma)! - BREAKING CHANGES: Removed `devServerEnabled` option from assets-loader and `devServer` from Repack plugin configuration - they are now obtained automatically from configuration.

  Added new `config.devServer` field to configure development server properties with type-safe http/https configuration, special host values (local-ip, local-ipv4, local-ipv6), and enhanced HTTPS configuration with full HttpsServerOptions support.

### Minor Changes

- [#1005](https://github.com/callstack/repack/pull/1005) [`4e10aa6`](https://github.com/callstack/repack/commit/4e10aa6a0c198823bf1b682d9d2e87c39657ac65) Thanks [@jbroma](https://github.com/jbroma)! - Reworked DevServer HMR pipeline - improved performance & recovery from errors

## 5.0.0-rc.12

### Minor Changes

- [#1005](https://github.com/callstack/repack/pull/1005) [`4e10aa6`](https://github.com/callstack/repack/commit/4e10aa6a0c198823bf1b682d9d2e87c39657ac65) Thanks [@jbroma](https://github.com/jbroma)! - Reworked DevServer HMR pipeline - improved performance & recovery from errors

## 5.0.0-rc.11

### Major Changes

- [#912](https://github.com/callstack/repack/pull/912) [`07d0566`](https://github.com/callstack/repack/commit/07d05663b9b758001e390635f75097b85a8b2436) Thanks [@jbroma](https://github.com/jbroma)! - BREAKING CHANGES: Removed `devServerEnabled` option from assets-loader and `devServer` from Repack plugin configuration - they are now obtained automatically from configuration.

  Added new `config.devServer` field to configure development server properties with type-safe http/https configuration, special host values (local-ip, local-ipv4, local-ipv6), and enhanced HTTPS configuration with full HttpsServerOptions support.

## 5.0.0-rc.10

## 5.0.0-rc.9

## 5.0.0-rc.8

## 5.0.0-rc.7

## 5.0.0-rc.6

## 5.0.0-rc.5

## 5.0.0-rc.4

## 5.0.0-rc.3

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

- [#508](https://github.com/callstack/repack/pull/508) [`fec8962`](https://github.com/callstack/repack/commit/fec8962b45f3d744d7c41e8f6eeae0a2310c7693) Thanks [@RafikiTiki](https://github.com/RafikiTiki)! - - Fixed deprecated remote debugger integration:
  - Removed vendored code and used middlewares from `@react-native-community/cli-server-api`
  - Removed `package/debugger-app` and replaced it with `@react-native-community/cli-debugger-ui`
  - Removed vendored code responsible for integration with Flipper debugger & custom implementation of the Hermes Inspector Proxy
  - Added integration with `@react-native/dev-middleware` which enables us to use both Flipper and new experimental debugger

### Patch Changes

- [#567](https://github.com/callstack/repack/pull/567) [`6417da7`](https://github.com/callstack/repack/commit/6417da7ba72e39602735062198165c998e4e19cf) Thanks [@kerm1it](https://github.com/kerm1it)! - Notify clients on all platforms when sending an HMR event update

- [#554](https://github.com/callstack/repack/pull/554) [`ed82e29`](https://github.com/callstack/repack/commit/ed82e29c2871411fd73616f29a7d4b75ff3dd913) Thanks [@jbroma](https://github.com/jbroma)! - Fix path to `favicon.ico` on Windows

- [#464](https://github.com/callstack/repack/pull/464) [`72c770b`](https://github.com/callstack/repack/commit/72c770bb4ac5540a3c73cf244ca861069a37b045) Thanks [@jbroma](https://github.com/jbroma)! - Upgrade TypeScript, ESLint, TypeDoc in the repository

## 4.0.0-rc.2

## 4.0.0-rc.1

### Patch Changes

- [#554](https://github.com/callstack/repack/pull/554) [`ed82e29`](https://github.com/callstack/repack/commit/ed82e29c2871411fd73616f29a7d4b75ff3dd913) Thanks [@jbroma](https://github.com/jbroma)! - Fix path to favicon.ico on Windows

## 4.0.0-rc.0

### Major Changes

- [#430](https://github.com/callstack/repack/pull/430) [`0d96b11`](https://github.com/callstack/repack/commit/0d96b11ff3a6e2c21eb622e21ff7947db29a3272) Thanks [@jbroma](https://github.com/jbroma)! - BREAKING CHANGE: Upgrade to Node 18, drop support for Node 16.

### Patch Changes

- [#464](https://github.com/callstack/repack/pull/464) [`72c770b`](https://github.com/callstack/repack/commit/72c770bb4ac5540a3c73cf244ca861069a37b045) Thanks [@jbroma](https://github.com/jbroma)! - chore: upgrade TypeScript, ESLint, TypeDoc

## 1.1.0

### Minor Changes

- [#475](https://github.com/callstack/repack/pull/475) [`cc997a2`](https://github.com/callstack/repack/commit/cc997a2f84b4835f8fe597487b0cde6f41b4b7f0) Thanks [@szymonrybczak](https://github.com/szymonrybczak)! - Added X-React-Native-Project-Root header, so the RN CLI picks up the running bundler correctly

## 1.0.2

### Patch Changes

- [#441](https://github.com/callstack/repack/pull/441) [`a66785d`](https://github.com/callstack/repack/commit/a66785d4bdb629ab9abce2bf5fc0dc4b632072ef) Thanks [@hexboy](https://github.com/hexboy)! - fix(dev-server): fix Failed to open stack frame in editor error

* [#426](https://github.com/callstack/repack/pull/426) [`719c2ef`](https://github.com/callstack/repack/commit/719c2ef3e1af0c82de8042de2c5c21ab88a287ea) Thanks [@jbroma](https://github.com/jbroma)! - Upgraded source-map to 0.7.4

## 1.0.1

### Patch Changes

- [#308](https://github.com/callstack/repack/pull/308) [`ad9581a`](https://github.com/callstack/repack/commit/ad9581a6d690b128991a9d64374ecb4b8d49c413) Thanks [@jbroma](https://github.com/jbroma)! - Make all packages compatible with Node v18

- Updated dependencies [[`ad9581a`](https://github.com/callstack/repack/commit/ad9581a6d690b128991a9d64374ecb4b8d49c413)]:
  - @callstack/repack-debugger-app@1.0.2

## 1.0.0

### Major Changes

- [#186](https://github.com/callstack/repack/pull/186) [`05d126e`](https://github.com/callstack/repack/commit/05d126e63802f0702a9e353e762f8b6a77fcd73e) Thanks [@zamotany](https://github.com/zamotany)! - ### Bundler-agnostic development server

  Extracted development server from `@callstack/repack` into a separate package and made it bundler-agnostic.

### Minor Changes

- [#189](https://github.com/callstack/repack/pull/189) [`bc42023`](https://github.com/callstack/repack/commit/bc420236687047752cf1ee42204b2f510aec144a) Thanks [@zamotany](https://github.com/zamotany)! - ### Development server API

  Added API endpoints to `@callstack/repack-dev-server`:

  - `GET /api/platforms` - List all platforms with active compilations
  - `GET /api/:platform/assets` - List all assets (`name` and `size`) for a given compilation
  - `GET /api/:platform/stats` - Get compilation stats
  - Websocket server under `/api` URI for logs and compilations events

* [#230](https://github.com/callstack/repack/pull/230) [`e6dc69d`](https://github.com/callstack/repack/commit/e6dc69d35f287af08d09944edd8e6d12f28484cf) Thanks [@jbinda](https://github.com/jbinda)! - Introduce `fastify-favicon` plugin to prevent server logger from emitting error log related to `GET 400 /favicon.ico` when requesting bundles via browser.

- [#239](https://github.com/callstack/repack/pull/239) [`6d65156`](https://github.com/callstack/repack/commit/6d65156366bc88edefdae7a3d0310ddbcdf48886) Thanks [@jbinda](https://github.com/jbinda)! - Expose favicon.ico in devserver

### Patch Changes

- [#238](https://github.com/callstack/repack/pull/238) [`b913b89`](https://github.com/callstack/repack/commit/b913b8981334854cc13076af2a9c8a12bc465d1b) Thanks [@jbinda](https://github.com/jbinda)! - Add `archive` script in dev-server

* [#200](https://github.com/callstack/repack/pull/200) [`c75cdc7`](https://github.com/callstack/repack/commit/c75cdc7a44351bb4702232e603031e2880f2839d) Thanks [@zamotany](https://github.com/zamotany)! - Prevent server logger from emitting log to API WS server before WS servers are created.

* Updated dependencies [[`05d126e`](https://github.com/callstack/repack/commit/05d126e63802f0702a9e353e762f8b6a77fcd73e)]:
  - @callstack/repack-debugger-app@1.0.0

## 1.0.0-next.3

### Minor Changes

- [#230](https://github.com/callstack/repack/pull/230) [`e6dc69d`](https://github.com/callstack/repack/commit/e6dc69d35f287af08d09944edd8e6d12f28484cf) Thanks [@jbinda](https://github.com/jbinda)! - Introduce `fastify-favicon` plugin to prevent server logger from emitting error log related to `GET 400 /favicon.ico` when requesting bundles via browser.

* [#239](https://github.com/callstack/repack/pull/239) [`6d65156`](https://github.com/callstack/repack/commit/6d65156366bc88edefdae7a3d0310ddbcdf48886) Thanks [@jbinda](https://github.com/jbinda)! - Expose favicon.ico in devserver

### Patch Changes

- [#238](https://github.com/callstack/repack/pull/238) [`b913b89`](https://github.com/callstack/repack/commit/b913b8981334854cc13076af2a9c8a12bc465d1b) Thanks [@jbinda](https://github.com/jbinda)! - Add `archive` script in dev-server

## 1.0.0-next.2

### Patch Changes

- [#200](https://github.com/callstack/repack/pull/200) [`c75cdc7`](https://github.com/callstack/repack/commit/c75cdc7a44351bb4702232e603031e2880f2839d) Thanks [@zamotany](https://github.com/zamotany)! - Prevent server logger from emitting log to API WS server before WS servers are created.

## 1.0.0-next.1

### Minor Changes

- ### Development server API

  Added API endpoints to `@callstack/repack-dev-server`:

  - `GET /api/platforms` - List all platforms with active compilations
  - `GET /api/:platform/assets` - List all assets (`name` and `size`) for a given compilation
  - `GET /api/:platform/stats` - Get compilation stats
  - Websocket server under `/api` URI for logs and compilations events

## 1.0.0-next.0

### Major Changes

- ### Bundler-agnostic development server

  Extracted development server from `@callstack/repack` into a separate package and made it bundler-agnostic.

### Patch Changes

- Updated dependencies []:
  - @callstack/repack-debugger-app@1.0.0-next.0
