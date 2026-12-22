# JobsRNSocial

## 🔥 <span id="前言">前言</span>

> 当前总行数：5（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-rn/social` 导出 `SocialDemo` 和 `supportsSocialDemo`，承载消息详情、编辑、评论、图文动态和头像轮播。样例来自 Swift UIKit Demo，交互状态位于当前页面或当前进程。

## 下拉头像为轮播图

```tsx
import { JobsAvatarHistory, type JobsAvatarItem, type JobsAvatarSelection } from '@jobs-rn/social';
```

在 `@jobs-rn/shell` 的环境 Provider 下渲染组件。宿主按 ID 提供 `media: Record<string, JobsAvatarItem>`，并用 `initialCurrent`、`initialHistory` 传入当前头像和历史默认值。头像含图标、颜色和标题，可附 GIF 缩略图和视频源。可传入 `selection` 与 `onSelectionChange` 同步选中头像及历史删除结果。点圆形头像触发 `onEdit`，Demo 复用 `PhotoSourceSheet`，从相册或相机选中照片后更新头像。导入和持久化由宿主管理，Demo 只保留当前页面会话。

下拉超过 83 点展开，横滑查看历史，上推采用所选头像，长按历史页可确认删除。纯图片默认每五秒翻页，可通过 `allowsAutomaticPaging` 关闭。数据源含视频时暂停自动翻页，当前视频页默认静音，右上角可开关声音，首帧或缓冲等待时画面中央显示转圈。宿主把导航焦点传给 `visible` 后，离页时组件收起。后台、收起和离页都会释放轮播视频并停止翻页。内置示例为 H.264 视频、AAC 音轨和 GIF 缩略图。
