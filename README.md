# Itero Skills

Agent skills for building things with AI when you are not a professional developer.

Everything here follows the open Agent Skills standard, so it works in Claude Code,
OpenAI Codex, Google Antigravity, and anything else that reads a `SKILL.md`.

Built by [Max Moore](https://itero-digital.com).

---

## The skills

| Skill | What it does | Status |
|---|---|---|
| [`max-coding-workflow`](#maxs-ai-coding-framework) | A repo-first process for building software with an AI coding agent | v1.13.0 |
| [`multi-agent-coding`](#multi-agent-coding-framework) | A collaborative, repo-first process for teams and multiple AI coding agents | v1.0.0 |
| [`legal-risk-check`](#legal-risk-check) | A jurisdiction-aware engineering pre-flight for privacy, consumer, AI, and accessibility risk | v1.0.0 |

More are coming. Each one lives in its own folder and installs independently, so you
can take one without taking all of them. Looking for multi-project orchestration across repositories? See [Workspace Kits](#workspace-kits).

---

### Max's AI Coding Framework

`max-coding-workflow` · [Full human guide](docs/max-coding-workflow.md)

Seven phases, five rules, and a set of documents that live in your repository instead
of in the chat window.

The problem it solves: AI can write the feature. What it cannot do is remember, three
sessions later, why you chose SQLite, what half the files do, or which of the three
login flows is the real one. Context windows die. Files in git don't.

**What it gives you**

- A kickoff interview that forces the four decisions which are cheap now and expensive
  later: where it runs, who can access it, where data lives, what it costs
- A backlog split into a scannable index and per-item requirement files, with six
  states an item moves through: idea, draft, ready, implementation, implemented,
  cancelled
- Two kinds of item: a small fix with a short requirement, and an autonomous run with
  a requirement an agent can build from alone, checked by fresh-reader question rounds
  before any code is written
- A session that opens by syncing the repo and telling you where you left off
- An architecture file with a decision log, so a fresh session can reconstruct the why
- Design settled early: three design directions as pages you open in a browser, then
  an optional clickable prototype of the key flows, before any app code
- One implementation plan per feature, approved before any code gets written
- Systematic root-cause debugging (`/debug`): reproduce with one exact command, isolate
  one hypothesis at a time, prove it with a failing test before fixing, and stop after
  three failed attempts
- A test stack chosen with the architecture: unit, integration, and Playwright
  end-to-end tests, plus test-mutation probing to prove new tests fail when code breaks
- Independent code review with severity definitions that cannot be talked down and
  prompt-injection guardrails on untrusted diffs: one round for a small fix; for an
  autonomous run, correctness and security in parallel, then a second round that checks
  the fixes
- A legal-risk gate on review: the branch diff is screened for six legal surfaces; a
  miss is one skip line, a hit runs a read-only audit against the jurisdictions named
  in `architecture.md`. Full audits run at first launch and public release milestones
- Autonomous runs: a run prompt any tool can start (in Claude Code via `/goal`), a
  blocker protocol instead of questions, merge and deploy, then a check sheet for your
  human check before anything counts as done
- A checkpoint after every merge, so you can stop mid-project without losing anything
- An optional interactive visual Sprint Review (`/sprint-review`, bundled `sprint-review`
  skill) that turns built features into a filterable, screenshot-verified HTML
  walkthrough (`index.html` + `img/` and an offline `standalone.html`) when you want to
  review a batch of work without reading PRs
- A learning loop: every phase, run and session ends by writing what cost tokens or
  caused rework into `learnings.md`, which the next agent reads before it plans
- Secrets handled properly from day one, and a history scan before you go public

**The five rules**

1. One pull request equals one backlog item. Everything else goes to the backlog.
2. Nothing merges without: verify, independent review rounds, human acceptance test, status update, a pull request. Nothing is done until you checked it.
3. Security and data loss are never rated low priority.
4. Three failed attempts at the same problem, then stop and ask.
5. Every fact lives in exactly one file. Duplicated docs drift and lie.

**What it creates in your project**

```
your-project/
  README.md              what it is, how to run it
  AGENTS.md              where things live, plus traps that hit in any turn
  learnings.md           lessons per phase, read before planning
  project-status.md      one page: where you are, what is next
  backlog.md             index of every item, plus known issues
  architecture.md        the stack, and the log of why
  .env.example           every secret key, no values
  docs/
    SETUP.md             where to get each secret, per machine
    user-journey.md      flows, screens, design tokens
    design/style.html    the chosen design direction
    requirements/        one file per ready backlog item
    plans/               disposable per-feature plans
    sprint-review/       optional visual HTML walkthrough (index.html + standalone.html)
  prototype/             clickable prototype of the key flows, optional
  scripts/
    verify.sh            the merge gate
    scan-secrets.sh      history scan before going public
    check-requirement.sh warns about open choices and gaps in requirement files
```

**Using it.** Start a project and say what you want to build. The skill sets up the
repository, interviews you, builds the backlog, proposes an architecture, and then
works one backlog item at a time.

Eight rituals repeat. In Claude Code they are slash commands; elsewhere the agent runs
them on its own at the right moment.

| Ritual | When | What it does |
|---|---|---|
| `/start` | Opening a session | Fetches and pulls, reads the status and backlog, reports where you are, asks what next |
| `/kickoff` | New project | Phases 0 to 4: repo, interview, backlog, architecture, design directions and prototype |
| `/plan` | Adding a requirement | Writes the requirement, runs question rounds for autonomous runs, writes the plan, moves the item to `ready` |
| `/debug` | When something breaks | Reproduces with one exact command, isolates root cause, proves it with a failing test, fixes minimally |
| `/implement` | Building | Takes the top `ready` item through branch, code, test probing, verify, pull request, reviews, merge, your check |
| `/review` | Before merging | Independent subagent rounds over the diff, by item kind, plus the legal-risk gate, findings triaged and fixed after each |
| `/checkpoint` | After merging | Status update, merge the pull request, sync with GitHub, handoff note |
| `/handover` | Ending a session | Status true and pushed, writes `docs/handover.md`, prints a short restart prompt for a fresh session |
| `/sprint-review` | Optional visual review | Generates an interactive HTML feature walkthrough (`index.html` + offline `standalone.html`) with role filters, lightbox, persistent checklist, and Playwright checks |

A typical day is `/start`, then `/implement`, then `/handover`. `/start` also runs
automatically as a session hook in Claude Code.

---

### Multi-Agent Coding Framework

`multi-agent-coding`

Task claiming, orchestrator-worker delegation, anti-collision, continuous learnings,
and cost tracking for teams and multiple AI coding agents working in one repository.

The problem it solves: Multiple agents and human developers stepping on each other's
branches, corrupting lockfiles, bloating the main chat context with compiler and test
logs, repeating the same expensive debugging mistakes, and racking up untracked API costs.

**What it gives you**

- **Distributed branch locks:** Task claiming via `feat/BL-XXX-<owner>-<slug>` published to `origin`, preventing concurrent work collisions without central lock servers.
- **Orchestrator-Worker pattern:** The main conversation acts as an orchestrator, delegating build loops to disposable worker subagents so the main context never bloats.
- **Clean active backlog & archives:** Active items stay in `backlog.md` grouped by milestone. Merged items move to `docs/delivered.md` and dropped items to `docs/cancelled.md`.
- **Repository playbook (`docs/learnings.md`):** Continuous knowledge harvesting at checkpoint time, ingested at session start so all agents share speedups and framework traps.
- **Concurrency guardrails:** Pre-merge rebase gate, deterministic lockfile regeneration, migration sequence checks, and Git worktree guidelines for parallel local runs.
- **Project velocity & cost metrics:** Automated PR diff and duration logging into `docs/project-metrics.md`, visualized with `./scripts/metrics-summary.sh`.

**The seven rules**

1. One PR equals one backlog item.
2. Claim before code (publish remote branch lock before building).
3. Rebase-clean merge gate (upstream rebase, clean lockfiles, verify passes).
4. Orchestrate high, delegate low (worker subagents for code, orchestrator for coordination).
5. Adversarial review pass (fresh context, security/data loss never low).
6. Continuous knowledge harvesting (every PR checkpoint records learnings).
7. Single source of truth (backlog active, completed archived, facts in one place).

**The rituals**

| Ritual | When | What it does |
|---|---|---|
| `/start` | Opening a session | Syncs remote, scans in-flight locks, checks stale claims, ingests learnings |
| `/kickoff` | New project | Sets up repo, milestones, active backlog, architecture, and team conventions |
| `/plan` | Adding a requirement | Requirement file + implementation plan with concurrency risk flags |
| `/implement` | Building | Claims remote lock, dispatches worker subagent, runs verify gate |
| `/review` | Before merging | Independent adversarial subagent review auditing security & race conditions |
| `/checkpoint` | After merging | Upstream rebase, verify, delivered archive, learning harvest, metrics log |
| `/metrics` | Any time | Displays velocity, agent contributions, and estimated token spend |

---

### Legal Risk Check

`legal-risk-check`

A read-only engineering pre-flight for websites, apps, and APIs. It is not formal
legal advice.

The problem it solves: a feature can ship a consent banner, a checkout button, a
model API, or a privacy page that looks finished and still create a launch
blocker. A full legal audit on every pull request wastes time. Skipping the
check when the legal surface actually moved is how those blockers reach
production.

**What it gives you**

- Two modes: `diff` for one branch or pull request, `full` for a first launch,
  public release milestone, or whole-product audit on request
- A six-trigger gate so a change that touches no legal surface stops after one
  skip line
- Jurisdiction modules loaded only for the markets the project names, starting
  with `eu-de`, plus a template for adding another region
- Findings split into code fixes and owner or counsel actions, with official
  source links and applicability called out separately from engineering defaults

**Using it.** Install the skill, name the project's jurisdictions, then ask for
a legal-risk check, a privacy review, or a pre-launch audit. `max-coding-workflow`
runs the same gate during `/review` and Phase 6. If this skill is missing after a
trigger fires, the workflow reports the check as blocked and points at the
canonical skill folder; it does not skip the gate.

---

## Workspace Kits

File-based orchestration setups that live at your workspace root (`_hq/`) across
multiple repositories, rather than installing as agent skills inside a single repo.

| Kit | What it does | Status |
|---|---|---|
| [`chief-of-staff`](#chief-of-staff-hq) | Multi-project AI coordination, decision routing, and autonomy engine | v1.0.0 |

---

### Chief of Staff (HQ)

`chief-of-staff` · [Full human guide](docs/chief-of-staff.md) · [Kit files](kits/chief-of-staff/)

A file-based, harness-agnostic Chief of Staff that sits at your workspace root (`_hq/`)
and coordinates AI coding agents across all your repositories.

Works out of the box with Claude Code, Codex, OpenCode, Cursor, Antigravity, or T3 Code.

**What it gives you**

- Talk to **one coordinator** (`_hq/`) instead of juggling dozens of terminal tabs or chat sessions
- An autonomy ladder (`ask` -> `propose` -> `decide` and inform) with three decision tiers and a strict never-auto list
- An Owner Judgment Profile (`decision-profile.md`) that learns your personal architectural and product tastes from your answers
- Seamless pairing with `max-coding-workflow`: project leads route questions to `_hq/inbox/` instead of stalling or interrupting your work
- Structured daily briefs with shorthand reply parsing (e.g. `1A 2B: simpler UX`)
- Role routing tiers (`route`, `judge`, `lead`, `build`, `review`, `fast`) with adversarial cross-family code reviews and isolated git worktrees

**Setup:** Copy `kits/chief-of-staff/` to your workspace root as `_hq/`, configure your project paths in `_hq/registry.md`, and start with `start`. See the [Full human guide](docs/chief-of-staff.md) for details.

---

## Install

### Claude Code

```
/plugin marketplace add maximilian-moore/itero-skills
/plugin install max-coding-workflow@itero-skills
/plugin install multi-agent-coding@itero-skills
/plugin install legal-risk-check@itero-skills
```

Updates arrive when a version is bumped. `/plugin marketplace update itero-skills`
pulls them immediately.

### Every other tool

```bash
git clone https://github.com/maximilian-moore/itero-skills.git
cd itero-skills
```

Then run the script for your tool. With no arguments it installs every skill in this
repository. Pass one or more skill names to install a subset (for example,
`max-coding-workflow sprint-review` if you want both the core workflow and its optional
visual sprint review companion).

```bash
./install/install-codex.sh                        # Codex, all projects
./install/install-codex.sh --project              # Codex, this repo only

./install/install-antigravity.sh                  # Antigravity, this project
./install/install-antigravity.sh --plugin         # Antigravity, all projects

./install/install-claude-manual.sh                # Claude Code without the marketplace
```

### Anything else

A skill here is a folder of plain markdown with no build step, so copying it is a
complete install. Most tools now look in `.agents/skills/` for the project or
`~/.agents/skills/` for the user.

```bash
cp -R plugins/max-coding-workflow/skills/max-coding-workflow ~/.agents/skills/
```

For a chat interface with no skill support at all, paste `SKILL.md` into the
conversation and point the model at the reference files as it asks for them.

Detail and troubleshooting: [docs/INSTALL.md](docs/INSTALL.md).

### Letting an agent do it

Point your agent at this repository and ask it to install a skill. It reads
[AGENTS.md](AGENTS.md), which tells it how to detect your tool and which script to run.

---

## Portability

Skills here are written to be model-agnostic. They may run under Claude, Gemini or GPT.
Anything vendor-specific lives in `commands/`, `hooks/` or `install/`, never in the
skill itself.

Where a step depends on a capability not every tool has, the skill degrades rather than
skipping. `max-coding-workflow` needs an independent code review pass, which is a
subagent in Claude Code. Where subagents are not available, its `references/review.md`
gives fallbacks in order of preference. Reviewing one model's diff with a different
model is a legitimate and often sharper version of that step.

**Hooks are the exception.** `max-coding-workflow` ships a session-start hook that the
Claude Code plugin registers for you, in Node so that it works on Windows as well as
Unix. It prints nothing unless the repository is a framework project, which is what
makes registering it globally safe. Other tools have their own hook formats, Antigravity
uses a `hooks.json`, so copy the shell version in `hooks/` or just run `/start`. No
skill here depends on its hook having fired.

---

## Repository layout

```
.claude-plugin/marketplace.json    marketplace manifest, one entry per plugin
kits/<kit>/                        workspace kits (e.g. chief-of-staff)
plugins/<plugin>/                  one folder per plugin (Agent Skills)
  skills/<skill>/SKILL.md          the canonical skill
  commands/                        slash commands, where supported
  hooks/                           session-start hook, Node plus a shell fallback
install/                           one script per host tool
docs/                              human guides, install guide and contributor notes
AGENTS.md                          how an agent should install from this repo
```

## Contributing

Issues and pull requests welcome, particularly install support for tools not covered
here. If you want to add a skill, see [docs/ADDING-A-SKILL.md](docs/ADDING-A-SKILL.md).
Keep skill content vendor-neutral.

## Licence

MIT. See [LICENSE](LICENSE).
