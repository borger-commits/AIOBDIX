import { z } from "zod";

const ItemSchema = z.object({
  href: z.string(),
  time: z.number(),
  size: z.number().nullable().optional(),
  managed: z.boolean().optional(),
  fetched: z.boolean().optional(),
});

export const FtpDataSchema = z.object({
  items: z.array(ItemSchema),
});

export type FtpData = z.infer<typeof FtpDataSchema>;
export type Item = z.infer<typeof ItemSchema>;
