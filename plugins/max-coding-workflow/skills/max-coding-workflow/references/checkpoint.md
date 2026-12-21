# Phase 5, step 12: Checkpoint, merge, handoff

A checkpoint is the moment the repository catches up with the conversation. Everything
useful that exists only in this context window gets written down, and then the context
becomes disposable.

This is the step that makes the rest of the process work. Without it, stopping a
session loses knowledge and the next session starts by guessing.

---

## Who owes the update

You do, and immediately. Not the user, not a command they have to remember, not a
cleanup pass later.

The rule is tied to an action *you* perform: **if you merged it, you write the status.**
That works because the trigger is your own behaviour rather than the user's memory. A
process step that depends on a human remembering to type something is a process step
that gets skipped.

## project-status.md

One page. If it grows past a page, you are duplicating something that lives elsewhere,
and rule 5 says pick one home. Git history is the session log. This file is the
current state.

```markdown
# Project status

Last updated: 2026-08-30
Last merged: BL-002 - Save a draft entry (PR #7)

## Where we are
Two sentences. What works today, what a person can actually do with it right now.

## Next step
BL-004 - Export to CSV. Needs an implementation plan.
[One suggested next action, always. Never leave this empty.]

## Open decisions
- Should entries be editable after saving? Undecided since kickoff.
- Hosting: still local only. Decide before BL-009.

## Gotchas
- The dev server needs Node 20. Node 22 breaks the build with a cryptic error
  about a missing loader.
- Tests must run with TZ=UTC or three date tests fail locally.
```

**Next step is never empty.** The user should be able to open this file cold, on any
machine, and know what to do without thinking. That is the whole purpose of the file.

**Gotchas are for the current state.** A trap that is temporary - tied to an open bug
or a half-finished migration - goes here, and leaves when the state changes. A lesson
that will still hold next month goes to `learnings.md` instead, where the next agent
reads it before planning. Rediscovering the same problem is the most expensive thing an
AI agent does, so anything that cost more than ten minutes goes into one of the two.

## The merge ritual

In this order. Merging is not one action, it is a sequence, and the sequence is the gate.

1. Verify command passes
2. Complete the review rounds and triage, and fix High and Medium review findings.
   Refresh the legal disposition for the final
   branch diff as directed by `references/review.md`. Follow the merge conditions in
   `references/legal-risk-gate.md`. If merging itself publishes or deploys a public
   milestone that requires full mode, finish that audit before merging.
3. Human acceptance test written into the requirement file
4. `backlog.md` updated: the item keeps `implementation` with the note "merged, waiting
   for user check", any new `BUG-XXX` rows added
5. `architecture.md` updated if there was architecture impact
6. `project-status.md` updated, with the pull request number on the `Last merged` line
7. Commit the doc changes onto the feature branch and push
8. Merge the pull request: `gh pr merge --squash --delete-branch`
9. `git checkout main && git pull --ff-only`, so the local main matches GitHub

If step 6 has not happened, step 8 does not happen either. The merge is not finished
until the repo describes itself accurately. Never merge into main locally and push it;
main only moves through a merged pull request.

## After the merge: deploy and the user's check

Merging is not deploying, and neither is done. Done is when the user has run the human
acceptance test and it passed.

1. Deploy main to the test environment, if the project has one (`docs/run-protocol.md`
   names it). After an autonomous run, run the end-to-end tests against it and write
   the check sheet, `docs/evidence/BL-XXX.md`; see `references/autonomous-run.md`.
   Before any separate release action, apply the full-mode criteria and release
   conditions in `references/legal-risk-gate.md` to the candidate being released.
2. Ask the user to run the human acceptance test, and say what is in and what is out.
3. **Passed:** move the item to `implemented` in `backlog.md`, record the result in the
   check sheet if there is one, move confirmed choices out of `docs/blockers.md`,
   commit, and push through a small pull request.
4. **Bugs found:** each becomes a small fix (`Found in: BL-XXX`) with its own pull
   request, deployed and checked again. The item stays in `implementation` until the
   check passes.

If merging means going live to real users because there is no test environment, the
user checks before the merge instead: locally, or on a preview of the branch.

## Sync with GitHub

Every checkpoint ends with the repository in sync with GitHub: nothing committed only
locally, nothing merged only locally. That includes mid-session checkpoints and
documentation-only work - commit it, push it, and if it targets main, put it through a
pull request. A laptop is not a backup, and the next session may run on another
machine.

## The handoff note

After merging, write two or three sentences of plain-language handoff to the user:

> Merged BL-002. You can now write an entry and it persists across a refresh.
> Next up is BL-004, CSV export, which needs a plan first. One thing to watch: the
> save handler does not yet validate empty titles, that is logged as BUG-003.
> Good moment to start a fresh session.

Then answer the three learning questions in `references/learnings.md` and write the
answers into `learnings.md`, at most three entries.

Then run the handover in `references/handover.md`: it writes `docs/handover.md` and
prints a short restart prompt for the next session. Recommend `/clear` or a new session
after that. The reason to give the user: a long context gets expensive and the model
starts drifting from decisions made early on. A fresh session that reads the status file
and the handover is more reliable than a tired one that remembers.

Only recommend it once the checkpoint and the handover are complete. Recommending a
clear with an unwritten status is how work gets lost.

## Staleness

At the start of every session, compare the last commit date with the `Last updated`
line in `project-status.md`. If commits are newer than the status, the file is lying.

Say so, plainly, and offer to reconstruct it from `git log` before doing anything else.
Do not proceed on a stale status, because every decision after that inherits the wrong
picture of where the project is.

The SessionStart hook flags this automatically in Claude Code. Check it manually
everywhere else.

## Mid-session checkpoints

Not every checkpoint follows a merge. Checkpoint whenever:

- A phase completes (kickoff, architecture, UX)
- A significant decision is made, even if no code changed
- You hit the stuck rule, three failed attempts
- The user says they are stopping for the day

The last one matters most. When a session ends mid-feature, write down what is
half-done, what is on the branch, and what the next move was going to be, then push the
branch. Half-finished work with no note is the single most confusing thing to return to.
