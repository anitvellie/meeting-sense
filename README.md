# Meeting Sense — Google Calendar Add-on

A 1-hour hackathon demo. Open a calendar event, pick what kind of meeting it is, and get a thoughtful recommendation: keep it, shrink it, or send an email instead.

---

## Setup

1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Rename the project to "Meeting Sense" (optional but helps).
3. Delete the default `Code.gs` content and paste in the contents of `Code.gs` from this repo.
4. Click the **+** next to "Files" → **Script** to confirm Code.gs exists (it should already).
5. Open **Project Settings** (gear icon on the left) → scroll to "Google Apps Script" and confirm the runtime is V8.
6. Still in Project Settings, click **Edit** next to `appsscript.json` (or toggle "Show appsscript.json" if you don't see it in the file list). Paste in the contents of `appsscript.json` from this repo, replacing everything that's there.

---

## Deploy as a test add-on

1. Click **Deploy** → **Test deployments**.
2. In the dialog, click **Install** under "Calendar".
3. Authorize the requested permissions (calendar read + write).
4. The add-on is now installed for your Google account only.

---

## Sideload to Calendar

1. Open [Google Calendar](https://calendar.google.com).
2. In the right sidebar, look for the add-on panel (puzzle piece icon or the gear icon → **Get add-ons**).
3. Your test deployment should appear automatically — if it doesn't, go to **Settings** → **Add-ons** → **Manage add-ons** and confirm it's listed and enabled.

---

## Demo script

Open any event on your Google Calendar — the Meeting Sense sidebar appears on the right with six buttons. Pick a goal (try **Decide** first), and you'll see a verdict in green, a brief reasoning section, a suggested agenda, and an attendee note. Click **Apply agenda** to write those items into the event description — reopen the event details and they're there. Click **← Back** to return to the picker and try a different goal. Hit **Update** to see what a graceful async handoff looks like, complete with a draft email. Hit **Relationship** last — the agenda is intentionally one line.

---

## Files

| File | Purpose |
|------|---------|
| `Code.gs` | All add-on logic — goal picker, recommendation cards, apply-agenda action |
| `appsscript.json` | Manifest: scopes, trigger config, add-on metadata |
