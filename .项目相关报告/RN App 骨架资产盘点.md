# RN App 骨架资产盘点

## 🔥 <span id="前言">前言</span>

> 当前总行数：62（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

初次核对为 2026-11-27 至 2026-11-30。2026-12-17 补核各端配置与共享目录。基准为 [Swift UIKit App 骨架功能盘点](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/项目相关报告.md/App骨架功能盘点.md>)、[原生 iOS Demo 需求复核](<../../.项目相关报告/原生 iOS Demo 需求复核.md>)及当前 UIKit 路由源码。详细 Demo 清单见 [RN 路由对照表](./RN%20路由对照表.md)。

## 一、App 骨架

| 资产 | 入口与行为 | 默认值、持久化与生命周期 | RN 代码 | 差异和验证 |
| --- | --- | --- | --- | --- |
| 右键平台配置 | 选中根目录，在「一键配置 RN 项目」中按需添加 macOS、WindowsOS 或 HarmonyOS。Android、iOS 与 Web 仍用根工程 | 空选只准备公共依赖。按选中平台读取独立锁文件，步骤结束后恢复根工程环境。鸿蒙确认后可同步最高兼容稳定版 | [根清单](../package.json)、[子工程](../Platforms/README.md)、[Web 资源](../metro.config.js) | 实测 macOS 还原 80 个 Pod、鸿蒙 OHPM 与 Hvigor 配置、Expo Web 静态导出。Windows 在 Mac 上通过解决方案预检，MSBuild 待实机验证 |
| 桌面与鸿蒙目录 | 按原目录显示 31 个可移植示例，可搜索。宽度达到 760 时左右分栏，窄窗口可进入详情与返回 | 初始跟随系统，支持白天和黑夜。查询、主题和选中项只保留到组件卸载。各端分别注册同一个组件名 | [共享目录](../Platforms/shared/App.tsx)、[路由映射](../JobsByRNPackages/JobsRNComponents/src/portableScreens.ts)、[Metro](../Platforms/shared/metro.js) | 三端 Metro 依赖图和类型检查已通过。未接入其余手机专用功能，未实测三端原生运行交互 |
| 安装与启动 | 终端 `npm ci` 或右键「配置开发环境」按锁文件安装，再运行 `scripts.postinstall`。iOS、Android 分别由 Expo 生成原生工程并启动 RN 注册入口 | App 管理八个私有 workspace，npm 锁文件固定依赖。项目级 `allow-remote=root` 在 npm 12 允许直接声明的 SheetJS CDN 压缩包。应用入口从相对路径解析 | [.npmrc](../.npmrc)、[package.json](../package.json)、[postinstall.mjs](../Scripts/Tools/Postinstall/postinstall.mjs)、[index.ts](../index.ts) | macOS 已安装右键脚本在 npm 12.2.3 下切换备用缓存后完成安装，核验七个本地包并进入平台选择。双端原生工程已生成 |
| App 开屏 | 启动时覆盖已准备好的首页。五秒自动结束，可手动跳过。设置提供本地图片、GIF、远程图片、本地视频与远程视频 | 默认启用、本地图片。选项下次启动生效，离场取消计时 | [App.tsx](../App/App.tsx)、[Settings.tsx](../App/Settings.tsx) | RN 开屏点击跳转系统浏览器。摇一摇跳转和 Swift 预下载缓存待补。GIF 在 Android 的显示待验 |
| 首页目录 | 19 组，首组展开。组头点按时同步播放内容折叠、箭头旋转与布局过渡，展开后按 Swift 的方式定位组头；菜单保留批量展开／收缩。长按组头排序，功能行可置顶。 | 展开集合为内存状态，排序与置顶写入 AsyncStorage。减弱动态效果时直接更新。「其他」保持末尾。 | [Home.tsx](../App/Home.tsx)、[CatalogSection.tsx](../App/CatalogSection.tsx)、[CatalogIcon.tsx](../App/CatalogIcon.tsx) | iOS 目录按 Swift 登记使用 SF Symbols、自有图标字体及图片，Android 沿用 Ionicons 等备用图标。 |
| JobsRemoteKits | 首页微应用组末项，打开本地授权练习。申请、拒绝、允许、点击定位、收回与停止 | 初始未共享，授权 30 秒。仅本页内存，隐藏文档或离开即终止。宿主不申请录屏及系统控制 | [目录](../JobsByRNPackages/JobsRNCatalog/src/catalog.ts)、[分派](../JobsByRNPackages/JobsRNContainers/src/index.tsx)、[页面及资源](../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/README.md) | 2026-12-20 独立工作副本完成 4 项目录测试、类型检查、Android 与 iOS Metro 打包。离线内容已在 Chrome 沙箱验证，原生 WebView 及设备未验 |
| 搜索 | 右上菜单进入，按名称、组名、Swift 控制器名和关键词搜索。逐处高亮，零结果时显示空态。结果行沿用首页与子目录的标题和可见副标题 | 初始空查询显示历史，最多 20 条，回车从原生输入事件读取完整关键词。右侧垃圾桶删除当条并保留读屏名称，清空需点弹窗左侧「清空」，右侧「取消」保留历史。退出搜索保留首页位置 | [Search.tsx](../App/Search.tsx) | 独立原生栈路由，支持子入口，显示扁平结果。双端 Metro 打包与 iOS Release 模拟器工作区构建通过。iPhone 17e／iOS 27.2 实测回车记录完整关键词、图标单删、清空确认左右位置、取消保留以及确认清空 |
| 侧栏和最近使用 | 首页左上、左缘右滑打开。居中 App 图标与安装日期，依次为用户信息、崩溃日志、最近使用、设置、关于。设置与右上菜单共用 `Settings`，关于显示提示。 | 默认半宽且内容随动，设置可切到固定方式。最近使用去重保留 30 项，安装日期来自已有偏好存储。 | [HomeMenus.tsx](../App/HomeMenus.tsx)、[Home.tsx](../App/Home.tsx)、[CrashLogs.tsx](../App/CrashLogs.tsx) | 崩溃日志页面提供测试样本、详情与复制，RN 原生崩溃归档仍待接入。 |
| 用户与设备信息 | 抽屉首项进入，显示用户信息与本机公开设备信息两组，可各自展开／收起。联网采集、刷新结果、打开采集网页、清除采集对应独立操作。 | 无会话值使用占位，设备基础值可离线读取。采集由用户操作触发，当页维护采集会话，离页清理。 | [Device.tsx](../App/Device.tsx)、[DeviceCollection.ts](../App/DeviceCollection.ts) | iOS 描述文件及实际 UDID 依赖实体设备。登录凭据使用占位。 |
| 导航与主题 | 首页功能菜单含搜索 Demo、全部展开／全部收缩、设置。独立设置页与 Demo 共用紧凑导航栏，设置右上留空，主题行点按即循环。 | 跟随系统→白天→黑夜→跟随系统，选择持久化。返回首页按设置处理收缩和回顶刷新。 | [HomeMenus.tsx](../App/HomeMenus.tsx)、[DetailHeader.tsx](../App/DetailHeader.tsx)、[Demo.tsx](../App/Demo.tsx)、[preferences.tsx](../JobsByRNPackages/JobsRNShell/src/preferences.tsx) | 首页功能菜单按 Swift 采用独立圆角阴影卡片，主题入口位于设置。 |
| 语言与文字 | 设置页折叠卡片选择语言和 Demo 单元格文字策略。支持简繁中文、藏文、英语、日语、法语、西班牙语、德语、俄语、韩语、Tagalog、跟随系统。 | 跟随系统按设备语言顺序解析，保留简繁变体。修改立即保存并应用，展开状态随页面销毁。 | [Settings.tsx](../App/Settings.tsx)、[ui.tsx](../JobsByRNPackages/JobsRNShell/src/ui.tsx) | 设置卡片和开关按 Swift 布局呈现。 |
| iPhone Duo 首页 | 浮钟默认位于导航栏实际底边下 8 pt。左右按钮、抽屉和开屏跳过按钮避开对应侧安全区。 | 随窗口和安全区变化重排。手动拖钟仍可使用全窗，吸边保存左右方向，尺寸变化时终止未完成的拖动。位置仅在页面内生效，沿用 `showClock`。 | [开屏](../App/App.tsx) · [首页](../App/Home.tsx) · [浮动控件](../App/FloatingTools.tsx) | 横竖屏随宿主窗口变化，不依赖机型尺寸。 |
| iPhone 弹层 | 表单、搜索、图源选择、媒体预览、消息、数据库和系统控件等 15 处 Modal 均允许横竖屏，避免打开后被切回竖屏。 | 弹出期间配合宿主允许的方向，无新开关或存储。 | [表单](../App/Forms.tsx) · [搜索](../App/Search.tsx) · [公共弹层](../JobsByRNPackages/JobsRNShell/src/PhotoSourceSheet.tsx) · [媒体](../JobsByRNPackages/JobsRNMediaGrid/src/) · [组件](../JobsByRNPackages/JobsRNComponents/src/Sections/) · [消息](../JobsByRNPackages/JobsRNSocial/src/) · [数据库](../JobsByRNPackages/JobsRNServices/src/Sections/database/DatabaseUsersDemo.tsx) | 已核验 `supportedOrientations` 声明，逐弹层真机操作待验。 |
| 时间与悬浮操作 | 点按「当前时间」进入标题居中的世界时钟。原地长按 450 毫秒后松手直接关闭，在「设置 → 悬浮时间」重开。长按拖动后左右吸边，拖回原位或中断均不会关闭。右下计时短按启停。左下短按播放声音并切换列表首尾，长按 0.8 秒点燃 1.2 秒导火索环并放大，松手／取消收回。 | 悬浮钟默认开启，沿用 `showClock` 持久化。悬浮钟和右下计时只在首页前台更新。浮控位置与导火索动画为页面内状态，世界时钟的 12／24 小时制独立持久化。 | [FloatingTools.tsx](../App/FloatingTools.tsx)、[LocalTools.tsx](../App/LocalTools.tsx)、[导航](../App/App.tsx) | iOS 动画使用原生驱动，长按完成后抑制短按。 |
| App 入口与偏好 | 设置切换 Demo 列表与三 Tab，调整开屏、时间按钮、回顶刷新、销毁提示与侧栏模式。开屏内容、应用语言及单元格文字策略在页内展开。 | 初装默认 Demo 列表、开屏和悬浮钟开启、回顶部刷新和返场收缩开启、销毁提示开启。已有显式值保留。统一保存在 `jobs.rn.preferences.v1`。 | [Settings.tsx](../App/Settings.tsx)、[preferences.tsx](../JobsByRNPackages/JobsRNShell/src/preferences.tsx) | iOS 返回首页收缩使用系统开关。三 Tab 模式复用消息 Demo，Swift 多 Window 和桥接能力逐项见路由表。 |
| 发帖及资料 | 从「业务页面」进入发帖和编辑个人资料。相册、草稿和年月日确认可操作 | 草稿、资料和头像在本设备保存 | [Forms.tsx](../App/Forms.tsx) | 权限和重启回读待实际逐项验收 |
| 双风格认证 | 从「业务页面」进入「JobsAppDoor」。支持登录、注册、找回密码、聚焦时清除字段、密码显隐、模式反馈和用户名建议高亮 | 默认风格 1、登录、取消记住。切换模式清空密码，提交期间锁定输入。示例登录记录和凭据随 Demo 页面销毁而释放。复用时由宿主处理提交和保存策略 | [AuthDoor.tsx](../JobsByRNPackages/JobsRNComponents/src/AuthDoor.tsx)、[Forms.tsx](../App/Forms.tsx) | 已核对源代码、双端 bundle 及路由 |
| 消息 | 用原入口「消息」选择「一般站内信消息」或「进阶系统消息页面」。一般站内信推入原列表，保留紧凑顶部、刷新、详情和编辑。进阶通过原生模态打开，可切换列表和双列网格 | 普通列表默认 20 条，进阶 24 条，都是本地样例。进阶编辑使用图标，默认长按置顶或删除、左滑删除。确认左侧红底白字删除，右侧取消；模态关闭后重置。侧滑、复选框、两种 Cell 渲染均可配置 | [消息入口](../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/MessageListDemo.tsx) · [进阶组件](../JobsByRNPackages/JobsRNAdvancedMessageList/README.md) | 本地包挂载、类型检查、目录用例、双端 Metro，以及 iOS Release 原生工作区构建通过。iPhone 17e 模拟器验收普通入口前进返回、进阶模态关闭、置顶／取消置顶、左滑删除入口、批量删除确认和网格切换 |
| 九宫格与朋友圈 | 「基础功能与导航容器」有两个入口。九宫格默认编辑，可从相机或相册添加至 9 格，长按振动后拖动换位或删除，尾部显示添加格。朋友圈只读九宫格支持点按、长按预览、横滑画廊、缩放和默认静音的视频。横排操作外点或滑动关闭，评论进入键盘输入。 | 媒体选择与朋友圈互动留在当前页面，离页随状态销毁，视频离开当前页时释放。 | [九宫格 Demo](../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx) · [朋友圈](../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/Moments.tsx) · [模块](../JobsByRNPackages/JobsRNMediaGrid/README.md) | 系统选择器权限、物理震动及 Android 设备手势待验。 |
| 下拉头像为轮播图 | 从「JobsSwiftTimer 家族」进入，头像在导航栏下方。点圆形头像打开底部来源弹层，相册和照相同组，红底白字「取消」独立。下拉展开、横滑、上推选择，长按删除。照片来源弹层也用于 Alert Demo | 默认折叠，视频静音，右上角切换音量，首帧等待和缓冲时居中显示转圈。纯图片默认五秒翻页，数据源含视频时手动翻页。后台、离页和收起停止视频及翻页。相册接收照片和视频，照片更新当前头像，视频添加到轮播首位并自动展开播放。加载视频播放首帧前显示封面，播放失败时保留封面。媒体和选择留在演示会话 | [AvatarHistory.tsx](../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/AvatarHistory.tsx) · [PhotoSourceSheet.tsx](../JobsByRNPackages/JobsRNShell/src/PhotoSourceSheet.tsx) | 类型检查、双端 Metro 打包和 iOS Release 模拟器工作区构建通过。iPhone 17e／iOS 27.2 实测从首页搜索进入、分组弹层和取消、下拉、视频翻页和静音切换。最新 iPhone 17e 用例已实际从系统相册选中本地视频，核对首位展开、解码画面及声音开关。实体设备上的相机、声效和触感待实测 |
| JobsSwiftRefresher | 从「实用工具集」进入唯一入口。先说明，再展开独立的动效选择，然后是横向和纵向区域。横向左右按钮移动卡片，下拉重载纵向列表，底部按钮加载更多 | 选择默认收起，初始为今日头条。横向、纵向共用所选样式，数据及选区随页面销毁。两个刷新计时器独立，离页取消 | [Lists.tsx](../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx) | 目录、类型、双端 Metro 和 iOS Release 构建通过。iPhone 17e 的 XCUITest 核对唯一入口、页面顺序、展开选择及收起、横向右侧刷新完成和原生下拉次数变化，录像确认两处同步播放抖音双球。GIF／Lottie 选项使用 RN 动效近似实现 |

## 二、平台替代与待移植

2026-12-12 主题配色约定。偏好与系统外观经 PreferencesContext 提供 colors。基础颜色及首页、目录图标和设置用色在 JobsRNShell 的 theme-colors.ts 成对维护。 应用沿用原有主题选择与持久化。 TypeScript 类型检查与 3 项目录测试通过。Expo 离线导出同时生成 iOS 和 Android 的 Hermes 产物，设备端视觉待验。

- Core Data、FMDB、Realm、WCDB、ObjectBox 首页入口各自直达独立 SQLite 数据库。RN 用 SQLite 实现读写和恢复，未链接各条目所命名的 Swift／Objective-C 数据库引擎。数据库五页按 Swift 源码分别核对页面结构与操作，ObjectBox 和 WCDB 迁移各自原库，保留已有数据及 ID。[服务注册](../JobsByRNPackages/JobsRNServices/src/index.ts)
- [JobsMobileDB](../JobsByRNPackages/JobsRNServices/src/Sections/database/JobsMobileDBDemo.tsx) 使用原生模块 `JobsMobileDBDemo`，版本 `0.1.0-dev`，[**SQLite**](https://www.sqlite.org/) 3.53.0。默认账号 A，A、B 与压测库分开保存。[**iOS**](https://developer.apple.com/ios/) 使用应用支持目录，[**Android**](https://developer.android.com/) 使用 `noBackupFilesDir`。异步执行，离页后忽略迟到结果。入口按需加载，缺少原生模块时显示错误。重置需确认，仅清空当前账号的样例消息。 2026-12-15 本地静态检查、目录测试 3 项、[**Android**](https://developer.android.com/) [**Metro**](https://metrobundler.dev/) 导出、双端预生成与模块发现通过。[苹果模拟器](./JobsMobileDB/RN-iOS.tsv)及[安卓模拟器](./JobsMobileDB/RN-Android.tsv)均从首页打开，冷启动恢复、重复确认、回滚、分页、切号与重置通过。真机待验。
- RN 网络使用原生 Fetch 和 WebSocket。公共回显、模拟数据、串行、并发、上传、下载均有操作入口。CONNECT 隧道及 TRACE 的底层请求能力仍待适配。WebSocket 由首页搜索进入，默认地址 `ws://192.168.1.15:8765`，断开后可改，默认消息为 `Hello WebSocket`。地址、正文、连接和日志留在页面，离开时释放连接。iOS 使用本地网络权限，Android 使用 Debug 明文连接。类型检查、三个目录测试、双端 Metro 构建和巡检脚本静态检查通过。巡检服务用本地客户端验证真实收发和无收包失败路径，Maestro 设备实跑待验。[网络页面](../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx) · [巡检](../Tests/Inspection/README.md)
- 手势解锁和倒计时由 RN 状态与本地存储承载。冻结表格、富文本、滚轮、刷新、Tab／侧栏及手势为对应 RN 交互。Swift 原生绘制、动画参数、局部动效与样本数据仍有差异。[组件注册](../JobsByRNPackages/JobsRNComponents/src/index.ts)
- 已登记的 172 个路由中，121 个接入可操作页面，6 个接入子目录，2 个为部分实现，43 个待移植。原生集成仍有缺口，包括 ARKit、Rust OCR、Bluetooth、Widget、多窗口、Flutter／Unity 和其余专用页面。目录保留对应入口及 Swift 控制器名。详见 [逐路由对照](./RN%20路由对照表.md#route-mapping)。

「首页联动」子目录的第一条保留页签说明，第二条只显示标题。两条目的地仍登记为待移植。目录校验和 TypeScript 类型检查通过。 [逐路由对照](<./RN 路由对照表.md>)

## 三、验证记录

| 范围 | 结果 |
| --- | --- |
| 2026-12-22 iPhone Duo | 隔离工作副本通过类型检查、4 项目录测试、iOS Metro 生产导出及 arm64 模拟器 Release 构建。核对产物四方向声明及打包内容中 15 处弹层声明。组件级模拟验证短按、长按关闭、向右吸边和变宽时中断拖动。新编译的 Release 宿主在 iOS 27.3 Duo 模拟器上完成展开、闭合、半折、转向和恢复展开，5 张首页截图均确认浮钟位于导航下，左右下角按钮避开安全区。实体机及各弹层实操待验。 |
| 2026-12-17 六端配置 | 在靶场隔离副本中通过已安装的右键工具执行 Android、iOS、macOS、鸿蒙、Web，退出码 0。Gradle 解析成功。iOS 复用既有 Pods 并还原本地数据库模块，共 118 个 Pod，macOS 80 个。OHPM 与 JS 对齐 RNOH 0.86.1，Hvigor 任务清单、自动链接与代码生成通过。Windows 方案预检通过，Mac 返回 65，Windows 上的 VS、SDK 与 NuGet 还原待验。 |
| 2026-12-17 依赖与路由 | Android、iOS 和 Web 的 Expo 生产资源导出通过。类型检查、3 项目录测试、6 项独立平台测试和 3 项鸿蒙依赖测试通过。根工程和鸿蒙 npm 审计各 0 条。macOS 16 条、Windows 15 条中危告警均涉及 `glob`，保留现有 RN 工具链所依赖的回调接口。未构建原生应用，未启动应用。 |
| 2026-12-13 首页浮钟 | TypeScript、3 项目录测试、iOS 与 Android 的 Expo 生产导出通过。模拟组件响应事件验证点按、长按松手、拖回、手势中断、提前移动和多指干扰，共 6 项通过。两端原生手势、设置重开、重启保持和标题位置待设备复测。 |
| Swift UIKit 界面对齐（2026-11-30） | RN Release 与 Swift Debug 均通过 Xcode 27.2 构建并安装到 iPhone 18 Pro／iOS 27.2。RN 模拟器实测两处设置入口、抽屉及用户信息分组／采集同意确认，录像核对导火索推进与 Section 连续位移。ObjectBox 完成新增、选择、修改、重启回读及删除。WCDB 实测文件路径及查询，Core Data／FMDB／Realm 实测操作布局与查询或重载。143 个一级入口静态核对 Swift 图标映射。TypeScript、三项目录测试及 Android Metro 导出通过，Android 实屏、iOS 实体设备描述文件采集及其他 Demo 逐页验收待完成。 |
| 干净安装和安装钩子 | 独立副本以 `npm ci --offline` 完成安装，自动运行钩子，验证 6 个本地私有包及启动入口。隔离测试确认缺少图标时钩子失败并给出路径 |
| npm 12 右键依赖回归（2026-11-29） | Node.js 26.13.1、npm 12.2.3。调用已安装的 macOS 右键脚本 `rn configure`，复现默认缓存的 `EACCES` 后由脚本自动切到用户备用缓存，成功安装 504 个依赖。校验七个私有 workspace、Expo CLI 58.1.22、SheetJS 0.20.3 工作簿读写、TypeScript 和三项目录测试。进入 iOS／Android 选择后主动取消，原生配置未在本轮重跑。 |
| Windows 脚本依赖回归（2026-11-29） | macOS 上以 PowerShell 运行 Windows 右键脚本的 npm 调用和缓存回退，使用 npm 12.2.3 及隔离夹具。项目 `.npmrc` 生效时安装退出码为 0，锁文件逐字节一致。移除夹具配置复现 `EALLOWREMOTE`。Windows 资源管理器实机待验。 |
| TypeScript | `npm run typecheck` 通过 |
| 2026-12-04 九宫格与朋友圈 | 8 个私有包安装钩子、TypeScript、3 项目录测试、双端 Metro、Android 原生 Debug APK 和 iOS Release 模拟器构建通过。iPhone 17 Pro／iOS 27.2 安装并启动成功。两个 Demo 的原生手势、相机相册和物理震动待设备验证。 |
| 目录验证 | `npm run check:catalog` 核实 19 组、147 个一级入口和 25 个二级入口的 ID、数据库次序，以及工作区内 Swift 对应文件路径 |
| Metro | iOS 与 Android 已分别导出 Hermes bundle 和所需本地资产 |
| 原生工程 | iOS 和 Android 的 Expo prebuild 通过，两端生成配置含录音权限 |
| iOS 原生启动 | Xcode 27.2 构建 Release 模拟器 App，安装并启动于 iPhone 13／iOS 27.2。已观察到全屏开屏、自动进入首页，以及随系统切换为黑夜。截图保存在本机 `build/QA/ios-launch.png`、`build/QA/ios-home-light.png`、`build/QA/ios-home-dark.png`。逐个 Demo 的点按与真机权限待验 |
| Android 原生启动 | 默认 Kotlin 2.2.10 和 SDK 37 构建 arm64 Debug APK，核验并补齐本机构建缓存后安装到 API 37 模拟器。已实点首页侧栏、功能菜单与搜索，打开倒计时 Demo 并确认期间重复点按不会重置、结束后恢复可用。设置中实测跟随系统→白天→黑夜→跟随系统。截图和运行记录保存在本机 `build/QA/Android-runtime/` |
| 真机及专用外设 | 相机、录音、Bluetooth、AR 等实体能力及各语言／主题逐屏验收待补 |
| 头像与双风格认证 | TypeScript、六个 workspace 安装钩子、三项目录测试及双端 Hermes 导出通过。两端打包的 GIF、MP4 和短声音频均与源文件逐字节一致，示例视频为 3 秒 H.264／AAC。现有 iOS 模拟器原生壳重嵌 bundle，启动到达首页。Android API 37 实测下拉、混合媒体超过五秒未自动换页、手动横滑播放视频、声音按钮状态切换、长按确认删除视频后恢复纯图自动翻页及上推收起。认证实测两个输入框各自的焦点内清除、密码显隐、注册／找回切换和确认字段。iOS Demo 手势、实机声效和触感待验 |


## 四、<span id="ci-build-regression">CI 编译回归</span>

2026-11-28，从只含候选源码的独立目录执行回归。Node.js 26.13.1、npm 11.20.0。2026-12-01，本仓的独立 [React Native Demo build](../.github/workflows/rn-demo-build.yml) 已通过 actionlint。GitHub 托管运行待验证。

| 范围 | 实际结果 |
| --- | --- |
| Workflow 本地校验 | actionlint 1.7.12 通过。全部 `run:` 步骤经 Bash 语法检查 |
| 安装与共享检查 | 干净候选 `npm ci` 执行 `postinstall`，校验六个 workspace。TypeScript、目录约束及 Android Hermes bundle 导出通过。Swift 子仓路径复核在有 Swift 源码时执行 |
| iOS Simulator Release | 空项目原生产物开始，重新 Expo prebuild、CocoaPods 安装后使用 Xcode 27.2 构建 arm64 无签名模拟器包。校验了 App ID、架构、iOS Simulator 平台、内嵌 JS bundle 及 ZIP 完整性。本机日志与产物在 `build/CIRegression/ios/` |
| Android Debug | 重装依赖并生成原生工程，使用 JDK 21、SDK 37、NDK 27.1 和 Kotlin 2.2.10 在 macOS 从头交叉编译 arm64 APK。构建依赖复用了本机已校验 Maven 缓存。校验 APK 完整性、应用包名及 arm64 RN 原生库。本机日志与产物在 `build/CIRegression/android/` |

iOS 首轮安装因本机共享 npm 缓存的目录权限中止。用候选目录专用缓存重跑后安装及编译通过。GitHub 托管 runner 的冷下载、构建和制品仍待验证。

Finder 入口回归（2026-11-28）。共用 npm 缓存报权限错误后，JobsFrontendTools 以用户备用缓存完成 `npm ci`，安装钩子验证六个私有包。Expo CLI 58.1.22、TypeScript 与目录测试通过。iOS 配置安装 116 个 Pods，Expo 生成 Debug 模拟器 App，经 iOS 27.2 模拟器核对进程启动。Android 生成 Debug APK，并由 Expo 安装到 API 37 模拟器后打开应用入口。本轮启动验收范围为原生入口。


当前源码按首页 Section 整理。19 个原有分组的路由 ID、排序、初始值、偏好键和页面打开／退出方式沿用现有实现。具体 Demo 与跨组共享源码见[分组源码导航](<../App/Sections/README.md>)。

隔离目录的 3 项目录测试均通过，包含到实际 Swift 同级仓的示例路径校验。已核对移动后的本地导入和 React Native 包的源码语法。Metro 打包及移动端运行待验。
