import { getMeta } from "@stream/shared";
import { isHttpsReachable } from "@stream/shared/health.js";
import { buildStreamSource, filterTargets, isVideoFile } from "@stream/utils";
import { Stream } from "@stremio-addon/sdk";
import { AddonBuilder } from "@stremio-addon/zod";
import { ADDONNAME, SOURCES } from "./constants.js";
import { manifest } from "./manifest.js";
import { getItems } from "./service.js";
const builder = new AddonBuilder(manifest);

builder.defineStreamHandler(async ({ id, type }) => {
  console.info(`New Request for type ${type} with ID: ${id}`);

  const meta = await getMeta({ id, type });
  if (!meta) return { streams: [] };

  const { ep, season, title, year, genres, lang } = meta;
  const streams = [] as Stream[];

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
    // console.log("🚀 ~ items:", items);

    const parentFolderItems = (() => {
      const filters = [String(year), title]; //  Place year first to fallback to year based grouping
      let filteredItems = items.map((item) => ({
        ...item,
        href: isVideoFile(item.href)
          ? item.href.split("/").slice(0, -1).join("/") //ensure folder only
          : item.href,
      }));
      let filteredPaths = new Set(
        filterTargets({
          targets: filteredItems.map((i) => i.href),
          filters,
          strict: false,
        }),
      );
      if (filteredPaths.size > 1)
        filteredPaths = new Set(
          filterTargets({
            targets: items.filter((i) => i.size).map((i) => i.href),
            filters,
            strict: true,
          }),
        );
      filteredItems = filteredItems.filter((i) => filteredPaths.has(i.href));

      return filteredItems;
    })();

    if (!parentFolderItems.length) continue;
    for (const parentFolderItem of parentFolderItems) {
      const subpath =
        parentFolderItem.href +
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

      const filteredPaths = new Set(
        filterTargets({
          targets: fileItems.map((i) => i.href),
          filters: fileItemFilters,
          byVideo: type === "movie" ? true : false,
        }),
      );
      const targetFileItems = fileItems.filter((item) =>
        filteredPaths.has(item.href),
      );
      // console.log("🚀 ~ value:", targetFileItems);

      for (const fileItem of targetFileItems) {
        const { https } = await isHttpsReachable(root, fileItem.href);
        const stream = buildStreamSource({
          ftpName: ADDONNAME,
          isHttps: https,
          size: fileItem.size ? Number(fileItem.size) : undefined,
          subPath: fileItem.href,
          dirUrl: root,
        });
        if (stream) streams.push(stream);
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
    streams: streams.filter((s) => s !== null),
  };
});

export const addonInterface = builder.getInterface();
