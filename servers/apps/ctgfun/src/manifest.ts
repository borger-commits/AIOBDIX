import { type ManifestSchema } from "@stremio-addon/zod";
import { ADDONNAME } from "./constants.js";

export const manifest: ManifestSchema = {
  id: "ctgfun",
  version: "1.0.0",
  name: ADDONNAME,
  description: `Fetches content from ${ADDONNAME} index servers.`,
  resources: ["stream"],
  types: ["movie", "series"],
  catalogs: [],
  idPrefixes: ["tt"],
};
