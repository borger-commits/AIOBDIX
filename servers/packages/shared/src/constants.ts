
export const isProduction = process.env.NODE_ENV === "production";
export const PORT = process.env.PORT ?? 7001;
export const AIOMETADATA_PORT = process.env.AIOMETADATA_PORT ?? 3232;