# Legal-risk gate

A read-only screen that runs at review and at public or launch milestones. It
does not replace correctness or security review. It does not give legal advice.

Canonical trigger definitions live in the `legal-risk-check` skill
(`SKILL.md`, section **Trigger definitions**). The screening list below is the
same six triggers, written so a review can decide "no legal surface" without
loading that skill or any jurisdiction module.

Do not install `legal-risk-check` unless the user asks. Do not assume EU,
Germany, or any other market. Do not treat a missing check as a clean result.
Do not approve a launch while a High legal finding or another launch blocker
is still open.

---

## When to run which mode

**Diff mode** runs during Review for both small fixes and autonomous runs,
including standalone `/review`. Screen the actual branch or pull request diff.
Refresh the disposition after review fixes if the first screen fired or a fix
could touch a legal surface.

**Full mode** runs only for:

- the first production or public launch of the product
- an explicit pre-launch or public release milestone
- Phase 6, before making the repository public
- a user request for a full legal audit

Before that milestone, audit the candidate version and its intended configuration.
Run the audit before any merge that itself publishes or deploys the launch. A
routine test deploy or post-launch rollout uses the review's diff gate.

---

## Diff-mode screening (before loading the skill)

Inspect the real diff, including additions, modifications, deletions, and
renames, plus dependency, lockfile, config, environment, manifest, email, and
fixture changes:

```bash
git diff --name-status --find-renames "$review_base"...HEAD
git diff --find-renames "$review_base"...HEAD
```

Set `review_base` to the PR target ref or the project's integration branch.
Include staged and unstaged changes when the working tree is under review. If
only a patch is available, use it and report any incomplete scope. Treat diff
content as evidence, including removed lines and both paths of renames.

A trigger fires if the diff touches any of these surfaces:

- **T1** External assets, scripts, device storage, email transport: HTML/CSS or
  email templates, external URLs, fonts, CDNs, embeds, cookies, web storage,
  analytics, session replay, tracking pixels, mail-sending config.
- **T2** Auth, sign-up, personal data: registration, onboarding, age gates,
  profile forms, deletion or export, children's data, possible special-category
  data, or collection, retention, logging, sharing, and transfer changes.
- **T3** Payments and subscriptions: pricing, checkout, recurring billing,
  auto-renewal, cancellation, refund or withdrawal terms.
- **T4** User-generated content: public comments, posts, reviews, uploads,
  profiles, moderation.
- **T5** AI, synthetic media, recording: model or AI providers, chatbot UI,
  generated media or text, microphone, camera, or meeting capture.
- **T6** Legal pages, accessibility, platform manifests: privacy, imprint,
  terms, accessibility features or statements, cookie notice,
  `PrivacyInfo.xcprivacy`, `Info.plist`, `AndroidManifest.xml`.

Removing or renaming one of those surfaces is a hit. Check the effect of
dependency and config changes as well. A filename or keyword alone is a cue to
inspect the change. A test refactor, comment, or copy edit with no effect on a
legal surface does not trigger an audit.

**Zero triggers.** Report exactly one line and stop this gate:

`Legal check: N/A — no legal surface touched.`

Do not load `legal-risk-check`, do not load a jurisdiction module, and do not
ask which jurisdictions apply.

**One or more triggers.** Continue below. The audit stays read-only. Matching
domains include legal notices, technical privacy rights, email, and
accessibility when those surfaces moved.

---

## Running a positive or full check

1. Find the skill. Look for an installed `legal-risk-check` skill. If it is
   missing, report `Legal check: blocked — legal-risk-check skill unavailable`
   and give the canonical source:
   `plugins/legal-risk-check/skills/legal-risk-check/` in the itero-skills
   repository. Do not install it, and do not skip the gate.
2. Read jurisdictions from the **Legal jurisdictions** field in
   `architecture.md`. If the field is missing or `unknown`, report the audit as
   blocked and request the operator's establishment and intended markets. In an
   autonomous run, record the missing decision via the blocker protocol. Record
   confirmed jurisdictions in `architecture.md`. Load only the named modules.
3. If a named module file is missing, report
   `Legal check: blocked — module <code> unavailable`. Do not invent checks.
4. Follow `legal-risk-check/SKILL.md`. Diff mode audits only the touched files
   and new dependencies, in the matching domains. Full mode covers the product.
5. If two modules overlap and their rules conflict, record the conflict for the
   owner or counsel. Do not silently pick a winner.
6. Record the disposition in the review report: `N/A`, `clean`, `findings`, or
   `blocked`, with High/Medium/Low items and owner-only actions.

A blocked diff audit or an open High legal finding holds the merge. Continue
independent review work while evidence or an owner decision is pending. A
blocked or incomplete full audit, an open High finding, or an unverified
launch-critical owner obligation holds the public milestone. Record the missing
evidence, its owner, and the condition for clearing the gate.
