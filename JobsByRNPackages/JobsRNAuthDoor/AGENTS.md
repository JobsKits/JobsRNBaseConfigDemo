# JobsRNAuthDoor 维护规约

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

本包负责登录、注册与找回密码表单。先读[上级规约](../AGENTS.md)、[包说明](./README.md)和[包清单](./package.json)，确认[公开入口](./src/index.tsx)及消费方[认证演示](../../App/Forms.tsx)、[兼容导出](../JobsRNComponents/src/index.ts)。

## 一、<span id="contract">接口与生命周期</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 保留 `JobsAuthSubmit` 和 `JobsAuthError` 合同。认证数据只交给回调，禁止在日志和持久存储中写入密码。检查不可提交状态、异步提交防重和两种布局。
- 无持久化。示例的演示账户、登录记录和密码只在页面内存中使用。组件不写入凭据，不请求后台。
- 保留 `DemoColors.keyboardAppearance` 可选，账号、密码和确认密码框均透传该字段。宿主切换色表时保留已输入的值和当前认证模式。
- `@jobs-rn/auth-door` 只从公开入口接入。保持 `private: true`，在清单中声明运行依赖，禁止从宿主目录或相邻包的内部文件反向取实现。

## 二、<span id="maintenance">联动与验证</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 更新实现时，同步[接入示例](./README.md#usage)、依赖、适用环境、存储、限制、百分制评分和两张 [**Mermaid**](https://mermaid.js.org) 图，再重建[组件官网](./.官网/index.html)与[目录官网](../.官网/index.html)。保留用途相关的 [**Three.js**](https://threejs.org/) 操作，离线核对交互结果和无图形加速时的回退。
- 在两种布局下检查键盘外观、占位文字、聚焦边框和密码不匹配提示。用旧色表和省略 `t` 的调用复测默认行为。
- 在包目录执行 `npm run typecheck`。从工程根执行 `npm run check:packages -- @jobs-rn/auth-door`、`npm run build:sites` 与 `npm run check:sites`，再按[工程规约](../../AGENTS.md)完成宿主回归。
- 依次试错两次密码、重复点击提交、返回字段错误和成功清空密码，观察两种布局。 在[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)区分源码核对、构建、模拟器和真机结果，标明失败与跳过项。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
