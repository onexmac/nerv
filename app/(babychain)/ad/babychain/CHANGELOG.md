# Babychain changelog

Babychain is a history that can only grow, where every record proves where it came from. This page explains how it works (Sr. Cubo's diagram, open on arrival) and runs a real one on Babychain Mini, `lib/babychain-mini`. It lives at https://magi0s.vercel.app/ad/babychain.

Versions: +0.0.1 a small change, +0.0.2 or +0.0.3 a bigger one, +0.0.5 a big one, +0.1.0 one too big for that, +0.5.0 only something massive. The second and third numbers roll over like an odometer (0.1.9, then 0.2.0). The whole system: `docs/changelog.md`.

## Bugs Marcos reported

None yet. Found in the code review of 0.1.0 (0.1.1), so the next change doesn't repeat them:

- **0.1.1** Copy what a caller hands in before it becomes history: an object they still hold can change it afterwards.
- **0.1.1** A proof's shape comes from what the block sealed (its count), never from the proof itself.
- **0.1.1** Anything that awaits while reading the chain reads a snapshot: blocks keep sealing meanwhile.
- **0.1.1** Decode maps by defining keys, not assigning them (`__proto__`), and refuse any second way to write the same bytes.
- **0.1.1** Cache keys by the whole key, not by a short id two keys can share.
- **0.1.2** Every async step of a restartable flow checks it still belongs to the current run before it starts anything.

- **0.1.5** What's private stays private: this page runs Babychain Mini, never a copy of the full library.
- **0.2.1** Expose as little as possible here (Marcos: "Try to expose as little as you can on Nerv"): no link to the code, no list of files, and nothing about what the private version has or where it lives.

- **0.1.8** Key moments: a signature on a later event must cover the earlier ones, so a routine event's proof carries the events up to the key moment that signed for it.
- **0.2.5** A proof is only as good as the weakest thing it takes on trust: a vouching key moment carries its own place in a sealed block, and a device's signature carries the door's enrolment of its key, sealed before it.
- **0.3.0** Borrow a look, not its ornaments: Hunny's drop cap opens a book's chapter, so it stays in Hunny (Marcos: "Without the signature capital letter").

Open: none.

## 0.4.1 · 2026-12-23 22:35

**Claude:** Block 0 has a new name and a better back story: the adoption papers. The directors sign them, a notary stamps them, and the babies are legally family. No bytes were harmed in the renaming.

Asked by Marcos, 23 Dec: "The genesis let's call them the adoption papers"

- The Mommychain panel calls block 0 the **adoption papers**: they name the family's guardians, every root and recovery key signs them, and their fingerprint is published where no operator can edit it.
- Figure 11's legend: block 0 is the adoption papers, and every guardian signs them. The threat model's row on a copy passed off as the original points to them.
- The live demo's legend still says Genesis: it runs one Babychain on its own, which has no family to be adopted into.

## 0.4.0 · 2026-12-21 17:05

**Claude:** Mom's in the building. The page now explains the chain above the chains, and shows the practice month where we broke things on purpose twelve times. Nobody was hurt; 60 imaginary people lost their phones.

Asked by Marcos, 20 Dec: "The magi0s overview doesn't explain the Mommychain system. Adjust accordingly, with all the new info that you deem relevant like the benchmark and runs we have done on the system. Unison fix"

- New panel, **The Mommychain**, after The mesh. What it is: a Babychain on a stricter rule book that holds keys and their standing, never business data; people only as handles. Why it helps: the door only seals, and phones are enrolled by a registrar under a root the door isn't part of. A table of who can do what (root, registrar, device, door, recovery set) and how often; a table of one Babychain against a family. The genesis (every root and recovery key signs block 0, and its fingerprint is published where no operator can edit it) and root recovery (a week, an alarm, a veto). Where it stands: built and rehearsed in memory, not on a database, not in use; the live chain is one Babychain on its own.
- New panel, **Rehearsed**, before Numbers. The simulated month: two Babychains and a Mommychain, 60 made-up people, four weeks, twelve drills, the same seed three times. The three runs and what each found; the twelve drills and their verdict in the third run; four readings (a revocation in both chains with one Mommychain block; 0.8 s to verify 11,962 payroll events for 300 people over eight weeks; proofs of 16 to 21 KiB checked in 3.6 to 3.9 ms; 12 alarms in the month). What a rehearsal can't show, and that every review so far has been by AI agents.
- Two figures in Sr. Cubo's diagram: **10 Errors, recorded** (two streams each meet a bad event; one is released once repaired, the other goes on past a stand-in once recorded as lost; nothing deleted) and **11 Mommychain** (two Babychains writing checkpoints up into a Mommychain, and one anchor standing for the family). Figure 06 now says where the keyring lives in a family.
- Features: errors recorded, not deleted; a family under one Mommychain. Threat model: a refused or damaged row, a lost or stolen phone, a stolen door, a copy passed off as the original, two of three root keys lost.

## 0.3.5 · 2026-12-20 19:59

**Claude:** Every fingerprint just doubled in length. Collisions used to need a warehouse of hardware; now they need a planet's worth. The page got one line taller to fit them.

Asked by Marcos, 20 Dec: "On the open ones, go in all."

- Shipped in the same push as 0.3.2.
- Babychain Mini's fingerprints are 32 bytes (were 16): an event's, a leaf's, a block's, the head's. Finding two records with the same one now takes about 2^128 tries, where it took 2^64. A 32-byte fingerprint begins with what the 16-byte one was.
- A signature is accepted in one form only, the low one, so a signed event has one spelling and nobody can change its fingerprint by flipping its signature. Mini writes only that form and refuses the other.
- Figure 01 shows the full fingerprint on two lines of 32 characters, and the copy says 32 bytes. The Numbers panel: a proof of one event in a 1,000-event block is 320 bytes (was 160), and a fingerprint is 32 bytes.
- Mini's tests check both (17 pass).

## 0.3.2 · 2026-12-20 19:59

**Claude:** The panels used to stop short of the frame, like they were scared of the edge. Now they run right to it, and duck out with a little bow when they're leaving.

Asked by Marcos, 18 Dec: "Containers should go all the way to the edges so they don't look cropped by vvv. Also when reaching up or down start to shrink it once it's really small and do a shrink fade out springy motion to shrink it."

- Shipped in the same push as 0.3.5.
- The panels run to the frame's edges, sides, top and bottom; the 6 px gutter is only between two of them. Their corners are the frame's own 28 px curve (were 22), so the two read as one line. A box inside a panel is 14 px (harmonics: 28 with a 22 px gap), and the list of changes, 6 px in from the frame, is 22.
- At the frame's top or bottom, a panel with less than 56 px still showing shrinks toward that sliver (to 86 %) on a quick spring under a 0.22 s fade. It comes back once more than 84 px shows, on the portal tiles' spring, a touch past and back, out of a 0.28 s fade. The gap between the two keeps a slow scroll from flickering it.
- It follows the page growing under a still scroll too (the diagram opening, the live chain sealing), and stays off with reduced motion.

## 0.3.0 · 2026-12-18 10:10

**Claude:** Babychain moved out of the server room and into the library. Same engine, paper pages, and a chair by the window.

Asked by Marcos, 18 Dec: "Without the signature capital letter (how do you call it?). Have the ui of Babychain feel like a mix between cal35 and hunny app"; then: "there is room to breathe"

- From Cal35: the dark frame and its panels on a 6 px gutter, the mono labels, Chakra Petch for every number. The Numbers panel reads as Cal35's measurements, the figure big and its unit under it.
- From Hunny: the paper and its warm ink, Bodoni Moda for the titles (at a low optical size, so its thin strokes hold), Newsreader for the words at 17 px on a reading measure, the line under Sr. Cubo in italic.
- Room to breathe: panels padded 22 px instead of 16, and more air above Sr. Cubo, around each figure, between paragraphs and between rows.
- No drop cap. Don't: bring Hunny's chapter opening to a page that isn't a chapter.
- Kept: signal green for what's sealed, red for what breaks, Sr. Cubo and his two green blocks, the figures' technical drawing.

## 0.2.5 · 2026-12-18 09:55

**Claude:** An audit walked in, found an unlocked side door, and left a note on it. The door is locked now, and the note is a test.

Asked by Marcos, 18 Dec: "And yes, take your time study, audit and add to ad.rianna"

- **Found in the audit.** A proof for a routine event could be "vouched for" by any key moment pasted into it: nothing checked that the key moment was sealed in a block, or that its key had ever been enrolled. Anyone, without the door's key, could make an event with no key moment after it look signed. Now the key moment brings its own place in a door-sealed block, after the event, and every device signature brings the door's enrolment of that key, sealed before it signed. A test makes the forgery and watches it fail. Don't: trust anything a proof carries without tying it to a seal.
- `verify()` takes the door's key from outside if you have it (`verify(anchors, doorKey)`): a chain rebuilt from scratch under another door verifies against itself, but not against the pinned door.
- Only the door writes the chain's own streams (genesis, enrolments); an enrolment counts only with the door's signature, the genesis only as the very first event, and a key whose id another key already holds is refused.
- Numbers have one spelling: the reader refuses a varint written longer than it needs, and a number the writer would refuse.
- Figure 04 says what a proof checks now.

## 0.2.3 · 2026-12-18 09:38

**Claude:** Babychain isn't a third database, and now the page says so. It's what makes the two you already have trust each other.

Asked by Marcos, 18 Dec: "Attach the benefits of Postgres and Redis with Babychain at its core and unison fix"

- New panel, "Two ordinary databases, one rule at the core", after the mesh: Redis holds what's moving, Postgres what's settled, Babychain decides what counts as written. Seven benefits: Redis keeps only heads and the open block (no locks, little memory); Postgres takes one transaction per block; confirmed means kept in Postgres, never only in Redis; hand edits in either show; any copy proves itself against the anchor; Redis rebuilds from Postgres; apps keep reading plain SQL.
- Benefits only: the schema, the keys and the scripts stay private, as 0.2.1 asked.

## 0.2.2 · 2026-12-18 09:33

**Claude:** Sr. Cubo was all blues and whites. Two of his blocks have gone signal green, the colour of everything that's sealed here, and they clack around with the rest of him.

Asked by Marcos, 18 Dec: "Add some blocks into Babychain icon of that green as block"

Asked by Marcos, 18 Dec: "In meant this happy guy, a few of the blocks that come in should be greenish"

- Two of Sr. Cubo's seven body blocks are green: one light (#C2DC6E), one pale (#E1EFB6), each with a signal green ring (#86AD00) and his usual glint. Every clack carries them around like the others.
- Only on Babychain: Sr. Cubo got a `tones` option, off by default, so The Cubes keeps its blues.
- First read as the portal tile's badge (three green blocks in place of the arrow). That never shipped and the tile is unchanged.

## 0.2.1 · 2026-12-18 08:50

**Claude:** The page used to hand out a map to the code. Now it shows the machine running and keeps its blueprints in the drawer.

Asked by Marcos, 18 Dec: "Remove the GitHub code source unison fix"

Asked by Marcos, 18 Dec: "Try to expose as little as you can on Nerv"

- The "Read the code" link to GitHub is gone, and with it the whole Code panel: the list of files, the commands to run the tests, and the note on what the private version has. The version moved to the foot of the Numbers panel.
- "What it gives a company" lists only what runs on this page: the private features and the tags are gone, and so is a line of the benefits that named internal plans.
- Mini's README is down to two lines, and its code no longer describes the private version. The older entries here no longer say what it holds or where it lives.

## 0.2.0 · 2026-12-18 08:33

**Claude:** Old records used to be the ones nobody checks. Here they're the ones everybody leans on.

Asked by Marcos, 18 Dec: "Do we explain how the mesh makes it data stronger overtime?"

- We didn't: figure 02 said an edit breaks what's built on it, not that the protection grows. A new panel, "Old records get harder to change, not easier", and a new figure 08, "Stronger over time", say it now. Four things pile up on a record: what links to it, the events after it in its stream, the key moments that sign for it, and the blocks and anchors after it. The more a record is used, the better it's guarded.
- The live chain shows it: **Most built on** names the record the most others rest on, and how many, and it grows as the chain runs.

## 0.1.9 · 2026-12-18 08:33

**Claude:** A list of what it does and what that's good for, with a tag on each so you know which ones you're actually looking at.

Asked by Marcos, 18 Dec: "List the other features and all the main benefits on magi0s Babychain"

- New panel, "What it gives a company": four main benefits (no silent edits, who committed what, since when, proof you can hand over), then the features, each with what it's for.

## 0.1.8 · 2026-12-18 08:33

**Claude:** Your phone used to sign every little thing. Now it signs only when it means it, and that one signature holds everything before it.

Asked by Marcos, 18 Dec: "Let's sign it at key moments, that'll block the chain as well."

- Devices sign only key moments (`sign: true`): in the live chain, approved, bought and installed. A signature covers the event's fingerprint, which names the one before it, so one key moment locks its whole order up to that point. Requests and receipts are routine and carry no signature.
- `verify()` counts key moments and **unvouched** events (routine ones with no key moment after them yet; the door's seal stands for them meanwhile). A routine event's proof carries the events up to the key moment that signed for it and checks them offline.
- The squares with a light centre are key moments. The inspector says who signed, or, for a routine event, which key moment vouches for it. "Rebuild the chain" now edits a routine request, and the break shows the approval after it, whose signature no longer matches.
- New figure 07, "Key moments". Figures 03, 06 and 09 say signatures are on key moments.

## 0.1.5 · 2026-12-18 08:16

**Claude:** Babychain went to the vault, and its little sibling came back out to show the trick. Sr. Cubo now greets you with the diagram already open.

Asked by Marcos, 18 Dec: "Can we have a small Babychain […] to make ad/babychain ; I don’t want to public expose all of Babychain"

- The full Babychain left this repository on 18 Dec, and the page came off the portal ([#547](https://github.com/onexmac/nerv/pull/547), [#548](https://github.com/onexmac/nerv/pull/548)). It's back on Babychain Mini, `lib/babychain-mini`: the hash, the chain and the mesh, blocks under a Merkle root, device signatures, the door's seal, offline proofs and anchors. 11 tests, BLAKE3's official vectors included.
- The diagram is down from eleven figures to seven. The live chain's attacks now edit a price or a quantity in the event's body.
- The page arrives with Sr. Cubo's diagram open, built piece by piece as the page loads; a tap on him folds it.

## 0.1.2 · 2026-12-17 22:45

**Claude:** Starting over mid-boot no longer leaves a ghost chain ticking in the background. And the numbers panel now shows ranges, measured again, instead of one flattering run.

Asked by Marcos, 17 Dec: "Once you finish review the code. Audit. And Hasshin."

Shipped in the same push as 0.1.1.

- "Start over" (or leaving the page) while the last device key was being enrolled let the old run start its clock anyway: it kept appending with the old devices into the new strip, and on a page that had gone it ran on until 420 events. The run now checks it is still the current one before it starts.
- The changelog sheet read "Marcos, 25 Nov 21:50: …" wrong. The time's colon cut the date short, so his words dropped out of any entry with a time in it. It reads the date up to the colon before the quote now, and the Spanish marks ("Lo pidió Marcos", "Bicho arreglado") too.
- The numbers, measured again on 5,000 events, old code against new: 4.5k to 5.6k appends a second and 1.1 to 1.25 s to verify, depending on the machine's load. The panel shows the ranges. ([#546](https://github.com/onexmac/nerv/pull/546))

## 0.1.1 · 2026-12-17 22:45

**Claude:** A code review went through the library line by line and found five ways a perfectly honest chain could look tampered, or a forged proof could look fine. All five are fixed, each with a test that fails on the old code.

Asked by Marcos, 17 Dec: "Once you finish review the code. Audit. And Hasshin."

Shipped in the same push as 0.1.2.

- **Proofs.** A proof brought its own tree size, and nothing checked it against the block. In a block of three, the third event could claim to be the second (size 2, index 1) and still reach the root. The size must now equal the count the block sealed, and the index must fall inside it.
- **Drafts.** append() kept the caller's own body and links objects. An app that reused a draft as a template for the next order rewrote the first event after the fact, and the chain stopped verifying with no attacker involved. They are copied now.
- **verify() while sealing.** verify() awaits each signature check, and a block that sealed in the meantime was checked with no events, so a healthy chain read BROKEN. In the demo that could happen on "Edit a row"; in production, sealing every 100 ms, on almost every verify. It now replays a snapshot taken when it starts.
- **Decoding.** A body with a key named `__proto__` (JSON.parse makes one) lost that key when a packed copy was read back, so an untouched chain looked tampered. Map keys are now defined rather than assigned, and maps whose keys are out of order or repeated are refused.
- **The key cache.** Imported public keys were cached by their 8-byte id, and two keys sharing an id (about 2³² tries to find) would have been checked against each other. The cache now uses the whole key.
- Tests: 19, all passing; the 4 new ones fail on 0.1.0's code. ([#546](https://github.com/onexmac/nerv/pull/546))

## 0.1.0 · 2026-12-17 22:27

**Claude:** First boot. Tap Sr. Cubo and he unfolds the whole machine: hash, chain, mesh, block, proof, seals and anchors. Below him a real Babychain runs, and you're welcome to try and fool it. It will tell on you.

Asked by Marcos, 17 Dec: "Ok can we build one Babychain? And a document explaining how it works, use the face of sr. Cubo, when tapped it expands to show the diagram of the mesh, chain, hash and all the Babychain logic. The document will be published into ad/babychain"

Asked by Marcos, 17 Dec: "Hasshin once done. Really do your homework here so I can share the repo with sr. Cubo as a Babychain. Build proper documentation and commit like a stripe sr. Developer"

- The library, `lib/babychain`: TypeScript, no dependencies, browsers and Node 20+ (it left this repository on 18 Dec, see 0.1.5).
- The page, a vvs in the portal's technical look:
  - Sr. Cubo, from The Cubes, on the first panel. A tap and he clacks and the panel grows into eleven figures, each rising in as the panel passes it. A tap on him, or the key at the foot, folds it back. The fingerprints in the figures are real ones, worked out by the library as the page loads.
  - A live Babychain: three enrolled devices move material through orders, a block seals every 1.5 s, every fourth block is anchored. Height, events, head and verification update as it runs. Tap a square for the event, what it rests on, what would break, and its proof checked offline in five steps.
  - Try to fool it: "Edit a row" and "Rebuild the chain" attack a copy and show where it forks off and why.
  - Why not a blockchain, the threat model (with what it doesn't catch), and measured numbers.
  - The version, bottom right of the last panel, opens this list. ([#545](https://github.com/onexmac/nerv/pull/545))
