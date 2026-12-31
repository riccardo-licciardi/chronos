import { cubeIcon } from "./cube.ts";
import { escape } from "./escape.ts";
import {questions} from "./questions.ts";
import { agents, files, guide, tasks } from "./aria.ts";
import type { Game } from "./game.ts";
import { label, config, missions } from "./config.ts";
type Button = (a: string, label: string, css?: string) => string;
export const orb =
  '<div class="orb" aria-hidden="true"><i></i><i></i><i></i></div>';
export function briefing(g: Game, key: Button) {
  if (!g.id || g.stage || g.solved || g.phase === "return") return "";
  const f = files[g.id],
    m = missions[g.id];
  let heading = m.title,
    body = guide(g),
    cta = key("phase", g.id === 12 ? "Prepara il salto" : "Ricevuto"),
    tag = g.id === 12 ? "Finale • 4/4 pezzi" : "Sfida " + label(g.id) + " di 4";
  let glyph = f.icon;
  switch (g.phase) {
    case "archive":
      tag = "Archivio H-3110  /  31 ottobre 2026";
      heading = "Il campo maledetto";
      glyph = "☾";
      cta = key("phase", "Apri i tre fascicoli");
      break;
    case "team":
      heading = "Identificatevi, agenti";
      tag = "Scansione della squadra";
      glyph = "◎";
      body =
        '<p>Sono A.R.I.A., la vostra guida. Toccate il vostro nome.</p><div class="team">' +
        agents
          .map((a, i) =>
            key(
              "agent:" + i,
              (g.enrolled & (1 << i) ? "✓ " : "") +
                escape(a) +
                "<small>" +
                config.roles[i] +
                "</small>",
              g.enrolled & (1 << i) ? "ok" : "",
            ),
          )
          .join("") +
        "</div><p>" +
        (g.enrolled === 7
          ? "Squadra al completo!"
          : tasks.filter((_, i) => g.enrolled & (1 << i)).join(" ") ||
            "Scegli il tuo fascicolo.") +
        "</p>";
      cta = g.enrolled === 7 ? key("phase", "Siamo pronti") : "";
      break;
    case "tutorial":
      tag = "Squadra CHRONOS";
      heading = "Come si gioca";
      glyph = "✦";
      cta = key("phase", "Cerca il primo segnale");
      break;
    case "plan":
      tag = g.id === 12 ? "Finale • 4/4 pezzi" : "Piano di missione  /  " + label(g.id);
      heading = f.place;
      body =
        "<label>" +
        f.gear +
        "</label><ol>" +
        f.steps.map((t) => "<li>" + t + "</li>").join("") +
        "</ol>";
      cta =
        (g.id === 4
          ? key("practice", "Prova Morse", "cool")
          : "") + key("phase", g.id === 12 ? "Costruiamo il cubo" : g.id === 3 ? "Attiva il pavimento temporale" : "Inizia missione");
      break;
    case "away":
      tag = g.id === 12 ? "Sincronizzazione" : "Squadra in missione";
      heading = f.place;
      body = g.id === 12 ? f.steps[1] + " " + f.steps[2] : f.steps[2] + "<p>Al rientro premete «Siamo tornati».</p>";
      cta =
        key("review", "Rileggi piano", "cool") + key("phase", g.id === 12 ? "Cubo completato" : "Siamo tornati");
      break;
    case "core":
      tag = "Segnale decifrato";
      heading = "Destinazione • " + missions[4].code;
      glyph = "▣";
      cta = key("phase", "Valigetta recuperata");
      break;
  }
  return `<article class="briefing ${g.phase} mission-${g.id}"><div class="beacon">${orb}<b>${g.id===12 ? cubeIcon : glyph}</b><span>A.R.I.A.</span><small>GUIDA DI BORDO</small></div>
 <section><small>${tag}</small><h1>${heading}</h1><div aria-live="polite">${body}</div>
 ${g.phase === "plan" && [1, 2, 3].includes(g.id) ? '<div class="diagram">' + ({ 1: "ϟ　→　ϟ　→　ϟ", 2: "Diario　•　Orologio　•　Torcia", 3: "🔴　🩵　🟢　🟣" } as Record<number, string>)[g.id] + "</div>" : ""}
 <aside>${cta}</aside><div class="aux">${key("ask", "Chiedi ad ARIA", "cool")}</div></section></article>`;
}
export function questionBox(g: Game, key: Button, scene: string, selected: number) {
  const options = questions(g, scene);
  const current = options[selected];
  return `<article class="questions">
    <h2>◉　Chiedi ad A.R.I.A.</h2>
    <div class="faq">${options.map(([label],i)=>key("question:"+i,escape(label),i===selected?"selected":"cool")).join("")}</div>
    <p id="reply" aria-live="polite">${current ? escape(current[1]) : "Scegli una domanda. Ti leggerò un indizio."}</p>
    <small class="voiceStatus" role="status"></small>
    <div>${key("resume","Torna alla missione")}${current?key("replay","Riascolta","cool")+key("quiet","Ferma voce","cool"):""}</div>
  </article>`;
}
export function finalFrame(seconds: number, total: number) {
  const elapsed = total + 24 - seconds;
  if (elapsed < 6)
    return [
      "check",
      "Verifica del cubo",
      "Energia • Memoria • Vita • Spazio",
    ];
  if (elapsed < 12)
    return ["charge", "Quattro sistemi online", "Protezione della squadra attiva"];
  if (elapsed < 19)
    return ["gate", "Apertura del portale", "Coordinate agganciate"];
  if (elapsed < 24)
    return ["gate", "Pronti al salto?", "Tutti insieme, contate ad alta voce!"];
  return ["counting", config.loop, "<strong>" + seconds + "</strong>"];
}
