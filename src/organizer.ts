import { order, missions, label } from "./config.ts";
import { defaults, texts, validTrio, saveTexts } from "./questions.ts";
import { key, escape } from "./view.ts";

const ids = [0,...order];
const name = (id:number) => id === 0 ? "Prologo" : id === 12 ? "Finale" : label(id)+" · "+missions[id].title;
export function editor(id:number) {
  return `<article class="desk editor">
    <h2>ARIA · Domande e risposte</h2>
    <select aria-label="Sezione di gioco" id="group">${ids.map(n=>`<option value="${n}" ${n===id?"selected":""}>${name(n)}</option>`).join("")}</select>
    ${ids.map(n=>`<section id="group-${n}" ${n===id?"":"hidden"}>${texts(n).map(([q,a],i)=>`
      <label>Domanda ${i+1}<input maxlength="80" value="${escape(q)}"></label>
      <label>Risposta ${i+1}<textarea maxlength="320">${escape(a)}</textarea></label>`).join("")}</section>`).join("")}
    <p role="status">Usa tre domande diverse e indizi senza soluzioni. I testi valgono per prova e partita su questo browser.</p>
    <div>${key("desk","Torna alla regia","cool")}${key("original","Ripristina sezione","cool")}${key("saveTexts","Salva tutto")}</div>
  </article>`;
}
export function editAction(action:string) {
  const box = document.querySelector<HTMLElement>(".editor");
  if (!box) return;
  const group = box.querySelector<HTMLSelectElement>("#group")!;
  const message = box.querySelector<HTMLElement>('[role="status"]')!;
  const fields = (n:number)=>Array.from(box.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>(`#group-${n} input,#group-${n} textarea`));
  if (action==="switch") {
    for (const n of ids) box.querySelector<HTMLElement>("#group-"+n)!.hidden=n!==Number(group.value);
  } else if (action==="dirty") {
    box.dataset.dirty="yes";
    message.textContent="Modifiche da salvare. Puoi cambiare sezione senza perdere la bozza.";
  } else if (action==="original") {
    const n=Number(group.value);
    if (!confirm("Ripristinare le tre domande e risposte originali di questa sezione?")) return;
    fields(n).forEach((el,i)=>el.value=defaults[n].flat()[i]);
    editAction("dirty");
  } else if (action==="saveTexts") {
    const groups: typeof defaults = {};
    for(const n of ids) {
      const values=fields(n).map(el=>el.value.trim());
      const trio=[0,2,4].map(i=>values.slice(i,i+2));
      if(!validTrio(trio)){
        group.value=String(n);
        editAction("switch");
        message.textContent="Compila tutti i campi e usa tre domande diverse.";
        fields(n)[Math.max(0,values.indexOf(""))].focus();
        return;
      }
      groups[n]=trio;
    }
    try {
      saveTexts(groups);
      delete box.dataset.dirty;
      message.textContent="Testi salvati. ARIA li userà da subito in prova e in partita.";
    } catch {message.textContent="Salvataggio non riuscito. Verifica lo spazio e i permessi del browser."}
  }
}

export const previews: Record<string,string> = {
  victory:"Fuochi e coriandoli", travel:"Salto e countdown", acquire:"Pezzo del cubo",
  practice:"Lampi Morse",
};
export function gallery() {
  return `<article class="desk gallery"><h2>Anteprime animazioni</h2>
  <p>La partita resta invariata. Solo la festa finale riproduce gli applausi.</p>
  <section>${Object.entries(previews).map(([id,title])=>key("preview:"+id,title)).join("")}</section>
  ${key("desk","Torna alla regia","cool")}</article>`;
}
