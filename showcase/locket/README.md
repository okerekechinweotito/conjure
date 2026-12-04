# Sticky Board

Simple sticky notes on a board that opens with empty notes ready to fill: each new note gets a random color and an empty spot, and you drag a note from anywhere on it.

## What it does

- A sidebar page with a board of sticky notes, inspired by Windows Sticky Notes.
- When the board opens with no notes, it starts with 8 empty notes in mixed colors and sizes, scattered and partly overlapping. They are saved at once and work like any other note.
- You type straight into a note. There are no popups or edit windows.
- Every change saves on its own: text, color, position and size.
- Each new note gets a random color, never the same as the last new note. You can change it later: yellow, light blue, light green, pink, orange, purple, lavender, white or light grey.
- Each new note lands in a random empty spot in the part of the board you can see. If there is no room there, it goes below the other notes.
- New notes are 360 x 320 pixels. Titles are 22px and note text is 19px.
- Notes keep their line breaks and spacing as typed. There is no bold, italic or list formatting.

Notes are saved as plain text in `notes.json` in the app data folder. Any agent or program that can read files can read them.

Upgrading from Locket 0.1.x: the old encrypted notes are not shown on the new board, because reading them needs the passphrase that this version removes. The old `vault.json` stays in the app data folder untouched.

## Install

1. Open the Kiro Crew dashboard and go to **Apps → Discover → Sources** (the gear icon).
2. Choose **Install from a local directory** and enter `/path/to/conjure/showcase/locket`.
3. Open **Apps → Library**, enable **Sticky Board**, and accept the trust dialog.

From a terminal on the Crew host you can also run:

```bash
kirocrew app install /path/to/conjure/showcase/locket
kirocrew app enable locket
```

The app id stays `locket`; only the shown name is Sticky Board. It needs `python3` on the Crew host.

## Use

1. Open **Sticky Board** from the sidebar. On an empty board, 8 empty notes are ready for you. Click one and start typing.
2. Press the green **Add Note** button for another note. If you delete every note, the board shows the button in its center, above the line "Add Notes to drag and place them around the Sticky Board", until you open the page again; then the 8 empty notes come back. Once there are notes, the button sits at the top right of the page. The new note is ready for typing at once.
3. Click any note to edit its title or text. Click outside when you are done; nothing is lost.
4. Hover or click a note to see its controls. The round dot changes the color. The bin deletes the note.
5. After a delete, press **Undo** within 6 seconds to bring the note back.
6. Drag a note from anywhere on it to move it. A click that does not move puts the cursor in the text; a press that moves 5 pixels or more moves the note. Because of this, dragging the mouse inside the text does not select words. Use double-click or Shift with the arrow keys to select text. Drag the bottom-right corner to resize.
7. **Ctrl+N** (**Cmd+N** on macOS) adds a note. This is untested inside Crew: the dashboard window may keep these keys for itself. The **Add Note** button always works.

The header shows **Saving...**, **Saved** or **Not saved**. If a save fails, press **Retry save**.

If the page does not open:

- Sticky Board tries to reach its backend 4 times, 1 second apart, while the backend starts. Then it shows the reason and a **Try again** button.
- "Sticky Board did not answer in time" means the backend is not running. Make sure the app is enabled in **Apps → Library**, then press **Try again**.
- "Sticky Board stopped" means the page hit an error while drawing. Saved notes stay on disk. Press **Reload**.

## Permissions

- No `permissions.api`: the page calls only its own backend at `/apps/locket/api/notes`, with a plain same-origin `fetch`. Crew signs and forwards those calls, and the page calls no Crew `/api/` route, so no entry is needed.
- `permissions.storage: true`: the backend saves notes in `notes.json` in the app data folder. Advisory.
- `permissions.network: false`: Sticky Board never talks to anything outside this machine. Advisory.

Only `permissions.api` is enforced by Crew today. The other fields are advisory markers.

---

Built with [Conjure](https://github.com/okerekechinweotito/conjure).
