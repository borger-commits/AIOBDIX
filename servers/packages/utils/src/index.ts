export * from "./builder.js";
export * from "./filter.js";
export const normalize = (value: string): string | null => {
  try {
    return decodeURIComponent(value)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  } catch {
    return null;
  }
};
export function safeDecodeURIComponent(
  value: string | null | undefined,
): string | null {
  if (!value) return null;

  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
