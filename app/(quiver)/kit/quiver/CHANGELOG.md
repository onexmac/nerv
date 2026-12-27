# Quiver: changelog

Quiver lives at [/kit/quiver](https://magi0s.vercel.app/kit/quiver): the Library screen of quiver.ai redrawn from Marcos's phone, with his own icon sets, as a place to try how it could work.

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

The second and third numbers are single digits and roll over like an odometer (1.0.9 then 1.1.0). Each entry gives the date and time in Costa Rica and the pull request that took it to `main`. Before 0.1.0 Quiver was tried as an artifact only (dummy), on 26 Dec.

## Lessons

- **0.1.0** Fold from pixels to pixels, never to "auto": motion measures that by collapsing the thing for an instant, and at the foot of the list the scroll jumps. `useHeight` in `components/quiver/flow.ts`.
- **0.1.0** The element under the finger stays in the page while it is carried (`.gone`): taken out, an iPhone stops telling the page about that finger. Its drawing too: one `html` object per icon (`model.ts`), or React writes it again under the finger.
- **0.1.0** A copy of an icon gets ids of its own: a mask that points at a hidden original draws nothing.

Open: none.

## 0.1.0 · 2026-12-26 23:56

**Claude:** First crate off the truck. Pick up any icon and it wiggles above your finger, sets go by their header, and nine dots spill the whole box. Drop something on Create new folder and watch it light up.

Asked by Marcos, 26 Dec: "Under kit/quiver recreate this screen"
Asked by Marcos, 26 Dec: "Add like a container with the title that can minimize the folder on the right corner, left to it add a two persons (bust) icon"
Asked by Marcos, 26 Dec: "do that folder container for all the folders and on top a smaller one with a dark gray background that says create new folder"
Asked by Marcos, 26 Dec: "Remove the gloss section instead add one for both rounded solid ones. The one in the middle should be collapsed and named playful. Allow drag and drop tapping on the header moves the whole set, grabbing an icon makes it wiggle with the icon round boxed a little above the finger"
Asked by Marcos, 26 Dec: "it has more icons so you allow the user to tap the 9 dots to expand the set in there"

- The Library as on Marcos's phone, 420 px wide, a vvt, with six of his icon sets whole (113 icons). An icon Quiver animated plays on a tap.
- Three folders: Today, Playful (starts minimized) and Rounded. The key at the right folds each to its title line; the people key does nothing yet.
- The nine dots open a set across the folder, six icons to a row, the icons coming out of the dots; another tap puts them back.
- Hold (180 ms) a set's header to carry the set, or an icon to carry the icon in a box 62 px above the finger, wiggling. The others make room on springs. Near the list's ends it scrolls. Over a minimized folder for 0.6 s, the folder opens.
- Over Create new folder the key glows inside; let go and the thing gets a folder of its own (an icon, in a "New set").
- An icon let go in another set asks "Did you mean to move this icon away from its set?": Confirm keeps it; Revert, or leaving the question any other way, flies it back.
- What is moved lasts while the page is open. ([#662](https://github.com/onexmac/nerv/pull/662))
