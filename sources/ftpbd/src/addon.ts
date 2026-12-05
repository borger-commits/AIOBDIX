import { manifest } from "./manifest.js";
import { AddonBuilder, type MetaPreviewSchema } from "@stremio-addon/zod";
import { getMeta } from "./services/meta.js";
import { buildStreamSource, filterItems, isVideoFile } from "./utils.js";
import { getItems } from "./services/ftp.js";
import { Stream } from "@stremio-addon/sdk";
import { SOURCES } from "./constants.js";
import { isHttpsReachable } from "./services/health.js";
const builder = new AddonBuilder(manifest);

builder.defineStreamHandler(async ({ id, type }) => {
  console.info(`New Request for type ${type} with ID: ${id}`);
  const streams = [] as Stream[];
  const meta = await getMeta({ id, type });
  if (!meta) return { streams };
  const { ep, season, title, year, genres, lang } = meta;

  const filteredSources = (() => {
    const sourcesByType =
      type === "series"
        ? SOURCES.filter((s) => s.type === "series" || s.type === "any")
        : SOURCES.filter((s) => s.type === "movies" || s.type === "any");
    const sourcesByGenre = sourcesByType.filter((s) =>
      genres?.includes(s.category),
    );
    const sourcesByLang = sourcesByType.filter((s) => s.category === lang);
    const otherSources = sourcesByType.filter((s) => s.category === "Others");
    const combinedSources = [sourcesByGenre, sourcesByLang, otherSources]; // ! Order matters here
    return combinedSources.find((arr) => arr.length) || [];
  })();

  for (const source of filteredSources) {
    if (source.before && source.before < Number(year)) continue;
    const { root, subpath, isCollectionBased } = source;
    const items = await getItems({
      root,
      subpath,
      lvl: isCollectionBased ? 2 : 1,
    });
    const filters = [String(year), title]; //  Place year first to fallback to year based grouping
    const containerItems = (() => {
      const filteredItems = filterItems({ items, filters, strict: false });
      if (filteredItems.length === 1) return filteredItems;
      if (filteredItems.length > 1)
        return filterItems({ items, filters, strict: true }).filter(
          (item) => !item.size,
        );
      return [];
    })().map((item) => ({
      ...item,
      href: isVideoFile(item.href)
        ? item.href.split("/").slice(0, -1).join("/")
        : item.href,
    }));
    console.log("🚀 ~ value:", containerItems);

    if (!containerItems.length) continue;
    for (const containerItem of containerItems) {
      const subpath =
        containerItem.href +
        (type === "series" ? `Season-${Number(season)}` : "");
      // const lvl = type === "series" ? 1 : 2;
      const fileItems = (await getItems({ root, subpath, lvl: 2 })).filter(
        (item) => item.size,
      ); // results including fileItem href
      // console.log("🚀 ~ value:", fileItems, root, subpath);

      const fileItemFilters = [
        type === "series" ? `s${season}e${ep}` : null,
        title,
        String(year),
      ].filter((i) => i !== null);

      const targetFileItems = filterItems({
        items: fileItems,
        filters: fileItemFilters,
        byVideo: type === "movie" ? true : false,
      });
      // console.log("🚀 ~ value:", targetFileItems);

      for (const fileItem of targetFileItems) {
        const isHttps = (await isHttpsReachable(root + fileItem.href))
          .reachable;

        streams.push(buildStreamSource({ root, item: fileItem, isHttps }));
      }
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
