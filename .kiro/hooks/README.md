# Hooks

The project's verification hook contract (zero-dependency policy keeps it a
documented gate rather than an executable):

**Before every commit:**
1. `node --test test_app.js` — 16/16 must pass.
2. `node test_dom.js` — DOM-fixture assertions must pass.
3. Open `index.html` — queue renders, views switch, entry gate requires
   typed ENTER.

A commit that skips this gate is invalid.
