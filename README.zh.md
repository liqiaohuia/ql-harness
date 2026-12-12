# QL Harness

<p align="center"><img src="apps/desktop/resources/icon.png" alt="QL Harness 标志" width="120"></p>

[English](README.md) | 中文

QL Harness 是我们工作室维护的 Windows 桌面智能体工作台。它是开源项目 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的品牌构建版：**QL Harness 基于 DeepSeek Harness（MIT）构建**，完整保留其"一切皆插件"的架构与插件生态。

QL Harness 以未签名的内部构建形式分发，从自建更新源（自托管 feed）更新。它不是 DeepSeek 官方产品，也未经官方认可。

## 开发者预览

QL Harness 目前处于_开发者预览_阶段，迭代速度很快。**将出现破坏兼容性的变更。**

运行项目前，请先阅读[安全须知](SAFETY.zh.md)。

## 运行

### 从源码运行

前置条件：`Node.js`（^24.22.3 或更高版本）和 `pnpm`。在本仓库的检出目录下执行：

```sh
pnpm install
pnpm run build
pnpm dsh web
```

`pnpm run build` 准备仓库工件。`pnpm dsh web` 直接使用已构建的工件（不重新构建）并启动 Web UI，默认地址为 `http://127.0.0.1:3080`。参见[Web UI 指南](docs/user/guide/index.zh.md)。

## 桌面端构建与安装

从仓库检出构建未签名的 Windows x64 安装包：

```sh
pnpm --filter @deepseek-ai/dsh-desktop package:win:x64:unsigned
```

打包过程读取以下环境变量（仓库中不存储任何取值）：

- `DSH_DESKTOP_APP_ID` — 应用身份标识，固定为 `com.ql.harness`。
- `DSH_DESKTOP_BUILD_VERSION` — 发布版本：上游基线加 `-ql.n` 后缀（例如 `0.3.0-alpha.1-ql.1`）。
- `DSH_DESKTOP_AUTO_UPDATE_ENV` — 内部 feed 使用 `test`。
- `DOWNLOAD_TEST_ORIGIN` — 自建 feed 源地址（公网可读）。
- `DOWNLOAD_TEST_RELEASE_ID` — 32 字符的发布标识，用于 feed 目录布局。

安装程序将应用放入 `%LOCALAPPDATA%\Programs\QL Harness`，并在当前用户下注册 `qlh` URL 协议。QL Harness 可与官方 DeepSeek Harness 共存：安装目录、单实例锁、URL 协议和注册表所有者键均不同，而两者共用 `~/.dsh` 数据目录。

## 自动更新

桌面端构建会从自建 feed 的 `dsh-desk/<release id>/feeds/win-x64/` 目录检查 `stable.yml` 清单与带版本号的安装包。发布新版本时，将安装包、blockmap 与 `stable.yml` 上传到 feed 存储桶即可。内部构建不启用强制更新策略。

## 参与贡献

参见[CONTRIBUTING.md](CONTRIBUTING.zh.md)。

## 开发

请从[开发指南](docs/development.zh.md)和[架构文档](docs/architecture.zh.md)开始。

Agent 请遵循 [AGENTS.md](AGENTS.md)。

## 引用

QL Harness 衍生自以下项目：

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## 许可证

[MIT](LICENSE)

上游 DeepSeek Harness 项目采用 MIT 许可证；本 fork 保留其许可证文件。第三方依赖及其许可证在 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 中披露。
