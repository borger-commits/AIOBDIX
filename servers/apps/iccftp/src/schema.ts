import { z } from "zod";

export const searchItemSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const searchResultsSchema = z.array(searchItemSchema);
