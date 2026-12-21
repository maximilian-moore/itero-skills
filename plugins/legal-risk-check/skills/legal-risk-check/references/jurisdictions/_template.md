# Jurisdiction Module: <Country / Region Name> (`<code, e.g. us, uk, ch>`)

Use with `legal-risk-check/SKILL.md` only when the project names this market.
Covers: **<privacy, device storage, consumer, email, UGC, accessibility, and AI
instruments that actually apply>**.

> Copy this file to `references/jurisdictions/<code>.md`. Fill in checks that a
> reader can verify against an official source. Link that source. Separate
> **applicability**, **engineering defaults**, and **statutory rules**. Record
> exceptions. Do not invent ages, bans, or dates. Mark legal determinations for
> the owner or counsel. Register the new code in `SKILL.md`.

This module is not formal legal advice.

---

### 1. External assets, cookies, tracking, and session replay (`<Law>`)
- [ ] **Applicability.** When do device-storage or communications-privacy rules
      apply, and which accesses are exempt because they are strictly necessary
      for a service the user asked for?
- [ ] **Personal data.** If a request sends personal data (including an IP
      address, where that is personal data), which privacy rules apply even when
      a device-access exemption exists?
- [ ] **Engineering default.** Prefer first-party or self-hosted assets when
      that avoids an unnecessary third-party transfer. Do not treat every
      external font or CDN as banned unless the statute or a binding decision
      you can cite says so.
- [ ] Analytics, session replay, and embeds: consent, opt-out, or other basis,
      and what must stay blocked until that basis exists.

### 2. Minors and age gating (`<Law>`)
- [ ] State the statutory rule and its conditions. Do not copy another
      jurisdiction's age. Do not invent a universal 16+ or 18+ sign-up rule.
- [ ] Parental consent, child-data minimisation, and any product-specific age
      rules (contract, youth media, payments) as separate questions.

### 3. Mandatory legal notices and privacy disclosures (`<Law>`)
- [ ] Who must publish an operator notice, and what it must contain.
- [ ] Privacy-notice contents, language, and code-vs-policy alignment.

### 4. Email, newsletters, and anti-spam (`<Law>`)
- [ ] When marketing mail needs consent, and any statutory exceptions
      (for example existing-customer mail).
- [ ] Whether a double opt-in is required by statute, by case law, or only as
      an engineering default for proving consent.
- [ ] Unsubscribe, sender identity, and tracking in messages.

### 5. Payments, subscriptions, and consumer protection (`<Law>`)
- [ ] Who counts as a consumer, and which checkout, renewal, cancellation, and
      withdrawal rules apply.
- [ ] Statutory exceptions (digital content, sealed goods, financial services,
      and any others the statute lists).

### 6. User-generated content, IP, and takedown (`<Law>`)
- [ ] Does the product act as an intermediary, host, or online platform?
- [ ] Notice, takedown, statement of reasons, and appeal duties that follow
      from that role, including size exemptions.

### 7. Technical data rights, transfers, audio, and mobile (`<Law>`)
- [ ] Access, deletion, export, and objection or opt-out rights.
- [ ] Cross-border transfers and processor contracts.
- [ ] Special-category data: list the statutory categories. Do not treat
      children's data as a special category unless the statute says so.
- [ ] Recording consent (one-party vs all-party) and mobile permission strings.

### 8. AI-specific obligations (`<Law>`)
- [ ] Provider vs deployer (or local equivalent) and which duties sit on each.
- [ ] Application dates and exceptions.
- [ ] Prohibited uses, transparency, synthetic-media labelling, high-risk uses.

### 9. Accessibility (`<Law>`)
- [ ] Which products and services are in scope, from which date, and which
      operators are exempt.
- [ ] Required statement or conformance evidence, if any.
- [ ] Engineering defaults such as WCAG, labelled as defaults when the statute
      does not apply.
