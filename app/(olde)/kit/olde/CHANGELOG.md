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
