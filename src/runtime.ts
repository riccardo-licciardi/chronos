import { pieceIcon } from "./cube.ts";
import {floorPanel,floorTeam,frames,starts,finish,hold,instruction} from "./floor.ts";
import {floorSound} from "./audio.ts";
import {later,speak,quiet,populateVoices,selectVoice} from "./speech.ts";
import { editor, editAction, gallery, previews } from "./organizer.ts";
import {questionBox,finalFrame} from "./guide.ts";
import { questions } from "./questions.ts";
import { files, agents, teamName, saveNames } from "./aria.ts";
import { audience, prepareAudio } from "./audio.ts";
import { celebrate } from "./celebration.ts";
import {
  fresh,
  submit,
  restore,
  solution,
  jump,
  count,
  authorize,
  type Game,
} from "./game.ts";
import { recoverCase } from "./game.ts";
import { config, missions, signals, morse } from "./config.ts";
import { key, panel, director, escape } from "./view.ts";

export function run(g: Game, paint: (html: string) => void) {
  let section = 0;
  window.speechSynthesis?.addEventListener?.("voiceschanged",populateVoices);
  let preview = "";
  let selected = -1,
    asking = false;
  let test = false,
    warning = "",
    view = "",
    entry = "",
    error = "",
    detail = 1,
    scene = "",
    title = "",
    body = "",
    buttons = "",
    paused = false,
    time = 0,
    frame = 0,
    elapsed = 0;
  const slot = () => (test ? "chronos.test.v2" : "chronos.live.v2");
  function load() {
    try {
      const raw = localStorage.getItem(slot());
      Object.assign(g, raw ? restore(raw) : fresh());
    } catch {
      warning = "Memoria non disponibile o dati non validi";
      Object.assign(g, fresh());
    }
  }
  function save(note = "") {
    if (note)
      g.log = [
        ...g.log.slice(-79),
        new Date().toLocaleTimeString() + "  " + note,
      ];
    try {
      const raw = localStorage.getItem(slot());
      if (raw && raw !== JSON.stringify(g))
        localStorage.setItem(slot() + ".prev", raw);
      localStorage.setItem(slot(), JSON.stringify(g));
    } catch {
      warning = "Salvataggio non disponibile • esportare dalla regia";
    }
  }
  let demoStep=0, remaining=0, clock=0;
  const onFloor=()=>scene==="floorDemo" || (!scene && g.id===3 && g.phase==="away");
  const index=()=>scene==="floorDemo"?demoStep:g.floorIndex;
  function stopClock(){
    clearTimeout(clock);
    remaining=0;
  }
  function countFloor(){
    clearTimeout(clock);
    if(!remaining || paused || !onFloor())return;
    floorSound(g.floorVolume,"tick");
    clock=window.setTimeout(()=>{
      if(--remaining===0) return moveTo(finish);
      render();
      countFloor();
    },1000);
  }
  function announce(force=false){
    const step=index();
    quiet();
    floorSound(g.floorVolume,force?"repeat":step===finish?"finish":step===0?"start":frames[step].move?"move":"level");
    if(force||g.floorVoice)later(instruction(step,scene!=="floorDemo"&&g.floorEasy),g.voice);
    if(force){
      const panel=document.querySelector<HTMLElement>(".floor");
      if(panel){panel.getAnimations?.({subtree:true}).forEach(anim=>{anim.currentTime=0;});panel.classList.remove("replayCue");void panel.offsetWidth;panel.classList.add("replayCue");}
    }
  }
  function moveTo(step:number){
    stopClock();
    if(scene==="floorDemo")demoStep=step;
    else {
      if(step>g.floorIndex && g.floorEasy)g.floorMask|=1<<frames[g.floorIndex].count;
      if(step<=g.floorIndex)g.floorMask&=(1<<(frames[step].count+(frames[step].move?0:1)))-1;
      g.floorEasy=false;
      g.floorIndex=step;
      save();
    }
    render();
    announce();
  }
  function render() {
    const demo = scene === "preview";
    const party = (scene === "victory" || (demo && preview === "victory")) && !asking;
    const back = key("gallery","Torna alle anteprime","cool");
    audience(party, paused, g.fx);
    let overlay = "";
    if (asking) overlay = questionBox(scene==="floorDemo"?jump(3):g,key,scene,selected);
    else if(onFloor()) overlay=floorPanel(g,index(),remaining,scene==="floorDemo",key,scene?0:g.floorMask,!scene&&g.floorEasy);
    else if (scene === "desk") overlay = director(g, test, section);
    else if (scene === "editor") overlay = editor(g.id);
    else if (scene === "gallery") overlay = gallery();
    else if (demo && !party) {
      const [,heading,description] = finalFrame(time,g.countdown);
      const content = preview === "travel" ? '<div class="jump '+finalFrame(time,g.countdown)[0]+'">'+description+'</div>'
        : preview === "practice" ? '<div class="lamp"></div><p>• —</p>'
        : preview === "acquire" ? '<b style="color:#ff523e">' + pieceIcon + '</b> Energia'
        : "Recupero del segnale…";
      overlay = `<article class="scene ${preview}"><small>ANTEPRIMA</small><h1>${preview==="travel"?heading:previews[preview]}</h1><div>${content}</div></article><aside class="previewExit">${back}</aside>`;
    }
    else if (party) overlay = `<article class="victory">
      <canvas width="1600" height="900" aria-hidden="true"></canvas>
      <section><small>CHRONOS　✦　MISSIONE COMPIUTA</small>
      <h1>Complimenti!</h1><h2>${escape(teamName())}</h2>
      <p>Avete salvato il futuro!</p><b>Buon 2027!</b>
      <time>${config.target}</time></section>
      <aside>${demo?back:buttons}</aside></article>`;
    else if (scene)
      overlay = `<article class="scene ${scene}"><small>CHRONOS　 /　 ${test ? "SIMULAZIONE" : "SISTEMA TEMPORALE"}</small><h1>${title}</h1><div>${body}</div><aside>${buttons}</aside></article>`;
    if (!asking && ["film","practice","morse"].includes(scene)) overlay=overlay.replace("</aside>",key("ask","Chiedi ad ARIA","cool")+"</aside>");
    paint(
      `<div class="machine energy-${count(g)} ${g.reduced ? "reduced" : ""} ${paused ? "paused" : ""}"><div ${asking || scene || paused || onFloor() ? "inert" : ""}>${panel(g, view, entry, error, detail)}</div>${overlay}${paused ? '<article class="scene"><h1>Tempo sospeso</h1>' + key("pause", "Riprendi") + "</article>" : ""}${test || warning ? "<mark>" + (test ? "PROVA　" : "") + warning + "</mark>" : ""}</div>`,
    );
    if(scene==="desk") queueMicrotask(populateVoices);
    celebrate(party && !paused, g.reduced);
  }
  function close() {
    stopClock();
    quiet();
    asking = false;

    paused = false;
    scene = "";

    time = 0;
    elapsed = 0;
  }
  function show(
    s: string,
    t: string,
    b: string,
    actions = key("close", "Continua"),
    seconds = 0,
  ) {
    close();
    scene = s;
    title = t;
    body = b;
    buttons = actions;
    time = seconds;
    render();
  }
  function home() {
    close();
    view = "";
    entry = "";
    error = "";
    render();
  }
  function advance() {
    if (!g.id || g.stage || g.solved) return;
    switch (g.phase) {
      case "archive":
        g.phase = "team";
        break;
      case "team":
        if (g.enrolled !== 7) return;
        g.phase = "tutorial";
        break;
      case "core":
        recoverCase(g);
        save("Pezzo Spazio recuperato");
        home();
        return;
      case "tutorial":
        g.phase = "brief";
        break;
      case "brief":
        g.phase = "plan";
        break;
      case "plan":
        g.phase = "away";
        break;
      case "away":
        if(g.id===3 && g.floorIndex!==finish)return;
        g.phase = "return";
        break;
      default:
        return;
    }
    save("Fase " + g.phase);
    home();
    if(onFloor())announce();
    else if(g.id===3 && g.phase==="plan" && g.floorVoice)
      speak(floorTeam()+"… venticinque celle di energia trattengono il pezzo Vita! Quando sentite il vostro nome, muovete solo la mano o il piede indicato. Gli altri restano in posizione, se comodi. Se perdete l’equilibrio, fermatevi. Siete pronti?",g.voice);
  }
  function showQuestions() {
    selected = -1;
    asking = true;
    render();
  }
  function standby() {
    show(
      "standby",
      "CHRONOS",
      "P R I G I O N I E R I　 D E L　 T E M P O",
      key("intro", "Accendi il sistema") + key("screen", "⛶"),
    );
  }
  function slide(i: number) {
    frame = i;
    const msg = config.intro[i];
    if (!msg) {
      home();
      return;
    }
    show(
      "film",
      [
        "Esperimento 01",
        "Frattura temporale",
        "21 / 12 / 2026",
        "Protocollo di emergenza",
      ][i],
      msg,
      key("next", i === 3 ? "Attiva centrale" : "Avanti") +
        key("replay", "Rivedi", "cool"),
      g.fast ? 2 : 0,
    );
  }
  function film() {
    if (config.video)
      show(
        "video",
        "",
        `<video muted autoplay playsinline src="${escape(config.video)}"></video>`,
        key("close", "Salta"),
      );
    else slide(0);
  }
  function radio(i: number) {
    detail = i;
    close();
    view = "radio";
    render();
  }
  function travel() {
    const [mode, label, description] = finalFrame(time, g.countdown);
    title = label;
    body = '<div class="jump ' + mode + '">' + description + "</div>";
    if (mode === "dark") title = "";
    render();
  }
  function finale() {
    prepareAudio();
    if (!g.fast) {
      show("travel", config.loop, "", "", g.countdown + 24);
      travel();
      return;
    }
    show(
      "travel",
      config.loop,
      "<strong>" + g.countdown + "</strong>Sincronizzazione in corso",
      "",
      g.countdown,
    );
  }
  function win() {
    g.stage = 4;
    g.anomaly = 0;
    save("Tempo ripristinato");
    show(
      "victory",
      config.target,
      "<br>Missione compiuta, agenti!",
      key("home", "Centrale"),
    );

  }
  function verify(force = false) {
    const id = g.id,
      m = missions[id];
    if (!id || g.stage >= 2) return;
    if (!submit(g, force ? solution(g) : entry)) {
      g.attempts = Math.min(g.attempts + 1, 3);
      save("Tentativo");
      error = "Segnale errato • riprovate";
      entry = "";
      if (g.attempts === 3) error="Riprova o chiedi ad ARIA";
      render();
      return;
    }
    view = "";
    entry = error = "";
    g.attempts = 0;
    save((force ? "Regia • " : "") + "Verifica " + id);
    if (g.solved || g.stage) {
      close();
      render();
      return;
    }
    if (id === 4) {
      home();
      return;
    }
    const text = files[id].system;
    show(
      "acquire",
      m.stone ? "Pezzo • " + m.stone : "Accesso autorizzato",
      `<b style="color:${m.color || "#86fbff"}">${pieceIcon}</b>${text}<p>${count(g)}/4 pezzi • ${signals[count(g)] || "Segnale stabile"}</p>`,
      key("home", "Continua"),
      g.fast ? 2 : 8,
    );
  }
  function change(state: Game) {
    const { fx, voice, floorVoice, floorEffects, floorMap, floorSeconds, floorVolume, countdown, fast, reduced } = g;
    Object.assign(g, state, { fx, voice, floorVoice, floorEffects, floorMap, floorSeconds, floorVolume, countdown, fast, reduced });
    save("Regia • ripristino " + g.id);
    home();
  }
  function action(raw: string) {
    const [a, v] = raw.split(":"),
      i = Number(v);
    if(scene==="desk" && (a==="floorDemo"||a==="floorTest")){
      demoStep=starts[i]??0;
      show("floorDemo","","");
      return announce(a==="floorTest");
    }
    if(scene==="desk" && (a==="floorVoice"||a==="floorMap"||a==="floorEffects")){
      g[a]=!g[a];save();return render();
    }
    if(scene==="desk" && g.id===3 && g.phase==="away" && a.startsWith("floor")){
      const current=frames[g.floorIndex],level=current.level;
      if(a==="floorEasy" && current.move){
        g.floorEasy=true;save();close();render();return announce();
      }
      if(a==="floorOmit" && current.move){
        g.floorEasy=true;close();return moveTo(g.floorIndex+1);
      }
      if(a==="floorSelect" && starts[i]!==undefined){close();return moveTo(starts[i]);}
      if(["floorRestart","floorRetry","floorSkip"].includes(a)){
        close();
        return moveTo(a==="floorRestart"?0:a==="floorRetry"?starts[level]:starts[level+1]??finish);
      }
      if(["floorNext","floorBack","floorRepeat"].includes(a)){
        close();render();return action(a);
      }
    }
    if(onFloor() && !asking && !paused){
      if(a==="floorBack"){
        if(remaining){stopClock();return render();}
        return moveTo(Math.max(0,index()-1));
      }
      if(a==="floorNext" && !remaining){
        if(index()===finish)return scene==="floorDemo"?show("desk","",""):advance();
        if(index()===hold){
          quiet();remaining=g.floorSeconds;render();return countFloor();
        }
        return moveTo(index()+1);
      }
      if(a==="desk" || (scene==="floorDemo" && a==="close")){section=6;return show("desk","","");}
      if(a==="replay"||a==="floorRepeat"){if(!remaining)announce(true);return;}
      if((a==="ask"||a==="help")&&!remaining){quiet();return showQuestions();}
      if(a!=="pause" && (a!=="unlock" || scene==="floorDemo"))return;
    }
    if(scene==="editor"){
      if(a==="desk" || a==="close"){
        if(document.querySelector(".editor[data-dirty]") && !confirm("Uscire senza salvare le modifiche?")) return;
        show("desk","","");
      } else editAction(a);
      return;
    }
    if(scene==="desk" && a==="names"){
      const fields=Array.from(document.querySelectorAll<HTMLInputElement>("[data-agent-name]"));
      const notice=document.querySelector<HTMLElement>("#namesStatus")!;
      try {
        saveNames(fields.map(el=>el.value));
        fields.forEach((el,index)=>el.value=agents[index]);
        notice.textContent="Squadra salvata su questo browser.";
      } catch {notice.textContent="Salvataggio non disponibile in questo browser.";}
      return;
    }
    if(scene==="desk" && a==="section"){quiet();section=i;render();return;}
    if(scene==="desk" && a==="sample")return speak("Qui ARIA. "+teamName()+"… pronti per la prossima missione?",g.voice);
    if(scene==="desk" && a==="editor") return show("editor","","");
    if(scene==="gallery" && a==="preview" && Object.hasOwn(previews,v)){
      preview=v;
      if(v==="victory" || v==="travel") prepareAudio();
      return show("preview","","","",v==="travel" ? g.countdown+24 : 0);
    }
    if(scene==="preview" && (a==="close" || a==="gallery")) return show("gallery","","");
    if(scene==="preview" && !["desk","pause"].includes(a)) return;
    if(scene==="gallery" && a==="close") return show("desk","","");
    if(scene==="gallery" && a!=="desk") return;
    if(scene==="desk" && a==="gallery") return show("gallery","","");
    if (paused && a !== "pause" && a !== "desk") return;
    if (asking) {
      if(a==="resume"||a==="close"||a==="help"){
        quiet();asking=false;render();return;
      }
      if(a==="quiet")return quiet();
      if(a==="question"||a==="replay"){
        const index=a==="replay"?selected:i;
        const pair=questions(scene==="floorDemo"?jump(3):g,scene)[index];
        if(!pair)return;
        selected=index;
        render();
        speak(pair[1],g.voice);
        return;
      }
      if(!["quiet","replay","pause","desk"].includes(a)) return;
    }
    if (
      scene === "desk" &&
      ["timer", "video", "image", "intro"].includes(
        a,
      )
    )
      save("Regia • " + a);
    if (a === "phase") {
      advance();
      return;
    }
    if (a === "agent") {
      if (g.phase !== "team" || ![0, 1, 2].includes(i)) return;
      g.enrolled |= 1 << i;
      save(config.roles[i]);
      render();
      return;
    }
    if (a === "review") {
      g.phase = "plan";
      save();
      home();
      return;
    }
    if (a === "ask" || a === "help") {
      if (!g.started && scene !== "film") return;
      if (scene === "desk") close();
      showQuestions();
      return;
    }
    if (a === "replay") {
      if(scene==="film")slide(frame);
      else if(view==="radio")radio(detail);
      return;
    }
    if (a === "practice") {
      show(
        "practice",
        "Un punto e una linea",
        '<div class="lamp"></div><p>• —　 Quale lettera?　 A • —　 N — •</p>',
        key("practice", "Ripeti lampi") +
          key("letter:A", "A") +
          key("letter:N", "N") +
          key("close", "Torna al piano"),
      );

      return;
    }
    if (a === "letter") {
      const msg =
        v === "A"
          ? "Esatto! Un lampo breve e uno lungo formano la A."
          : "Quasi! La N parte dal lampo lungo. Prova di nuovo.";
      show(
        "practice",
        v === "A" ? "Segnale decifrato" : "Riproviamo",
        msg,
        key("practice", "Ripeti lampi") + key("close", "Torna al piano"),
      );
      return;
    }
    if (a === "fast" || a === "reduce") {
      if (a === "fast") g.fast = !g.fast;
      else g.reduced = !g.reduced;
      save();
      render();
      return;
    }
    if (a === "skip") {
      if (!g.started) {
        action("intro");
        return;
      }
      if (g.stage === 3) {
        win();
        return;
      }
      if (g.phase === "team") g.enrolled = 7;
      if (g.phase === "return" || g.solved || g.stage || !g.id) {
        action("unlock");
        return;
      }
      advance();
      return;
    }
    if (a === "screen") {
      if (!document.fullscreenEnabled) {
        warning = "Schermo intero non disponibile • usa il menu del browser";
        render();
        return;
      }
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      )?.catch(() => {});
      return;
    }
    if (a === "pause") {
      quiet();
      if (scene === "desk") {
        close();
        if (!g.started) standby();
      }
      if (scene === "video") {
        const video = document.querySelector("video");
        if (paused) video?.play().catch(() => {});
        else video?.pause();
        document.querySelector(".machine")?.classList.toggle("paused");
        paused = !paused;
        return;
      }
      paused = !paused;
      if(onFloor())countFloor();
      render();
      return;
    }
    if (a === "desk") {
      if (scene === "desk") action("close");
      else show("desk", "", "");
      return;
    }
    if (a === "close") {
      close();
      if (!g.started) standby();
      else {
        render();
      }
      return;
    }
    if (a === "mode") {
      test = !test;
      load();
      view = entry = error = "";
      show("desk", "", "");
      return;
    }
    if (a === "reset" || a === "confirm")
      return show(
        "danger",
        "Azzerare " + (test ? "la prova" : "la partita") + "?",
        a === "reset"
          ? "Tutti i progressi verranno cancellati."
          : "Ultima conferma.",
        key("desk", "Annulla") +
          key(a === "reset" ? "confirm" : "clear", "Conferma"),
      );
    if (a === "clear") {
      const { fx, voice, floorVoice, floorEffects, floorMap, floorSeconds, floorVolume, countdown, reduced, fast } = g;
      Object.assign(g, fresh(), { fx, voice, floorVoice, floorEffects, floorMap, floorSeconds, floorVolume, countdown, reduced, fast });
      save();
      view = entry = error = "";
      standby();
      return;
    }
    if (a === "jump") {
      change(jump(i));
      return;
    }
    if (a === "undo") {
      try {
        Object.assign(g, restore(localStorage.getItem(slot() + ".prev") || ""));
        save();
        view = entry = error = "";
        action("close");
      } catch {
        show("danger", "Nessun recupero", "Stato precedente assente.");
      }
      return;
    }
    if (a === "export") {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(g)], { type: "application/json" }),
      );
      link.download = slot() + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      return;
    }
    if (a === "import") {
      document
        .querySelector<HTMLInputElement>('input[accept=".json"]')
        ?.click();
      return;
    }
    if (a === "intro") {
      g.started = true;
      save("Avvio");
      show(
        "boot",
        "CHRONOS",
        "Diagnostica • 21.12.2026<br>Alimentazione ausiliaria inserita",
        key("video", "Apri trasmissione"),
        3,
      );
      return;
    }
    if (a === "video" || a === "story") {
      if (!g.started) {
        g.started = true;
        save("Avvio filmato");
      }
      film();
      return;
    }
    if (a === "next") {
      slide(frame + 1);
      return;
    }
    if (a === "timer")
      return show(
        "timer",
        "Conto alla rovescia",
        "<strong>" + g.countdown + "</strong>",
        key("close", "Interrompi"),
        g.countdown,
      );
    if (a === "image")
      return show(
        "photo",
        "Archivio • 21.12",
        `<img alt="Centrale" src="${escape(config.image || getComputedStyle(document.querySelector(".machine")!).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1] || "panel.png")}">`,
      );
    if (!g.started) {
      standby();
      return;
    }
    if (a === "final") {
      if (g.stage === 3) {
        finale();
        return;
      }
      if (g.stage === 4) {
        prepareAudio();
        win();
        return;
      }
      if (scene === "desk" || test)
        return show(
          "danger",
          "Salto di emergenza",
          "Completare tutte le missioni e avviare il finale?",
          key("home", "Annulla") + key("forcefinal", "Avvia"),
        );
      return;
    }
    if (a === "forcefinal") {
      change(jump(12));
      g.auth = [0, 1, 2];
      g.stage = 3;
      save("Finale regia");
      finale();
      return;
    }
    if (a === "victory") {
      prepareAudio();
      win();
      return;
    }
    if (a === "unlock") {
      close();
      if (g.stage === 2) {
        g.auth = [0, 1, 2];
        g.stage = 3;
        save("Autorizzazioni regia");
        home();
      } else if (!g.id || g.stage >= 3) home();
      else {
        if (g.phase === "core") {
          advance();
          return;
        }
        g.phase = "return";
        verify(true);
      }
      return;
    }
    if (a === "home") {
      if (!g.started) standby();
      else {
        home();
        if(onFloor())announce();
      }
      return;
    }
    if (a === "radio" || a === "listen") {
      entry = error = "";
      radio(i || g.id || 2);
      return;
    }
    if (a === "morse")
      return show(
        "morse",
        "Codice Morse",
        '<div class="alphabet">' +
          Object.entries(morse)
            .map(
              ([k, s]) =>
                "<span>" +
                k +
                " " +
                s.replaceAll(".", "·").replaceAll("-", "–") +
                "</span>",
            )
            .join("") +
          "</div>",
        key("home", "Indietro") + key("entry", "Inserisci luogo"),
      );
    if (a === "auth") {
      authorize(g, i);
      save("Autorizzazione " + i);
      if (g.stage === 3) finale();
      else {
        render();
      }
      return;
    }
    if (a === "submit") {
      verify();
      return;
    }
    if (a === "add" || a === "erase") {
      const m = missions[g.id],
        choice = m.choices && !g.solved;
      if (a === "erase")
        entry = choice
          ? entry.split(" ").slice(0, -1).join(" ")
          : entry.slice(0, -1);
      else if (choice) {
        if (
          entry.split(" ").length < (m.solution || "").split(" ").length ||
          !entry
        )
          entry = (entry + " " + v).trim();
      } else if (entry.length < solution(g).length) entry += v.toUpperCase();
      error = "";
      render();
      return;
    }
    close();
    entry = error = "";
    detail = i || g.id || 2;
    view = a === "core" ? (g.id === 12 ? "" : "lock") : a;
    render();
  }

  document.addEventListener("dragstart", (e) => {
    const button = (e.target as Element).closest<HTMLElement>(
      "[draggable=true]",
    );
    if (button && e.dataTransfer)
      e.dataTransfer.setData("text/plain", button.dataset.a || "");
  });
  document.addEventListener("dragover", (e) => {
    if ((e.target as Element).closest("[data-bin]")) e.preventDefault();
  });
  document.addEventListener("drop", (e) => {
    const bin = (e.target as Element).closest<HTMLElement>("[data-bin]");
    if (!bin || asking || scene || paused || onFloor() || view !== "entry") return;
    e.preventDefault();
    const value = e.dataTransfer?.getData("text/plain");
    if (!value || !document.querySelectorAll("[draggable=true]").length) return;
    if (
      !Array.from(
        document.querySelectorAll<HTMLElement>("[draggable=true]"),
      ).some((el) => el.dataset.a === value)
    )
      return;
    action(value);
  });
  document.addEventListener("dblclick", (e) => {
    if (e.metaKey) action("desk");
  });
  document.addEventListener("click", (e) => {
    if (e.metaKey) return;
    const a = (e.target as Element).closest("button")?.dataset.a;
    if (a) action(a);
  });
  document.addEventListener("keydown", (e) => {
    if(onFloor() && !asking && e.metaKey && ["ArrowRight","ArrowLeft"].includes(e.code)){
      e.preventDefault();
      if(!e.repeat&&!paused)action(e.code==="ArrowRight"?"floorNext":"floorBack");
      return;
    }
    if(scene==="floorDemo" && e.key==="Escape"){action("close");return;}
    if (e.key==="Escape" && ["preview","editor","gallery"].includes(scene)) {action("close");return;}
    if (e.metaKey) {
      const a =
        e.altKey && e.code === "KeyR"
          ? "desk"
          : e.code === "Escape" || (e.altKey && e.code === "KeyX")
            ? "close"
            : e.altKey && e.code === "KeyP"
              ? "pause"
              : e.altKey && e.code === "KeyH"
                ? "help"
                : e.altKey && e.code === "KeyB"
                  ? "repeat"
                  : e.altKey && /^Digit/.test(e.code)
                    ? config.shortcuts[+e.code.slice(-1)]
                    : "";
      if (a) {
        e.preventDefault();
        if (!e.repeat) {
          if (a === "repeat") {
            if(asking){action("replay");return}
            if (scene === "film") slide(frame);
            else if (scene === "video") film();
            else if (view === "radio") radio(detail);
            else action("replay");
          } else action(a);
        }
      }
      return;
    }
    if (
      paused ||
      asking ||
      scene ||
      view !== "entry" ||
      e.ctrlKey ||
      e.altKey ||
      e.repeat
    )
      return;
    const a =
      e.key === "Enter"
        ? "submit"
        : e.key === "Backspace"
          ? "erase"
          : /^[0-9a-z]$/i.test(e.key) && !(!g.solved && missions[g.id].choices)
            ? "add:" + e.key
            : "";
    if (a) {
      e.preventDefault();
      action(a);
    }
  });
  document.addEventListener("change", async (e) => {
    const el = e.target as HTMLInputElement;
    if (el.id === "speaker") {selectVoice(el.value);return action("sample");}
    if (el.id === "group") return editAction("switch");
    if (el.type === "file" && el.files?.[0]) {
      try {
        const state = restore(await el.files[0].text());
        Object.assign(g, state);
        save("Importazione");
        view = entry = error = "";
        action("close");
      } catch {
        show("danger", "File non valido", "La partita è invariata.");
      }
    } else if (el.dataset.setting) {
      save("Parametri");
      render();
    }
  });
  document.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement,
      k = el.dataset.setting as
        | "fx"
        | "floorSeconds"
        | "floorVolume"
        | "voice"
        | "countdown"
        | "anomaly";
    if (scene==="editor" && el.id!=="group") return editAction("dirty");
    if (k) {
      g[k] = Number(el.value);
      el.previousElementSibling!.textContent = el.value;
    }
  });
  document.addEventListener(
    "play",
    (e) => {
      if (e.target instanceof HTMLVideoElement) {
        e.target.muted = true;
      }
    },
    true,
  );
  document.addEventListener(
    "ended",
    (e) => {
      if (e.target instanceof HTMLVideoElement) action("close");
    },
    true,
  );
  document.addEventListener(
    "error",
    (e) => {
      if (e.target instanceof HTMLVideoElement) slide(0);
      if (e.target instanceof HTMLImageElement && scene === "photo")
        show("photo", "Archivio", "Immagine non disponibile");
    },
    true,
  );
  setInterval(() => {
    if (paused || asking || onFloor()) return;
    if (scene==="preview") {
      if(preview==="travel"){
        if(--time===0) preview="victory";
        render();
      }
      return;
    }
    if (!time) {
      if (
        !scene &&
        !view &&
        g.started &&
        g.stage === 0 &&
        ++elapsed >= config.ambientSeconds
      ) {
        elapsed = 0;
        document
          .querySelector(".crt")
          ?.animate?.([{ opacity: 1 }, { opacity: 0.75 }, { opacity: 1 }], 650);
      }
      return;
    }
    time--;
    if (!time) {
      if (scene === "boot") film();
      else if (scene === "film") slide(frame + 1);
      else if (scene === "travel") win();
      else if (scene === "timer")
        show(
          "alarm",
          "Tempo esaurito",
          "Segnale di emergenza ricevuto.",
          key("close", "Riprendi"),
          4,
        );
      else {
        action("close");
      }
    } else if (scene === "timer" || scene === "travel") {
      if (scene === "travel" && !g.fast) {
        travel();
        return;
      }
      const left = time;
      if (left > 0) {
        body = "<strong>" + left + "</strong>";
      } else {
        title = left === 0 ? config.loop : "31/12/2026";
        body = "Attraversamento del varco…";
      }
      render();
    }
  }, 1000);
  load();
  if (!g.started) standby();
  else
    show(
      "standby",
      "CHRONOS",
      "Memoria recuperata • " +
        (g.stage === 4 ? "Missione compiuta" : "Protocollo attivo"),
      key("home", "Riprendi") + key("screen", "⛶"),
    );
}
