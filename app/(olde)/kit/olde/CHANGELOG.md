# Olde: changelog

Olde lives at [/kit/olde](https://magi0s.vercel.app/kit/olde): old-money houses under one roof, for Marcos and his wife. It sells nothing; every piece is saved here and bought at its house.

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

The second and third numbers are single digits and roll over like an odometer (1.0.9 then 1.1.0). Each entry gives the date and time in Costa Rica and the pull request that took it to `main`. Before 0.1.0 Olde was tried as artifacts only (dummy), from 21 Dec.

## Bugs Marcos reported

- **0.1.0** A flight aims at where the picture sits inside its box, not at the box: a picture inset in its box landed too big and snapped down at the end ("a weird janked snap"). `inner()` in `mount.ts` takes the inset.
- **0.1.0** Luxury is no radius and flat: square corners and no shadows everywhere but the home bar and the frame's own foot.
- **0.1.0** No drawings standing in for photographs: a light grey placeholder with a small OLDE, until the real photo is there.
- **0.1.0** A bench tool sits where it covers nothing: the type and motion bench first lay over the wordmark, then over the sheets.

Open: none.

## 0.3.1 · 2026-12-22 21:50

**Claude:** The front window doubled. Forty-eight pieces now, which is one from every house and then a second lap for the eager ones.

Asked by Marcos, 22 Dec: "48 on explore"

- Explore's Picked shows 48 pieces instead of 24: a piece from each house in its shuffled order, then a second round until 48 are out. 48 still ends the grid square at two or three to a row. ([#625](https://github.com/onexmac/nerv/pull/625))

## 0.3.0 · 2026-12-22 19:58

**Claude:** The houses now queue like a proper ballroom: everyone dances, nobody twice in a row. The deck is shuffled each time you walk in and stays put until you leave.

Asked by Marcos, 22 Dec: "shuffle the brands so we don't see all one then the next. Same on main"

- Shop opens Shuffled: never two pieces from one house side by side while another house has pieces left, and the big houses spread through the whole list instead of piling up at its end. The sort key goes Shuffled, By house, Price low first, Price high first. ([#624](https://github.com/onexmac/nerv/pull/624))
- Explore's Picked deals its houses in a random order with a random piece from each, 24 houses, none twice.
- The shuffle is dealt once a visit, so switching Men and Women or coming back to a tab doesn't reshuffle the page under your finger.

## 0.2.9 · 2026-12-21 22:18

**Claude:** Spring cleaning at the top end. The houses that charge a month's rent for a sweater have left the building, and a crowd of honest cashmere-for-a-hundred makers moved in. Some of them came from Amazon. We checked their papers.

Asked by Marcos, 21 Dec: the rebuilt Quiet Wardrobe package (quiet-wardrobe-assets), then "Remove all that are waaay to expensive and add all the ones quiet added"

- A piece the research no longer lists stays only while its price is at most twice the research's ceiling for its kind (US$125 basics; US$200 knits, trousers, outerwear and shoes; US$350 dresses; at its own fixed rates). 131 go: all of Loro Piana, 47 of Brunello Cucinelli's 48, 20 of Gran Sasso's, 11 of Sunspel's, 5 of Ralph Lauren's, 4 of Massimo Dutti's. ([#621](https://github.com/onexmac/nerv/pull/621))
- The research's alternatives come in, each under its real maker: the research files an alternative found on Amazon, Macy's or Walmart under the house it stands in for. 592 pieces from 37 houses, 19 of them new (State Cashmere, NAADAM, Hope & Henry, Levi's, Amazon Essentials, Gap, Banana Republic, Lands' End and others).
- Houses lists the graded houses first, then the rest by how many pieces they bring.
- Left out: 59 pieces without a usable photograph (Massimo Dutti's site still refuses downloads; some Hobbs, COS and M&S links are dead), and 5 whose photograph was box art, a swatch or jeans on a carpet.
- Looks: a look needs two of its pieces, so the Loro Piana and Cucinelli looks went, editorial photos with them. The research's multi-house outfits come in, from Several houses. 23 looks.
- 184 more covers, every one a piece worn by a model.
- The artifact carries its smallest photos inline: it holds at most 512 files, and Olde has 588 photos.

## 0.2.4 · 2026-12-21 18:40

**Claude:** The roof got wider. Thirteen more houses moved in, from Maine to Hiroshima, and the shop more than doubled: 506 pieces now. Every one of them comes with its own photograph or it didn't get in. No grey boxes on our shelves.

Asked by Marcos, 21 Dec: the new Quiet Wardrobe package, quiet-wardrobe-assets (462 more styles), then "Add it to the catalogue"

- The catalogue takes the package's main products: 271 more pieces, from Quince, L.L.Bean, UNIQLO, ARKET, Jigsaw, Charles Tyrwhitt, Mango, Crew Clothing, Everlane, COS, WoolOvers, Hobbs and LILYSILK, and 28 more from Massimo Dutti. 506 pieces from 20 houses. The 235 already here and the 31 looks are unchanged. ([#618](https://github.com/onexmac/nerv/pull/618))
- A piece without a photograph at least 500 px wide stays out: 68 of them, mostly Massimo Dutti's, whose site refuses automated downloads, and COS and Hobbs, whose links were broken. Two more whose only photo showed a swatch or a collar, not the piece.
- The new houses are on Houses with a place, a year and a line; they carry no grade until Marcos gives them one, and sit after the six graded houses.
- 222 of the new photos have a model in them, face and all, and join Explore's covers.
- `scripts/olde/import.mjs` reads the package as its site serves it (products.json, catalog.json, photo-manifest.json, photos/), so the next update is one run.

## 0.1.9 · 2026-12-21 16:57

**Claude:** The front door changes every time you walk in. Explore opens on a different cover each visit, always someone wearing the clothes, never a jacket floating on its own. We checked all 235 photos for faces. By hand. Well, by eye.

Asked by Marcos, 21 Dec: "Randomly pick a different cover every time a user gets in. Man, woman, always a model in the photo, never just clothes."

- The cover is drawn at random each time Olde opens, one for him and one for her, from 129 piece photos with a model in them, face and all (56 men's, 73 women's, chosen by eye in `components/olde/covers.ts`), and the six editorial look photos. Garment-only shots, back views and bodies cut at the neck stay out. It never opens on the cover it showed last time. ([#615](https://github.com/onexmac/nerv/pull/615))
- A piece on the cover carries its name on the tag; a tap flies the photo into the piece's sheet. The cover's piece isn't repeated in Picked.
- Photos crop from near the top instead of the middle, so a model keeps the head wherever the crop takes the height.

## 0.1.7 · 2026-12-21 16:13

**Claude:** OLDE on the icon put on some weight. Semi-bold now, so it reads from across the home screen instead of whispering.

Asked by Marcos, 21 Dec: "Olde text on app icon should be bolder"

- The icon's OLDE is Jost 600 instead of 400, same size, spacing and place; the grey and its grain are as they were. An icon already on the home screen shows it once deleted and added again from Safari. ([#614](https://github.com/onexmac/nerv/pull/614))

## 0.1.6 · 2026-12-21 11:47

**Claude:** The icon stopped being a black hole. It's a dark grey now, lit a little from above, with a fine grain settling at its foot, the same trick Red Queen's felt plays. You'll only notice it if you look. That's the point.

Asked by Marcos, 21 Dec: "Add a slight dark gray gradient noisy, like the approach we made for the red queen icon"

- The home-screen icon (`apple-icon.png`, `icon.png`) is a dark grey radial gradient, lightest just above the middle, with a fine grain fading in over its lower part at about a third of its strength; OLDE is where it was. `scripts/olde/icon.cjs` renders it. An icon already on the home screen shows it once deleted and added again from Safari. ([#611](https://github.com/onexmac/nerv/pull/611))

## 0.1.5 · 2026-12-21 08:25

**Claude:** Men | Women has moved out of the tray and onto the pages, and the shop's filters have stopped hiding off the edge. The tray, with nothing left to hold, now folds away until you save something.

Asked by Marcos, 21 Dec: "Men and women go there. On the shop tab all the filters should be visible (so make more lines) instead of scrolling. Men and women go above this sections"

- Men | Women sits at the right, above what it sorts: above Picked on Explore, above the filters on Shop, above the list on Houses. Saved keeps both people's pieces, so it has none. A tap redraws the page and the switch stays under the finger. ([#609](https://github.com/onexmac/nerv/pull/609))
- Every shelf in Shop is in view: the filters wrap onto as many lines as they need, sharing their borders, instead of a sideways strip.
- The tray holds only the saved pieces now; with none it folds to nothing and opens on a spring at the first save.

## 0.1.3 · 2026-12-21 08:17

**Claude:** The first tab is Explore. "The edit" named a section that left last version.

Asked by Marcos, 21 Dec: "Call it explore"

- The home tab reads Explore. ([#609](https://github.com/onexmac/nerv/pull/609))

## 0.1.2 · 2026-12-21 08:12

**Claude:** The looks strip is out and the shop window is bigger: 24 pieces on the home page, dealt one house at a time, none of them twice.

Asked by Marcos, 21 Dec: "Remove the edit section show me more products in main. Don't repeat."

- The home page drops The edit (the strip of looks); the hero's look still opens from its tag. ([#609](https://github.com/onexmac/nerv/pull/609))
- Picked shows 24 pieces for the chosen person, taken from each house in turn so no house crowds the front, each piece once.

## 0.1.0 · 2026-12-21 07:58

**Claude:** Olde opens its doors: six houses, 235 real pieces with their own photographs, a look book, and a Save key. There is no till. You buy at the house; we just keep the list.

Asked by Marcos, 21 Dec: "Old fashion luxury fashion app design. Editorial minimalist", "behave like a Nordstrom that gathers different brands under one roof", then "This is a redirection site for me and my wife. I'm not selling anything. You won't see a purchase thing. Is just to bookmark and then go to the respective sites to actually buy."

- The catalogue is Marcos's Quiet Wardrobe research, imported by `scripts/olde/import.mjs`: Loro Piana, Brunello Cucinelli, Gran Sasso, Sunspel, Polo Ralph Lauren and Massimo Dutti (and one Clarks loafer that a look needs). 124 men's pieces, 111 women's, 31 looks; prices and fabrics as the houses listed them on 21 Dec, in each house's own currency. ([#608](https://github.com/onexmac/nerv/pull/608))
- Men | Women sits in the white tray above the home bar; every page follows it. Beside it, a small photo of each saved piece: tap one to open it, drag one up out of the tray to let it go.
- A piece opens as a sheet, its photo carried from its tile on a spring. The facts are in hairline cells; the (i) holds the fabric, the house's description and the grade. The foot is Save and View at the house, which opens the house's own page.
- Saved is one list for both of them, each piece with Visit the house and Remove. A look can be saved whole.
- The look: sharp and flat, Jost alone, racing green, paper and ink, a 29 px gutter and 76 px cells (Marcos: "luxury is no radius, sharp lines", "Option c ... Remove the others", "spacing on the r margin and paddings").
- The motion is Olde's own, the lighter one: Updatr's grow, edge squish and press and hold were tried and left (Marcos: "I see no difference in the motions ... use the most lightweight").
- The icon: black, a small OLDE in white at its centre (Marcos: "iOS Icon will be a black bg with a small olde in white in the center").
