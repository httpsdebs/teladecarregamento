const loaderStyles = {
  core: {
    time:1.35, parts:4,
    css:`
.loader-core { perspective:12rem; transform-style:preserve-3d; }
.loader-core span { position:absolute; inset:calc(var(--i) * .45rem); border:2px solid transparent; border-top-color:var(--ink); border-bottom-color:var(--ink); border-radius:50%; animation:core-spin var(--time) linear infinite; animation-delay:calc(var(--i) * var(--time) / -4); box-shadow:0 0 10px color-mix(in srgb,var(--ink) 32%,transparent); }
@keyframes core-spin { from { transform:rotateX(calc(50deg + var(--i) * 8deg)) rotateY(calc(var(--i) * 24deg)) rotateZ(0deg); } to { transform:rotateX(calc(50deg + var(--i) * 8deg)) rotateY(calc(var(--i) * 24deg)) rotateZ(360deg); } }`
  },
  mercury: {
    time:1.66, parts:2,
    css:`
.loader-mercury svg {width:100%;height:100%;overflow:visible;}
.loader-mercury circle {fill:var(--ink); transform-origin:center; animation:mercury-flow var(--time) ease-in-out infinite alternate; animation-delay:calc(var(--i) * var(--time) / -2);}
@keyframes mercury-flow {0% { transform:translate(-17px,-7px) scale(.76); } 50% { transform:translate(0,0) scale(1.03); } 100% { transform:translate(17px,7px) scale(.87); }}`
  },
  matrix: {
    time:1.28, parts:9,
    css:`
.loader-matrix { display:grid; grid-template-columns:repeat(3,1fr); gap:.19rem; perspective:8rem;transform:rotateX(44deg) rotateZ(-35deg);transform-style:preserve-3d; padding:.27rem; }
.loader-matrix span { background:var(--ink); animation:matrix-cube var(--time) ease-in-out infinite; animation-delay:calc(var(--i) * var(--time) / -9); }
@keyframes matrix-cube { 0%,100% { transform:scale(.76); opacity:.35; } 50% { transform:translateZ(.54rem) scale(1); opacity:1; box-shadow:.19rem .24rem var(--back); } }`
  },
  dna: {
    time:1.18, parts:7,
    css:`
.loader-dna { display:grid; align-content:space-around; perspective:130px; }
.loader-dna span { position:relative; height:1px; background:var(--back); animation:dna-rotate var(--time) linear infinite; animation-delay:calc(var(--i) * var(--time) / -9); }
.loader-dna span::before,.loader-dna span::after { content:""; position:absolute; top:50%; width:.43rem; aspect-ratio:1; margin-top:-.215rem; background:var(--ink); border-radius:50%; }
.loader-dna span::before {left:0;box-shadow:0 0 .5rem var(--ink);} .loader-dna span::after {right:0;background:var(--back);box-shadow:0 0 .5rem var(--back);}
@keyframes dna-rotate { to { transform:rotateY(360deg); } }`
  },
  glitch: {
    time:.95, parts:4,
    css:`
.loader-glitch span { position:absolute; inset:calc(.24rem + var(--i) * .24rem); border:2px solid var(--ink); box-shadow:.15rem 0 #ec4899,-.16rem 0 #43efff; animation:glitch-shift var(--time) steps(1,end) infinite; animation-delay:calc(var(--i) * var(--time) / -7); }
@keyframes glitch-shift { 0%,100% {transform:skewY(-8deg);clip-path:inset(10% 0 0 0);} 28% {transform:translate(-.32rem,.05rem);clip-path:inset(30% 0 0 0);} 58% {transform:translate(.26rem,-.14rem) skewX(5deg);clip-path:inset(0 0 28% 0);} 76% {transform:scale(.9,1.07);} }`
  },
  orbit: {
    time:1.7, parts:3,
    css:`
.loader-orbit::before {content:"";position:absolute;inset:40%;border-radius:50%;background:radial-gradient(circle at 32% 32%,white,var(--ink) 47%,var(--back));box-shadow:0 0 .75rem var(--ink),0 0 1.4rem var(--back);}
.loader-orbit span {position:absolute;inset:calc(var(--i) * .38rem);border:1px solid var(--back);box-shadow:inset 0 0 .55rem color-mix(in srgb,var(--ink) 32%,transparent);border-radius:50%;animation:gravity-loop calc(var(--time) * (1 + var(--i) * .22)) linear infinite;animation-delay:calc(var(--i) * var(--time) / -3);}
.loader-orbit span::after {content:"";position:absolute;top:12%;left:12%;width:.42rem;aspect-ratio:1;background:var(--ink);border-radius:50%;}
@keyframes gravity-loop {from{transform:rotate(-32deg) scaleY(.56) rotate(0deg);}to{transform:rotate(-32deg) scaleY(.56) rotate(360deg);}}`
  }
};
const loaderSelect = document.querySelector("#style");
const loaderSpeed = document.querySelector("#speed");
const loaderColor = document.querySelector("#loader-color");
const loaderScale = document.querySelector("#loader-scale");
const preview = document.querySelector("#preview");
const editor = document.querySelector("#code");
const rules = document.createElement("style");
document.head.append(rules);
const formatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits:2 });
function loaderMarkup(theme,parts,suffix) {
  const children=theme==="mercury"?`<svg viewBox="0 0 100 100" aria-hidden="true">
  <defs><filter id="mercury-${suffix}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
  <feGaussianBlur stdDeviation="4" result="blur"/>
  <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"/>
  </filter></defs>
  <g filter="url(#mercury-${suffix})"><circle cx="38" cy="49" r="16" style="--i:0"/><circle cx="62" cy="51" r="15" style="--i:1"/></g>
</svg>`:Array.from({length:parts},(_,i)=>'  <span style="--i:' + i + '"></span>').join("\n");
  return '<div class="loader-'+theme+'" role="status" aria-label="Carregando">\n'+children+'\n</div>';
}
function renderLoader() {
  const theme=loaderSelect.value;
  const spec=loaderStyles[theme];
  const name="loader-"+theme;
  const speed=Number(loaderSpeed.value);
  const color=loaderColor.value;
  const scale=Number(loaderScale.value);
  const time=Number((spec.time/speed).toFixed(3));
  const css="."+name+" { position:relative; box-sizing:border-box; width:"+(4.8*scale).toFixed(2)+"rem; aspect-ratio:1; --ink:"+color+"; --back:#ec4899; --time:"+time+"s; }\n"
    +spec.css.trim()+"\n@media (prefers-reduced-motion: reduce) { ."+name+" *, ."+name+"::before { animation:none; } }";
  rules.textContent=css;
  preview.innerHTML=loaderMarkup(theme,spec.parts,"preview");
  preview.firstElementChild.removeAttribute("role");
  preview.firstElementChild.setAttribute("aria-label","Prévia do loader");
  editor.value=loaderMarkup(theme,spec.parts,"standalone")+"\n\n<style>\n"+css+"\n</style>";
  document.querySelector("#speed-label").value=formatter.format(speed)+"×";
  document.querySelector("#scale-value").value=formatter.format(scale)+"×";
  document.querySelector("#status").textContent="";
}
window.bootLoader=()=>loaderMarkup(loaderSelect.value,loaderStyles[loaderSelect.value].parts,"boot");
const loaderPause = document.querySelector("#pause");
loaderPause.addEventListener("click",()=>{
  const paused=preview.classList.toggle("paused");
  loaderPause.setAttribute("aria-pressed",String(paused));
  loaderPause.textContent=paused?"Retomar animação":"Pausar animação";
});
document.addEventListener("visibilitychange",()=>preview.classList.toggle("background-tab",document.hidden));
document.querySelector("#copy").addEventListener("click",async()=>{
  const status=document.querySelector("#status");
  try {
    await navigator.clipboard.writeText(editor.value);
    status.textContent="Código copiado.";
  } catch {
    editor.focus();
    editor.select();
    status.textContent="Código selecionado. Use o comando de copiar do dispositivo.";
  }
});
for (const input of [loaderSelect,loaderSpeed,loaderColor,loaderScale]) input.addEventListener("input",renderLoader);
renderLoader();
