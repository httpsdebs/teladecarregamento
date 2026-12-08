const loaderStyles = {
  core: {
    time:1.35, parts:3,
    css:`
.loader-core span { position:absolute; inset:calc(var(--i) * .45rem); border:2px solid transparent; border-top-color:var(--ink); border-bottom-color:var(--ink); border-radius:50%; animation:core-spin var(--time) linear infinite; animation-delay:calc(var(--i) * var(--time) / -4); box-shadow:0 0 10px color-mix(in srgb,var(--ink) 32%,transparent); }
@keyframes core-spin { from { transform:scaleY(.55) rotate(0deg); } to { transform:scaleY(.55) rotate(360deg); } }`
  },
  mercury: {
    time:1.55, parts:2,
    css:`
.loader-mercury span { position:absolute; inset:20%; background:var(--ink); border-radius:48% 62% 50% 57%; opacity:.83; animation:mercury-flow var(--time) ease-in-out infinite alternate; animation-delay:calc(var(--i) * var(--time) / -2); mix-blend-mode:screen; }
@keyframes mercury-flow { 0% { transform:translateX(-25%) rotate(-40deg) scale(.67,1.15); border-radius:78% 30% 65% 30%; } 100% { transform:translateX(25%) rotate(72deg) scale(1.16,.67); border-radius:32% 69% 28% 74%; } }`
  },
  matrix: {
    time:1.28, parts:9,
    css:`
.loader-matrix { display:grid; grid-template-columns:repeat(3,1fr); gap:.19rem; transform:rotate(-35deg) skew(12deg,7deg); padding:.27rem; }
.loader-matrix span { background:var(--ink); animation:matrix-cube var(--time) ease-in-out infinite; animation-delay:calc(var(--i) * var(--time) / -9); }
@keyframes matrix-cube { 0%,100% { transform:scale(.76); opacity:.35; } 50% { transform:translateY(-.36rem) scale(1); opacity:1; box-shadow:.19rem .24rem var(--back); } }`
  },
  dna: {
    time:1.18, parts:7,
    css:`
.loader-dna { display:grid; align-content:space-around; perspective:130px; }
.loader-dna span { position:relative; height:1px; background:var(--back); animation:dna-rotate var(--time) linear infinite; animation-delay:calc(var(--i) * var(--time) / -9); }
.loader-dna span::before,.loader-dna span::after { content:""; position:absolute; top:50%; width:.43rem; aspect-ratio:1; margin-top:-.215rem; background:var(--ink); border-radius:50%; }
.loader-dna span::before {left:0;} .loader-dna span::after {right:0;background:var(--back);}
@keyframes dna-rotate { to { transform:rotateY(360deg); } }`
  },
  glitch: {
    time:.95, parts:4,
    css:`
.loader-glitch span { position:absolute; inset:calc(.24rem + var(--i) * .24rem); border:2px solid var(--ink); box-shadow:.12rem 0 var(--back); animation:glitch-shift var(--time) steps(1,end) infinite; animation-delay:calc(var(--i) * var(--time) / -7); }
@keyframes glitch-shift { 0%,100% {transform:skewY(-8deg);clip-path:inset(10% 0 0 0);} 28% {transform:translate(-.32rem,.05rem);clip-path:inset(30% 0 0 0);} 58% {transform:translate(.26rem,-.14rem) skewX(5deg);clip-path:inset(0 0 28% 0);} 76% {transform:scale(.9,1.07);} }`
  },
  orbit: {
    time:1.7, parts:3,
    css:`
.loader-orbit::before {content:"";position:absolute;inset:40%;border-radius:50%;background:var(--ink);box-shadow:0 0 .75rem var(--ink);}
.loader-orbit span {position:absolute;inset:calc(var(--i) * .38rem);border:1px solid var(--back);border-radius:50%;animation:gravity-loop calc(var(--time) * (1 + var(--i) * .22)) linear infinite;animation-delay:calc(var(--i) * var(--time) / -3);}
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
function renderLoader() {
  const theme = loaderSelect.value;
  const spec = loaderStyles[theme];
  const name = "loader-" + theme;
  const speed = Number(loaderSpeed.value);
  const color = loaderColor.value;
  const scale = Number(loaderScale.value);
  const time = Number((spec.time / speed).toFixed(3));
  const parts = Array.from({length:spec.parts},(_,i)=>'  <span style="--i:' + i + '"></span>').join("\n");
  const markup = '<div class="' + name + '" role="status" aria-label="Carregando">\n' + parts + '\n</div>';
  const css = "." + name + " { position:relative; box-sizing:border-box; width:" + (4.2 * scale).toFixed(2) + "rem; aspect-ratio:1; --ink:" + color + "; --back:#ec4899; --time:" + time + "s; }\n"
    + spec.css.trim() + "\n@media (prefers-reduced-motion: reduce) { ." + name + " *, ." + name + "::before { animation:none; } }";
  rules.textContent = "#preview " + css.replaceAll("\n.loader-", "\n#preview .loader-");
  preview.innerHTML = markup;
  preview.firstElementChild.removeAttribute("role");
  preview.firstElementChild.setAttribute("aria-label","Prévia do loader");
  editor.value = markup + "\n\n<style>\n" + css + "\n</style>";
  document.querySelector("#speed-label").value=formatter.format(speed)+"×";
  document.querySelector("#scale-value").value=formatter.format(scale)+"×";
  document.querySelector("#status").textContent="";
}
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
