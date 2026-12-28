# JobsRNShell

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

> 当前总行数：58（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.ts) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNShell/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/shell` 提供主题、语言、偏好存储、公共导航、目录行和浮层。应用根使用 `PreferencesProvider`，页面通过 `useEnvironment()` 读取当前有效颜色及语言。首次运行时主题、语言均跟随系统。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。

```tsx
import { PreferencesProvider, ThemedSwitch, useEnvironment } from '@jobs-rn/shell';

function ClockSwitch() {
  const { colors, prefs, t, update } = useEnvironment();
  return <ThemedSwitch colors={colors} accessibilityLabel={t('当前时间')}
    value={prefs.showClock} onValueChange={showClock => update({ showClock })} />;
}

export function Root() {
  return <PreferencesProvider><ClockSwitch /></PreferencesProvider>;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/shell`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。外层安全区由宿主挂载。直接在提供者外调用 `useEnvironment()` 会抛错，页面应等偏好读完再显示内容。

**存储**　[**AsyncStorage**](https://react-native-async-storage.github.io/async-storage/) `2.2.0` 使用 `jobs.rn.preferences.v1`，依序保存偏好、收藏、历史及首次安装时间。读取失败时应用默认设置并暴露 `storageError`。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `themeModes` 有白天、黑夜、跟随系统。`languages` 包含系统及各语言选项。`rowTextModes`、`splashModes` 提供列表文字及开屏选项。`update` 接收局部值或基于旧偏好的函数。
- `Header`、`HeaderButton`、`ListRow`、`GroupTitle`、`Empty`、`Panel`、`Highlight`、`Icon`、`PhotoSourceSheet` 负责通用界面。`Header` 启用 `compact` 后最小高度为 44 点，随文字高度增长。首页依实测下缘放置浮钟。`notify` 显示短提示，`displayDate` 输出本地日期时间。

- `ThemedSwitch` 保留系统开关和读屏行为。传入 `colors`、`accessibilityLabel`、`value` 与 `onValueChange`。开启时轨道和滑块取 `accent`、`accentText`，关闭时取 `border`、`text`。网页与原生系统控件的轮廓可不同。
- `searchKey` 按 NFKC 规范化后转小写。`GroupTitle` 和 `ListRow` 的可选参数 `search` 使用同一规则，由 `Highlight` 标记原文中的每处命中。示例见[搜索页](../../App/Search.tsx)，空词保留原文。

[偏好提供者](./src/preferences.tsx)在 iOS 和 Android 上用 `Appearance.setColorScheme` 同步应用的原生外观。固定白天或黑夜时传 `light` 或 `dark`，切回跟随系统时传 `auto` 解除覆盖，并由 `useColorScheme()` 跟踪系统变化。其他平台不调用此原生设置。

`useEnvironment().colors` 提供[当前色表](./src/theme-colors.ts)。导出的 `AppColors` 描述基础颜色。需要 `keyboardAppearance`、浮控、目录、菜单、设置或数据库输入框等扩展字段时，直接取上下文色表。[照片来源面板](./src/PhotoSourceSheet.tsx)沿用遮罩和表面颜色，取消键用 `danger` 背景与 `accentText` 文字。点取消只关闭面板，选择来源时先关闭，再调用宿主的相册或相机回调。

手机端和 Web 将语言选择写入既有偏好。桌面与鸿蒙使用[不依赖 Expo 的语言解析](./src/locale.ts)，选择仅在当前会话有效。系统语言按设备顺序匹配，兼容下划线与连字符，菲律宾语 fil 匹配 tl。日期和数字使用公开方法 `formatLocale(locale)`，把资源键 `tl` 映射到系统支持的 `fil-PH`，系统不支持时显式使用 `en-US`。词库键与已保存的语言不变。没有可用语言时使用英语。界面固定文本由[宿主词库](./src/translations.json)提供，用户输入和搜索历史保持原文。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[宿主根组件](../../App/App.tsx)、[设置页](../../App/Settings.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括`@expo/vector-icons ^15.0.2`、`@react-native-async-storage/async-storage 2.2.0`、`expo-localization ~58.0.5`、`react 19.3.0`、`react-native 0.88.1`、`react-native-safe-area-context ~5.11.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["系统外观与持久偏好"] --> B["PreferencesProvider"]
    B --> C["useEnvironment"]
    C --> D["导航、图标、开关与搜索高亮"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["载入偏好或应用默认值"] --> B["用户修改主题"]
    B --> C["更新图标、开关、搜索高亮和原生外观"]
    C --> D["排队写入本地存储"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **79 / 100 分**。2026-12-28 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 提供者集中解析偏好，存储错误可由消费方读取。 |
| 接入 | 20 / 20 | 宿主根组件按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 19 / 25 | 颜色与语言集中管理。跨项目接入需同时提供本地化、偏好存储、图标及安全区。 |
| 真机证据 | 0 / 15 | 待验。在设置页循环切换三种主题，改变系统外观，打开详情并重启核对偏好。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/shell
npm run test:packages
npm run check:sites
```

2026-12-28 [目录图标回归](../../Tests/runtime-search.test.mjs)逐项核对 172 个资源映射及两套主题。[共用控件回归](../../Tests/runtime-ui.test.mjs)核对开关的轨道、滑块、读屏名称和回调，以及菜单收起后没有残留边框。

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-ui.test.mjs)，1 项通过，失败与跳过均为 0。覆盖明暗角色一致、三项主题与日期格式。原生视图及子页使用替身。

2026-12-28 [搜索用例](../../Tests/runtime-search.test.mjs)覆盖全角、大小写、重复命中和组合字符。iOS、Android 模拟器与官网手机实测 `Jobs` 的结果数、原组号及进入示例后返回。

[宿主文案用例](../../Tests/runtime-catalog.test.mjs)另行校验固定文案、翻译参数和离页提示。

先锁定与系统相反的外观，打开输入框、选择器和照片来源面板，核对背景、文字、键盘与取消键。切回跟随系统后再翻转系统明暗，确认当前页和新开的弹层一起更新。取消照片选择时，相册和相机回调均不应触发。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。在设置页循环切换三种主题，改变系统外观，打开详情并重启核对偏好。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
