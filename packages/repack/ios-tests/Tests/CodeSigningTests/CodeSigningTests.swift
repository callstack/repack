import CodeSigning
import XCTest

/// Runs every case of `Fixtures/cases.json` through `CodeSigningUtils`.
/// The fixtures are produced by `generate-fixtures.js`.
final class CodeSigningTests: XCTestCase {
    struct Fixtures: Decodable {
        let cases: [Case]
    }

    struct Case: Decodable {
        let name: String
        /// File content as loaded by `ScriptManager`, base64-encoded. `nil` when the file is missing.
        let file: String?
        /// Public key passed in the script locator. `nil` falls back to the Info.plist.
        let publicKey: String?
        /// Whether a token is expected to be found in the file.
        let hasToken: Bool
        /// Bundle expected after stripping the token, base64-encoded.
        let bundle: String?
        /// `CodeSigningError` code, or 0 when verification succeeds.
        let errorCode: Int
    }

    func testFixtures() throws {
        let url = try XCTUnwrap(Bundle.module.url(forResource: "cases", withExtension: "json", subdirectory: "Fixtures"))
        let fixtures = try JSONDecoder().decode(Fixtures.self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(fixtures.cases.count, 0)

        for fixture in fixtures.cases {
            let file = try fixture.file.map { try XCTUnwrap(Data(base64Encoded: $0), fixture.name) }

            let extracted = CodeSigningUtils.extractBundleAndToken(withFileContent: file)
            let bundle = extracted["bundle"] as? Data
            let token = extracted["token"] as? String

            XCTAssertEqual(token != nil, fixture.hasToken, "token of '\(fixture.name)'")
            XCTAssertEqual(bundle?.base64EncodedString(), fixture.bundle, "bundle of '\(fixture.name)'")

            var errorCode = 0
            do {
                try CodeSigningUtils.verifyBundle(withToken: token, fileContent: bundle, publicKey: fixture.publicKey)
            } catch let error as NSError {
                XCTAssertEqual(error.domain, CodeSigningErrorDomain, "error domain of '\(fixture.name)'")
                XCTAssertNotNil(error.localizedFailureReason, "failure reason of '\(fixture.name)'")
                errorCode = error.code
            }
            XCTAssertEqual(errorCode, fixture.errorCode, "result of '\(fixture.name)'")
        }
    }

    func testErrorCodesAreStable() {
        // These values are part of the error reported to JavaScript.
        XCTAssertEqual(CodeSigningError.tokenNotFound.rawValue, 10)
        XCTAssertEqual(CodeSigningError.tokenInvalid.rawValue, 11)
        XCTAssertEqual(CodeSigningError.tokenDecodingFailed.rawValue, 12)
        XCTAssertEqual(CodeSigningError.tokenVerificationFailed.rawValue, 13)
        XCTAssertEqual(CodeSigningError.publicKeyNotFound.rawValue, 14)
        XCTAssertEqual(CodeSigningError.publicKeyInvalid.rawValue, 15)
        XCTAssertEqual(CodeSigningError.bundleVerificationFailed.rawValue, 16)
        XCTAssertEqual(CodeSigningErrorDomain, "CodeSigningError")
    }
}
