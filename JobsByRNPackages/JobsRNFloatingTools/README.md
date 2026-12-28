# JobsRNFloatingTools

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

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNFloatingTools/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/floating-tools` 提供蓝色时钟、紫色首尾跳转按钮和橙色旋转计时器。按钮把导航、隐藏和滚动意图交给宿主处理。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { FloatingTools, type FloatingToolsProps } from '@jobs-rn/floating-tools';
import { useState } from 'react';

type Props = Pick<FloatingToolsProps, 'colors' | 'tapSound' | 't' | 'onClock' | 'onBounce' | 'active'>;

export function Overlay(props: Props) {
  const [visible, show] = useState(true);
  return <FloatingTools {...props} interactive={props.active} top={64} bottom={20}
    showClock={visible} onHideClock={() => show(false)} />;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/floating-tools`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。父视图提供布局范围与安全区，宿主传入本地点击音资源编号 `tapSound`、翻译函数 `t` 和 `top`、`bottom` 边距。

**存储**　计时秒数、暂停状态、吸边位置和按钮选中态仅存于组件内存。主页通过 `jobs.rn.preferences.v1` 的 `showClock` 保存显隐偏好。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `active` 控制展示和计时，`interactive` 控制命中与辅助交互，`showClock` 只控制时钟。应用进入后台时暂停计时与旋转。
- 短按时钟触发 `onClock`。按住 450 毫秒后，松手触发 `onHideClock`，移动超过 8 点转入拖动。松手时按中心到四边的距离吸附，转向后保留吸附方向并避开角落的操作按钮。提前大幅移动则取消。
- 短按紫色按钮让 `onBounce` 依次收到 `true` 和 `false`，首页据此跳到末尾或顶部。长按 800 毫秒开始环形反馈。橙色按钮暂停或继续计时。

`FloatingToolsProps.colors` 可省略，默认使用蓝色时钟、紫色跳转键、橙色计时器和白色文字。传入时须同时提供 `floatingClock`、`floatingJump`、`floatingTimer` 和 `accentText`。前三项分别控制背景，最后一项控制文字和长按反馈环。[首页](../../App/Home.tsx)传入当前主题色表，组件本身不读取系统偏好。

`top` 决定浮钟初始纵坐标，`bottom` 决定底部圆钮边距。可选的 `clockBottom` 指定浮钟可拖动范围的下边距，默认取 `bottom`。首页按安全区和实测标签栏高度定位。浮钟在导航栏下 8 点叠放，目录独立布局。`onClockHeightChange` 仅报告默认位置浮钟的高度，拖动、隐藏或停用后回传 0。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[首页浮层](../../App/Home.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括`expo-audio ~58.0.12`、`react 19.3.0`、`react-native 0.88.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主传入可选色表与回调"] --> B["FloatingTools"]
    B --> C["浮钟和两个按钮"]
    C --> D["手势动画与声音"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["按下时钟"] --> B["区分时长和位移"]
    B --> C["拖动时限制在可用区域"]
    C --> D["释放后吸附到近侧"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **80 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 显示、交互和时钟显隐分别控制，动作均有类型化回调。 |
| 接入 | 20 / 20 | 首页浮层按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 20 / 25 | 导航、声音和配色均可注入。按钮布局仍按当前首页设计，需宿主预留安全区。 |
| 真机证据 | 0 / 15 | 待验。在窄屏点按、长按和拖动时钟，检查吸边、首尾跳转、暂停及后台恢复。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/floating-tools
npm run test:packages
npm run check:sites
```

2026-12-27 [手势和布局用例](../../Tests/runtime-floating-tools.test.mjs) 6 项通过。在 iPhone 13 模拟器核对四边吸附、转向、短按进入世界时钟、长按关闭、设置恢复、首尾跳转及计时暂停。首组顶部在浮钟拖动和显隐时均为 107 点。

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-floating-tools.test.mjs)，3 项通过，失败与跳过均为 0。覆盖长按阈值、拖动保持及吸边边界。

2026-12-26 在 Android API 36 模拟器运行宿主 Debug 版。点按首页浮钟进入世界时钟，返回首页后仍可再次进入。

分别省略和传入 `colors`，核对默认配色与两套主题色。拖动浮钟并暂停计时后原地切换明暗，确认位置和秒数保留，文字与长按反馈环仍清晰。恢复默认布局后，对比浮钟显隐前后的首组位置。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。在窄屏点按、长按和拖动时钟，检查吸边、首尾跳转、暂停及后台恢复。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
