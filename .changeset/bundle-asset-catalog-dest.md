---
"@callstack/repack": patch
---

Fix the `bundle` command failing with `unknown option '--asset-catalog-dest'` when an iOS app sets `RCTUseAssetCatalog` (React Native 0.88+, on by default in the React Native 0.89 template). PNG and JPEG images now go into the `RNAssets.xcassets` image sets React Native loads them from; other assets are still copied to `--assets-dest`. Builds without the option are unchanged.
