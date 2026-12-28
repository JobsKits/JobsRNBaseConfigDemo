# JobsRNControls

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

> 当前总行数：56（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.tsx) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNControls/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/controls` 将表单、卡片、分段选择和步进器拆成可组合控件。由调用方传入配色和状态，适合表单、计时参数与数据编辑场景。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。把当前主题的 `colors` 传给 `Duration`，切换配色时沿用组件和秒数。

```tsx
import { Card, Step, type DemoColors } from '@jobs-rn/controls';
import { useState } from 'react';

export function Duration({ colors }: { colors: DemoColors }) {
  const [seconds, setSeconds] = useState(7);
  return (
    <Card colors={colors}>
      <Step colors={colors} label="起始秒数" value={seconds}
        minimum={1} maximum={60} change={setSeconds} />
    </Card>
  );
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/controls`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。只需基础界面运行时。`DemoColors` 由上级传入，组件本身无需导航或主题提供者。

**存储**　无持久化。输入值、禁用状态、选中项及步进数值由宿主管理。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `DemoPage` 提供滚动容器，`Card` 分组，`Label` 支持标题、弱化、居中和读屏动态提示。`Field` 接收原生文本输入属性，优先使用调用方指定的键盘外观，其次使用 `colors.keyboardAppearance`，缺省时沿用平台行为。
- `Action` 按下时轻微缩放，禁用时改用弱化色，支持长按、次级与选中状态。`Segmented` 通过 `onChange` 回传选项。`Step` 每次增减 1，默认边界为 0 与 999，`format` 自定义显示。初始值由宿主确保在范围内。
- `styles`、`DemoColors`、`ColorsProps`、`ComponentRoute` 与 `ComponentDemoProps` 供自定义页面复用。

`DemoColors` 兼容旧色表。扩展属性 `highlight` 和 `highlightText` 成对提供搜索高亮，`overlay` 用作弹层遮罩，`keyboardAppearance` 为可选的输入键盘外观。

`ColorsProps` 与 `ComponentDemoProps` 允许传入可选的 `t` 函数，供页面翻译固定文案。输入值和调用方提供的标题保持原文。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[表单页面](../../App/Forms.tsx)、[倒计时配置](../JobsRNComponents/src/Sections/timers/Timers.tsx)、[认证入口](../JobsRNAuthDoor/src/index.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括`react 19.3.0`、`react-native 0.88.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主配色、键盘外观和输入值"] --> B["基础控件"]
    B --> C["原生触控和文本视图"]
    C --> D["宿主状态回调"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["传入配色和当前秒数"] --> B["用户点击加号"]
    B --> C["change 回传新值"]
    C --> D["到达上限禁用加号"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **82 / 100 分**。2026-12-27 按本仓 1.0.0 源码与接入条件复评，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | `Step` 分离取值、格式化和回调，分段选择保留选项类型。 |
| 接入 | 20 / 20 | 表单页面按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 22 / 25 | 无需业务上下文。调用方仍需提供完整语义色和受控初始值。 |
| 真机证据 | 0 / 15 | 待验。逐次点到上下限，再禁用控件并切换主题，核对选中值、键盘输入和读屏标签。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/controls
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-ui.test.mjs)，1 项通过，失败与跳过均为 0。覆盖禁用、选择与步进器边界。原生视图及子页使用替身。

2026-12-26 在 Android API 36 模拟器运行宿主 Debug 版。验证码倒计时运行中按钮和步进控件显示禁用，完成后恢复。

2026-12-27 [控件主题回归](../../Tests/runtime-control-theme.test.mjs) 3 项通过，无失败和跳过。使用宿主真实色表和原生控件替身，核对普通、按下与禁用按钮的文字对比度、搜索框的输入和选区、打开后的选择器配色及选项。双端模拟器记录见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。逐次点到上下限，再禁用控件并切换主题，核对选中值、键盘输入和读屏标签。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
