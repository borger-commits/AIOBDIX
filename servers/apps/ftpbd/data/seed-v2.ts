import { writeFile } from "node:fs/promises";
import z from "zod";
const indexItemSchema = z.object({
  href: z.string(),
  time: z.number(),
  size: z.number().nullable().optional(),
  managed: z.boolean().optional(),
  fetched: z.boolean().optional(),
});

export const IndexResponseSchema = z.object({
  items: z.array(indexItemSchema),
});
export async function getIndexItems({
  root,
  subpath,
  lvl,
}: {
  root: string;
  subpath: string;
  lvl: number;
}) {
  try {
    const start = performance.now();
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
    const data = IndexResponseSchema.parse(await res.json());
    const duration = performance.now() - start;

    console.info(
      `Fetched items from ${root + subpath} in ${duration.toFixed(2)}ms`,
    );

    return data.items.filter((item) =>
      decodeURIComponent(item.href).includes(decodeURIComponent(subpath)),
    );
    // .map((item) => ({ ...item, href: decodeURIComponent(item.href) }));
  } catch (e) {
    console.error("Failed to get items", e);
    return [];
  }
}
type Source = {
  name: string;
  root: string;
  href: string;
};

type SourcePath = {
  root: string;
  subpath: string;
};

const expandPatterns = /movie|dual|before|4k/i;

const SOURCES: Source[] = [
  { name: "FTP-2", root: "https://server2.ftpbd.net", href: "/FTP-2" },
  // { name: "FTP-3", root: "https://server3.ftpbd.net", href: "/FTP-3" },
  // { name: "FTP-5", root: "https://server5.ftpbd.net", href: "/FTP-5" },
  // { name: "FTP-7", root: "https://server7.ftpbd.net", href: "/FTP-7" },
];

async function fetchRecursive({
  depth = 0,
  item,
}: {
  item: {
    root: string;
    subpath: string;
  };
  depth?: number;
}) {
  const MAX_DEPTH = 8;
  console.log("🚀 ~ value:", depth, item);

  const { subpath, root } = item;
  if (depth >= MAX_DEPTH) {
    throw new Error(`Max depth reached for ${subpath}`);
  }
  const parsedURl = new URL("/_h5ai/public/index.php", root);
  const res = await fetch(parsedURl, {
    method: "POST",
    body: JSON.stringify({
      action: "get",
      items: {
        href: subpath,
        what: 1,
      },
    }),
  });
  const data = (await res.json()) as { items: { href: string }[] };
  // console.log("🚀 ~ data:", data);
  const results = new Set();
  for (const item of data.items) {
    const { href: subpath } = item;
    console.log("🚀 ~ value:", subpath.split("/")[-1]);
    if (subpath.split("/").slice(-1).pop()?.match(expandPatterns)) {
      const next = await fetchRecursive({
        item: { root, subpath },
        depth: depth + 1,
      });
      next.forEach((i) => results.add(i));
    }
  }

  // Condition is false: stop and return everything collected
  return results;
}
try {
  const items = SOURCES.map((item) => ({
    subpath: item.href,
    root: item.root,
  }));
  const results = new Set();
  for (const item of items) {
    const newResults = await fetchRecursive({ item });
    console.log("🚀 ~ value:", newResults);

    newResults.forEach((r) => results.add(r));
  }
  await writeFile(
    new URL("./ftpbd.json", import.meta.url),
    `${JSON.stringify(results, null, 2)}\n`,
  );
  console.info("Wrote data/ftpbd.json");
} catch (e) {
  console.error("Failed to seed h5ai listings:", e);
  process.exitCode = 1;
}
