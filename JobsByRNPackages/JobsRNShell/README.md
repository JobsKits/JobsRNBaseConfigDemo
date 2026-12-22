# JobsRNShell

## 🔥 <span id="前言">前言</span>

> 当前总行数：2（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-rn/shell` 提供主题、语言、偏好存储、公共导航、目录行和浮层。应用根使用 `PreferencesProvider`，页面通过 `useEnvironment()` 读取当前有效颜色及语言。AsyncStorage 使用 `jobs.rn.preferences.v1`，首次运行时应用默认设置。
