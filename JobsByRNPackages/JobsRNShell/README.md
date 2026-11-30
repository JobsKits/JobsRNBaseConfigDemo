# JobsRNShell

`@jobs-rn/shell` 提供主题、语言、偏好存储、公共导航、目录行和浮层。应用根使用 `PreferencesProvider`，页面通过 `useEnvironment()` 读取当前有效颜色及语言。AsyncStorage 使用 `jobs.rn.preferences.v1`，首次运行时应用默认设置。
