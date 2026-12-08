export async function isHttpsReachable(
  dirUrl: string,
  subpath: string,
  timeoutMs = 200,
) {
  const parsedUrl = new URL(subpath, dirUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: "HEAD", // use "OPTIONS" if HEAD is not supported
      mode: "cors",
      cache: "no-store",
      signal: controller.signal,
    });

    const durationMs = performance.now() - startedAt;
    console.info(`Reachability check completed in ${durationMs.toFixed(2)}ms`);

    return {
      reachable: true,
      status: response.status,
      https: parsedUrl.protocol === "https:",
      durationMs,
    };
  } catch (error: unknown) {
    const durationMs = performance.now() - startedAt;
    console.warn(`Reachability check failed in ${durationMs.toFixed(2)}ms`);

    return {
      reachable: false,
      https: parsedUrl.protocol === "https:",
      error: error instanceof Error ? error.message : String(error),
      durationMs,
    };
  } finally {
    clearTimeout(timer);
  }
}
