import { type ContentType } from "@stremio-addon/sdk";

export function findDirectory({
  html,
  type,
  season,
}: {
  html: string;
  type: ContentType;
  season: string | null;
}): string | undefined {
  const seasonMatch =
    type === "series" && season
      ? html.match(
          new RegExp(
            `https?:\\/\\/[^\\s"'<>\\\\]*\\.ctgfun[^\\s"'<>\\\\]*s${season}[^\\s"'<>\\\\]*`,
            "i",
          ),
        )?.[0]
      : null;

  return (
    seasonMatch ??
    html.match(/https?:\/\/[^\s"'<>\\]*\.ctgfun[^\s"'<>\\]*/i)?.[0]
  );
}

export function parseSizeToBytes(
  size: string | null | undefined,
): number | undefined {
  if (!size) return undefined;

  const match = size.trim().match(/^(\d+(?:\.\d+)?)\s*M$/i);
  if (!match) return undefined;

  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return undefined;

  return Math.round(amount * 1024 ** 2);
}
