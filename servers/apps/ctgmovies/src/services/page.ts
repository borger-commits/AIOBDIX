import { type ContentType } from "@stremio-addon/sdk";

export async function getSitePage(type: ContentType, slug: string) {
  if (type !== "movie" && type !== "series") return null;

  try {
    const startedAt = performance.now();
    const response = await fetch(
      `https://ctgmovies.com/${type === "series" ? "tv" : "movies"}/${slug}`,
    );
    const html = await response.text();
    const durationMs = performance.now() - startedAt;

    console.info(
      `Fetched CTG page for ${type}/${slug} in ${durationMs.toFixed(2)}ms`,
    );

    return html;
  } catch (error) {
    console.warn("Failed to fetch CTG movie page", { type, slug, error });
    return null;
  }
}
