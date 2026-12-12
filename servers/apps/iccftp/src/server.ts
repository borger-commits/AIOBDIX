import { getRouter } from "@stremio-addon/node-express";
import { isProduction, PORT } from "@stream/shared";
import { addonInterface } from "./addon.js";
import express from "express";
import { ADDONNAME } from "./constants.js";

const app = express();

app.use("/", getRouter(addonInterface));
app.get("/", (_, res) => res.redirect("/manifest.json"));

app.listen(PORT, () => {
  console.log(
    `${ADDONNAME} Addon listening at http://${isProduction ? "iccftp:3000" : "localhost:" + PORT}`,
  );
});
