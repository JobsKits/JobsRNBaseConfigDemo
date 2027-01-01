# **跨端**@[**React Native**](https://reactnative.dev/)<font color=red>靶场项目</font>蓝皮书📘

[![Bazel 支持](https://img.shields.io/badge/Bazel-%E6%94%AF%E6%8C%81-39843C?logo=bazel&logoColor=white)](#bazel) [![六平台配置](https://img.shields.io/badge/platforms-6-0369a1)](./Platforms/README.md) [![React Native](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsRNBaseConfigDemo/main/package.json&query=%24.dependencies.react-native&label=React%20Native&color=086e8a&logo=react&logoColor=white)](./package.json) [![React](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsRNBaseConfigDemo/main/package.json&query=%24.dependencies.react&label=React&color=0369a1)](./package.json) [![Expo](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsRNBaseConfigDemo/main/package.json&query=%24.dependencies.expo&label=Expo&color=5146a0&logo=expo&logoColor=white)](./package.json) [![CI · main](https://img.shields.io/github/actions/workflow/status/JobsKits/JobsRNBaseConfigDemo/rn-demo-build.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/JobsKits/JobsRNBaseConfigDemo/actions/workflows/rn-demo-build.yml?query=branch%3Amain) [![GitHub Stars](https://img.shields.io/github/stars/JobsKits/JobsRNBaseConfigDemo?style=flat&logo=github&logoColor=white&color=a66c00)](https://github.com/JobsKits/JobsRNBaseConfigDemo) [![GitHub Forks](https://img.shields.io/github/forks/JobsKits/JobsRNBaseConfigDemo?style=flat&color=2563a9)](https://github.com/JobsKits/JobsRNBaseConfigDemo/forks) [![未关闭的 Issue](https://img.shields.io/github/issues/JobsKits/JobsRNBaseConfigDemo?color=c05621)](https://github.com/JobsKits/JobsRNBaseConfigDemo/issues) [![开放的 PR](https://img.shields.io/github/issues-pr/JobsKits/JobsRNBaseConfigDemo?label=PRs&color=6554b9)](https://github.com/JobsKits/JobsRNBaseConfigDemo/pulls) [![最近提交](https://img.shields.io/github/last-commit/JobsKits/JobsRNBaseConfigDemo?color=b43671)](https://github.com/JobsKits/JobsRNBaseConfigDemo/commits/main/) [![GitHub 按代码字节统计的主要语言占比](https://img.shields.io/github/languages/top/JobsKits/JobsRNBaseConfigDemo?color=0f766e)](https://github.com/JobsKits/JobsRNBaseConfigDemo) [![GitHub 统计的代码大小](https://img.shields.io/github/languages/code-size/JobsKits/JobsRNBaseConfigDemo?color=0369a1)](https://github.com/JobsKits/JobsRNBaseConfigDemo/tree/main)

![Jobs出品，必属精品](./.github/assets/JobsRNBaseConfigDemo.gif)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、功能实验室导览](#demo-guide)
  - [1.1、模块与路由](#architecture)
  - [1.2、消息页面如何切换](#example-flow)
- [二、本地运行](#getting-started)
  - [2.1、安装后的钩子](#jobs-toc-heading-6)
  - [2.2、用 Bazel 导出资源包和原生 App](#bazel)
- [三、功能与验证入口](#jobs-toc-heading-8)
  - [3.1、JobsMobileDB 消息演示](#jobs-mobile-db)
  - [3.2、常用交互与联调](#jobs-toc-heading-10)
  - [3.3、静态检查与资源导出](#jobs-toc-heading-11)
- [四、持续集成 GitHub Actions](#github-actions)
- [五、项目规模与依赖](#inventory)
  - [5.1、源码构成](#code-size)
  - [5.2、直接依赖](#dependencies)
- [六、父仓定位与开发工具](#repository)
  - [ScriptsByAI.command](#jobs-toc-heading-17)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：151（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[项目官网](./.官网/index.html) · [交互体验](./.官网/index.html#lab) · [依赖数据](./.官网/Dependencies/graph.json) · [更新及校验](./.官网/README.md) · [项目规约](./AGENTS.md) · [Pages 目标地址](https://jobskits.github.io/JobsRNBaseConfigDemo/) · [Fastlane 本地任务](./Scripts/fastlane/README.md) · [Windows 任务菜单](./Scripts/fastlane/【WindowsOS】🚀Fastlane.ps1/README.md)

[**React Native**](https://reactnative.dev/) 跨端功能实验室。iPhone 和 iPad 共用[首页目录](./App/Home.tsx)。iPad 宽窗口为浮钟留出侧边空间，旋转或分屏时目录和菜单随窗口大小调整。首页按同系列 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) [演示工程](https://github.com/JobsKits/JobsSwiftBaseConfigDemo) 的真实分组和入口排列，演示页面由工程内的私有 [**npm**](https://www.npmjs.com/) workspaces 提供。

[组件总览官网](./JobsByRNPackages/.官网/index.html) · [16 个私有包与接入示例](./JobsByRNPackages/README.md) · [数据库与版本](./JobsByRNPackages/.官网/index.html#storage) · [工程维护规约](./AGENTS.md)

## 一、<span id="demo-guide">功能实验室导览</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

从「Unity · Flutter」打开 [Unity WebGL](./.官网/index.html#lab/UnityDemoVC) 或 [Flutter Web](./.官网/index.html#lab/FlutterDemoVC)。先点「演练 +1」，再切到 Web 点「发送 +1」，宿主回执应从 1 变为 2。独立网页双向消息仍从 `JobsMicroApplicationDemoVC` 进入。

[宿主回调](./JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/EngineBridge.tsx)与[内嵌页](./JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/bridgeHtml.ts)在本次会话内计数。官网只提供离线演练。实际联调请在工程中打开 Demo，填入支持 `jobs.v1` 的 HTTPS 构建地址，连接后再发送。开发机默认回环端口为 Unity 8766、Flutter 8767，真机请使用设备可访问的 HTTPS 地址。

在 `JobsRNBaseConfigDemo` 的手机端，先搜「消息」体验普通列表和进阶列表，再搜「九宫格」编辑图片与视频，最后到「朋友圈」看看同一网格怎样嵌进动态。想检查原生能力，可以从「数据库 → JobsMobileDB」离线发送一条消息，重启 App 验证恢复。

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<./App/Sections/README.md>)。

首页「微应用与容器技术学习 → [JobsRemoteKits](<./JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/README.md>)」打开本机练习桌面。先试只看时点击，再允许操作 30 秒，最后收回并重试。无需连接外部服务。

手机端默认显示可跳过的本地图片开屏，5 秒后进入功能实验室。默认展开首组，长按组头排序、长按条目置顶。点左上角或从首页左缘右滑可打开侧栏。右上角菜单提供搜索、批量展开或收缩和设置。[搜索](./App/Search.tsx)按当前语言的标题与子目录可见副标题匹配。输入完整组名、分段名可看对应条目，输入完整控制器名或路由 ID 可直达。结果保留首页组号、置顶顺序和图标。左侧抽屉提供用户信息、崩溃日志、最近使用、设置与关于。五行标题各占一行，较长时缩小字号，空间仍不足时尾部省略，读屏保留完整标题。[设置页](./App/Settings.tsx)可选择 Demo 列表或三标签入口，调整开屏、抽屉、悬浮时间、返回收缩、语言和文字样式。

| 想试的功能 | 在手机上怎么操作 | 与平台相关的实现 |
| --- | --- | --- |
| 容器通信 | 搜索「微应用」观察消息桥接，切换会话，核对草稿隔离与沙箱路径 | [JobsRNContainers](./JobsByRNPackages/JobsRNContainers/README.md) 的[微应用示例](./JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/README.md)负责本地桥接与离线页面 |
| 数据持久化 | 在「数据库」新增用户并重开，再按[消息演示](#jobs-mobile-db)核对重发与重复确认 | [用户数据库](./JobsByRNPackages/JobsRNServices/src/Sections/database/DatabaseUsersDemo.tsx)等示例以 [**SQLite**](https://www.sqlite.org/) 文件演示不同数据操作。目录沿用原生项目名称，JobsMobileDB 另通过本地原生模块访问数据库 |
| 媒体与社交 | 在「九宫格」从相机或相册添加资源，长按后拖动换位或删除。进「朋友圈」预览图片和视频，切换点赞、评论 | [九宫格页面](./JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx) · [朋友圈](./JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/Moments.tsx)。两者共用[媒体九宫格](./JobsByRNPackages/JobsRNMediaGrid/README.md)，媒体和互动状态随页面释放 |
| 消息与表单 | 在「消息」分别打开一般站内信和进阶系统消息，切换网格、多选、置顶。搜索 `JobsAppDoor` 体验认证表单 | [消息页](./JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/MessageListDemo.tsx) · [表单控件](./JobsByRNPackages/JobsRNControls/README.md)。认证示例供本地交互练习 |
| 计时与控件 | 试倒计时、列表多计时器和进度条，观察暂停和重复点按的状态 | [Timers](./JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx) · [AdvancedTimers](./JobsByRNPackages/JobsRNComponents/src/Sections/timers/AdvancedTimers.tsx) |
| 网络与设备 | 对照公共回显和本地样例，再与电脑进行双向收发。需相机、相册或传感器的入口按设备条件验证 | [服务模块](./JobsByRNPackages/JobsRNServices/README.md) · [网络示例](./JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx) · [自动巡检](./Tests/Inspection/README.md) |

[JobsRNShell](./JobsByRNPackages/JobsRNShell/README.md) 的[偏好模块](./JobsByRNPackages/JobsRNShell/src/preferences.tsx)通过 [**AsyncStorage**](https://react-native-async-storage.github.io/async-storage/) 写入 `jobs.rn.preferences.v1`。主题与语言默认跟随系统，搜索历史最多 20 条，最近使用按 ID 去重保留 30 项。点按设置页的主题行可在跟随系统、白天、黑夜之间切换，世界时钟独立保存 12／24 小时制。切换到 [**MacOS**](https://www.apple.com/macos/) [独立工程](./Platforms/macos/README.md)、[WindowsOS](./Platforms/windows/package.json) 或[鸿蒙](./Platforms/ohos/README.md)时，使用[共享页面](./Platforms/shared/App.tsx)和[可移植组件清单](./JobsByRNPackages/JobsRNComponents/src/portableScreens.ts)，手机专属原生模块仍由主工程管理。

### 1.1、<span id="architecture">模块与路由</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[index.ts](./index.ts)注册 [App.tsx](./App/App.tsx)。[导航类型](./App/navigation.ts)定义 9 个栈入口，包含接收 `id` 的通用 `Demo`。[路由包](./JobsByRNPackages/JobsRNCatalog/README.md)提供分组、译名和源码映射。首页和搜索都用 [App/catalog.ts](./App/catalog.ts) 的索引；[Demo.tsx](./App/Demo.tsx)按目录 ID 查找条目并分派到各工作区。扩展示例时，登记[目录](./JobsByRNPackages/JobsRNCatalog/src/catalog.ts)后，还要在对应组件包里接入支持判断和实际页面。

```mermaid
flowchart TD
    A["index.ts"] --> B["App/App.tsx · 导航栈"]
    B --> C["Home.tsx 与 Search.tsx"]
    B --> D["JobsRNShell · 偏好与外观"]
    C --> E["App/catalog.ts · JobsRNCatalog"]
    C --> F["App/Demo.tsx"]
    F --> G["容器、社交、表单、服务与控件"]
    G --> H["系统服务 / 原生模块 / 外部接口"]
    I["Platforms/shared/App.tsx"] --> J["portableScreens.ts · 可移植组件"]
```

### 1.2、<span id="example-flow">消息页面如何切换</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

「消息」的两种展示共用 `MessageListDemoVC`。打开一般站内信时导航参数附带 `ordinaryMessages`，不会因此多算一条目录 ID。详情页重新获得焦点会更新最近使用，未接入的叶子会显示「此 Demo 待移植」。

```mermaid
flowchart TD
    A["首页或搜索命中消息"] --> B["Demo.tsx 查找 MessageListDemoVC"]
    B --> C["JobsRNSocial · 消息页"]
    C -->|一般站内信| D["压入带 ordinaryMessages 的 Demo"]
    C -->|进阶系统消息| E["JobsRNAdvancedMessageList"]
    E --> F["列表或网格 · 多选与编辑"]
    D --> G["返回消息入口"]
    F --> G
```

## 二、<span id="getting-started">本地运行</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

右键「一键配置 RN 项目」支持 Android、iOS、Web、macOS、WindowsOS 与 HarmonyOS。后面三端独立锁定依赖，复用 31 个跨端示例。请先看[平台配置、主机要求和测试](./Platforms/README.md)。

本项目由 Jobs 维护，面向需要对照各端实现、复用组件和测试交互的开发者。[本地运行](#getting-started) · [持续集成与制品](#github-actions) · [项目规模](#inventory) · [父仓与脚本](#repository)

- [**JavaScript**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript)　[**Node.js**](https://nodejs.org) 22.13+（22 系列）、24.3+（24 系列）或 26+，[**npm**](https://www.npmjs.com/)，[**TypeScript**](https://www.typescriptlang.org/) 6.0。
- **App**　[**React**](https://react.dev/) 19.3、[**React Native**](https://reactnative.dev/) 0.88.1、[**Expo SDK**](https://docs.expo.dev/versions/latest/) 58、[**Hermes**](https://hermesengine.dev/)。
- [**iOS**](https://developer.apple.com/ios/)　[**MacOS**](https://www.apple.com/macos/)、[**Xcode**](https://developer.apple.com/xcode/)、[**iOS Simulator**](https://developer.apple.com/documentation/xcode/running-your-app-in-simulator-or-on-a-device)、[**CocoaPods**](https://cocoapods.org/)。原生工程生成的最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4。
- [**Android**](https://developer.android.com/)　[**JDK**](https://openjdk.org/) 21、[**Android SDK**](https://developer.android.com/studio) 37、模拟器或真机。最低 API 24，生成工程使用 [**Gradle Wrapper**](https://docs.gradle.org/current/userguide/gradle_wrapper.html) 9.4.1。
- **依赖锁定**　根目录 [package-lock.json](./package-lock.json) 锁定 [**npm**](https://www.npmjs.com/) 依赖。

根目录 [.npmrc](./.npmrc) 为 [**npm**](https://www.npmjs.com/) 12 设置 `allow-remote=root`，允许安装工程与本地 workspace 直接声明的 [**SheetJS**](https://sheetjs.com/) `xlsx` 0.20.3 官方 CDN 压缩包。终端和双端右键工具从工程根目录安装依赖时均读取此设置，文件完整性由锁文件校验。[npm 配置](https://docs.npmjs.com/cli/v12/using-npm/config/#allow-remote) · [SheetJS 安装文档](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/)

在根目录运行 `npm ci` 后，按目标端选择启动命令。以 iOS 为例，Android 端将最后一行替换为 `npm run android`。

```bash
npm ci
npm run ios
```

`npm run ios` 和 `npm run android` 分别生成或使用原生工程并构建、安装和启动 App。[**iOS**](https://developer.apple.com/ios/) 使用自己的签名配置安装真机包。希望先生成可编辑的 [**Xcode**](https://developer.apple.com/xcode/)／[**Android Studio**](https://developer.android.com/studio?hl=zh-c) 工程时，运行 `npm run prebuild -- --no-install`。原生目录由 [**Expo**](https://expo.dev/) 根据 [app.json](./app.json) 与锁文件生成。只启动本地 [**Metro**](https://metrobundler.dev/) 时运行 `npm start`。运行 `npm run ios -- --device` 可选择已安装的 iPad 模拟器或已连接的 iPhone、iPad 真机。Android 用 `npm run android -- --device` 选择设备。

`npm run ios` 默认通过[构建配置](./Scripts/Tools/DeploymentTarget.xcconfig)将旧依赖资源包的部署目标与宿主的 iOS 16.4 对齐，避免 Xcode 27.3 拒绝旧版本。已指定 `XCODE_XCCONFIG_FILE` 时保留原值。配置仅传给本次构建进程，无需手改生成的 Pods。

### <span id="jobs-toc-heading-6" data-jobs-toc="v2">2.1、安装后的钩子 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a></span><!-- jobs-toc:heading-end -->

[package.json](./package.json) 的 `scripts.postinstall` 在 `npm ci` 或 `npm install` 完成后运行 [Postinstall](./Scripts/Tools/Postinstall/README.md)。16 个私有 workspace 使用 `private: true`，随工程安装后通过 `@jobs-rn/*` 引用。安装钩子核验各包的真实模块路径、应用入口和图标，依赖或目录缺失时返回失败。单独复检用 `npm run postinstall`。原生项目生成、[**CocoaPods**](https://cocoapods.org/) 和 Gradle 构建从对应平台的运行命令执行。

宿主按包名调用[认证表单](./JobsByRNPackages/JobsRNAuthDoor/README.md)、[基础控件](./JobsByRNPackages/JobsRNControls/README.md)、[浮动工具](./JobsByRNPackages/JobsRNFloatingTools/README.md)、[世界时钟](./JobsByRNPackages/JobsRNWorldClock/README.md)与[设备采集](./JobsByRNPackages/JobsRNDeviceCollection/README.md)。控件和服务演示复用[计时](./JobsByRNPackages/JobsRNTimers/README.md)、[请求控制](./JobsByRNPackages/JobsRNNetworking/README.md)和[编解码](./JobsByRNPackages/JobsRNCodecs/README.md)。原有公开导出保留，路由 ID 与偏好键沿用原值。

### 2.2、<span id="bazel">用 Bazel 导出资源包和原生 App</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

在本仓根目录执行。MacOS 和 Linux 使用 [bazelw](./bazelw)，需有 [**Ruby**](https://www.ruby-lang.org/) 和 curl。首次运行会下载并校验[锁定版本](./.bazelversion)的 [**Bazel**](https://bazel.build/)。首次安装或更新锁文件后执行 `prepare`，它会运行 `npm ci`，按锁文件重建 `node_modules/`。已有可用依赖时从第二行开始。

```bash
./bazelw run //:prepare
./bazelw build //:assemble
./bazelw test //:tests
ls "$(./bazelw info bazel-bin)/assemble.products/"
```

[构建目标](./BUILD.bazel)通过 Expo 将两端资源分别导出到 `metro-android/` 与 `metro-ios/`，检查清单中的字节码与资源。只构建一端用 `./bazelw build //:bundle_android` 或 `./bazelw build //:bundle_ios`。`./bazelw run //:verify` 与 `//:tests` 均执行 `npm run check`。

原生包按需单独构建。首次准备或原生配置改变时才执行相应平台的预构建。构建目标不会代替开发者重建原生工程。

| 目标 | 准备步骤 | 命令和输出 |
| --- | --- | --- |
| Android arm64 Debug | `npm run prebuild -- --platform android --no-install`，准备 JDK 21 及[工作流](./.github/workflows/rn-demo-build.yml)指定的 SDK、NDK 和 CMake | `./bazelw build //:apk` 导出 `apk.products/app-debug.apk`。运行时需启动 Metro |
| iOS arm64 模拟器 Release | 在 MacOS 上运行 `npm run prebuild -- --platform ios --no-install`，再运行 `pod install --project-directory=ios`。清理 `ios/build` 导致 ReactCodegen 文件缺失时重跑后者 | `./bazelw build //:ios_app` 导出 `ios_app.products/JobsRNDemo.app`，内嵌 JS，无需设备签名 |

```mermaid
flowchart LR
    A["bazelw"] --> B["//:assemble"]
    B --> C["Expo 和 Metro"]
    C --> D["Android 与 iOS 资源包"]
    A --> E["//:tests"]
    E --> F["工作区、类型、路由和站点检查"]
```

[本地规则](./Bazel/build.bzl)在当前工作区调用[项目工具链](./Bazel/project.rb)，保留工具自身的增量构建能力。依赖和 SDK 来自本机，构建和测试不复用 Bazel 的执行结果。查看[官网入口](./.官网/index.html#bazel)或用 `./bazelw query //:all` 列出目标。

## <span id="jobs-toc-heading-8" data-jobs-toc="v2">三、功能与验证入口 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a></span><!-- jobs-toc:heading-end -->

### 3.1、<span id="jobs-mobile-db">JobsMobileDB 消息演示</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

首页「数据库 → JobsMobileDB」直达[演示页](./JobsByRNPackages/JobsRNServices/src/Sections/database/JobsMobileDBDemo.tsx)。使用 `0.1.0-dev` 的 [**SQLite**](https://www.sqlite.org/) 3.53.0 明文样例，默认账号 A。点「生成 1,000 条」和「离线发送」，重新打开后应有 1,001 条消息，其中 1 条待发。点「确认两次」后再重开，应只看到 1 条已发送，待发为零。每页 50 条，可切换到独立账号 B，验证失败事务回滚。重置需确认，只清空当前账号的样例。压测在独立库中写入 10,000 条。

使用 `npm run ios` 或 `npm run android` 构建包含[本地模块](./modules/jobs-mobile-db/)的 [**Expo**](https://expo.dev/) 客户端。页面在打开时查找 `JobsMobileDBDemo`，通过原生异步调用执行操作。已有客户端若缺少模块，须重新编译。样例保存在应用私有目录，卸载或清除应用数据后可能丢失。查看[服务代码](./JobsByRNPackages/JobsRNServices/src/Sections/database/README.md)、[构建核验](./.项目相关报告/JobsMobileDB/Build.json)和[核心来源与许可](./.项目相关报告/JobsMobileDB/)。

### <span id="jobs-toc-heading-10" data-jobs-toc="v2">3.2、常用交互与联调 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a></span><!-- jobs-toc:heading-end -->

- 官网两部手机与 iOS、Android 的目录、搜索和最近使用共用[资源映射](./App/catalog.ts)与[图标组件](./App/CatalogIcon.tsx)。保留自有图片和字形，其他条目按目录符号键选取随包图标。明暗颜色随主题切换。
- 首页浮钟悬在首组左上方，距导航栏下缘 8 点。点按进入世界时钟，原地长按松手关闭，长按拖动后就近吸附到四边。拖动或隐藏浮钟时目录位置保持不变。可在「设置 → 悬浮时间」重新开启。
- 搜索「消息」可进入「一般站内信消息」或弹出「进阶系统消息页面」。进阶组件接入列表、网格、编辑多选、左滑删除及长按置顶。[进阶组件](./JobsByRNPackages/JobsRNAdvancedMessageList/README.md)
- 搜索「下拉头像为轮播图」，可点头像从相册或相机导入照片，下拉浏览图片和带音轨的视频。「JobsAppDoor」可打开双风格认证，测试登录、注册、找回密码和用户名建议。[头像轮播接入](./JobsByRNPackages/JobsRNSocial/README.md) · [双风格认证](./JobsByRNPackages/JobsRNAuthDoor/README.md)
- 搜索 `WebSocket`，进入「[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 双向通信」。地址默认 `ws://192.168.1.15:8765`，断开后可填运行终端服务的电脑地址。[**iOS**](https://developer.apple.com/ios/) 首次连接时允许本地网络。[**Android**](https://developer.android.com/) 的 `ws://` 联调使用 Debug 构建。连接后可发消息，再从电脑终端回一条。[WebSocket 局域网联调](https://github.com/JobsKits/JobsBaseConfig#websocket-lan-chat)
- 自动巡检从首页搜索进入实际页面，临时启动本机 [**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 服务，验证握手、收发和断开。[巡检参数和结果路径](./Tests/Inspection/README.md)
- 用[目录测试](./Tests/catalog.test.mjs)检查分组、路由 ID 和页面分发。

### <span id="jobs-toc-heading-11" data-jobs-toc="v2">3.3、静态检查与资源导出 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a></span><!-- jobs-toc:heading-end -->

```bash
npm run check
npm run check:packages -- @jobs-rn/timers
npm run test:packages
npm run bundle:ios
npm run bundle:android
```

`npm run check` 包括安装检查、[逐包独立编译与示例测试](./Scripts/Tools/Packages/README.md)、宿主类型检查、路由与平台检查和官网一致性检查。只验单个包时传包名。修改包文档、版本或场景后执行 `npm run build:sites`，再用 `npm run check:sites` 比对。离线交互与导出见[官网工具](./Scripts/Tools/PackageSites/README.md)。

两端 [**Metro**](https://metrobundler.dev/) 产物分别在 `build/metro-ios` 与 `build/metro-android`。SDK 与设备准备见 [Expo 本地 App 开发](https://docs.expo.dev/guides/local-app-development/)。workspace 安装机制见 [Expo monorepo 文档](https://docs.expo.dev/guides/monorepos/)。

## 四、<span id="github-actions">持续集成 [**GitHub Actions**](https://docs.github.com/actions)</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

本仓的 [React Native Demo build](./.github/workflows/rn-demo-build.yml) 在推送到 `main`、提交面向 `main` 的 PR 时执行，也可手动触发。每个 job 按 `package-lock.json` 安装并执行 `postinstall`。同一引用的新运行会取消进行中的旧运行。[查看运行记录与下载制品](https://github.com/JobsKits/JobsRNBaseConfigDemo/actions/workflows/rn-demo-build.yml)

| 检查 | 执行内容 |
| --- | --- |
| [**RN**](https://reactnative.dev/) 安装、静态检查和双端 bundle | 使用 [**Node.js**](https://nodejs.org) 26.13.1 通过 `//:tests` 运行 `npm run check`，再由 `//:assemble` 导出两端 [**Metro**](https://metrobundler.dev/) 资源。检出了 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) 子仓时，目录测试也核对 <u>[**Swift**](https://www.swift.org/)</u> 源文件路径 |
| [**iOS**](https://developer.apple.com/ios/) 模拟器 Release | 用 [**Xcode**](https://developer.apple.com/xcode/) 27.2 生成原生工程，安装 [**CocoaPods**](https://cocoapods.org/)，用 `//:ios_app` 编译无签名 arm64 模拟器 App，校验包标识、架构和内嵌 [**JS**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript) bundle |
| [**Android**](https://developer.android.com/) arm64 Debug | 用 [**JDK**](https://openjdk.org/) 21、SDK 37.0、[**Build Tools**](https://developer.android.com/tools/releases/build-tools) 37.0.0、[**NDK**](https://developer.android.com/ndk) 27.1 和 [**CMake**](https://cmake.org/) 3.22.1 生成原生工程，用 `//:apk` 编译并校验 APK 和 [**RN**](https://reactnative.dev/) 原生库。Debug APK 在启动时使用 [**Metro**](https://metrobundler.dev/)，工作流单独检查 [**Android**](https://developer.android.com/) [**JS**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript) bundle |

`checks` 在 `ubuntu-24.04` 运行，通过后才并行启动 `ios`（`xcode-27`）和 `android`（`ubuntu-24.04`）。单独检出 RN 时，[目录测试](./Tests/catalog.test.mjs)跳过同级 <u>[**Swift**](https://www.swift.org/)</u> 源文件校验。[平台检查](./Tests/platforms.test.mjs/README.md)始终检查三端清单，未安装对应端依赖时跳过其模块图。桌面和鸿蒙原生编译、真机巡检需另行执行。

[组件官网工作流](./.github/workflows/website-pages.yml)在 `main` 推送或手动触发时运行。需先启用 GitHub Pages 的 Actions 来源。静态制品只含官网文件，组件包保持私有。

构建通过后，模拟器 App 压缩包和 Debug APK 可在对应运行中下载。两端保留编译日志。

| 运行页制品 | 下载内容 |
| --- | --- |
| `jobs-rn-ios-simulator-arm64` | `JobsRNDemo.app.zip`，供 arm64 模拟器使用 |
| `jobs-rn-android-arm64-debug` | `app-debug.apk`，供 arm64-v8a 设备配合 Metro 使用 |
| `jobs-rn-ios-build-logs`、`jobs-rn-android-build-logs` | 各端无论成败都尝试上传已有日志。制品与日志均保留 7 天 |

[父仓 RN 工作流](https://github.com/JobsKits/JobsBaseConfig/blob/main/.github/workflows/rn-demo-build.yml)按父仓固定的子模块提交构建。核对某次修改时，先确认运行页上的提交和目标平台，再下载对应制品。

## 五、<span id="inventory">项目规模与依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

截至 2026-12-31，[手机目录](./JobsByRNPackages/JobsRNCatalog/src/catalog.ts)共 19 组、172 个路由 ID，含 147 个一级项和 25 个二级项。其中 123 个实验已接入（功能 17、控件 71、服务 35），另有 6 个子目录、2 个待补齐项和 41 个待移植项。桌面与鸿蒙复用 31 个示例。

[多语言回归](./Tests/runtime-catalog.test.mjs)随 `npm run check` 运行，检查 11 种语言下的目录、宿主、权限资源、控件、社交、服务及内嵌练习。另可运行[浏览器逐页巡检](./Tests/Inspection/README.md#locales)，从首页进入 172 个路由，检查可见文案和读屏标签，按语言保存截图和结果。英文第三组应为 Basics and navigation，含 Media grid 与 Moments。搜索同时匹配原文和译文。具体设备与验收范围见[资产盘点](<./.项目相关报告/RN App 骨架资产盘点.md>)。

[原生主题与语言巡检](./Tests/Inspection/README.md#native-theme)分别在 Android 和 iOS 模拟器检查全部一级及二级入口，含 JobsRemoteKits。可复核[逐页结果](<./.项目相关报告/RN 路由对照表.md>)。

时钟、日历、数字与表格日期按[宿主格式化规则](./JobsByRNPackages/JobsRNShell/README.md#api)处理他加禄语，避免日期回退到手机的中文环境。CONNECT、TRACE 的本地拒绝提示会随应用语言切换。

[九宫格测试](./Tests/runtime-ui.test.mjs)和[服务页测试](./Tests/runtime-services-i18n.test.mjs)用替身模拟权限与媒体选择器，覆盖相机和麦克风拒绝后的多语言提示、取消重试、选择器异常及离页后返回的授权结果。[iPhone 真机记录](<./.项目相关报告/RN App 骨架资产盘点.md>)另列授权状态及系统选图取消结果。相机取景和实际录音仍待验证。

### 5.1、<span id="code-size">源码构成</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

> 本工程提供客户端实验，无独立后端服务。统计 2026-12-28 的物理行，含空行。业务含入口、App、私有包 src 与共享宿主的 TS／TSX，测试含 Tests 下的 js、cjs、mjs 和 dart，配置与脚本含 Tools 脚本、部署目标、ScriptsByAI 启动脚本和两份 Metro 配置。各端原生代码、官网静态资源及外部依赖另计。

| 类别 | 文件数 | 行数 | 行数占比 |
| --- | ---: | ---: | ---: |
| 业务与页面 | 101 | 17016 | 74.98% |
| 测试 | 23 | 4060 | 17.89% |
| 配置与脚本 | 15 | 1617 | 7.13% |

```mermaid
pie showData
    title 源码行数分布
    "业务与页面" : 17016
    "测试" : 4060
    "配置与脚本" : 1617
```

### 5.2、<span id="dependencies">直接依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

按根 [package.json](./package.json) 的运行与开发依赖去重，列出 37 个外部直接包，版本、许可按已入库的 [package-lock.json](./package-lock.json) 记录。除 `xlsx` 取自官方 CDN，其余来自公开 npm 源。声明带 `^` 或 `~` 的包允许范围更新，使用 `npm ci` 复现锁定版本。项目内的[私有工作区](./JobsByRNPackages/) 随仓提供，版本为 `1.0.0`，未单列许可。

| 用途 | 锁定版本 | 许可 |
| --- | --- | --- |
| 类型检查 | `typescript` 6.0.3 | Apache-2.0 |
| 类型声明 | `@types/react` 19.3.3、`@types/pako` 2.0.4 | MIT |
| 应用与网页运行时 | `react` 19.3.0、`react-dom` 19.3.0、`react-native` 0.88.1、`react-native-web` 0.21.4、`expo` 58.1.0、`@expo/metro-runtime` 58.0.19 | MIT |
| 页面导航与容器 | `@react-navigation/native` 7.5.2、`@react-navigation/native-stack` 7.21.1、`react-native-screens` 4.30.1、`react-native-safe-area-context` 5.11.1、`react-native-webview` 14.0.1 | MIT |
| 图标、字体与交互 | `@expo/vector-icons` 15.1.1、`@react-native-picker/picker` 2.11.4、`expo-font` 58.0.12、`expo-status-bar` 58.0.5、`expo-symbols` 58.0.5、`expo-system-ui` 58.0.7 | MIT |
| 应用、设备与语言 | `expo-application` 58.1.2、`expo-device` 58.0.5、`expo-localization` 58.0.5、`expo-sensors` 58.0.5、`expo-crypto` 58.0.9、`expo-clipboard` 58.0.4 | MIT |
| 文件与数据 | `@react-native-async-storage/async-storage` 2.2.0、`expo-sqlite` 58.0.18、`expo-document-picker` 58.0.5、`expo-file-system` 58.0.15 | MIT |
| 相册与音视频 | `expo-audio` 58.0.12、`expo-video` 58.0.14、`expo-image-manipulator` 58.0.16、`expo-image-picker` 58.0.10 | MIT |
| 图片编解码 | `jpeg-js` 0.4.4 | BSD-3-Clause |
| 压缩 | `pako` 2.2.0 | (MIT AND Zlib) |
| 电子表格（SheetJS CDN） | `xlsx` 0.20.3 | Apache-2.0 |

## 六、<span id="repository">父仓定位与开发工具</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

可单独检出本仓，也可以在 [JobsBaseConfig](https://github.com/JobsKits/JobsBaseConfig) 中按[子模块登记](https://github.com/JobsKits/JobsBaseConfig/blob/main/.gitmodules)定位。`path` 是本地目录，`url` 是固定克隆地址，`branch` 指定跟踪分支。复现父仓的版本需要子仓可取得父仓记录的那次提交。

```ini
[submodule "JobsBaseConfig@JobsRNBaseConfigDemo"]
    path = JobsBaseConfig@JobsRNBaseConfigDemo
    url = https://github.com/JobsKits/JobsRNBaseConfigDemo
    branch = main
```

| 父仓来源 | 默认子模块地址 |
| --- | --- |
| [GitHub · JobsKits](https://github.com/JobsKits/JobsBaseConfig) | [JobsRNBaseConfigDemo](https://github.com/JobsKits/JobsRNBaseConfigDemo) |
| [Gitee · JobsGo](https://gitee.com/JobsGo/JobsBaseConfig) | 仍指向 [GitHub 上的子仓](https://github.com/JobsKits/JobsRNBaseConfigDemo)，本地另配的 [Gitee 远端](https://gitee.com/JobsGo/jobs-rnbase-config-demo)需单独选择 |

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

### <span id="jobs-toc-heading-17" data-jobs-toc="v2">[ScriptsByAI.command](./Scripts/ScriptsByAI.command/ScriptsByAI.command)</span><!-- jobs-toc:heading-end -->

> **用途**　根据[本仓清单](./Scripts/ScriptsByAI.command/Skills.list)安装或更新项目级 Agent Skills，启动 Demo 时可以跳过。

- 在仓库根目录运行脚本，查看同步范围。回车继续，`Ctrl+C` 取消。
- 检查 Node.js 22.20 及以上、`npx`、`skills` CLI 和 [**Git**](https://git-scm.com/) 后，联网获取 [JobsSkills](https://github.com/JobsKits/JobsSkills) 默认分支的内容。
- 同步到 `.agents/skills/`，将实际提交写入 `skills-lock.json`。失败时按终端提示查看临时日志。[参数与安装范围](./Scripts/ScriptsByAI.command/README.md)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
