const tunnel = document.querySelector("#tunnel");
const ctx = tunnel.getContext("2d");
const vortex = document.querySelector("#vortex");
const gl = vortex.getContext("webgl2",{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
const vortexVertex = `#version 300 es
in vec2 a_position;
void main(){ gl_Position=vec4(a_position,0.0,1.0); }
`;
const vortexFragment = `#version 300 es
precision highp float;
out vec4 outputColor;
uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_time;
uniform float u_warp;
uniform vec3 u_beam;
float shell(vec2 p, float shift){
  float r=length(p)+0.032;
  float a=atan(p.y,p.x);
  float z=1.0/r;
  float rib=pow(0.5+0.5*sin(a*9.0+z*1.27-u_time*0.9+shift),6.0);
  float arc=pow(0.5+0.5*cos(z*2.6+u_time*1.25+a*2.0),5.0);
  return (rib*0.12+arc*rib*0.16)*smoothstep(0.035,0.23,r)*(1.0-smoothstep(0.25,1.35,r));
}
void main(){
  vec2 p=(gl_FragCoord.xy-u_resolution*u_center)/min(u_resolution.x,u_resolution.y);
  float split=.0008*u_warp+length(p)*.009*u_warp/10.0;
  float r=shell(p+vec2(split,0.0),0.09);
  float g=shell(p,0.0);
  float b=shell(p-vec2(split,0.0),-0.09);
  vec3 plasma=vec3(r,g,b)*(0.53+0.47*u_beam);
  float halo=exp(-length(p)*3.2)*0.045;
  float volume=exp(-abs(length(p)-0.105)*14.0)*(.055+.03*sin(u_time*2.6+atan(p.y,p.x)*5.0));
  plasma+=vec3(.76,.25,.83)*volume;
  outputColor=vec4(vec3(0.008,0.008,0.016)+plasma+vec3(0.9,0.1,0.62)*halo,1.0);
}
`;
let shader = makeVortex();
function makeVortex(){
  if(!gl) return null;
  const program=gl.createProgram();
  const stages=[];
  for(const [type,source] of [[gl.VERTEX_SHADER,vortexVertex],[gl.FRAGMENT_SHADER,vortexFragment]]){
    const stage=gl.createShader(type);
    if(!stage) return null;
    stages.push(stage);
    gl.shaderSource(stage,source);
    gl.compileShader(stage);
    if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS)){
      stages.forEach(item=>gl.deleteShader(item));
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program,stage);
  }
  gl.linkProgram(program);
  stages.forEach(stage=>gl.deleteShader(stage));
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,"a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  return Object.fromEntries(["resolution","center","time","warp","beam"].map(key=>[key,gl.getUniformLocation(program,"u_"+key)]));
}
vortex.addEventListener("webglcontextlost",event=>{event.preventDefault();shader=null;refresh();});
vortex.addEventListener("webglcontextrestored",()=>{shader=makeVortex();refresh();});
const warp = document.querySelector("#warp");
const density = document.querySelector("#density");
const beam = document.querySelector("#beam");
const tunnelPause = document.querySelector("#tunnel-pause");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hold=document.querySelector("#hold-warp");
const flash=document.querySelector(".jump-flash");
let holding=false;
let charge=0;
let jump=0;
let flashAnimation;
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
let phase=0;
let speed=1.5;
const doppler=document.querySelector("#doppler");
let lastReadout=0;
function beamRGB(){
  const hex=beam.value;
  return [1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)/255);
}
function drawVortex(seconds){
  phase=(phase+seconds*(.6+speed*.33))%5000;
  if(shader){
    gl.uniform2f(shader.resolution,vortex.width,vortex.height);
    gl.uniform2f(shader.center,center.x,1-center.y);
    gl.uniform1f(shader.time,phase);
    gl.uniform1f(shader.warp,speed);
    gl.uniform3fv(shader.beam,beamRGB());
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    return;
  }
  const cx=width*center.x;
  const cy=height*center.y;
  const size=Math.min(width,height)*.62;
  ctx.fillStyle="#020204";
  ctx.fillRect(0,0,width,height);
  ctx.lineWidth=1.25;
  for(let i=0;i<13;i++){
    const p=((i/13+phase*.045)%1);
    const r=8+p*p*size;
    ctx.globalAlpha=.37*(1-p);
    ctx.strokeStyle=i%2===0?beam.value:"#ec4899";
    ctx.beginPath();
    ctx.ellipse(cx,cy,r,r*.69,phase*.14+p*2,0,Math.PI*1.82);
    ctx.stroke();
  }
  ctx.globalAlpha=1;
}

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
  vortex.width = Math.max(1,Math.round(width * Math.min(dpr,1.15)));
  vortex.height = Math.max(1,Math.round(height * Math.min(dpr,1.15)));
  gl?.viewport(0,0,vortex.width,vortex.height);
  tunnel.width = Math.round(width * dpr);
  tunnel.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  refresh();
}
function renderTunnel(seconds) {
  if (!ctx || !width || !height) return;
  const base=Number(warp.value);
  charge=Math.max(0,Math.min(1,charge+seconds*(holding?.62:-.91)));
  jump=Math.max(0,jump-seconds*1.7);
  const target=base+(10-base)*charge;
  speed += (target-speed) * (seconds ? 1-Math.pow(.014,seconds) : 1);
  const visualCharge=reduced.matches?0:charge;
  hold.style.setProperty("--charge",charge*100+"%");
  const blend = reduced.matches || paused ? 1 : 1 - Math.pow(.002, seconds);
  center.x += (targetCenter.x - center.x) * blend;
  center.y += (targetCenter.y - center.y) * blend;
  const cx = width * center.x;
  const cy = height * center.y;
  const focus = Math.min(width, height) * (.72 - .25*visualCharge + jump*.15);
  ctx.clearRect(0,0,width,height);
  drawVortex(seconds);
  const shift=(speed-1)/9;
  const now=performance.now();
  if(now-lastReadout>115 || !seconds){
    doppler.value="DESVIO "+shift.toFixed(2).replace(".",",");
    lastReadout=now;
    window.studio.tune(target,speed);
  }
  const streak = reduced.matches ? 0 : 28 + speed * 30 + visualCharge*175 + jump*210;
  const [red,green,blue]=beamRGB();
  const dopplerRGB=`rgb(${255*(red*(1-shift*.5)+shift*.16)},${255*(green*(1-shift*.45)+shift*.22)},${255*(blue*(1-shift*.32)+shift*.32)})`;
  const bins=Array.from({length:9},()=>[]);
  for (const star of stars) {
    star.z -= seconds * (105 + speed * 145 + jump*470);
    if(star.z<near)spawn(star);
    const scale=focus/star.z;
    const x=cx+star.x*scale;
    const y=cy+star.y*scale;
    if(x<0||x>width||y<0||y>height){if(seconds)spawn(star);continue;}
    const tailScale=focus/(star.z+streak);
    const depth=1-star.z/far;
    const hue=star.tint<.19?0:star.tint>.69?1:2;
    const bin=Math.max(0,Math.min(2,Math.floor(depth*3)));
    bins[hue*3+bin].push([x,y,cx+star.x*tailScale,cy+star.y*tailScale]);
  }
  for(const [i,group] of bins.entries()){
    if(!group.length)continue;
    const depth=i%3;
    const color=["#ec4899",dopplerRGB,beam.value][Math.floor(i/3)];
    ctx.globalAlpha=.29+depth*.24;
    ctx.lineWidth=.55+depth*(.55+visualCharge*.55);
    ctx.lineCap="round";
    ctx.fillStyle=color;
    ctx.strokeStyle=color;
    ctx.beginPath();
    for(const [x,y,tx,ty] of group){
      if(streak){ctx.moveTo(tx,ty);ctx.lineTo(x,y);}
      else{ctx.moveTo(x+.8,y);ctx.arc(x,y,.8,0,Math.PI*2);}
    }
    if(streak)ctx.stroke();else ctx.fill();
    if(streak&&depth===2&&speed>2){
      ctx.globalAlpha=.22+visualCharge*.14;
      ctx.strokeStyle=i<3?"#00f0ff":"#ec4899";
      ctx.beginPath();
      for(const [x,y,tx,ty] of group){
        const edge=Math.max(0,Math.abs(x-width/2)/(width/2)-.37);
        const split=edge*(2+visualCharge*8);
        ctx.moveTo(tx-split,ty+split);
        ctx.lineTo(x-split,y+split);
      }
      ctx.stroke();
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
  return Boolean(ctx && (inView||holding) && !document.hidden && (!paused||holding) && !reduced.matches);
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
let touchId;
tunnel.addEventListener("pointermove", event => { if (event.pointerType !== "touch" || event.pointerId===touchId) steer(event); });
tunnel.addEventListener("pointerdown",event=>{
  if(event.pointerType==="touch") touchId=event.pointerId;
  steer(event);
});
for(const name of ["pointercancel","pointerup"]) tunnel.addEventListener(name,event=>{if(event.pointerId===touchId)touchId=undefined;});
tunnel.addEventListener("pointerleave", () => { targetCenter.x = targetCenter.y = .5; refresh(); });
new ResizeObserver(resizeTunnel).observe(tunnel);
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; refresh(); }).observe(tunnel);
function startHold(){
  if(holding||document.hidden)return;
  holding=true;
  hold.setAttribute("aria-pressed","true");
  if(reduced.matches){
    charge=1;
    doppler.value="DOBRA ATIVA";
    window.studio.tune(10,10);
  }
  refresh();
}
function endHold(withFlash=true){
  if(!holding)return;
  holding=false;
  hold.setAttribute("aria-pressed","false");
  if(withFlash&&!reduced.matches&&!document.hidden){
    jump=.9;
    flashAnimation?.cancel();
    flashAnimation=flash.animate([{opacity:0},{opacity:.44,offset:.24},{opacity:.06,offset:.66},{opacity:0}],{duration:360,easing:"ease-out"});
    window.studio.play(6);
  }
  if(reduced.matches||!withFlash){
    charge=jump=0;
    window.studio.tune(Number(warp.value));
  }
  refresh();
}
let warpPointer;
hold.addEventListener("pointerdown",event=>{
  if(event.button!==0||warpPointer!==undefined)return;
  warpPointer=event.pointerId;
  hold.setPointerCapture?.(event.pointerId);
  startHold();
});
for(const type of ["pointerup","pointercancel","lostpointercapture"])hold.addEventListener(type,event=>{
  if(event.pointerId!==warpPointer)return;
  warpPointer=undefined;
  endHold(type==="pointerup");
});
hold.addEventListener("keydown",event=>{
  if(event.key!==" "&&event.key!=="Enter")return;
  event.preventDefault();
  if(!event.repeat)startHold();
});
hold.addEventListener("keyup",event=>{
  if(event.key!==" "&&event.key!=="Enter")return;
  event.preventDefault();
  endHold();
});
hold.addEventListener("blur",()=>endHold(false));
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){warpPointer=undefined;endHold(false);flashAnimation?.cancel();charge=jump=0;}
  refresh();
});
reduced.addEventListener("change",()=>{endHold(false);pauseLabel();});
settings();
resizeTunnel();
pauseLabel();
