import { ContentType } from "@stremio-addon/sdk";
import { ResponseSchema } from "./schema.js";
import { AIOMETADATA_PORT, isProduction, PORT } from "./constants.js";

export async function getMeta({ id, type }: { id: string; type: ContentType }) {
  const extractedId = id.split(":")[0];
  const startedAt = performance.now();

  const res = await fetch(
    `http://${isProduction ? `aiometadata:${PORT}` : `192.168.0.101:${AIOMETADATA_PORT}`}/stremio/9ca44aa0-8764-4aee-aa12-51ca6a853e3c/meta/${type}/${extractedId}.json`,
  );

  const fetchDurationMs = performance.now() - startedAt;

  console.info(`Fetched metadata in ${fetchDurationMs.toFixed(2)}ms`);

  const response = ResponseSchema.safeParse(await res.json());
  if (!response.success) {
    console.error("No metadata found", response.error);
    return null;
  }
  const { name, genres, year, _providerArt, description, videos } =
    response.data.meta;
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return {
    title: name,
    year,
    slug,
    season:
      type === "series" ? String(id.split(":")[1]).padStart(2, "0") : null,
    ep: type === "series" ? String(id.split(":")[2]).padStart(2, "0") : null,
    genres,
    lang: _providerArt.originalLanguage,
    videos,
    description,
  };
}
