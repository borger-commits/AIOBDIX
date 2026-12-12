import { z } from "zod";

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

export type IndexResponse = z.infer<typeof IndexResponseSchema>;

export type IndexItem = z.infer<typeof indexItemSchema>;

export const MetaSchema = z.object({
  name: z.string(),
  genres: z.array(z.string()),
  year: z.coerce.number(),
  _providerArt: z.object({
    originalLanguage: z.string(),
  }),
  slug: z.string(),
  description: z.string(),
  videos: z
    .array(
      z.object({
        released: z.coerce.date(),
        id: z.string(),
      }),
    )
    .optional(),
});

export const ResponseSchema = z.object({
  meta: MetaSchema,
});

export type Meta = z.infer<typeof MetaSchema>;
