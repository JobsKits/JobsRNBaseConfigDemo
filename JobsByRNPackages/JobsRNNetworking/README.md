# JobsRNNetworking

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

> 当前总行数：50（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNNetworking/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/networking` 为单次请求、并行调用或串行读取设置统一的超时，区分主动取消与超时失败，并检查 WebSocket 地址格式。端点、授权与业务响应校验由应用决定。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```ts
import { isWebSocketURL, withRequestTimeout } from '@jobs-rn/networking';

export function loadText(url: string, signal: AbortSignal) {
  return withRequestTimeout(async deadline => {
    const response = await fetch(url, { signal: deadline });
    if (!response.ok) throw new Error(String(response.status));
    return response.text();
  }, { signal, timeoutMs: 12_000 });
}

export const valid = isWebSocketURL('wss://example.org/echo');
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/networking`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。需要 `fetch`、`AbortController`、`URL` 和可取消的网络调用。业务代码应将传入的 `signal` 继续传给所有底层请求。

**存储**　无持久化与内置响应缓存。超时定时器和外部取消监听在请求结束时释放。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `requestWithTimeout(url, options?, timeoutMs?)` 返回 `Response`。若要把读取响应体也计入时限，使用 `withRequestTimeout(run, { signal, timeoutMs })` 将读取放到回调内。
- 默认时限 12,000 毫秒。有效范围为 1 至 2,147,483,647 的整数。非法值报 `RangeError`，外部取消报 `AbortError`，到期报 `TimeoutError`。并发任务中有分支失败时，其他分支收到相同的取消信号，调用方仍能读到原始错误。忽略取消信号的操作可能仍在后台执行。
- `isWebSocketURL` 接受带主机名的 `ws` 或 `wss` 地址，拒绝含凭据、空白或片段的地址。格式通过不代表主机可达。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[网络演示](../JobsRNServices/src/Sections/networking/network.tsx)。

无运行时包依赖，类型检查沿用宿主工具链。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主请求链"] --> B["withRequestTimeout"]
    B --> C["独立取消控制器"]
    C --> D["底层请求与读取"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["校验时限与外部信号"] --> B["执行请求并监听取消"]
    B --> C["完成或触发超时"]
    C --> D["清理计时器与监听"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **81 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 单请求和组合调用共用时限逻辑，区分取消、超时与参数错误。 |
| 接入 | 20 / 20 | 网络演示按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 21 / 25 | 统一管理截止时间。底层是否真的中断取决于对取消信号的支持。 |
| 真机证据 | 0 / 15 | 待验。在授权的测试端点分别模拟慢响应、手动取消和正常读取，检查离页后的状态。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/networking
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-core.test.mjs)，3 项通过，失败与跳过均为 0。覆盖地址校验、取消监听清理及模拟超时。未请求外部服务。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。在授权的测试端点分别模拟慢响应、手动取消和正常读取，检查离页后的状态。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
