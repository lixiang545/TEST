const assert = require("node:assert/strict");

const {
  alignPaddleWithBall,
  backgroundAndResume,
  getGameState,
  movePaddleTo,
  switchToWebView,
  tap,
  tapMany,
  terminateAndRelaunch,
  waitForScore
} = require("../helpers/game");

describe("Catch the Ball Android smoke regression", () => {
  before(async () => {
    await switchToWebView();
  });

  it("TC-A-02 launches directly into the game WebView", async () => {
    const state = await getGameState();

    assert.equal(state.canvasWidth, 400);
    assert.equal(state.canvasHeight, 600);
    assert.ok(Number.isFinite(state.ballX));
    assert.ok(Number.isFinite(state.ballY));
    assert.ok(Number.isFinite(state.paddleX));
    assert.ok(state.score >= 0);

    const left = await browser.$("#btnLeft");
    const right = await browser.$("#btnRight");
    assert.equal(await left.isDisplayed(), true);
    assert.equal(await right.isDisplayed(), true);
  });

  it("TC-A-03 clamps the paddle at both canvas boundaries", async () => {
    await tapMany("#btnLeft", 12);
    assert.equal((await getGameState()).paddleX, 0);

    await tapMany("#btnLeft", 3);
    assert.equal((await getGameState()).paddleX, 0);

    await tapMany("#btnRight", 12);
    assert.equal((await getGameState()).paddleX, 300);

    await tapMany("#btnRight", 3);
    assert.equal((await getGameState()).paddleX, 300);
  });

  it("TC-A-03 catches the ball, increments Score and resets after a miss", async () => {
    let caught = false;

    for (let attempt = 0; attempt < 3 && !caught; attempt += 1) {
      await alignPaddleWithBall();

      try {
        await waitForScore((score) => score > 0, 6000);
        caught = true;
      } catch (error) {
        // A previous ball may have been missed while the paddle was moving.
      }
    }

    assert.equal(caught, true, "The paddle never caught a ball.");

    const beforeMiss = await getGameState();
    assert.ok(beforeMiss.score >= 1);

    const targetX = beforeMiss.ballX < 200 ? 300 : 0;
    await movePaddleTo(targetX);
    await waitForScore((score) => score === 0, 9000);
    assert.equal((await getGameState()).score, 0);
  });

  it("TC-A-03 remains responsive after rapid taps", async () => {
    const before = await getGameState();

    await tapMany("#btnRight", 10);
    await browser.pause(1000);

    const afterRapid = await getGameState();
    assert.ok(afterRapid.paddleX >= 0 && afterRapid.paddleX <= 300);

    await tap("#btnLeft");
    const afterLeft = await getGameState();
    assert.notEqual(afterLeft.paddleX, afterRapid.paddleX);
    assert.ok(before.paddleX >= 0);
  });

  it("TC-A-04 recovers after a short background pause", async () => {
    const before = await getGameState();
    await backgroundAndResume(2);
    const after = await getGameState();

    assert.equal(after.canvasWidth, before.canvasWidth);
    assert.equal(after.canvasHeight, before.canvasHeight);
    assert.ok(after.score >= 0);

    await tap("#btnLeft");
    const afterTap = await getGameState();
    assert.ok(afterTap.paddleX >= 0 && afterTap.paddleX <= 300);
  });

  it("TC-A-04 cold relaunches into an operable game", async () => {
    await terminateAndRelaunch();
    const state = await getGameState();

    assert.ok(state.score >= 0);
    assert.equal(state.canvasWidth, 400);
    assert.equal(state.canvasHeight, 600);

    await tap("#btnRight");
    assert.ok((await getGameState()).paddleX >= 0);
  });
});
