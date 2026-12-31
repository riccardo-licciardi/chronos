import { missions, order, stones, config } from "./config.ts";
import { finish } from "./floor.ts";
export const floorSettings = {floorVoice:true, floorMap:true, floorSeconds:5, floorVolume:65, floorEffects:true};
export const phases = [
  "archive",
  "team",
  "tutorial",
  "brief",
  "plan",
  "away",
  "return",
  "core",
] as const;
export type Phase = (typeof phases)[number];
export function fresh() {
  return {
    version: 2,
    ...floorSettings,
    floorIndex: 0, floorRevision:2, floorMask:0, floorEasy:false,
    id: 1,
    started: false,
    phase: "archive" as Phase,
    enrolled: 0,
    attempts: 0,
    fast: false,
    reduced: false,
    done: [] as number[],
    solved: false,
    hint: 0,
    stage: 0,
    auth: [] as number[],
    anomaly: 78,
    log: [] as string[],
    fx: 60,
    voice: 85,
    countdown: config.countdown,
  };
}
export type Game = ReturnType<typeof fresh>;
export function available(g: Game) {
  const next = order.find((n) => !g.done.includes(n));
  if (!next) return [];
  return [next];
}
export const count = (g: Game) =>
  stones.filter((i) => g.done.includes(i)).length;
export function status(g: Game, i: number) {
  if (g.stage === 4) return "Attivo";
  if (g.stage >= 1) return "Incastrato";
  if (g.done.includes(i)) return "Recuperato";
  return available(g).includes(i) ? "Localizzato" : "Sconosciuto";
}
export function solution(g: Game) {
  if (g.stage === 1) return config.target.replaceAll("/", "");
  const m = missions[g.id];
  return (!g.solved && m?.solution) || m?.code;
}
export function submit(g: Game, value: string) {
  if (g.phase === "core" || !g.id || g.stage >= 2 || value.trim().toUpperCase() !== solution(g))
    return false;
  const m = missions[g.id];
  if (m.solution && !g.solved) {
    g.solved = true;
    return true;
  }
  if (g.id === 12) {
    g.stage++;
    g.hint = 0;
    return true;
  }
  if (g.id === 4) {
    g.phase = "core";
    g.attempts = 0;
    return true;
  }
  complete(g);
  return true;
}
export function recoverCase(g: Game) {
  if (g.phase === "core" && g.id === 4) complete(g);
}
function complete(g: Game) {
  g.phase = "brief";
  g.attempts = 0;
  g.done.push(g.id);
  g.hint = 0;
  g.solved = false;
  g.anomaly = Math.max(14, g.anomaly - 9);
  const list = available(g);
  g.id = list.length === 1 ? list[0] : 0;
}
export function authorize(g: Game, index: number) {
  if (g.stage !== 2 || ![0, 1, 2].includes(index) || g.auth.includes(index))
    return;
  g.auth.push(index);
  if (g.auth.length === 3) g.stage = 3;
}
export function jump(id: number) {
  if (!order.includes(id)) throw Error("Missione inesistente");
  const g = fresh();
  g.started = true;
  g.enrolled = 7;
  g.phase = "brief";
  g.done = order.slice(0, order.indexOf(id));
  g.id = id;
  return g;
}
export function restore(raw: string): Game {
  const v = JSON.parse(raw),
    g = fresh();
  if(v && v.version===2){
    if(v.floorRevision===undefined){
      Object.assign(v,{floorIndex:v.id===3 && v.phase==="return"?finish:0,floorRevision:2,floorMask:0,floorEasy:false});
    }
    if(v.floorRevision!==2 || !Number.isInteger(v.floorMask)||v.floorMask<0||v.floorMask>=2**19)throw Error();
    for(const [k,value] of Object.entries({...floorSettings,floorIndex:0}))
      if(!(k in v)) v[k]=value;
    if(!Number.isInteger(v.floorIndex)||v.floorIndex<0||v.floorIndex>finish||
      !Number.isInteger(v.floorSeconds)||v.floorSeconds<1||v.floorSeconds>10||
      !Number.isInteger(v.floorVolume)||v.floorVolume<0||v.floorVolume>100) throw Error();
  }
  if (
    !v ||
    Object.keys(g).some((k) => typeof v[k] !== typeof g[k as keyof Game]) ||
    v.version !== 2
  )
    throw Error();
  if (
    !phases.includes(v.phase) ||
    !Number.isInteger(v.enrolled) ||
    v.enrolled < 0 ||
    v.enrolled > 7 ||
    !Number.isInteger(v.attempts) ||
    v.attempts < 0 ||
    v.attempts > 3 ||
    (v.phase === "core" && v.id !== 4) ||
    (["team", "tutorial", "archive"].includes(v.phase) && v.id !== 1)
  )
    throw Error();
  for (const k of ["done", "auth", "log"])
    if (!Array.isArray(v[k])) throw Error();
  for (const k of ["done", "auth"])
    if (new Set(v[k]).size !== v[k].length) throw Error();
  for (const k of [
    "fx",
    "voice",
    "anomaly",
    "stage",
    "countdown",
    "hint",
    "id",
  ])
    if (
      !Number.isInteger(v[k]) ||
      v[k] < 0 ||
      v[k] > (k === "countdown" ? 600 : 100)
    )
      throw Error();
  if (
    v.log.some((s: unknown) => typeof s !== "string") ||
    v.countdown < 1 ||
    v.stage > 4 ||
    v.hint > 3 ||
    v.auth.some((n: number) => ![0, 1, 2].includes(n))
  )
    throw Error();
  for (const i of v.done) {
    if (i === 12 || !available(g).includes(i)) throw Error();
    g.done.push(i);
  }
  const ids = available(g);
  if (
    !ids.includes(v.id) ||
    (v.stage && v.id !== 12) ||
    (v.stage < 2 && v.auth.length) ||
    v.stage >= 3 !== (v.auth.length === 3) ||
    (v.solved && !missions[v.id]?.solution) ||
    (!v.started && (v.id !== 1 || v.done.length))
  )
    throw Error();
  return Object.assign(
    g,
    Object.fromEntries(Object.keys(g).map((k) => [k, v[k]])),
  );
}
