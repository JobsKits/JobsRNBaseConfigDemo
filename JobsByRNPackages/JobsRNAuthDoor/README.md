# JobsRNAuthDoor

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

> 当前总行数：56（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.tsx) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNAuthDoor/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/auth-door` 在同一面板切换登录、注册和找回密码。两种布局共用字段验证、密码显隐、输入清除和提交防重。账户服务与凭据策略由宿主实现。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { JobsAuthDoor, type JobsAuthError, type JobsAuthSubmit } from '@jobs-rn/auth-door';
import type { DemoColors } from '@jobs-rn/controls';

type Props = {
  colors: DemoColors;
  t?: (text: string) => string;
  authenticate: (input: JobsAuthSubmit) => Promise<JobsAuthError | undefined>;
};

export function Login({ colors, t, authenticate }: Props) {
  return <JobsAuthDoor colors={colors} t={t} variant="2"
    minimumPasswordLength={8} submit={authenticate} />;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/auth-door`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。宿主提供 `colors` 和 `submit`，可选传入翻译函数 `t`。`variant` 默认为 `1`，可切换为 `2`。

**存储**　无持久化。示例的演示账户、登录记录和密码只在页面内存中使用。组件不写入凭据，不请求后台。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 账号修剪两端空格后需为 3 至 32 个英文字母、数字或下划线。登录要求密码非空。注册与找回需两次输入一致，新密码最短默认 4 个字符，可用 `minimumPasswordLength` 调整，最长 128 个字符及 512 个字节。
- `JobsAuthSubmit` 含 `mode`、`account`、`password` 和 `remember`。`submit` 支持同步与异步，返回 `undefined` 表示成功并清除密码回到登录，返回 `JobsAuthError` 标出字段与错误文字。抛错时显示操作未完成。
- `suggestions` 接收 `JobsAuthSuggestion` 列表，登录时至多展示五个匹配项。`onRememberChange` 回传记住密码选择，`onModeFeedback` 驱动切换反馈。

账号、密码及确认密码框都将 [`DemoColors`](../JobsRNControls/README.md#api) 的可选字段 `keyboardAppearance` 传给原生 `TextInput`。省略时沿用平台默认行为。占位文字使用 `muted`，错误文字和错误边框使用 `danger`，无错误时聚焦边框使用 `accent`。

可通过 `t` 翻译表单标签、按钮、密码可见性提示和内置校验错误。未提供时使用原文。宿主提交回调提供的错误文本由调用方负责本地化。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[认证演示](../../App/Forms.tsx)、[兼容导出](../JobsRNComponents/src/index.ts)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/controls`](../JobsRNControls/.官网/index.html) `1.0.0`、`react 19.3.0`、`react-native 0.88.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主主题与提交协议"] --> B["JobsAuthDoor"]
    B --> C["输入框、键盘外观与按钮"]
    C --> D["宿主认证回调"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["选择认证模式"] --> B["校验账户与密码"]
    B --> C["锁定重复提交并调用宿主"]
    C --> D["清空密码或定位错误"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **81 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 字段错误和提交载荷有独立类型，提交期间防重。 |
| 接入 | 20 / 20 | 认证演示按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 21 / 25 | 提交可注入，账号格式和三种认证模式固定，其他登录方式需另适配。 |
| 真机证据 | 0 / 15 | 待验。依次试错两次密码、重复点击提交、返回字段错误和成功清空密码，观察两种布局。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/auth-door
npm run test:packages
npm run check:sites
```

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-ui.test.mjs)，1 项通过，失败与跳过均为 0。覆盖账号约束、密码匹配和注册提交。原生视图及子页使用替身。

2026-12-26 在 Android API 36 模拟器运行宿主 Debug 版。从搜索结果进入登录页，切换至注册与风格 2 后仍显示注册表单。未填写或提交凭据。

在两种布局中都打开注册表单，保留未提交的输入并切换明暗。核对键盘外观、占位文字、密码显隐及两次密码不一致时的提示。另用未提供 `keyboardAppearance` 的旧色表复测输入和提交。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。依次试错两次密码、重复点击提交、返回字段错误和成功清空密码，观察两种布局。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
