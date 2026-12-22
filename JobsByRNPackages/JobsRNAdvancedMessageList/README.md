# JobsRNAdvancedMessageList

## 🔥 <span id="前言">前言</span>

> 当前总行数：20（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-rn/advanced-message-list` 是应用内私有 workspace。宿主传入消息数据和全局环境即可显示原生 `FlatList`，页面可内嵌，也可由宿主用原生 `Modal` 弹出。

## 一、<span id="usage">消息列表接入与交互</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```tsx
import { JobsAdvancedMessageItem, JobsAdvancedMessageList, JobsAdvancedMessageListConfig } from '@jobs-rn/advanced-message-list';

const rows = [
  new JobsAdvancedMessageItem('system-1')
    .byTitle('系统消息')
    .bySubtitle('消息预览')
    .byTime('09:30'),
];

const config = new JobsAdvancedMessageListConfig()
  .byItems(rows)
  .byListTitle('进阶系统消息页面')
  .byLayout({ kind: 'table' })
  .byShowsLayoutSwitcher();

<JobsAdvancedMessageList config={config} />;
```

- 消息使用稳定唯一 ID。默认按单列显示，可配置 `{ kind: 'grid', columns: 2 }`。同一页面切换布局保留当前选区和置顶。
- 使用 `byContent`、`byListCell`、`byGridCell` 或 `bySelectionView` 提供视图；省略时使用内置行、卡片与复选框。点按可用 `byTap` 接入。
- 从右向左滑动默认露出删除。用 `bySwipeActions` 替换动作，超出行宽的动作区域可横向滚动。长按默认提供置顶／取消置顶和删除，可用 `byAllowsContextMenu(false)` 关闭。
- 删除会打开确认面板。宿主可用 `byOnDelete` 返回实际获准移除的 ID，用 `byOnPinChange` 接收置顶变化。示例状态由当前组件会话持有。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
