# Steering — Tech

- One `app.js`: pure model first, `module.exports` for Node, browser UI
  guarded behind `typeof window/document` checks. No framework, no bundler.
- All dates are `YYYY-MM-DD` strings; validation must reject impossible
  dates, not just the shape.
- State key: `prize-hunter-v1`. Corrupted storage resets to labelled seeds —
  never crashes.
- Entry gate: `requestEntry`/`confirmEntry` are the ONLY path to
  `window.open`; they refuse non-http(s) URLs.
- MIT license; `/.kiro` always ships in the repo root (Kiroween judging).
