# JobsRNMediaGrid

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

> 当前总行数：49（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.tsx) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNMediaGrid/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在「基础功能与导航容器」中分别打开「九宫格」和「朋友圈」，可比较编辑与只读模式。两个 Demo 由宿主传入 `Assets/welcome.mp4` 中的本地开屏视频。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。编辑结果需要宿主通过 `onChange` 回写。

```tsx
import { JobsMediaGrid, type MediaGridItem } from '@jobs-rn/media-grid';
import { useState } from 'react';

export function Editor() {
  const [items, setItems] = useState<MediaGridItem[]>([]);
  return <JobsMediaGrid items={items} editing onChange={setItems} />;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/media-grid`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。在 `SafeAreaProvider` 和 `PreferencesProvider` 下使用。相机与相册使用 `expo-image-picker`，需宿主配置相应权限。视频使用 `expo-video`。

**存储**　添加后的资源 URI 由系统选择器提供，需要持久化时由宿主复制并管理。Demo 数据只保留在当前页面。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- `MediaGridItem` 的 `id` 支持数字或字符串，图像可传 `image` 或 `uri`，视频传 `video`，可同时提供图片封面。`editing` 默认关闭。包沿用 `@jobs-rn/shell` 的语言和主题，自带照片来源菜单。
- 三列最多 `maximumItems`（9 项）。编辑模式末尾显示添加格，长按振动后拖动换位或移入删除区。删除直接更新列表。只读模式点按或长按打开黑底横滑预览，支持图片双指缩放、上下拖动退出、页码指示和视频默认静音。
- 点「相机」时才请求授权。拒绝后提示到系统设置允许访问，选择器异常时按宿主语言提示。重复点按只启动一次选择。取消选择保留原列表，退出编辑或离页后忽略尚未返回的授权和选择结果。
- 打开来源菜单或拖动媒体时切换主题，遮罩、菜单、拖动缩略图底色和删除区同步更新，保留菜单与拖动状态。全屏预览保持黑底，叠在媒体上的播放标记保持白色。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[九宫格 Demo](../JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx)、[朋友圈](../JobsRNSocial/src/Sections/basic-navigation/Moments.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/shell`](../JobsRNShell/.官网/index.html) `1.0.0`、`expo-image-picker ~58.0.10`、`expo-video ~58.0.14`、`react 19.3.0`、`react-native 0.88.1`、`react-native-safe-area-context ~5.11.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["宿主媒体数组与主题"] --> B["JobsMediaGrid"]
    B --> C["三列素材、编辑手势与画廊"]
    C --> D["相机授权、系统选择器和视频播放器"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["选择添加或拖动删除"] --> B["检查剩余数量、授权和选择结果或删除落点"]
    B --> C["有效编辑才触发 onChange"]
    C --> D["宿主回写数组并刷新三列布局"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **78 / 100 分**。2026-12-27 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 媒体类型区分 URI、图片和视频，编辑结果有明确回调。 |
| 接入 | 20 / 20 | 九宫格 Demo按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 18 / 25 | 媒体输入和编辑回调独立，受九项上限、原生权限与临时路径生命周期限制。 |
| 真机证据 | 0 / 15 | 待验。在第九项添加视频，测试拖动换位、删除、切回只读、静音播放与退出。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/media-grid
npm run test:packages
npm run check:sites
```

2026-12-28 [布局回归](../../Tests/runtime-ui.test.mjs)覆盖小数宽度。实测九宫格编辑页在 Android 模拟器从两列恢复三列，iOS 和官网两部手机保持三列。添加格和素材使用同一边长，计算时预留一个物理像素吸收容器测量误差。

2026-12-27 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、[**Node.js**](https://nodejs.org) 26.15.1 运行[本包用例](../../Tests/runtime-ui.test.mjs)，4 项通过，失败与跳过均为 0。覆盖九项显示与新增上限、来源菜单和第九项视频拖动时的浅色 → 深色 → 浅色切换、松手删除、11 种语言的相机拒绝提示、取消重试、重复点按、空结果、异常和离页回调。原生视图、授权、选择器、长按计时和画廊由测试替身提供。包类型检查及独立接入示例编译通过。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。在第九项添加视频，测试拖动换位、删除、切回只读、静音播放与退出。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
