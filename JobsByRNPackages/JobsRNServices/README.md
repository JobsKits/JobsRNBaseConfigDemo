# JobsRNServices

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

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNServices/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/services` 导出 `ServiceDemo`、`supportsServiceDemo`、字符串压缩和图片编码接口。网络支持公共回显、可编辑地址的局域网 WebSocket 及本地样例。媒体、体感和相册所需权限在进入对应功能后处理。详见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。将服务页挂在[宿主偏好设置](../JobsRNShell/README.md)的 `PreferencesProvider` 下。

```tsx
import { ServiceDemo, supportsServiceDemo, type DemoColors } from '@jobs-rn/services';

export function Compression({ colors }: { colors: DemoColors }) {
  const route = { id: 'JobsStringCompressionDemoVC', title: '字符串压缩' };
  return supportsServiceDemo(route) ? <ServiceDemo {...route} colors={colors} /> : null;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/services`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。传感器、录音与相册取决于目标设备。JobsMobileDB 需将[本地原生模块](../../modules/jobs-mobile-db/README.md)编入宿主，单用 [**Expo Go**](https://expo.dev/go) 无法加载该模块。

**语言**　默认跟随宿主的系统语言设置，也能在应用中切换。37 个服务演示入口通过[服务词库](./src/localizations.json)、宿主通用词库和数据库专用词库展示按钮、状态、校验及辅助功能文案，覆盖 11 种语言。用户输入、协议字段、服务端原文和数据库记录保持原样。JobsMobileDB 缺少原生模块时，页面会提示改用已集成该模块的客户端，并提供重试。

**媒体权限**　进入页面时不申请权限。[相机和图片编解码](./src/Sections/shared/photos.tsx)按操作打开系统相机或相册选择器。退出页面后返回的相机授权不会再启动相机。[录音和语音](./src/Sections/system-hardware/audio.tsx)在开始录制时申请麦克风权限，拒绝后不切换录音模式。页面只在内存保存反馈词条和参数，切换语言时[重新翻译](./src/localization.ts)，不会重复请求权限。系统授权框使用操作系统为本应用选定的语言。

WebSocket 日志写入时和 WCDB 时间展示时使用宿主 `formatLocale`。切换语言保留已有日志。

**网络提示**　[网络演示](./src/Sections/networking/network.tsx)的 YTKNetwork 子页在本地拒绝 `CONNECT` 和 `TRACE`，不会调用 Fetch。切换语言时，当前的拒绝、模拟 400 错误、取消和超时提示立即更新，不会重发请求。响应正文和未归类的原生诊断保持原文。

**主题**　数据库演示使用宿主主题的操作色和对应的按钮文字色。输入框、占位文字、光标及支持键盘外观的系统输入控件跟随应用明暗设置，切换时保留输入内容。

**存储**　[数据库演示](./src/Sections/database/README.md)按类型通过 `expo-sqlite ~58.0.18` 分开使用 `jobs-${kind}.db`。JobsMobileDB 走独立原生桥 `0.1.0-dev`。驱动约束不代表系统 [**SQLite**](https://www.sqlite.org/) 引擎版本。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `ServiceDemo` 按 `id` 第一个点号前的部分分发，接收标题、颜色和可选 `coreDataIcon`。未知入口由宿主判断并回退。
- `compressString`、`decompressString`、`encodeImage`、`decodeImage` 和 `imageCodecs` 兼容原包导入。独立用法见[编解码包](../JobsRNCodecs/README.md)。网络请求由[网络包](../JobsRNNetworking/README.md)管理超时。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[演示页分发](../../App/Demo.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/codecs`](../JobsRNCodecs/.官网/index.html) `1.0.0`、[`@jobs-rn/networking`](../JobsRNNetworking/.官网/index.html) `1.0.0`、[`@jobs-rn/shell`](../JobsRNShell/.官网/index.html) `1.0.0`、`expo ~58.1.0`、`expo-audio ~58.0.12`、`expo-clipboard ~58.0.4`、`expo-file-system ~58.0.15`、`expo-image-manipulator ~58.0.16`、`expo-image-picker ~58.0.10`、`expo-sensors ~58.0.5`、`expo-sqlite ~58.0.18`、`expo-video ~58.0.14`、`jpeg-js ^0.4.4`、`react 19.3.0`、`react-native 0.88.1`、`react-native-safe-area-context ~5.11.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["目标入口与颜色"] --> B["ServiceDemo"]
    B --> C["使用宿主主题、语言和服务词库的页面"]
    C --> D["本地包和原生模块"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["选择数据库入口"] --> B["解析路由及实现类型"]
    B --> C["打开独立数据库或原生桥"]
    C --> D["按宿主主题和语言展示记录或错误提示"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **75 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 服务路由、输入类型及编码兼容导出集中在公开入口。 |
| 接入 | 20 / 20 | 演示页分发按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 15 / 25 | 编解码和超时可独立复用。设备功能需匹配原生模块、权限、系统能力和服务端。 |
| 真机证据 | 0 / 15 | 待验。以测试数据回读两个数据库，核对隔离，再检查相册拒权、断网和离页取消请求。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/services
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-catalog.test.mjs)，1 项通过，失败与跳过均为 0。覆盖路由变体、完整键保留与继承属性拒绝。原生视图及子页使用替身。

2026-12-27 在 Node.js 26.15.1 运行[多语言回归](../../Tests/runtime-services-i18n.test.mjs)，7 项通过，失败与跳过均为 0。可单独执行 `node --test Tests/runtime-services-i18n.test.mjs`。覆盖动态词条、编解码与数据库错误、原生模块缺失和重试、网络分发及默认输入。测试替身核对 11 种语言下的媒体拒绝提示、相册异常和取消、离页后的授权回调，以及网络本地拒绝、取消请求、原文保留和调用次数。系统弹窗、真实采集和网络服务另按目标设备记录。

2026-12-27 [主题切换测试](../../Tests/runtime-lab-theme.test.mjs)共 3 项通过，失败与跳过均为 0。核对 ObjectBox 输入框、占位文字、键盘外观参数和操作按钮。系统键盘仍需在设备上检查。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。以测试数据回读两个数据库，核对隔离，再检查相册拒权、断网和离页取消请求。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
