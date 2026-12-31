import test from "node:test";
import assert from "node:assert/strict";
import {frames,hold,finish,cells,starts,instruction} from "../src/floor.ts";
import {jump,restore} from "../src/game.ts";

test("Griglia 5×5, 18 comandi cooperativi e 12 appoggi distinti",()=>{
 assert.equal(cells.map(c=>c.color).join(" "),"rosso azzurro verde viola rosso verde viola rosso azzurro verde azzurro rosso viola verde azzurro viola verde azzurro rosso viola rosso azzurro verde viola rosso");
 assert.deepEqual(frames.filter(f=>f.move).map(f=>f.move.tile.coord),"A1 D1 B5 B1 E1 C5 D2 B4 B2 C4 A2 E2 C2 D3 D4 B2 E3 C4".split(" "));
 assert.deepEqual(starts,[0,7,11,15,21]);
 frames.slice(0,finish).forEach((f,i)=>{
   assert.equal(new Set(f.holds.map(h=>h.tile.coord)).size,f.holds.length);
   assert.equal(f.holds.length,Math.min(f.count,12));
   assert.doesNotMatch(instruction(i),/Agente [123]/);
 });
 assert.deepEqual(frames[hold].holds.map(h=>h.tile.coord),["A1","D1","B5","B1","E1","C5","C2","D3","D4","B2","E3","C4"]);
 assert.equal(frames[finish].progress,100);
});
test("Migrazione della vecchia griglia senza perdere i pezzi",()=>{
 const legacy=jump(3);
 legacy.floorIndex=30;delete legacy.floorRevision;
 const migrated=restore(JSON.stringify(legacy));
 assert.equal(migrated.floorIndex,0);
 assert.deepEqual(migrated.done,legacy.done);
 assert.throws(()=>restore(JSON.stringify({...migrated,floorIndex:finish+1})));
});
