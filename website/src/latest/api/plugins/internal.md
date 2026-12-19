# Internal plugins

## OutputPlugin

## LoggerPlugin

## NativeEntryPlugin

Plugin that sets up the React Native entry point for each compilation entry. It adds React Native polyfills, `InitializeCore`, `InitializeScriptManager`, and `IncludeModules` as entry modules processed through the standard loader pipeline. A companion runtime module (`PolyfillsRuntimeModule`) ensures polyfills execute before Module Federation's startup wrapper, regardless of the federation version or bundler used.

Polyfills are read from React Native's `rn-get-polyfills.js` when present (React Native 0.86 and earlier). React Native 0.87 removed that file together with its dependency on `@react-native/js-polyfills`, so the plugin resolves `@react-native/js-polyfills` from the project instead, falling back through `@react-native/metro-config` (which still depends on it and is a devDependency of the default template) and then, in Expo projects, through `expo` and `@expo/metro-config`. If none of them can be found, the build fails with an error asking you to add a version-matched `@react-native/js-polyfills` or `@react-native/metro-config` to your project.

On the React Native 0.87 layout the plugin also prepends resolve aliases: `react-native/Libraries/Image/AssetRegistry` and `@react-native/assets-registry/registry` map to the relocated `src/asset-registry.js`, `react-native/src/private` maps to the on-disk directory so first-party deep imports keep resolving when package exports are enabled, and each explicit subpath export (such as `react-native/setup-env` or `react-native/react-private-interface`) maps to the file its `default` condition points to, so these entry points resolve even with package exports disabled or `react-native` aliased to its directory. A request you alias yourself keeps your target. None of these aliases is added on 0.86 and earlier.

## DevelopmentPlugin

## RepackTargetPlugin

## JsonParsePlugin

Plugin that sets `module.generator.json.JSONParse`. `RepackPlugin` uses it for the [`jsonParse`](/api/plugins/repack#jsonparse) option. It does nothing when `JSONParse` is already set in the config, and on Rspack older than 1.3.0 or webpack older than 5.99.0 it leaves the config untouched, printing a warning when `jsonParse` is `false`.

## BabelPlugin

Plugin that adds `babel-loader` fallback to resolveLoader configuration. This ensures babel-loader can be resolved regardless of the package manager used, as some package managers (like `pnpm`) require loaders to be direct dependencies rather than allowing them to be resolved through nested dependencies.

## CodegenPlugin

Plugin that handles React Native Codegen transforms required by the new architecture. It adds a `babel-loader` rule for processing Native components and modules, similar to how it's done in `@react-native/babel-preset`.

## SourceMapPlugin

Plugin that generates source maps for bundles and chunks based on the `devtool` option. When the dev server is running, `sources` point to the dev server so React Native DevTools can open them. Otherwise, for example with the `bundle` command, `sources` contain absolute paths to the files, unless you set `output.devtoolModuleFilenameTemplate`. Use it to keep build machine paths out of release source maps:

```js
output: {
  devtoolModuleFilenameTemplate: "[resource-path]",
}
```
