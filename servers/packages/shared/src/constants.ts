export const isProduction = process.env.NODE_ENV === "production";
export const PORT = process.env.PORT ?? 7001;
export const AIOMETADATA_PORT = process.env.AIOMETADATA_PORT ?? 3232;
export const HOST_IP = process.env.HOST_IP ?? "192.168.0.101";
export const AIOMETADATA_UUID =
  process.env.AIOMETADATA_UUID || "9ca44aa0-8764-4aee-aa12-51ca6a853e3c";
