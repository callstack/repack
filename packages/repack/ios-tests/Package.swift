// swift-tools-version: 5.9
import PackageDescription

// Unit tests for the iOS code signing verifier. Run with `pnpm test:ios`.
//
// This is a separate package because `ios/Package.swift` depends on React
// Native packages that only exist inside an app. `CodeSigningUtils` needs
// nothing but Foundation and Security, so it is compiled here on its own
// (through symlinks into `ios/`) and tested on macOS without a simulator.
let package = Package(
    name: "RepackIOSTests",
    platforms: [.macOS(.v12)],
    targets: [
        .target(
            name: "CodeSigning",
            linkerSettings: [.linkedFramework("Security")]
        ),
        .testTarget(
            name: "CodeSigningTests",
            dependencies: ["CodeSigning"],
            resources: [.copy("Fixtures")]
        ),
    ]
)
