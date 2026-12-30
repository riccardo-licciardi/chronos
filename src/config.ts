export const config = {
  loop: "21/12/2026",
  target: "01/01/2027",
  countdown: 12,
  ambientSeconds: 65,
  video: "",
  image: "",
  shortcuts: [
    "final",
    "intro",
    "radio",
    "",
    "",
    "image",
    "video",
    "",
    "unlock",
    "timer",
  ],
  roles: ["Analista", "Tecnico", "Custode"],
  intro: [
    "21 dicembre 2026. Qui laboratorio CHRONOS. Primo salto nel tempo fra tre… due…",
    "Interrompete il test! I quattro cristalli si sono dispersi. Ho perso il nucleo!",
    "Ogni notte torniamo al 21 dicembre. Al risveglio nessuno ricorda il giorno prima.",
    "Solo voi tre ricordate. Seguite l’agente con il mio diario. Trovate i cristalli e riportateci al primo gennaio 2027.",
  ],
};
export const morse: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
};
type Mission = {
  title: string;
  brief: string;
  code: string;
  stone?: string;
  color?: string;
  radio: string;
  choices?: string[];
  solution?: string;
};
export const missions: Record<number, Mission> = {
  1: {
    title: "Il campo delle anomalie",
    stone: "Energia",
    color: "#ff523e",
    brief:
      "Con l’agente cercate in giardino tre segnali con un fulmine. Leggeteli dal più piccolo al più grande.",
    code: "482",
    radio: "Il campo emette falsi segnali. Fidatevi solo dei fulmini.",
  },
  2: {
    title: "Lo scienziato nel loop",
    stone: "Memoria",
    color: "#ffcf26",
    brief:
      "Al piano superiore osservate lo scienziato. Quale oggetto cambia posizione a ogni ciclo?",
    choices: ["Diario", "Orologio", "Torcia"],
    solution: "OROLOGIO",
    code: "914",
    radio: "Ho già vissuto questo momento. Guardate cosa tengo in mano.",
  },
  3: {
    title: "Il raggio temporale",
    stone: "Vita",
    color: "#62f486",
    brief:
      "Nella dependance superate insieme la barriera di fili rossi. Recuperate il cristallo verde e il suo codice.",
    code: "265",
    radio: "Procedete con calma. L’agente può riattivare il passaggio.",
  },
  4: {
    title: "Il viaggiatore disperso",
    stone: "Spazio",
    color: "#24adff",
    brief:
      "Trascrivete i lampi dello scienziato. Traducete una lettera alla volta e inserite il luogo della valigetta.",
    code: "ORTO",
    radio:
      "Vi trasmetterò la posizione con una torcia. Chiedetemi di ripetere via radio.",
  },
  12: {
    title: "La sincronizzazione finale",
    brief:
      "Inserite i quattro supporti nella valigetta. Leggete le finestrelle da sinistra verso destra.",
    code: "2146",
    radio:
      "Impostate il primo giorno del nuovo anno. Servono tre autorizzazioni.",
  },
};
export const order = [1, 2, 3, 4, 12];
export const stones = order.filter((i) => missions[i].stone);
export const label = (id: number) => id === 12 ? "Finale" : String(id).padStart(2, "0");
export const signals: Record<number, string> = {
  1: "Circuiti accesi. Lo scienziato è nel loop!",
  2: "Memoria ripristinata. Cercate i raggi rossi.",
  3: "Protezione attiva. In arrivo un segnale luminoso.",
  4: "Nucleo recuperato. Pronti alla sincronizzazione!",
};
