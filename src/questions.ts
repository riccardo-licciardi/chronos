import type { Game } from "./game.ts";

export type Question = [question: string, answer: string];
type Trio = [Question, Question, Question];

const intro: Trio = [
  ["Perché proprio noi?", "Ricordate quella notte di Halloween? Nel campo maledetto avete trovato una via d’uscita, insieme. Da allora, l’Agenzia sa di poter contare su di voi!"],
  ["Che cosa è successo al tempo?", "Ascoltate… la mezzanotte si avvicina. Ma ogni volta che scocca, ci svegliamo nello stesso giorno! Se ricostruiamo il Cubo temporale, potremo riaccendere la macchina."],
  ["Come facciamo squadra?", "Immaginate di essere in esplorazione. Uno nota un dettaglio, un altro lo ricorda… e il terzo capisce come usarlo! Prima di partire, assicuratevi che tutti abbiano un incarico."],
];

const challenges: Record<number, Trio> = {
  1: [
    ["Dove cerchiamo i segnali?", "Il radar crepita… sentite? Qualcosa è caduto in giardino! Restate con l’agente e illuminate un angolo alla volta. Che cosa vedete, all’altezza dei vostri occhi?"],
    ["Come riconosciamo le false piste?", "L’anomalia ha sparso simboli dappertutto. Che pasticcio! Ripensate al disegno sul piano di missione. Quali cartoncini raccontano la stessa storia?"],
    ["Come mettiamo in fila gli indizi?", "Un momento, agenti… le cifre possono ingannarvi! Copritele con le dita e appoggiate i disegni sullo stesso bordo. Quale occupa meno spazio?"],
  ],
  2: [
    ["Perché la scena ricomincia?", "Povero scienziato! Per lui, questi pochi secondi durano da una vita. Guardate un giro intero, poi un altro… riuscite a scoprire dove il tempo ha fatto un piccolo errore?"],
    ["Come facciamo a vedere tutto?", "Tre agenti, tre paia d’occhi… ho un’idea! Scegliete un oggetto ciascuno. Anche se lo scienziato parla, continuate a seguire il vostro."],
    ["Che cosa confrontiamo?", "Fermi tutti! Immaginate di scattare una foto alla fine di ogni giro. Raccontatevi dove si trova ciascun oggetto. E se avete un dubbio, chiedete all’agente di rivedere la scena."],
  ],
  3: [
    ["Come facciamo a sapere dove metterci?", "Agenti, guardate il pavimento temporale! Quando sentite il vostro nome, cercate la cella che brilla sullo schermo. Ascoltate quale mano o piede usare e controllate il colore. Un compagno può aiutarvi a trovare la casella!"],
    ["Quando tocca a un altro bambino, possiamo muoverci?", "Ogni appoggio tiene acceso un pezzetto del circuito. Quando chiamo un compagno, restate in posizione finché siete comodi. Aspettate il vostro turno… la macchina ha bisogno di tutta la squadra!"],
    ["E se non riusciamo a raggiungere un colore?", "Oh, una piccola interferenza! Fermatevi e rimettetevi comodi. Chiedete aiuto a chi guida la missione. Possiamo ripetere il comando o trovare un gesto più semplice. Nessuno viene eliminato!"],
  ],
  4: [
    ["Come scriviamo i lampi?", "Eccolo… un messaggio nel buio! Per un lampo breve, fate un puntino. Se la luce resta accesa più a lungo, tracciate una linea. Provate a dettare il ritmo a un compagno."],
    ["Quando cambia la lettera?", "Osservate il buio tra i lampi… a volte dura un po’ di più. È il momento di passare a una nuova casella! Avete perso un lampo? Chiedete allo scienziato di ripetere quel gruppo."],
    ["Come usiamo la tabella?", "Sulla mia mappa manca un nome. Cercate nella tabella un disegno uguale al vostro primo gruppo, segno per segno. Scrivete la lettera accanto… quale posto sta comparendo?"],
  ],
};

const finale: Trio = [
  ["Come iniziamo il cubo?", "Sul mio radar vedo quattro pezzi sparsi… Sceglietene due e guardateli da tutti i lati. Dove c’è uno spazio vuoto? Quale parte potrebbe entrare proprio lì?"],
  ["E se un pezzo non entra?", "Alt, agenti! Il nucleo è delicato. Provate a girare il pezzo, senza spingere. Se resta un gradino, tornate indietro di un incastro e provate un altro ordine."],
  ["Come completiamo il salto?", "Ci siamo quasi! Sul calendario della macchina, giorno e mese hanno due posti ciascuno. E dopo la data? Passatevi il mouse, così ogni agente potrà dare il suo via!"],
];

export function questions(g: Game, scene = ""): Trio {
  if (scene === "film" || ["archive", "team", "tutorial"].includes(g.phase)) return texts(0);
  return texts(g.id);
}

export const defaults: Record<number, Trio> = {0: intro, ...challenges, 12: finale};
const slot = "chronos.aria.floor.v1";
export function validTrio(value: unknown): value is Trio {
  return Array.isArray(value) && value.length === 3 &&
    value.every(pair => Array.isArray(pair) && pair.length === 2 &&
      pair.every((text,i) => typeof text === "string" && text.trim() && text.length <= (i ? 320 : 80))) &&
    new Set(value.map(pair => pair[0].trim().toLowerCase())).size === 3;
}
export function texts(id: number): Trio {
  try {
    const current = localStorage.getItem(slot);
    if (!current && id===3) return defaults[3];
    const saved = JSON.parse(current ?? localStorage.getItem("chronos.aria.cube.v1") ?? localStorage.getItem("chronos.aria.v1") ?? "{}")?.[id];
    if (validTrio(saved)) {
      if (current) return saved;
      // Aggiorna solo gli indizi legati ai vecchi oggetti, preservando gli altri.
      const oldProp = /cristall[oi]|pietr[ae]|finestrelle|supporto verde/i;
      saved.forEach((pair,i) => {
        if (oldProp.test(pair.join(" "))) saved[i] = [...defaults[id][i]];
      });
      return saved;
    }
  } catch { /* Il gioco resta disponibile con i testi inclusi. */ }
  return defaults[id];
}
export function saveTexts(groups: Record<number, Trio>) {
  localStorage.setItem(slot, JSON.stringify(groups));
}
