# Changelog

## [Unreleased]

### Fixed

- Prevent UI freeze and white canvas background during high-frequency updates by pre-creating the Web Worker on mount and hardening `DepthCanvas` draw logic with try/catch and transparent background. (PR: #fix-depthcanvas)

### Added

- Automated tests to simulate high-frequency updates and validate throttling behavior.
