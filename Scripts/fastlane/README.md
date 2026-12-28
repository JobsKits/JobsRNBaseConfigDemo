# React Native · [**Fastlane**](https://fastlane.tools/) 本地任务

![Jobs出品，必属精品](../../icon.png)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、任务和产物](#jobs-toc-heading-2)
- [二、依赖和限制](#jobs-toc-heading-3)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：25（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

双击 [macOS 菜单](<./【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command>)或 [Windows 菜单](<./【WindowsOS】🚀Fastlane.ps1/【WindowsOS】🚀Fastlane.cmd>)，按空回车继续，用方向键选择任务，回车执行。按 Esc 或 Ctrl+C 取消。先选 `version` 查看应用版本，再选 `check` 检查环境。

在 macOS 上从本目录运行以下示例。

```shell
./【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command --list
./【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command --run version
./【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command --run check
```

从本目录打开 PowerShell，执行以下命令。

~~~powershell
$menu = ".\【WindowsOS】🚀Fastlane.ps1\【WindowsOS】🚀Fastlane.cmd"
& $menu --list
& $menu --run version
& $menu --run check
~~~

通过 [macOS 启动器说明](<./【MacOS】🚀Fastlane.command/README.md>)或 [Windows 启动器说明](<./【WindowsOS】🚀Fastlane.ps1/README.md>)核对工具版本、命令和日志。[任务清单](./tasks.tsv)对应 [Fastfile](./Fastfile) 中的任务。在本目录直接执行 `fastlane test` 也可运行测试。每项独立运行，失败返回非零，详细日志位置由启动器打印。全程在本地操作，不上传应用。

## <span id="jobs-toc-heading-2" data-jobs-toc="v2">一、任务和产物 <a href="#前言">🔼</a> <a href="#🔚">🔽</a></span><!-- jobs-toc:heading-end -->

| 任务 | 行为和输出 |
| --- | --- |
| `version` | 读取 [app.json](../../app.json) 的 `expo.version` |
| `check` | 检查 Node、npm、项目脚本和本地 Expo、TypeScript 可执行文件 |
| `test` | 顺序运行 `test:packages`、`check:catalog` 和 `check:platforms`，逐项输出测试结果 |
| `typecheck` | 运行 `tsc --noEmit`，报告类型错误 |
| `build` | 先导出 iOS，再导出 Android。首个命令失败时停止 |
| `bundle_ios`、`bundle_android` | 单独导出到 `../../build/metro-ios/` 或 `../../build/metro-android/` |

## <span id="jobs-toc-heading-3" data-jobs-toc="v2">二、依赖和限制 <a href="#前言">🔼</a> <a href="#🔚">🔽</a></span><!-- jobs-toc:heading-end -->

从[工程根目录](../../README.md)执行 `npm ci` 准备依赖。在 Windows 上用 `npm.cmd ci`，`check` 检查 `node.exe`、`npm.cmd` 和项目依赖里的 `expo.cmd`、`tsc.cmd`。上述流程复用 [package.json](../../package.json) 的 npm 脚本。可选平台未准备时可能跳过对应测试，请查看测试统计。Windows 的 `bundle_ios` 也能用于准备 iOS 资源。导出只产生 [Expo](https://expo.dev/) 的 Metro 资源，重复导出会更新相同目录，不产生 IPA 或 APK，也不改写原生工程。

<a id="🔚" href="#前言">我是有底线的➤点我回到首页</a>
