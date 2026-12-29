# Bookshelf: changelog

Bookshelf is an e-reader for the books on Marcos's shelf (The Book of Hunny, Winnie-the-Pooh, Hobbitaciones and the classics), in English and Spanish, with their drawings. It lives at /kit/bookshelf. It began as Hunny (/kit/hunny), whose books, drawings, edits and places on the device it keeps; Hunny's own changes, up to 3.4.8, are in its changelog.

## How versions are numbered

Every push to Vercel that changes the app gets an entry here. The first push was 0.1.0, and each version after it jumps by how big its push was:

| Jump | When |
| :--- | :--- |
| +0.0.1 | a small change |
| +0.0.2 or +0.0.3 | a bigger one |
| +0.0.5 | a big one |
| +0.1.0 | one too big for that (the last number goes back to 0) |
| +0.5.0 | only something massive |
| 1.0.0 | a milestone Marcos may name; without one, the count rolls on through it |

The second and third numbers are single digits and roll over like an odometer (1.0.9, then 1.1.0). Only the first can pass 9.

## Bugs Marcos reported

- **0.1.3** Switching the shelf between list and covers holds what the reader is looking at: at the shelf's top, the top; further down, the book at the middle of the screen. Holding only the middle book sent the shelf down after it when the covers came back from the top of the list. Switch views at the top and halfway down before shipping.
- **0.1.2** Home's door is a hollow in the honey house, never the coral of the icon set.

Open: none known.

## 0.1.3 · 2026-12-28 22:00

**Claude:** Back from the list, the covers stay where you were. They used to wander off after whichever book sat in the middle.

- **Bug fix.** Marcos, 29 Dec: "Also there's a big, when coming back from list view the book cover view scrolls down"
  - Cause: switching views held the book nearest the middle of the screen in place. From the top of the list that book lay far down among the covers, so the shelf scrolled down after it.
  - Don't: anchor a view switch on the middle alone. At the top, the top holds; further down, the middle book still holds, so a reader halfway down keeps their place.
- Shipped in the same push as 0.1.0, 0.1.1 and 0.1.2. ([#651](https://github.com/onexmac/nerv/pull/651))

## 0.1.2 · 2026-12-28 22:00

**Claude:** Home moved to the far left of the footer and painted itself honey. The door is a doorway now: come on in.

Asked by Marcos, 29 Dec: "Home ought to be hunny orange. And let's have it next to the burger menu at the bottom", then "Not red door, hollow" and "Home button on the far left of the footer".

- Home is a key of the footer, at its far left, before the chapter's title. It was the cottage at the top of the contents sheet, which is gone.
- The house is the theme's honey, its knob and chimney puff too, and its door is a hollow the footer shows through.
- A tap plays its story (the house hops, the door swings, the chimney puffs) and closes the book back onto the shelf. On the shelf it folds away with the burger, as the burger does.
- Shipped in the same push as 0.1.0, 0.1.1 and 0.1.3. ([#651](https://github.com/onexmac/nerv/pull/651))

## 0.1.1 · 2026-12-28 22:00

**Claude:** The keys are drawn in dark ink now, with a light along their top, and every one has a little story when you tap it. Mostly bouncy. The quill is a feather about it.

Asked by Marcos, 28 Dec: "This! Let's do a dark version, but instead of shadow at the button, highlight at the top. Then let's animate!", then "Let's do the animation. Hunny+calm, springy" and "Try them in eva02".

- The reader's keys are the dark flat icon set: solid forms in the page's ink, a thin light rim along their top edges instead of a shadow below. They take the page's ink, so they sit dark on paper and light on the shelf or a night page; a kept page's bookmark turns the accent.
- Each plays its story on springs, the Hunny stories held to Calm's restraint: Aa pools into ink and grows back, the bookmark drops from an invisible ledge and squashes as it lands, the quill sways like a feather and writes a flick, the quote marks grow and bump into each other, the copy page slides off and back, the bin's lid flips, undo swings back, the check pools and grows back, reload spins once, and the line spacings gather and spring out to their spacing.
- The Contents key flows from the bars into an X while the contents are open and back when they close, and the shelf's view key from the bars into the grid and back, both on a spring that turns around where it is if tapped mid-flow.
- Shipped in the same push as 0.1.0, 0.1.2 and 0.1.3. ([#651](https://github.com/onexmac/nerv/pull/651))

## 0.1.0 · 2026-12-28 22:00

**Claude:** Hunny got a new name on its spine. Same books inside, same pages you left off on, a bigger shelf's worth of title.

Asked by Marcos, 29 Dec: "Let's do this let's I unlist the current hunny app from […]. Eva01 will be 00; Eva02 will be Eva01 let's Hasshin it under a new name let's call it kit/Bookshelf"

- Bookshelf is Hunny's reader at /kit/bookshelf, named Bookshelf over the shelf, in its list of changes and on the home screen. Its books, drawings and edits are Hunny's, and so is what it keeps on the device: a reader's places, bookmarks and highlights come with it.
- Hunny is taken off the portal's list; its address still opens it.
- The labs move up: eva01, the workshop, is eva00; eva02, the next release, is eva01, and both are Bookshelf's now.
- Shipped in the same push as 0.1.1, 0.1.2 and 0.1.3. ([#651](https://github.com/onexmac/nerv/pull/651))
