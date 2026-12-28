# JobsRNDeviceCollection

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

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNDeviceCollection/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/device-collection` 管理设备页和系统浏览器之间的配对会话。只有用户明确同意后才创建会话，等待、收到回传、浏览器结果、过期和失败状态分别展示。由宿主决定展示哪些字段。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { useDeviceCollection } from '@jobs-rn/device-collection';
import { Alert, Button } from 'react-native';

export function PairButton({ focused }: { focused: boolean }) {
  const session = useDeviceCollection(focused);
  const ask = () => Alert.alert('设备信息', '同意创建配对会话并打开浏览器？', [
    { text: '取消', style: 'cancel' },
    { text: '同意', onPress: () => { void session.start(); } },
  ]);
  return <Button title="配对" disabled={!focused || session.busy} onPress={ask} />;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/device-collection`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。使用 `expo/fetch` 和系统浏览器，依赖既定设备服务。调用方应将路由焦点传给钩子。模拟器和普通浏览器无法代替真实设备回传验收。

**存储**　配对地址、会话凭据和设备字段仅保留在该页面内存中。`clear()` 先清除本地状态再请求服务端删除，`clearFailed` 表示远端清除未获确认。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `useDeviceCollection(focused)` 暴露 `status`、`busy`、`device`、`canOpen`、`canClear` 以及 `start`、`open`、`refresh`、`clear`。请求超时为 6 秒，处于等待状态时在每次请求结束后最多等 8 秒再查询。收到结果后按到期时间检查，离页或进入后台会取消在途请求。
- `collectionSite` 和 `collectionFieldKeys` 限定来源和设备字段。`validUDID` 校验受支持的标识格式。`CollectionDevice`、`CollectionStatus` 提供结果类型。拒绝、无效响应、限流和离线应分别提示。

失焦、退到后台或卸载时中止当前请求，迟到的确认回调不能再创建会话或打开浏览器。回到前台时仅刷新仍有效的会话。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[设备信息页](../../App/Device.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括`expo ~58.1.0`、`react 19.3.0`、`react-native 0.88.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主授权与页面焦点"] --> B["配对状态钩子"]
    B --> C["协议和字段校验"]
    C --> D["浏览器及设备服务"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["用户确认创建会话"] --> B["系统浏览器配对"]
    B --> C["前台轮询并验证回传"]
    C --> D["展示结果或清除会话"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **75 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 操作与状态分别导出，明确区分浏览器结果、有效设备结果和失败。 |
| 接入 | 20 / 20 | 设备信息页按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 15 / 25 | 焦点由宿主提供。服务地址与协议固定，未接入相同配对服务的应用无法直接完成回传。 |
| 真机证据 | 0 / 15 | 待验。在获授权的测试设备上核对取消、前后台恢复、回传与清空，不保存真实设备标识。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/device-collection
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-device-collection.test.mjs)，7 项通过，失败与跳过均为 0。覆盖字段白名单、模拟配对、异常响应、限流、失焦、后台及卸载后回调。未发起真实配对。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。在获授权的测试设备上核对取消、前后台恢复、回传与清空，不保存真实设备标识。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
