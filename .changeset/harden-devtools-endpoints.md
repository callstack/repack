---
"@callstack/repack-dev-server": patch
---

Harden devtools endpoints (`/open-url`, `/open-stack-frame`, `/reload`): reject cross-origin browser requests and only open `http(s)` URLs.
