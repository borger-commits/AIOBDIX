import { Source } from "./types.js";
import items from "../data/ftpbd.json" with { type: "json" };
import { checkIfCollection, getLangCode } from "./utils.js";
export const ADDONNAME = "FTPBD";
export const LANG_MAP = [
  [/hong[-\s]?kong/i, "zh-HK"],
  [/taiwan/i, "zh-TW"],
  [/brazil/i, "pt-BR"],
  [/mexic/i, "es-MX"],
  [/english/i, "en"],
  [/hindi/i, "hi"],
  [/bangla|bengali/i, "bn"],
  [/arabic/i, "ar"],
  [/chinese/i, "zh"],
  [/denmark|danish/i, "da"],
  [/dutch/i, "nl"],
  [/french/i, "fr"],
  [/german/i, "de"],
  [/indonesia/i, "id"],
  [/iran/i, "fa"],
  [/italian/i, "it"],
  [/japan/i, "ja"],
  [/korea/i, "ko"],
  [/norw/i, "no"],
  [/pakistan/i, "ur"],
  [/polish/i, "pl"],
  [/portugu/i, "pt"],
  [/russia/i, "ru"],
  [/spanish/i, "es"],
  [/swed/i, "sv"],
  [/\bthai/i, "th"],
  [/turk/i, "tr"],
  [/vietnam/i, "vi"],
] as const;

// * English, Dual Audio
const FTP2: Source[] = items["FTP-2"].map(({ href }) => ({
  root: "https://server2.ftpbd.net",
  category: "en",
  subpath: href,
  type: "movies",
  before: /before/i.test(href),
  isCollectionBased: checkIfCollection(href),
  year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
}));
//  * Hindi, south indian, bangla, forein, dual audio
const FTP3: Source[] = items["FTP-3"]
  .concat([
    {
      href: "https://server3.ftpbd.net/FTP-3/Bangla-Collection/BANGLA/Kolkata-Bangla-Movies/",
    },
    {
      href: "https://server3.ftpbd.net/FTP-3/Bangla-Collection/BANGLA/Web-Series/",
    },
  ])
  .map(({ href }) => ({
    root: "https://server3.ftpbd.net",
    category: getLangCode(href) || "other",
    subpath: href,
    type: href.toLowerCase().includes("movies") ? "movies" : "series",
    before: /before/i.test(href),
    isCollectionBased: checkIfCollection(href),
    year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
  }));
// const FTP4: Source[] = []; // ! Too slow

const FTP5: Source[] = items["FTP-5"].map(({ href }) => ({
  root: "https://server5.ftpbd.net",
  category: href.toLowerCase().includes("anim") ? "Animation" : "Documentary",
  subpath: href,
  type: href.toLowerCase().includes("documentary")
    ? "any"
    : href.toLowerCase().includes("movies")
      ? "movies"
      : "series",
  before: /before/i.test(href),
  isCollectionBased: checkIfCollection(href),
  year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
}));

const FTP7: Source[] = items["FTP-7"].map(({ href }) => ({
  root: "https://server7.ftpbd.net",
  category: (() => {
    const v = href.toLowerCase();
    switch (true) {
      case v.includes("aew"):
        return "Wrestling";
      case v.includes("wwe"):
        return "Wrestling";
      case v.includes("awards"):
        return "Reality";
      default:
        return "other";
    }
  })(),
  subpath: href,
  type: "any",
  before: /before/i.test(href),
  isCollectionBased: false,
  year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
}));

export const SOURCES = [...FTP2, ...FTP3, ...FTP5, ...FTP7];
