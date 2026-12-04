import type { Compiler as RspackCompiler } from '@rspack/core';
import type { Compiler as WebpackCompiler } from 'webpack';
import { BabelPlugin } from './BabelPlugin.js';
import { DevelopmentPlugin } from './DevelopmentPlugin.js';
import { JsonParsePlugin } from './JsonParsePlugin.js';
import { LoggerPlugin, type LoggerPluginConfig } from './LoggerPlugin.js';
import { NativeEntryPlugin } from './NativeEntryPlugin/index.js';
import { OutputPlugin, type OutputPluginConfig } from './OutputPlugin/index.js';
import { RepackTargetPlugin } from './RepackTargetPlugin/index.js';
import { SourceMapPlugin } from './SourceMapPlugin.js';

/**
 * {@link RepackPlugin} configuration options.
 */
export interface RepackPluginConfig {
  /** Target application platform. */
  platform?: string;

  /**
   * Options to configure {@link LoggerPlugin}'s `output`.
   *
   * Setting this to `false` disables {@link LoggerPlugin}.
   */
  logger?: LoggerPluginConfig['output'] | boolean;

  /**
   * Output options specifying where to save generated bundle, source map and assets.
   *
   * Refer to {@link OutputPluginConfig.output} for more details.
   */
  output?: OutputPluginConfig['output'];

  /**
   * Absolute location to JS file with initialization logic for React Native.
   * Useful if you want to built for out-of-tree platforms.
   */
  initializeCore?: string;

  /**
   * Options specifying how to deal with extra chunks generated in the compilation,
   * usually by using dynamic `import(...)` function.
   *
   * Refer to {@link OutputPluginConfig.extraChunks} for more details.
   */
  extraChunks?: OutputPluginConfig['extraChunks'];

  /**
   * Sets `module.generator.json.JSONParse`. `false` bundles `.json` files as JS objects,
   * which is faster on Hermes in release builds. Needs Rspack 1.3+ or webpack 5.99+.
   */
  jsonParse?: boolean;
}

/**
 * Webpack plugin, which abstracts configuration of other Re.Pack's plugin
 * to make Webpack config more readable.
 *
 * @example Usage in Webpack config (ESM):
 * ```ts
 * import * as Repack from '@callstack/repack';
 *
 * export default (env) => {
 *   const {
 *     mode = 'development',
 *     platform,
 *   } = env;
 *
 *   return {
 *     plugins: [
 *       new Repack.RepackPlugin({
 *         platform,
 *       }),
 *     ],
 *   };
 * };
 * ```
 *
 * Internally, `RepackPlugin` configures the following plugins:
 * - `webpack.DefinePlugin` with `__DEV__` global
 * - {@link AssetsResolverPlugin}
 * - {@link OutputPlugin}
 * - {@link DevelopmentPlugin}
 * - {@link RepackTargetPlugin}
 * - `webpack.SourceMapDevToolPlugin`
 * - {@link LoggerPlugin}
 *
 * `RepackPlugin` provides a sensible defaults, but can be customized to some extent.
 * If you need more control, it's recommended to remove `RepackPlugin` and use other plugins
 * directly, eg:
 * ```ts
 * import * as Repack from '@callstack/repack';
 *
 * new Repack.plugins.AssetsResolverPlugin();
 * ```
 *
 * @category Webpack Plugin
 */
export class RepackPlugin {
  constructor(private config: RepackPluginConfig = {}) {
    if (this.config.logger === undefined || this.config.logger === true) {
      this.config.logger = {};
    }
  }

  apply(compiler: RspackCompiler): void;
  apply(compiler: WebpackCompiler): void;

  apply(__compiler: unknown) {
    const compiler = __compiler as RspackCompiler;

    const platform = this.config.platform ?? (compiler.options.name as string);

    new compiler.webpack.DefinePlugin({
      __DEV__: JSON.stringify(compiler.options.mode === 'development'),
    }).apply(compiler);

    new BabelPlugin({ platform }).apply(compiler);

    new OutputPlugin({
      platform,
      enabled: !compiler.options.devServer,
      context: compiler.options.context!,
      output: this.config.output ?? {},
      extraChunks: this.config.extraChunks,
    }).apply(compiler);

    new NativeEntryPlugin({
      initializeCoreLocation: this.config.initializeCore,
    }).apply(compiler);

    new RepackTargetPlugin().apply(compiler);

    new DevelopmentPlugin({ platform }).apply(compiler);

    new SourceMapPlugin({ platform }).apply(compiler);

    if (this.config.jsonParse !== undefined) {
      new JsonParsePlugin(this.config.jsonParse).apply(compiler);
    }

    if (typeof this.config.logger === 'object') {
      new LoggerPlugin({
        output: { console: true, ...this.config.logger },
      }).apply(compiler);
    }
  }
}
