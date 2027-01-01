# JobsRNContainers

![私有源码包](https://img.shields.io/badge/npm-private-2563eb) ![版本](https://img.shields.io/badge/version-1.0.0-087f5b)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、用途与边界](#scope)
- [二、接入示例](#usage)
- [三、适用环境](#environment)
- [四、公开接口](#api)
- [五、依赖与调用](#dependencies)
- [六、架构](#architecture)
- [七、调用流程](#flow)
- [八、工程评分](#score)
- [九、验收](#validation)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：52（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.tsx) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNContainers/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/containers` 导出 `ContainerDemo` 和 `supportsContainerDemo`。微应用使用 `WebView` 与白名单消息，会话按账户隔离，沙箱按平台使用应用文档目录或浏览器本地存储。离线页显示浏览器 `Service Worker` 与缓存能力的实际结果。

[JobsRemoteKits](./src/Sections/micro-apps/README.md) 使用本机离线练习桌面，独立于可配置网址的 PWA 示例。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { ContainerDemo, supportsContainerDemo } from '@jobs-rn/containers';

export function MicroAppScreen() {
  const route = { id: 'JobsMicroApplicationDemoVC' };
  return supportsContainerDemo(route) ? <ContainerDemo {...route} /> : null;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/containers`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。需提供 `PreferencesProvider`。手机内嵌页面使用原生 `WebView`。浏览器在隔离框架内运行微应用。两种宿主均可通过受控页面向配置的引擎发送消息。宿主环境会影响网页缓存、离线支持和系统文件权限，平台适配页为教学入口。

**存储**　手机端用 `expo-file-system ~58.0.15` 按需访问文档目录下的 `JobsMicroAppLab`。网页使用同源 `localStorage`，键以 `localStorage://JobsMicroAppLab/` 开头。两端按命名空间和文件名读写，清空只影响当前模块或账号。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`ContainerDemo` 以 `id` 区分微应用、会话隔离、平台适配、沙箱、离线桌面、PWA、Unity WebGL 和 Flutter Web 八个入口。可提供 `onOpenDemo(id)` 处理平台页跳转。`supportsContainerDemo` 仅认可登记项，未知 ID 不渲染。

`UnityDemoVC`、`FlutterDemoVC` 默认打开对应引擎标签，允许切换 Web。先点击「演练 +1」，再连接支持 jobs.v1 的 Web 构建。退出页面释放内嵌内容，地址和计数不持久化。

桥接校验本地来源、消息长度、参数与动作白名单，允许读取宿主信息或保存合法草稿。越权读取通讯录、错误参数及越界文件名会被拒绝。

沙箱写入草稿时按宿主 `formatLocale` 格式化日期，读取时保持草稿原文。

[容器词库](./src/localizations.json)优先于同语言宿主词库。微应用、双账户、沙箱、离线包和 mPaaS 的操作日志在显示时翻译。切换语言后，已有记录、微应用回包和平台包信息一起更新，保留操作时的参数、草稿原文及协议数据。JobsRemoteKits 通过[语言适配器](./src/Sections/micro-apps/practice.ts)读取[练习词库](./src/Sections/micro-apps/practice.json)，标题、控件、授权提示、倒计时、画布和读屏文字跟随应用语言。切换语言或明暗外观保留练习会话，离开页面终止共享。

**主题**　微应用、双账户及离线包的本地网页从首帧使用宿主主题。切换明暗时，宿主更新已打开页面的颜色，保留输入和计数。JobsRemoteKits 在原画布上重绘网格及定位点，授权和计时继续生效。自定义外部网址的内容由站点控制。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[演示页分发](../../App/Demo.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/shell`](../JobsRNShell/.官网/index.html) `1.0.0`、`expo-file-system ~58.0.15`、`react 19.3.0`、`react-native 0.88.1`、`react-native-webview 14.0.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["ContainerDemo"] --> B["读取宿主主题和语言的容器页面"]
    B --> C["来源与消息校验"]
    C --> D["隔离的草稿目录"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["按宿主主题加载本地业务页"] --> B["提交草稿请求"]
    B --> C["核对来源和参数"]
    C --> D["返回结果或拒绝原因"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **76 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 分发函数区分六个入口，平台适配页用回调交给宿主导航。 |
| 接入 | 20 / 20 | 演示页分发按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 16 / 25 | 六个入口可单独选择，桥接、缓存和文件隔离要求宿主具备对应浏览器与文件能力。 |
| 真机证据 | 0 / 15 | 待验。交替写入两个账户并清空其中一个，检查另一账户。测试越权消息拒绝及断网重载。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/containers
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-catalog.test.mjs)，4 项通过，失败与跳过均为 0。覆盖路由、界面译文、网页存储隔离及手机端原有目录。原生视图及子页使用替身。[离线练习用例](../../Tests/runtime-containers-i18n.test.mjs)另有 2 项通过，直接运行随包的 WebAssembly 核心，覆盖 11 种语言。Chrome 通过宿主目录打开 6 个页面，逐语言检查 66 组交互。网页测试未连接外部站点。

2026-12-27 [主题切换测试](../../Tests/runtime-lab-theme.test.mjs)共 3 项通过，失败与跳过均为 0。核对练习画布的定位点、授权计时，以及微应用、账户页与离线包的输入和计数。

2026-12-27 [容器多语言回归](../../Tests/runtime-containers-i18n.test.mjs)共 4 项通过，失败与跳过均为 0。新增用例模拟在日语环境中加载离线包并切换语言，检查延迟回调和历史记录，另将微应用、双账户、沙箱及平台切换后的内容与直接用目标语言进入的结果逐一比对。原生视图使用替身。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。交替写入两个账户并清空其中一个，检查另一账户。测试越权消息拒绝及断网重载。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
