---
description: Run the independent review rounds for the item's kind on the current branch, fixing after each
---

Read `references/review.md` and `references/legal-risk-gate.md`.

1. Run the verify command first. If it fails, stop and fix that before reviewing.
2. Do the self-check pass on your own diff.
3. Screen the actual branch or pull-request diff with the legal-risk gate. Zero
   triggers: report `Legal check: N/A — no legal surface touched.` and continue.
   A hit: run the read-only audit and record the disposition. Do not load the
   skill or ask for jurisdictions on a miss. Do not treat a missing skill as a
   clean result.
4. Read the item's `Run:` line in its requirement file.
5. Round 1: spawn a subagent with the correctness brief from the reference file. Give
   it only the diff, the requirement file, `architecture.md`, and the checklist.
   Nothing from this conversation. For an autonomous run, or a small fix that touches
   secrets, authentication, user data, payments or deletion, spawn a second subagent
   with the security brief in parallel. In Claude Code, the correctness reviewer may
   run with `model: "sonnet"`; the security reviewer uses the strongest model.
6. Triage the findings here in the main context using the severity definitions.
7. Fix High and Medium, each High with a test. Fix Low only if small and inside files
   already in the diff.
8. Re-run verify after fixes, then commit and push to the pull request branch.
9. For autonomous runs, run round 2 with a fresh correctness reviewer, the updated
   diff and the changes since round 1. Fix Medium and easy Lows. For a High, fix it,
   test it, and request a short review of that fix. An open High holds the merge.
10. For either track, refresh the legal disposition after fixes if the first screen
    fired or the fixes could touch a legal surface.
11. Log everything unfixed to Known issues in `backlog.md`.
12. Report per round what was found, fixed, and deferred, including the legal-check
    disposition.
