---
"@callstack/repack": patch
---

Fix `adb reverse` not running when the Android SDK path contains a space, and stopping at the first device that fails (for example an unauthorized phone) instead of continuing with the others.
