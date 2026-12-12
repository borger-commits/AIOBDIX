import { ContentType } from "@stremio-addon/sdk";
import { Genre, LangCode } from "./constants.js";

export type IndexSource = {
  root: string;
  subpath: string;
  category: Genre | LangCode | "other";
  isCollectionBased?: Boolean;
  before?: Boolean;
  year?: number;
  type: ContentType | "any";
};
