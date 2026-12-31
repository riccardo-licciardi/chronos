import { privateTeam } from "./team.mjs";
const local = { host: "127.0.0.1", port: 5173, strictPort: true, cors: false };
import { existsSync } from "node:fs";
const portable = !existsSync("node_modules/vue/package.json");
export default {
  base: "./",
  server: local,
  preview: local,
  plugins: [
    {name:"local-team",apply:"serve",transformIndexHtml:privateTeam},
    ...(portable
      ? [
          {
            name: "portable",
            transformIndexHtml: {
              order: "pre",
              handler(html) {
                return html
                  .replace("/src/main.ts", "/src/portable.ts")
                  .replace(
                    "<body>",
                    '<link rel="stylesheet" href="/panel.css"><body>',
                  );
              },
            },
          },
        ]
      : []),
  ],
};
