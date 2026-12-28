---
"@callstack/repack": patch
---

Fix `start --https`. The files passed with `--key` and `--cert` are now read instead of using their paths as the certificate, chunks are loaded over `https`, and HMR and client logs connect over `wss`.
