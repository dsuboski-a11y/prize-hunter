'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./app.js');

const NOW = new Date('2026-12-04T12:00:00Z');
const base = (over) => Object.assign({
  id: 'x', name: 'X', organizer: 'O', url: 'https://example.com/x',
  deadline: '2026-12-20', value_type: 'cash', value_amount: 100,
  effort_hours: 5, rank: 1, eligibility: 'verified',
  evidence_url: 'https://example.com/rules', last_verified: '2026-12-01',
  is_fixture: false, checklist: [{ text: 'a', done: false }]
}, over);

test('validCompetition accepts a complete record', () =>
  assert.equal(M.validCompetition(base()), true));

test('validCompetition rejects verified record without evidence', () =>
  assert.equal(M.validCompetition(base({ evidence_url: '' })), false));

test('validCompetition rejects bad dates, negative cost, unknown type', () => {
  assert.equal(M.validCompetition(base({ deadline: '2026-13-99' })), false);
  assert.equal(M.validCompetition(base({ value_amount: -5 })), false);
  assert.equal(M.validCompetition(base({ value_type: 'cashish' })), false);
  assert.equal(M.validCompetition(base({ checklist: 'nope' })), false);
});

test('queue sorts by deadline then rank', () => {
  const list = [base({ id: 'a', deadline: '2026-12-20', rank: 2 }),
                base({ id: 'b', deadline: '2026-12-10', rank: 3 }),
                base({ id: 'c', deadline: '2026-12-10', rank: 1 })];
  assert.deepEqual(M.sortByDeadline(list).map(c => c.id), ['c', 'b', 'a']);
});

test('picks sort by rank', () => {
  const list = [base({ id: 'a', rank: 3 }), base({ id: 'b', rank: 1 }), base({ id: 'c', rank: 2 })];
  assert.deepEqual(M.sortByRank(list).map(c => c.id), ['b', 'c', 'a']);
});

test('deadline status: closing today, open, closed', () => {
  assert.equal(M.deadlineStatus(base({ deadline: '2026-12-04' }), NOW), 'closing-today');
  assert.equal(M.deadlineStatus(base({ deadline: '2026-12-20' }), NOW), 'open');
  assert.equal(M.deadlineStatus(base({ deadline: '2026-12-01' }), NOW), 'closed');
});

test('stale badge after 7 days without verification', () => {
  assert.equal(M.deadlineStatus(base({ last_verified: '2026-11-20' }), NOW), 'stale-open');
});

test('countdown text honest at boundaries', () => {
  assert.match(M.countdownText(base({ deadline: '2026-12-04' }), NOW), /TODAY/);
  assert.match(M.countdownText(base({ deadline: '2026-12-05' }), NOW), /tomorrow/);
  assert.match(M.countdownText(base({ deadline: '2026-11-30' }), NOW), /Closed 4d ago/);
});

test('cash and non-cash value rendering', () => {
  assert.match(M.formatValue(base({ value_amount: 100000 })), /\$100,000/);
  assert.match(M.formatValue(base({ value_type: 'non-cash', value_amount: 0 })), /non-cash/);
});

test('rank moves swap neighbours; edges rejected', () => {
  const list = [base({ id: 'a', rank: 1 }), base({ id: 'b', rank: 2 }), base({ id: 'c', rank: 3 })];
  assert.equal(M.moveRank(list, 'c', 'up'), true);
  assert.deepEqual(M.sortByRank(list).map(c => c.id), ['a', 'c', 'b']);
  // now: a=1, c=2, b=3 — a can't rise, b can't sink
  assert.equal(M.moveRank(list, 'a', 'up'), false);
  assert.equal(M.moveRank(list, 'b', 'down'), false);
  // but c can rise and sink freely
  assert.equal(M.moveRank(list, 'c', 'down'), true);
});

test('checklist add / toggle / remove', () => {
  const list = [base({ id: 'a' })];
  assert.equal(M.addChecklistItem(list, 'a', '  New item  '), true);
  assert.equal(M.addChecklistItem(list, 'a', '   '), false);
  assert.equal(list[0].checklist[1].text, 'New item');
  M.toggleChecklistItem(list, 'a', 1);
  assert.equal(list[0].checklist[1].done, true);
  M.toggleChecklistItem(list, 'a', 1);
  assert.equal(list[0].checklist[1].done, false);
  M.removeChecklistItem(list, 'a', 1);
  assert.equal(list[0].checklist.length, 1);
});

test('entry requires approval; only typed ENTER passes', () => {
  const c = base({ url: 'https://example.com/enter' });
  const gate = M.requestEntry(c);
  assert.equal(gate.needsApproval, true);
  assert.equal(M.confirmEntry(c, 'yes'), false);
  assert.equal(M.confirmEntry(c, ' ENTER '), true);
});

test('requestEntry refuses malformed urls', () => {
  assert.equal(M.requestEntry(base({ url: 'javascript:alert(1)' })), null);
  assert.equal(M.requestEntry(null), null);
});

test('seeds are valid and fixtures are labelled', () => {
  const seeds = M.seedCompetitions(new Date());
  assert.ok(seeds.length >= 3);
  assert.ok(seeds.every(M.validCompetition));
  assert.ok(seeds.filter(c => c.id !== 'kiroween-2026').every(c => c.is_fixture === true));
  const k = seeds.find(c => c.id === 'kiroween-2026');
  assert.equal(k.eligibility, 'verified');
  assert.match(k.evidence_url, /^https:/);
});

test('state round-trips; corrupted storage falls back to seeds', () => {
  const store = new Map();
  const storage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v) };
  const seeds = M.seedCompetitions(new Date());
  assert.equal(M.saveState(storage, seeds), true);
  assert.deepEqual(M.loadState(storage).map(c => c.id), seeds.map(c => c.id));
  storage.setItem('prize-hunter-v1', '{broken json');
  assert.ok(Array.isArray(M.loadState(storage)));
  storage.setItem('prize-hunter-v1', JSON.stringify([{ bad: 'record' }]));
  assert.ok(M.loadState(storage).every(M.validCompetition));
});

test('kiroween deadline is the absolute official date, not relative', () => {
  const k = M.seedCompetitions(new Date('2026-12-04T12:00:00Z')).find(c => c.id === 'kiroween-2026');
  assert.equal(k.deadline, '2026-12-04');
});

test('v2: migrate, notes, status, submitted, archive, filter', () => {
  const c = M.migrate(base({ id: 'm' }));
  assert.equal(c.status, 'saved'); assert.equal(c.archived, false);
  const list = [c];
  M.setNotes(list, 'm', 'hello'); assert.equal(c.notes, 'hello');
  assert.equal(M.setStatus(list, 'm', 'bogus'), false);
  assert.equal(M.markSubmitted(list, 'm', '2026-12-04', 'javascript:alert(1)'), true);
  assert.equal(c.status, 'submitted'); assert.equal(c.receipt_url, '');
  M.setArchived(list, 'm', true); assert.equal(c.archived, true);
  assert.equal(M.filterList(list, 'zzz').length, 0);
  assert.equal(M.filterList(list, 'x').length, 1);
});

test('v2: v1 storage migrates and Kiroween has absolute deadline', () => {
  const store = { getItem: (k) => k === 'prize-hunter-v1' ? JSON.stringify([base({ id: 'old' })]) : null };
  const s = M.loadState(store);
  assert.equal(s[0].id, 'old'); assert.equal(s[0].status, 'saved');
  const k = M.seedCompetitions(new Date()).find(x => x.id === 'kiroween-2026');
  assert.equal(k.deadline, '2026-12-04');
});
