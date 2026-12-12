# Uninstall QL Harness Desktop

English | [中文](desktop-uninstall-cleanup.zh.md)

Use this guide to uninstall QL Harness Desktop on macOS or Windows. Local data cleanup is optional.

## 1. Uninstall the app

Finish any commands using Desktop's bundled CLI. If you installed the `dsh` command through Desktop, first select **Manage dsh Command… → Remove** in the application menu. This removes Desktop's command registration without uninstalling independent CLI programs.

Quit QL Harness, then uninstall it using your platform's procedure:

- **macOS:** Delete the app from Applications in Finder.
- **Windows:** Uninstall it through Settings → Apps → Installed apps on Windows 11, or Control Panel → Programs → Programs and Features.

## 2. Clean up local data

This step is optional. If you want to clean up local data, select the script for your platform below, then paste and run it in Terminal on macOS or PowerShell on Windows.

The scripts permanently delete the QL Harness data paths listed in them, including application settings, locale caches, plugin state, update-channel settings, and the computer-use cache under `%LOCALAPPDATA%\QLHarness`. The default Harness home `~/.dsh` (including the Desktop profile under `profiles/desktop`) and the updater cache `%LOCALAPPDATA%\@deepseek-aidsh-desktop-updater` are shared with the official DeepSeek Harness and are not deleted by the scripts. Delete `~/.dsh` only if you have also removed every DeepSeek Harness installation, including the official Desktop app and the standalone `dsh` CLI. If you configured `DSH_HOME`, inspect that directory separately before deleting it.

On Windows, the uninstaller normally removes the application-data directories and the `dsh` command and `qlh` protocol registrations but retains the Harness home and the `%LOCALAPPDATA%\QLHarness` cache. The script also removes the leftover paths if uninstallation left files behind.

On macOS, the script applies to development builds of the Desktop app.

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

## 3. Verify cleanup

If you ran a cleanup script, confirm before reinstalling that the paths listed in it no longer exist and, on Windows, that the `HKCU\Software\QLHarness` and `HKCU\Software\Classes\qlh` registry keys are gone. If the script reports an error, resolve it, rerun the script, and check all listed paths again. The Windows script stops at the first error while deleting data directories, so later entries may remain.
