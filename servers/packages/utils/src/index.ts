import { Genre, GENRES, LangCode, LANGS } from "./constants.js";

export * from "./builder.js";
export * from "./filter.js";
export * from "./constants.js";
export * from "./types.js";
export const normalize = (value: string): string | null => {
  try {
    return decodeURIComponent(value)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  } catch {
    return null;
  }
};
export function findGenre(value: string): Genre | null {
  const match = GENRES.find(([re]) => re.test(value));
  return match ? match[1] : null;
}

export function findLangCode(value: string): LangCode | null {
  const match = LANGS.find(([re]) => re.test(value));
  return match ? match[1] : null;
}

export function findLang(value: string, fallback?: string) {
  const found = LANGS.filter(([re]) => re.test(value)).map(([, code]) => code);

  if (found.length === 1) return found[0];
  if (found.length === 2) return "Dual-Audio";
  return fallback;
}

export function findResolution(value: string, fallback = "1080p"): string {
  const m = value.match(/\b(2160p|1440p|1080p|720p|480p|360p|4k|8k)\b/i);
  return m ? m[1].toLowerCase() : fallback;
}

export function findCodec(value: string, fallback = "h264"): string {
  const m = value.match(/\b(h264|h265|hevc|x264|x265|av1|vp9)\b/i);
  return m ? m[1].toLowerCase() : fallback;
}

export function findBitDepth(value: string, fallback = "8bit"): string {
  const m = value.match(/\b(\d{1,2}bit)\b/i);
  return m ? m[1].toLowerCase() : fallback;
}

export function findSource(value: string, fallback = "unknown"): string {
  const m = value.match(
    /\b(web[-.\s]?dl|web[-.\s]?rip|blu[-.\s]?ray|bd[-.\s]?rip|br[-.\s]?rip|hdrip|dvd[-.\s]?rip|hdtv|hd[-.\s]?cam|cam|hdts|telesync)\b/i,
  );
  return m ? m[1].toLowerCase().replace(/[-.\s]/g, "") : fallback;
}
