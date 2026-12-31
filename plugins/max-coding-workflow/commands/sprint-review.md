---
description: Optional — generate an interactive visual HTML sprint review (docs/sprint-review/index.html + standalone.html) of built work
---

Load the optional `sprint-review` skill (`skills/sprint-review/SKILL.md`) and follow it
in order. If the `sprint-review` skill is not installed alongside `max-coding-workflow`,
tell the user to install it first (e.g. `./install/install-codex.sh sprint-review` or
`./install/install-antigravity.sh sprint-review`) rather than improvising. This ritual
is optional — run it when the user asks for a visual walkthrough or sprint review of
built features, not for every single PR.

1. Confirm scope and privacy boundary. Never include secrets, tokens, passwords, or
   real user data. Use placeholders only for public repos; internal or private URLs
   are allowed only when explicitly scoped to a private target.
2. Group shipped work into 3 to 8 **feature clusters** ordered by user journey (never
   by PR numbers, commits, or milestone codes).
3. Capture verified desktop (`1440x900`) and mobile (`390x844`) screenshots into
   `docs/sprint-review/img/` using clean fake demo data.
4. Populate `docs/sprint-review/index.html` from `skills/sprint-review/assets/sprint-review-template.html`
   with all five required cluster fields (Who uses it, Where to find it, How it works,
   Verified screenshots, Interactive checklist) and a project-specific `localStorage` key.
5. Build `docs/sprint-review/standalone.html` (base64-embedded images for offline
   laptop/phone viewing) using `skills/sprint-review/scripts/build-standalone.mjs`.
6. Run the Playwright verification gate in `skills/sprint-review/references/verification.md`
   at `1440px` and `390px` on both `index.html` and `standalone.html` (0 broken images,
   0 horizontal overflow, 0 JS errors), then report the file paths and cluster summary.
