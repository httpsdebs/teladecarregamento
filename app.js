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

const tunnel = document.querySelector("#tunnel");
const ctx = tunnel.getContext("2d");
const warp = document.querySelector("#warp");
const density = document.querySelector("#density");
const beam = document.querySelector("#beam");
const tunnelPause = document.querySelector("#tunnel-pause");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const far = 1100;
const near = 42;
const stars = [];
const targetCenter = { x:.5, y:.5 };
const center = { x:.5, y:.5 };
let width = 0;
let height = 0;
let lastFrame = 0;
let animation = 0;
let paused = false;
let inView = false;

function spawn(star, initial = false) {
  const angle = Math.random() * Math.PI * 2;
  const spread = 30 + Math.sqrt(Math.random()) * 620;
  star.x = Math.cos(angle) * spread;
  star.y = Math.sin(angle) * spread;
  star.z = initial ? near + Math.random() * (far - near) : far;
  star.tint = Math.random();
  star.size = .55 + Math.random() * 1.4;
}
function adjustDensity() {
  const amount = Number(density.value);
  while (stars.length < amount) {
    const star = {};
    spawn(star, true);
    stars.push(star);
  }
  stars.length = amount;
}
function resizeTunnel() {
  if (!ctx) return;
  const box = tunnel.getBoundingClientRect();
  width = box.width;
  height = box.height;
  const dpr = Math.min(devicePixelRatio || 1, 1.65);
  tunnel.width = Math.round(width * dpr);
  tunnel.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  refresh();
}
function renderTunnel(seconds) {
  if (!ctx || !width || !height) return;
  const speed = Number(warp.value);
  const blend = reduced.matches || paused ? 1 : 1 - Math.pow(.002, seconds);
  center.x += (targetCenter.x - center.x) * blend;
  center.y += (targetCenter.y - center.y) * blend;
  const cx = width * center.x;
  const cy = height * center.y;
  const focus = Math.min(width, height) * .72;
  ctx.fillStyle = "#030305";
  ctx.fillRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * .62);
  glow.addColorStop(0, "#21134d80");
  glow.addColorStop(1, "#03030500");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  const streak = reduced.matches ? 0 : 25 + speed * 36;
  for (const star of stars) {
    star.z -= seconds * (105 + speed * 145);
    if (star.z < near) spawn(star);
    const scale = focus / star.z;
    const x = cx + star.x * scale;
    const y = cy + star.y * scale;
    if (x < -width * .4 || x > width * 1.4 || y < -height * .4 || y > height * 1.4) {
      if (seconds) spawn(star);
      continue;
    }
    const tailScale = focus / (star.z + streak);
    const tailX = cx + star.x * tailScale;
    const tailY = cy + star.y * tailScale;
    const depth = 1 - star.z / far;
    const color = star.tint < .22 ? "#8b5cf6" : beam.value;
    ctx.globalAlpha = .24 + depth * .72;
    ctx.lineWidth = Math.min(3.6, star.size * (1 + depth));
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    if (streak) {
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(.6, ctx.lineWidth / 2), 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
function loop(time) {
  animation = 0;
  const delta = lastFrame ? Math.min(.04, (time - lastFrame) / 1000) : 0;
  lastFrame = time;
  renderTunnel(delta);
  if (shouldAnimate()) animation = requestAnimationFrame(loop);
}
function shouldAnimate() {
  return Boolean(ctx && inView && !document.hidden && !paused && !reduced.matches);
}
function refresh() {
  if (shouldAnimate()) {
    if (!animation) {
      lastFrame = 0;
      animation = requestAnimationFrame(loop);
    }
  } else {
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    lastFrame = 0;
    renderTunnel(0);
  }
}
function settings() {
  adjustDensity();
  document.querySelector("#warp-value").value = new Intl.NumberFormat("pt-BR").format(warp.value) + "×";
  document.querySelector("#density-value").value = density.value + " estrelas";
  refresh();
}
for (const control of [warp, density, beam]) control.addEventListener("input", settings);
function pauseLabel() {
  tunnelPause.disabled = reduced.matches;
  tunnelPause.setAttribute("aria-pressed", String(paused || reduced.matches));
  tunnelPause.textContent = reduced.matches ? "Movimento reduzido" : paused ? "Retomar túnel" : "Pausar túnel";
  refresh();
}
tunnelPause.addEventListener("click", () => { paused = !paused; pauseLabel(); });
function steer(event) {
  const rect = tunnel.getBoundingClientRect();
  targetCenter.x = .5 + ((event.clientX - rect.left) / rect.width - .5) * .45;
  targetCenter.y = .5 + ((event.clientY - rect.top) / rect.height - .5) * .45;
  if (!shouldAnimate()) renderTunnel(0);
}
tunnel.addEventListener("pointermove", event => { if (event.pointerType !== "touch") steer(event); });
tunnel.addEventListener("pointerdown", steer);
tunnel.addEventListener("pointerleave", () => { targetCenter.x = targetCenter.y = .5; refresh(); });
new ResizeObserver(resizeTunnel).observe(tunnel);
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; refresh(); }).observe(tunnel);
document.addEventListener("visibilitychange", refresh);
reduced.addEventListener("change", pauseLabel);
settings();
resizeTunnel();
pauseLabel();
