---
"@callstack/repack": patch
---

Fix the iOS `ScriptManager` build on React Native 0.89 with the New Architecture by declaring `jsCallInvoker` on `RCTBridge` in a Re.Pack category. React Native 0.89 removed the declaration from `RCTTurboModule.h`; older versions keep compiling unchanged.
