# <p align="center">Locally</p>

<p align="center">
  <strong>A focused desktop workspace for creating, organizing, and maintaining local web projects.</strong>
</p>

<p align="center">
  <a href="https://github.com/Jihedbz/Locally-source/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Jihedbz/Locally-source/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-blue" /></a>
  <a href="https://github.com/Jihedbz/Locally-source/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/Jihedbz/Locally-source?style=flat&logo=github" /></a>
</p>

<p align="center">
  <a href="https://github.com/Jihedbz/Locally-source">Repository</a>
  ·
  <a href="#features">Features</a>
  ·
  <a href="#getting-started">Getting Started</a>
  ·
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  <img alt="Locally project dashboard" src="public\v2-hero.png" />
</p>

Locally is an open-source desktop application built with React, TypeScript, Rust, and Tauri. It brings project creation, package management, development-server controls, cleanup, Git status, and developer utilities into one native workspace.

> **Project status:** Locally is in active development. Core workflows are implemented and the application is suitable for community testing, with packaging and cross-platform polish continuing.
>
> **Development disclosure:** This project was developed with AI-assisted "vibe coding" support. It is actively reviewed and tested, but you may encounter rough edges, incomplete workflows, or areas that need further hardening.

## Screenshots

<p align="center">
  <img alt="Locally projects screenshot placeholder" src="public\v2-git.png" />
</p>

<p align="center">
  <img alt="Locally package management screenshot placeholder" src="public\v2-packages.png" />
</p>

<p align="center">
  <img alt="Locally security and audit" src="public\v2-security.png" />
</p>

## Features

### Project management

- Create Next.js, Angular, React/Vite, and Vue/Vite projects.
- Import existing projects from the filesystem and detect supported framework types.
- Search projects and switch between grid and list views.
- Pin, tag, color, and track projects.
- Store project metadata locally under the Tauri application-data directory.
- Open a project in the native file explorer, VS Code/Cursor-style editor, or terminal.
- Delete projects with managed-path validation.

### Development workflow

- Start and stop a project's npm development server.
- Monitor running process state and stop processes when the application exits.
- View Git branch, clean/dirty state, staged, modified, and untracked file counts.
- View the latest commit details.
- Fetch or pull from the configured repository.
- Clean generated folders and files such as `node_modules`, `dist`, `.next`, `target`, and coverage output.

### npm management

- Inspect production and development dependencies.
- Search the npm registry and view package metadata.
- Install or remove packages.
- Install a specific package version.
- Update packages to their latest version.
- List outdated dependencies.
- Run npm security audits and apply available fixes.
- Cancel package operations that are in progress.

### Developer tools

- Format and validate JSON.
- Encode and decode Base64.
- Generate common cryptographic hashes.
- Decode JWT payloads.
- Match regular expressions.
- Compare text differences.

### Application experience

- Responsive Tauri desktop window with a collapsible sidebar.
- Grid and list project layouts.
- Light, dark, and system theme modes.
- Local Devicon framework icons and Lucide interface icons.
- Persistent Zustand application state.
- Loading, empty, alert, confirmation, and error states.

## Architecture

Locally uses a native Rust backend with a React WebView frontend:

```text
React + TypeScript
        │
        │ Tauri IPC invoke handlers
        ▼
Rust command modules
        │
        ├── Project creation and discovery
        ├── npm and process execution
        ├── Git status and operations
        ├── Cleanup and filesystem operations
        └── Native system integration
```

### Frontend

- React 18 and React Router
- TypeScript and Vite
- Tailwind CSS 4 and Radix UI
- Zustand for application state
- Devicon and Lucide for framework and interface icons

### Backend

- Rust and Tauri 2
- Tokio for asynchronous work
- Serde for serialized IPC data
- Tauri plugins for dialogs, filesystem access, shell operations, opening resources, clipboard access, and persisted scope
- A shared `ProcessManager` for development-server and package-process lifecycle

### IPC and data flow

1. React invokes a Tauri command from a typed frontend wrapper.
2. The Rust command validates project paths and arguments.
3. Filesystem, npm, Git, or process operations run through the backend.
4. Serializable results or structured `AppError` values return to the frontend.
5. Zustand stores and React components render the result.

Project metadata is persisted in the Tauri app-data directory, while projects remain normal directories on the user's filesystem.

## Project structure

```text
src/
├── components/       Shared UI and application layout
├── hooks/            Frontend project and state hooks
├── lib/              Tauri wrappers and utility functions
├── pages/            Application routes and feature screens
├── store/            Zustand stores
└── types/            Shared frontend types

src-tauri/
├── src/
│   ├── commands/     Project, npm, Git, cleanup, and system commands
│   ├── config.rs     Application configuration
│   ├── lib.rs        Tauri setup and command registration
│   ├── types.rs      Serialized types and backend errors
│   └── utils.rs      Command execution and process management
└── tauri.conf.json   Desktop build and window configuration

e2e/                  Playwright browser workflows
.github/workflows/    CI and release automation
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) and npm
- A stable [Rust](https://rust-lang.org/tools/install/) toolchain
- Tauri platform prerequisites
- npm available on `PATH`

#### Windows

- Microsoft Edge WebView2
- Visual Studio C++ Build Tools
- Windows SDK

#### Linux

On Ubuntu or Debian-based systems:

```bash
sudo apt-get update
sudo apt-get install -y \
  libwebkit2gtk-4.1-dev \
  libappindicator3-dev \
  librsvg2-dev \
  patchelf
```

### Installation

```bash
git clone https://github.com/Jihedbz/Locally-source.git
cd Locally-source
npm install
```

### Run Locally

```bash
npm run tauri dev
```

This starts the Vite frontend and the Tauri desktop application.

### Run the frontend only

```bash
npm run dev
```

The frontend development server is configured to use `http://localhost:1420`.

## Development and validation

### Frontend

```bash
npm run test:run
npm run test
npm run test:ui
npm run lint
npm run type-check
npm run format:check
npm run build
```

### End-to-end tests

```bash
npm run test:e2e:install
npm run test:e2e
```

Playwright executes browser workflows against a Vite instance with browser-safe Tauri IPC mocks. Native filesystem and process behavior should also be tested with the desktop application.

### Rust

```bash
cargo check --manifest-path src-tauri/Cargo.toml
cargo test --manifest-path src-tauri/Cargo.toml
```

### Continuous integration

GitHub Actions runs formatting, linting, TypeScript checks, frontend builds, unit tests, and Playwright browser workflows for pushes and pull requests. A separate release workflow builds Tauri artifacts for Windows, macOS, and Linux when changes are pushed to `release`.

## Current roadmap

- Expand project import and framework auto-detection.
- Add deeper Git workflows and branch synchronization feedback.
- Improve live output and cancellation for project scaffolding.
- Add richer project health, tags, notes, and workspace organization.
- Expand template support beyond the current four frameworks.
- Improve E2E coverage for real npm, import, and process workflows.
- Strengthen cross-platform release packaging and update tooling.
- Add environment-variable and script-management workflows.

## Contributing

Contributions are welcome. Before submitting a change:

1. Fork the repository and create a focused feature branch.
2. Keep changes scoped to one behavior or feature.
3. Add or update focused unit and E2E tests when behavior changes.
4. Run formatting, linting, type-checking, tests, and builds.
5. Open a pull request with a clear summary and verification steps.

For significant architectural changes, open an issue first so maintainers and contributors can align on the approach.

Please keep the codebase professional: no secrets in source control, no generated build output in commits, and no runtime assumptions that break Windows, macOS, or Linux support.

## Security

Do not report security vulnerabilities in public issues. Open a private security report through the repository's security channel once it is configured, and include reproduction steps, impact, affected versions, and a suggested remediation when available.

## Acknowledgements

Locally is built on React, Tauri, Rust, Vite, Tailwind CSS, Radix UI, Zustand, Devicon, and Lucide.
