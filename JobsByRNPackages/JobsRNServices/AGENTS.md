# JobsRNServices 维护规约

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

> 当前总行数：16（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本包负责设备服务与数据演示分发。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.ts)及消费方[演示页分发](../../App/Demo.tsx)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 区分兼容演示、真实原生模块和模拟样例。保留 `ServiceDemo` 路由前缀和原编解码导出，禁止跨库共用示例文件。修改数据库组件本体按上级同步规则处理。
- 相机和麦克风权限由用户操作触发。运行[服务页多语言测试](../../Tests/runtime-services-i18n.test.mjs)，核对拒绝后切换语言保留提示、取消后可重试和离页后不再启动采集。替身结果与系统弹窗、真机采集分开记录。
- 在中文设备上切到他加禄语，检查 WebSocket 新日志的时间和 WCDB 时间显示。
- 网络页只触发一次本地拒绝，再切换语言核对现有提示。确认 `CONNECT`、`TRACE` 不调用 Fetch，服务端响应和原生诊断原文不参与翻译。
- 运行[主题切换测试](../../Tests/runtime-lab-theme.test.mjs)，按浅色、深色、浅色的顺序切换。核对 ObjectBox 输入框、占位文字、键盘外观参数和操作按钮。系统键盘仍需在设备上检查。
- [数据库演示](./src/Sections/database/README.md)按类型通过 `expo-sqlite ~58.0.18` 分开使用 `jobs-${kind}.db`。JobsMobileDB 走独立原生桥 `0.1.0-dev`。驱动约束不代表系统 [**SQLite**](https://www.sqlite.org/) 引擎版本。
- `@jobs-rn/services` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/services`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 以测试数据回读两个数据库，核对隔离，再检查相册拒权、断网和离页取消请求。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
