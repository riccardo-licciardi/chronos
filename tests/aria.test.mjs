import test from "node:test";
import assert from "node:assert/strict";
import {questions} from "../src/questions.ts";
import {jump,restore} from "../src/game.ts";
import {missions,order} from "../src/config.ts";
test("ARIA • ogni fase propone 3 domande distinte e nessuna soluzione",()=>{
 function check(g,scene=""){
   const list=questions(g,scene)
   assert.equal(list.length,3)
   assert.equal(new Set(list.map(([q])=>q)).size,list.length)
   for(const [q,a] of list){
     assert.ok(q.endsWith("?") && a.length>20)
     for(const m of Object.values(missions)){
       for(const secret of [m.code,m.solution,"01012027","01/01/2027"].filter(Boolean)){
         assert.doesNotMatch(q+" "+a,new RegExp("\\b"+secret+"\\b","i"))
       }
     }
   }
 }
 for(const id of order){
  for(const phase of ["brief","plan","away","return"]){
   const g={...jump(id),phase}
   check(g);assert.deepEqual(questions(g),questions(jump(id)));assert.equal(restore(JSON.stringify(g)).phase,phase)
   if(missions[id].solution)check({...g,solved:true})
  }
 }
 for(const phase of ["archive","team","tutorial"])check({...jump(1),phase})
 for(const scene of ["film","practice","tune","morse"])check(jump(4),scene)

 check({...jump(4),phase:"core"})
 for(const stage of [1,2,3,4])check({...jump(12),stage})
})
