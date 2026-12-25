---
"@callstack/repack": patch
---

Fix code-signing verification failing on Android release builds where R8 resource shrinking removed the app's `RepackPublicKey` string. Re.Pack now reads it through a static `R.string.RepackPublicKey` reference, backed by an empty library default that the app's value overrides, so R8 keeps the resource without a `keep.xml` rule.
