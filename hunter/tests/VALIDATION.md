# Validation — 2026-12-02

## Completed

- Reproducible esbuild production bundles, pinned package versions and lockfile.
- Eight Node test groups: partial XP and rounding; rejected invalid scores; level/rank/cap boundaries; theme AND/OR rules; deterministic leader ties; complete ru/de/en dictionaries including Swiss German; literal translation keys; no secret keys in production bundles.
- `database.sql` executed on Home projects in BEGIN/ROLLBACK: actual task → submission → approval, 6/8 = 30 and 8/8 = +10; request replay, stale decision/correction rejection; return/reject retaining prior credit; private fields excluded; unknown/null/pending/revoked/expired device tokens denied; confirmed-device settings; persistent unlocks/cycle rejection; event lease/ack; authenticated non-admin denied; direct table/internal-function privileges denied; real multi-level award to 100; custom skill title; new rules not changing existing profiles; preview and explicit rebalance preserving ledger and collection; theme no-op and cooldown/language preservation.
- `live-api.mjs`: real HTTP RPC with publishable key; public profile/state projection; five admin operations and unauthorized settings mutation denied. An early negative test exposed PostgreSQL NULL handling in an unknown-device authorization check; migration 004 fixes it with explicit coalesce(false), with regression tests for unknown/null/expired/revoked tokens.
- Browser, production API: profile picker, Миша with 0 XP/level 1, entire UI switches from browser English to profile Russian; skill panel, rank path, empty assignments/history; unbound language control disabled; direct `/admin/` shows real Supabase login.
- Browser, isolated explicit QA fixture: German admin review 6/8 shows 30 XP; approval removes pending row; copy creates a new assignment/code; next player visit shows reward; claim/skip, reload preserves 30 XP and does not show acknowledged reward.
- Browser responsive fixture: 390 × 844 German and 768 × 1024 English. Measured content width equals scroll width (375/375 and 753/753 after scrollbars). Long German skill labels wrap within nodes. Desktop inspected at approximately 1348 px.
- Initial profile contains no accepted tasks, XP or fake achievements. Integration fixtures roll back. Browser QA cannot write to real progress.

## Deliberate boundaries / remaining manual checks

- First real administrator cannot be chosen from an arbitrary existing Auth account. The parent must identify the email to bootstrap. Consequently real password login plus complete browser-to-production approval remains an acceptance check after bootstrap; database integration and isolated UI checks are already done.
- Stale concurrent-decision outcomes and exclusive event claims are tested at the database boundary. A load test with two simultaneous signed-in administrator clients has not been run. The write lock and version checks serialize decisions; no claim of stress testing.
- Actual iPhone/iPad Safari hardware, screen readers and audible speaker output are not available in this test environment. Responsive browser layout, native keyboard-focusable controls, modal focus, reduced-motion rules and gesture-time Web Audio setup are implemented; hardware acceptance is still recommended.
- Only Solo Leveling is installed. The real theme gate is tested using a transaction-local test-only previous-theme marker; a second finished visual package is intentionally not offered.
- Supabase security advisor: learning_rpg deny-all RLS tables are reported at INFO as having no policies, intentionally. Existing parent_control SECURITY DEFINER and project Auth password-protection warnings were not changed.

Deployment status and PR URL are recorded in the handoff, only after the actual Pages URL is checked.
