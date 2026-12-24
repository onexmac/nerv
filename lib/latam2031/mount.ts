import { mountHunny, type HunnyData } from "../hunny/reader";
import { overview } from "./overview";

/** LATAM 2031: Hunny's reader with one book, and its page under it. */
export const mountLatam = (host: HTMLElement, data: Pick<HunnyData, "shelf" | "base" | "fonts" | "packs" | "version" | "changelog" | "logUrl" | "bench">) =>
  mountHunny(host, { ...data, name: "LATAM 2031", key: "latam2031:v1", bookmarks: false, solo: { cover: "latam2031/cover", below: overview } });
