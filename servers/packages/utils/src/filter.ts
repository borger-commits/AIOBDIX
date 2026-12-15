import { normalize } from "./index.js";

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
export const isAudioFile = (name: string) =>
  /\.audio\.[a-z]{2,3}\.[a-z0-9]+$/i.test(name);

export function isSubtitleFile(value: string) {
  const SUBTITLE_EXTENSIONS = [
    ".srt",
    ".vtt",
    ".ass",
    ".ssa",
    ".sub",
    ".idx",
    ".sup",
    ".smi",
    ".ttml",
    ".dfxp",
  ];
  const cleanValue = value.toLowerCase().split("?")[0].split("#")[0];
  return SUBTITLE_EXTENSIONS.some((ext) => cleanValue.endsWith(ext));
}
export const isFile = (name: string) =>
  isVideoFile(name) || isAudioFile(name) || isSubtitleFile(name);

export const isPlayableVideo = (name: string) =>
  isVideoFile(name) && !isAudioFile(name) && !isSubtitleFile(name);

export function filterTargets({
  targets,
  filters,
  strict = true,
  byVideo = false,
}: {
  targets: string[];
  filters: string[];
  strict?: boolean;
  byVideo?: boolean;
}) {
  try {
    const search = (currentfilters: string[]) => {
      const normalizedFilters = currentfilters
        .flatMap((filter) => filter.split(/\s+/))
        .map(normalize)
        .filter(Boolean);
      const uniqueTargets = [...new Set(targets)];
      return uniqueTargets.filter((path) => {
        if (byVideo && !isPlayableVideo(path)) {
          return false;
        }

        const target = byVideo ? (path.split("/").pop() ?? "") : path;

        const normalizedTarget = normalize(target);

        return normalizedFilters.every(
          (token) =>
            normalizedTarget && token && normalizedTarget.includes(token),
        );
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
  } catch (e) {
    console.log("🚀 ~ error:", e);

    return [];
  }
}
