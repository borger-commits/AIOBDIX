import { type ContentType } from "@stremio-addon/sdk";
import { searchResultsSchema } from "./schema.js";

export async function search(query: string) {
  try {
    const startedAt = performance.now();
    const form = new FormData();
    form.append("cSearch", query);
    const response = await fetch("http://10.16.100.244/command.php", {
      method: "post",
      body: form,
    });

    const data = searchResultsSchema.parse(await response.json());
    const durationMs = performance.now() - startedAt;

    console.info(`Searched in ${durationMs.toFixed(2)}ms`);

    return data;
  } catch (error) {
    console.warn("Failed to search", error);
    return [];
  }
}

export async function getResultPage(id: string) {
  try {
    const startedAt = performance.now();
    const response = await fetch(`http://10.16.100.244/player.php?play=${id}`);
    const html = await response.text();
    const durationMs = performance.now() - startedAt;

    console.info(
      `Fetched CTGMovies page for ${id} in ${durationMs.toFixed(2)}ms`,
    );

    return html;
  } catch (error) {
    console.warn("Failed to fetch CTGMovies page", { error });
    return null;
  }
}
