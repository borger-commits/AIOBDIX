export async function getFileSize({
  url,
  subpath,
  timeoutMs = 200,
}: {
  url: string;
  subpath?: string;
  timeoutMs?: number;
}): Promise<number | undefined> {
  const startedAt = performance.now();

  try {
    const fileUrl = subpath ? new URL(subpath, url).href : url;
    const response = await fetch(fileUrl, {
      method: "HEAD",
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) return undefined;

    const contentLength = response.headers.get("content-length");
    if (contentLength === null) return undefined;

    const size = Number(contentLength);
    return Number.isFinite(size) ? size : undefined;
  } catch (error) {
    console.warn("Failed to get file content length", {
      url,
      subpath,
      error,
    });
    return undefined;
  } finally {
    const durationMs = performance.now() - startedAt;
    console.info(`Fetched file headers in ${durationMs.toFixed(2)}ms`);
  }
}
