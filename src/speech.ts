const preference = "chronos.aria.voice";
let chosen = "";
try { chosen = localStorage.getItem(preference) || ""; } catch {}
export function voices() {
  return (window.speechSynthesis?.getVoices() || [])
    .filter(v => /^it([-_]|$)/i.test(v.lang) && v.localService)
    .sort((a,b)=> Number(/premium|enhanced|migliorata/i.test(b.name))-Number(/premium|enhanced|migliorata/i.test(a.name)));
}
export function populateVoices() {
  const menu = document.querySelector<HTMLSelectElement>("#speaker");
  if (!menu) return;
  menu.replaceChildren(new Option("Italiano automatico",""));
  for (const voice of voices()) menu.add(new Option(voice.name,voice.voiceURI,false,voice.voiceURI===chosen));
}
export function selectVoice(id:string) {
  chosen=id;
  try { localStorage.setItem(preference,id); } catch {}
}
let current:SpeechSynthesisUtterance | undefined;
let waiting=0;
export function later(text:string,volume:number){
  quiet();
  waiting=window.setTimeout(()=>speak(text,volume),700);
}
export function quiet() {
  window.clearTimeout(waiting);
  if (current) { current=undefined; window.speechSynthesis?.cancel(); }
}
export function speak(text:string, level:number) {
  quiet();
  const status=document.querySelector<HTMLElement>(".voiceStatus");
  const notify=(s:string)=>{if(status)status.textContent=s;};
  if (!level) return notify("Volume di ARIA a zero. Regolalo in regia.");
  const synth=window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return notify("Sintesi vocale non disponibile nel browser.");
  const list=voices();
  const line=new SpeechSynthesisUtterance(text);
  current=line;
  line.lang="it-IT";
  line.volume=level/100;
  line.rate=.94;
  const voice=list.find(v=>v.voiceURI===chosen) || list[0];
  if(voice) line.voice=voice;
  notify("");
  line.onend=()=>{if(current===line)current=undefined;};
  line.onerror=()=>{if(current===line){current=undefined;notify("Voce non disponibile. Prova un’altra voce italiana in regia.");}};
  if(synth.paused)synth.resume();
  synth.speak(line);
}
