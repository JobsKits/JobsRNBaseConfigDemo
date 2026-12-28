# JobsRNAdvancedMessageList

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

> 当前总行数：62（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNAdvancedMessageList/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/advanced-message-list` 是应用内私有工作区包。宿主传入消息数据和全局环境即可显示原生 `FlatList`，页面可内嵌，也可由宿主用原生 `Modal` 弹出。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { JobsAdvancedMessageItem, JobsAdvancedMessageList, JobsAdvancedMessageListConfig } from '@jobs-rn/advanced-message-list';

const rows = [
  new JobsAdvancedMessageItem('notice').byTitle('保留公告'),
  new JobsAdvancedMessageItem('system-1')
    .byTitle('系统消息')
    .bySubtitle('消息预览')
    .byTime('09:30'),
];

const config = new JobsAdvancedMessageListConfig()
  .byItems(rows)
  .byListTitle('进阶系统消息页面')
  .byLayout({ kind: 'table' })
  .byShowsLayoutSwitcher()
  .byOnDelete(items => items.filter(item => item.id !== 'notice').map(item => item.id));

export function Inbox() {
  return <JobsAdvancedMessageList config={config} />;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/advanced-message-list`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。在 `PreferencesProvider` 下渲染，由外层提供可用高度和安全区。

**存储**　选区、置顶与已删除 ID 由当前组件会话持有。需要跨会话同步时由宿主处理。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 消息使用稳定唯一 ID。默认按单列显示，可配置 `{ kind: 'grid', columns: 2 }`。同一页面切换布局保留当前选区和置顶。
- 使用 `byContent`、`byListCell`、`byGridCell` 或 `bySelectionView` 提供视图。省略时使用内置行、卡片与复选框。点按可用 `byTap` 接入。
- 从右向左滑动默认露出删除。用 `bySwipeActions` 替换动作，超出行宽的动作区域可横向滚动。长按默认提供置顶／取消置顶和删除，可用 `byAllowsContextMenu(false)` 关闭。
- 内置侧滑删除、长按删除与批量删除共用确认面板。确认后，`byOnDelete` 同步返回获准删除的 ID，列表只移除本次申请与获准 ID 的交集。返回 `[]` 拒绝全部，省略回调或返回 `undefined` 则同意本次全部删除。示例保留 `notice`。用 `byOnPinChange` 接收置顶变化。
- [自定义侧滑动作](./src/SwipeRow.tsx)的 `destructive: true` 仅设置 `danger` 背景和 `accentText` 文字。普通动作用 `raised` 背景和 `text` 文字。侧滑和读屏操作都可直接触发 `onPress`，自定义危险操作应在回调中自行确认。
- 保持 `config.items` 的引用稳定。替换数组会按新数据重建置顶状态，清空选区并关闭侧滑和弹层。单纯切换主题无须重建数组。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[进阶消息演示](../JobsRNSocial/src/Sections/feature-pages/MessageListDemo.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/shell`](../JobsRNShell/.官网/index.html) `1.0.0`、`react 19.3.0`、`react-native 0.88.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主消息数组"] --> B["列表配置与操作回调"]
    B --> C["原生列表和侧滑行"]
    C --> D["选区与删除确认面板"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["长按或向左滑动"] --> B["选择删除并确认"]
    B --> C["核对本次获准移除的 ID"]
    C --> D["刷新列表并清空选区"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **80 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 消息模型、列表配置及选择回调均有显式类型。 |
| 接入 | 20 / 20 | 进阶消息演示按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 20 / 25 | 单元格与操作可替换，跨页同步和持久化仍需宿主处理，并依赖外壳环境。 |
| 真机证据 | 0 / 15 | 待验。先取消侧滑删除，再多选两行切换网格，仅批准删除一条。核对未获准的消息保留、选区清空并退出编辑。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/advanced-message-list
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-ui.test.mjs)，1 项通过，失败与跳过均为 0。覆盖链式对象、置顶排序和获准删除。原生视图及子页使用替身。

在明暗两种外观下，核对侧滑普通动作、危险动作和确认面板。未选中时批量删除应禁用，选中后使用危险色。用读屏动作触发自定义操作，取消时不应删除消息。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。先取消侧滑删除，再多选两行切换网格，仅批准删除一条。核对未获准的消息保留、选区清空并退出编辑。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
