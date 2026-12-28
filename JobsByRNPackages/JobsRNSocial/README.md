# JobsRNSocial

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

[本地官网](./.官网/index.html) · [组件目录](../README.md) · [包清单](./package.json) · [公开入口](./src/index.tsx) · [维护规约](./AGENTS.md)

[计划发布地址](https://jobskits.github.io/JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNSocial/官网/) 仅用于核对路径，线上可用性需另验。

<!-- jobs-rn:start -->

## 一、<span id="scope">用途与边界</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

`@jobs-rn/social` 导出 `SocialDemo` 和 `supportsSocialDemo`，承载消息详情、编辑、评论、图文动态和头像轮播。样例来自 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) Demo，交互状态位于当前页面或当前进程。

## 二、<span id="usage">接入示例</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在工程根目录执行 `npm ci`，从应用源码按包名导入。在 `@jobs-rn/shell` 的 `PreferencesProvider` 下渲染。

```tsx
import { JobsAvatarHistory, type JobsAvatarItem, type JobsAvatarSelection } from '@jobs-rn/social';
import { useState } from 'react';

const media: Record<string, JobsAvatarItem> = {
  sun: { icon: 'sunny', color: '#F08A17', title: '太阳' },
  leaf: { icon: 'leaf', color: '#3A9855', title: '绿叶' },
};

export function ProfileHeader() {
  const [choice, choose] = useState<JobsAvatarSelection>({ current: 'sun', history: ['leaf'] });
  return <JobsAvatarHistory media={media} initialCurrent="sun" initialHistory={['leaf']}
    selection={choice} onSelectionChange={choose} />;
}
```

## 三、<span id="environment">适用环境</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

私有包 `@jobs-rn/social`，版本 `1.0.0`。宿主使用 [**Node.js**](https://nodejs.org) `^22.13.0 || ^24.3.0 || >=26.0.0`、[**React Native**](https://reactnative.dev/) `0.88.1` 与 [**Expo**](https://expo.dev/) `~58.1.0`，移动端最低目标为 [**iOS**](https://developer.apple.com/ios/) 16.4 和 [**Android**](https://developer.android.com/) API 24。需要路由焦点、安全区、相机或相册使用权限，以及音视频播放能力。保留 `Resource/`，演示视频和动画由调用方注入。

**存储**　头像导入和持久化由宿主管理。示例采用页面会话和内存状态，离开后不保证恢复。

## 四、<span id="api">公开接口</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

宿主按 ID 提供 `media: Record<string, JobsAvatarItem>`，并用 `initialCurrent`、`initialHistory` 传入当前头像和历史默认值。头像含图标、颜色和标题，可附 GIF 缩略图和视频源。可传入 `selection` 与 `onSelectionChange` 同步选中头像及历史删除结果。点圆形头像触发 `onEdit`，Demo 复用 `PhotoSourceSheet`，从相册或相机选中照片后更新头像。导入和持久化由宿主管理，Demo 只保留当前页面会话。

下拉超过 83 点展开，横滑查看历史，上推采用所选头像，长按历史页可确认删除。纯图片默认每五秒翻页，可通过 `allowsAutomaticPaging` 关闭。数据源含视频时暂停自动翻页，当前视频页默认静音，右上角可开关声音，首帧或缓冲等待时画面中央显示转圈。宿主把导航焦点传给 `visible` 后，离页时组件收起。后台、收起和离页都会释放轮播视频并停止翻页。内置示例为 H.264 视频、AAC 音轨和 GIF 缩略图。

`SocialDemo` 接收 `id`。在 `MessageListDemoVC` 传入 `onOpenOrdinaryMessages` 进入消息选择页，省略时打开普通消息。`useSocialFeedback` 返回播放转场反馈的函数。

宿主将本地资源编号作为 `video` 和 `animation` 传给 `SocialDemo`，供朋友圈和九宫格演示使用。

[朋友圈](./src/Sections/basic-navigation/Moments.tsx)的评论框使用当前色表的 `keyboardAppearance`，以 `text`、`surface`、`muted` 分别显示输入文字、背景和占位文字。键盘发送键和页面发送按钮共用提交逻辑，纯空白不会发送。有效评论保留输入原文，追加到当前动态后清空并收起输入框。下拉刷新会重建示例动态。

[进阶消息入口](./src/Sections/feature-pages/MessageListDemo.tsx)按语言缓存消息配置，主题切换期间复用同一组消息。切换语言则重建演示数据。默认删除由[进阶消息列表](../JobsRNAdvancedMessageList/README.md#api)确认。

媒体网格、动态、头像、普通与进阶消息的按钮和读屏标签跟随应用语言。三种评论模式按[当前语言](./src/localizations.json)显示模式说明、回复、城市、相对时间和加载反馈。动态的示例正文、编号和预置评论在渲染时翻译，姓名和用户填写的评论保留原文。

## 五、<span id="dependencies">依赖与调用</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

调用方见[演示页分发](../../App/Demo.tsx)、[认证页反馈](../../App/Forms.tsx)。

[清单](./package.json)声明的运行依赖由宿主提供，包括[`@jobs-rn/advanced-message-list`](../JobsRNAdvancedMessageList/.官网/index.html) `1.0.0`、[`@jobs-rn/media-grid`](../JobsRNMediaGrid/.官网/index.html) `1.0.0`、[`@jobs-rn/shell`](../JobsRNShell/.官网/index.html) `1.0.0`、`@react-navigation/native ^7.0.0`、`expo-audio ~58.0.12`、`expo-image-picker ~58.0.10`、`expo-video ~58.0.14`、`react 19.3.0`、`react-native 0.88.1`、`react-native-safe-area-context ~5.11.1`。

## 六、<span id="architecture">架构</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart LR
    A["演示路由"] --> B["SocialDemo"]
    B --> C["头像、动态评论与消息页面"]
    C --> D["列表、三列媒体和编辑开关"]
```

## 七、<span id="flow">调用流程</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

```mermaid
flowchart TD
    A["下拉展开历史"] --> B["横向选择头像"]
    B --> C["上推采用或长按确认删除"]
    C --> D["回传选择结果"]
```

## 八、<span id="score">工程评分</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

> **77 / 100 分**。2026-12-26 按本仓 1.0.0 源码与接入条件评估，运行结果另见[资产盘点](<../../.项目相关报告/RN App 骨架资产盘点.md>)。

| 项目 | 得分 | 依据与失分原因 |
| --- | --- | --- |
| 接口 | 25 / 25 | 头像媒体和选区有独立类型，支持受控选择及默认历史。 |
| 接入 | 20 / 20 | 演示页分发按包名使用公开入口，示例与入参同源。 |
| 维护 | 15 / 15 | 包清单、用法、架构图、流程图和验收步骤齐备。 |
| 复用条件 | 17 / 25 | 可单独使用头像组件。整组示例仍依赖导航、媒体权限、样例资源和外壳。 |
| 真机证据 | 0 / 15 | 待验。展开混合图文和视频头像，切后台再返回，检查静音、翻页、确认删除和选中回传。 |

## 九、<span id="validation">验收</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

在根目录核对本包与官网，依赖解析失败时先检查工作区软链接、锁文件及宿主版本。

```shell
npm run check:packages -- @jobs-rn/social
npm run test:packages
npm run check:sites
```

2026-12-28 九宫格编辑模式默认开启。使用 [ThemedSwitch](../JobsRNShell/README.md#api) 显示当前主题的开关颜色，退出页面后释放编辑状态。控件配色见[主题回归](../../Tests/runtime-ui.test.mjs)。

2026-12-26 在 [**MacOS**](https://www.apple.com/macos/) 27.3.1 arm64、Node.js 26.15.1 运行[本包用例](../../Tests/runtime-catalog.test.mjs)，2 项通过，失败与跳过均为 0。覆盖普通与进阶消息分发、媒体编号传递和第三组交互词库。原生视图及子页使用替身。

打开朋友圈评论框，输入草稿后在同一页面切换明暗，检查草稿、键盘和发送键。分别用键盘和页面按钮发送，核对每次只追加一条评论。再测试纯空白提交与下拉刷新。

包内可运行 `npm run typecheck`。源码或依赖变化后，在目标设备复测以下场景，单独记录平台、失败与跳过项。展开混合图文和视频头像，切后台再返回，检查静音、翻页、确认删除和选中回传。

<!-- jobs-rn:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
