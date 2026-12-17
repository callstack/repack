---
"@callstack/repack": minor
---

Add Swift Package Manager support on iOS. The package now ships a `Package.swift` for React Native's SwiftPM autolinking (the default for new apps in React Native 0.89). To make that possible, code signing verification was rewritten in Objective-C on top of `Security.framework`, which also removes the `JWTDecode` and `SwiftyRSA` pods. CocoaPods apps keep working. Native code that imports `callstack_repack-Swift.h` still compiles through a compatibility header, but should switch to `ScriptManager.h`.
