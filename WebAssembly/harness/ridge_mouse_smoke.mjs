// SPDX-License-Identifier: GPL-3.0-or-later
// Run against the packaged site served on localhost or its public deployment.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = process.argv[2];
assert(
  url?.endsWith("/ridge.html"),
  "Supply a complete URL ending with /ridge.html",
);
const browser = await chromium.launch({
  channel: process.env.RIDGE_BROWSER || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 830 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.setDefaultTimeout(7000);
  const m = p.mouse,
    right = { button: "right" },
    middle = { button: "middle" };
  const label = (text) =>
    p.locator("#label").filter({ hasText: text }).waitFor();
  const info = (text) => p.locator("#info").filter({ hasText: text }).waitFor();
  const intent = (type) =>
    p.locator('#field[data-intent="' + type + '"]').waitFor();
  const drag = async (x, y, x2, y2, options = {}) => {
    await m.move(x, y);
    await m.down(options);
    await m.move(x2, y2, { steps: 4 });
    await m.up(options);
  };
  await p.goto(url);
  await p.locator("#start:enabled").waitFor({ timeout: 30000 });
  assert.equal(await p.inputValue("#layout"), "classic");
  await p.click("#start");
  await label("DOZER");
  await p.click('[data-order="build"]');
  await m.move(539, 346);
  await intent("invalid");
  await m.move(861, 404);
  await intent("build");
  await m.click(861, 404, right);
  await label("DOZER");
  await m.click(861, 404, right);
  await label("FIELD COMMAND");
  await m.click(539, 346);
  await label("COMMAND CENTER");
  await m.click(940, 404);
  await info("Rally point set");
  await m.dblclick(741, 210);
  await label("2 SELECTED");
  await p.keyboard.down("Shift");
  await m.click(760, 275);
  await p.keyboard.up("Shift");
  await label("HEAVY ARMOR");
  await drag(665, 132, 818, 315);
  await label("2 SELECTED");
  await drag(955, 360, 1040, 435);
  await label("2 SELECTED");
  await p.keyboard.press("Control+1");
  await m.click(930, 430, right);
  await label("FIELD COMMAND");
  await p.keyboard.press("1");
  await label("2 SELECTED");
  await m.move(900, 400);
  await intent("move");
  await m.click(900, 400);
  await info("Moving");
  await p.keyboard.press("x");
  await info("Ready");
  // Read the rendered camera outline, independent of the simulation.
  const outline = () =>
    p.locator("#map").evaluate((map) => {
      const { data } = map
        .getContext("2d")
        .getImageData(0, 0, map.width, map.height);
      const points = [];
      for (let i = 0; i < data.length; i += 4)
        if (
          data[i] > 245 &&
          data[i + 1] > 200 &&
          data[i + 1] < 230 &&
          data[i + 2] < 160
        )
          points.push(i / 4);
      return [
        Math.max(...points.map((i) => i % map.width)),
        Math.min(...points.map((i) => Math.floor(i / map.width))),
      ];
    });
  const before = await outline();
  await m.move(450, 300);
  await m.down(right);
  await m.move(515, 300);
  await intent("scroll");
  await p.waitForTimeout(250);
  const during = await outline();
  await p.waitForTimeout(350);
  await m.up(right);
  const after = await outline();
  assert(
    during[0] > before[0] && after[0] > during[0],
    JSON.stringify({ before, during, after }),
  );
  await label("2 SELECTED");
  await info("Ready");
  await drag(450, 300, 525, 300, middle);
  await p.waitForTimeout(300);
  assert.notDeepEqual(await outline(), after);
  await m.wheel(0, -250);
  await p.waitForTimeout(550);
  await m.click(525, 300, middle);
  await p.waitForTimeout(600);
  assert.deepEqual(await outline(), after);
  await p
    .locator("#map")
    .click({ button: "right", position: { x: 120, y: 56 } });
  await p.waitForTimeout(300);
  await info("Ready");
  assert((await outline())[0] > after[0]);
  await p.locator("#map").click({ position: { x: 85, y: 50 } });
  await info("Moving");
  await p.click("#pause");
  await p.selectOption("#layout", "alternate");
  await p.click("#restart");
  await label("DOZER");
  await m.click(940, 420);
  await label("FIELD COMMAND");
  await m.click(680, 389);
  await label("DOZER");
  await drag(450, 300, 465, 300, right);
  await label("DOZER");
  await info("Ready");
  await m.click(940, 430, right);
  await info("Moving");
  await p.keyboard.press("x");
  await info("Ready");
  await p.locator("#map").click({ position: { x: 110, y: 60 } });
  await info("Ready");
  await p
    .locator("#map")
    .click({ button: "right", position: { x: 85, y: 50 } });
  await info("Moving");
  await p.reload();
  await p.locator("#start:enabled").waitFor({ timeout: 30000 });
  assert.equal(await p.inputValue("#layout"), "alternate");
  assert.deepEqual(errors, []);
  console.log("Classic and alternate mouse checks passed");
} finally {
  await browser.close();
}
