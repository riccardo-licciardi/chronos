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
    "Interrompete il test! Il Cubo temporale si è spezzato! I quattro pezzi sono scomparsi!",
    "Ogni notte torniamo al 21 dicembre. Al risveglio nessuno ricorda il giorno prima.",
    "Solo voi tre ricordate. Seguite l’agente con il mio diario. Ricostruite il cubo e riportateci al primo gennaio 2027.",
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
    title: "Il pavimento temporale",
    stone: "Vita",
    color: "#62f486",
    brief:
      "Venticinque celle di energia trattengono il pezzo Vita. Diventate parte del circuito! Quando ARIA vi chiama, muovete solo la mano o il piede indicato. Gli altri restano in posizione finché sono comodi.",
    code: "265",
    radio: "Procedete con calma. Se perdete l’equilibrio, fermatevi e riprovate.",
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
      "Incastrate i quattro pezzi per formare il Cubo temporale. Mostratelo all’agente per ottenere il codice.",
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
  2: "Memoria ripristinata. Il pavimento è instabile!",
  3: "Protezione attiva. In arrivo un segnale luminoso.",
  4: "Quattro pezzi recuperati. Ricostruite il cubo!",
};
