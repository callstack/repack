#import "CodeSigningUtils.h"

#import <CommonCrypto/CommonDigest.h>
#import <Security/Security.h>

NSErrorDomain const CodeSigningErrorDomain = @"CodeSigningError";

// in signed bundles, last 1280 bytes are reserved for the token
static const NSUInteger kSignatureSize = 1280;
// used to denote beginning of the code-signing section of the bundle
// alias for "Repack Code-Signing Signature Begin"
static NSString *const kStartingSequence = @"/* RCSSB */";

static NSString *CodeSigningFailureReason(CodeSigningError code)
{
  switch (code) {
    case CodeSigningErrorTokenNotFound:
      return @"The bundle verification failed because no token for the bundle was found.";
    case CodeSigningErrorTokenInvalid:
      return @"The bundle verification failed because the token is invalid.";
    case CodeSigningErrorTokenDecodingFailed:
      return @"The bundle verification failed because the token could not be decoded.";
    case CodeSigningErrorTokenVerificationFailed:
      return @"The bundle verification failed because token verification was unsuccessful. This might mean the "
             @"token has been tampered with.";
    case CodeSigningErrorPublicKeyNotFound:
      return @"The bundle verification failed because PublicKey was not found in the bundle. Make sure you've "
             @"added the PublicKey to the Info.plist under RepackPublicKey key.";
    case CodeSigningErrorPublicKeyInvalid:
      return @"The bundle verification failed because the PublicKey is invalid.";
    case CodeSigningErrorBundleVerificationFailed:
      return @"The bundle verification failed because the bundle hash is invalid.";
  }
  return @"The bundle verification failed.";
}

static BOOL CodeSigningFail(CodeSigningError code, NSError **error)
{
  if (error != NULL) {
    *error = [NSError errorWithDomain:CodeSigningErrorDomain
                                 code:code
                             userInfo:@{NSLocalizedFailureReasonErrorKey : CodeSigningFailureReason(code)}];
  }
  return NO;
}

static NSData *_Nullable DataFromBase64URL(NSString *base64URL)
{
  // replace the characters -_ with main format equivalents
  NSMutableString *base64 = [base64URL mutableCopy];
  [base64 replaceOccurrencesOfString:@"-" withString:@"+" options:0 range:NSMakeRange(0, base64.length)];
  [base64 replaceOccurrencesOfString:@"_" withString:@"/" options:0 range:NSMakeRange(0, base64.length)];

  // pad the base64 string with "=" so it's divisible by 4
  while (base64.length % 4 != 0) {
    [base64 appendString:@"="];
  }

  return [[NSData alloc] initWithBase64EncodedString:base64 options:0];
}

static NSDictionary *_Nullable JSONObjectFromBase64URL(NSString *base64URL)
{
  NSData *data = DataFromBase64URL(base64URL);
  if (data == nil) {
    return nil;
  }
  id object = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
  return [object isKindOfClass:[NSDictionary class]] ? object : nil;
}

// Reads a DER tag-length header at `*offset`. On success, moves `*offset` to the
// first content byte and stores the content length in `*length`.
static BOOL ReadDERHeader(const uint8_t *bytes, NSUInteger size, NSUInteger *offset, uint8_t tag, NSUInteger *length)
{
  NSUInteger position = *offset;
  if (position + 2 > size || bytes[position] != tag) {
    return NO;
  }
  position += 1;

  NSUInteger contentLength = bytes[position];
  position += 1;
  if (contentLength & 0x80) {
    NSUInteger lengthBytes = contentLength & 0x7f;
    if (lengthBytes == 0 || lengthBytes > sizeof(NSUInteger) || position + lengthBytes > size) {
      return NO;
    }
    contentLength = 0;
    for (NSUInteger i = 0; i < lengthBytes; i++) {
      contentLength = (contentLength << 8) | bytes[position + i];
    }
    position += lengthBytes;
  }

  if (contentLength > size - position) {
    return NO;
  }

  *offset = position;
  *length = contentLength;
  return YES;
}

// `SecKeyCreateWithData` expects a PKCS#1 RSAPublicKey. PEM files produced by
// `openssl rsa -pubout` ("BEGIN PUBLIC KEY") wrap it in an X.509
// SubjectPublicKeyInfo, which has to be stripped first.
static NSData *_Nullable PKCS1DataFromPublicKeyData(NSData *keyData)
{
  static const uint8_t kTagInteger = 0x02;
  static const uint8_t kTagBitString = 0x03;
  static const uint8_t kTagSequence = 0x30;

  const uint8_t *bytes = keyData.bytes;
  NSUInteger size = keyData.length;
  NSUInteger offset = 0;
  NSUInteger length = 0;

  if (!ReadDERHeader(bytes, size, &offset, kTagSequence, &length) || offset >= size) {
    return nil;
  }

  // RSAPublicKey ::= SEQUENCE { modulus INTEGER, publicExponent INTEGER }
  if (bytes[offset] == kTagInteger) {
    return keyData;
  }

  // SubjectPublicKeyInfo ::= SEQUENCE { algorithm AlgorithmIdentifier, subjectPublicKey BIT STRING }
  if (!ReadDERHeader(bytes, size, &offset, kTagSequence, &length)) {
    return nil;
  }
  offset += length;

  if (!ReadDERHeader(bytes, size, &offset, kTagBitString, &length) || length < 1) {
    return nil;
  }
  // first byte of a BIT STRING is the number of unused bits, always 0 for keys
  if (bytes[offset] != 0x00) {
    return nil;
  }

  return [keyData subdataWithRange:NSMakeRange(offset + 1, length - 1)];
}

static SecKeyRef _Nullable CreatePublicKeyFromPEM(NSString *pem) CF_RETURNS_RETAINED
{
  NSMutableString *base64 = [NSMutableString string];
  for (NSString *line in [pem componentsSeparatedByCharactersInSet:[NSCharacterSet newlineCharacterSet]]) {
    NSString *trimmed = [line stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
    if ([trimmed hasPrefix:@"-----BEGIN"] || [trimmed hasPrefix:@"-----END"]) {
      continue;
    }
    [base64 appendString:trimmed];
  }
  if (base64.length == 0) {
    return NULL;
  }

  NSData *decoded = [[NSData alloc] initWithBase64EncodedString:base64
                                                        options:NSDataBase64DecodingIgnoreUnknownCharacters];
  if (decoded == nil) {
    return NULL;
  }

  NSData *keyData = PKCS1DataFromPublicKeyData(decoded);
  if (keyData == nil) {
    return NULL;
  }

  NSDictionary *attributes = @{
    (__bridge id)kSecAttrKeyType : (__bridge id)kSecAttrKeyTypeRSA,
    (__bridge id)kSecAttrKeyClass : (__bridge id)kSecAttrKeyClassPublic,
  };
  return SecKeyCreateWithData((__bridge CFDataRef)keyData, (__bridge CFDictionaryRef)attributes, NULL);
}

static NSString *SHA256Hex(NSData *content)
{
  uint8_t hash[CC_SHA256_DIGEST_LENGTH];
  CC_SHA256(content.bytes, (CC_LONG)content.length, hash);

  NSMutableString *hex = [NSMutableString stringWithCapacity:CC_SHA256_DIGEST_LENGTH * 2];
  for (NSUInteger i = 0; i < CC_SHA256_DIGEST_LENGTH; i++) {
    [hex appendFormat:@"%02x", hash[i]];
  }
  return hex;
}

@implementation CodeSigningUtils

+ (nullable NSString *)publicKeyFromInfoPlist
{
  // obtain public key embedded into the bundle from infoPlist under a key RepackPublicKey
  id publicKey = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"RepackPublicKey"];
  return [publicKey isKindOfClass:[NSString class]] ? publicKey : nil;
}

// Verifies the RS256 signature of the token and returns its payload.
+ (nullable NSDictionary *)decodeAndVerifyToken:(NSString *)token
                                      publicKey:(NSString *)publicKey
                                          error:(NSError **)error
{
  NSArray<NSString *> *parts = [token componentsSeparatedByString:@"."];
  if (parts.count != 3) {
    CodeSigningFail(CodeSigningErrorTokenDecodingFailed, error);
    return nil;
  }

  NSDictionary *header = JSONObjectFromBase64URL(parts[0]);
  NSDictionary *payload = JSONObjectFromBase64URL(parts[1]);
  if (header == nil || payload == nil) {
    CodeSigningFail(CodeSigningErrorTokenDecodingFailed, error);
    return nil;
  }

  NSData *signature = DataFromBase64URL(parts[2]);
  if (signature == nil) {
    CodeSigningFail(CodeSigningErrorTokenInvalid, error);
    return nil;
  }

  SecKeyRef key = CreatePublicKeyFromPEM(
      [publicKey stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]]);
  if (key == NULL) {
    CodeSigningFail(CodeSigningErrorPublicKeyInvalid, error);
    return nil;
  }

  // use b64-encoded header and payload for signature verification
  NSString *tokenWithoutSignature = [NSString stringWithFormat:@"%@.%@", parts[0], parts[1]];
  NSData *message = [tokenWithoutSignature dataUsingEncoding:NSUTF8StringEncoding];

  // The algorithm is fixed to RS256 regardless of the `alg` header of the token.
  Boolean verified = false;
  if (message != nil) {
    verified = SecKeyVerifySignature(
        key,
        kSecKeyAlgorithmRSASignatureMessagePKCS1v15SHA256,
        (__bridge CFDataRef)message,
        (__bridge CFDataRef)signature,
        NULL);
  }
  CFRelease(key);

  if (message == nil) {
    CodeSigningFail(CodeSigningErrorTokenInvalid, error);
    return nil;
  }
  if (!verified) {
    CodeSigningFail(CodeSigningErrorTokenVerificationFailed, error);
    return nil;
  }

  return payload;
}

+ (BOOL)verifyBundleWithToken:(NSString *)token
                  fileContent:(NSData *)fileContent
                    publicKey:(NSString *)publicKey
                        error:(NSError **)error
{
  if (token == nil) {
    return CodeSigningFail(CodeSigningErrorTokenNotFound, error);
  }

  NSString *resolvedPublicKey = publicKey ?: [self publicKeyFromInfoPlist];
  if (resolvedPublicKey == nil) {
    return CodeSigningFail(CodeSigningErrorPublicKeyNotFound, error);
  }

  NSDictionary *payload = [self decodeAndVerifyToken:token publicKey:resolvedPublicKey error:error];
  if (payload == nil) {
    return NO;
  }

  id contentHash = payload[@"hash"];
  if (![contentHash isKindOfClass:[NSString class]]) {
    return CodeSigningFail(CodeSigningErrorTokenInvalid, error);
  }

  if (fileContent == nil || ![contentHash isEqualToString:SHA256Hex(fileContent)]) {
    return CodeSigningFail(CodeSigningErrorBundleVerificationFailed, error);
  }

  return YES;
}

+ (NSDictionary<NSString *, id> *)extractBundleAndTokenWithFileContent:(NSData *)fileContent
{
  if (fileContent == nil) {
    return @{@"bundle" : [NSNull null], @"token" : [NSNull null]};
  }

  // if bundle is smaller than 1280 bytes, treat it as unsigned
  if (fileContent.length < kSignatureSize) {
    return @{@"bundle" : fileContent, @"token" : [NSNull null]};
  }

  // extract the last 1280 bytes
  NSUInteger bundleSize = fileContent.length - kSignatureSize;
  NSData *lastBytes = [fileContent subdataWithRange:NSMakeRange(bundleSize, kSignatureSize)];
  NSString *signatureString = [[NSString alloc] initWithData:lastBytes encoding:NSUTF8StringEncoding];

  if (signatureString == nil || ![signatureString hasPrefix:kStartingSequence]) {
    // bundle is not signed, so consider all bytes as bundle
    return @{@"bundle" : fileContent, @"token" : [NSNull null]};
  }

  // bundle is signed
  NSData *bundle = [fileContent subdataWithRange:NSMakeRange(0, bundleSize)];
  NSString *token = [signatureString stringByReplacingOccurrencesOfString:kStartingSequence withString:@""];
  token = [token stringByReplacingOccurrencesOfString:@"\0" withString:@""];
  token = [token stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];

  return @{@"bundle" : bundle, @"token" : token};
}

@end
