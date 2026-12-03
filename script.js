(() => {
  "use strict";
  const canvas = document.getElementById("fishCanvas");
  const ctx = canvas.getContext("2d");
  const frame = document.getElementById("tankFrame");
  const feedButton = document.getElementById("feedButton");
  const pauseButton = document.getElementById("pauseButton");
  const fullscreenButton = document.getElementById("fullscreenButton");
  const playButton = document.getElementById("playButton");
  const soundToggle = document.getElementById("soundToggle");
  const toast = document.getElementById("toast");
  const feedCountEl = document.getElementById("feedCount");
  const fishCountEl = document.getElementById("fishCount");
  const hint = document.getElementById("controlHint");
  const tankMessage = document.getElementById("tankMessage");

  let width=0,height=0,dpr=1,paused=false,soundOn=false,foodCount=0,lastTime=0,toastTimer;
  const pointer={x:0,y:0,active:false};
  const fish=[],bubbles=[],foods=[],plants=[];
  const colors=["#ff9d62","#ffd36e","#70d9d2","#f5f1d5","#82b9ed","#f28ca8","#a7dc8b"];
  const rand=(a,b)=>a+Math.random()*(b-a);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  function resize(){
    const rect=frame.getBoundingClientRect();
    width=rect.width;height=rect.height;dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!pointer.active){pointer.x=width*.5;pointer.y=height*.45;}
    plants.length=0;
    for(let i=0;i<Math.ceil(width/28);i++) plants.push({x:i*28+rand(-8,8),h:rand(35,100),phase:rand(0,6),w:rand(5,11)});
  }
  function makeFish(i){
    const size=rand(12,24);
    return {x:rand(0,width||800),y:rand(height*.18,height*.82),vx:rand(-.5,.5),vy:rand(-.25,.25),size,color:colors[i%colors.length],phase:rand(0,7),speed:rand(.55,1.2),turn:Math.random()<.5?-1:1,kind:i%5, wander:rand(0,Math.PI*2)};
  }
  function init(){
    for(let i=0;i<18;i++)fish.push(makeFish(i));
    for(let i=0;i<34;i++)bubbles.push({x:rand(0,width),y:rand(0,height),r:rand(1,4),speed:rand(.25,.9),drift:rand(-.3,.3),alpha:rand(.12,.45)});
    fishCountEl.textContent=fish.length;
    resize();
  }
  function drawBackground(t){
    const g=ctx.createLinearGradient(0,0,0,height);
    g.addColorStop(0,"#0b5b78");g.addColorStop(.42,"#08718a");g.addColorStop(1,"#052d50");
    ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
    // Soft underwater light shafts
    ctx.save();ctx.globalAlpha=.075;
    for(let i=0;i<7;i++){
      const x=(i*width/5.2+Math.sin(t*.00025+i)*25)%width;
      ctx.fillStyle="#b7f8e8";ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+42,0);ctx.lineTo(x+155,height);ctx.lineTo(x+45,height);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    // distant reef silhouettes
    ctx.fillStyle="#0b5967";ctx.globalAlpha=.42;ctx.beginPath();ctx.moveTo(0,height);
    for(let x=0;x<=width;x+=25)ctx.lineTo(x,height*.86+Math.sin(x*.018)*12+Math.cos(x*.041)*8);
    ctx.lineTo(width,height);ctx.fill();ctx.globalAlpha=1;
    const floor=ctx.createLinearGradient(0,height*.83,0,height);floor.addColorStop(0,"#0b665f");floor.addColorStop(1,"#073b4a");
    ctx.fillStyle=floor;ctx.fillRect(0,height*.88,width,height*.12);
  }
  function drawPlant(p,t){
    ctx.save();ctx.translate(p.x,height+5);ctx.strokeStyle="#278c72";ctx.lineWidth=p.w;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.sin(t*.001+p.phase)*18,-p.h*.45,Math.sin(t*.0012+p.phase)*10,-p.h);ctx.stroke();
    ctx.strokeStyle="#43a985";ctx.lineWidth=p.w*.48;
    ctx.beginPath();ctx.moveTo(0,-p.h*.25);ctx.quadraticCurveTo(-20,-p.h*.5,-14,-p.h*.72);ctx.stroke();
    ctx.beginPath();ctx.moveTo(2,-p.h*.55);ctx.quadraticCurveTo(19,-p.h*.73,17,-p.h*.9);ctx.stroke();
    ctx.restore();
  }
  function drawBubble(b){
    ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.strokeStyle=`rgba(194,246,245,${b.alpha})`;ctx.lineWidth=1;ctx.stroke();
    ctx.beginPath();ctx.arc(b.x-b.r*.3,b.y-b.r*.35,Math.max(.5,b.r*.2),0,Math.PI*2);ctx.fillStyle=`rgba(255,255,255,${b.alpha*.7})`;ctx.fill();
  }
  function drawFish(f,t){
    const bob=Math.sin(t*.002+f.phase)*2.8;
    const dir=f.vx>=0?1:-1;
    ctx.save();ctx.translate(f.x,f.y+bob);ctx.scale(dir,1);
    const s=f.size;
    // tail
    ctx.fillStyle=f.color;ctx.beginPath();ctx.moveTo(-s*.65,0);ctx.lineTo(-s*1.35,-s*.55*Math.sin(t*.012+f.phase));ctx.lineTo(-s*1.35,s*.55*Math.sin(t*.012+f.phase));ctx.closePath();ctx.fill();
    // dorsal fin
    ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(-s*.35,-s*.28);ctx.quadraticCurveTo(0,-s*.9,s*.45,-s*.28);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    // body
    const grad=ctx.createLinearGradient(0,-s*.55,0,s*.55);grad.addColorStop(0,"#ffffff55");grad.addColorStop(.35,f.color);grad.addColorStop(1,"#07374c55");
    ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(0,0,s*.88,s*.49,0,0,Math.PI*2);ctx.fill();
    // clownfish stripes / species variation
    if(f.kind===0||f.kind===5){ctx.strokeStyle="#fff5df";ctx.lineWidth=Math.max(2,s*.15);ctx.beginPath();ctx.moveTo(-s*.25,-s*.43);ctx.lineTo(-s*.25,s*.43);ctx.stroke();ctx.beginPath();ctx.moveTo(s*.35,-s*.38);ctx.lineTo(s*.35,s*.38);ctx.stroke();}
    else if(f.kind===1){ctx.fillStyle="#eaf7e7aa";ctx.beginPath();ctx.ellipse(-s*.1,0,s*.12,s*.38,0,0,Math.PI*2);ctx.fill();}
    // eye
    ctx.fillStyle="#06283a";ctx.beginPath();ctx.arc(s*.55,-s*.1,Math.max(1.5,s*.075),0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(s*.57,-s*.13,Math.max(.6,s*.027),0,Math.PI*2);ctx.fill();
    // fin
    ctx.fillStyle="#ffffff55";ctx.beginPath();ctx.moveTo(-s*.1,s*.1);ctx.quadraticCurveTo(s*.12,s*.65,s*.42,s*.2);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  function addFood(x,y){
    foods.push({x,y,vy:0,life:520,age:0,r:4});
    foodCount++;feedCountEl.textContent=foodCount;
    showToast("Makanan dijatuhkan. Lihat ikan mendekat!");playBubble();
  }
  function drawFood(food){
    ctx.save();ctx.shadowColor="#ffd88b";ctx.shadowBlur=12;ctx.fillStyle="#ffd88b";ctx.beginPath();ctx.arc(food.x,food.y,food.r,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.strokeStyle="#ffe8b7aa";ctx.beginPath();ctx.arc(food.x,food.y,food.r+5+Math.sin(food.age*.15)*2,0,Math.PI*2);ctx.stroke();
  }
  function update(dt,t){
    const step=Math.min(dt/16.67,2.2);
    fish.forEach((f,i)=>{
      let tx=width*(.12+.76*((i%6)/5)),ty=height*(.22+.58*(Math.floor(i/6)/2));
      if(pointer.active){tx=pointer.x+Math.sin(f.phase+i)*32;ty=pointer.y+Math.cos(f.phase+i)*24;}
      let targetFood=null;
      if(foods.length){targetFood=foods.reduce((best,a)=>Math.hypot(a.x-f.x,a.y-f.y)<Math.hypot(best.x-f.x,best.y-f.y)?a:best,foods[0]);if(Math.hypot(targetFood.x-f.x,targetFood.y-f.y)<230){tx=targetFood.x;ty=targetFood.y;}}
      else if(!pointer.active){tx+=Math.sin(t*.0004+f.wander)*90;ty+=Math.cos(t*.00035+f.wander)*42;}
      const dx=tx-f.x,dy=ty-f.y,dist=Math.hypot(dx,dy)||1;
      const desired=f.speed*(pointer.active?1.3:.7);
      f.vx+=(dx/dist*desired-f.vx)*.018*step;
      f.vy+=(dy/dist*desired-f.vy)*.018*step;
      f.vy+=Math.sin(t*.001+f.phase)*.006*step;
      f.x+=f.vx*step;f.y+=f.vy*step;
      if(f.x<-50)f.x=width+40;if(f.x>width+50)f.x=-40;
      f.y=clamp(f.y,height*.12,height*.88);
      if(targetFood&&Math.hypot(targetFood.x-f.x,targetFood.y-f.y)<f.size+targetFood.r+5)targetFood.life=0;
    });
    bubbles.forEach(b=>{b.y-=b.speed*step;b.x+=Math.sin(t*.001+b.r)*b.drift*step;if(b.y<-10){b.y=height+10;b.x=rand(0,width);}});
    foods.forEach(f=>{f.age+=step;f.y+=Math.sin(f.age*.1)*.18;f.life-=step;});
    for(let i=foods.length-1;i>=0;i--)if(foods[i].life<=0)foods.splice(i,1);
  }
  function render(t){
    if(!paused){const dt=lastTime?Math.min(t-lastTime,40):16;update(dt,t);}lastTime=t;
    drawBackground(t);
    // ambient light ripples
    ctx.save();ctx.globalAlpha=.08;ctx.strokeStyle="#c6fff0";for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((i*width/4+Math.sin(t*.0003+i)*20),height*.25+i*height*.12,80+Math.sin(t*.001+i)*20,5,0,0,Math.PI*2);ctx.stroke();}ctx.restore();
    bubbles.forEach(drawBubble);
    plants.forEach(p=>drawPlant(p,t));
    foods.forEach(drawFood);
    fish.forEach(f=>drawFish(f,t));
    if(pointer.active){ctx.beginPath();ctx.arc(pointer.x,pointer.y,11+Math.sin(t*.006)*2,0,Math.PI*2);ctx.strokeStyle="#b9f7e6aa";ctx.lineWidth=1;ctx.stroke();}
    requestAnimationFrame(render);
  }
  function setPointer(e){
    const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=true;
    hint.textContent="Ikan sedang mengikuti arahmu";tankMessage.textContent="Bagus! Ikan-ikan sedang mendekat.";
  }
  let audioCtx=null;
  function playBubble(){
    if(!soundOn)return;
    try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.setValueAtTime(600,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(240,audioCtx.currentTime+.16);g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.18);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.19);}catch(e){}
  }
  function showToast(msg){toast.textContent=msg;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);}
  canvas.addEventListener("pointermove",setPointer);
  canvas.addEventListener("pointerdown",e=>{setPointer(e);addFood(pointer.x,pointer.y);});
  canvas.addEventListener("pointerleave",()=>{pointer.active=false;hint.textContent="Gerakkan kursor untuk memandu ikan";tankMessage.textContent="Gerakkan mouse atau sentuh layar untuk mengajak ikan berenang.";});
  feedButton.addEventListener("click",()=>addFood(rand(width*.25,width*.75),height*.2));
  pauseButton.addEventListener("click",()=>{paused=!paused;pauseButton.textContent=paused?"▶":"Ⅱ";pauseButton.title=paused?"Lanjutkan animasi":"Jeda animasi";showToast(paused?"Akuarium dijeda":"Akuarium berjalan kembali");});
  fullscreenButton.addEventListener("click",async()=>{try{if(!document.fullscreenElement)await frame.requestFullscreen();else await document.exitFullscreen();}catch(e){showToast("Mode layar penuh tidak tersedia di browser ini.");}});
  soundToggle.addEventListener("click",()=>{soundOn=!soundOn;soundToggle.style.color=soundOn?"#83ded6":"#c4e0e3";showToast(soundOn?"Efek suara aktif":"Efek suara nonaktif");if(soundOn)playBubble();});
  playButton.addEventListener("click",()=>{frame.scrollIntoView({behavior:"smooth",block:"center"});showToast("Selamat menjelajah! Sentuh area akuarium.");});
  window.addEventListener("resize",resize,{passive:true});
  document.getElementById("year").textContent=new Date().getFullYear();
  init();requestAnimationFrame(render);
})();