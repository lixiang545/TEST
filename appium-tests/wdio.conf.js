const fs = require("node:fs");
const path = require("node:path");

const artifactsDir = path.join(__dirname, "artifacts");
const screenshotsDir = path.join(artifactsDir, "screenshots");
const junitDir = path.join(artifactsDir, "junit");
const apkPath = process.env.APK_PATH;

for (const directory of [artifactsDir, screenshotsDir, junitDir]) {
  fs.mkdirSync(directory, { recursive: true });
}

if (!apkPath) {
  throw new Error("APK_PATH is required. Set it to the Debug APK before running the tests.");
}

exports.config = {
  runner: "local",
  specs: ["./test/specs/**/*.e2e.js"],
  maxInstances: 1,
  hostname: "127.0.0.1",
  port: 4723,
  path: "/",
  capabilities: [
    {
      platformName: "Android",
      "appium:automationName": "UiAutomator2",
      "appium:deviceName": process.env.ANDROID_DEVICE_NAME || "Android Emulator",
      "appium:platformVersion": process.env.ANDROID_PLATFORM_VERSION || "15",
      "appium:app": apkPath,
      "appium:appPackage": "com.companyname.mauiapp1",
      "appium:appActivity": "crc64e632a077a20c694c.MainActivity",
      "appium:appWaitActivity": "*",
      "appium:noReset": true,
      "appium:fullReset": false,
      "appium:autoGrantPermissions": true,
      "appium:newCommandTimeout": 180,
      "appium:uiautomator2ServerLaunchTimeout": 120000
    }
  ],
  services: [
    [
      "appium",
      {
        args: {
          address: "127.0.0.1",
          port: 4723,
          basePath: "/"
        },
        logPath: path.join(artifactsDir, "appium.log")
      }
    ]
  ],
  logLevel: "info",
  waitforTimeout: 10000,
  connectionRetryTimeout: 180000,
  connectionRetryCount: 2,
  framework: "mocha",
  reporters: [
    "spec",
    [
      "junit",
      {
        outputDir: junitDir,
        outputFileFormat: (options) => `wdio-${options.cid}.xml`,
        addFileAttribute: true
      }
    ]
  ],
  mochaOpts: {
    timeout: 120000
  },
  afterTest: async function (test, context, result) {
    if (!result.error) {
      return;
    }

    const safeName = test.title.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "");
    const screenshotPath = path.join(
      screenshotsDir,
      `${safeName || "failed_test"}-${Date.now()}.png`
    );

    try {
      await browser.saveScreenshot(screenshotPath);
    } catch (error) {
      console.error(`Could not save failure screenshot: ${error.message}`);
    }
  }
};
