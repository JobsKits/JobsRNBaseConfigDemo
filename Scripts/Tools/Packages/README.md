# 私有组件编译与接入检查

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、运行](#commands)
- [二、失败处理](#diagnosis)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：16（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[check.mjs](./check.mjs) 使用工程锁定的 [**TypeScript**](https://www.typescriptlang.org/) 编译器。只读取工作树，临时宿主在系统临时目录中创建，检查结束自动移除。不会发布包、启动模拟器或连接业务服务。

## 一、<span id="commands">运行</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根执行 `npm ci` 安装锁定依赖，再按需要执行以下任一命令。

```sh
npm run check:packages
npm run check:packages -- @jobs-rn/timers @jobs-rn/networking
npm run typecheck --workspace @jobs-rn/timers
npm run test:packages
npm run check
```

- 不传参数时按依赖顺序编译全部包。指定包名时仍核对全工程的调用和依赖边界，只为选中包创建临时宿主。单包 `typecheck` 仅做类型检查。
- 每个临时宿主只复制所需私有包的入口清单、源码、资源和配置，连接已安装的外部依赖及编译环境。首个 `ts` 或 `tsx` 围栏作为独立的 `App.tsx`。检查类型和实际的入口、示例 JS 输出。原生桥、权限与设备行为仍需在客户端验证。
- `test:packages` 在 [**Node.js**](https://nodejs.org/) 中运行 [Tests](../../../Tests/) 下的 `runtime-*.test.mjs` 及[工作区反例测试](../../../Tests/workspaces.test.mjs)。后者检查安装入口、锁定版本、越界导入和宿主能否到达组件。对设备、网络和原生控件使用替身，验证输入、回调、边界值及错误处理。全量 `check` 另含安装钩子、宿主类型、目录和其他平台配置及官网比对。

## 二、<span id="diagnosis">失败处理</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

未知包、名称或版本错配、未声明依赖、跨包深层导入、循环依赖、资源越界或无宿主引用都会失败。核对 [组件目录](../../../JobsByRNPackages/README.md)、包声明与调用方后再同步锁文件。示例错误查看报错包的首段接入代码，修正文档并运行 `npm run build:sites`。检查命令返回非零时应先修复原因再重试。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
