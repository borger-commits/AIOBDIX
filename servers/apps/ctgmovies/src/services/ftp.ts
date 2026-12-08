import * as cheerio from "cheerio";
import { isVideoFile } from "@stream/utils";

export async function getFileItems(match: string | undefined) {
  try {
    if (!match) return [];

    const directoryUrl = new URL(".", match).href;
    const startedAt = performance.now();
    const response = await fetch(directoryUrl);
    const directoryHtml = await response.text();
    const $ = cheerio.load(directoryHtml);
    const items = $("a")
      .map((_, el) => {
        const href = $(el).attr("href");

        const size = $(el)
          .parent()
          .text()
          .match(/\b\d+(?:\.\d+)?\s*(?:[KMGT]B?|B)\b/i)?.[0];

        if (!href || !isVideoFile(href)) return null;

        return {
          dirUrl: directoryUrl,
          subpath: href,
          size,
        };
      })
      .get();

    const durationMs = performance.now() - startedAt;
    console.info(`Fetched CTG directory listing in ${durationMs.toFixed(2)}ms`);

    return items;
  } catch (error) {
    console.warn("Failed to fetch CTG movie sources", {
      error,
    });
    return [];
  }
}
