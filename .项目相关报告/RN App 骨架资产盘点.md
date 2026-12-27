# RN App 骨架资产盘点

## 🔥 <span id="前言">前言</span>

> 当前总行数：103（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

**iOS 数据库桥**　[Swift 模块](../modules/jobs-mobile-db/ios/JobsMobileDBModule.swift)与 JobsMobileDB 的 Expo 源码同步导入和闭包排版，调用入口、参数、存储目录与连接生命周期未变。按包清单核对源码一致，Swift 解析通过。未重建 RN 宿主。

初次核对为 2026-11-27 至 2026-11-30。2026-12-17 补核各端配置与共享目录。基准为 [Swift UIKit App 骨架功能盘点](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/.项目相关报告/App骨架功能盘点.md>)、[原生 iOS Demo 需求复核](<../../.项目相关报告/原生 iOS Demo 需求复核.md>)及当前 UIKit 路由源码。详细 Demo 清单见 [RN 路由对照表](./RN%20路由对照表.md)。

## 一、App 骨架

| 资产 | 入口与行为 | 默认值、持久化与生命周期 | RN 代码 | 差异和验证 |
| --- | --- | --- | --- | --- |
| 右键平台配置 | 选中根目录，在「一键配置 RN 项目」中按需添加 macOS、WindowsOS 或 HarmonyOS。Android、iOS 与 Web 仍用根工程 | 空选只准备公共依赖。按选中平台读取独立锁文件，步骤结束后恢复根工程环境。鸿蒙确认后可同步最高兼容稳定版 | [根清单](../package.json)、[子工程](../Platforms/README.md)、[Web 资源](../metro.config.js) | 实测 macOS 还原 80 个 Pod、鸿蒙 OHPM 与 Hvigor 配置、Expo Web 静态导出。Windows 在 Mac 上通过解决方案预检，MSBuild 待实机验证 |
| 桌面与鸿蒙目录 | 31 个可移植示例按系统或手选语言显示，支持原名、译名与 ID 搜索。宽度达到 760 时左右分栏，窄窗口可进入详情与返回 | 初始跟随系统，支持白天和黑夜。回前台重读系统语言。查询、语言、主题和选中项只保留到根组件卸载。各端分别注册同一个组件名 | [共享目录](../Platforms/shared/App.tsx)、[路由映射](../JobsByRNPackages/JobsRNComponents/src/portableScreens.ts)、[Metro](../Platforms/shared/metro.js) | 三端 Metro 依赖图和类型检查通过。[共享宿主测试](../Tests/runtime-ui.test.mjs)核对 31 个入口、11 种语言、选择与搜索。未接入其余手机专用功能，未实测三端原生运行交互 |
| 安装与启动 | 终端 `npm ci` 或右键「配置开发环境」按锁文件安装，再运行 `scripts.postinstall`。校验通过后离线同步[官网依赖图谱](../Scripts/README.md#dependency-graph)，缺锁或校验失败保留旧数据。根工程及三个独立宿主的 npm 安装钩子已在隔离副本通过 `npm ci` 和图谱核验。iOS、Android 分别由 Expo 生成原生工程并启动 RN 注册入口 | App 管理 16 个私有 workspace，npm 锁文件固定依赖。项目级 `allow-remote=root` 在 npm 12 允许直接声明的 SheetJS CDN 压缩包。应用入口从相对路径解析 | [.npmrc](../.npmrc)、[package.json](../package.json)、[postinstall.mjs](../Scripts/Tools/Postinstall/postinstall.mjs)、[index.ts](../index.ts) | 此前 macOS 右键脚本在 npm 12.2.3 下切换备用缓存后完成安装，核验七个本地包并进入平台选择。双端原生工程已生成 |
| 组件边界与资源 | 入口从 index.ts 到 App，按包名接入 16 个组件。图片、开屏动画与视频由宿主传给社交及服务演示 | 仅在本仓解析，沿用原有公开导出。资源随页面加载，保留组件自带的回退资源。无新增存储键 | [组件目录](../JobsByRNPackages/README.md)、[资源入口](../App/Demo.tsx)、[独立编译](../Scripts/Tools/Packages/check.mjs) | 覆盖本地依赖、锁版本、越界导入、入口可达性及示例编译。未逐项实操媒体权限 |
| 计时与基础控件 | 计时器组的验证码、导火索和累计时长复用计时包。表单与演示共用输入框、步进和按钮 | 验证码从 7 秒到 0 秒，运行中禁用操作，完成后恢复。状态仅保留在当前页面，离页时取消 | [计时](../JobsByRNPackages/JobsRNTimers/src/index.ts)、[控件](../JobsByRNPackages/JobsRNControls/src/index.tsx)、[调用页](../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx) | Android API 36 模拟器实测二次点按未重置剩余时间，结束提示与重新获取按钮恢复。导火索的具体动画仍待设备实操 验证码、[认证面板](../JobsByRNPackages/JobsRNAuthDoor/src/index.tsx)使用宿主译文，手动填写的前后缀保留原文。 选择器、输入提示、勾选与禁用状态使用宿主色表。新增对比度用例核对两套常用前景和底色。 |
| 网络与编解码 | 请求演示共用超时与取消信号，套接字先校验地址。字符串工具和照片演示使用编解码包 | 真实请求默认限时 12 秒，串并行任务和读响应体共用时限，离页取消。编码结果由页面持有，包不持久化 | [请求](../JobsByRNPackages/JobsRNNetworking/src/index.ts)、[网络页](../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx)、[编解码](../JobsByRNPackages/JobsRNCodecs/src/index.ts) | 模拟请求取消、超时、并行失败和本地编解码测试通过。未访问外部业务端点 空字节可往返。Base32、Base64、MIME 支持省略填充并拒绝非法填充，PNG 检查正整数尺寸。 |
| 微应用草稿 | 首页首组进入沙箱，切换模块、写入、读取、测试越界、清空 | 默认 module-a，无草稿。手机按需访问文档目录 JobsMicroAppLab，网页用同源 localStorage，均按命名空间和文件名持久化。清空仅删除当前模块草稿 | [存储](../JobsByRNPackages/JobsRNContainers/src/storage.ts)、[沙箱](../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/Sandbox.tsx)、[状态词库](../JobsByRNPackages/JobsRNContainers/src/localizations.json) | 复现并修复网页启动时提前访问原生目录导致的白屏。Chrome 及手机模拟器已核对 A、B 隔离和越界拒绝。网页沙箱通过本地按钮及回车保存，未开放表单提交权限。 |
| 组件官网 | 汇总页查包、按用途筛选、查存储或进入各包官网。子站展示接入、评分、可操作示例和图表 | 默认跟随系统，允许时浏览器本地保存 `jobs-component-theme` 和 `jobs-component-language`，演示数据仅在页面内。静态站与客户端分开导出 | [目录](../JobsByRNPackages/官网/index.html)、[工具](../Scripts/Tools/PackageSites/README.md) | 已核对离线桌面和窄屏交互。网页场景使用模拟数据，未发布 |
| App 开屏 | 启动时覆盖已准备好的首页。五秒自动结束，可手动跳过。设置提供本地图片、GIF、远程图片、本地视频与远程视频 | 默认启用、本地图片。选项下次启动生效，离场取消计时 | [App.tsx](../App/App.tsx)、[Settings.tsx](../App/Settings.tsx) | RN 开屏点击跳转系统浏览器。摇一摇跳转和 Swift 预下载缓存待补。GIF 在 Android 的显示待验 |
| 首页目录 | 19 组，首组展开。紧凑导航栏最小高度 44 点，目录顶部固定内边距 16 点。组头点按时同步播放内容折叠、箭头旋转与布局过渡，展开后按 Swift 的方式定位组头；菜单保留批量展开／收缩。长按组头排序，功能行可置顶。 | 展开集合为内存状态，排序与置顶写入 AsyncStorage。减弱动态效果时直接更新。「其他」保持末尾。 | [Home.tsx](../App/Home.tsx)、[CatalogSection.tsx](../App/CatalogSection.tsx)、[CatalogIcon.tsx](../App/CatalogIcon.tsx) | iOS 目录按 Swift 登记使用 SF Symbols、自有图标字体及图片，Android 沿用 Ionicons 等备用图标。 |
| JobsRemoteKits | 首页微应用组末项，打开本地授权练习。申请、拒绝、允许、点击定位、收回与停止 | 初始未共享，授权 30 秒。仅本页内存，隐藏文档或离开即终止。宿主不申请录屏及系统控制 | [目录](../JobsByRNPackages/JobsRNCatalog/src/catalog.ts)、[分派](../JobsByRNPackages/JobsRNContainers/src/index.tsx)、[页面及资源](../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/README.md) | [语言适配](../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/practice.ts)同步文案、读屏、画布与倒计时，保留上游文件与当前练习状态。11 种语言在浏览器通过，Android 和 iOS 模拟器已从首页打开练习 两端各核对 11 语练习首屏。内嵌页按当前主题重绘画布、网格、指针和按钮。浏览器切换期间保留授权与指针位置。 |
| 搜索 | 右上菜单进入，按名称、组名、Swift 控制器名和关键词搜索。逐处高亮，零结果时显示空态。结果行沿用首页与子目录的标题和可见副标题 | 初始空查询显示历史，最多 20 条，回车从原生输入事件读取完整关键词。右侧垃圾桶删除当条并保留读屏名称，清空需点弹窗左侧「清空」，右侧「取消」保留历史。退出搜索保留首页位置 | [Search.tsx](../App/Search.tsx) | 独立原生栈路由，支持子入口，显示扁平结果。双端 Metro 打包与 iOS Release 模拟器工作区构建通过。iPhone 17e／iOS 27.2 实测回车记录完整关键词、图标单删、清空确认左右位置、取消保留以及确认清空 支持原文、译文及子目录副标题。最近使用按当前语言重新取名，历史保留输入原文。 |
| 侧栏和最近使用 | 首页左上、左缘右滑打开。居中 App 图标与安装日期，依次为用户信息、崩溃日志、最近使用、设置、关于。设置与右上菜单共用 `Settings`，关于显示提示。 | 默认半宽且内容随动，设置可切到固定方式。五项标题单行，优先缩放、尾部省略，保留完整读屏名称。最近使用去重保留 30 项，安装日期来自已有偏好存储。 | [HomeMenus.tsx](../App/HomeMenus.tsx)、[Home.tsx](../App/Home.tsx)、[CrashLogs.tsx](../App/CrashLogs.tsx) | 崩溃日志页面提供测试样本、详情与复制，RN 原生崩溃归档仍待接入。 |
| 用户与设备信息 | 抽屉首项进入，显示用户信息与本机公开设备信息两组，可各自展开／收起。联网采集、刷新结果、打开采集网页、清除采集对应独立操作。 | 无会话值使用占位，设备基础值可离线读取。采集由用户操作触发，当页维护采集会话，离页清理。 | [Device.tsx](../App/Device.tsx)、[采集会话](../JobsByRNPackages/JobsRNDeviceCollection/src/useDeviceCollection.ts) | iOS 描述文件及实际 UDID 依赖实体设备。登录凭据使用占位。 失焦、后台及卸载时中断请求，拒绝迟到的确认回调。Android 已核对取消流程，回调时序使用模拟传输测试。 |
| 导航与主题 | 设置行按跟随系统、白天、黑夜循环，Demo 及设备页右上角可直接选择。导航栈、状态栏、抽屉、浮控、表单、可控原生界面及本地内嵌页同步。 | 初始跟随系统。主题与语言写入 jobs.rn.preferences.v1，冷启动读回，切回跟随时解除原生覆盖。键盘的最终样式仍受系统和输入法控制。 | [状态栏](../App/App.tsx)、[设置](../App/Settings.tsx)、[详情导航](../App/DetailHeader.tsx)、[选择项](../App/QuickPreferences.tsx)、[偏好](../JobsByRNPackages/JobsRNShell/src/preferences.tsx)、[色表](../JobsByRNPackages/JobsRNShell/src/theme-colors.ts) | 切换时保留业务输入。图片、品牌素材、演示卡片与媒体预览保持内容配色。外部网站由站点控制。详见下方原生复测。 |
| 语言与文字 | 设置页折叠卡片选择语言和 Demo 单元格文字策略。支持简繁中文、藏文、英语、日语、法语、西班牙语、德语、俄语、韩语、Tagalog、跟随系统。 | 跟随系统按设备语言顺序解析，保留简繁变体。修改立即保存并应用，展开状态随页面销毁。 | [Settings.tsx](../App/Settings.tsx)、[ui.tsx](../JobsByRNPackages/JobsRNShell/src/ui.tsx) | 设置卡片和开关按 Swift 布局呈现。 [偏好解析](../JobsByRNPackages/JobsRNShell/src/preferences.tsx)支持地区、文字及 fil 标签，系统语言均不支持时回退英文。[目录词库](../JobsByRNPackages/JobsRNCatalog/src/catalog-localizations.json)覆盖各级标题、分段与副标题，菜单、分组计数、Tab、离页提示、媒体操作和时钟使用[宿主词库](../JobsByRNPackages/JobsRNShell/src/translations.json)。无需迁移已有偏好。 |
| iPhone Duo 首页 | 浮钟默认位于导航栏实际底边下 8 pt。左右按钮、抽屉和开屏跳过按钮避开对应侧安全区。 | 随窗口和安全区变化重排。手动拖钟仍可使用全窗，吸边保留四边方向，尺寸变化时终止未完成的拖动。位置仅在页面内生效，沿用 `showClock`。 | [开屏](../App/App.tsx) · [首页](../App/Home.tsx) · [浮动控件](../JobsByRNPackages/JobsRNFloatingTools/src/FloatingTools.tsx) | 横竖屏随宿主窗口变化，不依赖机型尺寸。 |
| iPhone 弹层 | 表单、搜索、图源选择、媒体预览、消息、数据库和系统控件等 15 处 Modal 均允许横竖屏，避免打开后被切回竖屏。 | 弹出期间配合宿主允许的方向，无新开关或存储。 | [表单](../App/Forms.tsx) · [搜索](../App/Search.tsx) · [公共弹层](../JobsByRNPackages/JobsRNShell/src/PhotoSourceSheet.tsx) · [媒体](../JobsByRNPackages/JobsRNMediaGrid/src/) · [组件](../JobsByRNPackages/JobsRNComponents/src/Sections/) · [消息](../JobsByRNPackages/JobsRNSocial/src/) · [数据库](../JobsByRNPackages/JobsRNServices/src/Sections/database/DatabaseUsersDemo.tsx) | 已核验 `supportedOrientations` 声明，逐弹层真机操作待验。 |
| 时间与悬浮操作 | 点按「当前时间」进入标题居中的世界时钟。原地长按 450 毫秒后松手直接关闭，在「设置 → 悬浮时间」重开。长按拖动后就近吸附四边，拖回原位或中断均不会关闭。右下计时短按启停。左下短按播放声音并切换列表首尾，长按 0.8 秒点燃 1.2 秒导火索环并放大，松手／取消收回。 | 悬浮钟默认开启，沿用 `showClock` 持久化。悬浮钟和右下计时只在首页前台更新。浮控位置与导火索动画为页面内状态，世界时钟的 12／24 小时制独立持久化。 | [FloatingTools.tsx](../JobsByRNPackages/JobsRNFloatingTools/src/FloatingTools.tsx)、[时区计算](../JobsByRNPackages/JobsRNWorldClock/src/index.ts)、[LocalTools.tsx](../App/LocalTools.tsx)、[导航](../App/App.tsx) | iOS 动画使用原生驱动，长按完成后抑制短按。 [首页](../App/Home.tsx)将浮钟叠在首组左上角，初始距安全区左侧 15 点、导航栏底部 8 点。显隐和拖动均不挤动首组。开屏、菜单、抽屉、排序及离开示例页期间隐藏浮控并暂停更新。转向时按[浮钟布局](../JobsByRNPackages/JobsRNFloatingTools/src/clockGesture.ts)避开角落按钮。底部浮钮仍可能覆盖滚动中的行边缘。 悬浮时钟、跳转和倒计时接收宿主色表，独立接入可省略配色。 |
| App 入口与偏好 | 设置切换 Demo 列表与三 Tab，调整开屏、时间按钮、回顶刷新、销毁提示与侧栏模式。开屏内容、应用语言及单元格文字策略在页内展开。 | 初装默认 Demo 列表、开屏和悬浮钟开启、回顶部刷新和返场收缩开启、销毁提示开启。已有显式值保留。统一保存在 `jobs.rn.preferences.v1`。 | [Settings.tsx](../App/Settings.tsx)、[preferences.tsx](../JobsByRNPackages/JobsRNShell/src/preferences.tsx) | iOS 返回首页收缩使用系统开关。三 Tab 模式复用消息 Demo，「我的」内容独立滚动，底栏固定在底部，浮控按实测栏高避让。Swift 多 Window 和桥接能力逐项见路由表。 |
| 发帖及资料 | 从「业务页面」进入发帖和编辑个人资料。相册、草稿和年月日确认可操作 | 草稿、资料和头像在本设备保存 | [Forms.tsx](../App/Forms.tsx) | 权限和重启回读待实际逐项验收 |
| 双风格认证 | 从「业务页面」进入「JobsAppDoor」。支持登录、注册、找回密码、聚焦时清除字段、密码显隐、模式反馈和用户名建议高亮 | 默认风格 1、登录、取消记住。切换模式清空密码，提交期间锁定输入。示例登录记录和凭据随 Demo 页面销毁而释放。复用时由宿主处理提交和保存策略 | [认证组件](../JobsByRNPackages/JobsRNAuthDoor/src/index.tsx)、[Forms.tsx](../App/Forms.tsx) | 已核对源代码、双端 bundle 及路由。Android API 36 模拟器验证搜索进入、切换注册和第二种样式。未提交凭据 |
| 评论与回复 | 从 JobsSwiftComment 选择网易、头条、自定义模式，可看回复、展开、刷新或加载 | 首次显示模式列表，楼层、加载序号和展开状态留在本页。样例正文、城市和相对时间渲染时翻译，昵称按原名显示 | [评论](../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/Comments.tsx) · [社交词库](../JobsByRNPackages/JobsRNSocial/src/localizations.json) | 11 种语言入口检查通过。英文实点三种模式、展开、加载与二级回复页 |
| 控件、服务与降级提示 | 控件按宿主传入的语言显示，服务页覆盖设备、数据库、网络和编解码状态。BaseWebView 与 JobsMobileDB 在 Web 显示平台限制 | 控件独立使用默认简中，宿主默认跟随系统。语言切换只改变显示，原始选项、路由、数据库、用户输入及外部内容不翻译。沿用原有存储与离页清理 | [控件](../JobsByRNPackages/JobsRNComponents/src/componentText.ts) · [服务](../JobsByRNPackages/JobsRNServices/src/ui.tsx) · [页面分发](../App/Demo.tsx) | 控件 70 页、服务 37 个入口的原生模块替身检查与 Web 巡检分别记录。服务含 CONNECT 和 TRACE 两个受限入口 |
| 格式化语言 | [时钟](../JobsByRNPackages/JobsRNComponents/src/Sections/timers/Timers.tsx)、[日历与农历](../JobsByRNPackages/JobsRNComponents/src/Sections/system-ui/Lists.tsx)、数字、本地表格、世界时钟、WCDB 及日志时间沿用宿主语言 | 语言键保留 tl。格式化时优先 fil-PH，缺少该区域数据时使用 en-US。已写入的文本不改写，计时器保留原时间点。没有新增偏好或存储 | [语言映射](../JobsByRNPackages/JobsRNShell/src/locale.ts) · [世界时钟](../App/LocalTools.tsx) · [共享宿主](../Platforms/shared/metro.js) | 中文环境模拟器和真机均复现三页中文日期，修复后逐项复测通过。其余平台核查共享依赖图 |
| 媒体权限和拒绝提示 | 九宫格点添加后选择相机，图片页点拍摄，录音或语音页点录制才会申请权限。拒绝或选择失败按宿主语言提示，取消不改变原列表 | 仅保留页面内状态，离开页面后忽略迟到的授权，退出编辑不再拉起相机。麦克风被拒绝时不进入录音模式。iOS 系统选择器不需要整库授权 | [九宫格](../JobsByRNPackages/JobsRNMediaGrid/src/index.tsx) · [图片](../JobsByRNPackages/JobsRNServices/src/Sections/shared/photos.tsx) · [音频](../JobsByRNPackages/JobsRNServices/src/Sections/system-hardware/audio.tsx) | 见本页真机与模拟器分列记录。系统说明按 iOS 为 App 选择的语言显示 |
| 系统语言与权限说明 | 系统可选语言与 App 语言表一致。相册、摄像头、麦克风、运动和本地网络的使用说明随 iOS 系统为本 App 选定的语言显示 | 系统弹窗由系统调度，缺省说明使用英文。应用内切换只写原有偏好，未新增权限、存储键或后台任务 | [配置](../app.json) · [资源](../Assets/Locales/) · [语言解析](../JobsByRNPackages/JobsRNShell/src/locale.ts) | 原生预生成检查通过，iOS 模拟器安装包的 11 套共 55 条权限说明与源码一致，未逐项触发真机授权 |
| 消息 | 用原入口「消息」选择「一般站内信消息」或「进阶系统消息页面」。一般站内信推入原列表，保留紧凑顶部、刷新、详情和编辑。进阶通过原生模态打开，可切换列表和双列网格 | 普通列表默认 20 条，进阶 24 条，都是本地样例。进阶编辑使用图标，默认长按置顶或删除、左滑删除。确认左侧红底白字删除，右侧取消；模态关闭后重置。侧滑、复选框、两种 Cell 渲染均可配置 | [消息入口](../JobsByRNPackages/JobsRNSocial/src/Sections/feature-pages/MessageListDemo.tsx) · [进阶组件](../JobsByRNPackages/JobsRNAdvancedMessageList/README.md) | 本地包挂载、类型检查、目录用例、双端 Metro，以及 iOS Release 原生工作区构建通过。iPhone 17e 模拟器验收普通入口前进返回、进阶模态关闭、置顶／取消置顶、左滑删除入口、批量删除确认和网格切换 删除操作使用危险底色和对应的高对比文字，消息编辑和头像资料输入同步键盘外观。 |
| 九宫格与朋友圈 | 「基础功能与导航容器」有两个入口。九宫格默认编辑，可从相机或相册添加至 9 格，长按振动后拖动换位或删除，尾部显示添加格。朋友圈只读九宫格支持点按、长按预览、横滑画廊、缩放和默认静音的视频。横排操作外点或滑动关闭，评论进入键盘输入。 | 媒体选择与朋友圈互动留在当前页面，离页随状态销毁，视频离开当前页时释放。 | [九宫格 Demo](../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx) · [朋友圈](../JobsByRNPackages/JobsRNSocial/src/Sections/basic-navigation/Moments.tsx) · [模块](../JobsByRNPackages/JobsRNMediaGrid/README.md) | 系统选择器权限、物理震动及 Android 设备手势待验。 [社交词库](../JobsByRNPackages/JobsRNSocial/src/localizations.json)按应用语言显示内置动态、示例评论和控件。人名和用户评论保留原文。 删除条、拖动底色及选择来源的遮罩改用宿主色表。媒体叠标和黑底预览保持固定。组件测试验证拖动和弹层内切换。 |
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
| 2026-12-27 首页交互 | iOS 27.3 模拟器，在已有 Release 宿主内重新打入当前生产 JS。iPhone 13 同机对照 Swift UIKit，RN 首组顶部从 176 点恢复到 107 点，浮钟原点为 (15, 99)。点按、长按隐藏和设置重开、四边吸附、横竖屏、计时暂停、首尾跳转、排序、开屏、菜单、抽屉滑动、深色与三标签切换通过。修复横屏时钟与计时按钮重叠及「我的」底栏上移后重跑。iPhone 13 中文默认与辅助字号、iPhone SE 第三代英文默认与中文辅助字号实屏检查侧栏五项单行。[组件测试](../Tests/runtime-ui.test.mjs)覆盖 11 种语言的单行设置、读屏名和回调。本轮限首页及相关交互，未复测真机或全部 Demo。 |
| 2026-12-27 首页跨端复核 | Android API 36 独立模拟器，复用 Debug 原生包并通过 Metro 加载当前源码。英文默认及 1.5 倍字号侧栏五行均未换行，实测点按进世界时钟、右吸边、长按关闭、设置重开、三标签切换与返回。根检查通过 83 项运行与工作区测试、4 项目录、6 项平台测试。iOS、Android 和 Web 生产导出通过，组件目录及 16 个子站通过桌面和触控降级检查。本次复用两端原生宿主，未重编原生工程。 |
| 2026-12-27 iPhone 13 真机 | iOS 27.4，系统深色，独立 Release 巡检构建。按首页和子目录的实际回调进入 172 页，覆盖 147 个一级、25 个二级入口。首轮 2,236 个页内状态、172 次返回、27 个宿主状态。首轮 169 页通过，修复他加禄语日期后 18 页复测全部通过，另验世界时钟。逐页见[路由对照](<./RN 路由对照表.md>)。未切换手机全局设置。 |
| 2026-12-27 占位和受限功能 | 43 个待移植页逐项核对标题、说明及副标题、展开及点遮罩关闭菜单、切换三种主题并返回。未接入的 OCR、蓝牙、AR 等没有可操作的业务控件。[CONNECT 与 TRACE](../JobsByRNPackages/JobsRNServices/src/Sections/networking/network.tsx) 均执行发送入口，在请求前本地拒绝，保持当前错误切换 11 种语言后提示已同步。本地模拟 400 和保留外部响应原文另由测试覆盖。 |
| 2026-12-27 JobsRemoteKits 真机 | 内嵌 WKWebView 的本机练习执行 15 轮、130 项断言。覆盖开始共享、只读拦截、申请与拒绝、授权、按键与坐标映射、语言主题切换后保留指针、撤销与再授权、真实等待约 30 秒到期、阻断输入、停止、重进复位。由测试副本分发网页事件，未连接外部设备或申请屏幕录制。 |
| 2026-12-27 真机权限 | 最终签名包 11 种语言各 5 条系统说明与资源逐条一致。相机已允许、相册未决定、麦克风已允许、运动已允许。已确认运动传感器可用，九宫格来源菜单取消后无错误提示。图片页打开系统选择器后按钮进入忙碌状态，取消后恢复可选，整库访问仍为未决定。未拍摄、读取照片内容、录音或启动连续运动采样。真机拒绝分支、局域网访问和未列出的交互未验。结束时恢复默认偏好，清除机内巡检记录和计划，覆盖安装普通入口包并核对运行进程。 |
| 2026-12-27 模拟器权限 | 独立 iPhone 13 模拟器，iOS 27.3。定向设置模拟器拒绝相机和麦克风。相机照片、九宫格、录音、语音逐页核对 11 种语言的拒绝提示，另验媒体来源菜单取消。XCTest 在系统选择器上点关闭、重新打开、再次关闭，确认选图按钮仍可点。模拟器无运动传感器，只核对设备不可用提示的 11 种语言。修复后另跑全部 172 个入口及 27 个宿主状态，全部通过。 |
| 2026-12-27 工程回归 | 根检查 78 项运行与工作区测试、4 项目录及 6 项平台测试通过，未跳过。iOS、Android、Web 发布入口导出通过。Chrome 定向 18 页 × 11 种语言 198/198，16 个组件子站及目录均通过桌面与触控检查。真机与模拟器用临时入口跳过开屏和转场，本机脱敏记录保存在 `build/iphone-audit/evidence/`。 |
| 2026-12-27 全局主题与原生语言复测 | [逐路由对照](<./RN 路由对照表.md>)覆盖 147 个一级入口和 25 个二级入口。两种系统外观均已验完的入口数为 Android 172/172、iOS 172/172。每批核对路由、原生文字、页面尺寸、明暗色表、原生 Appearance、恢复跟随与返回首页。系统浅色批切换 11 种语言，系统深色批复测英语和简中。43 个待移植入口、2 个不完整入口和 6 个子目录按现有内容验收。 |
| 2026-12-27 验收方法 | 复用匹配的 Android Debug APK 和 iOS 模拟器 Release 宿主，装载本次 JS。仅[巡检入口](../Tests/Inspection/README.md#native-theme)关闭开屏与转场、绑定按钮回调。Android 用 adb，iOS 用 XCTest 或 simctl 留图。任务产物在本机 build/native-audit/，证据索引可从 JSON 重新生成。原生文字不含 WebView 内部，JobsRemoteKits 单独核对 11 语截图。人工触摸、真机、权限、外部网页和所有交互分支均未全量验证。 |
| 2026-12-27 复测修复 | 复现 iOS 深底黑色状态栏、德语返回键挤压标题、PWA 日语残留和微应用繁中回包残留。修复原生导航状态栏、按返回键宽度留白、按当前语言重绘应用日志与回包。Chrome 核对 172 个入口的背景、偏好与内嵌主题，首组 6 页另验 66 组语言交互。 |
| 2026-12-27 核对数量 | 19 组、172 个入口，两种系统外观、两个移动平台共 688 份逐页记录，合计 5848 个页内状态和 688 次返回首页，留存 1398 张 Demo 原图。另在每种系统外观下逐一切换设置、首页、抽屉、设备、世界时钟、最近使用、崩溃列表和详情、搜索，合计 108 份图文。两端手选浅色后重启仍为浅色，恢复跟随后重新采用系统深色。英文首页逐组核对 19 个标题，第三组为 Basics and navigation。 |
| 2026-12-27 边界与复查 | 按截图筛查空白、明显反色及状态栏辨识度，复查媒体图片、色卡和大面积按钮。Android 输入法在搜索页随系统明暗，浅色 App 也可能出现深色键盘。BaseWebView 的网址栏和工具栏使用 App 配色，example.com 的外部正文可保留网站语言和系统配色。两者均未改写。补图时 Android 端口映射曾丢失，恢复映射后从图片加载示例续跑并复验所有记录。 |
| 2026-12-27 官网主题与语言 | [工程首页](../官网/index.html)与[组件站](../JobsByRNPackages/官网/index.html)顶栏并排提供白天、黑夜、跟随系统及十种语言，两项默认跟随系统。[工程偏好](../官网/preferences.js)与[组件偏好](../JobsByRNPackages/官网/Language.js)分开保存，组件站使用 `jobs-component-theme` 和 `jobs-component-language`，存储不可用时仅当前页生效。[**Chrome**](https://www.google.com/chrome/) 离线验证工程首页 320、390、768、1080、1360 px 的主题与语言切换、刷新及存储异常。组件目录和子站共 17 页逐页验证三态主题、十语导航、刷新和 320 px 布局，通过静态导出、桌面三维交互与触控降级测试。目录卡片和组件首屏简介另补英文与繁体中文，并离线复测英文首屏和演示操作。其他语种的部分简介及各语言下的技术正文、评分依据和部分演示状态仍保留中文，未做逐句母语审校、真机和线上验收。 |
| 2026-12-27 工程与浏览器 | 根检查含组件 71 项、目录 4 项、平台 6 项，未跳过。16 个私有包逐包类型检查，Android、iOS、Web 导出及 17 个离线组件站的桌面与触控回退检查通过。最终 Web 导出逐语言 1,892 次、英语切换主题 172 页及 10 个宿主场景通过。手机页面以模拟器为准，未重新编译原生依赖、未验真机与托管发布。 |
| 2026-12-27 JobsRemoteKits 点按 | iPhone 17 模拟器 iOS 27.3 与 Android API 36 模拟器各自实点内嵌的本地离线练习。开始共享、申请控制、允许 30 秒、点画布后，通过原生菜单切换深色，指针坐标保持且倒计时继续，再收回控制、复点和停止。未请求系统录屏或控制权限。 |
| 2026-12-26 逐页多语言回归 | 从首页点击全部 172 个路由，逐语言检查可见正文、输入提示、无障碍标签和内嵌页。首轮英文有 102 页检出汉字，修复后仅 3 个动态示例保留人名、1 个验证码保留随机字形。一次巡检有 7 项超时，单独补测后全量复跑 1,892 / 1,892 通过，另核对菲律宾语修订后 172 / 172。见[逐路由对照](<./RN 路由对照表.md>)及[复跑命令](../Tests/Inspection/README.md#locales)。浏览器禁止外部网络，未做母语审校 |
| 2026-12-26 交互复核 | 首组 6 页 × 11 种语言的浏览器交互通过。JobsRemoteKits 另测拒绝、授权、坐标、收回、30 秒到期、换语言、暗色、窄屏和无 WebAssembly 降级。实点普通消息详情、进阶网格与删除确认、三种评论模式。另有 10 个宿主场景通过，含搜索、语言持久化与 12/24 小时制 |
| 2026-12-26 原生复核 | Android API 36 独立模拟器安装 arm64 Debug，英文和简中首页、练习入口及英文分享状态通过。简中内页核对无障碍树，截图只记录了加载阶段。构建副本使用临时 Maven 缓存和 Gradle 初始化脚本复用宿主 AGP 9.2.1，跳过独立仓 Spotless，未改工程构建配置。iPhone 17 Pro 模拟器 iOS 27.3 Release 归档与安装文件一致，6 项 XCUITest 通过，含英文目录、切换与重启、英文和菲律宾语离线练习、沙箱和世界时钟。再以简中和菲律宾语分别启动练习，核对开始共享后的申请控制按钮。长标题沿用单行跑马灯。未在真机逐页实测 |
| 2026-12-26 自动化复核 | 16 个包隔离检查与类型检查通过。57 项工作区和组件测试、4 项目录及 6 项平台检查通过，无跳过。另用原生模块替身检查控件 70 × 11、服务 37 × 11 个首屏。iOS、Android 与 Web 资源导出通过，17 个组件相关站点在桌面与触控降级两种模式下通过离线验证 |
| 2026-12-26 独立回归 | 从工作树另建副本，根工程和三个可选平台分别按锁文件离线安装。首轮 41 项通过后，新增边界测试复现了 6 个失败用例，分别涉及采集生命周期和编解码。另在 Chrome 复现启动白屏，在 Android 英文首页复现第三组回退中文。原有测试没有拦住这些问题 |
| 2026-12-26 修复后复测 | 独立副本运行 `npm run check`，44 项组件与工作区、4 项路由、6 项平台检查全通过，共 54 项，无跳过。16 包分别通过源码、接入示例与类型检查。另验 17 项独立边界用例。17 个静态站点通过离线桌面、窄屏和模拟托管路径检查，32 张图可渲染，未发布 |
| 2026-12-26 双端及网页 | Android API 36 模拟器安装 arm64-v8a Debug 并连接重置缓存后的 Metro，确认第三组两项、网格编辑开关、动态展开及评论界面。iPhone 17 Pro 模拟器 iOS 27.3 的 Release 安装程序和 JS 与归档一致，4 项 XCUITest 通过。三端生产资源导出成功，Chrome 10 个场景通过，26 处英文界面未检出汉字。语言选项、人名及用户输入按原文展示 |
| 2026-12-26 多语言 | [目录及界面测试](../Tests/runtime-catalog.test.mjs)覆盖简中原文、10 种译文、19 组和 172 个入口、宿主固定文案及微应用状态。英文第三组包含 Media grid 和 Moments。移动端核对首页，Chrome 核对简体、繁体和英文切换、刷新、搜索及沙箱。此轮限目录与部分页面，后续逐页结果见本节首行 |
| 2026-12-26 运行边界 | [设备](../Tests/runtime-device-collection.test.mjs)、[编解码](../Tests/runtime-core.test.mjs)、[网页与原生存储](../Tests/runtime-catalog.test.mjs)均补充回归。未发出真实采集请求。iOS 自动化首次快速输入曾漏两个字符，随后同一方式连续 6 次正常，根因待核。Chrome 动画回退到 JavaScript。真机、线上发布及 macOS、Windows、鸿蒙原生编译未验 |
| 2026-12-26 RN 工作区 | macOS 27.3.1 arm64，Node.js 26.15.1、npm 12.2.3。独立副本离线 npm ci 与 16 个工作区安装校验通过。npm run check 逐包隔离编译源码及 README 示例，宿主类型通过。28 项行为、3 项工作区反例、4 项目录及 6 项平台测试通过，零跳过。目录核对同级 Swift UIKit 源码，三端已安装各自依赖后核对模块图，未做桌面或鸿蒙原生编译 |
| 2026-12-26 仅检出 RN | 另在仅含 RN 仓源码、按 Git 过滤器转换文档的副本执行离线 npm ci 和 npm run check，逐包与宿主编译通过。37 项通过、4 项按环境跳过，分别为同级 Swift 路径和 macOS、Windows、鸿蒙的依赖图。核对 17 个站点与源文档一致，静态导出共 26 个文件。该结果与本机齐备依赖的 41 项分开记录 |
| 2026-12-26 生产导出与 iOS | iOS、Android、Web 的 Metro 导出通过。独立副本 Expo 生成工程后，Xcode 27.3 初次因依赖资源包目标 13.4 被拒。使用[部署配置](../Scripts/Tools/DeploymentTarget.xcconfig)与宿主 16.4 对齐，arm64 模拟器 Release 编译通过，确认包标识、架构及内嵌 JS。在 iPhone 17 Pro／iOS 27.3 打开首页，核对浅色及深色外观。未单测数据库桥 |
| 2026-12-26 Android | JDK 21、SDK 37 构建 arm64-v8a Debug，APK 完整性和原生库通过。API 36 隔离模拟器安装并连接本机 8081 端口 Metro，打开首页。浮钟可进入世界时钟，切换 12 小时制并搜索 London，重进保留制式并清空查询。另实测验证码倒计时和认证切换。未验证真机、真实配对与凭据提交 |
| 2026-12-26 官网与持续集成 | 离线 Chrome 检查目录与 16 个子站，覆盖桌面 WebGL、320 像素触控模拟与无 WebGL 回退，检查筛选、跳转、主题、键盘、缩放和示例。32 张包内 Mermaid 图已渲染。两份工作流完成本地 actionlint 检查，未触发 GitHub 托管构建或发布 |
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

隔离目录的 3 项目录测试均通过，包含到实际 Swift 同级仓的示例路径校验。已核对移动后的本地导入和 React Native 包的源码语法。当次未验 Metro 打包及移动端运行。后续结果见第三节。
