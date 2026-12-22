# [**React Native**](https://reactnative.dev/) 路由对照表

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、接入状态](#route-status)
- [二、逐路由对照](#route-mapping)
  - [2.1、微应用与容器技术学习](#micro-apps)
  - [2.2、数据库](#database)
  - [2.3、系统能力与硬件通信](#system-hardware)
  - [2.4、JobsSwiftTimer系列衍生产品](#timers)
  - [2.5、Label](#labels)
  - [2.6、阿里巴巴矢量图标库](#iconfont)
  - [2.7、Pods集成@其他外源框架使用示例](#external-packages)
  - [2.8、Pods集成@网络请求适用示例](#networking)
  - [2.9、3rd集成@区分设备条件编译](#device-integrations)
  - [2.10、直播项目相关](#live-media)
  - [2.11、炫技特效](#visual-effects)
  - [2.12、实用UI@Sys](#system-ui)
  - [2.13、实用工具集](#utilities)
  - [2.14、一些常见功能模块页面](#feature-pages)
  - [2.15、JXSegmentedView](#jx-segmented-view)
  - [2.16、富文本/普通文本处理](#text)
  - [2.17、安全推页面（高度自定义）](#navigation)
  - [2.18、其他](#other)
  - [2.19、基础功能与导航容器](#media-grid)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：226（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

以当前工作区 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) 的 `RootListVC.makeDemo2D()` 为首页基准，当前 RN 目录登记 19 组、147 条一级 Demo 和 25 条二级路由。原目录于 2026-11-27 至 2026-11-30 核对，2026-12-04 增加九宫格与朋友圈。 2026-12-20 增加独立 JobsRemoteKits 演示。

目录来源见 [Swift 首页登记](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@功能列表根目录/Demo@功能列表根目录.swift>)、[RN 目录包](<../JobsByRNPackages/JobsRNCatalog/src/catalog.ts>)和[RN 页面分发](<../App/Demo.tsx>)。

## 一、<span id="route-status">接入状态</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

> 计数依据实际页面分发分支。子目录按导航入口计数，页面内表单、弹窗、回复等操作由相应功能页面承载。原生运行和交互结论以项目的验收记录为准。

| 粒度 | 功能已接入 | 控件已接入 | 服务已接入 | 子目录已接入 | 功能待补齐 | 待移植 | 合计 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 一级 Demo | 15 | 69 | 23 | 6 | 0 | 34 | 147 |
| 二级路由 | 0 | 2 | 12 | 0 | 2 | 9 | 25 |
| 合计 | 15 | 71 | 35 | 6 | 2 | 43 | 172 |

- 功能、控件和服务的接入以当前源码中的可调用页面为准。不同平台的系统或第三方接口差异以对应行及资产盘点为准。
- 待移植行可由首页或子目录进入页面并查看原生控制器名。
- 目录包含设备限定的 Unity 和 Debug 调试面板原始入口。两项的平台条件在对应行可查。

## 二、<span id="route-mapping">逐路由对照</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

### 2.1、<span id="micro-apps">微应用与容器技术学习</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 微应用 / 微程序：JS 与 Native 白名单桥接 | `JobsMicroApplicationDemoVC` | 功能已接入 | [MicroApp.tsx](<../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/MicroApp.tsx>) | [JobsMicroApplicationDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMicroApplicationDemoVC/JobsMicroApplicationDemoVC.swift>) |  |
| 应用多开：宿主内独立账号会话 | `JobsMultiSessionDemoVC` | 功能已接入 | [Sessions.tsx](<../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/Sessions.tsx>) | [JobsMultiSessionDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMultiSessionDemoVC/JobsMultiSessionDemoVC.swift>) | A、B 两个临时 Web 会话各自挂载，原生计数存于独立草稿文件。 |
| mPaaS：平台能力协议与本地适配器 | `JobsMPaaSDemoVC` | 功能已接入 | [PlatformLab.tsx](<../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/PlatformLab.tsx>) | [JobsMPaaSDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMPaaSDemoVC/JobsMPaaSDemoVC.swift>) |  |
| 沙箱环境：命名空间文件与越界拒绝 | `JobsSandboxDemoVC` | 功能已接入 | [Sandbox.tsx](<../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/Sandbox.tsx>) | [JobsSandboxDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsSandboxDemoVC/JobsSandboxDemoVC.swift>) |  |
| PWA：原生离线包与 Service Worker | `JobsPWADemoVC` | 功能已接入 | [OfflinePWA.tsx](<../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/OfflinePWA.tsx>) | [JobsPWADemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsPWADemoVC/JobsPWADemoVC.swift>) | 随包运行离线页面，远程 HTTPS 页面可检测浏览器的实际 SW 和 CacheStorage。 |
| JobsRemoteKits | `JobsRemoteKitsDemo` | 功能已接入 | [离线授权练习](<../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/JobsRemoteKits.tsx>) |

### 2.2、<span id="database">数据库</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| Core Data本地数据库示例 | `JobsCoreDataDemoVC` | 服务已接入 | [DatabaseUsersDemo.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/database/DatabaseUsersDemo.tsx>) | [JobsCoreDataDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@CoreData/JobsCoreDataDemoVC.swift>) | 按 Swift 使用顶部用途及存储信息、底部三操作与列表空态。独立 SQLite 文件保留历史记录。 |
| FMDB示例 | `FMDBDemoVC` | 服务已接入 | [DatabaseUsersDemo.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/database/DatabaseUsersDemo.tsx>) | [Demo@FMDB.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@FMDB/Demo@FMDB.swift>) | 按 Swift 使用顶部双渐变按钮、记录数与居中可点击空态。增改、左滑删除和下拉刷新继续使用独立 SQLite 文件。 |
| Realm示例 | `JobsRealmDemoVC` | 服务已接入 | [DatabaseUsersDemo.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/database/DatabaseUsersDemo.tsx>) | [JobsRealmDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@Realm/JobsRealmDemoVC.swift>) | 与 Swift 的 FMDB／Realm 共用布局对应，顶部双渐变按钮、记录数与居中空态。独立 SQLite 文件保留历史记录。 |
| WCDB 示例 | `WCDBDemoVC` | 服务已接入 | [WCDBDemo.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/database/WCDBDemo.tsx>) | [Demo@WCDB.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@WCDB/Demo@WCDB.swift>) | 页面按 Swift 使用路径复制、三操作及可滚动控制台，查询最新 20 条。独立 SQLite 文件迁移旧时间记录并保留 ID，WCDB 与 SQLCipher 能力待原生接入。 |
| ObjectBox | `ObjectBoxDemoVC` | 服务已接入 | [ObjectBoxDemo.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/database/ObjectBoxDemo.tsx>) | [ObjectBoxDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@ObjectBox/ObjectBoxDemoVC.swift>) | 按 Swift UIKit 使用双输入、选中态及新增／修改／删除／查询／清空输入，查询空态可点按。独立 SQLite 库保留已有记录及 ID，原生 ObjectBox 引擎待接入。 |
| JobsMobileDB | `JobsMobileDBDemo` | 服务已接入 | [页面](../JobsByRNPackages/JobsRNServices/src/Sections/database/JobsMobileDBDemo.tsx) · [原生模块](../modules/jobs-mobile-db/) | 直接通过 [**Expo**](https://expo.dev/) 调用共享核心 |

### 2.3、<span id="system-hardware">系统能力与硬件通信</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 应用间跳转 | `JobsAppJumpDemoVC` | 服务已接入 | [system.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/system-hardware/system.tsx>) | [JobsAppJumpDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@应用间跳转/JobsAppJumpDemoVC/JobsAppJumpDemoVC.swift>) |  |
| Rust OCR 离线识别 | `JobsRustOCRDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsRustOCRDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@RustOCR/JobsRustOCRDemoVC.swift>) |  |
| ARKit · 空间实验室 | `JobsARKitDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsARKitDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@ARKit/JobsARKitDemoVC.swift>) |  |
| Core Text 排版实验 | `CoreTextLearningDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [CoreTextLearningDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@CoreText/CoreTextLearningDemoVC.swift>) |  |
| 设备越狱风险检测与业务门禁 | `JobsDeviceGuardDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsDeviceGuardDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsDeviceGuard/JobsDeviceGuardDemoVC/JobsDeviceGuardDemoVC.swift>) |  |
| 本地录音与音频管理 | `JobsAudioRecorderDemoVC` | 服务已接入 | [audio.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/system-hardware/audio.tsx>) | [JobsAudioRecorderDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsAudioRecorder/JobsAudioRecorderDemoVC.swift>) |  |
| 语音消息与倍速播放 | `JobsVoicePlaybackDemoVC` | 服务已接入 | [audio.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/system-hardware/audio.tsx>) | [JobsVoicePlaybackDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@语音消息播放/JobsVoicePlaybackDemoVC/JobsVoicePlaybackDemoVC.swift>) |  |
| 📶 JobsBluetooth 全能力 Demo | `JobsBluetoothDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsBluetoothDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsBluetooth/JobsBluetoothDemoVC.swift>) |  |
| 🧭 CoreMotion DSL Demo | `JobsCoreMotionDemoVC` | 服务已接入 | [system.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/system-hardware/system.tsx>) | [JobsCoreMotionDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@CoreMotion/JobsCoreMotionDemoVC.swift>) |  |
| 🪟 SceneDelegate 多场景与窗口会话 | `JobsSceneDelegateDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsSceneDelegateDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@SceneDelegate/JobsSceneDelegateDemoVC/JobsSceneDelegateDemoVC.swift>) |  |
| 📳 动作切换 App 图标 | `JobsMotionAppIconDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsMotionAppIconDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@动作切换App图标/JobsMotionAppIconDemoVC.swift>) |  |
| 📸 截屏后 Tips 提示 | `JobsScreenshotTipsDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsScreenshotTipsDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsScreenCapture/JobsScreenshotTipsDemoVC.swift>) |  |
| 🙈 禁止截屏：敏感内容保护 | `JobsScreenshotProtectionDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsScreenshotProtectionDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsScreenCapture/JobsScreenshotProtectionDemoVC.swift>) |  |
| 📱 全局横竖屏切换 | `JobsLandscapeSwitchDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsOCParityLandscapeDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLandscapeDemoVC/JobsOCParityLandscapeDemoVC.swift>) |  |
| 📋 系统剪贴板及粘贴提示 | `JobsClipboardCueDemoVC` | 服务已接入 | [stringTools.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/utilities/stringTools.tsx>) | [JobsOCParityClipboardDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityClipboardDemoVC/JobsOCParityClipboardDemoVC.swift>) |  |
| 📱 iOS Widget | `JobsWidgetDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsWidgetDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@Widget/JobsWidgetDemoVC.swift>) |  |

### 2.4、<span id="timers">JobsSwiftTimer系列衍生产品</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🐯 节流防抖 | `JobsWorkerDemoVC` | 控件已接入 | [AdvancedTimers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/AdvancedTimers.tsx>) | [JobsWorkerDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@节流防抖/JobsWorkerDemoVC.swift>) |  |
| 🧠 任务中枢@TaskCenter | `TaskCenterComponentDemoVC` | 控件已接入 | [Tasks.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Tasks.tsx>) | [TaskCenterComponentDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@任务中枢/TaskCenterComponentDemoVC.swift>) |  |
| ⏰ JobsSwiftTimer | `TimerDemoVC` | 控件已接入 | [Timers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx>) | [Demo@时间.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@时间.swift>) |  |
| 🛠️ Jobs时间管理大师 | `JobsTimerMgrDemoVC` | 控件已接入 | [AdvancedTimers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/AdvancedTimers.tsx>) | [Demo@JobsTimerMgr.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@JobsTimerMgr/Demo@JobsTimerMgr.swift>) |  |
| 🎲 时时彩@单页面管理多个Timer | `JobsMultiTimerTableDemoVC` | 控件已接入 | [AdvancedTimers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/AdvancedTimers.tsx>) | [Demo@时时彩.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@时时彩/Demo@时时彩.swift>) |  |
| 动态时钟图标｜顺/逆时针 | `JobsImageRotationDemoVC` | 控件已接入 | [MediaEffects.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/MediaEffects.tsx>) | [JobsImageRotationDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@JobsImageRotation/JobsImageRotationDemoVC.swift>) | 顺时针与逆时针使用独立速度，可开始、暂停及重置。 |
| 🏷️ 动效数字按钮 | `AnimatedButtonNumberDemoVC` | 控件已接入 | [AdvancedTimers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/AdvancedTimers.tsx>) | [Demo@动效数字（按钮标题）.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@动效数字按钮/Demo@动效数字（按钮标题）.swift>) |  |
| 🐎 跑马灯 / 🛞 轮播图 | `JobsMarqueeDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [Demo@跑马灯轮播图.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@跑马灯轮播图.swift>) |  |
| 下拉头像为轮播图 | `JobsAvatarHistoryDemoVC` | 功能已接入 | [JobsAvatarHistory](<../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/AvatarHistory.tsx>) | [JobsAvatarHistoryDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@下拉头像历史/JobsAvatarHistoryDemoVC/JobsAvatarHistoryDemoVC.swift>) | 点头像可从相册导入照片或视频，也可用相机拍照。相册视频添加到轮播首位并展开播放。纯图片五秒轮播，含视频时手动翻页。视频默认静音，缓冲时居中转圈。状态留在当前页面。 |
| 💥 倒计时按钮 | `JobsCountdownDemoVC` | 控件已接入 | [Timers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx>) | [Demo@倒计时.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@倒计时.swift>) |  |
| 时钟 | `ClockDemoVC` | 控件已接入 | [Timers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx>) | [Demo@钟.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@钟.swift>) |  |
| 🎲 抽奖轮盘@仿系统减速曲线 | `LuckyWheelDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@抽奖轮盘.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@抽奖轮盘/Demo@抽奖轮盘.swift>) |  |
| 🧧 红包雨 | `RedPacketRainDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@红包雨.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@红包雨/Demo@红包雨.swift>) |  |
| 💣 任意UIView.layer@导火索倒计时效果 | `JobsCountdownLayerDemoVC` | 控件已接入 | [Timers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx>) | [Demo@任意UIView（此例是UIButton）.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@任意UIView.layer倒计时/Demo@任意UIView（此例是UIButton）.swift>) |  |
| 系统进度条 | `JobsSysProgressDemoVC` | 控件已接入 | [Timers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx>) | [JobsSysProgressDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@倒计时倒计时Layer/Demo@系统进度条+倒计时JobsTimer+进度（方向）模式/JobsSysProgressDemoVC.swift>) |  |
| 自定义进度条（进度值+前进方向） | `JobsProgressDemoVC` | 控件已接入 | [Timers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx>) | [JobsProgressDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@倒计时倒计时Layer/Demo@自定义进度条（进度值+前进方向）/JobsProgressDemoVC.swift>) |  |

### 2.5、<span id="labels">Label</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🏷️ 动效数字标签 | `AnimationEffectLabelDemoVC` | 控件已接入 | [AdvancedTimers.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/AdvancedTimers.tsx>) | [Demo@动效数字（普通标签）.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@动效数字标签/Demo@动效数字（普通标签）.swift>) |  |
| 🏷️ UILabel+Scrolling｜四种定尺寸文字策略 | `UILabelScrollingDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [UILabelScrollingDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@UILabel文字滚动/UILabelScrollingDemoVC.swift>) |  |
| 🏷️ UILabel / UIButton.titleLabel 表现列表 | `JobsLabelBehaviorDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [JobsOCParityLabelBehaviorDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLabelBehaviorDemoVC/JobsOCParityLabelBehaviorDemoVC.swift>) |  |
| 🏷️ 可交互自定义 Label | `JobsInteractiveLabelDemoVC` | 控件已接入 | [TextLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/labels/TextLabs.tsx>) | [JobsOCParityInteractiveLabelDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityInteractiveLabelDemoVC/JobsOCParityInteractiveLabelDemoVC.swift>) |  |
| • 带小圆点文本及对齐 | `JobsBulletTextDemoVC` | 控件已接入 | [TextLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/labels/TextLabs.tsx>) | [JobsOCParityBulletTextDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityBulletTextDemoVC/JobsOCParityBulletTextDemoVC.swift>) |  |
| 🔄 UILabel 文字旋转 | `JobsLabelRotationDemoVC` | 控件已接入 | [TextLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/labels/TextLabs.tsx>) | [JobsOCParityLabelRotationDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLabelRotationDemoVC/JobsOCParityLabelRotationDemoVC.swift>) |  |

### 2.6、<span id="iconfont">阿里巴巴矢量图标库</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| JobsIconfont｜图片、图标字体与文字字体 | `JobsIconfontDemoListVC` | 子目录已接入 | [Demo.tsx](<../App/Demo.tsx>) | [JobsIconfontDemoListVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontDemoListVC.swift>) |  |
| 　↳ 远程图片与错误兜底 | `JobsIconfontDemoListVC.remoteImage` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsIconfontRemoteImageDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontRemoteImageDemoVC.swift>) |  |
| 　↳ 列表复用与防串图 | `JobsIconfontDemoListVC.reuse` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsIconfontReuseListDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontReuseListDemoVC.swift>) |  |
| 　↳ 缓存命中、清理与重载 | `JobsIconfontDemoListVC.cache` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsIconfontCacheDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontCacheDemoVC.swift>) |  |
| 　↳ Icon Font / Unicode / UIImage | `JobsIconfontDemoListVC.iconFont` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsIconfontGlyphDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontGlyphDemoVC.swift>) |  |
| 　↳ 阿里妈妈文字字体 | `JobsIconfontDemoListVC.textFont` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsIconfontTextFontDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontTextFontDemoVC.swift>) |  |

### 2.7、<span id="external-packages">Pods集成@其他外源框架使用示例</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🔽 下拉三角小菜单 | `FSPopoverDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [Demo@FSPopoverView.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@FSPopoverView.swift>) |  |
| 🏞️ 利用第三方进行图片加载 | `PicLoadDemoVC` | 控件已接入 | [MediaEffects.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/MediaEffects.tsx>) | [Demo@图片加载.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@图片加载/Demo@图片加载.swift>) | 支持可用与失效 URL、重新加载、预览及查询缓存。由 RN Image 承载，Swift 各图片框架的单独策略待补。 |
| 🍚 选择器 | `BRPickerDemoVC` | 控件已接入 | [Inputs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Inputs.tsx>) | [Demo@BRPickerViewSwift.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@BRPickerViewSwift.swift>) |  |
| 🌛 朋友圈@GKPhotoBrowserByUIKit | `GKPhotoBrowserByUIKitDemoVC` | 功能已接入 | [Moments.tsx](<../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/Moments.tsx>) | [Demo@UIKIit朋友圈ByGKPhotoBrowser.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@UIKIit朋友圈ByGKPhotoBrowser/Demo@UIKIit朋友圈ByGKPhotoBrowser.swift>) | 使用 RN 列表、媒体缩放与播放，保留对应的分组排版。 |
| 🌛 朋友圈@GKPhotoBrowserByTexture | `GKPhotoBrowserByTextureSwiftSupportDemoVC` | 功能已接入 | [Moments.tsx](<../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/Moments.tsx>) | [Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser/Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser.swift>) | 使用 RN 列表、媒体缩放与播放，保留对应的平铺排版。 |
| 📖 Texture | `ComponentKitLikeKitchenSinkVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@Texture.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@Texture/Demo@Texture.swift>) |  |
| 📅 日历 | `LunarDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [Demo@Lunar.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Lunar.swift>) | 使用 RN 日历交互。具体历法显示以源码为准。 |
| 📊 Excel | `XLSXDemoVC` | 控件已接入 | [Excel.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/utilities/Excel.tsx>) | [Demo@XLSX.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@XLSX/Demo@XLSX.swift>) |  |
| 🪵 PDF | `PDFDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@PDF.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@PDF.swift>) |  |
| 😝 PromiseKit | `PromiseKitDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [PromiseKitDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@PromiseKit/PromiseKitDemoVC.swift>) |  |
| 🧒 Lottie动画 | `LottieDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@Lottie.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Lottie.swift>) |  |
| ☠️ 骨架屏 | `SkeletonViewDemoVC` | 控件已接入 | [Tasks.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Tasks.tsx>) | [Demo@骨架屏视图.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@骨架屏视图/Demo@骨架屏视图.swift>) |  |
| 🌹 弹出方式 | `SwiftEntryKitDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [Demo@SwiftEntryKit.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@SwiftEntryKit/Demo@SwiftEntryKit.swift>) |  |
| 💬 LiveChat | `LiveChatDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@LiveChat.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@LiveChat.swift>) |  |

### 2.8、<span id="networking">Pods集成@网络请求适用示例</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🌍 JobsNetworking 公共网络接口 | `JobsNetworkingListDemoVC` | 子目录已接入 | [Demo.tsx](<../App/Demo.tsx>) | [JobsNetworkingListDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingListDemoVC.swift>) |  |
| 　↳ Demo@ 请求接口.swift | `JobsNetworkingListDemoVC.requestAPI` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@请求接口(配置请求头).swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@请求接口(配置请求头).swift>) |  |
| 　↳ Demo@ 上传文件.swift | `JobsNetworkingListDemoVC.uploadFile` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@上传文件(配置请求头).swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@上传文件(配置请求头).swift>) |  |
| 　↳ Demo@ 同步并发请求.swift | `JobsNetworkingListDemoVC.concurrentRequests` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@同步并发请求(配置请求头).swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@同步并发请求(配置请求头).swift>) |  |
| 　↳ Demo@ 下载文件到本地.swift | `JobsNetworkingListDemoVC.downloadToLocal` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@下载文件(配置请求头).swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@下载文件(配置请求头).swift>) |  |
| 　↳ Demo@ 一般数据请求.swift | `JobsNetworkingListDemoVC.generalRequest` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@一般数据请求(配置请求头).swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@一般数据请求(配置请求头).swift>) |  |
| 🌍 JobsNetworking 本地模拟数据 | `JobsNetworkingDemoVC` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [JobsNetworkingDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking本地模拟数据/VCs/JobsNetworkingDemoVC.swift>) |  |
| 🐒 猿题库网络请求框架@Objc | `YTKNetworkDemoVC` | 子目录已接入 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ GET | `YTKNetworkDemoVC.GET` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ POST | `YTKNetworkDemoVC.POST` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ PUT | `YTKNetworkDemoVC.PUT` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ DELETE | `YTKNetworkDemoVC.DELETE` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ PATCH | `YTKNetworkDemoVC.PATCH` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ HEAD | `YTKNetworkDemoVC.HEAD` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ OPTIONS | `YTKNetworkDemoVC.OPTIONS` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |  |
| 　↳ CONNECT | `YTKNetworkDemoVC.CONNECT` | 功能待补齐 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) | 页面可打开。CONNECT 隧道待原生接入。 |
| 　↳ TRACE | `YTKNetworkDemoVC.TRACE` | 功能待补齐 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@YTKNetwork.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) | 页面可打开。TRACE 请求待可用的传输方式。 |
| ↔️ WebSocket 双向通信 | `JobsWebSocketDemoVC` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [JobsWebSocketDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@WebSocket/JobsWebSocketDemoVC/JobsWebSocketDemoVC.swift>) |  |
| 🛜 Moya网络请求框架 | `MoyaDemoVC` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@Moya.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@Moya/Demo@Moya.swift>) | 使用 RN 的 HTTP 客户端演示对应请求。 |
| 🛜 Alamofire网络请求框架 | `AFDemoVC` | 服务已接入 | [network.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx>) | [Demo@Alamofire.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@Alamofire/Demo@Alamofire.swift>) | 使用 RN 的 HTTP 客户端演示对应请求。 |

### 2.9、<span id="device-integrations">3rd集成@区分设备条件编译</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🚀 Unity | `UnityDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@Unity.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@3rd集成@区分设备条件编译/Demo@Unity/Demo@Unity.swift>) | Swift 真机构建入口。 |
| 🐦 Swift ➤ Flutter | `FlutterDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@Flutter.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@3rd集成@区分设备条件编译/Demo@Flutter/Demo@Flutter.swift>) |  |

### 2.10、<span id="live-media">直播项目相关</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| ⏺️ 本地录制到系统相册 | `HKLocalRecordVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [HaishinKit@本地录制到系统相册.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@HaishinKit/HaishinKit@本地录制到系统相册.swift>) |  |
| 🌘 直播间@滚动留言 | `LiveCommentDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [Demo@直播间滚动留言模块.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@直播间滚动留言模块/Demo@直播间滚动留言模块.swift>) |  |
| 📺 直播推流 | `HKLiveVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [HaishinKit@直播推流.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@HaishinKit/HaishinKit@直播推流.swift>) |  |
| 📹 播放器@BMPlayer(🛜 网络流量监控) | `BMPlayerDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@BMPlayer.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@BMPlayer/VC/Demo@BMPlayer.swift>) |  |
| 📹 播放器@PNPlayer | `PNPlayerDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@PNPlayer.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@PNPlayer/Demo@PNPlayer.swift>) |  |

### 2.11、<span id="visual-effects">炫技特效</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🗜️ UITableViewCell的折叠效果 | `FoldTableDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [Demo@UITableViewCell的折叠效果.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@UITableViewCell的折叠效果/Demo@UITableViewCell的折叠效果.swift>) |  |
| 👛 钱包卡片效果 | `JobsWalletDemoVC` | 控件已接入 | [Effects.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/visual-effects/Effects.tsx>) | [Demo@钱包卡片效果.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@钱包卡片效果/Demo@钱包卡片效果.swift>) |  |
| ☁️ 镂空特效 | `TransparentRegionVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@镂空特效.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@镂空特效/Demo@镂空特效.swift>) |  |
| 🧩 打马赛克 | `MosaicDemoListVC` | 子目录已接入 | [Demo.tsx](<../App/Demo.tsx>) | [MosaicDemoListVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicDemoListVC.swift>) |  |
| 　↳ 整图粗细马赛克 | `MosaicDemoListVC.wholeImage` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [MosaicWholeImageDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicWholeImageDemoVC.swift>) |  |
| 　↳ 手势涂抹马赛克 | `MosaicDemoListVC.brush` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [MosaicBrushDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicBrushDemoVC.swift>) |  |
| 👍 长按点赞冒泡 | `JobsLongPressLikeDemoVC` | 控件已接入 | [Effects.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/visual-effects/Effects.tsx>) | [JobsLongPressLikeDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@长按点赞冒泡/JobsLongPressLikeDemoVC.swift>) |  |
| 🔴 抖音双球刷新动画 | `JobsDouyinRefreshDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [JobsDouyinRefreshDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@抖音双球刷新动画/JobsDouyinRefreshDemoVC.swift>) |  |
| 🌍 球形特效（可拖动点选） | `SphereDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@球形特效（可拖动点选）.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@球形特效（可拖动点选）/Demo@球形特效（可拖动点选）.swift>) |  |
| 🔘 不规则形状按钮 | `IrregularButtonDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@不规则形状按钮.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@不规则形状按钮/Demo@不规则形状按钮.swift>) |  |
| 🃏 GXCard 式滑动卡片堆 | `JobsCardStackDemoVC` | 控件已接入 | [Effects.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/visual-effects/Effects.tsx>) | [JobsOCParityCardStackDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityCardStackDemoVC/JobsOCParityCardStackDemoVC.swift>) |  |
| ↕️ 指定 Y 区间拖动并吸附 | `JobsDockingScrollDemoVC` | 控件已接入 | [Effects.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/visual-effects/Effects.tsx>) | [JobsOCParityDockingScrollDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityDockingScrollDemoVC/JobsOCParityDockingScrollDemoVC.swift>) |  |
| 🧭 苹果滑动开锁@带骨架屏的呼吸效果 | `SlideToUnlockDemoVC` | 控件已接入 | [Gestures.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Gestures.tsx>) | [Demo@苹果滑动开锁.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@苹果滑动开锁/Demo@苹果滑动开锁.swift>) |  |
| 🔒 手势解锁 | `GestureUnlockDemoVC` | 控件已接入 | [Gestures.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Gestures.tsx>) | [Demo@九宫格手势解锁.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@九宫格手势解锁/Demo@九宫格手势解锁.swift>) |  |
| ⏱️ 仪表盘 | `FTDashboadDemoVC` | 控件已接入 | [Gestures.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Gestures.tsx>) | [Demo@仪表盘.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@仪表盘/Demo@仪表盘.swift>) |  |

### 2.12、<span id="system-ui">实用UI@Sys</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🔘 按钮的替代解决方案 | `JobsButtonDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [JobsButtonDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsButton/JobsButtonDemoVC.swift>) |  |
| 🔘 按钮 | `UIButtonDemoVC` | 控件已接入 | [TextLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/labels/TextLabs.tsx>) | [Demo@按钮.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@按钮.swift>) |  |
| 🔘 依据状态为按钮设置不同背景颜色 | `UIButtonBackgroundColorDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [Demo@UIButton上背景色 ➤ state.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@UIButton上背景色 ➤ state/Demo@UIButton上背景色 ➤ state.swift>) |  |
| 🌞 BaseWebView | `BaseWebViewDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [Demo@网页加载互动.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@网页加载互动.swift>) |  |
| ✍️ UITextField | `UITextFieldDemoVC` | 控件已接入 | [Inputs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Inputs.tsx>) | [Demo@输入框.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@输入框.swift>) |  |
| ✍️ UITextView | `UITextViewDemoVC` | 控件已接入 | [Inputs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Inputs.tsx>) | [Demo@输入文本.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@输入文本.swift>) |  |
| ✍️ 手写板｜本地保存与离开确认 | `JobsHandwritingDemoVC` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [JobsHandwritingDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@手写板/JobsHandwritingDemoVC.swift>) | 可绘制、清空、保存并恢复笔迹，未保存返回时确认。当前方案不采集 Apple Pencil 压力。 |
| 🗄️ UITableView | `EmptyTableViewDemoVC` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [Demo@UITableView.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@UITableView.swift>) | 列表空态、刷新、重载与分页。 |
| 🗄️ UITableView设置圆角和边距 | `UITableViewCellCornerDemoVC` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [UITableViewCellCornerDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@UITableViewCell切圆角方案/UITableViewCellCornerDemoVC.swift>) | 圆角、边距及各行点按反馈。 |
| 🗄️ UICollectionView | `EmptyCollectionViewDemoVC` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [Demo@UICollectionView.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@UICollectionView.swift>) | 网格空态、重载与分页。 |
| 💬 JobsSwiftComment | `JobsSwiftCommentDemoVC` | 功能已接入 | [Comments.tsx](<../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/Comments.tsx>) | [JobsSwiftCommentDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsSwiftComment/JobsSwiftCommentDemoVC.swift>) |  |
| 🔍 JobsSwiftSearcher | `JobsSwiftSearcherDemoVC` | 控件已接入 | [Inputs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Inputs.tsx>) | [JobsSwiftSearcherDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsSwiftSearcher/JobsSwiftSearcherDemoVC.swift>) |  |
| 👆 3D Touch / Context Menu | `JobsContextMenuDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [JobsOCParityContextMenuDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityContextMenuDemoVC/JobsOCParityContextMenuDemoVC.swift>) |  |
| 😂 按钮完全覆盖在 Cell 上 | `JobsButtonCoverCellDemoListVC` | 子目录已接入 | [Demo.tsx](<../App/Demo.tsx>) | [JobsButtonCoverCellDemoListVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/JobsButtonCoverCellDemoListVC.swift>) |  |
| 　↳ UITableViewCell 形式 | `JobsButtonCoverCellDemoListVC.tableView` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [Demo@按钮完全盖在UITableViewCell上.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/Demo@按钮完全盖在UITableViewCell上.swift>) | 列表单元格整行可点击，按压有反馈。 |
| 　↳ UICollectionViewCell 形式 | `JobsButtonCoverCellDemoListVC.collectionView` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [Demo@按钮完全盖在UICollectionViewCell上.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/Demo@按钮完全盖在UICollectionViewCell上.swift>) | 网格单元格整块可点击，按压有反馈。 |
| 🧭 系统导航栏@富文本标题 | `JobsNavigationDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@系统导航栏.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@系统导航栏.swift>) |  |

### 2.13、<span id="utilities">实用工具集</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🪲 JobsDebugPanel 调试面板与环境切换 | `JobsDebugPanelDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsDebugPanelDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsDebugPanel/JobsDebugPanelDemoVC/JobsDebugPanelDemoVC.swift>) | Swift Debug 构建入口。 |
| 📢 本地通知 | `LocalNotificationDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [LocalNotificationDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@本地通知/LocalNotificationDemoVC.swift>) |  |
| 🧹 JobsSwiftRefresher | `JobsSwiftRefresherDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [Demo@JobsSwiftRefresher.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftRefresher/Demo@JobsSwiftRefresher.swift>) | 页面按说明、动效选择、横向和纵向演示顺序排列。 |
| ⌨️ 键盘 | `KeyboardDemoVC` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [Demo@键盘.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@键盘.swift>) | 密码、代码输入和键盘避让。 |
| 📷 相机/相册/录像与照片滤镜 | `PhotoAlbumDemoVC` | 服务已接入 | [photos.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/shared/photos.tsx>) | [Demo@相册选择.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@相册选择/Demo@相册选择.swift>) |  |
| 🔐 图片加盐后转字符串存取 | `JobsSaltedImageStoreDemoVC` | 服务已接入 | [photos.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/shared/photos.tsx>) | [JobsOCParitySaltedImageDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParitySaltedImageDemoVC/JobsOCParitySaltedImageDemoVC.swift>) |  |
| 🎲 随机数测试模块 | `JobsRandomNumberDemoVC` | 服务已接入 | [utilities.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/utilities/utilities.tsx>) | [JobsOCParityRandomNumberDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityRandomNumberDemoVC/JobsOCParityRandomNumberDemoVC.swift>) |  |
| 🌍 JobsSwiftCountryCodeCtrl | `JobsSwiftCountryCodeCtrlDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsSwiftCountryCodeCtrlDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftCountryCodeCtrl/JobsSwiftCountryCodeCtrlDemoVC.swift>) |  |
| 📅 JobsSwiftCalendar | `JobsSwiftCalendarDemoVC` | 控件已接入 | [Lists.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx>) | [JobsSwiftCalendarDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftCalendar/JobsSwiftCalendarDemoVC.swift>) |  |
| 📊 JobsSwiftExcel｜任意冻结列与四种文字策略 | `JobsSwiftExcelDemoVC` | 控件已接入 | [Excel.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/utilities/Excel.tsx>) | [JobsSwiftExcelDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftExcel/JobsSwiftExcelDemoVC.swift>) |  |
| 🔥 JobsSwiftPatch | `JobsSwiftPatchDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsSwiftPatchDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftPatch/JobsSwiftPatchDemoVC.swift>) |  |
| 🕹️ ControlEvents | `JobsControlEventsDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [Demo@控制层回调.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@控制层回调.swift>) |  |
| ➕ 数字步进输入 | `JobsSwiftNumberStepperDemoVC` | 控件已接入 | [Inputs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Inputs.tsx>) | [JobsSwiftNumberStepperDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftNumberStepper/JobsSwiftNumberStepperDemoVC.swift>) |  |
| 图形验证码 | `JobsSwiftGraphicCaptchaDemoVC` | 控件已接入 | [TextLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/labels/TextLabs.tsx>) | [JobsSwiftGraphicCaptchaDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftGraphicCaptcha/JobsSwiftGraphicCaptchaDemoVC.swift>) |  |
| 🌍 JobsTabBarCtrl | `TabBarDemoVC` | 控件已接入 | [ExtraUIKit.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ExtraUIKit.tsx>) | [Demo@自定义TabBar.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@自定义TabBar/Demo@自定义TabBar.swift>) | 选中的标签、滑动切换、凸起钱包入口及长按。 |
| 🏷️ Toast | `ToastDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [Demo@弹出提示.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@弹出提示.swift>) |  |
| ⚠️ 系统的弹出框 | `UIAlertDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [Demo@系统弹出框.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@系统弹出框.swift>) |  |
| 🐎 二维码/条形码 | `QRCodeDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@生成二维码和条形码.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@生成二维码和条形码.swift>) |  |
| 👮 中国大陆公民身份证号码校验 | `CNIDDemoVC` | 服务已接入 | [utilities.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/utilities/utilities.tsx>) | [Demo@中国大陆居民身份证验证.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@中国大陆居民身份证验证/Demo@中国大陆居民身份证验证.swift>) |  |
| 🧧 TraitChange | `TraitChangeDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [Demo@测试UITraitChange.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@测试UITraitChange.swift>) |  |
| 🚀 JobsOpen | `JobsOpenDemoVC` | 服务已接入 | [system.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/system-hardware/system.tsx>) | [Demo@打开模块.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@打开模块.swift>) |  |
| SnapKit 约束动画 | `SnapKitAnimationDemoVC` | 控件已接入 | [Previews.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/Previews.tsx>) | [SnapKitAnimationDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/SnapKitAnimationDemoVC.swift>) |  |

### 2.14、<span id="feature-pages">一些常见功能模块页面</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 消息 | `MessageListDemoVC` | 功能已接入 | [MessageListDemo.tsx](<../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/MessageListDemo.tsx>) · [进阶组件](../JobsByRNPackages/JobsRNAdvancedMessageList/README.md) | [MessageListDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/临时项目页面/经典的消息页面/MessageListDemoVC.swift>) | 一般站内信推入原列表，进阶系统消息用独立模态呈现。 |
| 📝 图文发帖编辑与草稿存取 | `JobsPostDraftDemoVC` | 功能已接入 | [Forms.tsx](<../App/Forms.tsx>) | [JobsOCParityPostDraftDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityPostDraftDemoVC/JobsOCParityPostDraftDemoVC.swift>) |  |
| 🔥 编辑个人资料 | `LGOEditProfileDemoVC` | 功能已接入 | [Forms.tsx](<../App/Forms.tsx>) | [LGOEditProfileDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/临时项目页面/编辑个人资料/VC/LGOEditProfileDemoVC.swift>) |  |
| 🏠 首页联动 | `HomeLinkageDemoListVC` | 子目录已接入 | [Demo.tsx](<../App/Demo.tsx>) | [HomeLinkageDemoListVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/HomeLinkageDemoListVC.swift>) |  |
| 　↳ 🏠 首页联动 | `HomeLinkageDemoListVC.cashback` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@首页联动.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/Demo@首页联动.swift>) |  |
| 　↳ 🧭 首页联动切换子页面@Pod | `HomeLinkageDemoListVC.linkageMenu` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsSwiftLinkageMenuViewDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@补充资料与示例/Demo@首页联动切换子页面/JobsSwiftLinkageMenuViewDemoVC.swift>) |   · 子目录中仅显示标题 |
| 🔑 JobsAppDoor｜双风格认证 | `JobsAppDoorDemoVC` | 功能已接入 | [JobsAuthDoor](<../JobsByRNPackages/JobsRNComponents/src/AuthDoor.tsx>)、[Forms.tsx](<../App/Forms.tsx>) | [Demo@注册登陆（JobsAppDoor）.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@注册登陆（JobsAppDoor）/Demo@注册登陆（JobsAppDoor）.swift>) | 认证处理由宿主回调，使用页面内存中的示例账号。 |

### 2.15、<span id="jx-segmented-view">JXSegmentedView</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 首页联动 | `CashbackRootVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [Demo@首页联动.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/Demo@首页联动.swift>) |  |

### 2.16、<span id="text">富文本/普通文本处理</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 📚 Markdown 文档浏览器 | `JobsMarkdownDocumentsDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [JobsMarkdownDocumentsDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@富文本／普通文本处理/Demo@JobsSwiftMarkdown/JobsMarkdownDocumentsDemoVC.swift>) |  |
| 🌋 富文本 | `RichTextDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [Demo@富文本.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@富文本／普通文本处理/Demo@富文本/Demo@富文本.swift>) |  |
| 🌋 普通文本和富文本的融合数据类型 | `JobsTextDemoVC` | 控件已接入 | [ContentLabs.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/shared/ContentLabs.tsx>) | [Demo@JobsText.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@JobsText.swift>) |  |
| 🗜️ 字符串压缩、解压 | `JobsStringCompressionDemoVC` | 服务已接入 | [stringTools.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/utilities/stringTools.tsx>) | [JobsOCParityStringCompressionDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityStringCompressionDemoVC/JobsOCParityStringCompressionDemoVC.swift>) |  |

### 2.17、<span id="navigation">安全推页面（高度自定义）</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 🧩 UIView支持上下左右Push和原路返回 | `JobsViewPushDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [JobsViewPushDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@JobsViewPush/JobsViewPushDemoVC.swift>) |  |
| 🗂️ 侧滑抽屉：方向、比例与跟随模式 | `JobsSideDrawerDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [JobsSideDrawerDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@JobsSideDrawer/JobsSideDrawerDemoVC.swift>) |  |
| ⛑️ 支持上下左右安全Push和原路返回 | `SafetyPushDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [Demo@支持上下左右安全Push和原路返回.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@推出页面/Demo@安全Push/Demo@支持上下左右安全Push和原路返回.swift>) |  |
| ⛑️ 安全Present | `SafetyPresentDemoVC` | 控件已接入 | [Overlays.tsx](<../JobsByRNPackages/JobsRNComponents/src/Sections/navigation/Overlays.tsx>) | [Demo@安全Present.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@推出页面/Demo@安全Present/Demo@安全Present.swift>) |  |

### 2.18、<span id="other">其他</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | Swift 源码 | 接入说明 |
| --- | --- | --- | --- | --- | --- |
| 📦 本地 SPM 综合能力 | `SwiftPackageManagerDemoVC` | 待移植 | [Demo.tsx](<../App/Demo.tsx>) | [SwiftPackageManagerDemoVC.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@其他/Demo@SwiftPackageManager/SwiftPackageManagerDemoVC.swift>) |  |
| 🛢️ 解码 | `SafeCodableDemoVC` | 服务已接入 | [utilities.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/utilities/utilities.tsx>) | [Demo@解码.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@解码.swift>) |  |
| ❄️ 雪花算法 | `SnowflakeDemoVC` | 服务已接入 | [utilities.tsx](<../JobsByRNPackages/JobsRNServices/src/Sections/utilities/utilities.tsx>) | [Demo@Snowflake.swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Snowflake.swift>) |  |

### 2.19、<span id="media-grid">基础功能与导航容器</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| Demo | 路由 ID | 状态 | RN 源码 | 接入说明 |
| --- | --- | --- | --- | --- |
| 九宫格 | `JobsMediaGridDemoVC` | 控件已接入 | [MediaGridDemo.tsx](../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx) | 独立组件支持编辑和只读模式 |
| 朋友圈 | `JobsMediaGridMomentsDemoVC` | 功能已接入 | [Moments.tsx](../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/Moments.tsx) | 使用本地动态与只读九宫格 |

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
