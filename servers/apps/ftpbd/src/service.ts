import { FtpDataSchema, type FtpData } from "./schema.js";

export async function getItems({
  root,
  subpath,
  lvl,
}: {
  root: string;
  subpath: string;
  lvl: number;
}) {
  const start = performance.now();
  let duration: number;

  try {
    const ftpBase = new URL("/_h5ai/public/index.php", root);
    const res = await fetch(ftpBase, {
      method: "POST",
      body: JSON.stringify({
        action: "get",
        items: {
          href: decodeURIComponent(subpath), // ? decode or not
          what: lvl,
        },
      }),
    });
    const data = await res.json();
    duration = performance.now() - start;

    const parsed = FtpDataSchema.safeParse(data);
    if (!parsed.success) {
      console.error(parsed.error);
      return [];
    }
    console.info(`Fetched items from ${root + subpath} in ${duration}ms`);

    return parsed.data.items.filter((item) =>
      decodeURIComponent(item.href).includes(decodeURIComponent(subpath)),
    );
    // .map((item) => ({ ...item, href: decodeURIComponent(item.href) }));
  } catch (e) {
    duration = performance.now() - start;
    console.error("Timeout", duration);
    return [];
  }
}
