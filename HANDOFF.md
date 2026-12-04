# Prize Hunter — HANDOFF (sanitized)

## What this is
The Kiroween 2026 "Prize Hunter" new-app implementation, per Fortuna-AI
issue #35 intake: a distinct, evidence-backed competition tracker, built
fresh with genuine `/.kiro` specifications and real passing tests.

## State
- App: `index.html` + `app.js` (zero dependencies, `file://`-runnable).
- Tests: `node --test test_app.js` → 16/16 PASS; `node test_dom.js` → PASS
  (render, views, entry gate, model export).
- `.kiro/`: EARS requirements (REQ-1..REQ-10), design, tasks, steering,
  hooks contract.
- Seeds: 3 records, all labelled `fixture`; Kiroween record verified against
  the official rules URL; Zyrelyx/SLAY eligibility explicitly `unknown`.

## Verification commands (exact)
- `node --test test_app.js`
- `node test_dom.js`

## Remaining
- [ ] Publish to dedicated public repo (in progress — see issue #35 receipt)
- [ ] GitHub Pages judge demo URL
- [ ] Human: record <3min video, submit on Devpost

## Protections honored
No changes to Fortuna-Hybrid-Hackathon (public), Fortuna-AI content beyond
issue #35 comment, no Soup/observer systems, no secrets in this repo,
no paid compute, no automatic submission, no false freshness claims.
