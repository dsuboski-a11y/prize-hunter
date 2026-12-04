# Prize Hunter — Design

## Data model
A `Competition` is:
`{ id, name, organizer, url, deadline (ISO), value_type: cash|non-cash,
value_amount, effort_hours, rank (int), eligibility: verified|unknown,
evidence_url (required when verified), last_verified (ISO), checklist: [{text, done}],
is_fixture: bool }`

## Deadline queue
Sort by `deadline` ascending. Countdown computed from the local clock;
records closing within 24h get a `closing-today` class; past-deadline records
drop to a "Closed" section instead of disappearing (honesty about time).

## Honesty layer
- `staleDays(record) = today - last_verified`; > 7 renders a
  "stale — verify rules" badge (REQ-4).
- Fixtures render with a permanent `FIXTURE` badge and a note that rules
  must be verified before being treated as live.
- No scraping: URLs are opened only when the user types ENTER at the gate.

## Entry gate
`requestEntry(competition)` returns `{ needsApproval: true, url }`; the UI
shows the URL and an input; only a typed `ENTER` match calls `window.open`.
Nothing is ever auto-submitted (REQ-6).

## Ranking
Ranks are 1..N; move up/down swaps neighbours; the queue view is sorted by
deadline, the "My picks" view by rank. Two honest views of the same data.

## Storage
`localStorage["prize-hunter-v1"]`, JSON, whole-state write on every mutation;
parse failures reset to seed fixtures (never crash on corruption).
