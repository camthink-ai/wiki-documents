---
description: "Contributing to the NeoMind main project: development setup, code standards (Rust clippy / frontend ESLint), commit conventions, CI pipeline, PR workflow, and testing requirements."
keywords: [NeoMind, contributing, CI, PR, code standards, Conventional Commits]
tags: [NeoMind, Developer Guide]
sidebar_label: "Contributing"
---

# Contributing Guide

Welcome to contributing to NeoMind! This guide covers development setup, code standards, commit conventions, CI pipeline, and PR workflow.

> **Recommended: AI-assisted development**: Before contributing, read the [AI-Assisted Development Guide](./5-ai-assisted-development.md) — use Claude Code to explore the codebase, generate implementations, and run tests at double the speed.

## Development Setup

```bash
# 1. Fork & clone
git clone https://github.com/<your-username>/NeoMind.git
cd NeoMind

# 2. Install dependencies
cargo build                    # Rust backend
cd web && npm install          # Frontend

# 3. Start the dev environment
cargo run -p neomind-cli -- serve   # Backend (port 9375)
npm run dev                         # Frontend (port 5173)
```

**Toolchain requirements**:
- Rust 1.92.0+ (pinned in `rust-toolchain.toml`, edition 2021)
- Node.js 20+
- No extra system dependencies (no protobuf/protoc or other code-generation steps)

## Code Standards

### Rust

The project uses default `rustfmt` and `clippy` configuration (no custom `.rustfmt.toml`).

```bash
# Must run before committing (matches every CI gate)
./scripts/verify-all.sh

# Or run the Rust gates individually
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo test --workspace --locked --features neomind-agent/test-utils
```

> **macOS Homebrew Clippy PATH trap**: `rust-toolchain.toml` pins `1.92.0`. If `/opt/homebrew/bin/cargo` comes first on `PATH`, Homebrew's newer `clippy-driver` is used instead and emits false warnings. Prepend the toolchain bin dir (and omit `+1.92.0`):
> ```bash
> PATH="$HOME/.rustup/toolchains/1.92.0-aarch64-apple-darwin/bin:$PATH" \
>   cargo clippy --workspace --all-targets --locked -- -D warnings
> ```
> **Why `--features neomind-agent/test-utils` is required**: `behavior_tests.rs` and the mock-LLM suites are gated behind that feature, so a plain `cargo test --workspace` skips them and reports green on a tree CI would fail.

Key conventions:
- Public types must have doc comments (`///`)
- Use `Result<T, E>` for error handling — no `unwrap()` / `expect()` (except in tests)
- Async code uses the Tokio runtime
- Re-exports (`pub use`) should only include types actually used externally — the project regularly cleans dead re-exports

### Frontend

```bash
cd web
npm run lint           # ESLint (--max-warnings 0, zero-warning baseline)
npx tsc --noEmit       # TypeScript typecheck
npx vitest run         # Vitest unit tests
npm run build:check    # Production build + circular chunk + bundle budget check
```

Key conventions (see `web/DESIGN_SPEC.md` for full details):
- **Colors**: Use only design token class names (`text-success`, `bg-error-light`). **Never** hardcode Tailwind palette colors (`bg-blue-500`)
- **Icons**: Use only `lucide-react`, imported via `@/design-system/icons`
- **Loading states**: Page-level uses skeleton screens (`LoadingState variant="page"`), button-level uses Spinners
- **Dialogs**: Use `UnifiedFormDialog` (forms) or `FullScreenDialog` (builders). Don't use raw `Dialog`
- **i18n**: All user-visible text must go through the `t()` function, with feature namespaces lazy-loaded on demand — no hardcoded strings
- **Offline assets & line-count ratchet**: Zero external CDN font requests (self-hosted `@fontsource-variable/plus-jakarta-sans`); ESLint enforces a `max-lines: 500` ratchet for all new and refactored files

## Commit Conventions

The project follows [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>
```

| type | Purpose | Example |
|------|---------|---------|
| `feat` | New feature | `feat(web): redesign About page with hero card` |
| `fix` | Bug fix | `fix(devices): 4-state connection model with per-device offline timeout` |
| `ci` | CI/CD changes | `ci: auto-cleanup old releases after publish` |
| `chore` | Misc (deps, refactoring) | `chore: bump neomind-extension-sdk to 0.8.1` |
| `docs` | Documentation | `docs: enrich extension management user guide` |
| `refactor` | Refactoring (no behavior change) | `refactor(web): unify data source config factories` |
| `chore(release)` | Release | `chore(release): v1.5.0` |

Common scopes: `web` (frontend), `devices`, `agent`, `extension`, `rules`, `api`, `cli`, `messages`, `storage`.

```bash
# Commit example
git commit -m "feat(agent): add event trigger context section to tool system prompt"
```

## PR Workflow

1. **Create a branch**: Branch off `main`, name it `feat/<short-description>` or `fix/<issue-id>`
2. **Develop**: Commit in small steps, each following Conventional Commits
3. **Local verification**:

```bash
./scripts/verify-all.sh
cd web && npm run build:check
# Validate CHANGELOG format before release
python3 scripts/extract_changelog.py --version 1.5.0 --check
```

4. **Push & open PR**: PR title uses Conventional Commits format. Description includes:
   - **Summary**: 1-3 bullet points of changes
   - **Test plan**: What you tested and how
5. **CI passes**: All CI checks must be green (see next section)
6. **Code Review**: At least one maintainer approval
7. **Merge**: Squash merge into `main`

## CI Pipeline

The project runs two GitHub Actions pipelines:

**1. CI Checks (`.github/workflows/ci.yml`)** — runs on every PR and every push to `main`:

| Job | Content |
|-----|---------|
| **Frontend checks** | `npm run lint` (`--max-warnings 0`) → `npx tsc --noEmit` → `npx vitest run` → `npm run build:check` → Playwright Chromium + `node scripts/smoke-chunks.mjs` route-chunk smoke |
| **Skill ↔ CLI drift** | Verifies skill manifests stay in sync with CLI commands |
| **llama.cpp pin sync** | `python3 scripts/check_llama_pin_sync.py` verifies llama.cpp version pins are in sync |
| **Skill parser tests** | `cargo test -p neomind-agent --lib skills::` |
| **Rust lint** | `cargo fmt --all -- --check` + `cargo clippy --workspace --all-targets --locked -- -D warnings` |
| **Rust tests** | `cargo test --workspace --locked --features neomind-agent/test-utils` (full workspace test suite) |
| **Desktop checks** | `web/src-tauri` `cargo check --locked` (standalone Tauri workspace compile check) |
| **cargo audit** | Dependency security advisory scan |

**2. Build (`.github/workflows/build.yml`)** — the release pipeline, triggered by a **tag push or manually**:

| Job | Dependencies & Content | Artifacts |
|-----|------------------------|-----------|
| **Quality gates** | Reuses all checks from `ci.yml`; if any gate fails, all downstream builds are skipped | — |
| **Frontend** | `needs: quality-gates`; `npm run build:check` | `frontend-dist` and `neomind-web.tar.gz` |
| **Desktop** | `needs: build-frontend`; Tauri build (macOS arm64 / Windows x86_64 / Linux x86_64 / Linux arm64) | 4 platform desktop installers |
| **Server** | `needs: quality-gates`; `cargo build --release` (Linux amd64 / Linux arm64 / Darwin arm64), native capability IPC smoke on Linux amd64 (`capability_e2e_test`), plus separated `*-debug-symbols.tar.gz` on Linux | 3 platform server binaries + Linux debug symbol sidecars |
| **Release** | `needs: [build-frontend, build-desktop, build-server]`; uploads artifacts to GitHub Release; `cleanup-releases` then deletes old releases (keeps latest 3) | GitHub Release assets |

> `build-frontend` and `build-server` run in parallel once `quality-gates` passes; `build-desktop` depends on `build-frontend`; `release` / `cleanup-releases` run sequentially afterwards.

## Testing Requirements

| Test type | Command | When to run |
|-----------|---------|-------------|
| Rust unit tests | `cargo test --workspace --locked --features neomind-agent/test-utils` | After every Rust code change |
| Rust integration tests | `cargo test -- --ignored` | When touching real LLM calls (requires `--ignored` flag) |
| Frontend unit tests | `cd web && npm run test` | After every frontend code change |
| Frontend E2E | `cd web && npm run test:e2e` | When changing user interaction flows |

Integration tests use the real model `qwen3.5:4b` and require a local Ollama instance.

## Contributing Extensions / Components / Device Types

The main repo only accepts **core platform** code contributions. If you're contributing:

- **Extensions** → PR to [NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions)
- **Device types** → PR to [NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes)
- **Dashboard components** → PR to [NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)

Each repo has its own README and contribution guide.

## Code of Conduct

- Respect all contributors; stay professional and friendly
- Provide sufficient information in issues and PRs (version, reproduction steps, logs)
- Don't introduce known security vulnerabilities (dependency updates via Dependabot)
- Follow the project's `CLAUDE.md` and `DESIGN_SPEC.md` conventions

---

*Last updated: 2026-12-12*
