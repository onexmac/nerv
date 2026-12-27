"use client";

// Quiver: the Library screen of quiver.ai on Marcos's iPhone (27 Dec), redrawn from his screenshot at its own size,
// 420 px wide, with the icons themselves from his library. A vvt: the page runs up under the island. The two bars
// stay put and only the sets scroll, as there. A tap on an icon that Quiver animated plays its animation; the other
// controls answer the press and lead nowhere yet.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion } from "motion/react";
import { useVvvCorner, Vvt } from "@/components/vvv/Vvv";
import { haptic } from "@/lib/histok/haptic";
import { springs } from "@/lib/histok/springs";
import library from "./library.json";

function Icon({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      {children}
    </svg>
  );
}

function Key({ className, label, children, style, onClick }: { className: string; label?: string; children: ReactNode; style?: CSSProperties; onClick?: () => void }) {
  return (
    <motion.button type="button" className={className} aria-label={label} style={style} onClick={onClick} whileTap={{ scale: 0.94 }} transition={springs.snappy}>
      {children}
    </motion.button>
  );
}

const DOTS = [3, 8, 13];

function Feedback() {
  const corner = useVvvCorner(8, 8, 6);
  return (
    <Key className="qv-feedback" style={{ borderBottomRightRadius: corner }}>
      Feedback
    </Key>
  );
}

type IconSet = (typeof library)[number];

function Set({ set }: { set: IconSet }) {
  return (
    <section className="qv-set">
      <h2>
        <Icon size={14}><circle cx="8" cy="8" r="6.6" /><ellipse cx="8" cy="8" rx="2.9" ry="6.6" /><path d="M1.6 8H14.4" /></Icon>
        <span>{set.name}</span>
      </h2>
      <div className="qv-tiles">
        {set.icons.map((icon) => (
          <div key={icon.name} className="qv-tile" role="img" aria-label={icon.name} dangerouslySetInnerHTML={{ __html: icon.svg }} />
        ))}
        <Key className="qv-more" label={`All of ${set.name}`}>
          <svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" aria-hidden="true">
            {DOTS.flatMap((y) => DOTS.map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.75" />))}
          </svg>
        </Key>
      </div>
      <p>{set.count} icons</p>
    </section>
  );
}

type FolderOf = { name: string; sets: IconSet[]; made?: boolean };

const FOLDERS: FolderOf[] = [
  { name: "Today", sets: library.slice(0, 2) },
  { name: "Solid", sets: library.slice(2, 6) },
  { name: "Gloss", sets: library.slice(6) },
];

// A folder: its name, who it is shared with, and the key that folds it down to that one line. The sets inside never
// change size: the folder closes over them, and what is below comes up with its edge. Its icons were drawn in Quiver.
function Folder({ name, sets, made }: FolderOf) {
  const [open, setOpen] = useState(true);
  const held = useRef<HTMLDivElement>(null);
  // From pixels to pixels, never to "auto": motion measures that by collapsing the folder for an instant, and at the
  // foot of the list the scroll loses its place in it.
  const fold = () => {
    const el = held.current;
    if (!el) return;
    haptic.select();
    setOpen(!open);
    animate(el, { height: [el.offsetHeight, open ? 0 : el.scrollHeight] }, open ? springs.shrinking : { ...springs.expanding, onComplete: () => { el.style.height = ""; } });
  };
  return (
    // one just made grows in under the key that made it, pushing the others down
    <motion.div className="qv-slot" initial={made ? { height: 0 } : false} animate={{ height: "auto" }} transition={springs.expanding}>
      <section className="qv-folder">
        <header>
          <h2>{name}</h2>
          <Key className="qv-people" label="People">
            <Icon><path d="M8.65 5.4a2.65 2.65 0 1 0-5.3 0 2.65 2.65 0 1 0 5.3 0Z M1.6 13.1v-.35A2.75 2.75 0 0 1 4.35 10h3.3a2.75 2.75 0 0 1 2.75 2.75v.35 M10.5 3.85a2.35 2.35 0 0 1 0 4.7 M11.85 10.5h.05A2.5 2.5 0 0 1 14.4 13v.1" /></Icon>
          </Key>
          <motion.button type="button" className="qv-min" aria-label={open ? `Minimize ${name}` : `Open ${name}`} aria-expanded={open} whileTap={{ scale: 0.94 }} transition={springs.snappy} onClick={fold}>
            <motion.span initial={false} animate={{ rotate: open ? 0 : 180 }} transition={open ? springs.expanding : springs.shrinking}>
              <Icon size={14}><path d="M2.5 10.6 8 5.4 13.5 10.6" /></Icon>
            </motion.span>
          </motion.button>
        </header>
        <div ref={held} className="qv-held" inert={!open}>
          {sets.length ? <div className="qv-grid">{sets.map((set) => <Set key={set.name} set={set} />)}</div> : <p className="qv-empty">Empty</p>}
        </div>
      </section>
    </motion.div>
  );
}

export function Quiver() {
  // once the sets have scrolled, a line under the second bar marks where they are cut; at rest there is none, as there
  const cut = useRef<HTMLDivElement>(null);
  const [folders, setFolders] = useState(FOLDERS);
  // kept only while the page is open
  const create = () => {
    haptic.select();
    setFolders((all) => {
      const n = all.length - FOLDERS.length + 1;
      return [{ name: n > 1 ? `New folder ${n}` : "New folder", sets: [], made: true }, ...all];
    });
  };
  return (
    <Vvt className="qv-frame">
      <div className="qv">
        <header className="qv-top">
          <Key className="qv-side" label="Sidebar">
            <Icon size={18}><rect x="1.6" y="1.6" width="12.8" height="12.8" rx="2.2" /><path d="M5.8 1.6V14.4" /></Icon>
          </Key>
          <h1>
            <Icon size={18}>
              <path d="M4.6 3V10.2A1.5 1.5 0 0 0 6.1 11.7H13.5A1.5 1.5 0 0 0 15 10.2V4.9A1.5 1.5 0 0 0 13.5 3.4H10.2L8.7 1.4H6.1A1.5 1.5 0 0 0 4.6 2.9Z" />
              <path d="M4.6 4.3H2.5A1.5 1.5 0 0 0 1 5.8V13.1A1.5 1.5 0 0 0 2.5 14.6H10.4A1.5 1.5 0 0 0 11.9 13.1V11.7" />
            </Icon>
            Library
          </h1>
          <Key className="qv-import">Import</Key>
        </header>

        <div className="qv-tools">
          <div className="qv-seg">
            <Key className="on">Files</Key>
            <Key className="">Chats</Key>
          </div>
          <Key className="qv-fav" label="Favorites">
            <Icon size={12.5}><path d="M8 14.2L2.3 8.4C.9 6.9 .9 4.6 2.3 3.2C3.8 1.8 6 1.9 7.3 3.4L8 4.2L8.7 3.4C10 1.9 12.2 1.8 13.7 3.2C15.1 4.6 15.1 6.9 13.7 8.4Z" /></Icon>
          </Key>
          <Key className="qv-view" label="View as list">
            <Icon size={14}><rect x="1.6" y="1.4" width="12.8" height="5.2" rx="1.6" /><rect x="1.6" y="9.4" width="12.8" height="5.2" rx="1.6" /></Icon>
          </Key>
        </div>

        <div ref={cut} className="qv-cut" />
        <main className="qv-scroll" onScroll={(e) => { if (cut.current) cut.current.style.opacity = String(Math.min(1, Math.max(0, e.currentTarget.scrollTop / 13))); }}>
          <Key className="qv-new" onClick={create}>
            <Icon><path d="M1.9 3.8 3.2 2.5H6.6L8.4 4.3H13.1L14.1 5.3V12.6L13.2 13.5H2.8L1.9 12.6Z M6.3 8.9H9.7 M8 7.2V10.6" /></Icon>
            Create new folder
          </Key>
          {folders.map((folder) => <Folder key={folder.name} {...folder} />)}
        </main>
        <Feedback />
      </div>
    </Vvt>
  );
}
