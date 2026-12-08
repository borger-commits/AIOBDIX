export async function getFileContentLength({
  dirUrl,
  subpath,
  timeoutMs = 200,
}: {
  dirUrl: string;
  subpath: string;
  timeoutMs?: number;
}): Promise<number | undefined> {
  const startedAt = performance.now();
  try {
    const fileUrl = new URL(subpath, dirUrl).href;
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
      dirUrl,
      subpath,
      error,
    });
    return undefined;
  } finally {
    const durationMs = performance.now() - startedAt;
    console.info(`Fetched file headers in ${durationMs.toFixed(2)}ms`);
  }
}
