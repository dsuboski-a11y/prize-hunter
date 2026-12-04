/* Prize Hunter — offline-first competition tracker.
   Pure model + browser wiring in one file. Zero dependencies.
   Node: module.exports = model. Browser: window.PRIZE + UI. */
'use strict';

/* ============ Seed fixtures (clearly labelled) ============ */

function seedCompetitions(now) {
  var t = now instanceof Date ? now : new Date();
  function inDays(n) { var d = new Date(t); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function today() { return t.toISOString().slice(0, 10); }
  return [
    { id: 'kiroween-2026', name: 'Kiroween 2026', organizer: 'Kiro (AWS) + Devpost',
      url: 'https://kiroween.devpost.com/', deadline: inDays(1),
      value_type: 'cash', value_amount: 100000, effort_hours: 6, rank: 1,
      eligibility: 'verified', evidence_url: 'https://kiroween.devpost.com/rules',
      last_verified: today(), is_fixture: true,
      checklist: [
        { text: 'Verify new-project rule against official rules', done: true },
        { text: 'Public repo with /.kiro at root', done: true },
        { text: 'Judge demo URL live', done: false },
        { text: 'Video under 3 minutes published', done: false },
        { text: 'Kiro usage write-up accurate', done: false } ] },
    { id: 'zyrelyx-slay-fixture', name: 'Zyrelyx / SLAY (seed fixture)', organizer: 'Fixture data',
      url: 'https://example.com/zyrelyx-slay', deadline: inDays(9),
      value_type: 'non-cash', value_amount: 0, effort_hours: 12, rank: 2,
      eligibility: 'unknown', evidence_url: '', last_verified: '2026-11-29',
      is_fixture: true,
      checklist: [
        { text: 'Confirm contest actually exists (fixture!)', done: false },
        { text: 'Verify eligibility rules at source', done: false } ] },
    { id: 'sample-verified', name: 'Sample verified contest (seed fixture)', organizer: 'Fixture data',
      url: 'https://example.com/sample-verified', deadline: inDays(20),
      value_type: 'cash', value_amount: 500, effort_hours: 3, rank: 3,
      eligibility: 'verified', evidence_url: 'https://example.com/rules',
      last_verified: today(), is_fixture: true,
      checklist: [ { text: 'Replace with a real, evidence-backed contest', done: false } ] }
  ];
}

/* ============ Pure model functions ============ */

function validCompetition(c) {
  function isRealDate(s) {
    var dt = new Date(s + 'T00:00:00Z');
    return !isNaN(dt.getTime()) && dt.toISOString().slice(0, 10) === s;
  }
  return !!(c && typeof c.id === 'string' && typeof c.name === 'string' &&
    typeof c.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.deadline) && isRealDate(c.deadline) &&
    (c.value_type === 'cash' || c.value_type === 'non-cash') &&
    typeof c.value_amount === 'number' && c.value_amount >= 0 &&
    Number.isFinite(c.effort_hours) && c.effort_hours >= 0 &&
    Number.isSafeInteger(c.rank) && c.rank >= 1 &&
    (c.eligibility === 'verified' || c.eligibility === 'unknown') &&
    (c.eligibility !== 'verified' || (typeof c.evidence_url === 'string' && /^https?:\/\//.test(c.evidence_url))) &&
    typeof c.last_verified === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.last_verified) && isRealDate(c.last_verified) &&
    (c.is_fixture === true || c.is_fixture === false) &&
    Array.isArray(c.checklist) &&
    c.checklist.every(function (i) { return i && typeof i.text === 'string' && typeof i.done === 'boolean'; }));
}

function daysBetween(a, b) { // whole days from a to b (b - a)
  var da = new Date(a + 'T00:00:00Z'), db = new Date(b + 'T00:00:00Z');
  return Math.round((db - da) / 86400000);
}

function sortByDeadline(list) {
  return list.slice().sort(function (a, b) {
    if (a.deadline === b.deadline) return a.rank - b.rank;
    return a.deadline < b.deadline ? -1 : 1;
  });
}

function sortByRank(list) {
  return list.slice().sort(function (a, b) { return a.rank - b.rank; });
}

/* status: closing-today | open | stale-open | closed */
function deadlineStatus(c, now) {
  var today = (now instanceof Date ? now : new Date()).toISOString().slice(0, 10);
  var d = daysBetween(today, c.deadline);
  var stale = daysBetween(c.last_verified, today) > 7;
  if (d < 0) return 'closed';
  if (d === 0) return 'closing-today';
  return stale ? 'stale-open' : 'open';
}

function formatValue(c) {
  return c.value_type === 'cash'
    ? '$' + c.value_amount.toLocaleString('en-US') + ' cash pool'
    : 'non-cash prize';
}

function countdownText(c, now) {
  var today = (now instanceof Date ? now : new Date()).toISOString().slice(0, 10);
  var d = daysBetween(today, c.deadline);
  if (d < 0) return 'Closed ' + (-d) + 'd ago';
  if (d === 0) return 'Closes TODAY';
  if (d === 1) return 'Closes tomorrow';
  return d + ' days left';
}

function moveRank(list, id, direction) {
  var ordered = sortByRank(list);
  var idx = -1;
  ordered.forEach(function (c, i) { if (c.id === id) idx = i; });
  var target = direction === 'up' ? idx - 1 : idx + 1;
  if (idx < 0 || target < 0 || target >= ordered.length) return false;
  var tmp = ordered[idx].rank;
  ordered[idx].rank = ordered[target].rank;
  ordered[target].rank = tmp;
  return true;
}

function addChecklistItem(list, id, text) {
  var t = String(text || '').trim().slice(0, 200);
  if (!t) return false;
  list.forEach(function (c) {
    if (c.id === id) c.checklist.push({ text: t, done: false });
  });
  return true;
}

function toggleChecklistItem(list, id, index) {
  list.forEach(function (c) {
    if (c.id === id && c.checklist[index]) c.checklist[index].done = !c.checklist[index].done;
  });
}

function removeChecklistItem(list, id, index) {
  list.forEach(function (c) {
    if (c.id === id && c.checklist[index]) c.checklist.splice(index, 1);
  });
}

/* REQ-6: nothing opens without explicit approval. */
function requestEntry(c) {
  if (!c || typeof c.url !== 'string' || !/^https?:\/\//.test(c.url)) return null;
  return { needsApproval: true, url: c.url, instructions: 'Type ENTER to open ' + c.url };
}
function confirmEntry(c, typed) {
  return String(typed).trim() === 'ENTER' && requestEntry(c) !== null;
}

/* ============ Storage ============ */

function loadState(storage) {
  try {
    var raw = storage.getItem('prize-hunter-v1');
    if (!raw) return seedCompetitions(new Date());
    var arr = JSON.parse(raw);
    if (!Array.isArray(arr) || !arr.every(validCompetition)) return seedCompetitions(new Date());
    return arr;
  } catch (e) { return seedCompetitions(new Date()); }
}
function saveState(storage, list) {
  try { storage.setItem('prize-hunter-v1', JSON.stringify(list)); return true; }
  catch (e) { return false; }
}

var model = {
  seedCompetitions: seedCompetitions, validCompetition: validCompetition,
  daysBetween: daysBetween, sortByDeadline: sortByDeadline, sortByRank: sortByRank,
  deadlineStatus: deadlineStatus, formatValue: formatValue, countdownText: countdownText,
  moveRank: moveRank, addChecklistItem: addChecklistItem, toggleChecklistItem: toggleChecklistItem,
  removeChecklistItem: removeChecklistItem, requestEntry: requestEntry, confirmEntry: confirmEntry,
  loadState: loadState, saveState: saveState
};

if (typeof module !== 'undefined' && module.exports) { module.exports = model; }

/* ============ Browser UI ============ */

if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.getElementById) {
  window.PRIZE = model;

  var STORAGE_KEY = 'prize-hunter-v1';
  function storage() {
    try { return window.localStorage; } catch (e) { return null; }
  }
  var competitions = loadState(storage() || { getItem: function () { return null; }, setItem: function () {} });

  function $(id) { return document.getElementById(id); }
  function persist() { saveState(storage() || { setItem: function () {} }, competitions); }

  function badge(c, now) {
    var s = deadlineStatus(c, now);
    var badges = [];
    if (c.is_fixture) badges.push('<span class="badge fixture">FIXTURE</span>');
    if (c.eligibility === 'unknown') badges.push('<span class="badge unknown">eligibility unknown</span>');
    if (s === 'stale-open') badges.push('<span class="badge stale">stale — verify rules</span>');
    if (s === 'closing-today') badges.push('<span class="badge closing">closing today</span>');
    return badges.join(' ');
  }

  function card(c, now) {
    var s = deadlineStatus(c, now);
    var done = c.checklist.filter(function (i) { return i.done; }).length;
    var el = document.createElement('article');
    el.className = 'comp ' + (s === 'closed' ? 'closed' : '');
    el.innerHTML =
      '<header><h2>' + c.name + '</h2><p class="meta">' + c.organizer + '</p></header>' +
      '<p class="countdown ' + (s === 'closing-today' ? 'hot' : '') + '">' + countdownText(c, now) + '</p>' +
      '<p>' + badge(c, now) + '</p>' +
      '<dl class="facts">' +
      '<dt>Value</dt><dd>' + formatValue(c) + '</dd>' +
      '<dt>My effort</dt><dd>' + c.effort_hours + ' h</dd>' +
      '<dt>Rank</dt><dd>#' + c.rank + '</dd>' +
      '<dt>Eligibility</dt><dd>' + (c.eligibility === 'verified'
        ? 'verified — <a href="' + c.evidence_url + '" target="_blank" rel="noopener">evidence</a>'
        : 'unknown') + '</dd>' +
      '<dt>Checklist</dt><dd>' + done + '/' + c.checklist.length + ' done</dd>' +
      '</dl>' +
      '<div class="checklist"></div>' +
      '<div class="controls"></div>' +
      '<div class="entry"></div>';
    return el;
  }

  function renderChecklist(container, c) {
    container.innerHTML = '';
    c.checklist.forEach(function (item, i) {
      var row = document.createElement('label');
      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = item.done;
      cb.onchange = function () { toggleChecklistItem(competitions, c.id, i); persist(); render(); };
      var span = document.createElement('span');
      span.textContent = item.text;
      var rm = document.createElement('button');
      rm.className = 'small'; rm.textContent = 'Remove';
      rm.onclick = function () { removeChecklistItem(competitions, c.id, i); persist(); render(); };
      row.append(cb, ' ', span, ' ', rm);
      container.appendChild(row);
    });
    var addForm = document.createElement('div');
    addForm.className = 'add-item';
    var inp = document.createElement('input');
    inp.type = 'text'; inp.placeholder = 'Add checklist item…'; inp.maxLength = 200;
    var btn = document.createElement('button');
    btn.textContent = 'Add';
    btn.onclick = function () { if (addChecklistItem(competitions, c.id, inp.value)) { persist(); render(); } };
    addForm.append(inp, btn);
    container.appendChild(addForm);
  }

  function renderControls(container, c) {
    container.innerHTML = '';
    var up = document.createElement('button');
    up.textContent = 'Rank up'; up.className = 'small';
    up.onclick = function () { if (moveRank(competitions, c.id, 'up')) { persist(); render('picks'); } };
    var down = document.createElement('button');
    down.textContent = 'Rank down'; down.className = 'small';
    down.onclick = function () { if (moveRank(competitions, c.id, 'down')) { persist(); render('picks'); } };
    container.append(up, down);
  }

  function renderEntry(container, c) {
    container.innerHTML = '';
    var open = document.createElement('button');
    open.textContent = 'Open entry page…';
    open.onclick = function () {
      var gate = requestEntry(c);
      if (!gate) return;
      container.innerHTML = '';
      var p = document.createElement('p');
      p.textContent = 'This opens an external site. ' + gate.url;
      var inp = document.createElement('input');
      inp.type = 'text'; inp.placeholder = 'Type ENTER to confirm';
      var go = document.createElement('button');
      go.textContent = 'Confirm';
      go.onclick = function () {
        if (confirmEntry(c, inp.value)) window.open(c.url, '_blank', 'noopener');
        else inp.value = '';
      };
      container.append(p, inp, go);
    };
    container.appendChild(open);
  }

  var lastView = 'queue';
  function render(view) {
    if (view) lastView = view;
    var now = new Date();
    var host = $('list');
    host.innerHTML = '';
    var list = lastView === 'queue' ? sortByDeadline(competitions) : sortByRank(competitions);
    var openList = list.filter(function (c) { return deadlineStatus(c, now) !== 'closed'; });
    var closedList = list.filter(function (c) { return deadlineStatus(c, now) === 'closed'; });

    function section(title, items) {
      if (!items.length) return;
      var h = document.createElement('h2');
      h.textContent = title;
      host.appendChild(h);
      items.forEach(function (c) {
        var el = card(c, now);
        host.appendChild(el);
        renderChecklist(el.querySelector('.checklist'), c);
        renderControls(el.querySelector('.controls'), c);
        renderEntry(el.querySelector('.entry'), c);
      });
    }
    if (lastView === 'queue') {
      section('Deadline queue', openList);
      section('Closed', closedList);
    } else {
      section('My picks (ranked)', openList);
    }
    $('view-label').textContent = lastView === 'queue'
      ? 'Sorted by deadline — time decides'
      : 'Sorted by your rank — you decide';
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('list')) return;
    $('view-queue').onclick = function () { render('queue'); };
    $('view-picks').onclick = function () { render('picks'); };
    $('reset').onclick = function () {
      competitions = seedCompetitions(new Date());
      persist(); render();
    };
    render();
  });
}
