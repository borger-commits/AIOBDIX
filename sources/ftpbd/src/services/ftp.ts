import { TIMEOUT } from "../constants.js";
import { FtpDataSchema, type FtpData } from "../schema/ftp.js";

export async function getItems({
  root,
  subpath,
  lvl,
}: {
  root: string;
  subpath: string;
  lvl: number;
}) {
  const ftpBase = root + "/_h5ai/public/index.php";
  const start = performance.now();
  let duration: number;
  let data: FtpData | null;

  try {
    const res = await fetch(ftpBase, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "get",
        items: {
          href: decodeURIComponent(subpath),
          what: lvl,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    data = await res.json();
    duration = performance.now() - start;
  } catch (e) {
    duration = performance.now() - start;
    data = null;
    console.error("Timeout", duration);
  }

  console.info(`Fetched items from ${root + subpath} in ${duration}ms`);

  const parsed = FtpDataSchema.safeParse(data);
  if (!parsed.success) {
    console.error(parsed.error);
    return [];
  }

  return parsed.data.items.filter((item) =>
    decodeURIComponent(item.href).includes(decodeURIComponent(subpath)),
  );
}
