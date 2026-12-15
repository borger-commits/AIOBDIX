import { getRouter } from "@stremio-addon/node-express";
import { isProduction, PORT } from "@stream/shared";
import { addonInterface } from "./addon.js";
import express, { type Express } from "express";
import { ADDONNAME } from "./constants.js";

export const app: Express = express();

app.use("/", getRouter(addonInterface));
app.get("/", (_, res) => res.redirect("/manifest.json"));

app.listen(PORT, () => {
  console.log(
    `${ADDONNAME} Addon listening at http://${isProduction ? "ftpbd:3000" : "localhost:" + PORT}`,
  );
});
