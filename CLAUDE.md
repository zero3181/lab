# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Gudok is a cross-platform iOS/macOS SwiftUI application built with Xcode 16.4. The project supports multiple Apple platforms including iOS 18.5+, macOS 15.5+, and visionOS 2.5+.

## Development Commands

### Building and Testing
- **Build project**: Open `Gudok.xcodeproj` in Xcode and use Cmd+B, or use `xcodebuild -project Gudok.xcodeproj -scheme Gudok build`
- **Run tests**: Use Cmd+U in Xcode, or `xcodebuild test -project Gudok.xcodeproj -scheme Gudok -destination 'platform=iOS Simulator,name=iPhone 15'`
- **Run unit tests only**: `xcodebuild test -project Gudok.xcodeproj -scheme Gudok -only-testing:GudokTests`
- **Run UI tests only**: `xcodebuild test -project Gudok.xcodeproj -scheme Gudok -only-testing:GudokUITests`

### Running the Application
- **iOS Simulator**: Open project in Xcode, select iOS simulator, press Cmd+R
- **macOS**: Open project in Xcode, select "My Mac" destination, press Cmd+R
- **Command line build**: `xcodebuild -project Gudok.xcodeproj -scheme Gudok -destination 'generic/platform=iOS' clean build`

## Project Architecture

### Core Structure
- **App Entry Point**: `GudokApp.swift` - Main App struct using SwiftUI's `@main` attribute
- **Main View**: `ContentView.swift` - Primary SwiftUI view with basic "Hello, world!" interface
- **Testing**: 
  - Unit tests in `GudokTests/` using Swift Testing framework (`import Testing`)
  - UI tests in `GudokUITests/` using XCTest framework (`import XCTest`)

### Build Configuration
- **Bundle Identifier**: YK.Gudok
- **Deployment Targets**: iOS 18.5, macOS 15.5, visionOS 2.5
- **Swift Version**: 5.0
- **Sandboxing**: App sandbox enabled with read-only user file access
- **SwiftUI Previews**: Enabled for rapid UI development

### Platform Support
The app is configured as a universal app supporting:
- iPhone and iPad (iOS)
- Mac (macOS with Mac Catalyst)
- Apple Vision Pro (visionOS)

### Testing Strategy
- Unit tests use the new Swift Testing framework with `@Test` attributes
- UI tests use traditional XCTest with `XCTestCase` subclasses
- Performance testing included for app launch metrics

## Development Notes

- The project uses SwiftUI's modern declarative UI framework
- Assets are managed through `Assets.xcassets` with app icon and accent color
- The project follows Apple's standard Xcode project structure
- Entitlements configured for sandboxed execution with minimal permissions