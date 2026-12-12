import { Stream } from "@stremio-addon/sdk";
import {
  findBitDepth,
  findCodec,
  findLang,
  findResolution,
  findSource,
  isPlayableVideo,
  isVideoFile,
} from "./index.js";

export function buildStreamSource({
  subPath,
  url,
  size,
  ftpName,
}: {
  subPath?: string;
  url: string;
  size: number | undefined;
  ftpName: string;
}): Stream | null {
  try {
    const normalizedSubPath = (subPath ?? "").trim().replace(/\\/g, "/");
    const normalizedurl = url.trim().replace(/\\/g, "/");
    const baseUrl = normalizedurl.endsWith("/")
      ? normalizedurl
      : `${normalizedurl}/`;
    const parsedUrl = normalizedSubPath
      ? new URL(normalizedSubPath, baseUrl)
      : new URL(baseUrl);

    const decodedUrl = decodeURIComponent(url);
    const filename = parsedUrl.pathname.split("/").filter(Boolean).pop();
    const decodedFilename = decodeURIComponent(filename || "");

    const resolution = findResolution(decodedUrl);
    const codec = findCodec(decodedUrl);
    const bitrate = findBitDepth(decodedUrl);
    const audio = findLang(decodedUrl) || "other";
    const source = findSource(decodedUrl);

    const description = `${resolution}.${codec}.${bitrate}.${source}.${audio}`;
    // console.log("🚀 ~ filename:", decodedFilename);

    if (!isPlayableVideo(decodedFilename)) return null;
    return {
      url: parsedUrl.href,
      name: resolution,
      description,
      behaviorHints: {
        videoSize: size || undefined,
        filename: decodedFilename,
        notWebReady:
          !decodedUrl.includes("mp4") || parsedUrl.protocol !== "https",
        bingeGroup: `${ftpName}: ${description}`,
      },
    };
  } catch (e) {
    console.warn("Failed to build source", e);
    return null;
  }
}
