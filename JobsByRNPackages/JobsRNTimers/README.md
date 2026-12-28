# JobsRNTimers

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

> 当前总行数：51（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNTimers/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/timers` 用当前时间与起始时间的差计算剩余秒数和累计毫秒数。可用于验证码按钮、暂停与恢复计时。界面刷新、文案和离页清理由宿主负责。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。调用 `begin(show)` 后保存返回的取消函数，在卸载或重新计时前调用。示例的 `elapsed` 为 800 毫秒。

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

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/timers`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。只用系统时间和定时器。后台任务可能延迟，下次调度按实际经过时间计算，不补发错过的每一秒。

**存储**　无持久化。`Clock` 的 `accumulated` 和 `anchor` 由调用方保管，组件卸载时取消活动计时器。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `startCountdown` 要求 `from > to >= 0` 且均为安全整数。`to` 默认 0，非法值抛出 `RangeError`。首次立即回调 `onTick(from)`。到终点只调用 `onFinish`，终点显示由宿主决定。主动取消不会触发完成回调。
- `elapsedMilliseconds(clock, now)` 的时间单位为毫秒，`now` 默认当前时间。`anchor` 为 `null` 时只返回已累计值，时间回拨不会造成负增量。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[验证码与计时演示](../JobsRNComponents/src/Sections/timers/Timers.tsx)。

无运行时包依赖，类型检查沿用宿主工具链。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["计时参数"] --> B["startCountdown"]
    B --> C["elapsedMilliseconds"]
    C --> D["宿主刻度与完成回调"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["校验起止秒数"] --> B["立即发送首个刻度"]
    B --> C["按实际时差计算剩余秒数"]
    C --> D["到期停止并触发完成"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **82 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 计时参数有范围校验，调用方可显式取消，累计时长支持暂停。 |
| 接入 | 20 / 20 | 验证码与计时演示按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 22 / 25 | 计时和界面解耦。系统时间可被用户调整，后台也无法保证按秒调度。 |
| 真机证据 | 0 / 15 | 待验。倒计时中切后台再返回，核对终点只触发一次，取消后不再更新按钮。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/timers
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-core.test.mjs)，2 项通过，失败与跳过均为 0。覆盖模拟时钟跳变、只完成一次、重复取消与非法区间。

2026-12-26 在 Android API 36 模拟器运行宿主 Debug 版。在验证码倒计时中再次点击，剩余时间从 5 秒继续到 4 秒。结束时显示完成提示并恢复按钮。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。倒计时中切后台再返回，核对终点只触发一次，取消后不再更新按钮。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
