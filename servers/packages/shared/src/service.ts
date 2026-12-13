import { ContentType } from "@stremio-addon/sdk";
import { IndexResponseSchema, ResponseSchema } from "./schema.js";
import {
  AIOMETADATA_PORT,
  AIOMETADATA_UUID,
  isProduction,
  PORT,
  HOST_IP,
} from "./constants.js";

export async function getIndexItems({
  root,
  subpath,
  lvl,
}: {
  root: string;
  subpath: string;
  lvl: number;
}) {
  try {
    const start = performance.now();
    const ftpBase = new URL("/_h5ai/public/index.php", root);
    const res = await fetch(ftpBase, {
      method: "POST",
      body: JSON.stringify({
        action: "get",
        items: {
          href: decodeURIComponent(subpath), // ? decode or not
          what: lvl,
        },
      }),
    });
    const data = IndexResponseSchema.parse(await res.json());
    const duration = performance.now() - start;

    console.info(
      `Fetched items from ${root + subpath} in ${duration.toFixed(2)}ms`,
    );

    return data.items.filter((item) =>
      decodeURIComponent(item.href).includes(decodeURIComponent(subpath)),
    );
    // .map((item) => ({ ...item, href: decodeURIComponent(item.href) }));
  } catch (e) {
    console.error("Failed to get items", e);
    return [];
  }
}

export async function getMeta({ id, type }: { id: string; type: ContentType }) {
  const extractedId = id.split(":")[0];
  const startedAt = performance.now();
  try {
    if (!AIOMETADATA_UUID) throw new Error("Please configure aiometadata uuid");
    const res = await fetch(
      `http://${isProduction ? `aiometadata:${PORT}` : `${HOST_IP}:${AIOMETADATA_PORT}`}/stremio/${AIOMETADATA_UUID}/meta/${type}/${extractedId}.json`,
    );

    const fetchDurationMs = performance.now() - startedAt;

    console.info(`Fetched metadata in ${fetchDurationMs.toFixed(2)}ms`);

    const data = ResponseSchema.parse(await res.json());
    const { name, genres, year, _providerArt, description, videos } = data.meta;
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
  } catch (e) {
    console.error("Failed to fetch metadata", e);
  }
}
