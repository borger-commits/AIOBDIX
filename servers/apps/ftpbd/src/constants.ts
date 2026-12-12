import items from "../data/ftpbd.json" with { type: "json" };
import { checkIfCollection } from "./utils.js";
import { findGenre, findLangCode, IndexSource } from "@stream/utils";
export const ADDONNAME = "FTPBD";

// * English, Dual Audio
const FTP2: IndexSource[] = items["FTP-2"].map(({ href }) => ({
  root: "https://server2.ftpbd.net",
  category: "en",
  subpath: href,
  type: "movie",
  before: /before/i.test(href),
  isCollectionBased: checkIfCollection(href),
  year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
}));
//  * Hindi, south indian, bangla, forein, dual audio
const FTP3: IndexSource[] = items["FTP-3"]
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
    category: findLangCode(href) || "other",
    subpath: href,
    type: href.toLowerCase().includes("movies") ? "movie" : "series",
    before: /before/i.test(href),
    isCollectionBased: checkIfCollection(href),
    year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
  }));
// const FTP4: Source[] = []; // ! Too slow

const FTP5: IndexSource[] = items["FTP-5"].map(({ href }) => ({
  root: "https://server5.ftpbd.net",
  category: findGenre(href) || findLangCode(href) || "other",
  subpath: href,
  type:
    findGenre(href) === "Documentary"
      ? "any"
      : href.toLowerCase().includes("movies")
        ? "movie"
        : "series",
  before: /before/i.test(href),
  isCollectionBased: checkIfCollection(href),
  year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
}));

const FTP7: IndexSource[] = items["FTP-7"].map(({ href }) => ({
  root: "https://server7.ftpbd.net",
  category: findGenre(href) || "other",
  subpath: href,
  type: "any",
  before: /before/i.test(href),
  isCollectionBased: false,
  year: Number(href.match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
}));

export const SOURCES = [...FTP2, ...FTP3, ...FTP5, ...FTP7];
