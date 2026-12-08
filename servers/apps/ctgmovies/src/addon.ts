import { getMeta } from "@stream/shared";
import { Stream } from "@stremio-addon/sdk";
import { AddonBuilder } from "@stremio-addon/zod";
import { manifest } from "./manifest.js";
import { ADDONNAME } from "./constants.js";
import { buildStreamSource, filterTargets } from "@stream/utils";
import { isHttpsReachable } from "@stream/shared/health.js";
import { getFileItems } from "./services/ftp.js";
import { getFileContentLength } from "./services/health.js";
import { getSitePage } from "./services/page.js";
import { findDirectory, parseSizeToBytes } from "./utils.js";
const builder = new AddonBuilder(manifest);

builder.defineStreamHandler(async ({ id, type }) => {
  console.info(`New Request for type ${type} with ID: ${id}`);
  const streams = [] as Stream[];
  const meta = await getMeta({ id, type });

  if (!meta) return { streams };
  const { ep, season, title, year, genres, lang, slug } = meta;
  const html = await getSitePage(type, slug);
  if (!html) return { streams };

  const match = findDirectory({ html, type, season });

  // console.log("🚀 ~ value:", match);
  const fileItems = await getFileItems(match);

  const fileItemFilters = [
    season ? `s${season}e${ep}` : null,
    !season ? String(year) : null,
    title,
  ].filter((i) => i !== null);

  const allowedTargets = new Set(
    filterTargets({
      filters: fileItemFilters,
      targets: fileItems.map((i) => i.subpath),
      byVideo: true,
      strict: true,
    }),
  );
  // console.log("🚀 ~ value:", allowedTargets);

  const targetFileItems = fileItems.filter((i) =>
    allowedTargets.has(i.subpath),
  );
  // console.log("🚀 ~ value:", items);
  for (const fileItem of targetFileItems) {
    const contentLength = await getFileContentLength({
      dirUrl: fileItem.dirUrl,
      subpath: fileItem.subpath,
    });
    const { https } = await isHttpsReachable(fileItem.dirUrl, fileItem.subpath);
    const stream = buildStreamSource({
      ftpName: ADDONNAME,
      isHttps: https,
      size: contentLength ?? parseSizeToBytes(fileItem.size),
      subPath: fileItem.subpath,
      dirUrl: fileItem.dirUrl,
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
