# Catch the Ball Appium 测试工程

## 用途

- 启动 Debug APK。
- 等待应用直接进入唯一的 Game 页面。
- 切换到 WebView 上下文。
- 通过 `#btnLeft`、`#btnRight` 执行真实控件点击。
- 通过只读的 `window.__catchTheBallState()` 校验 Score 和球拍位置。
- 保存失败截图、JUnit 结果、Appium 日志和 logcat。

## 本地前置条件

- Node.js 22+
- Android SDK 与可用模拟器
- 已开启 WebView 调试的 Debug APK

## 运行

把 `.github`、`appium-tests` 复制到仓库根目录，把 `patch` 中的两个文件覆盖到源码对应位置并重新构建 Debug APK。

在 `appium-tests` 目录执行：

```text
npm install
npx appium driver install uiautomator2
APK_PATH=D:\path\to\CatchTheBall-universal.apk npm test
```

GitHub Actions 会自动完成依赖安装、APK 构建、模拟器启动和测试。产物位于 `appium-tests/artifacts`。

## 断言边界

自动测试覆盖启动、WebView、左右移动、左右边界、接球计分、漏接归零、快速点击、前后台恢复和冷启动。OEM 品牌伪装、界面可读性和按钮遮挡仍由雷电模拟器手工验证。
