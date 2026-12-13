import { writeFile } from "node:fs/promises";

type Source = {
  name: string;
  root: string;
  href: string;
};

type H5aiItem = {
  href: string;
};

type SourcePath = {
  root: string;
  subpath: string;
};

const excludedHrefPatterns = [
  /(?:19|20)\d{2}/i,
  /imdb/i,
  /collection/i,
  /tv/i,
  /series/i,
  /movies/i,
  /documentary/i,
];

const secondToLastFilters = [/tv/i, , /ufc/i, /series/i, /documentary/i];
const anywhereFilters: RegExp[] = [/software/i, /bangla/i];

const sources: Source[] = [
  { name: "FTP-2", root: "https://server2.ftpbd.net", href: "/FTP-2" },
  { name: "FTP-3", root: "https://server3.ftpbd.net", href: "/FTP-3" },
  { name: "FTP-5", root: "https://server5.ftpbd.net", href: "/FTP-5" },
  { name: "FTP-7", root: "https://server7.ftpbd.net", href: "/FTP-7" },
];

const decodeHref = (path: string) =>
  decodeURIComponent(path.replace(/%(?![0-9a-f]{2})/gi, "%25"));

const norm = (path: string) => decodeHref(path).replace(/\/+$/, "");
const matchesHrefFilters = (href: string, filters: RegExp[]) =>
  filters.some((pattern) => pattern.test(decodeHref(href)));
const matchesSecondToLastFilters = (href: string) => {
  const secondToLastPath =
    decodeHref(href).replace(/\/+$/, "").split("/").at(-2) ?? "";
  return secondToLastFilters.some((pattern) => pattern?.test(secondToLastPath));
};
const matchesFinalFilters = (href: string) =>
  matchesSecondToLastFilters(href) || matchesHrefFilters(href, anywhereFilters);

const leaves = (items: SourcePath[]) => {
  const parents = new Set<string>();
  for (const { root, subpath } of items) {
    const parts = norm(subpath).split("/");
    for (let index = 1; index < parts.length; index += 1) {
      parents.add(root + parts.slice(0, index).join("/"));
    }
  }
  return items.filter(
    ({ root, subpath }) => !parents.has(root + norm(subpath)),
  );
};

async function getItems({
  name,
  root,
  href,
  lvl,
}: {
  name: string;
  root: string;
  href: string;
  lvl: number;
}): Promise<H5aiItem[]> {
  const response = await fetch(`${root}/_h5ai/public/index.php`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      action: "get",
      items: { href, what: lvl },
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(`${name}: h5ai returned HTTP ${response.status}`);
  }

  const data: unknown = await response.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("items" in data) ||
    !Array.isArray(data.items)
  ) {
    throw new Error(`${name}: h5ai response did not contain an items array`);
  }

  return (data.items as unknown[])
    .map((item): string => {
      if (
        typeof item !== "object" ||
        item === null ||
        !("href" in item) ||
        typeof item.href !== "string"
      ) {
        throw new Error(`${name}: h5ai returned an item without a string href`);
      }
      return item.href;
    })
    .filter((itemHref) => itemHref.includes(href))
    .map((itemHref) => ({ href: itemHref }));
}

try {
  const result: Record<string, H5aiItem[]> = {};

  for (const source of sources) {
    const firstPassItems = (
      await getItems({
        ...source,
        lvl: 2,
      })
    ).filter(({ href }) => !matchesFinalFilters(href));
    const combinedItems = [...firstPassItems];
    let expandedCount = 0;

    for (const item of firstPassItems) {
      if (matchesHrefFilters(item.href, excludedHrefPatterns)) continue;

      const expandedItems = await getItems({
        ...source,
        href: item.href,
        lvl: 1,
      });
      combinedItems.push(
        ...expandedItems.filter(({ href }) => !matchesFinalFilters(href)),
      );
      expandedCount += 1;
    }

    const uniqueItems = new Map<string, H5aiItem>();
    for (const item of combinedItems) {
      if (matchesFinalFilters(item.href)) continue;
      const decodedHref = decodeHref(item.href);
      uniqueItems.set(decodedHref, item);
    }

    const sourcePaths = [...uniqueItems.values()].map(({ href: subpath }) => ({
      root: source.root,
      subpath,
    }));
    result[source.name] = leaves(sourcePaths).map(({ subpath }) => ({
      href: decodeHref(subpath),
    }));
    console.info(
      `${source.name}: expanded ${expandedCount} hrefs and collected ${result[source.name].length} unique hrefs`,
    );
  }

  await writeFile(
    new URL("./ftpbd.json", import.meta.url),
    `${JSON.stringify(result, null, 2)}\n`,
  );
  console.info("Wrote data/ftpbd.json");
} catch (error) {
  console.error("Failed to seed h5ai listings:", error);
  process.exitCode = 1;
}
