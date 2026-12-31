import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { build } from "esbuild";

test("Versione Vite su localhost • avvio, registrazione, risposta e rientro", async (t) => {
  const html = readFileSync("dist/index.html", "utf8");
  const path = html.match(/src="\.\/(assets\/[^"]+.js)"/)[1];
  const js = (
    await build({
      entryPoints: ["dist/" + path],
      bundle: true,
      format: "iife",
      write: false,
    })
  ).outputFiles[0].text;
  const page = new JSDOM(html, {
    url: "http://127.0.0.1:5173/",
    pretendToBeVisual: true,
    runScripts: "outside-only",
  });
  const w = page.window;
  t.after(() => page.window.close());
  const requests = [];
  w.fetch=async url=>{requests.push(url);throw Error("Richiesta non prevista")}
  w.eval(js);
  const flush = () => new Promise((r) => setImmediate(r));
  await flush();
  const click = async (action) => {
    const el = w.document.querySelector('[data-a="' + action + '"]');
    assert.ok(el && !el.closest("[inert]"), action);
    el.click();
    await flush();
  };
  for (const a of [
    "intro",
    "video",
    "next",
    "next",
    "next",
    "next",
    "phase",
    "agent:0",
    "agent:1",
    "agent:2",
    "phase",
    "phase",
    "phase",
    "ask",
  ])
    await click(a);
  assert.equal(w.document.querySelectorAll(".faq button").length,3)
  await click("question:0");
  assert.match(w.document.querySelector("#reply").textContent,/giardino/i);
  assert.deepEqual(requests,[])
  await click("resume");
  await click("phase");
  await click("phase");
  await click("entry");
  assert.ok(w.document.querySelector("output"));
  assert.ok(!html.includes("window.chronosTeam"));
  w.document.dispatchEvent(new w.KeyboardEvent("keydown",{metaKey:true,altKey:true,code:"KeyR"}));
  await flush();
  await click("section:6");
  await click("floorTest");
  assert.equal(w.document.querySelectorAll(".tiles [data-cell]").length,25);
  await click("floorNext");
  assert.equal(w.document.querySelector(".target").dataset.cell,"D1");
  assert.ok(w.document.querySelector(".floor > i"));
  await click("desk");
});
