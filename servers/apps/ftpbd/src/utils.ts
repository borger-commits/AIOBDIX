export const checkIfCollection = (href: string) =>
  Boolean(
    href
      .toLowerCase()
      .replace(/\/+$/, "")
      .split("/")
      [-1]?.includes("collection"),
  );
