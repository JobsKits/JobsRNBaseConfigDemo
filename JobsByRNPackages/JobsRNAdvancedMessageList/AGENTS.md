# JobsRNAdvancedMessageList 维护规约

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、接口与生命周期](#contract)
- [二、联动与验证](#maintenance)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：14（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责进阶消息列表与多选操作。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.ts)及消费方[进阶消息演示](../JobsRNSocial/src/Sections/feature-pages/MessageListDemo.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 保留消息 ID 的稳定性，配置构造器须可继续链式调用。按 ID 核对布局切换后的选区、置顶顺序以及删除被取消或只批准部分项时的结果。
- 选区、置顶与已删除 ID 由当前组件会话持有。需要跨会话同步时由宿主处理。
- [侧滑操作](./src/SwipeRow.tsx)的 `destructive` 仅控制配色。自定义危险操作在 `onPress` 中确认，读屏入口也走同一回调。内置删除确认后只移除申请与授权 ID 的交集，拒绝全部应返回 `[]`。
- `@jobs-rn/advanced-message-list` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 明暗切换时沿用原消息数组，核对禁用、危险、取消三种按钮状态。取消确认应保留列表，确认部分删除后清空选区并退出编辑。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/advanced-message-list`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 先取消侧滑删除，再多选两行切换网格。仅批准一条，检查未批准的消息仍在列表中。在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
