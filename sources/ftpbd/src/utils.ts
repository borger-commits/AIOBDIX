import { ContentType, Stream } from "@stremio-addon/sdk";
import { Item } from "./schema/ftp.js";
import { ADDONNAME } from "./constants.js";

export function isVideoFile(value: string) {
  const VIDEO_EXTENSIONS = [
    ".mp4",
    ".mkv",
    ".avi",
    ".mov",
    ".webm",
    ".flv",
    ".wmv",
    ".m4v",
    ".ts",
    ".m3u8",
  ];
  const cleanValue = value.toLowerCase().split("?")[0].split("#")[0];
  return VIDEO_EXTENSIONS.some((ext) => cleanValue.endsWith(ext));
}

export function filterItems({
  items,
  filters,
  strict = true,
  byVideo = false,
}: {
  items: Item[];
  filters: string[];
  strict?: boolean;
  byVideo?: boolean;
}) {
  const normalize = (value: string) =>
    decodeURIComponent(value)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const getTokens = (currentfilters: string[]) =>
    currentfilters
      .flatMap((filter) => filter.split(/\s+/))
      .map(normalize)
      .filter(Boolean);

  const search = (currentfilters: string[]) => {
    const tokens = getTokens(currentfilters);

    return items.filter((item) => {
      if (byVideo && !isVideoFile(item.href)) {
        return false;
      }

      const target = byVideo ? (item.href.split("/").pop() ?? "") : item.href;
      const normalizedTarget = normalize(target);

      return tokens.every((token) => normalizedTarget.includes(token));
    });
  };

  if (strict) {
    return search(filters);
  }

  for (let i = filters.length; i > 0; i--) {
    const currentfilters = filters.slice(0, i);
    const matches = search(currentfilters);

    if (matches.length > 0) {
      return matches;
    }
  }

  return [];
}

export function buildStreamSource({
  root,
  item,
  isHttps,
}: {
  root: string;
  item: Item;
  isHttps: boolean;
}): Stream {
  const filename = decodeURIComponent(item.href.split("/").pop() || item.href);

  const resolutionMatches = filename.match(
    /\b(2160p|1440p|1080p|720p|480p|360p|4k|8k)\b/i,
  );
  const resolution = resolutionMatches
    ? resolutionMatches[1].toLowerCase()
    : "1080p";

  const codecMatches = filename.match(
    /\b(h264|h265|hevc|x264|x265|av1|vp9)\b/i,
  );
  const codec = codecMatches ? codecMatches[1].toLowerCase() : "h264";

  const bitrateMatches = filename.match(/(\d{1,2}bit)/i);
  const bitrate = bitrateMatches ? bitrateMatches[1] : "8bit";

  return {
    url: root + item.href,
    name: resolution,
    description: filename,
    behaviorHints: {
      videoSize: item.size || undefined,
      filename,
      notWebReady: !item.href.includes("mp4") || !isHttps,
      bingeGroup: `${ADDONNAME}: ${resolution}.${codec}.${bitrate}`,
    },
  };
}
