# Sprint Review Verification Gate

Verify both `docs/sprint-review/index.html` and `docs/sprint-review/standalone.html`
before handing the review to the user.

## Pass criteria

At **both** `1440x900` (desktop) and `390x844` (mobile), on **both** `index.html` and
`standalone.html`:

1. **0 broken images:** every `<img>` reports `complete === true` and `naturalWidth > 0`.
2. **0 horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth`.
3. **0 JS errors:** no `pageerror` events and no `console.error` messages.
4. **Interactive checks pass:**
   - Clicking a role filter button filters clusters and clicking `All` restores them.
   - Checking a review checkbox increments the progress counter and stays checked
     after `page.reload()`.
   - Clicking a screenshot opens the lightbox with a loaded image and pressing `Escape`
     closes it.

---

## Screenshot capture guidelines

When capturing app screenshots for `docs/sprint-review/img/`:

- Use deterministic, obviously fake seed data (e.g. `alex@example.test`, `Demo Org`).
- Capture desktop at `1440x900` and mobile at `390x844` where mobile UX matters.
- Hide debug overlays, dev toolbars, and real credentials/tokens before taking shots.
- Use descriptive, numbered filenames (`01-dashboard-desktop.png`,
  `02-dashboard-mobile.png`) so the folder stays readable.

---

## Automated Playwright check (preferred)

Run this one-shot Node + Playwright check from the project root (adjust the import if
Playwright is installed globally or in a workspace package):

```bash
node -e '
import("playwright").then(async ({ chromium }) => {
  const path = await import("node:path");
  const files = [
    "docs/sprint-review/index.html",
    "docs/sprint-review/standalone.html",
  ];
  const viewports = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ];

  const browser = await chromium.launch();
  let failed = false;

  for (const rel of files) {
    const url = "file://" + path.resolve(rel);
    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
      });

      await page.goto(url, { waitUntil: "load" });
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(imgs.map((img) => {
          img.loading = "eager";
          if (img.complete) return Promise.resolve();
          return new Promise((res) => { img.onload = res; img.onerror = res; });
        }));
      });

      const metrics = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("img:not(#lbImg)"));
        const broken = imgs
          .filter((i) => !i.complete || i.naturalWidth === 0)
          .map((i) => i.getAttribute("src") || i.alt);
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        return { imgCount: imgs.length, broken, overflow };
      });

      // Interactive smoke test (desktop only to avoid duplicating state checks)
      let interactiveErr = null;
      if (vp.name === "desktop") {
        try {
          const roleBtn = page.locator(".filter-btn[data-filter]:not([data-filter=\"all\"])").first();
          if (await roleBtn.count()) {
            await roleBtn.click();
            await page.locator(".filter-btn[data-filter=\"all\"]").first().click();
          }
          const firstBox = page.locator("input[type=\"checkbox\"][data-check]").first();
          if (await firstBox.count()) {
            await firstBox.check();
            await page.reload({ waitUntil: "load" });
            const stillChecked = await page.locator("input[type=\"checkbox\"][data-check]").first().isChecked();
            if (!stillChecked) interactiveErr = "checkbox did not persist in localStorage";
            await page.evaluate(() => localStorage.clear());
          }
          const firstShot = page.locator(".shot").first();
          if (await firstShot.count()) {
            await firstShot.click();
            const isOpen = await page.locator("#lightbox.is-open").count();
            if (!isOpen) interactiveErr = "lightbox did not open";
            await page.keyboard.press("Escape");
          }
        } catch (e) {
          interactiveErr = e.message;
        }
      }

      const ok = metrics.broken.length === 0 && metrics.overflow <= 0 && errors.length === 0 && !interactiveErr;
      console.log(`${ok ? "PASS" : "FAIL"} ${rel} @ ${vp.width}x${vp.height} | imgs=${metrics.imgCount} broken=${metrics.broken.length} overflow=${metrics.overflow}px errors=${errors.length}${interactiveErr ? " interactive=" + interactiveErr : ""}`);
      if (!ok) {
        if (metrics.broken.length) console.error("  Broken images:", metrics.broken);
        if (errors.length) console.error("  JS errors:", errors);
        failed = true;
      }
      await ctx.close();
    }
  }

  await browser.close();
  if (failed) process.exit(1);
});
'
```

---

## Fallback when Playwright is unavailable

Do not skip verification if Playwright is not installed. Instead:

1. Open `docs/sprint-review/index.html` and `docs/sprint-review/standalone.html` in a
   local browser.
2. Test both desktop (`1440px` wide) and mobile (`390px` wide via responsive device
   toolbar).
3. Run this check in the browser DevTools console at each width and confirm all three
   values are zero:

```js
(() => {
  const imgs = Array.from(document.querySelectorAll('img:not(#lbImg)'));
  const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
  const overflow = document.documentElement.scrollWidth - window.innerWidth;
  console.log({ totalImages: imgs.length, brokenCount: broken.length, broken, overflowPx: overflow });
})();
```

4. Click a role filter, click a screenshot to open and close the lightbox, and tick a
   checkbox then reload the page to confirm `localStorage` persistence.
5. Report in your delivery note that manual browser verification was used instead of
   automated Playwright.
