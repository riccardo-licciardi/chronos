import {frames,hold,finish} from "./floor.ts";
import { pieceIcon } from "./cube.ts";
import { briefing } from "./guide.ts";
import { files, guide, agents } from "./aria.ts";
import { label as num, config, missions, stones, order, morse } from "./config.ts";
import { type Game, count, status, solution } from "./game.ts";
export const key = (a: string, label: string, cls = "") =>
  `<button class="${cls}" ${a.startsWith("add:D") || /^add:[0-9]$/.test(a) ? 'draggable="true"' : ""} data-a="${a}">${label}</button>`;
const coords = [
  [33.5, 45],
  [33.4, 63.6],
  [14.5, 63.3],
  [14.6, 45],
];
import { escape } from "./escape.ts";
export { escape };
export function panel(
  g: Game,
  view: string,
  entry: string,
  error: string,
  detail: number,
) {
  const m = missions[g.id],
    n = count(g),
    date = g.stage === 4 ? config.target : config.loop;
  const back = key("home", "↩ Centrale");
  const crt = (title: string, body: string, left: string, right: string) =>
    `<section class="crt"><h2>${title}</h2>${body}</section><nav>${left}${right}</nav>`;
  function display() {
    if (view === "stone")
      return crt(
        missions[detail].stone!,
        `<strong style="color:${missions[detail].color}">▣ ${status(g, detail)}</strong>${g.done.includes(detail) ? files[detail].system : missions[detail].title}`,
        back,
        key("archive", "Archivio"),
      );
    if (view === "archive")
      return crt(
        "Diario di bordo",
        `<div class="grid">${order.map((i) => (g.done.includes(i) || g.id === i ? key("doc:" + i, num(i) + " " + (missions[i].stone || "Nucleo"), "small") : "")).join("")}</div>`,
        back,
        key("story", "Incidente"),
      );
    if (view === "doc")
      return crt(
        missions[detail].title,
        missions[detail].brief,
        key("archive", "↩ Archivio"),
        key("listen:" + detail, "Trasmissione"),
      );
    if (view === "radio")
      return crt(
        "Frequenza 21.12",
        `<div class="wave"></div>${missions[detail].radio}`,
        back,
        key("listen:" + detail, "Rileggi"),
      );
    if (view === "lock")
      return crt(
        "Nucleo • bloccato",
        "Recuperate i quattro pezzi e localizzate la valigetta.",
        back,
        key("archive", "Archivio"),
      );
    if (g.stage === 4)
      return crt(
        "Sincronizzati",
        "Il tempo scorre di nuovo. Buon 2027!",
        key("archive", "Diario"),
        key("victory", "Esito"),
      );
    if (g.stage === 3)
      return crt(
        "Pronti al salto",
        "Tutte le autorizzazioni ricevute.",
        key("final", "Riprendi salto"),
        key("archive", "Archivio"),
      );
    if (g.stage === 2)
      return crt(
        "Tre autorizzazioni",
        `Ognuno prema il proprio comando.<div class="row">${config.roles.map((r, i) => key("auth:" + i, (g.auth.includes(i) ? "✓ " : "") + r + "<small>" + escape(agents[i]) + "</small>", g.auth.includes(i) ? "ok" : "")).join("")}</div>`,
        key("archive", "Archivio"),
        key("radio", "Radio"),
      );
    if (view === "entry") {
      const choices = m.choices && !g.solved ? m.choices : null;
      const expected = solution(g),
        text = entry.padEnd(expected.length, "_");
      const letters = g.id === 4;
      const keys =
        choices ?? (letters ? Object.keys(morse) : "1234567890".split(""));
      const value =
        g.stage === 1
          ? text.slice(0, 2) + "/" + text.slice(2, 4) + "/" + text.slice(4)
          : choices
            ? entry || "…"
            : text;
      return crt(
        error ||
          (g.stage === 1
            ? "Giorno / mese / anno"
            : choices
              ? "Seleziona un oggetto"
              : letters
                ? "Luogo del nucleo"
                : "Codice • " + num(g.id)),
        `<output data-bin="true">${value}</output><div class="keys ${letters ? "letters" : choices ? "choices" : ""}">${keys.map((k) => key("add:" + k, k)).join("")}${key("erase", "⌫")}</div>`,
        key("home", "↩ Istruzioni"),
        key("submit", "Conferma"),
      );
    }
    return crt(
      num(g.id) + " • " + (g.stage === 1 ? "Coordinate temporali" : m.title),
      guide(g),
      g.id === 4 ? key("morse", "Tabella Morse") : key("radio", "Radio"),
      key(
        "entry",
        g.stage
          ? "Imposta data"
          : g.id === 4
            ? "Inserisci luogo"
            : m.solution && !g.solved
              ? "Rispondi"
              : g.id === 12
                ? "Attiva cubo"
                : "Inserisci codice",
      ),
    );
  }
  if (!view) {
    const overlay = briefing(g, key);
    if (overlay) return overlay;
  }
  return `<div class="date">${date}<small>${g.stage === 4 ? "TEMPO RIPRISTINATO" : "BLOCCO TEMPORALE"}</small></div>
 <div class="meter"><div>0　25　50　75　100</div><b style="transform:rotate(${(g.anomaly - 50) * 1.24}deg)"></b><span>Anomalia ${g.anomaly}%</span></div>
 <div class="housing" aria-hidden="true"></div>
 <div class="rotor" style="--speed:${16 - n * 2}s;opacity:${n ? 1 : 0.8}"></div>
 ${stones.map((i, j) => `<button aria-label="Pezzo ${missions[i].stone}" data-a="stone:${i}" class="socket ${g.done.includes(i) ? "lit" : ""}" style="left:${coords[j][0]}%;top:${coords[j][1]}%;--gem:${missions[i].color}">${pieceIcon}</button>`).join("")}
 <div class="systems">${stones
   .filter((i) => g.done.includes(i))
   .map((i) => '<i style="background:' + missions[i].color + '"></i>')
   .join("")}</div>
 <div class="counter">PEZZI CUBO　${n}/${stones.length}</div>
 ${display()}
 <div class="ariaStrip">${key("ask", "◉ Chiedi ad ARIA", "cool")}</div>
 <footer>${["radio", "archive", "help", "core"].map((a, i) => key(a, "<span>" + ["Radio", "Archivio", "Aiuto", "Nucleo"][i] + "</span>", i === 3 && g.id === 12 ? "open" : "")).join("")}</footer>`;
}
export function director(g:Game,test:boolean,section:number) {
  const tabs=["Partita","Sfide","Voce e testi ARIA","Finale ed effetti","Salvataggi","Squadra","Pavimento temporale"];
  const slider=(k:"voice"|"fx"|"countdown"|"floorSeconds"|"floorVolume",label:string)=>
    `<label>${label} <output>${g[k]}</output><input data-setting="${k}" type="range" min="${k==="countdown"||k==="floorSeconds"?1:0}" max="${k==="countdown"?600:k==="floorSeconds"?10:100}" value="${g[k]}"></label>`;
  const group=(title:string,controls:string,info="")=>`<section><h3>${title}</h3>${info?`<p>${info}</p>`:""}<div>${controls}</div></section>`;
  const minor=(a:string,l:string)=>key(a,l,"cool");
  const pages=[
    group("Comandi dal vivo",key("pause","Pausa")+minor("screen","Schermo intero")+minor("timer","Timer · "+g.countdown+" s"))+
    group("Racconto",minor("intro","Inizio")+minor("radio","Messaggio radio")+minor("video","Filmato")+minor("image","Foto"))+
    group("Modalità",key("mode",test?"Riprendi partita":"Entra in prova"),"Prova e partita hanno progressi separati."),
    group("Fase corrente",minor("skip","Salta fase")+minor("unlock","Risolvi fase"),"Questi comandi possono convalidare una risposta.")+
    group("Vai a una sfida",order.map(id=>minor("jump:"+id,id===12?"Sincronizzazione":num(id)+" · "+["Giardino","Scienziato","Pavimento","Morse"][id-1])).join(""),"Sostituisce i progressi con quelli necessari per la sfida scelta."),
    group("Lettura degli indizi",slider("voice","Volume ARIA")+'<select id="speaker" aria-label="Voce italiana"></select>'+key("sample","Prova voce")+'<small class="voiceStatus" role="status"></small>',"ARIA legge gli indizi e guida la prova del pavimento. Un cambio di voce avvia un breve ascolto.")+
    group("Domande e risposte",key("editor","Modifica ARIA")+(g.started?minor("help","Domande attuali"):""),"Tre indizi per sfida. I testi valgono anche in modalità prova."),
    group("Anteprime",key("gallery","Anteprime animazioni"),"Guarda le quattro scene senza modificare la partita.")+
    group("Riproduzione",slider("countdown","Countdown in secondi")+slider("fx","Applausi")+minor("fast",g.fast?"Ritmo rapido":"Ritmo normale")+minor("reduce",g.reduced?"Effetti ridotti":"Effetti pieni"))+
    group("Salto temporale",minor("final","Avvia finale"),"Usa questo comando nella partita avviata per completare il gioco."),
    group("Copia della partita",key("export","Esporta JSON")+minor("import","Importa JSON")+'<input type="file" accept=".json" hidden>'+minor("undo","Stato precedente"),"Importazione e ripristino sostituiscono i progressi nella modalità attiva.")+
    group("Ultime azioni",`<pre>${escape(g.log.slice(-3).join("\n")||"Nessuna azione registrata")}</pre>`)+
    group("Nuova partita",key("reset","Azzera","dangerReset"),"Richiede due conferme. I testi di ARIA restano salvati."),
    group("Nomi degli agenti",config.roles.map((role,i)=>`<label>${role}<input data-agent-name maxlength="20" autocomplete="off" value="${escape(agents[i])}"></label>`).join("")+key("names","Salva nomi")+'<p id="namesStatus" role="status"></p>',"I nomi restano in questo browser. Lascia vuoti i campi per ripristinare i nomi predefiniti."),
    group("Squadra",minor("section:5","Nomi e ruoli"),agents.map((n,i)=>escape(n)+" · "+config.roles[i]).join(" / "))+
    group("Esperienza",minor("floorEffects",g.floorEffects?"Effetti pieni":"Effetti leggeri")+minor("floorMap",g.floorMap?"Griglia visibile":"Griglia nascosta")+slider("floorSeconds","Secondi di squadra"))+
    group("Audio",slider("voice","Volume ARIA")+slider("floorVolume","Volume segnali")+minor("floorVoice",g.floorVoice?"Voce automatica • sì":"Voce automatica • no")+key("floorTest","Test istruzione completa"))+
    group("Anteprima",key("floorDemo","Prova in anteprima")+[1,2,3,4].map(n=>minor("floorDemo:"+n,"Liv. "+(n+1))).join(""),"⌘ → conferma, ⌘ ← torna indietro. Esc chiude la simulazione.")+
    (g.id===3 && g.phase==="away" ? group("Prova in corso",
      key("floorNext",g.floorIndex===hold?"Avvia sincronizzazione":g.floorIndex===finish?"Ritira il codice":"Conferma movimento")+
      minor("floorBack","Movimento precedente")+minor("floorRepeat","Ripeti istruzione")+
      (frames[g.floorIndex].move?minor("floorEasy","Semplifica movimento")+minor("floorOmit","Salta movimento"):"")+
      minor("floorRestart","Ricomincia prova")+minor("floorRetry","Ripeti livello")+minor("floorSkip","Salta livello")+
      [0,1,2,3,4].map(n=>minor("floorSelect:"+n,"Vai a "+(n+1))).join(""),"Prima di saltare a un livello, controllate insieme gli appoggi sulla mappa."):"")
  ];
  return `<article class="desk control">
    <header><h2>REGIA • ${test?"PROVA":"PARTITA"} • ${num(g.id)}</h2><span>${count(g)}/4 pezzi</span>${key("close","Torna al gioco")}</header>
    <div class="workspace"><aside>${tabs.map((t,i)=>key("section:"+i,t,i===section?"active":"cool")).join("")}</aside>
    <div class="pages">${pages.map((html,i)=>`<div ${i===section?"":"hidden"}>${html}</div>`).join("")}</div></div>
    </article>`;
}
