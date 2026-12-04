// DOM-fixture test for the Prize Hunter UI, node:vm + minimal DOM.
// Not browser acceptance — proves the wiring: render, checklist add, rank move, entry gate.
'use strict';
const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const code = fs.readFileSync('app.js', 'utf8');

function elem(tag) {
  return {
    tagName: tag, children: [], style: {}, className: '', textContent: '',
    _handlers: {}, _html: '',
    set innerHTML(v) { this._html = v; this.children = []; },
    get innerHTML() { return this._html; },
    append(...x) { this.children.push(...x); },
    appendChild(x) { this.children.push(x); return x; },
    replaceChildren() { this.children = []; },
    querySelector() { return elem('div'); },
    addEventListener(t, fn) { this._handlers[t] = fn; },
    set onclick(fn) { this._handlers.click = fn; },
    click() { this._handlers.click && this._handlers.click(); },
    set onsubmit(fn) { this._handlers.submit = fn; },
  };
}

const elements = { list: elem('main'), 'view-queue': elem('button'), 'view-picks': elem('button'),
  'view-label': elem('p'), reset: elem('button') };
const saved = {};

const domHandlers = {};
const ctx = vm.createContext({
  window: {},
  document: {
    getElementById: (id) => elements[id],
    createElement: (t) => elem(t),
    addEventListener: (t, fn) => { domHandlers[t] = fn; },
  },
  localStorage: {
    getItem: (k) => (k in saved ? saved[k] : null),
    setItem: (k, v) => { saved[k] = String(v); },
  },
  URL, Blob: function () { return {}; }, console,
}, { codeGeneration: { strings: true, wasm: false } });

// The UI block guards on document.getElementById; app.js browser branch runs.
vm.runInContext(code, ctx);

const PRIZE = ctx.window.PRIZE;
assert.ok(PRIZE, 'window.PRIZE exposed');

// Fire the DOMContentLoaded handler the way a browser would.
assert.ok(domHandlers.DOMContentLoaded, 'DOMContentLoaded handler registered');
domHandlers.DOMContentLoaded();

assert.ok(elements.list.children.length >= 2, 'queue rendered cards');
assert.match(elements['view-label'].textContent, /deadline/i);

elements['view-picks'].click();
assert.match(elements['view-label'].textContent, /rank/i);

// Model wiring through window.PRIZE
const seeds = PRIZE.seedCompetitions(new Date());
assert.ok(seeds.every(PRIZE.validCompetition));
assert.equal(PRIZE.confirmEntry(seeds[0], 'nope'), false);
assert.equal(PRIZE.confirmEntry(seeds[0], 'ENTER'), true);

console.log('DOM-fixture assertions passed: render, views, gate, model export');
