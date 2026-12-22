# @jobs-rn/media-grid

![Jobs出品，必属精品](https://picsum.photos/1500/400)

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：14（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

项目内随源码分发的私有包。打开「基础功能与导航容器」可分别测试「九宫格」和「朋友圈」。两个 Demo 使用 `Assets/welcome.mp4` 中的本地开屏视频。 [九宫格 Demo](../JobsRNSocial/src/Sections/basic-navigation/MediaGridDemo.tsx) · [朋友圈](../JobsRNSocial/src/Sections/basic-navigation/Moments.tsx)

## 一、<span id="setup">接入方式</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

~~~tsx
import { JobsMediaGrid, type MediaGridItem } from '@jobs-rn/media-grid';
import { useState } from 'react';

export function Editor() {
  const [items, setItems] = useState<MediaGridItem[]>([]);
  return <JobsMediaGrid items={items} editing onChange={setItems} />;
}
~~~

`MediaGridItem` 的 `id` 支持数字或字符串，图像可传 `image` 或 `uri`，视频传 `video`，可同时提供图片封面。`editing` 默认为关闭。宿主提供 `onChange` 更新编辑结果。包沿用 `@jobs-rn/shell` 的语言、主题与照片来源菜单。

## 二、<span id="behavior">交互和平台限制</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 三列最多 9 项。编辑模式末尾显示添加格，长按振动后拖动换位或移入删除区。只读模式点按或长按打开黑底横滑预览，支持图片双指缩放、上下拖动退出、页码指示和视频默认静音。
- 相机与相册使用 Expo Image Picker，需宿主配置相应权限。视频使用 Expo Video。添加后的资源 URI 由系统选择器提供，需要持久化时由宿主复制并管理，Demo 数据只保留在当前页面。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
