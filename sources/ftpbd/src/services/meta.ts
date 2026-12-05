import { ContentType } from "@stremio-addon/sdk";
import { isProd, port } from "../constants.js";
import { ResponseSchema } from "../schema/meta.js";

export async function getMeta({ id, type }: { id: string; type: ContentType }) {
  const extractedId = id.split(":")[0];
  const startedAt = performance.now();

  const res = await fetch(
    `http://${isProd ? `aiometadata:${port}` : "192.168.0.101:3232"}/stremio/9ca44aa0-8764-4aee-aa12-51ca6a853e3c/meta/${type}/${extractedId}.json`,
  );

  const fetchDurationMs = performance.now() - startedAt;

  console.info(`Fetched metadata in ${fetchDurationMs.toFixed(2)}ms`);

  const response = ResponseSchema.safeParse(await res.json());
  if (!response.success) {
    console.error("No metadata found", response.error);
    return null;
  }
  const { name, genres, year, _providerArt } = response.data.meta;
  return {
    title: name,
    year,
    season:
      type === "series" ? String(id.split(":")[1]).padStart(2, "0") : null,
    ep: type === "series" ? String(id.split(":")[2]).padStart(2, "0") : null,
    genres,
    lang: _providerArt.originalLanguage,
  };
}
