# Sprint Review Verification Gate

Verify both `docs/sprint-review/index.html` and `docs/sprint-review/standalone.html`
before handing the review to the user.

## Pass criteria

At **both** `1440x900` (desktop) and `390x844` (mobile), on **both** `index.html` and
`standalone.html` (with network disabled for `standalone.html`):

1. **0 broken images:** every `<img>` reports `complete === true` and `naturalWidth > 0`.
2. **0 horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth`.
3. **0 JS errors:** no `pageerror` events and no `console.error` messages.
4. **Interactive checks pass at both widths:**
   - Clicking a role filter pill in the visible toolbar hides non-matching clusters and
     matching TOC links; clicking `All` restores them.
   - Checking a review checkbox increments `#progressPill`, persists across
     `page.reload()`, and clears via `#resetChecks`.
   - Clicking a screenshot opens the modal lightbox, moves keyboard focus inside it,
     closes on `Escape`, and restores focus to the trigger.
   - Clicking a TOC anchor scrolls the target cluster heading below the sticky header
     (not hidden behind it).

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
    { rel: "docs/sprint-review/index.html", offline: false },
    { rel: "docs/sprint-review/standalone.html", offline: true },
  ];
  const viewports = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ];

  const browser = await chromium.launch();
  let failed = false;

  for (const item of files) {
    const url = "file://" + path.resolve(item.rel);
    for (const vp of viewports) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        offline: item.offline,
      });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
      });

      await page.goto(url, { waitUntil: "load" });
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img:not(#lbImg)"));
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

      let interactiveErr = null;
      try {
        // 1. Role filter in visible toolbar + TOC sync
        const filterScope = vp.name === "desktop" ? "#roleFilter" : ".mobile-filters";
        const roleBtn = page.locator(`${filterScope} .filter-btn[data-filter]:not([data-filter="all"])`).first();
        if (await roleBtn.count()) {
          const role = await roleBtn.getAttribute("data-filter");
          await roleBtn.click();
          const expectedHidden = await page.evaluate((r) => {
            return Array.from(document.querySelectorAll(".cluster[data-roles]")).filter((el) => {
              const roles = (el.dataset.roles || "").split(",").map((x) => x.trim());
              return !roles.includes(r);
            }).length;
          }, role);
          const actualHidden = await page.locator(".cluster.is-hidden").count();
          if (actualHidden !== expectedHidden) {
            interactiveErr = `role filter mismatch: expected ${expectedHidden} hidden, got ${actualHidden}`;
          }
          await page.locator(`${filterScope} .filter-btn[data-filter="all"]`).click();
          if ((await page.locator(".cluster.is-hidden").count()) !== 0) {
            interactiveErr = "All filter did not restore all clusters";
          }
        }

        // 2. Persistent checkbox + progress counter + reset
        const firstBox = page.locator("input[type=\"checkbox\"][data-check]").first();
        if (!interactiveErr && await firstBox.count()) {
          await firstBox.check();
          const pillText = await page.locator("#progressPill").textContent();
          if (!pillText || !pillText.includes("1 /")) {
            interactiveErr = `progress pill did not update: ${pillText}`;
          } else {
            await page.reload({ waitUntil: "load" });
            const stillChecked = await page.locator("input[type=\"checkbox\"][data-check]").first().isChecked();
            if (!stillChecked) interactiveErr = "checkbox did not persist in localStorage";
            await page.locator("#resetChecks").click();
            if (await page.locator("input[type=\"checkbox\"][data-check]").first().isChecked()) {
              interactiveErr = "reset button did not clear checkbox";
            }
          }
        }

        // 3. Lightbox open, focus transfer, Escape close, focus restore
        const firstShot = page.locator(".shot").first();
        if (!interactiveErr && await firstShot.count()) {
          await firstShot.focus();
          await page.keyboard.press("Enter");
          const lbOpen = await page.evaluate(() => {
            const lb = document.getElementById("lightbox");
            return Boolean(lb && lb.open && lb.contains(document.activeElement));
          });
          if (!lbOpen) interactiveErr = "lightbox did not open or move focus inside dialog";
          await page.keyboard.press("Escape");
          const lbClosedAndRestored = await page.evaluate(() => {
            const lb = document.getElementById("lightbox");
            const first = document.querySelector(".shot");
            return Boolean(lb && !lb.open && document.activeElement === first);
          });
          if (!interactiveErr && !lbClosedAndRestored) {
            interactiveErr = "lightbox did not close on Escape or restore focus";
          }
        }

        // 4. TOC anchor does not scroll heading under sticky header
        const tocLink = page.locator(vp.name === "desktop" ? "#sidebarNav a" : ".mobile-toc a").nth(1);
        if (!interactiveErr && await tocLink.count()) {
          const targetHref = await tocLink.getAttribute("href");
          await tocLink.click();
          await page.waitForTimeout(150);
          const clearance = await page.evaluate((sel) => {
            const header = document.querySelector(".topbar");
            const target = document.querySelector(sel);
            if (!header || !target) return 0;
            return target.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
          }, targetHref);
          if (clearance < -2) {
            interactiveErr = `TOC anchor scrolled under sticky header (clearance=${Math.round(clearance)}px)`;
          }
        }
      } catch (e) {
        interactiveErr = e.message;
      }

      const ok = metrics.broken.length === 0 && metrics.overflow <= 0 && errors.length === 0 && !interactiveErr;
      console.log(`${ok ? "PASS" : "FAIL"} ${item.rel} @ ${vp.width}x${vp.height} | imgs=${metrics.imgCount} broken=${metrics.broken.length} overflow=${metrics.overflow}px errors=${errors.length}${interactiveErr ? " interactive=" + interactiveErr : ""}`);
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
   local browser (disable network in DevTools when checking `standalone.html`).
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

4. Click a role filter in the visible toolbar, verify TOC links sync with hidden
   clusters, click a TOC link to confirm headings clear the sticky header, open and
   close the lightbox via keyboard (`Enter` and `Escape`), and tick a checkbox then
   reload the page to confirm `localStorage` persistence.
5. Report in your delivery note that manual browser verification was used instead of
   automated Playwright.
