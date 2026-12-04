# Prize Hunter — evidence-backed competition tracker

Built for **Kiroween 2026** with [Kiro](https://kiro.dev). An offline-first
tracker for hackathons and prize competitions whose entire value proposition
is honesty: every record is evidence-backed or explicitly marked unknown,
every deadline is a live countdown, and opening an entry page requires a
typed human confirmation. The app never submits anything anywhere.

**Zero dependencies. No build. No network. Open `index.html`.**

## Run it

1. Clone the repo.
2. Double-click `index.html` (or serve the folder; both work).

## Test it

- `node --test test_app.js` — 16 model tests (deadline queue, staleness,
  ranking, checklist, entry gate, storage corruption).
- `node test_dom.js` — DOM-fixture test of the UI wiring.

Both suites must pass before any commit (see `.kiro/hooks/README.md`).

## Features

- **Deadline queue** — competitions sorted by deadline with live countdowns,
  a "closing today" state, and an honest "Closed" section for the dead.
- **Verified vs unknown** — eligibility is labeled per record; `verified`
  requires an evidence URL; fixtures wear a permanent FIXTURE badge.
- **Staleness** — records unverified for more than 7 days say
  "stale — verify rules". No false freshness, ever.
- **Cash / non-cash value, effort hours, and your rank** — two views: the
  deadline queue (time decides) and My picks (you decide).
- **Editable checklists** — per-competition preparation items, persisted
  locally.
- **Approval-gated entry** — the entry URL only opens after typing `ENTER`;
  `javascript:` and malformed URLs are refused outright.

## How Kiro built this

- **Spec first.** `.kiro/specs/prize-hunter/requirements.md` states ten EARS
  requirements before any code: the queue, the honesty layer (REQ-4), the
  entry gate (REQ-6), zero dependencies (REQ-8), and the test surface (REQ-9).
- **Steering as law.** `.kiro/steering/product.md` pinned the
  no-auto-submission, no-scraping, no-false-freshness, offline-first rules
  before implementation.
- **Tests as the gate.** The hook contract in `.kiro/hooks/README.md` requires
  both suites green before every commit; the implementation session ran them
  to 16/16 + DOM fixture before anything was published.
- **The agent authored every line** — model, UI, fixtures, tests, and docs —
  in one autonomous session against those constraints.

## Seed data disclosure

The bundled records (including the Kiroween 2026 entry and the
Zyrelyx/SLAY fixture) are **labelled fixtures with provisional dates**.
Verify official rules before treating any contest as live. This is stated in
the app itself, not just here.

## License

MIT — see `LICENSE`. The `.kiro/` directory ships at the repo root by design.
