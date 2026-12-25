---
"@callstack/repack": patch
---

Fix `start --https`. The files passed with `--key` and `--cert` are now read instead of using their paths as the certificate, and chunks are loaded over `https` when the dev server uses it.
