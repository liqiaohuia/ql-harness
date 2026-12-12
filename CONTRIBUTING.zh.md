# 参与贡献

[English](CONTRIBUTING.md) | 中文

QL Harness 是 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（MIT）的内部 fork，由工作室维护。开发在内部进行：不接受外部 pull request，上游变更以固定上游提交为基线、以基线升级的形式合入。

## 本仓库工作方式

- 修改代码前，先阅读 [AGENTS.md](AGENTS.md)、[docs/architecture.zh.md](docs/architecture.zh.md) 和[开发指南](docs/development.zh.md)。
- 保持品牌边界完整：桌面产品名为 "QL Harness"（应用标识 `com.ql.harness`、协议 `qlh`），而 npm scope `@deepseek-ai/*`、`dsh` CLI 与 `~/.dsh` 数据目录保持不变，以保证 fork 能与上游合并。
- 保留 [README.md](README.zh.md) 中的归属声明：QL Harness 基于 DeepSeek Harness（MIT）构建。

## 检查项

提交前运行以下命令；它们与上游门禁一致：

```sh
pnpm run build        # build:artifacts + build:check
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run verify-client-ui-i18n
```

文档变更还需要运行配对与折行检查：

```sh
pnpm run verify-translation-pairing --write <file.md>
pnpm run verify-md-wrap <file.md>
```

双语文档按对编辑（`*.md` / `*.zh.md`）；`.i18n.yaml` 配对记录通过 `verify-translation-pairing --write` 重新记录。

## 发布流程

内部桌面端版本从本仓库构建：将 `DSH_DESKTOP_BUILD_VERSION` 设为上游版本加 `-ql.n` 后缀，未签名打包，发布到自建 feed（`dsh-desk/<release id>/feeds/win-x64/`）。参见[README](README.zh.md)。
