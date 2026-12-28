# JobsRNComponents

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

> 当前总行数：54（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNComponents/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/components` 导出共用控件、`ComponentDemo` 和 `supportsComponentDemo`。交互覆盖计时、搜索、控件状态、滚轮、手势、刷新、浮层、表格、列表与富文本。冻结表格使用固定行列布局。XLSX 页面读取系统文件，只读预览工作表数据。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { ComponentDemo, supportsComponentDemo, type DemoColors } from '@jobs-rn/components';

export function Stepper({ colors, locale }: { colors: DemoColors; locale?: string }) {
  const route = { id: 'JobsSwiftNumberStepperDemoVC', title: '步进器' };
  return supportsComponentDemo(route) ? <ComponentDemo {...route} colors={colors} locale={locale} /> : null;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/components`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。按页面提供导航与外壳环境。文件预览依赖系统选取器和工作簿解析器，网页演示要求宿主支持嵌入式浏览器。

**存储**　[**AsyncStorage**](https://react-native-async-storage.github.io/async-storage/) `2.2.0` 保存演示手势 `jobs.rn.gesture-unlock`、分账号搜索 `jobs.rn.searcher.` 和手写笔迹 `jobs.rn.handwriting.savedStrokes.v1`。演示手势不能作为账号凭据。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`ComponentDemo` 先按 `id` 选页，再尝试 `source` 的源文件名。没有对应页面时返回 `null`。控件和双风格认证继续兼容旧入口。可从 `@jobs-rn/components` 导入 `JobsAuthDoor`、`JobsAuthError`、`JobsAuthSubmit` 和 `JobsAuthSuggestion`，独立使用见[认证包](../JobsRNAuthDoor/README.md)。

传入主题 `colors`、翻译函数 `t`、`variant` 和 `submit`。组件处理登录、注册和找回模式切换、密码显隐、聚焦含值时的清除入口、用户名和新密码校验。注册和找回均校验两次输入，新密码最低长度默认 4，可由 `minimumPasswordLength` 调整。

宿主的 `submit` 接收模式、用户名、密码和记住密码的选择。成功时返回 `undefined`，失败时返回包含字段和提示文案的 `JobsAuthError`。可传入 `suggestions` 提供已成功登录的账号、`onRememberChange` 响应凭据保存选择和 `onModeFeedback` 播放切换反馈。Demo 的账号、登录记录和密码只在当前页面的内存中使用。组件不存储密码或调用后台账号接口。

切换主题时向同一页面传入新的 `colors`，保留路由标识和组件实例。搜索命中词使用成对的 `highlight` 和 `highlightText`，任一项缺失时回退到强调色对。选择器、菜单、开关和弹层从当前配色取值。钱包卡和滑动卡片保留各自的内容色。

`ComponentDemo` 接收宿主解析后的 `locale`，省略时使用简体中文。70 个页面共用[组件词典](./src/translations.json)，支持宿主的 11 种语言。验证码倒计时还可接收宿主的 `t` 以显示默认前后缀和操作反馈。分段选项和地区选择器只翻译显示值，回调仍传原始值。

时钟、计时标记、日历、农历、数字动画和本地工作簿示例使用宿主的 [`formatLocale`](../JobsRNShell/src/locale.ts) 格式化日期、时间和数字。他加禄语词典键保留 `tl`，格式化使用 `fil-PH`，平台不支持时使用 `en-US`，避免混入系统语言。

用户输入、聊天消息、导入的工作表名称与单元格、第三方网页内容及图形验证码抽取的字形保留原文。本地工作簿示例的表头随语言更新。组件包不单独保存语言设置。BaseWebView 仅在 iOS 和 Android 嵌入网页，Web 版显示本地化的平台说明，不发起加载。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[演示页分发](../../App/Demo.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/auth-door`](../JobsRNAuthDoor/.官网/index.html) `1.0.0`、[`@jobs-rn/controls`](../JobsRNControls/.官网/index.html) `1.0.0`、[`@jobs-rn/shell`](../JobsRNShell/.官网/index.html) `1.0.0`、[`@jobs-rn/timers`](../JobsRNTimers/.官网/index.html) `1.0.0`、`@react-native-async-storage/async-storage 2.2.0`、`@react-native-picker/picker 2.11.4`、`@react-navigation/native ^7.0.0`、`expo-crypto ~58.0.9`、`expo-document-picker ~58.0.5`、`expo-file-system ~58.0.15`、`react 19.3.0`、`react-native 0.88.1`、`react-native-webview 14.0.1`、`xlsx 0.20.3（指定压缩包）`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["目录条目、主题色与当前语言"] --> B["ComponentDemo"]
    B --> C["按标识或来源匹配"]
    C --> D["按配色和词典渲染控件及开关"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["读取入口标识"] --> B["检查支持范围"]
    B --> C["传入配色、语言和目标页面"]
    C --> D["接收操作并更新开关等控件状态"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **76 / 100 分**。2026-12-27 按本仓 1.0.0 源码与接入条件复评，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 能力判断和渲染共用路由解析逻辑，未知入口返回空结果。 |
| 接入 | 20 / 20 | 演示页分发按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 16 / 25 | 路由与界面控件可分别使用，整组页面还需要文件、导航和系统选择器等原生能力。 |
| 真机证据 | 0 / 15 | 待验。打开步进器检查上下限，切换主题后测试输入与手写保存，再取消选取工作簿。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/components
npm run test:packages
node --test Tests/runtime-components-i18n.test.mjs
npm run check:sites
```

2026-12-28 ControlEvents 的开关与设置和九宫格共用 [ThemedSwitch](../JobsRNShell/README.md#api)，由调用方传递配色，切换后保留值与事件记录。核验步骤见[宿主盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-catalog.test.mjs)，1 项通过，失败与跳过均为 0。覆盖路由优先级、来源回退和主题属性透传。该用例替换原生视图与子页。

2026-12-27 以 `LC_ALL=zh_CN.UTF-8` 运行[组件多语言回归](../../Tests/runtime-components-i18n.test.mjs)，6 项通过，失败与跳过均为 0。测试加载实际页面和控件，替换原生模块及 Hook，按目录检查 70 个页面在 11 种语言下的首屏文本、无障碍标签和占位符，另测地区选择、弹窗、空状态、输入保留和工作表内容。对 `tl` 单独模拟宿主返回 `fil-PH` 和 `en-US`，核对日期、时间、数字与选中日期的显示。原生布局与设备交互需另验。

2026-12-27 [控件主题回归](../../Tests/runtime-control-theme.test.mjs) 3 项通过，无失败和跳过。使用宿主真实色表和原生控件替身，核对普通、按下与禁用按钮的文字对比度、搜索框的输入和选区、打开后的选择器配色及选项。双端模拟器记录见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。打开步进器检查上下限，切换主题后测试输入与手写保存，再取消选取工作簿。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
