// What the Library holds, and what a move does to it. Every move makes a new library out of the old one, so a move can
// be tried while the finger is still down and taken back after it.
import library from "./library.json";

/** `html` is one object for good: given a new one, React writes the drawing again, and the finger loses what it is on. */
export type IconM = { id: string; name: string; html: { __html: string } };
export type SetM = { id: string; name: string; icons: IconM[] };
export type FolderM = { id: string; name: string; sets: SetM[]; made?: boolean };
export type Kind = "icon" | "set";

/** Where a carried thing would land. */
export type Target =
  | { at: "create" } // the Create new folder key: a folder of its own
  | { at: "folder"; folder: string; index: number } // a set, among a folder's sets
  | { at: "closed"; folder: string } // over a minimized folder
  | { at: "set"; set: string; index: number } // an icon, among a set's icons
  | { at: "fresh"; folder: string }; // an icon over a folder with no sets: a set of its own there

const SETS: SetM[] = library.map((s, i) => ({ id: `s${i}`, name: s.name, icons: s.icons.map((c, j) => ({ id: `i${i}-${j}`, name: c.name, html: { __html: c.svg } })) }));
const named = (...names: string[]) => names.map((n) => SETS.find((s) => s.name === n)!);

export const LIBRARY: FolderM[] = [
  { id: "today", name: "Today", sets: named("Weave style", "Adelante calm") },
  { id: "playful", name: "Playful", sets: named("Playful solid", "Hand cut solid") },
  { id: "rounded", name: "Rounded", sets: named("Rounded solid 2", "Rounded solid") },
];
/** The middle one starts minimized. */
export const OPEN: Record<string, boolean> = { today: true, playful: false, rounded: true };

export function newFolder(all: FolderM[], seq: number, sets: SetM[] = []): FolderM[] {
  const names = new Set(all.map((f) => f.name));
  let name = "New folder";
  for (let n = 2; names.has(name); n++) name = `New folder ${n}`;
  return [{ id: `f${seq}`, name, sets, made: true }, ...all];
}

export const setOf = (all: FolderM[], icon: string) => all.flatMap((f) => f.sets).find((s) => s.icons.some((c) => c.id === icon));
export const folderOf = (all: FolderM[], set: string) => all.find((f) => f.sets.some((s) => s.id === set));
const put = <T,>(list: T[], index: number, x: T) => [...list.slice(0, index), x, ...list.slice(index)];

/** The library with one thing moved. `seq` names what the move has to make (a folder, a set). */
export function move(all: FolderM[], kind: Kind, id: string, to: Target, seq: number): FolderM[] {
  if (kind === "set") {
    const set = all.flatMap((f) => f.sets).find((s) => s.id === id);
    if (!set || to.at === "set" || to.at === "fresh") return all;
    const rest = all.map((f) => ({ ...f, sets: f.sets.filter((s) => s.id !== id) }));
    if (to.at === "create") return newFolder(rest, seq, [set]);
    return rest.map((f) => (f.id === to.folder ? { ...f, sets: put(f.sets, to.at === "folder" ? to.index : f.sets.length, set) } : f));
  }
  const icon = setOf(all, id)?.icons.find((c) => c.id === id);
  if (!icon || to.at === "folder" || to.at === "closed") return all;
  const rest = all.map((f) => ({ ...f, sets: f.sets.map((s) => ({ ...s, icons: s.icons.filter((c) => c.id !== id) })) }));
  const fresh: SetM = { id: `n${seq}`, name: "New set", icons: [icon] };
  if (to.at === "create") return newFolder(rest, seq, [fresh]);
  return rest.map((f) =>
    to.at === "fresh"
      ? f.id === to.folder ? { ...f, sets: [...f.sets, fresh] } : f
      : { ...f, sets: f.sets.map((s) => (s.id === to.set ? { ...s, icons: put(s.icons, to.index, icon) } : s)) });
}

/** A set that lost its last icon goes. */
export const tidy = (all: FolderM[]) => all.map((f) => ({ ...f, sets: f.sets.filter((s) => s.icons.length) }));
