import { getIndexItems, getMeta } from "@stream/shared";
import {
  buildStreamSource,
  filterTargets,
  isVideoFile,
  isSubtitleFile,
  isFile,
} from "@stream/utils";
import { Stream } from "@stremio-addon/sdk";
import { AddonBuilder } from "@stremio-addon/zod";
import { ADDONNAME, SOURCES } from "./constants.js";
import { manifest } from "./manifest.js";
import { Item } from "./schema.js";
const builder = new AddonBuilder(manifest);

builder.defineStreamHandler(async ({ id, type }) => {
  console.info(`New Request for type ${type} with ID: ${id}`);

  const meta = await getMeta({ id, type });
  if (!meta) return { streams: [] };

  const { ep, season, title, year, genres, lang, description, videos } = meta;
  const targetVideoDate = videos?.find((video) => video.id === id)?.released;
  const streams = [] as Stream[];

  const filteredSources = (() => {
    const sourcesByType = SOURCES.filter(
      (s) => s.type === type || s.type === "any",
    );
    const sourcesByGenre = sourcesByType.filter((s) =>
      genres?.includes(s.category),
    );

    const sourcesByContent = sourcesByType.filter(
      ({ category }) =>
        category === "Wrestling" && /\b(?:wwe|aew)\b/i.test(description),
    );

    const sourcesByLang = sourcesByType.filter((s) => s.category === lang);
    const otherSources = sourcesByType.filter((s) => s.category === "other");
    const combinedSources = [
      sourcesByContent,
      sourcesByGenre,
      sourcesByLang,
      otherSources,
    ]; // ! Order matters here
    const epRelYear = targetVideoDate?.getUTCFullYear();

    return combinedSources
      .find((arr) => arr.length)
      ?.filter((s) =>
        s.category === "Wrestling" && type === "series"
          ? s.year === Number(epRelYear) ||
            (s.before && s.year && s.year >= Number(epRelYear))
          : !s.year ||
            s.year === Number(year) ||
            (s.before && s.year && s.year >= Number(year)),
      );
  })();
  // console.log("🚀 ~ filteredSources:", genres);

  for (const source of filteredSources || []) {
    const { root, subpath, isCollectionBased, category } = source;
    const items = await getIndexItems({
      root,
      subpath,
      lvl: isCollectionBased || category === "Wrestling" ? 2 : 1,
    });

    const parentFolderItems = (() => {
      const filters = [
        category === "Wrestling" && type === "series" ? null : String(year),
        title,
      ].filter((i) => i !== null); //  Place year first to fallback to year based grouping
      const filteredPaths = filterTargets({
        targets: items.map((item) => item.href),
        filters,
        byVideo: Boolean(isCollectionBased || category === "Wrestling"),
      });

      const temp: Item[] = [];
      for (const item of items) {
        const { href } = item;
        if (!filteredPaths?.includes(href)) continue;

        const resolvedHref = isFile(href)
          ? href.split("/").slice(0, -1).join("/")
          : href;
        temp.push({ ...item, href: resolvedHref });
      }

      return temp;
    })();
    // console.log("🚀 ~ parentFolderItems:", parentFolderItems);

    if (!parentFolderItems.length) continue;
    for (const parentFolderItem of parentFolderItems) {
      const subpath =
        parentFolderItem.href +
        (type === "series" && category !== "Wrestling"
          ? `Season-${Number(season)}`
          : "");
      // const lvl = type === "series" ? 1 : 2;
      const fileItems = (await getIndexItems({ root, subpath, lvl: 2 })).filter(
        (item) => item.size,
      ); // results including fileItem href

      const fileItemFilters =
        category === "Wrestling" && type === "series"
          ? [
              targetVideoDate?.toLocaleDateString("en-CA", {
                timeZone: "America/New_York",
              }),
            ]
          : [
              type === "series" ? `s${season}e${ep}` : null,
              title,
              String(year),
            ];

      const filteredPaths = new Set(
        filterTargets({
          targets: fileItems.map((i) => i.href),
          filters: fileItemFilters.filter((i) => i !== null && i !== undefined),
          byVideo: type === "movie" ? true : false,
        }),
      );
      const targetFileItems = fileItems.filter((item) =>
        filteredPaths.has(item.href),
      );
      // console.log("🚀 ~ value:", targetFileItems);

      for (const fileItem of targetFileItems) {
        const stream = buildStreamSource({
          ftpName: ADDONNAME,
          size: fileItem.size ? Number(fileItem.size) : undefined,
          subPath: fileItem.href,
          url: root,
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
