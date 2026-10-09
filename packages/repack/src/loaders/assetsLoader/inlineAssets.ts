import dedent from 'dedent';
import mimeTypes from 'mime-types';
import type { Asset, URISource } from './types.js';

export function inlineAssets({
  assets,
  resourcePath,
}: {
  assets: Asset[];
  resourcePath: string;
}) {
  const mimeType = mimeTypes.lookup(resourcePath) || undefined;

  if (!mimeType) {
    throw new Error(
      `Cannot inline asset for request ${resourcePath} - unable to detect MIME type`
    );
  }

  // keys are always converted to strings
  const sourceSet = assets.reduce(
    (sources, { data, dimensions, scale }) => {
      sources[scale] = {
        uri: `data:${mimeType};base64,${data.toString('base64')}`,
        width: dimensions?.width,
        height: dimensions?.height,
        scale: scale,
      };
      return sources;
    },
    {} as Record<string, URISource>
  );

  // `pickScale` expects scales in ascending order. They are sorted here rather
  // than read with `Object.keys`, which lists integer keys (1, 2, 3) before
  // fractional ones (0.75, 1.5).
  const scales = JSON.stringify(
    assets.map(({ scale }) => scale).sort((a, b) => a - b)
  );

  // Pick the scale matching the device pixel ratio at runtime.
  return dedent`
    var PixelRatio = require('react-native').PixelRatio;
    var AssetSourceResolver = require('react-native/Libraries/Image/AssetSourceResolver').default;
    var prefferedScale = AssetSourceResolver.pickScale(${scales}, PixelRatio.get());

    module.exports = ${JSON.stringify(sourceSet)}[prefferedScale];
  `;
}
