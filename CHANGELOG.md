# Changelog

All notable changes to MeetingMind are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Open-source project scaffolding: MIT license, contributing guide, code of conduct, security policy, issue and pull request templates
- Configurable user identity via `USER_NAME` and `USER_EMAIL`
- Configurable transcription vocabulary via `ASSEMBLYAI_WORD_BOOST` and `WHISPER_INITIAL_PROMPT`
- GitHub Actions workflow for backend syntax checks and frontend builds

### Changed

- Renamed the project to MeetingMind
- Reworked the README for a general open-source audience
- Consolidated setup, audio, Microsoft, and troubleshooting documentation under `docs/`
- Replaced hardcoded personal-name mention detection with a generic identity helper
- Replaced company-specific demo Teams data with neutral sample data
- Docker Compose now reads configuration from `backend/.env`

### Removed

- Former branding, internal URLs, tenant-specific Jira examples, and personal references
- Personal Microsoft Teams debugging scripts
- Scratch status and test-result notes
- A screenshot containing the old branding
