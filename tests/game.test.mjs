import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import {
  fresh, recoverCase,
  submit,
  jump,
  restore,
  available,
  count,
  authorize,
  status,
} from "../src/game.ts";
import { order, stones } from "../src/config.ts";
test("Quattro pezzi e recupero fisico", () => {
    const g = fresh();
    g.started = true;
    const check = (x) => {
      assert.equal(submit(g, x), true);
      assert.deepEqual(restore(JSON.stringify(g)), g);
    };
    assert.equal(submit(g, "1111"), false);
    assert.deepEqual(available(g), [1]);
    check("482");
    assert.equal(submit(g, "914"), false);
    for (const x of ["Orologio", "914", "265", "orto"]) check(x);
    assert.equal(count(g), 3);
    assert.equal(submit(g,"orto"), false);
    recoverCase(g);
    recoverCase(g);
    assert.equal(count(g), 4);
    check("2146");
    assert.equal(status(g, 2), "Incastrato");
    assert.equal(submit(g, "31122026"), false);
    check("01012027");
    for (const i of [1, 1, 2]) authorize(g, i);
    assert.equal(g.stage, 2);
    authorize(g, 0);
    assert.equal(g.stage, 3);
  });
test("Importazione e prerequisiti", () => {
  for (const n of order)
    assert.deepEqual(restore(JSON.stringify(jump(n))), jump(n));
  for (const o of [
    { id: 12 },
    { done: [1, 1] },
    { stage: 4 },
    { log: [{}] },
    { auth: [7] },
    { started: "si" },
    { hint: 22 },
  ])
    assert.throws(() => restore(JSON.stringify({ ...fresh(), ...o })));
});
function browser(t) {
  let tick;
  const b = new JSDOM(readFileSync("CHRONOS.html", "utf8"), {
    url: "https://test.local/chronos/",
    runScripts: "dangerously",
    beforeParse(w) {
      w.setInterval = (f) => (tick = f);
    },
  });
  t.after(() => b.window.close());
  const w = b.window,
    d = w.document;
  const click = (a) => {
    const el = Array.from(d.querySelectorAll('[data-a="' + a + '"]')).find(
      (el) => !el.closest("[inert]"),
    );
    assert.ok(el, a + " mancante");
    el.click();
  };
  const hot = (code) =>
    d.dispatchEvent(
      new w.KeyboardEvent("keydown", { metaKey: true, altKey: true, code }),
    );
  const state = () => JSON.parse(w.localStorage.getItem("chronos.live.v2"));
  const input = (s) => {
    click("entry");
    for (const c of s) click("add:" + c);
    click("submit");
  };
  return { w, d, click, hot, state, input, tick };
}
test("Console dal boot al 2027 con mouse virtuale", (t) => {
  const { d, click, hot, state, input, tick } = browser(t);
  click("intro");
  click("video");
  for (let i = 0; i < 4; i++) click("next");
  assert.match(d.body.textContent, /campo maledetto/i);
  click("phase");
  for (const i of [1, 0, 1, 2]) click("agent:" + i);
  click("phase");
  click("phase");
  const depart = () => {
    click("phase");
    click("phase");
    assert.equal(state().phase, "away");
    click("phase");
    assert.equal(state().phase, "return");
  };
  depart();
  input("1111");
  assert.match(d.body.textContent, /errato/);
  click("home");
  assert.equal(d.querySelectorAll(".socket").length,4);
  input("482");
  click("home");
  depart();
  input(["Orologio"]);
  input("914");
  click("home");
  click("phase"); click("phase");
  for(let i=0;i<21;i++)click("floorNext");
  assert.match(d.body.textContent,/Avvia conto/);
  const timers=[];
  const oldTimeout=d.defaultView.setTimeout;
  d.defaultView.setTimeout=fn=>timers.push(fn);
  click("floorNext");
  for(let i=0;i<5;i++)timers.shift()();
  d.defaultView.setTimeout=oldTimeout;
  assert.equal(d.querySelectorAll(".stable [data-cell]").length,25);
  click("floorNext");
  assert.equal(state().phase,"return");
  input("265");
  click("home");
  click("phase");
  click("practice");
  click("letter:A");
  click("close");
  click("phase");
  click("phase");
  click("morse");
  click("home");
  input("ORTO");
  assert.equal(state().phase, "core");
  assert.equal(count(state()),3);
  click("phase");
  assert.equal(count(state()),4);
  assert.match(d.body.textContent,/Prepara il salto/);
  depart();
  assert.match(d.body.textContent,/Attiva cubo/);
  assert.equal(d.querySelectorAll(".socket.lit svg").length,4);
  input("2146");
  input("01012027");
  for (const i of [0, 1, 2]) click("auth:" + i);
  hot("KeyP");
  for (let i = 0; i < 20; i++) tick();
  assert.equal(state().stage, 3);
  hot("KeyP");
  for (let i = 0; i < 51; i++) tick();
  assert.equal(state().stage, 4);
  assert.match(d.body.textContent, /01\/01\/2027/);
  for (const n of stones) assert.equal(status(state(), n), "Attivo");
});
test("Regia, pausa, prova isolata, aiuto, reset e recupero", (t) => {
  const { d, click, hot, state, tick } = browser(t);
  click("intro");
  hot("Escape");
  hot("KeyR");
  click("jump:1");
  hot("KeyH");
  assert.ok(d.querySelector(".questions"));
  hot("KeyR");
  click("mode");
  click("jump:4");
  hot("Digit4");
  for (let i = 0; i < 5; i++) tick();
  assert.equal(state().id, 1);
  hot("KeyR");
  click("mode");
  click("jump:2");
  assert.equal(state().id, 2);
  hot("KeyR");
  click("reset");
  click("confirm");
  click("clear");
  assert.equal(state().started, false);
  hot("KeyR");
  click("undo");
  assert.equal(state().id, 2);
  assert.ok(d.querySelector(".briefing"));
});
test("Shortcut, domande e input da tastiera", (t) => {
  const { w, d, click, hot, state, tick } = browser(t);
  hot("Digit1");
  hot("KeyX");
  hot("KeyR");
  click("jump:1");
  click("phase");
  click("phase");
  click("phase");
  click("help");
  click("question:0");
  click("resume");
  click("entry");
  for (const key of ["4", "8", "2", "Enter"])
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key }));
  assert.equal(state().id, 2);
  hot("Digit9");
  hot("KeyP");
  tick();
  hot("KeyP");
  tick();
  assert.equal(d.querySelector(".timer strong").textContent, "11");
  hot("KeyX");
  const prev = state().anomaly;
  hot("Digit4");
  assert.equal(state().anomaly,prev);
  hot("Digit8");
  assert.equal(state().solved, true);
});
test("Isolamento dei vecchi salvataggi e limiti del volume", () => {
  const g = fresh();
  assert.throws(() => restore(JSON.stringify({...g,version:1})));
  assert.throws(() => restore(JSON.stringify({ ...g, voice: 120 })));
});
test("Regia organizzata e soli applausi alla vittoria",t=>{
  const {w,d,click,hot,state,tick}=browser(t);
  hot("KeyR");
  assert.equal(d.querySelectorAll(".control aside button").length,7);
  assert.equal(d.querySelector("#musicFile"),null);
  click("section:2");
  assert.ok(!d.querySelector("#speaker").closest("[hidden]"));
  click("section:1");
  click("jump:1");hot("KeyR");click("section:3");
  let claps=0;
  w.AudioContext=class {
    sampleRate=8000;
    state="running";
    destination={};
    createBuffer(n,size){return {getChannelData:()=>new Float32Array(size)}}
    createGain(){return {gain:{},connect(){}}}
    createBufferSource(){return {connect:node=>node,start(){claps++},stop(){}}}
    suspend(){this.state="suspended"}
    resume(){this.state="running";return Promise.resolve()}
  };
  click("final");click("forcefinal");
  for(let i=0;i<35;i++)tick();

  assert.equal(state().stage,3);assert.equal(claps,0);
  tick();
  assert.equal(claps,1);
  assert.equal(claps,1);
  assert.ok(d.querySelector(".victory canvas"));
  assert.match(d.body.textContent,/Complimenti!/);
  for(let i=0;i<60;i++)tick();
  assert.equal(claps,1);
  hot("KeyP");
  hot("KeyP");
  click("home");
  assert.equal(d.querySelectorAll(".socket").length,4);
  assert.ok(d.querySelector(".housing"));
});
test("ARIA legge soltanto su richiesta, lascia invariati i progressi e non interrompe la prova", t=>{
 const {w,d,click,hot,state,tick}=browser(t)
 const spoken=[]
 w.speechSynthesis={cancel(){},getVoices:()=>[{localService:true,lang:"it-IT",name:"Alice",voiceURI:"a"}],speak(line){spoken.push(line.text)}}
 w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 hot("KeyR");click("jump:1")
 const before=state()
 click("ask")
 assert.equal(spoken.length,0)
 assert.equal(d.querySelector(".questions input"),null)
 for(const i of [0,1,2]){
  click("question:"+i)
  assert.equal(spoken.at(-1),d.querySelector("#reply").textContent)
 }
 click("replay");assert.equal(spoken[3],spoken[2]);click("quiet")
 click("resume")
 assert.deepEqual(state(),before)
 click("phase");click("phase")
 for(let i=0;i<110;i++)tick()
 click("phase")
 for(let i=0;i<90;i++)tick()
 assert.equal(d.querySelector(".questions"),null)
 click("entry");click("add:4");click("ask");click("question:0");click("resume")
 assert.match(d.querySelector("output").textContent,/^4/)
 for(let i=0;i<3;i++)click("submit")
 assert.equal(d.querySelector(".questions"),null)
 assert.equal(spoken.length,5)
 assert.equal(state().id,1)
})
test("Aiuto, effetti, salto fase e finale rapido", (t) => {
  const { d, click, hot, state, tick } = browser(t);
  hot("KeyR");
  click("jump:2");
  click("phase");
  click("ask");
  assert.equal(d.querySelectorAll(".faq button").length,3);
  click("resume");
  hot("KeyR");
  click("skip");
  assert.equal(state().phase, "away");
  hot("KeyR");
  click("fast");
  click("reduce");
  click("final");
  click("forcefinal");
  for (let i = 0; i < 15; i++) tick();
  assert.equal(state().stage, 4);
});

test("Regia • editor persistente, escape HTML e anteprime isolate",t=>{
  const {w,d,click,hot,state,tick}=browser(t);
  hot("KeyR");click("jump:1");hot("KeyR");
  const before=state();
  click("editor");
  assert.equal(d.querySelectorAll(".editor textarea").length,18);
  const q=d.querySelector("#group-1 input");
  q.value=" ";
  click("saveTexts");
  assert.match(d.querySelector(".editor p").textContent,/Compila/);
  q.value="Cosa vediamo?";
  d.querySelector("#group-1 textarea").value="<b>Prova</b> & stelle";
  click("saveTexts");click("desk");click("gallery");
  for(const name of ["practice","acquire","victory","travel"]){
    click("preview:"+name);
    assert.ok(d.querySelector("."+name));
    if(name==="travel"){
      for(let i=0;i<36;i++)tick();
      assert.ok(d.querySelector(".victory canvas"));
    }
    click("gallery");
    assert.deepEqual(state(),before);
  }
  click("desk");click("close");click("ask");click("question:0");
  assert.equal(d.querySelector("#reply").textContent,"<b>Prova</b> & stelle");
  assert.equal(d.querySelector(".faq button").textContent,"Cosa vediamo?");
  assert.deepEqual(state(),before);
});

test("Squadra locale, nomi come testo e reset",t=>{
  const {w,d,click,hot}=browser(t);
  hot("KeyR");click("section:5");
  const fields=()=>d.querySelectorAll("[data-agent-name]");
  assert.equal(fields()[0].value,w.chronosTeam?.[0]??"Agente 1");
  fields()[0].value="<b>Test</b>";
  click("names");
  assert.equal(JSON.parse(w.localStorage.getItem("chronos.team.v1"))[0],"<b>Test</b>");
  click("section:3");click("gallery");click("preview:victory");
  assert.match(d.querySelector(".victory h2").textContent,/<b>Test<\/b>/);
  assert.equal(d.querySelector(".victory h2 b"),null);
  click("gallery");click("desk");click("section:5");
  fields()[0].value="";click("names");
  assert.equal(fields()[0].value,w.chronosTeam?.[0]??"Agente 1");
});

test("Pavimento • voce, segnale, conferma manuale, regia, anteprima isolata",t=>{
 const {w,d,click,hot,state,tick}=browser(t);
 const spoken=[];
 let sounds=0;
 w.speechSynthesis={cancel(){},getVoices:()=>[],speak(line){spoken.push(line.text)}};
 w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 w.AudioContext=class{
   currentTime=0;
   createGain(){return {gain:param,connect(){}}}
   createOscillator(){return {frequency:param,connect:node=>node,start(){sounds++},stop(){}}}
 };
 const speechQueue=new Map();let id=0;
 w.setTimeout=fn=>{speechQueue.set(++id,fn);return id};
 w.clearTimeout=n=>speechQueue.delete(n);
 hot("KeyR");click("section:6");click("floorDemo");
 speechQueue.get(id)();
 assert.equal(d.querySelector(".target").dataset.cell,"A1");
 assert.match(spoken.at(-1),/Analista.*piede destro sul rosso/);
 assert.equal(sounds,1);
 for(let i=0;i<20;i++)tick();
 assert.equal(sounds,1);
 hot("ArrowRight");assert.equal(sounds,4);
 assert.equal(d.querySelector(".target").dataset.cell,"D1");
 hot("ArrowLeft");hot("KeyB");assert.equal(sounds,7);
 hot("KeyP");hot("ArrowRight");hot("KeyP");assert.equal(sounds,7);
 click("ask");assert.equal(d.querySelectorAll(".faq button").length,3);click("resume");
 click("desk");click("section:1");click("jump:3");click("phase");click("phase");
 click("floorNext");const saved=state();
 assert.equal(restore(JSON.stringify(saved)).floorIndex,1);
 hot("KeyR");click("floorDemo");hot("ArrowRight");hot("ArrowRight");click("desk");
 assert.deepEqual(state(),saved);
 click("floorSkip");assert.equal(state().floorIndex,7);
 hot("KeyR");click("floorRetry");assert.equal(state().floorIndex,7);
 hot("KeyR");click("floorRestart");assert.equal(state().floorIndex,0);
});

test("Pavimento • adattamento, salto e ripristino degli appoggi",t=>{
 const {d,click,hot,state}=browser(t);
 hot("KeyR");click("section:1");click("jump:3");click("phase");click("phase");
 click("desk");click("floorEasy");
 assert.match(d.querySelector(".cue").textContent,/Indica/);
 click("floorNext");
 assert.equal(d.querySelectorAll(".tiles .occupied").length,1);
 click("desk");click("floorOmit");
 assert.equal(state().floorIndex,2);
 assert.equal(d.querySelectorAll(".tiles .occupied").length,1);
 click("desk");click("floorRestart");
 assert.equal(state().floorMask,0);
 click("desk");click("floorSelect:3");
 assert.equal(d.querySelectorAll(".tiles .occupied").length,12);
 assert.equal(d.querySelector(".floor").dataset.from,"B2");
 assert.equal(d.querySelector(".target").dataset.cell,"C2");
});
