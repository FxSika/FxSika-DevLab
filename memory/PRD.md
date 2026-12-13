# FxSika DevLab — PRD

## Problem statement
Private, single-user AI-powered coding practice IDE that complements the Scrimba Fullstack Path: practical HTML/CSS/vanilla JS assignments with visual references, a real IDE, a sandboxed live preview, automated tests, AI review and a validated assignment generator. The full brief is in the conversation (sections 1–34).

## User choices
- No login (the user said it isn't needed because the app is only for them)
- AI: Claude Opus 5.5 (claude-opus-5-5) via the Emergent LLM key; feedback in English by default, Dutch available in Settings

## Architecture
- Backend: FastAPI + MongoDB. Collections: assignments, attempts, settings, ai_cache, ai_usage, assets, drafts, jobs. Uploaded assets go to Emergent Object Storage. Long AI calls run as background jobs that the frontend polls (/api/jobs/{id}) because the ingress times out at 60s.
- concepts.py holds the curriculum catalog with source labels: scrimba-public, your-list, beyond. seed_assignments.py holds 13 seeded assignments with hidden solutions. ai.py holds the review, hint, generate and repair prompts.
- Frontend: React + Monaco (with Emmet) + react-resizable-panels + JSZip + acorn.
  - lib/bundler.js turns the virtual file system into an iframe document. It inlines CSS and JS, resolves relative paths and assets, sets a CSP and adds loop protection.
  - lib/harness.js runs inside the sandbox and handles console capture, errors, a storage shim, a mock fetch (https://mock.devlab/*), navigation between pages and the test step operations.
  - lib/runner.js runs each test in a fresh hidden sandboxed iframe with a 4s timeout.
  - Pages: Challenges, Workspace, Generate, Attempts, Settings.

## Implemented (2026-12-13)
- Workspace IDE:
  - Files: tabs, file explorer (create, rename and delete files and folders), asset upload, ZIP import and export, single-file download.
  - Editing: formatting, find and replace, undo and redo, font size, fullscreen.
  - Panels: resizable, collapsible and maximizable, with the layout saved in localStorage.
  - Saving: autosave with a save indicator. Saves run one after another, and pending edits are saved when you leave the workspace.
- Live preview: sandboxed iframe with desktop, tablet and mobile sizes, Run, Refresh and Reset, page switching for multi-page projects, console capture and a Problems tab that also shows syntax errors from acorn.
- Reference design: a rendered, interactive demo of the solution, with Compare (side by side), enlarge and zoom.
- Automated tests:
  - Use a step-based test format that checks DOM, text, numbers, attributes, computed styles, layout, CSS rules, globals, function calls, console output and errors.
  - Run automatically after typing stops, with a status per requirement. Hidden tests are supported.
  - Results are tied to the code version they ran against.
- AI reviewer: review, explain error, explain code, why a test failed, another approach, free questions, and personal hints at levels 1–4. It runs automatically when test results change, results are cached per code version, and outdated feedback is marked. There is a daily request limit.
- Hints and solution: static hints 1–4. The level 5 solution reveal needs confirmation and opens a diff dialog where you choose whether to apply each file.
- Completion: needs all mandatory tests to pass, plus a design confirmation for exact-recreation assignments.
- Generator: form plus free text. Generated assignments are validated in the browser before publishing: test definitions, reference passes, starter fails, broken version fails, allowed concepts, assets present. Failed drafts are repaired automatically (up to 2 times), then published to the library.
- Knowledge settings: 3 statuses per concept, set per concept or per module, plus custom topics. Editor, AI and language preferences. JSON backup.

## Iteration 2 (2026-12-13)
- Mobile: bottom navigation bar; the Workspace becomes a tabbed layout (Brief / Files / Code / Preview / Tests & AI); Generate, Settings and Attempts pages stack and scroll.
- Look and feel: Sika the fox mascot (moods: idle, happy, thinking, sad, party) with speech bubbles in English or Dutch, a display font, colours per technology and per level, and card-based Challenges grouped by level.
- Support levels per attempt: Guided (starter files with TODOs), Starter code (comments removed), Instructions only (empty linked files, required IDs listed, hints off).
- New Level 4 assignment Scoreboard v3: Game Console (clock, fouls, possession, undo, history, localStorage) and Level 5 Courtside Pro (keyboard shortcuts, configurable quarter length with validation, aria-live). New test step types: key and storage.
- Progress page: streak, 4-week heatmap, needs-repetition list, practised concepts, enabled concepts not practised yet (/api/progress; db.activity is updated on save and on completion).
- Fixes: localStorage shim in the reference page, saves keep a snapshot of the files at the moment they are queued, file actions are always visible on mobile.

## Iteration 3 (2026-12-13)
- Practise button: opens a dialog that first lists existing assignments for the concept. If there is none, or if you ask for a new one, it generates, validates, repairs if needed, publishes and opens the assignment with the chosen level and support mode.
- Where to find it: Progress page (needs repetition, practised and untouched concepts), every concept row in Settings → Knowledge, and the Challenges page when filtered to one concept (also from its empty state).
- Generator change: the selected concepts are now the focus concepts. Allowed concepts are the focus concepts plus everything you have enabled, and the focus concepts become the assignment's required concepts.
- The generate, validate, repair and publish steps now live in one shared module: lib/generateFlow.js.

## Iteration 4 (2026-12-13)
- Topic packs: the Practise dialog has a "Build a full topic pack (Level 1 → 5)" button. It generates and validates one assignment per level in sequence; all five share a series id (pack-*), and each later level asks for a theme that differs from the earlier ones. Each result can be started with the support mode recommended for its level.
- Scoreboard v3 (Level 4, version 2): 24-second shot clock (counts down with the game clock, resets on possession change or with the reset button, switches possession when it runs out), 3 timeouts per team (pause the clock, logged, never below 0), NEW GAME now also resets possession, clocks and timeouts. 15 tests.
- Courtside Pro (Level 5, version 2): statistics per team (1PT/2PT/3PT, corrected by undo), JSON export into #export-el plus a file download, keyboard shortcuts A/L (fouls), X (possession), R (shot clock reset), NEW GAME keeps the configured quarter length, scores announced via aria-live. 14 tests.
- The preview sandbox now allows downloads, and the harness no longer intercepts blob:, data: or download links.

## Iteration 5 (2026-12-13)
- Background packs: the pack queue lives in PractiseProvider (wraps the Shell) and is saved in localStorage (fx:packs). The dialog can be closed, building continues across pages, and after a reload an interrupted level restarts. A progress badge (n/5) shows in the activity bar, or as a floating pill on mobile; clicking it opens the pack dialog. A toast appears when a pack finishes. Building runs in the browser, so the app tab must stay open.
- Pack overview: Challenges has a "Topic packs" section with one row per series pack-*: name, date, a completed/5 progress bar, and 5 level slots (status icon, title; clicking opens StartDialog). Packs still building show live slot states.
- Restart support: restarting from My Attempts and from the Workspace Restart button keeps the attempt's support mode and its no-hints setting.

## Iteration 6 (2026-12-13)
- Cuter mascot Sika: gradient fur, big glossy eyes, blinking, wagging tail, ears that wiggle on hover, blush, a little collar; per-mood expressions (party hat with star eyes, thought bubbles, a tear). Gradient ids are unique per instance (useId). Animations are off with reduced motion.
- Pack certificates: PackCertificate (a gold medallion with the party mascot and "Pack master"). Shown in the pack row on Challenges (with a gold border) once all 5 levels are completed, and in the new "Pack certificates" section on Progress.

## Iteration 7 (2026-12-13) – PWA & offline
- Installable PWA: public/manifest.json (FxSika DevLab, standalone, shortcuts), fox icons in public/icons (192/512/maskable/apple-touch/favicon), meta tags in index.html, and an "Install app" button (beforeinstallprompt) in the activity bar and Settings.
- public/sw.js (cache fxsika-v2): API GETs are network-first with a 6 s fallback to cache (except /api/jobs and /api/ai); navigations network-first with index.html as fallback; hashed /static and /icons cache-first; jsdelivr (Monaco) and Google Fonts cache-first; hot-update and ws are not intercepted.
- warmCache() (components/Offline.jsx) runs on controllerchange, after 8 s and after a sync. It fetches the library, attempts, settings, concepts and progress, the 12 most recent attempts with their assignments, and the static/CDN resources already loaded.
- Offline outbox (lib/api.js, localStorage fx:outbox): PUT /attempts/:id, POST /attempts/:id/complete and PUT /settings are queued when offline (PUTs to the same URL are merged), and queued PUT data is merged into GET responses. flushOutbox uses a separate axios instance without interceptors and runs on the online event, at startup and every 20 s. Ordering: once the queue is non-empty, new saves join the queue as well.
- UI: the save indicator shows "Saved offline", then "Saved" after sync; OfflineBadge in the activity bar or as a mobile pill; a toast after syncing; errMsg gives a clear offline message. Online-only: AI, generating, new attempts, uploads.

## Iteration 8 (2026-12-13)
- Offline fallback hints: when offline (or on a network error), requestAI builds a local "Offline guide" item in AI Feedback. It includes the first syntax/runtime problem, the failing tests in order with their messages and test hints (hidden tests masked), and the next built-in hint, which is also unlocked in the Brief (hints_used is saved through the outbox). It respects no_hints and hints_disabled, and auto-review is skipped while offline.
- Offline pack download: a "Save offline" button on each complete pack row (Challenges). savePackOffline reuses or creates one attempt per level with the recommended support, caches the attempt, assignment and reference, warms the lists, and mounts a hidden Monaco editor so the editor and its workers are cached. The map is stored in localStorage fx:offlinePacks, and slot clicks open the saved attempt directly. The button then shows "Offline ready".
- Harness: external http(s) resources that fail to load (e.g. Google Fonts while offline) are now a console warning instead of a runtime error, so tests stay correct offline.
- Mascot celebration: Celebration overlay (confetti, a large party Sika in a gold medallion, "Pack master") appears when completing the last open level of a pack-* series. It closes on click, Esc or after 9 s, and confetti is off with reduced motion.

## Iteration 9 (2026-12-13)
- Visual example per exercise: clicking a card (or Start) opens StartDialog with a live, interactive example of the finished result (iframe of /api/assignments/:id/reference, scaled to fit; 1100 px wide on desktop, 420 px on phones; "Larger" toggle on desktop). Console/logic exercises without a visual reference show an "Example behaviour" console card built from their requirements. Works offline too (cached reference).

## Backlog
- P0: Expand seeded content toward 40 HTML / 60 CSS / 100 JS / 30 combined assignments, including levels 4–5.
- P1: Clear an attempt's completed status when its code later fails tests; check completion against saved code; more advanced concept detection in the generator; stricter numeric tolerance; prevent overwriting files when renaming a folder.
- P1: Optional single-owner login, because the API is public. Security: hide the solution source in the reference page (for example with pre-rendered screenshots), and limit network access from the preview and reference sandboxes.
- P2: Web Worker runner for pure logic exercises; screenshot similarity; backups that include uploaded assets.
