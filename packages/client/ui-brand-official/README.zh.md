---
description: "QL Harness 侧栏品牌与静态首页标志。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-official

[English](README.md) | 中文

## 概述

本包为所有客户端构建提供 QL Harness 侧栏身份——方形标志与名称字标——以及首页首屏标志。在空白首页，它把静态标志作为淡色背景层置于 Conversation 内容之下。随产品提供的 Web 与 Desktop 组合默认加载本包。本包只持有标志图像与烘焙字标路径，不增加模型请求。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

随产品提供的 Web 与 Desktop 组合已挂载本插件，无需额外安装或启用。

### 跨 profile 的身份

填充在所有构建 profile 下注册：`official` 与 `local` 客户端构建都在侧栏显示 QL 标志与名称、在首页首屏显示 QL 标志，因此本产品中外壳回退不可达。两种情况下插件都会照常加载并通过校验；品牌图形身份不可配置。

### 首页标志

空白首页在两处显示 QL 标志：通过 `conversation.hero.brand.mark` slot 以 34 像素显示在首屏标题前；以及当 `hero` 为 true 时，作为静态层居中显示在首页内容之下。该层不获取焦点或指针事件；离开空白首页时卸载。

图形参数固定，本行不接受配置。这是内置呈现，没有需要单独安装的 Bundle 或插件页面开关。

### 替换品牌

自有身份的部署不组合本包，而是组合另一个占据相同四个 slot 的包。占据 slot 是唯一的组合路径；品牌图形身份不可配置。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

四个填充作为一组声明感知的注册安装：嵌套的 `ctx.slots.inject()` 调用等待侧栏与会话声明，因此无论本行在声明者之前还是之后激活，这组注册都能工作；声明消失时全部填充一并撤回，HMR 期间也不会留下残缺的品牌混合。`conversation.hero.frame` 层仅在 `hero` 为 true 时以负 `z-index` 渲染静态标志，按 frame 层约定画在 Conversation 背景之上、所有 Conversation 内容之下；`hero` 为 false 时原样渲染其子内容。标志是本包的 [`ql-mark.png`](src/client/assets/ql-mark.png) 图像，经插件 asset 路由加载；名称是烘焙的 SVG 字标，其路径取宿主 `currentColor`。字标是图形而非文本：slot owner 不带 locale 席位，因此没有文案跨越这一边界。浏览器半部是 [`src/client/index.ts`](src/client/index.ts)；node 半部是空的 Loader 席位。浏览器标题是构建环境的事（`DSH_CLIENT_TITLE`），不在 slot 系统之内。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当品牌面不够用时阅读以下页面。它们从本包占据的 slot 进入渲染这些 slot 的外壳。

- [ui-sidebar](../ui-sidebar/README.zh.md)——声明 `sidebar.brand.mark` 与 `sidebar.brand.name` 并渲染其回退。
- [ui-conversation](../ui-conversation/README.zh.md)——在首屏声明 `conversation.hero.brand.mark`，以及本包占用的 `conversation.hero.frame` 层。
- [Web 客户端架构](../../../docs/subsystems/web-client.zh.md)——浏览器插件行如何加载并注册 slot。

-----

<a id="model-experience"></a>
## 模型体验

无，因为本包只贡献浏览器呈现；这里没有任何内容进入模型请求。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制界定了品牌呈现的供给方式。它们是当前包约束，不是品牌设计对比或任务积压。

- **只有一组填充**——替代呈现属于占据相同 slot 的另一个 Cordis 包。
- **浏览器标题独立**——`DSH_CLIENT_TITLE` 在构建时选择标题文本，而非通过 UI slot。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
