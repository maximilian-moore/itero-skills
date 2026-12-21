# Jurisdiction Module: Germany and the European Union (`eu-de`)

Use with `legal-risk-check/SKILL.md` only when the project is established in, or
serves users in, **Germany or the EU**. Apply the EU rules where in scope.
Assess the German rules separately where German law applies. For other EU
markets, confirm local implementing laws and thresholds with the owner or counsel.

This is an engineering checklist, not formal legal advice. Confirm applicability
and any exemption with the owner or counsel. Prefer the official texts:

- GDPR: [Regulation (EU) 2016/679](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679)
- TDDDG § 25: [device privacy](https://www.gesetze-im-internet.de/ttdsg/__25.html)
- DDG § 5: [provider information](https://www.gesetze-im-internet.de/ddg/__5.html)
- UWG § 7: [unsolicited advertising](https://www.gesetze-im-internet.de/uwg_2004/__7.html)
- BGB §§ 312g, 312j, 312k, 356, 356a: [consumer distance contracts](https://www.gesetze-im-internet.de/bgb/)
- PAngV: [price indication](https://www.gesetze-im-internet.de/pangv_2022/)
- StGB § 201: [confidentiality of the spoken word](https://www.gesetze-im-internet.de/stgb/__201.html)
- BFSG: [accessibility of listed products and services](https://www.gesetze-im-internet.de/bfsg/__1.html)
- DSA: [Regulation (EU) 2022/2065](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065)
- AI Act: [Regulation (EU) 2024/1689](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689)

Each item below is tagged **Rule**, **Applicability**, or **Default**.

---

### 1. External assets, fonts, cookies, and session replay

- [ ] **Applicability — TDDDG § 25.** Storing information on, or reading
      information from, the user's device needs consent, unless the access is
      only for transmitting a message or is strictly necessary to provide a
      digital service the user explicitly requested
      ([TDDDG § 25](https://www.gesetze-im-internet.de/ttdsg/__25.html)).
      Check whether that exception actually applies. Session cookies for a
      login the user asked for often qualify; analytics and advertising usually
      do not.
- [ ] **Rule — GDPR still applies separately.** An IP address or other online
      identifier can be personal data. A TDDDG exemption does not by itself
      create a GDPR legal basis for a third-party transfer
      ([GDPR Arts. 4–6](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679)).
- [ ] **Default — third-party fonts and CDNs.** A runtime call to a font or
      script host can send the visitor's IP address to that host. Self-hosting
      fonts and libraries is the usual way to avoid that transfer. There is no
      blanket statutory ban on every external font or CDN. Flag live third-party
      loads on public pages and in HTML email, then assess consent, legal basis,
      and whether the request is strictly necessary. German case law has treated
      unconsented Google Fonts loads as a GDPR issue; cite the decision only
      after you have checked it, and leave the legal conclusion to counsel.
- [ ] **Rule / Applicability — analytics and replay.** PostHog, Hotjar, Clarity,
      FullStory, LogRocket, Sentry Replay, Google Analytics, Meta Pixel, and
      similar tools must not store or read non-essential device data, or process
      personal data without a valid basis, before any required consent.
- [ ] **Default — consent UI.** If non-essential scripts or storage exist, block
      them until consent. Give reject the same prominence as accept. Cookieless,
      first-party analytics still need a GDPR assessment if personal data is
      processed.
- [ ] **Default — embeds.** YouTube, maps, calendars, and social embeds that
      contact a third party should stay behind a consent placeholder unless a
      documented exemption and legal basis apply.

### 2. Minors and age gating

- [ ] **Rule — GDPR Art. 8.** Where processing of a child's data for an
      information society service offered directly to a child is based on
      consent, the child may consent from age 16 unless the Member State has
      set a lower age, not below 13. Below that age, consent must be given or
      authorised by the holder of parental responsibility, and the controller
      must make reasonable efforts to verify it
      ([GDPR Art. 8](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679)).
- [ ] **Applicability.** Art. 8 is not a universal sign-up age. It applies when
      the legal basis is consent for an information society service offered
      directly to a child. Germany has not lowered the Art. 8 age, so 16 is the
      German figure for that case. Other Member States use 13, 14, 15, or 16.
      Confirm the current national age. Do not impose 16+ on every EU product,
      and do not invent an 18+ sign-up rule from GDPR. Contract capacity, youth
      media, and paid or adult services can add separate age rules; mark those
      for counsel.
- [ ] **Default — products used by children.** Minimise data, avoid behavioural
      advertising, and keep children's photos, voices, or full names out of
      third-party APIs unless a documented basis and safeguards exist.

### 3. Legal notices and privacy information

- [ ] **Applicability — DDG § 5.** Providers of digital services that are
      business-like and usually offered for payment must keep the listed
      identity and contact information easily recognisable and directly
      reachable ([DDG § 5](https://www.gesetze-im-internet.de/ddg/__5.html)).
      A private hobby page may fall outside that duty. Counsel decides close
      cases.
- [ ] **Rule — DDG § 5 contents, when in scope.** Name and address of
      establishment; for legal persons, legal form and authorised
      representatives; a fast electronic contact including email; register and
      number if registered; VAT or business ID if held; professional-chamber
      details where those rules apply.
- [ ] **Default — imprint link.** Put the notice within two clicks of every
      public page. Do not commit a private home address to a public repository
      if the operator can publish it from server configuration instead.
- [ ] **Rule — GDPR Arts. 13 and 14.** When personal data is collected, give
      the controller identity, purposes, legal bases, recipients, transfers,
      retention, rights, and the right to complain to a supervisory authority.
      For Germany-facing services, German text is the usual expectation; confirm
      language duties with counsel.
- [ ] **Default — reconcile code and disclosures.** Compare analytics, crash
      reporting, mail and model API vendors with the published recipients or
      recipient categories and transfer disclosures. Flag stale or incomplete
      disclosures for the owner.

### 4. Email, waitlists, and newsletters

- [ ] **Rule — UWG § 7(2).** Advertising by electronic mail without the
      recipient's prior express consent is treated as an unreasonable nuisance
      ([UWG § 7](https://www.gesetze-im-internet.de/uwg_2004/__7.html)).
- [ ] **Rule — UWG § 7(3) exception.** The existing-customer email exception
      can apply when all four statutory conditions hold: the address was
      obtained in connection with a sale, the mail is for the trader's own
      similar goods or services, the customer has not objected, and the
      customer was told at collection and in every message that they can
      object at any time without extra cost beyond basic transmission charges.
- [ ] **Applicability.** Transactional messages that are not advertising sit
      outside the marketing-consent rule. Whether a waitlist or product update
      is advertising is a factual question for the owner or counsel.
- [ ] **Default — double opt-in.** German courts often expect a confirmation
      mail as proof of consent. DOI is an engineering and evidence default
      unless counsel confirms a stricter duty. Keep the confirmation mail
      non-promotional and log the consent timestamp.
- [ ] **Rule — objection address.** UWG § 7(2) requires a valid address for
      stopping the messages. Every marketing template, in the repo and in the
      ESP, needs a working unsubscribe path.
- [ ] **Default — email fonts and pixels.** Flag `fonts.googleapis.com` and
      open or click tracking in HTML mail. Tracking that stores or reads device
      information, or processes personal data, needs the same TDDDG and GDPR
      assessment as the website.

### 5. Payments, subscriptions, and consumer contracts

- [ ] **Applicability.** BGB consumer rules apply to consumer contracts, not
      to every B2B checkout. Confirm who the customer is.
- [ ] **Rule — PAngV.** Where the Preisangabenverordnung applies, show the
      total price payable, including VAT, in the required form
      ([PAngV](https://www.gesetze-im-internet.de/pangv_2022/)).
- [ ] **Rule — BGB § 312j.** On websites for consumer e-commerce, state
      delivery restrictions and accepted payment means by the start of the
      order. For a paid consumer distance contract, give the listed pre-contract
      information immediately before the order, and make the order button say
      `zahlungspflichtig bestellen` or an equally unambiguous payment phrase
      ([BGB § 312j](https://www.gesetze-im-internet.de/bgb/__312j.html)).
      Paragraphs 2–4 do not apply when the contract is concluded only by
      individual communication. Financial-services pages have further carve-outs.
- [ ] **Rule — BGB § 312k.** If consumers can conclude a paid continuing
      obligation on a website, the trader must provide a cancellation button
      labelled `Verträge hier kündigen` or equivalent, leading to a confirmation
      page with `jetzt kündigen` or equivalent, constantly available and easy
      to reach ([BGB § 312k](https://www.gesetze-im-internet.de/bgb/__312k.html)).
      The duty does not apply where statute requires a stricter form than text,
      or to financial-services websites or contracts.
- [ ] **Rule — withdrawal.** Consumers generally have a withdrawal right for
      off-premises and distance contracts
      ([BGB § 312g](https://www.gesetze-im-internet.de/bgb/__312g.html),
      [§ 356](https://www.gesetze-im-internet.de/bgb/__356.html)).
      § 312g(2) lists exceptions. For paid digital content not on a tangible
      medium, the right can expire early only if the statutory consent,
      acknowledgement, and confirmation conditions in § 356(6) are met. Do not
      treat a generic waiver checkbox as enough.
- [ ] **Rule — online withdrawal function.** For covered distance contracts
      concluded through an online interface, check that consumers can submit
      an electronic withdrawal through an accessible, clearly labelled function
      during the withdrawal period. Check the confirmation step and receipt
      required by [BGB § 356a](https://www.gesetze-im-internet.de/bgb/__356a.html).

### 6. User-generated content and intermediary duties

- [ ] **Applicability — DSA.** First decide the role: mere conduit, caching,
      hosting, or online platform
      ([DSA](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065)).
      A private tool with no storage of user-provided information at the user's
      request is not automatically a hosting service. Interpersonal messaging
      is treated differently from public dissemination.
- [ ] **Rule — DSA Art. 16.** Providers of hosting services must offer an
      easy electronic notice-and-action mechanism for allegedly illegal content.
- [ ] **Applicability — size.** Some DSA duties, including certain transparency
      reports and several online-platform obligations, do not apply to micro or
      small enterprises, with exceptions for very large platforms. Art. 16
      hosting duties are not written as a micro-enterprise exemption; confirm
      the current article text.
- [ ] **Default — terms.** If users can post or upload, publish how notices,
      copyright complaints, and moderation appeals are handled. Copyright
      takedown mechanics can also engage UrhG and counsel.

### 7. Technical privacy rights, transfers, recording, and mobile

- [ ] **Rule — GDPR Art. 9.** Special categories are racial or ethnic origin,
      political opinions, religious or philosophical beliefs, trade-union
      membership, genetic data, biometric data used to uniquely identify a
      person, health data, and data about sex life or sexual orientation
      ([GDPR Art. 9](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679)).
      Children's data is not itself an Art. 9 category. The biometric category
      covers voice or face data processed to uniquely identify someone. DPIA duties
      under Art. 35 depend on likely high risk, not on the mere presence of a
      child's account.
- [ ] **Rule — transfers, Arts. 44–49.** Personal data sent to a third country
      needs a Chapter V transfer tool. Flag non-EU model, mail, analytics, and
      hosting APIs. Prefer documented EU hosting or a signed Art. 28 contract
      plus a transfer mechanism, and disclose processors in the privacy notice.
      Whether a given US vendor is covered by a current adequacy decision is a
      counsel check.
- [ ] **Rule — Arts. 15–20.** Users need a workable path to access, delete, and
      export their data where those rights apply. Disclose backup expiry if
      deletion is delayed by backups.
- [ ] **Default — logs.** Keep personal data and secrets out of logs, crash
      reports, analytics URLs, fixtures, and git history.
- [ ] **Rule — StGB § 201.** In Germany it is an offence to record another
      person's non-public spoken words without authorisation, or to use or
      disclose such a recording
      ([StGB § 201](https://www.gesetze-im-internet.de/stgb/__201.html)).
      A recording or transcription feature needs a clear all-party consent
      prompt and an obvious recording indicator. Whether a given product
      "authorises" the recording is for counsel.
- [ ] **Default — mobile.** Check `PrivacyInfo.xcprivacy`, purpose strings, and
      store privacy labels against the data the app actually collects. Store
      rules are platform policy, not GDPR.

### 8. EU AI Act

- [ ] **Applicability — dates.** The AI Act applies in stages
      ([Art. 113](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689)):
      Chapters I and II, including prohibited practices in Art. 5, from
      2 February 2025; most remaining rules, including Art. 50 transparency,
      from 2 August 2026; Art. 6(1) and corresponding obligations from
      2 August 2027 under the originally published schedule. Verify current
      amendments and transitional provisions for the planned release date.
- [ ] **Applicability — role.** A **provider** develops an AI system or
      general-purpose model, or has one developed, and places it on the market
      or puts it into service under its own name or trademark. A **deployer**
      uses an AI system under its authority, other than for a personal
      non-professional activity. Wrapping a third-party model under your brand
      can make you a provider. Mark that role call for counsel.
- [ ] **Rule — Art. 5.** Prohibited practices include certain manipulative or
      exploitative systems, social scoring, untargeted facial-image scraping,
      and emotion recognition in workplaces and education, with the exceptions
      written in Art. 5. Treat a live prohibited practice as High.
- [ ] **Rule — Art. 50, from 2 August 2026.** Providers of systems that
      interact directly with people must tell them they are dealing with AI,
      unless that is obvious to a reasonably well-informed person. Providers of
      generative systems must mark synthetic audio, image, video, or text as
      artificially generated, as far as technically feasible. That marking duty
      does not apply to assistive standard editing or where the system does not
      substantially alter the deployer's input. Deployers of deep fakes, and of
      public-interest text, have disclosure duties with the exceptions in
      Art. 50(4), including human editorial control for that text.
- [ ] **Applicability — high-risk.** Annex III uses (employment, education,
      credit, insurance, essential services, and the other listed areas) need
      a scope check, including Art. 6(3) where a listed system does not
      materially influence the decision. A consumer self-help tool is not
      automatically an institutional high-risk system. Document the product
      boundary and leave classification to counsel.

### 9. Accessibility (BFSG / European Accessibility Act)

- [ ] **Applicability — BFSG § 1.** The German act covers listed products
      placed on the market after 28 June 2025 and listed consumer services
      provided after that date, including consumer e-commerce services, banking,
      e-books, certain transport elements, and telecommunications
      ([BFSG § 1](https://www.gesetze-im-internet.de/bfsg/__1.html)).
      Not every website or internal tool is in scope.
- [ ] **Rule — BFSG § 3(3).** The accessibility duty in § 3(1) does not apply
      to microenterprises that offer or provide services
      ([BFSG § 3](https://www.gesetze-im-internet.de/bfsg/__3.html)).
      Product obligations are separate. Confirm headcount and turnover with
      the owner.
- [ ] **Default — WCAG 2.2 AA.** Keyboard access, contrast, labels, and alt
      text are good engineering even when BFSG does not apply. An overlay
      widget alone is not conformance.
- [ ] **If in scope:** check the service against the applicable requirements
      and publish the accessibility information the act and its ordinance
      require. Leave the formal conformance claim to the owner or counsel.
