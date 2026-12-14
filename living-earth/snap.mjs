import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1280, height: 800 },
      hasTouch: true,
    });
    let errors = [];
    p.on("pageerror", (e) => errors.push(e));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.addInitScript(() => {
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = (f) =>
        raf((t) => {
          if (!window.freeze) {
            window.freeze = true;
            f(t);
          } else
            window.resumeFrame = () => {
              window.freeze = false;
              window.requestAnimationFrame(f);
            };
        });
    });
    await p.goto(process.env.URL || "http://localhost:3000");
    await p.waitForSelector("#mini", { state: "attached" });
    await p.waitForFunction(() => !!window.resumeFrame, null, { polling: 100 });
    await p.screenshot({
      path: mobile ? "/tmp/mobile.jpg" : "/tmp/view.jpg",
      quality: 92,
    });
    console.log("captured", mobile, errors);
    const tap = async (id) =>
      p
        .locator('[data-id="' + id + '"]:visible')
        .first()
        .tap({ force: true });
    await tap("0");
    await tap("Build");
    await tap("build-House");
    assert.ok(await p.locator("#order").isVisible());
    await tap("close");
    await tap("People");
    await tap("p0");
    await tap("follow");
    await p.evaluate(() => window.resumeFrame());
    await p.waitForTimeout(800);
    if (!mobile) await p.screenshot({ path: "/tmp/close.jpg" });
    await tap("Settings");
    await tap("save");
    assert.ok(await p.evaluate(() => !!localStorage.earth));
    for (let n of [1, 2, 5, 20]) {
      await tap(n);
      assert.match(
        await p.locator('[data-id="' + n + '"]').getAttribute("class"),
        /active/,
      );
    }
    assert.deepEqual(errors, []);
    console.log("passed", mobile);
    await p.close();
  }
} finally {
  await browser.close();
}
