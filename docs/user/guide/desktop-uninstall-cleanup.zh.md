# 卸载 QL Harness 桌面端

[English](desktop-uninstall-cleanup.md) | 中文

本指南介绍如何在 macOS 或 Windows 上卸载 QL Harness 桌面端。清理本地数据是可选操作。

## 1. 卸载应用

先结束使用桌面端内置 CLI（命令行界面）的命令。如果曾通过桌面端安装 `dsh` 命令，请先在应用菜单中选择 **管理 dsh 命令… → 移除**。此操作移除桌面端的命令注册，不卸载独立安装的 CLI 程序。

退出 QL Harness，然后按所在平台的方式卸载：

- **macOS：** 在 Finder 的“应用程序”中删除应用。
- **Windows：** 在 Windows 11 的“设置 → 应用 → 已安装的应用”，或“控制面板 → 程序 → 程序和功能”中卸载。

## 2. 清理本地数据

此步骤为可选操作。如果需要清理本地数据，请选择下方对应平台的脚本，在 macOS 的终端或 Windows 的 PowerShell 中粘贴运行。

脚本会永久删除其中列出的 QL Harness 数据路径，包括应用设置、语言缓存、插件状态、更新频道设置，以及 `%LOCALAPPDATA%\QLHarness` 下的计算机使用缓存。默认 Harness 主目录 `~/.dsh`（包括 `profiles/desktop` 下的桌面端配置）和更新缓存 `%LOCALAPPDATA%\@deepseek-aidsh-desktop-updater` 与官方 DeepSeek Harness 共用，脚本不会删除它们。只有在你已移除所有 DeepSeek Harness 安装（包括官方桌面端和独立 `dsh` CLI）之后，才删除 `~/.dsh`。如果配置了 `DSH_HOME`，删除前请单独检查该目录。

在 Windows 上，卸载程序通常会删除应用数据目录以及 `dsh` 命令和 `qlh` 协议注册项，但保留 Harness 主目录和 `%LOCALAPPDATA%\QLHarness` 缓存。若卸载后有文件残留，脚本也会清理这些路径。

在 macOS 上，脚本适用于桌面端的开发构建。

::: code-group

```sh [macOS]
sh -c '
rm -rf -- \
  "$HOME/Library/Application Support/QL Harness" \
  "$HOME/Library/Logs/QL Harness" \
  "$HOME/Library/Preferences/com.ql.harness.plist" \
  "$HOME/Library/Preferences/ByHost"/com.ql.harness.ShipIt.*.plist \
  "$HOME/Library/Caches/com.ql.harness" \
  "$HOME/Library/Caches/com.ql.harness.ShipIt" \
  "$HOME/Library/HTTPStorages/com.ql.harness" \
  "$(getconf DARWIN_USER_CACHE_DIR)/com.ql.harness" \
  "$(getconf DARWIN_USER_CACHE_DIR)/com.ql.harness.helper"
'
```

```powershell [Windows]
$ErrorActionPreference = 'Stop'
@(
    (Join-Path $env:APPDATA 'QL Harness'),
    (Join-Path $env:LOCALAPPDATA 'QLHarness')
) | ForEach-Object {
    if (Test-Path -LiteralPath $_) {
        Remove-Item -LiteralPath $_ -Recurse -Force
    }
}
Remove-Item -LiteralPath 'HKCU:\Software\QLHarness' -Recurse -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'HKCU:\Software\Classes\qlh' -Recurse -ErrorAction SilentlyContinue
```

:::

## 3. 验证清理结果

如果运行了清理脚本，请在重新安装前确认其中列出的路径已不存在，Windows 上还需确认 `HKCU\Software\QLHarness` 和 `HKCU\Software\Classes\qlh` 注册表项已移除。如果脚本报错，请解决错误后重跑脚本，再次检查所有列出的路径。Windows 脚本在删除数据目录时会在首次报错处停止，后续条目可能仍未清理。
