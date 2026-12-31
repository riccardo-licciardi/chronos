import { existsSync,readFileSync } from "node:fs";
// Solo server di sviluppo e copia autonoma privata. Mai dist.
export function privateTeam(html) {
 if(!existsSync("team.local")) return html;
 const names=JSON.stringify(JSON.parse(readFileSync("team.local","utf8"))).replaceAll("<","\\u003c");
 return html.replace("<body>",()=>'<body><script>window.chronosTeam='+names+'</script>');
}
