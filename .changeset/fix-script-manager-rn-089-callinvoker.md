---
"@callstack/repack": patch
---

fix(ios): compile `ScriptManager` on React Native 0.89 by declaring `jsCallInvoker` on `RCTBridge` in a Re.Pack-specific category, so the declaration is available on the new architecture after RN 0.89 removed it from `RCTTurboModule.h`.
