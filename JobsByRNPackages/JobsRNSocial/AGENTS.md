# JobsRNSocial 维护规约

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

本包负责社交页面、头像历史和消息入口。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.tsx)及消费方[演示页分发](../../App/Demo.tsx)、[认证页反馈](../../App/Forms.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 按 ID 保持选区与媒体映射一致，任何视频存在时停自动翻页，离页、收起和进入后台均释放播放资源。保持普通消息、进阶列表及媒体网格路由独立。
- 头像导入和持久化由宿主管理。示例采用页面会话和内存状态，离开后不保证恢复。
- [朋友圈评论框](./src/Sections/basic-navigation/Moments.tsx)从宿主色表读取 `keyboardAppearance`。保留用户输入原文。键盘和按钮使用同一发送逻辑，忽略纯空白。
- `@jobs-rn/social` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 编辑评论时切换主题，核对键盘外观和草稿。分别从键盘与按钮发送，确认单次追加和清空行为。进阶消息页切换主题时不得因重建示例数据而丢失选区。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/social`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 展开混合图文和视频头像，切后台再返回，检查静音、翻页、确认删除和选中回传。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
