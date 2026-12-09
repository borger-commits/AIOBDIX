import { z } from "zod";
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
