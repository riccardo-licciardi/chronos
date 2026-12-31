import { agents } from "./aria.ts";
import { config, missions } from "./config.ts";
import { escape } from "./escape.ts";
import type { Game } from "./game.ts";
import { pieceIcon } from "./cube.ts";

const palette = {
 R:["rosso","#ff6267"], A:["azzurro","#55cfff"],
 V:["verde","#52e4a0"], P:["viola","#bc80ff"]
};
export const cells = [..."RAVPRVPRAVARPVAPVARPRAVPR"].map((c,i)=>({
 coord:"ABCDE"[i%5]+(1+Math.floor(i/5)),
 color:palette[c as keyof typeof palette][0],
 hex:palette[c as keyof typeof palette][1]
}));
const limbs={PS:"piede sinistro",PD:"piede destro",MS:"mano sinistra",MD:"mano destra"};
type Limb=keyof typeof limbs;
type Move={agent:number;limb:Limb;tile:typeof cells[number]};
type Frame={level:number;progress:number;holds:Move[];move?:Move;count:number;note?:string};
export const frames:Frame[]=[], starts:number[]=[];
const titles=["Calibrazione","Stabilizzazione","Sovraccarico","Distorsione temporale","Sincronizzazione"];
const roles=config.roles.map(r=>r+" temporale");
const name=(i:number)=>/^Agente [123]$/.test(agents[i])?config.roles[i]:agents[i];
export const floorTeam=()=>[0,1,2].map(name).join(", ");
const same=(a:Move,b:Move)=>a.agent===b.agent && a.limb===b.limb;
const add=(holds:Move[],m:Move)=>[...holds.filter(h=>!same(h,m)),m];
let count=0, holds:Move[]=[];
function level(sequence:string,end:number,note:string){
 const level=starts.length, from=frames.at(-1)?.progress||0;
 starts.push(frames.length);
 const steps=sequence.split(" ");
 steps.forEach((s,i)=>{
   const move={agent:Number(s[0])-1,limb:s.slice(1,3) as Limb,tile:cells.find(c=>c.coord===s.slice(3))!};
   holds=add(holds,move);
   frames.push({level,holds,move,count:++count,progress:Math.round(from+(end-from)*i/steps.length)});
 });
 frames.push({level,progress:end,holds,note,count});
}
level("1PDA1 2PDD1 3PSB5 1PSB1 2PSE1 3PDC5",20,"Calibrazione completata! Tre segnali distinti. Energia al venti per cento. Tenete i piedi in posizione.");
level("2MDD2 3MSB4 1MSB2",45,"Il circuito prende forma! Lasciate gli appoggi dove sono, se siete comodi. Ora aggiungiamo una mano.");
level("3MDC4 1MDA2 2MSE2",70,"Energia al settanta per cento! Distorsione temporale in arrivo. Muovete una sola mano alla volta.");
level("1MSC2 2MDD3 3MDD4 1MDB2 2MSE3 3MSC4",95,"Ci siamo, squadra! Se siete tutti comodi, tenete la posizione durante il conto.");
export const hold=frames.length-1,finish=frames.length;
starts.push(hold);
frames[hold].level=4;
frames.push({level:4,count,progress:100,holds:[],note:"Sincronizzazione completata! Avete liberato Vita. Lasciate il campo con calma."});

export function instruction(index:number,easy=false){
 const {move:m,note,count:n}=frames[index];
 if(!m)return index===finish?floorTeam()+"… "+note+" Il codice è due, sei, cinque.":note!;
 const who=name(m.agent);
 const call=(n<=3||starts.includes(index)) && who!==config.roles[m.agent]?who+", "+roles[m.agent]:who;
 const verb=easy?"indica senza allungarti":n>12?"sposta":n%2?"appoggia":"metti";
 const part=(m.limb[0]==="P"?" il ":" la ")+limbs[m.limb];
 const target=(m.tile.color==="azzurro"?" sull’":" sul ")+m.tile.color;
 return call+(n%3===0?"… tocca a te! ":", ")+(easy?verb+" la casella "+m.tile.color:verb+part+target)+", "+m.tile.coord[0]+" "+m.tile.coord[1]+".";
}
// Una mossa adattata libera l'arto, senza attribuirgli un contatto fittizio.
function positions(index:number,mask:number){
 let active:Move[]=[];
 for(const f of frames.slice(0,index)){
   const m=f.move;
   if(m)active=mask & (1<<f.count)?active.filter(h=>!same(h,m)):add(active,m);
 }
 return active;
}
type Key=(a:string,label:string,css?:string)=>string;
export function floorPanel(g:Game,index:number,seconds:number,demo:boolean,key:Key,mask=0,easy=false){
 const {level,move,progress,count:n,note}=frames[index];
 const done=index===finish,tile=move?.tile;
 const before=positions(index,mask);
 const previous=move&&before.find(h=>same(h,move));
 const active=done?[]:move?(easy?before.filter(h=>!same(h,move)):add(before,move)):before;
 const map=cells.map((c,i)=>{
   const h=active.find(m=>m.tile===c);
   return `<div data-cell="${c.coord}" class="${h?"occupied":""} ${tile===c?"target":""}" style="--cell:${c.hex};--delay:${i*26}ms">
   <small>${c.coord}</small>${h?`<b>${escape(name(h.agent).charAt(0))} · ${h.limb}</b>`:done?"✓":""}</div>`;
 }).join("");
 let beam="";
 if(previous&&tile&&g.floorEffects&&!g.reduced){
   const a=cells.indexOf(previous.tile),b=cells.indexOf(tile);
   const x=b%5-a%5,y=Math.floor(b/5)-Math.floor(a/5);
   beam=`<i class="beam" style="left:${3+6.5*(a%5)}cqw;top:${3+6.5*Math.floor(a/5)}cqw;width:${6.5*Math.hypot(x,y)}cqw;transform:rotate(${Math.atan2(y,x)}rad)"></i>`;
 }
 const heading=move?name(move.agent):done?"Vita liberata!":index===hold?"Tutti insieme":"Livello completato";
 const cue=move?`<small>${escape(roles[move.agent])}</small>
 <span class="limb">${easy?"Indica la casella":(move.limb[0]==="M"?"✋ ":"🦶 ")+limbs[move.limb]}</span>
 <strong style="--cell:${tile!.hex}">${tile!.color} · ${tile!.coord}</strong>
 <p>${easy?"Rimettiti comodo. Basta indicarla.":previous?"Sposta da "+previous.tile.coord+" a "+tile!.coord+".":n<=3?(move.agent===2?"Entra dalla riga 5, guarda la TV.":"Entra dalla TV, guarda la riga 5."):"Gli altri restano in posizione, se comodi."}</p>`
 : `<div class="floorNote ${seconds?"timerValue":""}">${done?pieceIcon:""}${seconds||escape(note!)}${done?"<b>CODICE "+missions[3].code+"</b>":""}</div>`;
 const forward=done?(demo?"Fine anteprima":"Ritira il codice"):index===hold?"Avvia conto":move?"Conferma →":"Livello successivo";
 return `<article data-step="${index}" data-from="${previous?.tile.coord||""}" class="floor ${done?"stable":""} ${g.floorMap?"":"noMap"} ${g.floorEffects?"":"subtle"}">
 <header><span>${demo?"ANTEPRIMA":"03 · PAVIMENTO TEMPORALE"}　/　${level+1} · ${titles[level]}</span><b>${progress}%</b></header>
 <div class="stability"><i style="width:${progress}%;--prior:${progress?100*(frames[index-1]?.progress||0)/progress:0}%"></i></div>
 <div class="floorBody">
 ${g.floorMap?`<section class="board"><label>▼ TV · ANALISTA + TECNICO</label><div class="tiles">${map}${beam}</div><label>▲ CUSTODE</label></section>`:""}
 <section class="cue"><small>${move?"MOVIMENTO "+n+" / 18":"ENERGIA VITA"}</small>
 <h2>${escape(heading)}</h2>${cue}<small class="voiceStatus" role="status"></small></section></div>
 <div class="roster">${roles.map((role,i)=>`<div class="${move?.agent===i?"lit":""}">${escape(name(i))} · ${config.roles[i]}　${done?"✓":active.filter(h=>h.agent===i).length+"/4"}</div>`).join("")}</div>
 <div class="floorButtons">
 ${key("desk",demo?"Esci anteprima":"Regia","cool")}
 ${seconds?key("floorBack","Ferma conto","cool"):
 (index?key("floorBack","← Indietro","cool"):"")+key("floorRepeat","Ripeti","cool")+
 key("ask","Chiedi ad ARIA","cool")+key("floorNext",forward)}
 ${key("pause","Pausa","cool")}</div></article>`;
}
