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
  const shot = async (name) => {
    if (process.env.RIDGE_SHOTS)
      await p.screenshot({
        path: process.env.RIDGE_SHOTS + "/" + name + ".png",
      });
  };
  const wait = async (css, pattern, timeout = 25000) =>
    p.locator(css).filter({ hasText: pattern }).waitFor({ timeout });
  const act = (key) =>
    p.locator('[data-order="' + key + '"]').click({ timeout: 6000 });
  await p.goto(url);
  await wait("#start", /Start skirmish/);
  assert(
    await p.evaluate(
      () => crossOriginIsolated && typeof SharedArrayBuffer === "function",
    ),
  );
  await shot("briefing");
  await p.click("#start");
  await wait("#label", /DOZER/);
  await p.keyboard.press("Space");
  await wait("#title", /PAUSED/);
  await p.click("#start");
  await act("build");
  await p.mouse.click(539, 346);
  await wait("#notice", /blocked/);
  await p.mouse.click(861, 404);
  await wait("#notice", /ordered/);
  await shot("build");
  await wait("#notice", /Factory ready/);
  await p.mouse.click(861, 390);
  await wait("#label", /FACTORY/);
  for (let i = 0; i < 2; i++) {
    await act("train2");
    await wait("#info", /Training/);
    await wait("#info", /Ready/);
  }
  await p.keyboard.press("f");
  await wait("#label", /4 SELECTED/);
  await shot("formation");
  await act("rush");
  await wait("#intel", /Red HQ +[1-9]\d%/, 45000);
  await shot("engagement");
  await wait("#title", /VICTORY/, 45000);
  await shot("victory");
  console.log("Victory via UI", await p.locator("#objective").innerText());
  await p.click("#start");
  await wait("#label", /DOZER/);
  await wait("#title", /DEFEAT/, 180000);
  console.log(
    "Defeat after restart",
    await p.locator("#objective").innerText(),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
