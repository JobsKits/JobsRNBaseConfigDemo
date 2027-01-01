# JobsRNCatalog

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

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNCatalog/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/catalog` 提供 19 个分组及 147 个一级入口，子项沿用 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) 首页登记。应用按稳定的 `id` 恢复收藏和访问历史，并分发到具体页面。目录只描述入口，功能覆盖与平台差异见[逐路由对照](<../../.项目相关报告/RN 路由对照表.md>)。

分组 `device-integrations` 保留 `UnityDemoVC`、`FlutterDemoVC`，搜索 Unity 和 Flutter 可进入相应的 Web 构建交互示例。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```ts
import { catalog, translateCatalogText, type CatalogEntry } from '@jobs-rn/catalog';

export function sectionTitle(id: string, locale = 'zh-Hans') {
  const group: CatalogEntry | undefined = catalog.find(item => item.id === id);
  return group ? translateCatalogText(group.title, locale) : undefined;
}

export const firstTitle = sectionTitle('micro-apps', 'en');
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/catalog`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。纯数据包，要求宿主能导入 JSON 并支持 `Object.hasOwn`。

**存储**　分组与翻译随源码分发，无持久化。用户顺序、收藏和最近访问由宿主保存。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `catalog` 为只读目录树。`CatalogEntry` 以 `id` 与 `title` 为必填项，可包含 `children`、分组、关键词及原始来源。
- `translateCatalogText(text, languageTag)` 识别区域和中文文字变体，缺少译文时返回原文。不要用翻译后的标题作索引。

手机目录保留稳定 ID，按当前语言显示标题、副标题和分段。显式 `zh-Hans` 优先于地区标记，`fil-PH` 与 `tl` 使用同一份词库。新增中文字段时同步[各语言译文](./src/catalog-localizations.json)。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[应用目录索引](../../App/catalog.ts)、[演示页标题](../../App/Demo.tsx)、[多端共享页](../../Platforms/shared/App.tsx)。

无运行时包依赖，类型检查沿用宿主工具链。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["目录与翻译资源"] --> B["JobsRNCatalog"]
    B --> C["宿主路由索引"]
    C --> D["列表与详情页"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["读取分组标识"] --> B["匹配目录条目"]
    B --> C["解析语言与地区"]
    C --> D["返回译文或原文"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **82 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 目录类型和翻译函数同入口导出，未知语种回退原文。 |
| 接入 | 20 / 20 | 应用目录索引按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 22 / 25 | 目录无运行时依赖。可用性标志沿用来源平台，宿主需另判当前路由是否实现。 |
| 真机证据 | 0 / 15 | 待验。切换简繁中文，打开嵌套入口后返回，确认收藏仍指向原页面。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/catalog
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-catalog.test.mjs)，3 项通过，失败与跳过均为 0。覆盖区域及文字变体、未知键回退、全部目录译文与英文第三组。原生视图及子页使用替身。

另运行 `npm run check:catalog`，核对唯一 ID、分组和直达路由。未检出同级来源工程时，来源文件测试会跳过。包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。切换简繁中文，打开嵌套入口后返回，确认收藏仍指向原页面。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
