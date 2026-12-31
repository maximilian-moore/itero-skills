---
name: sprint-review
description: >
  Generate an interactive visual HTML sprint review and feature walkthrough of what
  agents built. Optional companion skill for max-coding-workflow — use when the user
  asks for a visual review, sprint review, demo walkthrough, feature walkthrough, or
  milestone review of built work. Not mandatory for every PR. Clusters work by user-facing
  functionality (never by PR numbers or commits), includes verified desktop and mobile
  screenshots, role filters, click-to-zoom lightbox, persistent checklist progress, both
  index.html + img/ and self-contained standalone.html outputs, and a Playwright
  verification gate at 1440px and 390px.
---

# Interactive Visual Sprint Review

An **optional** skill for generating a clean, interactive HTML walkthrough so a
non-developer or stakeholder can inspect what agents built without reading pull
requests, diffs, or commit logs.

---

## When to invoke (and when not to)

**Use this skill when:**
- The user asks for a visual review, sprint review, demo walkthrough, or overview of
  recently built features.
- Several backlog items have shipped and the user wants one unified place to inspect
  screens and test flows before a pilot, release, or next milestone.

**Do not use this skill when:**
- Closing a routine single PR (use the normal human acceptance test in `/checkpoint`
  instead). This skill is optional, not mandatory for every PR.

---

## Guardrails

### 1. Security and privacy (non-negotiable)
- **Never include secrets or real personal data:** no API keys, tokens, passwords,
  session cookies, real email addresses, phone numbers, home addresses, bank details,
  or real customer screenshots.
- **No private or internal URLs by default:** never put Tailscale hostnames, LAN IPs,
  VPN URLs, or private admin links into the generated review unless the user explicitly
  scopes the output to a private target.
- **Use obvious placeholders and fake seed data:** e.g. `https://app.example.test`,
  `alex@example.test`, `Demo Workspace`, and a local command reference instead of a
  literal demo password.
- **Public repositories:** treat any review committed to a public repo as public —
  placeholders only, synthetic demo data only, zero internal hostnames.

### 2. Cluster by feature, never by engineering units
- Group built work into **user-facing feature clusters** (how people actually use the
  product), ordered along the user journey (for example: Access & Setup, Core Flow,
  Collaboration, Reporting, Operations).
- **Never** organize chapters by PR numbers (`PR #42`), commit hashes, branch names,
  backlog IDs alone, or internal milestone codes.
- Aim for **3 to 8 clusters**. Add an optional **Open Gates / Before Launch** section
  at the end for remaining manual decisions, external checks, or known blockers.

### 3. Required fields per feature cluster
Every feature cluster card must include all five elements:

1. **Who uses it** — user roles in plain language, matching the page's role filter pills.
2. **Where to find it** — exact UI navigation path (menu, button, tab), route path
   (e.g. `/settings`), and a live test URL placeholder (or scoped private test URL if
   explicitly requested).
3. **How it works** — plain-language bullets explaining user-visible behavior with no
   engineering jargon. Note any feature flags or off-by-default toggles in a callout.
4. **Verified screenshots** — real screenshots captured from the running app (desktop
   at `1440x900` and mobile at `390x844` where relevant). Never fabricate or reuse
   outdated mockups as verified screenshots.
5. **Interactive "Try it on test" checklist** — short, checkable verification steps so
   the reviewer can confirm each flow live.

### 4. Interactive experience (all built into the template)
Start from `assets/sprint-review-template.html`. Keep all of these working:
- Clean, high-contrast **light theme** with responsive desktop and mobile layouts.
- **Role filter pills** (`All` + the project's roles) available on both desktop and
  mobile, showing only matching clusters.
- **Click-to-zoom lightbox** with Prev/Next controls, image counter, caption, backdrop
  click to close, and keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`).
- **Persistent `localStorage` checkboxes** using a project-specific storage key
  (e.g. `myproject_sprint_review_v1`) so progress survives reloads and never collides
  with other reviews.
- **Live progress counter** (`Checked: X / Y`) in the sticky top bar.
- **Quick navigation:** sticky desktop sidebar TOC with scroll-spy active state, plus a
  horizontal scrollable TOC strip on mobile.

### 5. Dual output format (both required)
Always produce **both** outputs in `docs/sprint-review/`:

1. **`docs/sprint-review/index.html` + `docs/sprint-review/img/*.png`** — standard
   multi-file layout for repo browsing, diffing, or local web serving.
2. **`docs/sprint-review/standalone.html`** — single self-contained HTML file with
   every local image embedded as a base64 `data:` URI and zero external asset
   dependencies, ready to open offline on a laptop or phone.

Build `standalone.html` from `index.html` using `scripts/build-standalone.mjs`
(zero external dependencies, Node built-ins only):

```bash
node <path-to-skill>/scripts/build-standalone.mjs \
  --input docs/sprint-review/index.html \
  --output docs/sprint-review/standalone.html
```

### 6. Verification gate (1440px and 390px)
Before delivering the review, run the verification gate in `references/verification.md`
against **both** `docs/sprint-review/index.html` and `docs/sprint-review/standalone.html`
at desktop (`1440x900`) and mobile (`390x844`):

- **0 broken images** (`img.complete && img.naturalWidth > 0` for every image)
- **0 horizontal overflow** (`document.documentElement.scrollWidth <= window.innerWidth`)
- **0 JS console errors or uncaught page errors**
- Interactive checks pass: role filter hides/shows clusters, checkboxes update the
  progress counter and persist across reload, and the lightbox opens and closes.

Do not skip this gate. If Playwright is unavailable in the current environment, use the
documented fallback in `references/verification.md`.

---

## Step-by-step workflow

1. **Confirm scope and privacy boundary.**
   Identify which shipped features belong in this review (from `project-status.md`,
   `backlog.md`, and recent merged work). Confirm whether the output is for a public
   repo (placeholders only) or an explicitly scoped private test environment.

2. **Group into feature clusters.**
   Draft 3 to 8 feature clusters ordered by user journey, assign the user roles for
   each cluster, and list the exact desktop (`1440x900`) and mobile (`390x844`)
   screenshots needed.

3. **Capture verified screenshots.**
   Run the app against clean demo/seed data (no real user data, no secrets). Save
   numbered screenshots to `docs/sprint-review/img/` (for example
   `01-access-setup-desktop.png`, `02-core-flow-mobile.png`).

4. **Populate the template.**
   Copy `assets/sprint-review-template.html` to `docs/sprint-review/index.html`.
   Replace all `{{...}}` placeholders, update the `localStorage` key, fill in every
   cluster's five required fields, wire `img/...` paths, and remove unused example
   sections.

5. **Build the standalone file.**
   Run `scripts/build-standalone.mjs` to generate `docs/sprint-review/standalone.html`
   with all local images embedded as base64 data URIs. Confirm no external font, script,
   or image CDN links are required to render the page offline.

6. **Run the verification gate and deliver.**
   Follow `references/verification.md` at `1440px` and `390px` on both `index.html` and
   `standalone.html`. Fix any broken image, overflow, or JS error, then share the paths
   (`docs/sprint-review/index.html` and `docs/sprint-review/standalone.html`) and a
   short summary of the clusters covered.
