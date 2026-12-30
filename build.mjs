import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const portable = !existsSync("node_modules/vue/package.json");
export function styles() {
  writeFileSync(
    "public/panel.css",
    readFileSync("src/panel.scss", "utf8").replace("/panel.png", "./panel.png"),
  );
}
if (portable) styles();
const args = portable
  ? [
      "--noEmit",
      "--target",
      "es2022",
      "--moduleResolution",
      "bundler",
      "--strict",
      "--skipLibCheck",
      "--allowImportingTsExtensions",
      "src/portable.ts",
    ]
  : [];
execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", ...args], {
  stdio: "inherit",
});
await import("./offline.mjs");
const { build } = await import("vite");
await build();
if (portable) console.log("Build Vite portatile attiva (senza Vue).");
