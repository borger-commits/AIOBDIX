import { LANG_MAP } from "./constants.js";

type LangCode = (typeof LANG_MAP)[number][1];
type Genre = "Documentary" | "Reality" | "Animation" | "Wrestling";
export type Source = {
  root: string;
  subpath: string;
  category: Genre | LangCode | "other";
  isCollectionBased?: Boolean;
  before?: Boolean;
  year?: number;
  type: "movies" | "series" | "any";
};
