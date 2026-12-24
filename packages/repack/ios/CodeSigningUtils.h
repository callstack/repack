#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

extern NSErrorDomain const CodeSigningErrorDomain;

typedef NS_ERROR_ENUM(CodeSigningErrorDomain, CodeSigningError){
    CodeSigningErrorTokenNotFound = 10,
    CodeSigningErrorTokenInvalid,
    CodeSigningErrorTokenDecodingFailed,
    CodeSigningErrorTokenVerificationFailed,
    CodeSigningErrorPublicKeyNotFound,
    CodeSigningErrorPublicKeyInvalid,
    CodeSigningErrorBundleVerificationFailed,
};

@interface CodeSigningUtils : NSObject

/// Verifies that `token` is a JWT signed (RS256) with the private counterpart of `publicKey`
/// and that its `hash` claim matches the SHA-256 of `fileContent`.
/// When `publicKey` is nil, falls back to `RepackPublicKey` from the Info.plist.
+ (BOOL)verifyBundleWithToken:(nullable NSString *)token
                  fileContent:(nullable NSData *)fileContent
                    publicKey:(nullable NSString *)publicKey
                        error:(NSError *_Nullable *_Nullable)error;

/// Splits file content into `bundle` and `token`. Both values are `NSNull` when absent.
+ (NSDictionary<NSString *, id> *)extractBundleAndTokenWithFileContent:(nullable NSData *)fileContent;

@end

NS_ASSUME_NONNULL_END
