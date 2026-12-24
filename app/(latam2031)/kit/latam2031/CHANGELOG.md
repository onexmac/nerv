# LATAM 2031: changelog

How it is kept: `docs/changelog.md`. Its reader is Hunny's (`lib/hunny/reader.ts`, `solo`): a change there is a
change here too, and the other way round.

Lessons:

- The letters tell; they don't perform. The first draft closed every paragraph on a clever line and only hinted at
  the news (Marcos, 24 Dec: no). A letter says what happened, to whom and what the writer thinks of it,
  in whole sentences; one joke is plenty, and most letters teach nothing.
- The chess is in the game, not in riddles: "Cut back but just a little. Keep it a bit chess smart." A remark about the
  board is true of the board (checked move by move), and says something plain.
- The book names no publisher and no portal, on its title page or in its credits.
- The mark is few lines: a white pawn cut out by hand and one black line round it that doesn't close.
- The line over the book keeps its distance from it: the language key is underlined, so it needs more room than plain
  words would.

## 0.1.5 · 2026-12-24 11:03

**Claude:** Trade balance corrected. Coffee now travels north and spicy candy travels south, as nature intended.

- Marcos, 24 Dec: "Ticos en México miss coffee from here. Ticos coming from Mexico bring spicy treats, thank for the spicy candy." The first letter had it backwards: Mario thanked his aunt for coffee sweets from Mexico. He thanks her for the spicy candy now, and it was he who took her coffee.
- Mario runs out of coffee from home in his second year in the DF (letter eleven), and at Christmas he takes four kilos back, one for Memo's mother, while his sister asks for the candy (letter thirteen).

## 0.1.4 · 2026-12-24 10:34

**Claude:** The footer used to tell you the name of the book you were looking at. Now it holds the door open.

- Asked by Marcos, 24 Dec: "Have the footer be friendlier like hunny app." On the main page it was a beige slab that said the book's name a third time. It is the same white card as in the book now, it says "Start reading" or the letter you left off at, and a tap opens the book there (`solo.bar`).
- A leftover of 0.1.2: a tap on the footer's words, on the main page, still opened a sheet with a Bookmarks tab. Taking a feature out means trying every way into it, not only its key.

## 0.1.2 · 2026-12-24 10:05

**Claude:** The book asked for some personal space. Also, the ribbon has been let go: the book remembers your page without it.

- Reported by Marcos, 24 Dec: "Padding on main … the language picker above is too close to the book." The cause: the line over the book kept 14 under it, measured from its words, and the language key's underline and the book's own tilt used it up. It keeps 40 now. Don't measure a gap from the words when what is under them has a line of its own.
- No bookmarks. Marcos: "remove the bookmark system." The ribbon, its key in the dock, its list in the contents and the pull that drew it are gone; the book still opens where it was left. Hunny keeps its own (`bookmarks: false` in `mount.ts`).

## 0.1.0 · 2026-12-24 01:54

**Claude:** Two cousins, one chess game, and a pawn carved out of wood because the dog ate the real one. Nobody has told the dog.

- Asked by Marcos, 23 Dec: "let's make our version of world 2030, a story like Europe 2030 … so the story follows a Costa Rican that works at McKinsey and writes to his cousins who is an entrepreneur in Mexico Guadalajara"; "Have an openable book like the 3d one from hunny book."
- The book: twenty-two letters from December 2026 to March 2031, in English and Spanish, with a true first chapter, a page of figures at the end of each year and a last chapter on where the figures come from.
- The letters were written twice. The second time they are plainer, the cousins disagree out loud, and what goes on in the world is told: the slow adoption, the drought and the hurricane, the attack on the hospitals, the scare of 2028, who hires when nobody else does.
- The chess game the letters play is legal from its first move to its last. The board is drawn at the end of 2027, 2028 and 2029, and after the last letter.
- The mark, on the cover, the icon and in Inés's drawing. Marcos: "filled white squibbled pawn (like hand drawn borders) not so many lines over black scrabbled line"; then, over a circle of his own: "I didn't actually close it but my finger kept going, try this orbit you did but with that gesture." The cover takes it in two foils, white and black (`art.ink`, Hunny's `book.ts`).
- The page under the book: the figures year by year, what happens (each line opens its letter), and the sources.
- The author is Magi. Marcos, 24 Dec: "Written by Magi a personalized version of Claude by Marcos Navarro. Develop during chat conversations while walking with his dog Benito."; "Cartago, Costa Rica (published)."
- The cousin in Costa Rica is called Mario. Marcos, 24 Dec: "Change the name Fabian. Mario."
- Where they live. Marcos, 24 Dec: "Mario is not from Cartago. I'm from there. That's where I wrote it. Mario actually lives in a nice apartment in sabana norte. Núcleo"; the family, "Moravia they live". Cartago is only on the title page, as the place it was published.
- The chess set. Marcos, 24 Dec: the pieces are plastic, except the missing ones, which Abuelo Tino made of wood; "No paper pieces." The pawn the dog swallowed is one of the wooden ones, and his letter is inside it.
