import { getFileSize, getMeta } from "@stream/shared";
import { buildStreamSource, filterTargets } from "@stream/utils";
import { Stream } from "@stremio-addon/sdk";
import { AddonBuilder } from "@stremio-addon/zod";
import { ADDONNAME } from "./constants.js";
import { manifest } from "./manifest.js";
import { getSitePage } from "./service.js";
const builder = new AddonBuilder(manifest);

builder.defineStreamHandler(async ({ id, type }) => {
  console.info(`New Request for type ${type} with ID: ${id}`);
  const streams = [] as Stream[];
  const meta = await getMeta({ id, type });

  if (!meta) return { streams };
  const { ep, season, title, year, genres, lang, slug } = meta;
  const html = await getSitePage({ type, slug });
  if (!html) return { streams };
  // const $ = cheerio.load(html);
  // const links = $("a[href]")
  //   .map((_, el) => $(el).attr("href"))
  //   .get();
  // const fileUrls = links.filter((link) => link.includes(".ctgfun"));
  const fileUrls = [
    ...new Set(
      html.match(
        /https?:\/\/(?:[^\s"'<>\\]|'(?=[\w%]))*\.ctgfun(?:[^\s"'<>\\]|'(?=[\w%]))*/gi,
      ) ?? [],
    ),
  ];

  const filteredVideos = filterTargets({
    filters: [title, season ? `s${season}e${ep}` : ""], //
    targets: fileUrls,
    byVideo: false, // improper namiing fallback
  });
  // console.log("🚀 ~ value:", fileUrls);

  for (const video of filteredVideos || []) {
    const stream = buildStreamSource({
      ftpName: ADDONNAME,
      size: await getFileSize({ url: video }),
      url: video,
    });
    if (stream) streams.push(stream);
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
