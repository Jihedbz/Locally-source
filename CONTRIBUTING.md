# Contributing to Locally

Thanks for wanting to help. Bug reports, ideas, docs fixes and code are all welcome.

## Reporting bugs and suggesting features

Check the [existing issues](https://github.com/Jihedbz/Locally-source/issues) first, then open a new one with the bug report or feature request template.

For large or architectural changes, please open an issue before writing code.

## Setup

You need Node.js, npm, a stable Rust toolchain and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your OS.

```bash
git clone https://github.com/<your-username>/Locally-source.git
cd Locally-source
npm install
npm run tauri dev
```

## Making a change

1. Fork the repository and create a branch, for example `fix/git-status`.
2. Keep each pull request to one fix or feature.
3. Add or update tests when behavior changes.
4. Run the checks below.
5. Open a pull request that says what changed and how you tested it.

## Checks

```bash
npm run lint
npm run type-check
npm run format:check
npm run test:run
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
cargo test --manifest-path src-tauri/Cargo.toml
```

For browser workflows:

```bash
npm run test:e2e:install
npm run test:e2e
```

The end-to-end tests use mocked Tauri calls, so also try filesystem and process changes in the desktop app.

## Guidelines

- Don't commit secrets or generated output (builds, test reports).
- Changes should not break Windows, macOS or Linux.

## Security

Please don't report vulnerabilities in public issues. Use **Security > Report a vulnerability** on the repository.
