// Backwards-compatibility shim, not a Swift-generated header.
//
// Until Re.Pack 5.6 this pod contained Swift sources, so Xcode generated a
// `callstack_repack-Swift.h` header for it. The documentation told Objective-C
// apps to import that header to reach `ScriptManager` (for example to set
// `ScriptManager.urlSessionFactory`). The Swift sources were rewritten in
// Objective-C to support Swift Package Manager, so the generated header is
// gone. This file keeps those existing imports compiling.
//
// New code should import "ScriptManager.h" instead.
// TODO: remove in the next major version (Re.Pack 6).

#import "ScriptManager.h"
