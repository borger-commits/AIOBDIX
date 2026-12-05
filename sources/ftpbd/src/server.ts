import { getRouter } from "@stremio-addon/node-express";
import { addonInterface } from "./addon.js";
import express from "express";
import { ADDONNAME, isProd, port } from "./constants.js";

const app = express();

app.use("/", getRouter(addonInterface));
app.get("/", (_, res) => res.redirect("/manifest.json"));

app.listen(port, () => {
  console.log(
    `${ADDONNAME} Addon listening at http://${isProd ? "ftpbd:3000" : "localhost:" + port}`,
  );
});
