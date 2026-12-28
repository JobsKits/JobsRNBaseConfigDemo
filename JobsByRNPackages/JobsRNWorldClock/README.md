# JobsRNWorldClock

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

> 当前总行数：48（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNWorldClock/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/world-clock` 接收时区列表和当前时间，生成本地行与按 UTC 偏移排序的代表时区。首页世界时钟可按城市、时区标识或偏移筛选。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```ts
import { createZoneTable, filterTimeZones } from '@jobs-rn/world-clock';

const table = createZoneTable(['Asia/Shanghai', 'Europe/Paris', 'Asia/Kathmandu']);
export function search(now: Date, query: string) {
  const zones = table(now, 'zh-Hans', '本地时间');
  return filterTimeZones(zones, query);
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/world-clock`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。依赖 `Intl.DateTimeFormat`、时区数据库与 `formatToParts`。从各时区的公历年月日和时分计算偏移，避免依赖系统是否提供 `shortOffset` 名称。当前系统无法识别的候选时区会跳过。无需界面运行时。

**存储**　只在返回函数的闭包内缓存格式化器。宿主提供 `Assets/time-zones.json`，通过 `jobs.rn.preferences.v1` 保存 `worldClock24Hour`，初始为 24 小时制。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `createZoneTable(timeZones)` 返回接收 `now`、`locale`、`localLabel` 的函数，结果为 `ClockZone[]`。每项包含 `city`、`zone`、`offset`。内置候选排在外部列表前，同一偏移只保留一个代表，本地行始终单列。
- `filterTimeZones(zones, query)` 忽略首尾空白和大小写。空查询返回全部。宿主每秒更新前台时间，每分钟重算偏移，不应长期缓存夏令时结果。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[世界时钟页面](../../App/LocalTools.tsx)。

无运行时包依赖，类型检查沿用宿主工具链。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["内置及宿主时区"] --> B["各时区公历日期与时分"]
    B --> C["ClockZone 列表"]
    C --> D["宿主搜索与时间显示"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["传入时刻与语言"] --> B["按 UTC 分钟差计算当时偏移"]
    B --> C["按分钟去重排序并插入本地行"]
    C --> D["返回匹配查询的时区"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **82 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 格式化器按需创建，调用方可注入任意时间复核偏移。 |
| 接入 | 20 / 20 | 世界时钟页面按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 22 / 25 | 计算与搜索独立于界面，实际名称、时区和夏令时规则仍由宿主运行时提供。 |
| 真机证据 | 0 / 15 | 待验。跨冬夏两个日期比较偏移，在世界时钟中搜索并切换 12 与 24 小时显示。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/world-clock
npm run test:packages
npm run check:sites
```

2026-12-28 [时区回归](../../Tests/runtime-world-clock.test.mjs)覆盖跨年、午夜、夏令时、半小时、四分之一小时及运行时不支持短偏移名称的情况。可在首页点浮钟，切至 12 小时制，搜 `UTC+5:45` 核对尼泊尔时间。

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-world-clock.test.mjs)，3 项通过，失败与跳过均为 0。覆盖本地行、偏移去重、夏令时和搜索。

2026-12-26 在 Android API 36 模拟器运行宿主 Debug 版。从首页点浮钟进入，切换为 12 小时制并搜索 London，结果为 Europe/London。返回重进后保留时间制式并清空搜索。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。跨冬夏两个日期比较偏移，在世界时钟中搜索并切换 12 与 24 小时显示。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
