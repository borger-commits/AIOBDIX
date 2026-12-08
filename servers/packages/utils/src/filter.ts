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

      return targets.filter((path) => {
        if (byVideo && !isVideoFile(path)) {
          return false;
        }

        const target = byVideo ? (path.split("/").pop() ?? "") : path;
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
  } catch (e) {
    console.log("🚀 ~ error:", e);

    return [];
  }
}
