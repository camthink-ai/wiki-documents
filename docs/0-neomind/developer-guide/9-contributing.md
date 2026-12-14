---
description: "为 NeoMind 主项目贡献代码：开发环境搭建、代码规范（Rust clippy / 前端 ESLint）、提交信息约定、CI 流水线、PR 流程与测试要求。"
keywords: [NeoMind, 贡献, CI, PR, 代码规范, Conventional Commits]
tags: [NeoMind, 开发指南]
sidebar_label: "Contributing"
---

# 贡献指南

欢迎为 NeoMind 贡献代码！本文覆盖开发环境、代码规范、提交约定、CI 流水线和 PR 流程。

> **推荐用 AI 辅助**：贡献前先读 [AI 辅助开发指南](./5-ai-assisted-development.md)，用 Claude Code 探索代码、生成实现、跑测试，效率翻倍。

## 开发环境

```bash
# 1. Fork & clone
git clone https://github.com/<your-username>/NeoMind.git
cd NeoMind

# 2. 安装依赖
cargo build                    # Rust 后端
cd web && npm install          # 前端

# 3. 启动开发环境
cargo run -p neomind-cli -- serve   # 后端（端口 9375）
npm run dev                         # 前端（端口 5173）
```

**工具链要求**：
- Rust 1.92.0+（`rust-toolchain.toml` 固定，edition 2021）
- Node.js 20+
- 无需额外系统依赖（无 protobuf/protoc 等代码生成步骤）

## 代码规范

### Rust

项目使用默认 `rustfmt` 和 `clippy` 配置（无自定义 `.rustfmt.toml`）。

```bash
# 提交前必跑（一键对齐全部 CI 门禁）
./scripts/verify-all.sh

# 或分项执行 Rust 门禁
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo test --workspace --locked --features neomind-agent/test-utils
```

> **macOS Homebrew Clippy PATH 陷阱**：`rust-toolchain.toml` 固定工具链为 `1.92.0`。若 `/opt/homebrew/bin/cargo` 排在 `PATH` 最前，会误调用 Homebrew 较新版本的 `clippy-driver` 导致额外误报。需把 toolchain bin 置前（不要再加 `+1.92.0`）：
> ```bash
> PATH="$HOME/.rustup/toolchains/1.92.0-aarch64-apple-darwin/bin:$PATH" \
>   cargo clippy --workspace --all-targets --locked -- -D warnings
> ```
> **为什么必须带 `--features neomind-agent/test-utils`**：`behavior_tests.rs` 与 mock-LLM 测试套件受该 feature 门控，不带参数跑 `cargo test --workspace` 会跳过它们并误报全绿。

关键约定：
- 公开类型必须有文档注释（`///`）
- 错误处理用 `Result<T, E>`，不要 `unwrap()` / `expect()`（测试代码除外）
- 异步代码用 Tokio runtime
- 重新导出（`pub use`）只保留实际被外部使用的——项目定期清理 dead re-exports

### 前端

```bash
cd web
npm run lint           # ESLint 检查（--max-warnings 0，零警告基线）
npx tsc --noEmit       # TypeScript 类型检查
npx vitest run         # Vitest 单元测试
npm run build:check    # 生产构建 + 循环依赖 + bundle 体积门禁
```

关键约定（详见 `web/DESIGN_SPEC.md`）：
- **颜色**：只用 design token 类名（`text-success`、`bg-error-light`），**禁止**硬编码 Tailwind 调色板（`bg-blue-500`）
- **图标**：只用 `lucide-react`，通过 `@/design-system/icons` 统一导入
- **加载状态**：页面级用骨架屏（`LoadingState variant="page"`），按钮级用 Spinner
- **对话框**：用 `UnifiedFormDialog`（表单）或 `FullScreenDialog`（构建器），不要用原生 `Dialog`
- **i18n**：所有用户可见文本必须通过 `t()` 函数，功能命名空间按需懒加载，不要硬编码字符串
- **离线字体与代码行数棘轮**：禁止任何外部 CDN 字体请求（使用自托管 `@fontsource-variable/plus-jakarta-sans`）；ESLint 强制 `max-lines: 500` 棘轮规则约束新增与重构文件

## 提交信息约定

项目遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <description>
```

| type | 用途 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(web): redesign About page with hero card` |
| `fix` | Bug 修复 | `fix(devices): 4-state connection model with per-device offline timeout` |
| `ci` | CI/CD 变更 | `ci: auto-cleanup old releases after publish` |
| `chore` | 杂项（依赖升级、重构） | `chore: bump neomind-extension-sdk to 0.8.1` |
| `docs` | 文档 | `docs: enrich extension management user guide` |
| `refactor` | 重构（不改行为） | `refactor(web): unify data source config factories` |
| `chore(release)` | 发布 | `chore(release): v1.5.0` |

常用 scope：`web`（前端）、`devices`、`agent`、`extension`、`rules`、`api`、`cli`、`messages`、`storage`。

```bash
# 提交示例
git commit -m "feat(agent): add event trigger context section to tool system prompt"
```

## PR 流程

1. **创建分支**：从 `main` 拉分支，命名 `feat/<short-description>` 或 `fix/<issue-id>`
2. **开发**：小步提交，每个 commit 遵循 Conventional Commits
3. **本地验证**：

```bash
./scripts/verify-all.sh
cd web && npm run build:check
# 发布前校验 CHANGELOG 格式
python3 scripts/extract_changelog.py --version 1.5.0 --check
```

4. **推送 & 开 PR**：PR 标题用 Conventional Commits 格式，描述包含：
   - **Summary**：1-3 条变更要点
   - **Test plan**：你测了什么、怎么测的
5. **CI 通过**：所有 CI 检查必须绿色（见下节）
6. **Code Review**：至少一位 maintainer 批准
7. **合并**：Squash merge 到 `main`

## CI 流水线

项目有两条 GitHub Actions 流水线：

**1. CI Checks（`.github/workflows/ci.yml`）**——每个 PR 和 main 分支 push 都会运行：

| Job | 内容 |
|-----|------|
| **Frontend checks** | `npm run lint`（`--max-warnings 0`）→ `npx tsc --noEmit` → `npx vitest run` → `npm run build:check` → Playwright Chromium + `node scripts/smoke-chunks.mjs` 路由 chunk 冒烟 |
| **Skill ↔ CLI drift** | 技能清单与 CLI 命令一致性检查 |
| **llama.cpp pin sync** | `python3 scripts/check_llama_pin_sync.py` 校验 llama.cpp 版本 pin 一致性 |
| **Skill parser tests** | `cargo test -p neomind-agent --lib skills::` |
| **Rust lint** | `cargo fmt --all -- --check` + `cargo clippy --workspace --all-targets --locked -- -D warnings` |
| **Rust tests** | `cargo test --workspace --locked --features neomind-agent/test-utils`（完整工作区测试） |
| **Desktop checks** | `web/src-tauri` `cargo check --locked`（独立 workspace 编译检查） |
| **cargo audit** | 依赖安全公告扫描 |

**2. Build（`.github/workflows/build.yml`）**——发布流水线，由 **tag push 或手动触发**：

| Job | 依赖与内容 | 产物 |
|-----|-----------|------|
| **Quality gates** | 先复用执行 `ci.yml` 全部质量门禁；门禁失败则跳过后续全部构建 | — |
| **Frontend** | `needs: quality-gates`；`npm run build:check` | `frontend-dist` 与 `neomind-web.tar.gz` |
| **Desktop** | `needs: build-frontend`；Tauri 构建（macOS arm64 / Windows x86_64 / Linux x86_64 / Linux arm64） | 4 平台桌面安装包 |
| **Server** | `needs: quality-gates`；`cargo build --release`（Linux amd64 / Linux arm64 / Darwin arm64），Linux amd64 执行 native capability IPC 冒烟测试（`capability_e2e_test`），Linux 剥离并打包独立 `*-debug-symbols.tar.gz` | 3 平台服务端二进制 + Linux 调试符号包 |
| **Release** | `needs: [build-frontend, build-desktop, build-server]`；上传产物到 GitHub Release；随后 `cleanup-releases` 自动删除旧 release（保留最新 3 个） | GitHub Release 资产 |

> `build-frontend` 与 `build-server` 在 `quality-gates` 通过后并行执行；`build-desktop` 依赖 `build-frontend`；`release` / `cleanup-releases` 在三个构建 Job 完成后依次执行。

## 测试要求

| 测试类型 | 命令 | 何时跑 |
|----------|------|--------|
| Rust 单元测试 | `cargo test --workspace --locked --features neomind-agent/test-utils` | 每次改 Rust 代码后 |
| Rust 集成测试 | `cargo test -- --ignored` | 涉及真实 LLM 调用时（需 `--ignored` 标志） |
| 前端单元测试 | `cd web && npm run test` | 每次改前端代码后 |
| 前端 E2E | `cd web && npm run test:e2e` | 改用户交互流程时 |

集成测试使用真实模型 `qwen3.5:4b`，需要本地 Ollama 运行。

## 贡献扩展 / 组件 / 设备类型

主仓库只接受**核心平台**的代码贡献。如果你要贡献的是：

- **扩展** → PR 到 [NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions)
- **设备类型** → PR 到 [NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes)
- **仪表板组件** → PR 到 [NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)

各仓库有自己的 README 和贡献指南。

## 行为准则

- 尊重所有贡献者，保持专业和友善
- Issue 和 PR 中提供足够的信息（版本、复现步骤、日志）
- 不引入已知安全漏洞（依赖更新走 Dependabot）
- 遵守项目的 `CLAUDE.md` 和 `DESIGN_SPEC.md` 约定

---

*最后更新：2026-12-12*
