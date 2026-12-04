# Prize Hunter — Requirements (EARS)

## Purpose
An offline-first tracker for hackathon and prize competitions, built for
Kiroween 2026. Every claim a competition makes is either backed by evidence or
explicitly marked unknown. The tool never submits, never scrapes, never fakes
freshness.

## Requirements

- REQ-1 THE SYSTEM SHALL display a queue of competitions ordered by deadline
  (soonest first), with a live countdown and a "closing today" state.
- REQ-2 THE SYSTEM SHALL record, per competition, prize value (cash or
  non-cash), owner-effort estimate in hours, and a personal rank the user can
  reorder with explicit move controls.
- REQ-3 THE SYSTEM SHALL label each competition's eligibility as `verified` or
  `unknown`, and shall show an evidence link for every `verified` record.
- REQ-4 THE SYSTEM SHALL mark every record whose evidence was last verified
  more than 7 days ago as "stale — verify rules", and seed fixtures shall be
  labelled `fixture` so they are never mistaken for live data.
- REQ-5 THE SYSTEM SHALL provide an editable checklist per competition
  (add / rename / toggle / remove items), persisted locally.
- REQ-6 THE SYSTEM SHALL gate opening any external entry URL behind an
  explicit approval step (typed confirmation), and SHALL NOT submit anything
  automatically anywhere, ever.
- REQ-7 THE SYSTEM SHALL persist all user state in `localStorage` and survive
  reload, with corrupted storage falling back to the seed data safely.
- REQ-8 THE SYSTEM SHALL run with zero runtime dependencies, no network calls
  (except the user-approved external link open), and open from a plain
  `file://` double-click.
- REQ-9 THE SYSTEM SHALL expose its pure model functions on `window.PRIZE`
  and via `module.exports`, covered by `test_app.js` (node:test) and
  `test_dom.js` (DOM fixture).
- REQ-10 THE SYSTEM SHALL render correctly at a 375px mobile width without
  horizontal scroll.

## Acceptance (Kiroween 2026)
- New app built inside Oct 30 – Dec 4 2026; public repo with root `/.kiro`;
- functional judge demo URL (GitHub Pages); public video under 3 minutes;
- accurate Kiro-usage write-up.
