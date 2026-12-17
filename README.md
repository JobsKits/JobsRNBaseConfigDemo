# <span id="前言">JobsRNBaseConfigDemo</span>

[![六平台配置](https://img.shields.io/badge/platforms-6-0369a1)](./Platforms/README.md)
[![React Native](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsRNBaseConfigDemo/main/package.json&query=%24.dependencies.react-native&label=React%20Native&color=086e8a&logo=react&logoColor=white)](./package.json)
[![React](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsRNBaseConfigDemo/main/package.json&query=%24.dependencies.react&label=React&color=0369a1)](./package.json)
[![Expo](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsRNBaseConfigDemo/main/package.json&query=%24.dependencies.expo&label=Expo&color=5146a0&logo=expo&logoColor=white)](./package.json)
[![CI · main](https://img.shields.io/github/actions/workflow/status/JobsKits/JobsRNBaseConfigDemo/rn-demo-build.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/JobsKits/JobsRNBaseConfigDemo/actions/workflows/rn-demo-build.yml?query=branch%3Amain)<br>
[![GitHub Stars](https://img.shields.io/github/stars/JobsKits/JobsRNBaseConfigDemo?style=flat&logo=github&logoColor=white&color=a66c00)](https://github.com/JobsKits/JobsRNBaseConfigDemo)
[![GitHub Forks](https://img.shields.io/github/forks/JobsKits/JobsRNBaseConfigDemo?style=flat&color=2563a9)](https://github.com/JobsKits/JobsRNBaseConfigDemo/forks)
[![未关闭的 Issue](https://img.shields.io/github/issues/JobsKits/JobsRNBaseConfigDemo?color=c05621)](https://github.com/JobsKits/JobsRNBaseConfigDemo/issues)
[![开放的 PR](https://img.shields.io/github/issues-pr/JobsKits/JobsRNBaseConfigDemo?label=PRs&color=6554b9)](https://github.com/JobsKits/JobsRNBaseConfigDemo/pulls)
[![最近提交](https://img.shields.io/github/last-commit/JobsKits/JobsRNBaseConfigDemo?color=b43671)](https://github.com/JobsKits/JobsRNBaseConfigDemo/commits/main/)
[![GitHub 按代码字节统计的主要语言占比](https://img.shields.io/github/languages/top/JobsKits/JobsRNBaseConfigDemo?color=0f766e)](https://github.com/JobsKits/JobsRNBaseConfigDemo)
[![GitHub 统计的代码大小](https://img.shields.io/github/languages/code-size/JobsKits/JobsRNBaseConfigDemo?color=0369a1)](https://github.com/JobsKits/JobsRNBaseConfigDemo/tree/main)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

[toc]

[**React Native**](https://reactnative.dev/) 跨端功能实验室。手机首页按本仓 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) [演示工程](../JobsBaseConfig@JobsSwiftBaseConfigDemo/README.md) 的真实分组和入口排列，演示页面由工程内的私有 [**npm**](https://www.npmjs.com/) workspaces 提供。

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<App/Sections/README.md>)。

右键「一键配置 RN 项目」支持 Android、iOS、Web、macOS、WindowsOS 与 HarmonyOS。后面三端独立锁定依赖，复用 31 个跨端示例。请先看[平台配置、主机要求和测试](./Platforms/README.md)。

## 一、本地运行 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 项目 | 工具链 |
| --- | --- |
| [**JavaScript**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript) | [**Node.js**](https://nodejs.org) 22.13+（22 系列）、24.3+（24 系列）或 26+，[**npm**](https://www.npmjs.com/)，[**TypeScript**](https://www.typescriptlang.org/) 6.0 |
| App | [**React**](https://react.dev/) 19.3、[**React Native**](https://reactnative.dev/) 0.88.1、[**Expo SDK**](https://docs.expo.dev/versions/latest/) 58、[**Hermes**](https://hermesengine.dev/) |
| [**iOS**](https://developer.apple.com/ios/) | [**MacOS**](https://www.apple.com/macos/)、[**Xcode**](https://developer.apple.com/xcode/)、[**iOS Simulator**](https://developer.apple.com/documentation/xcode/running-your-app-in-simulator-or-on-a-device)、[**CocoaPods**](https://cocoapods.org/)。原生工程生成的最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 |
| [**Android**](https://developer.android.com/) | [**JDK**](https://openjdk.org/) 21、[**Android SDK**](https://developer.android.com/studio) 37、模拟器或真机。最低 API 24，生成工程使用 [**Gradle Wrapper**](https://docs.gradle.org/current/userguide/gradle_wrapper.html) 9.4.1 |
| 依赖锁定 | 根目录 [package-lock.json](./package-lock.json) 锁定 [**npm**](https://www.npmjs.com/) 依赖 |

根目录 [.npmrc](./.npmrc) 为 [**npm**](https://www.npmjs.com/) 12 设置 `allow-remote=root`，允许安装工程与本地 workspace 直接声明的 [**SheetJS**](https://sheetjs.com/) `xlsx` 0.20.3 官方 CDN 压缩包。终端和双端右键工具从工程根目录安装依赖时均读取此设置，文件完整性由锁文件校验。[npm 配置](https://docs.npmjs.com/cli/v12/using-npm/config/#allow-remote) · [SheetJS 安装文档](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/)

在本目录运行：

```bash
npm ci
npm run ios
npm run android
```

`npm run ios` 和 `npm run android` 分别生成或使用原生工程并构建、安装和启动 App。[**iOS**](https://developer.apple.com/ios/) 使用自己的签名配置安装真机包。希望先生成可编辑的 [**Xcode**](https://developer.apple.com/xcode/)／[**Android Studio**](https://developer.android.com/studio?hl=zh-c) 工程时，运行 `npm run prebuild -- --no-install`。原生目录由 [**Expo**](https://expo.dev/) 根据 [app.json](./app.json) 与锁文件生成。只启动本地 [**Metro**](https://metrobundler.dev/) 时运行 `npm start`。固定使用某个设备时可运行 `npm run ios -- --device` 或 `npm run android -- --device`。

### 安装后的钩子 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[package.json](./package.json) 的 `scripts.postinstall` 在 `npm ci` 或 `npm install` 完成后运行 [Postinstall](./Scripts/Tools/Postinstall/README.md)。它核验每个私有包的真实模块路径、应用入口和图标，依赖或目录缺失时返回失败。单独复检用 `npm run postinstall`。原生项目生成、[**CocoaPods**](https://cocoapods.org/) 和 Gradle 构建从对应平台的运行命令执行。

## 二、目录与本地包 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 位置 | 职责 |
| --- | --- |
| [App](./App/App.tsx) | 首页、导航、搜索、设置、开屏及 App 级表单 |
| [JobsRNShell](./JobsByRNPackages/JobsRNShell/README.md) | 公共导航和列表、主题与语言、偏好持久化 |
| [JobsRNCatalog](./JobsByRNPackages/JobsRNCatalog/README.md) | <u>[**Swift**](https://www.swift.org/)</u> 路由、排序、源文件映射、目录词典 |
| [JobsRNComponents](./JobsByRNPackages/JobsRNComponents/README.md) | 计时、表单控件、动效、手势、列表、表格和交互 Demo |
| [JobsRNServices](./JobsByRNPackages/JobsRNServices/README.md) | [**SQLite**](https://www.sqlite.org/)、网络、媒体、设备、存储和算法 Demo |
| [JobsRNContainers](./JobsByRNPackages/JobsRNContainers/README.md) | 微应用桥接、会话隔离、平台能力、沙箱和离线 Web |
| [JobsRNSocial](./JobsByRNPackages/JobsRNSocial/README.md) | 消息列表、评论、图文动态和头像历史 |
| [JobsRNAdvancedMessageList](./JobsByRNPackages/JobsRNAdvancedMessageList/README.md) | 进阶消息的列表／网格、多选、侧滑和长按操作 |
| [JobsRNMediaGrid](./JobsByRNPackages/JobsRNMediaGrid/README.md) | 「基础功能与导航容器」的九宫格与朋友圈共用，提供原生相机相册和全屏混合媒体浏览 |
| [项目相关报告](./项目相关报告/README.md) | 骨架资产清单、逐路由对照和验证记录 |

截至 2026-12-04，`npm run postinstall` 核对八个 `private: true` 的本地 workspace，均可通过 `@jobs-rn/*` 引用。根工程随 JobsBaseConfig 源码检出，私有包随工程安装。

## 三、功能与验证入口 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

### <span id="jobs-mobile-db">JobsMobileDB 消息演示</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

首页「数据库 → JobsMobileDB」直达[演示页](./JobsByRNPackages/JobsRNServices/src/Sections/database/JobsMobileDBDemo.tsx)。使用 `0.1.0-dev` 的 [**SQLite**](https://www.sqlite.org/) 3.53.0 明文样例，默认账号 A。点「生成 1,000 条」和「离线发送」，重新打开后应有 1,001 条消息，其中 1 条待发。点「确认两次」后再重开，应只看到 1 条已发送，待发为零。每页 50 条，可切换到独立账号 B，验证失败事务回滚。重置需确认，只清空当前账号的样例。压测在独立库中写入 10,000 条。

使用 `npm run ios` 或 `npm run android` 构建包含[本地模块](./modules/jobs-mobile-db/)的 [**Expo**](https://expo.dev/) 客户端。页面在打开时查找 `JobsMobileDBDemo`，通过原生异步调用执行操作。已有客户端若缺少模块，须重新编译。样例保存在应用私有目录，卸载或清除应用数据后可能丢失。查看[服务代码](./JobsByRNPackages/JobsRNServices/src/Sections/database/README.md)、[构建核验](./项目相关报告/JobsMobileDB/Build.json)和[核心来源与许可](./项目相关报告/JobsMobileDB/)。

- 开屏默认展示本地图，可跳过。首页右上菜单提供搜索、批量展开或收缩和设置，长按组头排序，长按功能行置顶。左上或首页左缘打开侧栏。
- 点按首页「当前时间」进入世界时钟，原地长按松手关闭，长按拖动后吸边。可在「设置 → 悬浮时间」重新开启。
- 搜索历史、主题、语言、分组顺序、置顶及最近使用保存在设备上。设置页点按主题行直接循环三态，世界时钟独立保存 12／24 小时制。
- 搜索「消息」可进入「一般站内信消息」或弹出「进阶系统消息页面」。进阶组件接入列表、网格、编辑多选、左滑删除及长按置顶。[进阶组件](./JobsByRNPackages/JobsRNAdvancedMessageList/README.md)
- 搜索「下拉头像为轮播图」，可点头像从相册或相机导入照片，下拉浏览图片和带音轨的视频。「JobsAppDoor」可打开双风格认证，测试登录、注册、找回密码和用户名建议。[头像轮播接入](./JobsByRNPackages/JobsRNSocial/README.md) · [双风格认证](./JobsByRNPackages/JobsRNComponents/README.md)
- 搜索 `WebSocket`，进入「[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 双向通信」。地址默认 `ws://192.168.1.15:8765`，断开后可填运行终端服务的电脑地址。[**iOS**](https://developer.apple.com/ios/) 首次连接时允许本地网络。[**Android**](https://developer.android.com/) 的 `ws://` 联调使用 Debug 构建。连接后可发消息，再从电脑终端回一条。[WebSocket 局域网联调](../README.md#websocket-lan-chat)
- 自动巡检从首页搜索进入实际页面，临时启动本机 [**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 服务，验证握手、收发和断开。[巡检参数和结果路径](./Tests/Inspection/README.md)
- 目录目前对应 19 组、146 个一级 Demo 及 25 个二级路由，以 [目录测试](./Tests/catalog.test.mjs) 和 [逐路由对照](./项目相关报告/RN%20路由对照表.md) 为准。资产盘点标出 <u>[**Swift**](https://www.swift.org/)</u> 原生框架的替代实现、待移植路由和运行验证范围。

```bash
npm run postinstall
npm run typecheck
npm run check:catalog
npm run bundle:ios
npm run bundle:android
```

两端 [**Metro**](https://metrobundler.dev/) 产物分别在 `build/metro-ios` 与 `build/metro-android`。SDK 与设备准备见 [Expo 本地 App 开发](https://docs.expo.dev/guides/local-app-development/)。workspace 安装机制见 [Expo monorepo 文档](https://docs.expo.dev/guides/monorepos/)。


## 四、[**GitHub Actions**](https://docs.github.com/en/actions) 编译回归 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

本仓的 [React Native Demo build](./.github/workflows/rn-demo-build.yml) 在推送到 `main`、提交面向 `main` 的 PR 时执行，也可手动触发。每个 job 按 `package-lock.json` 安装并执行 `postinstall`。

| 检查 | 执行内容 |
| --- | --- |
| [**RN**](https://reactnative.dev/) 安装、静态检查和 [**Android**](https://developer.android.com/) bundle | 使用 [**Node.js**](https://nodejs.org) 26.13.1 运行类型检查、目录测试及 [**Android**](https://developer.android.com/) [**Metro**](https://metrobundler.dev/) 导出。检出了 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) 子仓时，目录测试也核对 <u>[**Swift**](https://www.swift.org/)</u> 源文件路径 |
| [**iOS**](https://developer.apple.com/ios/) 模拟器 Release | 用 [**Xcode**](https://developer.apple.com/xcode/) 27.2 生成原生工程，安装 [**CocoaPods**](https://cocoapods.org/)，编译无签名 arm64 模拟器 App，校验包标识、架构和内嵌 [**JS**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript) bundle |
| [**Android**](https://developer.android.com/) arm64 Debug | 用 [**JDK**](https://openjdk.org/) 21、SDK 37.0、[**Build Tools**](https://developer.android.com/tools/releases/build-tools) 37.0.0、[**NDK**](https://developer.android.com/ndk) 27.1 和 [**CMake**](https://cmake.org/) 3.22.1 生成原生工程并编译，校验 APK 和 [**RN**](https://reactnative.dev/) 原生库。Debug APK 在启动时使用 [**Metro**](https://metrobundler.dev/)，工作流单独检查 [**Android**](https://developer.android.com/) [**JS**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript) bundle |

构建通过后，模拟器 App 压缩包和 Debug APK 可在对应运行中下载。两端保留编译日志。实际回归范围见 [RN App 骨架资产盘点](./项目相关报告/RN%20App%20骨架资产盘点.md#ci-build-regression)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
