import { privateTeam } from "./team.mjs";
import { build } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  cpSync,
} from "node:fs";
mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });
const js = (
  await build({
    entryPoints: ["src/portable.ts"],
    bundle: true,
    format: "iife",
    write: false,
    target: "es2022",
  })
).outputFiles[0].text;
const css = read("src/panel.scss", "utf8").replace("/panel.png", "./panel.png");
const html = read("index.html", "utf8").replace(
  /<script.*?<\/script>/,
  () => "<style>" + css + "</style><script>" + js + "</script>",
);
write("dist/index.html", html);
const data =
  "data:image/png;base64," + read("public/panel.png").toString("base64");
write(
  "CHRONOS.html",
  privateTeam(html).replace("./panel.png", () => data),
);
