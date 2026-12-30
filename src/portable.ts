import { fresh } from "./game.ts";
import { run } from "./runtime.ts";
run(fresh(), (html) => {
  document.getElementById("console")!.innerHTML = html;
});
