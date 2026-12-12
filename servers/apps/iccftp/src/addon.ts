import { getFileSize, getMeta } from "@stream/shared";
import { buildStreamSource, filterTargets, normalize } from "@stream/utils";
import { Stream } from "@stremio-addon/sdk";
import { AddonBuilder } from "@stremio-addon/zod";
import { ADDONNAME } from "./constants.js";
import { manifest } from "./manifest.js";
import { getResultPage, search } from "./service.js";
import * as cheerio from "cheerio";
const builder = new AddonBuilder(manifest);

builder.defineStreamHandler(async ({ id, type }) => {
  console.info(`New Request for type ${type} with ID: ${id}`);
  const streams = [] as Stream[];
  const meta = await getMeta({ id, type });

  if (!meta) return { streams };
  const { ep, season, title, year, genres, lang, slug, videos } = meta;
  const normalizedTitle = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ") // symbols become spaces
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
  const releaseYear =
    videos?.find((video) => video.id === id)?.released.getFullYear() || year;
  const query = season
    ? `${normalizedTitle} season ${season}`
    : normalizedTitle;
  const results = await search(query);
  console.log("🚀 ~ value:", results);

  const filters = [query, String(releaseYear)];
  // const exactMatchedNames = results
  //   .filter((r) => r.name === title)
  //   .map((r) => r.name);
  const partialMatchedNames = filterTargets({
    targets: results.map((r) => r.name),
    filters,
    strict: false,
  });
  const filteredResultNames = partialMatchedNames;
  const filteredResults = results.filter((r) =>
    filteredResultNames?.includes(r.name),
  );
  console.log("🚀 ~ value:", filteredResults, results, normalizedTitle);

  for (const result of filteredResults) {
    const html = await getResultPage(result.id);

    if (!html) continue;
    const $ = cheerio.load(html);
    const videos = $("a[download]")
      .map((_, el) => $(el).attr("href"))
      .get();

    const filteredVideos = filterTargets({
      targets: videos,
      filters: [type === "series" ? `s${season}e${ep}` : String(releaseYear)],
      byVideo: false, // improper naming fallback
    });

    for (const video of filteredVideos || []) {
      const stream = buildStreamSource({
        ftpName: ADDONNAME,
        size: await getFileSize({ url: video }),
        url: video,
      });
      if (stream) streams.push(stream);
    }
  }

  if (streams.length > 0) {
    console.info(
      "Found sources",
      streams.map((s) => s.url),
    );
  } else {
    console.info("No sources found");
  }

  return {
    streams: streams.filter(Boolean),
  };
});

export const addonInterface = builder.getInterface();
