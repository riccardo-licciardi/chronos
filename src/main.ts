import { createApp, h, ref, nextTick, onMounted } from "vue";
import { createPinia, defineStore } from "pinia";
import { gsap } from "gsap";
import { fresh } from "./game.ts";
import { run } from "./runtime.ts";
import "./panel.scss";
const useGame = defineStore("chronos", { state: fresh });
createApp({
  setup() {
    const store = useGame(),
      content = ref("");
    onMounted(() =>
      run(store.$state, (html) => {
        content.value = html;
        nextTick(() => {
          const floor=document.querySelector<HTMLElement>(".floor:not(.subtle)");
          if(floor && !store.reduced && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches && !floor.closest(".paused")){
            const bar=floor.querySelector<HTMLElement>(".stability i")!;
            const end=bar.offsetLeft+bar.offsetWidth;
            const burst=floor.classList.contains("stable");
            for(let i=0;i<12;i++){
              const dot=document.createElement("i");
              dot.style.cssText="position:absolute;pointer-events:none;border-radius:50%;background:#aaffee;width:.36cqw;height:.36cqw;box-shadow:0 0 .6cqw cyan";
              floor.append(dot);
              const angle=i*Math.PI/6, r=floor.clientWidth*.16;
              const origin={x:floor.clientWidth/2+Math.cos(angle)*r,y:floor.clientHeight/2+Math.sin(angle)*r};
              const dest={x:end,y:bar.offsetTop};
              gsap.fromTo(dot,{left:0,top:0,...(burst?dest:origin)},{
                ...(burst?origin:dest),duration:.6,delay:i*.025,opacity:0,ease:"power2.out",onComplete:()=>{dot.remove();}
              });
            }
          }
          const crystal = document.querySelector(".acquire b");
          if (
            crystal &&
            !store.reduced &&
            !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
          )
            gsap.from(crystal, {
              scale: 0,
              rotation: 180,
              duration: 0.8,
              ease: "back.out",
            });
        });
      }),
    );
    return () => h("div", { innerHTML: content.value });
  },
})
  .use(createPinia())
  .mount("#console");
