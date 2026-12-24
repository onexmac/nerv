// Babychain's page, in plain DOM so the portal and the Claude artifact run the same code: a vvs frame, Sr. Cubo on
// the first panel with the diagram of how it works already open (a tap on him folds it, the same panel shrinking),
// the live chain and the documents. It runs Babychain Mini (lib/babychain-mini).
import { animate } from "motion";
import { makeCubo } from "@/lib/axis-cube/cubo.js";
import { haptic } from "@/lib/histok/haptic";
import { springs } from "@/lib/histok/springs";
import { mountVvv } from "@/components/vvv/plain";
import { figures } from "./figures";
import { mountDemo } from "./demo";
import { changeLog } from "./log";

const FOLD = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 8L6 4L10 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>`;

const WHY: [string, string][] = [
  ["One global chain; every write waits for the last", "One chain per record; records append in parallel"],
  ["A block is a puzzle strangers race to solve", "A block is a timer: what arrived in the last 100 ms, under one root"],
  ["Consensus makes rewriting impossible", "Signatures, seals and anchors make rewriting visible"],
];
/** [what it does, what it's for] */
const FEATURES: [string, string][] = [
  ["Tamper evidence: edit a row and its block stops verifying", "No one changes history silently, not even whoever runs the database"],
  ["Key moments: devices sign approvals, purchases, installs", "Who committed what, with one signature locking everything before it; routine writes pay nothing"],
  ["Provable order, in every stream and across blocks", "Show the approval came before the purchase, not after"],
  ["Since when: every record sealed in a timed block, held by the next anchor", "Know when a record or a whole new feature began; backfilled data shows when it was really written"],
  ["One record, its own proof: a few hundred bytes, checked offline", "Show a bank or a buyer one record without opening the database"],
  ["The mesh: records name what they were built from", "Trace any number to its sources; old records get harder to change over time"],
  ["Missing records show: gaps in a stream's numbering", "A deleted event can't hide"],
  ["Errors recorded, not deleted: a refused row is kept as found, with the chain's own note of why", "The mistakes are part of the history too: what went wrong, when, and how it was settled"],
  ["A family under one Mommychain: one keyring, one anchor, revocations that never rewrite the past", "Many chains, one answer to who could sign, from when until when"],
];
/** The Mommychain: [who, what they can do] */
const ROLES: [string, string][] = [
  ["Root · a quorum of the directors' keys, e.g. 2 of 3", "Opens chains and names their doors, appoints registrars, revokes keys, replaces itself. A few times a year"],
  ["Registrar", "Enrols people's phones and laptops, and revokes them, saying since when. Daily"],
  ["Device", "Signs key moments in any chain of the family. Enrolled once, for all of them"],
  ["Door", "Seals its own chain's blocks, and writes its head up into the Mommychain"],
  ["Recovery · held apart, e.g. 2 of 3", "Replaces a root that lost its keys, after a week in which any root key left can stop it. Never, with luck"],
];
/** [one Babychain on its own, a family under a Mommychain] */
const FAMILY: [string, string][] = [
  ["The door seals blocks and enrols phones", "The door only seals; a registrar enrols, under a root the door isn't part of"],
  ["An enrolled key stays accepted", "A lost phone is revoked, saying since when; what it signed before still holds"],
  ["The door is fixed for good", "The root names a new door; the old one's blocks still verify"],
  ["Each chain keeps its own keys and anchor", "One phone for every chain; one anchor for the family"],
];
/** The rehearsal: three runs of the same simulated month, [run, what it found] */
const RUNS: [string, string][] = [
  ["First", "Four gaps. A stolen door left the real chain broken for good; a stolen phone's routine write still proved; one bad row stopped the whole chain; losing two of three root keys ended the family"],
  ["Second", "Three closed. After a stolen door the root vouches for the real chain, and its 9 signed events prove again; proofs show who wrote; a bad row holds only its own stream. Two root keys lost: still the end"],
  ["Third", "Every drill holds. A recovery set replaces a root that lost its keys, and a stolen one is vetoed; errors are recorded in the chain, not deleted; fingerprints doubled to 32 bytes"],
];
/** [drill, its verdict in the third run] */
const DRILLS: [string, string][] = [
  ["Phones lost and replaced at the assumed rates", "Measured"],
  ["A lost phone, cut off by the person's other device", "Held"],
  ["A stolen phone: writes before the report, and one backdated", "Held"],
  ["A planned change of door", "Held"],
  ["A stolen door that forks the chain and records first", "Held"],
  ["Two bad rows at month's end: one repaired, one lost", "Held"],
  ["Checkpoints stop for three days", "Held"],
  ["The store tampered with, three ways", "Held"],
  ["What reaches a person to review", "Measured"],
  ["A root key replaced", "Held"],
  ["Two of three root keys lost; then a stolen recovery", "Held"],
  ["Size and speed after the month", "Measured"],
];
/** [value, unit, what] measured in the rehearsal */
const REHEARSED: [string, string, string][] = [
  ["1", "block", "of the Mommychain, for a revocation to take effect in both chains"],
  ["0.8", "s", "to verify a payroll chain of 11,962 events: 300 people over eight weeks"],
  ["16–21", "KiB", "for one record's proof, checked offline in 3.6 to 3.9 ms"],
  ["12", "alarms", "in the month, from a monitor that reads every chain each evening"],
];
/** [where, what it gets from Babychain at its core] */
const STACK: [string, string][] = [
  ["Redis · hot", "Holds only each stream's head and the open block. A write checks one key, so thousands of streams append at once with no locks and little memory"],
  ["Postgres · cold", "Takes whole sealed blocks, one transaction each: one disk sync for a hundred writes, into tables that only ever grow"],
  ["Confirmed means kept", "A write is confirmed once its block is in Postgres, about 100 ms later. Redis is never the only copy of something a person was told is saved"],
  ["Hand edits show", "An UPDATE in Postgres or a key changed in Redis no longer matches its fingerprint, and verify() names the block"],
  ["Copies prove themselves", "A backup, a replica or a restore checks itself: replay its blocks, compare its head with the anchor. No need to trust where it came from"],
  ["Redis can be lost", "It rebuilds from Postgres: each stream's head is its last event there. Nothing confirmed lived only in memory"],
  ["Apps read plain SQL", "The tables apps read stay ordinary Postgres, with the tools and queries they already use. The chain sits under them, not in their way"],
];
const THREATS: [string, string, boolean?][] = [
  ["A row edited by hand in the database", "Fingerprints: verify() breaks at that block"],
  ["The chain rebuilt after an edit", "The key moments after it, the door's seals, the anchor"],
  ["An event deleted from the database", "Sequence gaps; its block's root; the anchor"],
  ["A row refused or damaged", "Recorded in the chain: only its stream waits, and nothing is deleted"],
  ["A lost or stolen phone", "Revoked, saying since when: its later writes stop proving; what it signed before still holds"],
  ["The door's key stolen", "The root revokes it, saying since when: what it sealed after is set aside, and the root vouches for the real blocks"],
  ["A copy passed off as the original", "The adoption papers: block 0's fingerprint, published where no operator can edit it"],
  ["Two of three root keys lost", "A recovery set held apart replaces the root after a week; any root key left can stop it"],
  ["A real person signing something false", "Not caught: the signature makes them accountable, not right", true],
  ["A dishonest operator signing false events from now on", "Not stopped: narrowed by key-use logs read outside the team", true],
];
const NUMBERS: [string, string, string][] = [
  ["1.07M", "hashes / s", "BLAKE3 on 100-byte events, plain JavaScript, one core"],
  ["10", "siblings", "prove one event in a 1,000-event block: 320 bytes"],
  ["32", "bytes", "for a fingerprint: an event's, a block's, the head's"],
  ["3 of 5", "signed", "in an order's five steps: each key moment locks everything before it"],
];

export interface Options {
  version?: string;
  /** The changelog's text (the artifact carries it), or where to fetch it (the portal). */
  changelog?: string;
  logUrl?: string;
}

export function mountBabychain(host: HTMLElement, opts: Options = {}): () => void {
  const { frame, stop: stopVvv } = mountVvv(host, { fit: "short", radius: 28, gutter: 6, className: "bc-frame" });
  const page = document.createElement("main");
  page.className = "bc";
  frame.appendChild(page);
  const figs = figures();

  page.innerHTML = `
    <section class="bc-panel bc-hero">
      <div class="bc-hero-top"><p class="bc-label"><b>AD</b> · Babychain</p><p class="bc-label">BLAKE3 · P-256 · RFC 6962</p></div>
      <div class="bc-face">
        <button class="bc-cubo" type="button" aria-expanded="true" aria-controls="bc-dia" aria-label="Sr. Cubo: fold the diagram"></button>
        <h1 class="bc-title">Babychain</h1>
        <p class="bc-line">A history that can only grow, where every record proves where it came from.</p>
        <p class="bc-label bc-hint"><i></i><span>Tap Sr. Cubo to fold the diagram</span></p>
      </div>
      <div class="bc-dia" id="bc-dia" hidden><div class="bc-dia-in">
        ${figs
          .map(
            (f) => `<figure class="bc-fig bc-up">
          <div class="bc-fig-h"><span class="bc-fig-n">${f.n}</span><span class="bc-fig-t">${f.title}</span></div>
          ${f.svg}
          <figcaption>${f.text}</figcaption>
        </figure>`,
          )
          .join("")}
        <button class="bc-fold bc-up" type="button">${FOLD}Fold the diagram</button>
      </div></div>
    </section>

    <section class="bc-panel bc-live"></section>

    <section class="bc-panel">
      <p class="bc-label"><b>Features</b> · and what they're for</p>
      <h2 class="bc-h2">What it gives a company</h2>
      <p class="bc-p">Four things an ordinary database doesn't: <b>no silent edits</b>, even by whoever runs it; <b>who committed what</b>, signed at the moments that matter; <b>since when</b>, for every record and every new feature; and <b>proof you can hand over</b>, one record at a time, without opening the books.</p>
      <div class="bc-rows bc-feats">
        <div class="bc-row head"><span>Feature</span><span>What it's for</span></div>
        ${FEATURES.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span>${b}</span></div>`).join("")}
      </div>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>The mesh</b> · stronger over time</p>
      <h2 class="bc-h2">Old records get harder to change, not easier</h2>
      <p class="bc-p">In most databases an old record is the weakest one: no one looks at it, so a quiet edit goes unseen for years. In Babychain it's the strongest, and it keeps getting stronger. Four things pile up on it:</p>
      <div class="bc-rows">
        <div class="bc-row"><span>Links</span><span>Every record built on it names its fingerprint, and the records built on those name theirs</span></div>
        <div class="bc-row"><span>Its stream</span><span>Every event after it in its stream names the one before</span></div>
        <div class="bc-row"><span>Key moments</span><span>Every signature after it in its stream covers it</span></div>
        <div class="bc-row"><span>Blocks and anchors</span><span>Every block chains to the last, and every day's head goes outside</span></div>
      </div>
      <p class="bc-p">Changing a record means breaking everything that has piled up on it since. A purchase from last year has a year of receipts, installs, payments and anchors resting on it. The more a record is used, the more it's protected: what matters most ends up the best guarded. In the live chain above, <i>Most built on</i> shows the record holding up the most, and it grows as the chain runs.</p>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>The Mommychain</b> · one root for many chains</p>
      <h2 class="bc-h2">Who could sign, from when until when</h2>
      <p class="bc-p">A Babychain proves what was written. Its <b>Mommychain</b> says who could sign it, and from when until when. It's a Babychain too, on a stricter rule book: same events, same blocks, one engine. It holds no business data, only keys and their standing, each active since one block and revoked, if ever, at another. People appear in it as handles, never by name.</p>
      <p class="bc-p">The gain is a <b>different signer</b>, not a different chain. On its own, a Babychain's door both seals blocks and enrols phones, so whoever steals the door's key could enrol a fake phone and sign as anyone. In a family the door only seals: phones are enrolled by a registrar, under a root the door isn't part of.</p>
      <div class="bc-rows">
        <div class="bc-row head"><span>Who</span><span>Can</span></div>
        ${ROLES.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span>${b}</span></div>`).join("")}
      </div>
      <div class="bc-rows">
        <div class="bc-row head"><span>One Babychain</span><span>A family</span></div>
        ${FAMILY.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span>${b}</span></div>`).join("")}
      </div>
      <p class="bc-p">Two ceremonies keep the root honest. The first is the <b>adoption papers</b>, the Mommychain's block 0: they name the family's guardians, every root and recovery key signs them, and their fingerprint is published where no operator can edit it: two independent timestamp services, a notary's record, and a printed copy signed by the directors. A copy that doesn't match is a different family. And if the root loses its keys, a <b>recovery set</b> held apart can replace it, slowly and in the open: it waits a week, the alarm goes off the moment it starts, and any one root key left can stop it.</p>
      <p class="bc-p">Where it stands: built and rehearsed in memory, not yet on a database, and not in use. The live chain above is one Babychain on its own.</p>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>The stack</b> · Postgres and Redis</p>
      <h2 class="bc-h2">Two ordinary databases, one rule at the core</h2>
      <p class="bc-p">Babychain isn't a third database. It's the rule the two stores follow: Redis holds what's moving, Postgres holds what's settled, and Babychain decides what counts as written. Each gets something it can't give itself:</p>
      <div class="bc-rows">
        ${STACK.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span>${b}</span></div>`).join("")}
      </div>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>Why</b> · not a blockchain</p>
      <h2 class="bc-h2">The useful half, made cheap</h2>
      <p class="bc-p">A blockchain's one real job is letting parties who don't trust each other agree on one history with no referee. Consensus is what makes rewriting the past impossible rather than merely visible, and it's where almost all the cost lives. With one owner, consensus is theatre: the owner could still rewrite everything, and you'd have a slow database.</p>
      <p class="bc-p">Babychain keeps the hash, the chain and the block, drops the consensus, and adds what one owner actually needs: <b>signatures</b> for who, and an <b>anchor</b> outside for when.</p>
      <div class="bc-rows">
        <div class="bc-row head"><span>Blockchain</span><span>Babychain</span></div>
        ${WHY.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span>${b}</span></div>`).join("")}
      </div>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>Threat model</b> · honestly</p>
      <h2 class="bc-h2">No one tampers silently</h2>
      <p class="bc-p">Against its own people the realistic goal isn't that no one <i>can</i> tamper, but that no one can do it <b>silently</b>. That comes from separating roles as much as from cryptography: whoever writes the system shouldn't be the only one who can verify it.</p>
      <div class="bc-rows">
        <div class="bc-row head"><span>Threat</span><span>Caught by</span></div>
        ${THREATS.map(([a, b, no]) => `<div class="bc-row"><span>${a}</span><span${no ? ' class="no"' : ""}>${b}</span></div>`).join("")}
      </div>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>Rehearsed</b> · a month that hasn't happened</p>
      <h2 class="bc-h2">Twelve things went wrong on purpose</h2>
      <p class="bc-p">Before anyone relies on it, the family ran through a simulated month: two Babychains (inventory and payroll) and their Mommychain, 60 made-up people, four weeks of receipts, dispatches, hours, approvals and pay runs. Everything in it is synthetic. Twelve drills broke things on purpose. The same month, on the same seed, ran three times: each run's gaps were closed, then rehearsed again.</p>
      <div class="bc-rows bc-runs">
        <div class="bc-row head"><span>Run</span><span>What it found</span></div>
        ${RUNS.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span>${b}</span></div>`).join("")}
      </div>
      <div class="bc-rows bc-drills">
        <div class="bc-row head"><span>Drill</span><span>Third run</span></div>
        ${DRILLS.map(([a, b]) => `<div class="bc-row"><span>${a}</span><span${b === "Held" ? ' class="ok"' : ""}>${b}</span></div>`).join("")}
      </div>
      <div class="bc-reads bc-nums">
        ${REHEARSED.map(([v, u, what]) => `<div class="bc-read"><p class="bc-big"><b>${v}</b><span>${u}</span></p><p class="bc-note">${what}</p></div>`).join("")}
      </div>
      <p class="bc-p">What a rehearsal can't show: how often real phones go missing, what each tap costs a person, whether two root holders answer the evening a door is stolen, and real volumes. That takes people, in staging. And every review so far has been by AI agents reading the code cold, among them a code audit, an architecture review and a red team. What they found is fixed, each with a test, or written down as a known limit. A review from outside comes before it guards money.</p>
    </section>

    <section class="bc-panel">
      <p class="bc-label"><b>Numbers</b> · measured, not promised</p>
      <div class="bc-reads bc-nums">
        ${NUMBERS.map(([v, u, what]) => `<div class="bc-read"><p class="bc-big"><b>${v}</b><span>${u}</span></p><p class="bc-note">${what}</p></div>`).join("")}
      </div>
      <div class="bc-foot"><p class="bc-label">magi0s · ad/babychain</p><button class="bc-ver" type="button" aria-label="Changes">${opts.version ? `v${opts.version}` : ""}</button></div>
    </section>`;

  // ---- Sr. Cubo, and the diagram he opens
  const hero = page.querySelector(".bc-hero") as HTMLElement;
  const btn = page.querySelector(".bc-cubo") as HTMLButtonElement;
  const dia = page.querySelector(".bc-dia") as HTMLElement;
  const hint = page.querySelector(".bc-hint span") as HTMLElement;
  const ups = [...dia.querySelectorAll<HTMLElement>(".bc-up")];
  // a few of his blocks in signal green (Marcos, 18 Dec): the blocks that seal, among his blues
  const cubo = makeCubo(document, { u: 4, tones: { "0,1": "leaf", "2,2": "leaf-pale" } });
  btn.appendChild(cubo.el);
  cubo.idle(true);
  let open = false;
  let anim: { stop: () => void } | null = null;

  function openDiagram(fromTap = true) {
    open = true;
    hero.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-label", "Sr. Cubo: fold the diagram");
    hint.textContent = "Tap Sr. Cubo to fold the diagram";
    cubo.clack(3, "happy");
    if (fromTap) haptic.select();
    dia.hidden = false;
    ups.forEach((u) => {
      u.classList.remove("on", "off");
      u.style.transitionDelay = "";
    });
    const h = dia.scrollHeight;
    anim?.stop();
    dia.style.height = "0px";
    anim = animate(dia, { height: [0, h] }, { ...springs.settling, onComplete: () => (dia.style.height = "") });
    // upr: down the page, one piece after another, as the panel grows past them
    ups.forEach((u, i) => {
      u.style.transitionDelay = `${80 + Math.min(i, 3) * 90 + Math.max(0, i - 3) * 40}ms`;
      requestAnimationFrame(() => requestAnimationFrame(() => u.classList.add("on")));
    });
  }
  function foldDiagram() {
    open = false;
    hero.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Sr. Cubo: show how it works");
    hint.textContent = "Tap Sr. Cubo for the diagram";
    cubo.clack(2, "smile");
    haptic.select();
    ups.forEach((u) => u.classList.add("off"));
    // the fold starts from wherever the reader is: the page glides back to Sr. Cubo as the panel closes
    if (frame.scrollTop > 0) frame.scrollTo({ top: 0, behavior: "smooth" });
    const h = dia.getBoundingClientRect().height;
    anim?.stop();
    anim = animate(dia, { height: [h, 0] }, {
      ...springs.shrinking,
      delay: 0.12,
      onComplete: () => {
        if (open) return;
        dia.hidden = true;
        dia.style.height = "";
        ups.forEach((u) => u.classList.remove("on", "off"));
      },
    });
  }
  btn.addEventListener("click", () => (open ? foldDiagram() : openDiagram()));
  page.querySelector(".bc-fold")!.addEventListener("click", foldDiagram);
  // the page arrives with the diagram open: Sr. Cubo opens it as the page builds
  openDiagram(false);

  // ---- the frame's edges: a panel leaving past the top or the bottom shrinks into a fade once only a sliver of it
  // shows, and grows back out of one when it shows again (Marcos, 18 Dec)
  const stopEdges = edgeFade(frame, [...page.querySelectorAll<HTMLElement>(".bc-panel")]);

  // ---- the live chain
  const stopDemo = mountDemo(page.querySelector(".bc-live") as HTMLElement);

  // ---- the version, and the list of changes
  const log = changeLog(host, { changelog: opts.changelog, logUrl: opts.logUrl });
  page.querySelector(".bc-ver")!.addEventListener("click", () => {
    haptic.select();
    log.open();
  });

  return () => {
    anim?.stop();
    stopEdges();
    stopDemo();
    cubo.dispose();
    log.dispose();
    stopVvv();
    host.replaceChildren();
  };
}

/** Below this much of a panel showing at an edge of the frame, it goes; above SHOW, it comes back. The gap between
 *  the two keeps a slow scroll from flickering it. */
const HIDE = 56;
const SHOW = 84;
/** Leaving: a quick shrink, a touch springy, under a short fade. Coming back: the portal tiles' spring, a touch past
 *  and back, out of a fade. */
const OUT = { type: "spring", stiffness: 420, damping: 26, mass: 0.7 } as const;
const IN = { type: "spring", stiffness: 360, damping: 21, mass: 0.9 } as const;

function edgeFade(frame: HTMLElement, panels: HTMLElement[]): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const state = new Map<HTMLElement, { gone: boolean; anim?: { stop: () => void } }>();
  panels.forEach((p) => state.set(p, { gone: false }));
  let raf = 0;

  function check() {
    raf = 0;
    // measured from layout, never from the panel's drawn box: a tall panel shrunk toward one edge pulls its other
    // edge far in, and would read as gone when it's back on screen
    const fh = frame.clientHeight;
    for (const p of panels) {
      const s = state.get(p)!;
      const top = p.offsetTop - frame.scrollTop;
      const bottom = top + p.offsetHeight;
      // how much of it shows, and at which edge it is cut (a panel cut at neither shows whole)
      const atTop = top < 0 && bottom > 0;
      const atFoot = bottom > fh && top < fh;
      const shown = Math.max(0, Math.min(bottom, fh) - Math.max(top, 0));
      if (!s.gone && (atTop || atFoot || shown === 0) && shown < HIDE) {
        s.gone = true;
        // it shrinks toward the sliver that still shows: its foot at the top edge, its head at the bottom one
        p.style.transformOrigin = atFoot ? "50% 0" : "50% 100%";
        s.anim?.stop();
        s.anim = animate(p, { scale: 0.86, opacity: 0 }, { scale: OUT, opacity: { duration: 0.22, ease: "easeIn" } });
      } else if (s.gone && shown > SHOW) {
        s.gone = false;
        p.style.transformOrigin = atFoot ? "50% 0" : "50% 100%";
        s.anim?.stop();
        s.anim = animate(p, { scale: 1, opacity: 1 }, { scale: IN, opacity: { duration: 0.28, ease: "easeOut" } });
      }
    }
  }
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(check);
  };
  frame.addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  // the page changes height under a still scroll too (the diagram opening and folding, the live chain growing)
  const ro = new ResizeObserver(onScroll);
  panels.forEach((p) => ro.observe(p));
  check();
  return () => {
    cancelAnimationFrame(raf);
    frame.removeEventListener("scroll", onScroll);
    removeEventListener("resize", onScroll);
    ro.disconnect();
    state.forEach((s, p) => {
      s.anim?.stop();
      p.style.transform = p.style.opacity = p.style.transformOrigin = "";
    });
  };
}
