import { Stream } from "@stremio-addon/sdk";

export function buildStreamSource({
  subPath,
  dirUrl,
  size,
  isHttps,
  ftpName,
}: {
  subPath: string;
  dirUrl: string;
  size: number | undefined;
  isHttps: boolean;
  ftpName: string;
}): Stream | null {
  try {
    const normalizedSubPath = subPath.trim().replace(/\\/g, "/");
    const normalizedDirUrl = dirUrl.trim().replace(/\\/g, "/");
    const baseUrl = normalizedDirUrl.endsWith("/")
      ? normalizedDirUrl
      : `${normalizedDirUrl}/`;
    const parsedUrl = new URL(normalizedSubPath, baseUrl);
    const filename = parsedUrl.pathname.split("/").pop() || "";
    const decodedFilename = decodeURIComponent(filename);
    if (!decodedFilename)
      throw new Error(`Failed to decode filename: ${parsedUrl.href}`);
    const resolutionMatches = decodedFilename.match(
      /\b(2160p|1440p|1080p|720p|480p|360p|4k|8k)\b/i,
    );
    const resolution = resolutionMatches
      ? resolutionMatches[1].toLowerCase()
      : "1080p";

    const codecMatches = decodedFilename.match(
      /\b(h264|h265|hevc|x264|x265|av1|vp9)\b/i,
    );
    const codec = codecMatches ? codecMatches[1].toLowerCase() : "h264";

    const bitrateMatches = decodedFilename.match(/(\d{1,2}bit)/i);
    const bitrate = bitrateMatches ? bitrateMatches[1] : "8bit";
    const dubbed = filename.toLowerCase().includes("dubbed");
    const description = `${resolution}.${codec}.${bitrate}${dubbed ? `.dubbed` : ""}`;
    return {
      url: parsedUrl.href,
      name: resolution,
      description,
      behaviorHints: {
        videoSize: size || undefined,
        filename: decodedFilename,
        notWebReady: !decodedFilename.includes("mp4") || !isHttps,
        bingeGroup: `${ftpName}: ${description}`,
      },
    };
  } catch (e) {
    console.warn("Failed to build source for url:", subPath, dirUrl, e);
    return null;
  }
}
