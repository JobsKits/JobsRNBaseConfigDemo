# <span id="前言">Jobs RN 靶场 · 平台配置</span>

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#jobs-toc-heading-1)
- [一、按平台准备依赖](#projects)
- [二、示例和验证](#shared)

</details>
<!-- jobs-toc:end -->

---

## <span id="jobs-toc-heading-1" data-jobs-toc="v2">🔥 前言</span><!-- jobs-toc:heading-end -->

> 当前总行数：21（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

在 Finder 或资源管理器里选中[靶场根目录](../README.md)，右键打开「一键配置 RN 项目」。勾选要准备的平台，点击开始，在终端读完说明后按回车。未选平台时只准备根工程。配置流程不编译、安装或启动应用。

## 一、<span id="projects">按平台准备依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 平台 | 工程与版本 | 本机配置范围 |
| --- | --- | --- |
| Android、iOS | [Expo 58 和 RN 0.88.1](../package.json) | 保留根工程的私有工作区。Android 使用现有 Gradle 工程，iOS 使用现有 Xcode 工程和 Pods。[app.json](../app.json) 启用 iPad，iPhone 和 iPad 共用同一个应用。 |
| Web | [Expo Metro](../metro.config.js) | 检查 React Native Web、React DOM 和 Metro 运行库。导出时保留 SQLite 的 WebAssembly 资源。 |
| macOS | [RN macOS 0.83.2](./macos/README.md) 和 RN 0.83.10 | 在 Mac 上安装独立 JS 依赖并还原 macOS Pods。 |
| HarmonyOS | [RNOH 0.86.1](./ohos/README.md) 和 RN 0.86.3 | 根据本端 RN、SDK 和两个仓库共同提供的稳定版选取最高兼容版本。确认后同步 JS 和 OHPM 包，并检查 Hvigor。 |
| WindowsOS | [RN Windows 0.85.4](./windows/package.json) 和 RN 0.85.3 | 在 Windows 上检查 Visual Studio、C++ 和 Windows SDK，再用 MSBuild 还原[解决方案](./windows/windows/JobsRNBaseConfigDemo.sln)。Mac 只预检工程和 JS 依赖，选中此项会保留「待处理」和退出码 65。 |

[根清单](../package.json) 的 `jobsRNPlatforms` 指向三个独立目录。每个目录有单独的 npm 锁文件。右键配置只安装已勾选的独立工程，完成后切回根目录。为避免意外修改手机依赖，请在对应目录更新版本。

各独立宿主的 `postinstall` 调用同一个[依赖图谱生成器](../Scripts/Tools/Dependencies/graph.mjs)。鸿蒙先完成 Hvigor 插件准备。每次以根工程和三个独立宿主的 npm 锁文件汇总[官网底稿](../.官网/Dependencies/graph.json)，保留各端版本，手动同步见[脚本说明](../Scripts/README.md#dependency-graph)。

## 二、<span id="shared">示例和验证</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

macOS、Windows 和鸿蒙共用[目录与搜索](./shared/App.tsx)，从原有目录取出 [31 个 RN 核心组件示例](../JobsByRNPackages/JobsRNComponents/src/portableScreens.ts)。宽窗口左右分栏，窄窗口打开详情后可以返回。目录默认跟随系统语言，回到前台重读系统设置。点语言按钮可改选 11 种语言，目录、搜索提示和示例随之更新。输入原名、译名或控制器 ID 均可搜索。语言和主题仅保留到共享根组件卸载。手机专用的 Expo 模块、设备接口和原生数据库示例仍由主工程管理。

完成配置后，在靶场根目录运行以下检查。

```sh
npm run typecheck
npm run check:catalog
npm run check:platforms
```

[平台测试](../Tests/platforms.test.mjs/platforms.test.mjs)总是核对三个工程的入口和依赖锁。安装对应依赖后还会解析实际 Metro 依赖图，确认其加载本端适配器。[鸿蒙独立检查](./ohos/README.md)覆盖插件解压与配置回写。原生签名、编译和设备交互需要另外验证。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
