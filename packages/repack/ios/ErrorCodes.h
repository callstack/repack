#ifndef ErrorCodes_h
#define ErrorCodes_h

#import <Foundation/Foundation.h>

// Defined `static` so that every file importing this header gets its own copy.
// With external linkage they are emitted by each importer and fail to link.
typedef NSString *ScriptManagerError NS_TYPED_ENUM;
static ScriptManagerError const CodeExecutionFailure = @"CodeExecutionFailure";
static ScriptManagerError const InvalidationFailure = @"InvalidationFailure";
static ScriptManagerError const ScriptDownloadFailure = @"ScriptDownloadFailure";
static ScriptManagerError const UnsupportedScheme = @"UnsupportedScheme";
static ScriptManagerError const ScriptConfigError = @"ScriptConfigError";
static ScriptManagerError const RuntimeUnavailableError = @"RuntimeUnavailableError";
static ScriptManagerError const CallInvokerUnavailableError = @"CallInvokerUnavailableError";

#endif /* ErrorCodes_h */
