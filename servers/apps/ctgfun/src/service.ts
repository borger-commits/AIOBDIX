import { type ContentType } from "@stremio-addon/sdk";

export async function getSitePage({
  type,
  slug,
}: {
  type: ContentType;
  slug: string;
}) {
  try {
    const startedAt = performance.now();
    const mappedType = type === "series" ? "tv" : "movies";
    const response = await fetch(`https://ctgmovies.com/${mappedType}/${slug}`);
    const html = await response.text();
    const durationMs = performance.now() - startedAt;

    console.info(
      `Fetched CTGMovies page for ${mappedType}/${slug} in ${durationMs.toFixed(2)}ms`,
    );

    return html;
  } catch (error) {
    console.warn("Failed to fetch CTGMovies page", { type, slug, error });
    return null;
  }
}
