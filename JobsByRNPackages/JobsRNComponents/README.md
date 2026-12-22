# JobsRNComponents

## 🔥 <span id="前言">前言</span>

> 当前总行数：5（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-rn/components` 导出共用控件、`ComponentDemo` 和 `supportsComponentDemo`。交互覆盖计时、搜索、控件状态、滚轮、手势、刷新、浮层、表格、列表与富文本。冻结表格使用固定行列布局。XLSX 页面读取系统文件，只读预览工作表数据。

## 双风格认证

```tsx
import { JobsAuthDoor, type JobsAuthError, type JobsAuthSubmit, type JobsAuthSuggestion } from '@jobs-rn/components';
```

传入主题 `colors`、翻译函数 `t`、`variant` 和 `submit`。组件处理登录、注册和找回模式切换、密码显隐、聚焦含值时的清除入口、用户名和新密码校验。注册和找回均校验两次输入，新密码最低长度默认 4，可由 `minimumPasswordLength` 调整。

宿主的 `submit` 接收模式、用户名、密码和记住密码的选择。成功时返回 `undefined`，失败时返回包含字段和提示文案的 `JobsAuthError`。可传入 `suggestions` 提供已成功登录的账号、`onRememberChange` 响应凭据保存选择和 `onModeFeedback` 播放切换反馈。Demo 的账号、登录记录和密码只在当前页面的内存中使用。组件不存储密码或调用后台账号接口。
