const PACKAGE_NAME = "com.companyname.mauiapp1";

async function switchToNative() {
  try {
    await browser.switchContext("NATIVE_APP");
  } catch (error) {
    // The session can already be in the native context.
  }
}

async function switchToWebView() {
  await switchToNative();
  await browser.pause(1000);

  await browser.waitUntil(
    async () => {
      const contexts = await browser.getContexts();
      return contexts.some((context) => String(context).includes("WEBVIEW"));
    },
    {
      timeout: 30000,
      interval: 500,
      timeoutMsg: "No WEBVIEW context became available."
    }
  );

  const contexts = await browser.getContexts();
  const webViewContext = contexts.find((context) =>
    String(context).includes("WEBVIEW")
  );

  if (!webViewContext) {
    throw new Error(`WEBVIEW context not found: ${JSON.stringify(contexts)}`);
  }

  await browser.switchContext(webViewContext);
  await browser.waitUntil(
    async () =>
      browser
        .executeScript('return typeof window.__catchTheBallState === "function";', [])
        .catch(() => false),
    {
      timeout: 20000,
      interval: 300,
      timeoutMsg: "The game state hook was not available in the WebView."
    }
  );
}

async function getGameState() {
  return browser.executeScript("return window.__catchTheBallState();", []);
}

async function getElement(selector) {
  const element = await browser.$(selector);
  await element.waitForDisplayed({ timeout: 5000 });
  return element;
}

async function tap(selector) {
  const element = await getElement(selector);
  await element.click();
  await browser.pause(40);
}

async function tapMany(selector, count) {
  for (let index = 0; index < count; index += 1) {
    await tap(selector);
  }
}

async function movePaddleTo(targetX) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const state = await getGameState();
    const difference = targetX - state.paddleX;

    if (Math.abs(difference) <= 15) {
      return getGameState();
    }

    await tap(difference < 0 ? "#btnLeft" : "#btnRight");
  }

  return getGameState();
}

async function alignPaddleWithBall() {
  const state = await getGameState();
  const targetX = Math.max(0, Math.min(300, Math.round(state.ballX - 50)));
  return movePaddleTo(targetX);
}

async function waitForScore(predicate, timeout = 8000) {
  await browser.waitUntil(
    async () => predicate((await getGameState()).score),
    {
      timeout,
      interval: 200,
      timeoutMsg: "The expected score transition did not occur."
    }
  );
}

async function backgroundAndResume(seconds = 2) {
  await switchToNative();
  await browser.execute("mobile: backgroundApp", { seconds });
  await browser.pause(500);
  await switchToWebView();
}

async function terminateAndRelaunch() {
  await switchToNative();
  await browser.terminateApp(PACKAGE_NAME);
  await browser.pause(1000);
  await browser.activateApp(PACKAGE_NAME);
  await browser.pause(1500);
  await switchToWebView();
}

module.exports = {
  PACKAGE_NAME,
  alignPaddleWithBall,
  backgroundAndResume,
  getGameState,
  getElement,
  movePaddleTo,
  switchToNative,
  switchToWebView,
  tap,
  tapMany,
  terminateAndRelaunch,
  waitForScore
};
