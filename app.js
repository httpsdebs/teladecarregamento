const styles = [
  [
    "ring",
    "Anel",
    1,
    0,
    "display: block; width: 3.5rem; aspect-ratio: 1; border: .4rem solid #34415f; border-top-color: #9be6ff; border-radius: 50%;",
    "to { transform: rotate(1turn); }",
    "linear"
  ],
  [
    "dots",
    "Pontos",
    1.05,
    3,
    "display: block; width: .85rem; aspect-ratio: 1; background: #9be6ff; border-radius: 50%;",
    "0%, 100% { transform: translateY(0); opacity: .45; } 50% { transform: translateY(-.7rem); opacity: 1; }",
    "ease-in-out"
  ],
  [
    "bars",
    "Barras",
    0.9,
    4,
    "display: block; width: .45rem; height: 2.8rem; background: #9be6ff; border-radius: 1rem;",
    "0%, 100% { transform: scaleY(.35); } 50% { transform: scaleY(1); }",
    "ease-in-out"
  ],
  [
    "pulse",
    "Pulso",
    1.35,
    0,
    "display: block; width: 3.5rem; aspect-ratio: 1; border-radius: 50%; background: #9be6ff;",
    "0%, 100% { transform: scale(.62); opacity: .45; } 50% { transform: scale(1); opacity: 1; }",
    "ease-in-out"
  ]
];
const style = document.querySelector("#style");
const speed = document.querySelector("#speed");
const preview = document.querySelector("#preview");
const code = document.querySelector("#code");
const rules = document.createElement("style");
document.head.append(rules);
const speedFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

function render() {
  const [id, label, base, parts, appearance, frames, timing] = styles.find(item => item[0] === style.value);
  const duration = Number((base / Number(speed.value)).toFixed(3));
  const name = "loader-" + id;
  const elements = "<span></span>".repeat(parts);
  const target = parts ? "." + name + " span" : "." + name;
  const delays = Array.from({ length: parts }, (_, i) =>
    target + ":nth-child(" + (i + 1) + ") { animation-delay: " + (-i * duration / parts).toFixed(3) + "s; }");
  const css = [
    parts ? "." + name + " { display: flex; align-items: center; gap: .45rem; }" : "",
    target + " { " + appearance + " animation: " + name + "-motion " + duration + "s " + timing + " infinite; }",
    ...delays,
    "@keyframes " + name + "-motion { " + frames + " }",
    "@media (prefers-reduced-motion: reduce) { " + target + " { animation: none; } }"
  ].filter(Boolean).join("\n");
  const html = '<div class="' + name + '" role="status" aria-label="Carregando">' + elements + '</div>';
  rules.textContent = css;
  preview.innerHTML = html;
  preview.firstElementChild.removeAttribute("role");
  preview.firstElementChild.setAttribute("aria-label", "Prévia: " + label);
  code.value = html + "\n\n<style>\n" + css + "\n</style>";
  document.querySelector("#speed-label").value = speedFormat.format(speed.value) + "×";
  document.querySelector("#status").textContent = "";
}
const pause = document.querySelector("#pause");
pause.addEventListener("click", () => {
  const paused = preview.classList.toggle("paused");
  pause.setAttribute("aria-pressed", String(paused));
  pause.textContent = paused ? "Retomar animação" : "Pausar animação";
});
document.querySelector("#copy").addEventListener("click", async () => {
  const status = document.querySelector("#status");
  try {
    await navigator.clipboard.writeText(code.value);
    status.textContent = "Código copiado.";
  } catch {
    code.focus();
    code.select();
    status.textContent = "Código selecionado. Use o comando de copiar do seu dispositivo.";
  }
});
style.addEventListener("change", render);
speed.addEventListener("input", render);
render();
