import { missions } from "./config.ts";
import type { Game } from "./game.ts";

export type Brief = {
  place: string;
  gear: string;
  why: string;
  steps: string[];
  back: string;
  system: string;
  icon: string;
};
export const files: Record<number, Brief> = {
  1: {
    place: "Giardino e orto",
    gear: "Torce",
    icon: "ϟ",
    system: "Circuiti alimentati",
    why: "Il radar ha trovato tre scariche in giardino. La pietra rossa è vicina, ma l’anomalia ha lasciato anche dei falsi segnali.",
    steps: [
      "Uscite con l’agente e restate insieme. Cercate i cartoncini.",
      "Ognuno trovi un fulmine. Lasciate stare gli altri simboli.",
      "Tornate con i tre fulmini numerati e la pietra rossa.",
    ],
    back: "Mettete i fulmini in fila dal più piccolo al più grande. Leggete i numeri sotto i simboli. Non ordinate le cifre per valore!",
  },
  2: {
    place: "Piano superiore",
    gear: "Memoria di squadra",
    icon: "↺",
    system: "Memoria recuperata",
    why: "Lo scienziato sta vivendo gli stessi secondi a ripetizione. Una cosa cambia ogni volta. Scopritela per liberare i suoi ricordi!",
    steps: [
      "Con l’agente osservate lo scienziato per due giri completi.",
      "Seguite un oggetto ciascuno. Diario, orologio e torcia.",
      "Confrontate le posizioni. Tornate e scegliete cosa si è spostato.",
    ],
    back: "Quale oggetto era in un posto diverso al secondo giro? Selezionate una sola risposta e confermate.",
  },
  3: {
    place: "Dependance",
    gear: "Una guida e due osservatori",
    icon: "✚",
    system: "Protezione della squadra attiva",
    why: "Il cristallo verde protegge chi viaggia nel tempo. Una barriera di raggi lo separa da noi. Servono tre paia di occhi!",
    steps: [
      "Raggiungete la dependance insieme all’agente.",
      "Indicatevi i passaggi tra i fili rossi. Procedete piano, uno alla volta.",
      "Se toccate un filo rosso fermatevi e chiamate l’agente. Riportate la pietra verde.",
    ],
    back: "Cercate le tre cifre sul supporto verde. Inseritele per completare la protezione della squadra.",
  },
  4: {
    place: "Giardino • con l’agente",
    gear: "Foglio, matita e tabella Morse",
    icon: "• —",
    system: "Nucleo recuperato",
    why: "Tre cristalli al sicuro! Il quarto è nella valigetta. Lo scienziato vi dirà dove si trova usando soltanto la luce.",
    steps: [
      "Un lampo breve è un punto. Un lampo lungo è una linea.",
      "Uno guarda, uno detta, uno scrive. A ogni pausa lunga separate le lettere.",
      "Tornate con quattro gruppi di segni. Potete chiedere una ripetizione via radio.",
    ],
    back: "Confrontate i quattro gruppi di lampi con la tabella Morse. Scrivete le quattro lettere del luogo, senza punti o linee.",
  },
  12: {
    place: "Centrale • valigetta aperta",
    gear: "Quattro cristalli",
    icon: "◇",
    system: "Nucleo collegato",
    why: "Cristallo blu recuperato! Adesso abbiamo tutte e quattro le pietre. Se riportiamo ogni cristallo al suo posto, il tempo potrà finalmente superare la mezzanotte.",
    steps: [
      "Aprite la valigetta insieme all’agente. Prendete una pietra a testa e sistemate insieme la quarta.",
      "Fate combaciare i simboli dei supporti e degli alloggiamenti.",
      "Leggete le quattro finestrelle da sinistra verso destra. Tornate al mouse.",
    ],
    back: "Premete Installa e inserite le quattro cifre delle finestre. Dopo la verifica vi chiederò la data di arrivo.",
  },
};
const namesKey = "chronos.team.v1";
const aliases = ["Agente 1", "Agente 2", "Agente 3"];
export const agents = [...aliases];
function normalize(names: string[]) {
  return aliases.map((fallback,i)=>names[i]?.trim().slice(0,20) || fallback);
}
try {
  const saved = JSON.parse(localStorage.getItem(namesKey) || "[]");
  if (Array.isArray(saved)) agents.splice(0,3,...normalize(saved));
} catch { /* Mantieni i nomi generici. */ }
export function saveNames(names: string[]) {
  const values = normalize(names);
  localStorage.setItem(namesKey, JSON.stringify(values));
  agents.splice(0,3,...values);
}
export function teamName() {
  return agents[0]+", "+agents[1]+" e "+agents[2];
}
export const tasks = [
  "Raccogli gli indizi e controlla i codici.",
  "Aziona i comandi e osserva le macchine.",
  "Custodisci le pietre e controlla i simboli.",
];
export const lines = {
  archive:
    "Ricordate il campo maledetto di Halloween? Da quando siete riusciti a uscirne, CHRONOS ha seguito la vostra impresa. Anche oggi siete gli unici a ricordare!",
  tutorial:
    "Il tasto giallo vi fa avanzare. Avete un dubbio? Premete Chiedi ad ARIA e scegliete una domanda. Leggete insieme il mio indizio. Una risposta sbagliata non cancella mai una conquista.",
  date: "Il nucleo è acceso. Impostate il primo gennaio del duemilaventisette. Due cifre per il giorno, due per il mese e quattro per l’anno.",
  auth: "Ultimo controllo. Premete il vostro ruolo, uno alla volta. Al terzo comando partiremo insieme!",
  core: "Segnale decifrato! Con l’agente recuperate la valigetta e il cristallo blu al suo interno. Premete Valigetta recuperata solo quando è qui con voi.",
  final: "Verifico i quattro cristalli. Agenti, tenetevi pronti per il salto!",
  win: "Ce l’abbiamo fatta! Il tempo scorre di nuovo. Avete salvato il futuro. Buon anno, agenti!",
};
export function guide(g: Game) {
  if (!g.id) return "";
  if (g.stage)
    return ["", lines.date, lines.auth, lines.final, lines.win][g.stage];
  if (g.solved)
    return (
      "Risposta corretta! Chiedete all’agente la pietra " +
      missions[g.id].stone +
      ". Poi digitate il codice di tre cifre del supporto."
    );
  if (g.phase === "core") return lines.core;
  if (g.phase === "archive") return lines.archive;
  if (g.phase === "team") return "";
  if (g.phase === "tutorial") return lines.tutorial;
  const f = files[g.id];
  if (g.phase === "brief") return f.why;
  if (g.phase === "return") return f.back;
  return f.steps.join(" ");
}
