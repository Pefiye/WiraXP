# Log — User Name Persistence (Lock Screen + Code Typer Leaderboard)

**Date:** 2026-11-29  
**Agent:** OpenClaude (Claude Opus 4.8)  
**Branch:** `main`  
**Repo:** /home/Pefiye/Documents/ Projects/Personal Projects/WiraXP

## Summary of work

Implemented two requested features:

1. **Editable user name on the LockScreen** — clicking the name (or pressing Enter/Space while focused) opens an inline input bound to `userName`. Pressing Enter or blurring persists the trimmed name to `wiraSave` under key `userName` and closes the editor. Falls back to `'User'` when empty/not set.

2. **Code Typer remembers leaderboard name** — `leaderboardName` is seeded from the persisted lock screen name (`wiraSave.getPreference('userName', '')`), falling back to `persisted.leaderboardName` then `''`. The existing `submitLeaderboard` flow already builds the leaderboard entry via `mergeRunIntoStats`, so submission works without re-typing.

## Files changed (my edits only)

### `src/lib/components/os/LockScreen.svelte`
- Imported `wiraSave` from `$lib/stores/wiraSave.svelte`.
- Added `USER_NAME_KEY = 'userName'` constant.
- Added `userName = $state(wiraSave.getPreference<string>(USER_NAME_KEY, 'User'))`.
- Added `isEditingName = $state(false)`.
- Added `saveUserName(next)` helper: trims input, defaults empty to `'User'`, calls `wiraSave.setPreference(USER_NAME_KEY, userName)` then `wiraSave.flushNow()`, sets `isEditingName = false`.
- Right column restructured so the login button now shows a static `{userName}` with "Click to log on" subtitle (no longer clickable to edit — it only calls `systemState.unlock()`).
- Added a separate "Edit profile" hyperlink-style `<button>` (blue underline, `text-[#ffd966]`, hover `#ffeb99`) placed outside the login button. Clicking it (or Enter/Space) sets `isEditingName = true`, revealing an inline `<input bind:value={userName}>`. Blur or Enter saves via `saveUserName`.

### `src/lib/apps/code-typer/CodeTyperApp.svelte`
- Added `const lockName = wiraSave.getPreference<string>('userName', '');` near the state declarations.
- Changed `let leaderboardName = $state(persisted.leaderboardName ?? '');` to `let leaderboardName = $state(persisted.leaderboardName || lockName || '');`.

## Pre-existing working-tree state (NOT my edits)

Several other files were already modified/untracked before my session and are unrelated to this task:
- `src/lib/apps/logic-lab/*` (9 files), `src/lib/apps/notepad/NotepadMenuBar.svelte`, `src/lib/apps/regex-detective/*` (4 files) — these were staged-but-uncommitted on `main` ahead of `origin/main` by 1 commit.
- `.openclaude/` untracked directory.

I only touched `LockScreen.svelte` and `CodeTyperApp.svelte`.

## Verification performed

- `npm run check` (svelte-check): 0 warnings, 0 errors from my files. The single remaining error is in `src/lib/components/os/ShutdownScreen.svelte:23` ("Property 'boot' does not exist on type 'SystemStateStore'") — this **pre-exists on `main`** (verified via `git stash`) and is unrelated to this task.
- `npm run test:unit -- --run`: 9 files / 56 tests passed.

## How to revert

Revert only my two files:

```
cd "/home/Pefiye/Documents/ Projects/Personal Projects/WiraXP"
git checkout -- src/lib/components/os/LockScreen.svelte src/lib/apps/code-typer/CodeTyperApp.svelte
```

Or restore from HEAD if they were staged:

```
git restore --staged --src ... (if applicable)
git checkout HEAD -- src/lib/components/os/LockScreen.svelte src/lib/apps/code-typer/CodeTyperApp.svelte
```

After reverting, re-run `npm run check` and `npm run test:unit -- --run` to confirm the tree returns to its prior state (modulo the pre-existing ShutdownScreen error and the other pre-existing modified files).

## Notes for the next agent

- Do not modify `AGENTS.md` (it explicitly forbids modification).
- The `/log` folder at repo root was not writable (`mkdir /log` → Permission denied as user `Pefiye`); this log was written to `log/` inside the project instead.
- System info: Linux Laptop2 7.1.13-200.fc44.x86_64, Fedora 44 (KDE Plasma), Node v24.22.3, npm 11.19.1.
- The lock-screen name and CodeTyper leaderboard name share the same `userName` preference key, so changing the name on the lock screen pre-populates CodeTyper submissions.
