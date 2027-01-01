# JobsByRNPackages 组件目录

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、按用途选包](#packages)
- [二、安装与调用](#use)
- [三、调用边界](#architecture)
- [四、回归与官网](#checks)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：69（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本目录包含 16 个 [**React Native**](https://reactnative.dev/) 私有源码包。通过 [**npm workspaces**](https://docs.npmjs.com/cli/using-npm/workspaces) 在同一工程内解析，宿主负责导航、资源、权限和实际业务。按用途选包，点包名可读接入示例，点官网可体验离线交互。

环图的每个扇区显示该类组件数和占比，按目录总数计算，保留一位小数。点击扇区或图例可筛选，再点一次取消筛选。

[汇总官网](./.官网/index.html) · [组件维护规约](./AGENTS.md) · [宿主说明](../README.md) · [资产盘点](<../.项目相关报告/RN App 骨架资产盘点.md>)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/官网/) 供核对目录路径，线上可用性需另验。

## 一、<span id="packages">按用途选包</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

| 分类 | 包名与接入示例 | 职责 | 入口 |
| --- | --- | --- | --- |
| 应用骨架 | [`@jobs-rn/catalog`](./JobsRNCatalog/README.md) | 目录分组、路由标识与标题本地化 | [官网](./JobsRNCatalog/.官网/index.html) · [规约](./JobsRNCatalog/AGENTS.md) |
| 应用骨架 | [`@jobs-rn/shell`](./JobsRNShell/README.md) | 原生外观同步、语义色、导航、图标、主题开关、搜索高亮、语言和全局偏好 | [官网](./JobsRNShell/.官网/index.html) · [规约](./JobsRNShell/AGENTS.md) |
| 应用骨架 | [`@jobs-rn/containers`](./JobsRNContainers/README.md) | 微应用、Unity 和 Flutter Web 桥接、离线资源与隔离会话 | [官网](./JobsRNContainers/.官网/index.html) · [规约](./JobsRNContainers/AGENTS.md) |
| 系统 API 封装 | [`@jobs-rn/device-collection`](./JobsRNDeviceCollection/README.md) | 经用户确认的设备信息配对会话 | [官网](./JobsRNDeviceCollection/.官网/index.html) · [规约](./JobsRNDeviceCollection/AGENTS.md) |
| 系统 API 封装 | [`@jobs-rn/services`](./JobsRNServices/README.md) | 设备服务与数据演示分发 | [官网](./JobsRNServices/.官网/index.html) · [规约](./JobsRNServices/AGENTS.md) |
| Timer 衍生组件 | [`@jobs-rn/timers`](./JobsRNTimers/README.md) | 倒计时和累计时长 | [官网](./JobsRNTimers/.官网/index.html) · [规约](./JobsRNTimers/AGENTS.md) |
| Timer 衍生组件 | [`@jobs-rn/world-clock`](./JobsRNWorldClock/README.md) | 按当地公历时间计算偏移、搜索时区 | [官网](./JobsRNWorldClock/.官网/index.html) · [规约](./JobsRNWorldClock/AGENTS.md) |
| Timer 衍生组件 | [`@jobs-rn/floating-tools`](./JobsRNFloatingTools/README.md) | 支持四边吸附的首页浮钟、首尾跳转与旋转计时 | [官网](./JobsRNFloatingTools/.官网/index.html) · [规约](./JobsRNFloatingTools/AGENTS.md) |
| 交互控件 | [`@jobs-rn/controls`](./JobsRNControls/README.md) | 基础控件与受控输入 | [官网](./JobsRNControls/.官网/index.html) · [规约](./JobsRNControls/AGENTS.md) |
| 交互控件 | [`@jobs-rn/auth-door`](./JobsRNAuthDoor/README.md) | 登录、注册、找回密码和键盘外观 | [官网](./JobsRNAuthDoor/.官网/index.html) · [规约](./JobsRNAuthDoor/AGENTS.md) |
| 交互控件 | [`@jobs-rn/components`](./JobsRNComponents/README.md) | 通用界面演示与路由分发 | [官网](./JobsRNComponents/.官网/index.html) · [规约](./JobsRNComponents/AGENTS.md) |
| 社交与媒体 | [`@jobs-rn/advanced-message-list`](./JobsRNAdvancedMessageList/README.md) | 进阶消息列表、多选、侧滑与删除确认 | [官网](./JobsRNAdvancedMessageList/.官网/index.html) · [规约](./JobsRNAdvancedMessageList/AGENTS.md) |
| 社交与媒体 | [`@jobs-rn/media-grid`](./JobsRNMediaGrid/README.md) | 媒体九宫格编辑与预览 | [官网](./JobsRNMediaGrid/.官网/index.html) · [规约](./JobsRNMediaGrid/AGENTS.md) |
| 社交与媒体 | [`@jobs-rn/social`](./JobsRNSocial/README.md) | 动态评论、头像历史和消息入口 | [官网](./JobsRNSocial/.官网/index.html) · [规约](./JobsRNSocial/AGENTS.md) |
| 数据与网络 | [`@jobs-rn/codecs`](./JobsRNCodecs/README.md) | 字符串归档与图像字节编解码 | [官网](./JobsRNCodecs/.官网/index.html) · [规约](./JobsRNCodecs/AGENTS.md) |
| 数据与网络 | [`@jobs-rn/networking`](./JobsRNNetworking/README.md) | 请求截止时间、取消与套接字地址检测 | [官网](./JobsRNNetworking/.官网/index.html) · [规约](./JobsRNNetworking/AGENTS.md) |

## 二、<span id="use">安装与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

宿主声明 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**Expo**](https://expo.dev/) `~58.1.0` 和 React Native `0.88.1`，原生目标从 [**iOS**](https://developer.apple.com/ios/) 16.4、[**Android**](https://developer.android.com/) API 24 起。具体要求以[工程清单](../package.json)、各包清单及实际原生构建为准。

从工程根运行以下命令。首次安装按[锁文件](../package-lock.json)重建依赖，自动执行[安装检查](../Scripts/Tools/Postinstall/postinstall.mjs)。若已有匹配的依赖，可直接执行第二行。

```shell
npm ci
npm run check:packages -- @jobs-rn/timers
```

以[验证码倒计时](./JobsRNComponents/src/Sections/timers/Timers.tsx)为例，首个刻度立即更新，终点由完成回调显示。调用方保存返回的函数，并在页面离开时取消任务。

```ts
import { startCountdown, elapsedMilliseconds } from '@jobs-rn/timers';

export function begin(show: (value: number) => void) {
  return startCountdown({
    from: 7,
    to: 0,
    onTick: show,
    onFinish: () => show(0),
  });
}

export const elapsed = elapsedMilliseconds({ accumulated: 500, anchor: 1000 }, 1300);
```

复用到另一个宿主时，连同包清单、`src/`、资源目录、所依赖的本地包及其依赖一起接入，在新宿主声明工作区与匹配的 `peerDependencies`。只从 `@jobs-rn/*` 公开入口导入。新宿主需自行提供各包注明的环境、权限及本地资源。私有包不发往公共仓库。

## 三、<span id="architecture">调用边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

[目录包](./JobsRNCatalog/README.md)根据语言显示路由名称，路由 ID 和存储键保持不变。[宿主环境](./JobsRNShell/README.md)提供语言、翻译函数和日期数字格式化所用的 `formatLocale`，认证和验证码页通过可选的 `t` 接入。[通用控件](./JobsRNComponents/README.md)接收语言代码，社交、服务和容器包从宿主获得语言。JobsRemoteKits 内嵌练习的按钮、倒计时和授权状态也跟随语言选择。用户填写的内容独立于翻译词库。

[九宫格](./JobsRNMediaGrid/README.md#api)在相机被拒绝或选择器异常时按宿主语言提示，重复点按只打开一次，取消保留原列表，退出编辑后忽略迟到的结果。[服务页](./JobsRNServices/README.md#environment)已有的相机和录音提示随语言切换更新，离页后返回的授权不会启动相机，麦克风被拒绝时不改变录音模式。两包的权限测试使用替身，系统弹窗和采集结果按设备单独记录。

[宿主环境](./JobsRNShell/README.md#api)按偏好同步原生外观。切回跟随系统时解除应用覆盖。[首页](../App/Home.tsx)把当前色表传给[浮控](./JobsRNFloatingTools/README.md#api)，[认证输入框](./JobsRNAuthDoor/README.md#api)和[动态评论框](./JobsRNSocial/README.md#api)沿用 `keyboardAppearance`。接入[进阶消息](./JobsRNAdvancedMessageList/README.md#api)时，内置删除由列表确认，自定义危险操作由宿主确认。

以登录页和倒计时为例，页面可以直接引用细分包。原有聚合入口继续提供控件、认证及编解码的兼容导出。

```mermaid
flowchart LR
    A["表单页面"] --> B["认证面板"]
    A --> C["基础控件"]
    B --> C
    D["演示路由"] --> E["界面演示集"]
    E --> C
    E --> F["计时与倒计时"]
    D --> G["服务演示集"]
    G --> H["网络请求"]
    G --> I["文本与图像编解码"]
```

本目录以清单中的私有工作区计数。JobsMobileDB 是宿主单独自动链接的[原生模块](../modules/jobs-mobile-db/README.md)，由服务演示调用。

## 四、<span id="checks">回归与官网</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

命令在工程根运行。静态检查、原生构建、模拟器交互和真机能力分别验收。

| 命令 | 用途 |
| --- | --- |
| `npm run check:packages` | 核对锁文件、依赖和资源边界、真实调用路径，并在临时宿主中编译各包和 README 首个接入例。可在 `--` 后指定完整包名。 |
| `npm run test:packages` | 执行已登记的运行用例，核对输出中的失败和跳过项。 |
| `npm run typecheck` | 检查宿主、工作区和共享入口的类型。在单个包内执行同名命令只检查该包的编译范围。 |
| `npm run build:sites` | 从各包清单与说明重建汇总页和组件官网，将覆盖对应的生成页面。 |
| `npm run check:sites` | 只读比对官网和源文档。若发现差异，先确认 README 和清单，再重建。 |
| `npm run check` | 串行执行安装检查、组件编译、运行用例、宿主类型检查、路由、平台及官网核对。 |
| `npm run bundle:ios`、`npm run bundle:android` | 导出两端应用资源。原生工程编译与实际运行步骤见[宿主说明](../README.md)。 |

离线浏览时保留整个 `JobsByRNPackages/` 相对层级，直接打开[汇总页](./.官网/index.html)。单个子站会引用汇总目录下的本地脚本和样式。页面演示只回放样例状态，无法代替原生权限、真实服务或设备验证。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
