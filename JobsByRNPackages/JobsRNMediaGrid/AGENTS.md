# JobsRNMediaGrid 维护规约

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

本包负责媒体九宫格编辑与预览。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.tsx)及消费方[九宫格 Demo](../JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx)、[朋友圈](../JobsRNSocial/src/Sections/basic-navigation/Moments.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 保留 `maximumItems`、稳定媒体 ID 与受控 `onChange`。检查权限拒绝、无剩余位置、拖出中断及预览退出时的播放状态，禁止主动删除原图。
- 相机授权被拒和选择器异常时，使用宿主当前语言提示。取消、退出编辑或离页后丢弃未完成的选择结果，不再打开相机、提示或回写。测试不得记录原生异常详情或用户媒体路径。
- 添加后的资源 URI 由系统选择器提供，需要持久化时由宿主复制并管理。Demo 数据只保留在当前页面。
- 在来源菜单打开和拖动过程中切换主题，检查 `overlay` 遮罩、`surface` 缩略图底色和删除区的 `danger`、`accentText` 配对。保留当前操作、黑底预览与媒体上的白色标记。
- `@jobs-rn/media-grid` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/media-grid`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 运行[九宫格用例](../../Tests/runtime-ui.test.mjs)，再在设备上添加第九项视频，测试拖动换位、删除、切回只读、静音播放与退出。在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
