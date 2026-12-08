using Android.App;
using Android.Content.PM;
using Android.OS;
using AndroidWebView = Android.Webkit.WebView;

namespace MauiApp1
{
    // Android 启动入口：桌面点击应用图标后，系统首先创建这个 Activity。
    // 这里只增加 Debug 构建下的 WebView 调试能力，不改变游戏的页面和业务逻辑。
    [Activity(Theme = "@style/Maui.SplashTheme", MainLauncher = true, LaunchMode = LaunchMode.SingleTop, ConfigurationChanges = ConfigChanges.ScreenSize | ConfigChanges.Orientation | ConfigChanges.UiMode | ConfigChanges.ScreenLayout | ConfigChanges.SmallestScreenSize | ConfigChanges.Density)]
    public class MainActivity : MauiAppCompatActivity
    {
#if DEBUG
        protected override void OnCreate(Bundle? savedInstanceState)
        {
            // 开启 WebView 内容调试后，Appium/UiAutomator2 才能发现 WEBVIEW 上下文，
            // 进而定位 game.html 中的 #btnLeft、#btnRight 并读取只读状态。
            AndroidWebView.SetWebContentsDebuggingEnabled(true);

            // 必须先启用调试，再交给 MAUI 基类创建页面和 WebView，
            // 避免 WebView 已经创建后才设置开关导致调试上下文不可用。
            base.OnCreate(savedInstanceState);
        }
#endif
    }
}
