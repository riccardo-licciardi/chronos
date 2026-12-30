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
