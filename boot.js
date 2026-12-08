(() => {
  const dialog=document.querySelector("#boot");
  const title=document.querySelector("#boot-title");
  const visual=document.querySelector("#boot-visual");
  const meter=document.querySelector("#boot-meter");
  const result=document.querySelector("#boot-value");
  const log=document.querySelector("#boot-log");
  const restart=document.querySelector("#boot-restart");
  const motion=window.studio.motion;
  let kind,elapsed=0,previous=0,frame=0,logIndex=0,context;
  const steps=[
    [0,"Inicializando console"],
    [18,"Configurando renderização"],
    [42,"Montando a interface"],
    [68,"Calibrando a animação"],
    [89,"Verificando controles"],
    [100,"Inicialização concluída"]
  ];
  const beams=Array.from({length:85},(_,i)=>({angle:(i*97%89)/89*Math.PI*2,phase:(i*43%91)/91}));
  function reset() {
    elapsed=previous=0;
    logIndex=0;
    meter.value=0;
    result.value="0%";
    log.replaceChildren();
    restart.hidden=true;
    title.textContent=kind==="tunnel"?"Inicialização hiperespacial":"Inicialização do loader";
    visual.replaceChildren();
    context=undefined;
    if(kind==="tunnel"){
      const canvas=document.createElement("canvas");
      canvas.width=700;
      canvas.height=292;
      visual.append(canvas);
      context=canvas.getContext("2d");
    }else{
      visual.innerHTML=window.bootLoader();
      visual.firstElementChild.removeAttribute("role");
    }
    paint(0);
  }
  function paint(progress) {
    if(context){
      const t=motion.matches?.24:progress/100;
      context.fillStyle="#080614";
      context.fillRect(0,0,700,292);
      context.lineWidth=1.35;
      for(const [index,beam] of beams.entries()){
        const r=((beam.phase+t*1.6)%1)**2*440;
        const x=Math.cos(beam.angle),y=Math.sin(beam.angle)*.62;
        const tail=Math.max(2,r-(motion.matches?6:10+t*70));
        context.strokeStyle=index%4===0?"#ec4899":"#00f0ff";
        context.globalAlpha=.2+r/530;
        context.beginPath();
        context.moveTo(350+x*tail,146+y*tail);
        context.lineTo(350+x*r,146+y*r);
        context.stroke();
      }
      context.globalAlpha=1;
    }
    while(logIndex<steps.length&&progress>=steps[logIndex][0]){
      const line=document.createElement("li");
      line.textContent=steps[logIndex][1];
      log.append(line);
      logIndex++;
    }
  }
  function tick(now) {
    frame=0;
    if(document.hidden||!dialog.open)return;
    if(previous)elapsed+=Math.min(80,now-previous);
    previous=now;
    const progress=Math.min(100,Math.floor(elapsed/45));
    if(progress!==Number(meter.value)){
      meter.value=progress;
      result.value=progress+"%";
      paint(progress);
    }
    if(progress>=100){restart.hidden=false;window.studio.play(5);return;}
    schedule();
  }
  function schedule(){
    if(!frame&&dialog.open&&!document.hidden&&elapsed<4500)frame=requestAnimationFrame(tick);
  }
  function stop() {
    if(frame)cancelAnimationFrame(frame);
    frame=previous=0;
  }
  for(const button of document.querySelectorAll("[data-boot]"))button.addEventListener("click",()=>{
    if(dialog.open)return;
    kind=button.dataset.boot;
    reset();
    dialog.showModal();
    schedule();
  });
  restart.addEventListener("click",()=>{stop();reset();schedule();dialog.querySelector("form button").focus();});
  dialog.addEventListener("close",()=>{stop();visual.replaceChildren();});
  document.addEventListener("visibilitychange",()=>{
    dialog.classList.toggle("background-tab",document.hidden);
    if(document.hidden)stop();else schedule();
  });
})();
