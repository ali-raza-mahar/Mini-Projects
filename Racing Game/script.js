let selectedColor="red", selectedRoad="city", selectedSpeed="normal";
let score=0, coins=0, level=1, speed=4, fuel=100;
let gameInterval, spawnInterval, fuelInterval, musicInterval;
let isPlaying=false, isPaused=false, soundOn=true, playerX=50;
const player=document.getElementById("player"), road=document.getElementById("road");

// CAR COLOUR - Hue se colour badlega
const carFilters={ red:"hue-rotate(0deg)", pink:"hue-rotate(300deg) saturate(2)", blue:"hue-rotate(200deg) saturate(1.5)", purple:"hue-rotate(260deg) saturate(1.8)", black:"grayscale(1) brightness(0.4)" };
const carNames={ red:"Red Taxi", pink:"Pink Taxi", blue:"Blue Taxi", purple:"Purple Taxi", black:"Black Taxi" };

function selectTab(id, btn){
  document.querySelectorAll(".tab").forEach(t=>t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  document.querySelectorAll(".opt").forEach(o=>o.classList.remove("active"));
  btn.classList.add("active"); clickSound();
}
function pickRoad(r, btn){
  selectedRoad=r;
  document.querySelectorAll(".road-btn").forEach(b=>b.classList.remove("active")); btn.classList.add("active");
  const prev=document.getElementById("roadPreview");
  if(r==="city"){ prev.className="road-preview city-preview"; prev.textContent="🏙️ CITY ROAD"; }
  if(r==="desert"){ prev.className="road-preview desert-preview"; prev.textContent="🏜️ DESERT ROAD"; }
  if(r==="night"){ prev.className="road-preview night-preview"; prev.textContent="🌙 NIGHT ROAD"; }
  clickSound();
}
function pickColor(c, btn){
  selectedColor=c;
  document.querySelectorAll(".car-opt").forEach(b=>b.classList.remove("active")); btn.classList.add("active");
  document.getElementById("previewCar").style.filter=carFilters[c];
  document.getElementById("bigCar").style.filter=carFilters[c];
  document.getElementById("previewText").textContent=carNames[c];
  clickSound();
}
function pickSpeed(s, btn){
  selectedSpeed=s;
  document.querySelectorAll(".speed-btn").forEach(b=>b.classList.remove("active")); btn.classList.add("active");
  document.getElementById("speedShow").textContent=s.toUpperCase(); clickSound();
}

// MUSIC - Tez Wala
let audioCtx;
function getCtx(){ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); if(audioCtx.state==='suspended') audioCtx.resume(); return audioCtx; }
function tone(freq,time,dur,type='square',vol=0.08){
  if(!soundOn) return;
  try{ const ctx=getCtx(); const o=ctx.createOscillator(); const g=ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(0.001,ctx.currentTime+time); g.gain.linearRampToValueAtTime(vol,ctx.currentTime+time+0.01); g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+time+dur); o.start(ctx.currentTime+time); o.stop(ctx.currentTime+time+dur+0.05); }catch(e){}
}
function clickSound(){ tone(900,0,0.08,'square',0.12); tone(1400,0.05,0.08,'square',0.10); }
function coinSound(){ tone(1318,0,0.10,'square',0.12); tone(1760,0.07,0.15,'square',0.12); }
function startSound(){ tone(523,0,0.12,'square',0.14); tone(659,0.1,0.12,'square',0.14); tone(784,0.2,0.12,'square',0.14); tone(1046,0.3,0.25,'square',0.16); }
function gameOverSound(){ tone(440,0,0.2,'square',0.14); tone(349,0.18,0.2,'square',0.14); tone(262,0.36,0.4,'square',0.14); }
let musicNotes=[523,659,784,1046,784,659,784,880,1046,880,784,659,523,659,784,1046];
let musicIndex=0;
function playMusic(){ clearInterval(musicInterval); musicInterval=setInterval(()=>{ if(!isPlaying||isPaused||!soundOn) return; tone(musicNotes[musicIndex%musicNotes.length],0,0.14,'square',0.05); musicIndex++; },150); }
function stopMusic(){ clearInterval(musicInterval); }

function show(id){ ["startScreen","gameScreen","gameOverScreen"].forEach(s=>document.getElementById(s).classList.add("hidden")); document.getElementById(id).classList.remove("hidden"); }
document.getElementById("startBtn").onclick=()=>{ clickSound(); startGame(); };
document.getElementById("playAgainBtn").onclick=()=>{ clickSound(); startGame(); };
document.getElementById("changeCarBtn").onclick=()=>{ clickSound(); show("startScreen"); };
document.getElementById("pauseBtn").onclick=(e)=>{ clickSound(); isPaused=!isPaused; e.target.textContent=isPaused?"▶️ Resume":"⏸️ Pause"; };
document.getElementById("soundBtn").onclick=(e)=>{ soundOn=!soundOn; e.target.textContent=soundOn?"🔊 Sound: ON":"🔇 Sound: OFF"; if(soundOn) clickSound(); };

function getBaseSpeed(){ if(selectedSpeed==="slow") return 3; if(selectedSpeed==="fast") return 7; return 4; }
function startGame(){
  score=0; coins=0; level=1; speed=getBaseSpeed(); fuel=100; playerX=50;
  document.getElementById("score").textContent=0; document.getElementById("coins").textContent=0; document.getElementById("level").textContent=1; document.getElementById("fuelBar").style.width="100%";
  document.getElementById("roadNameShow").textContent=selectedRoad.toUpperCase()+" ROAD";
  // ROAD APPLY - Yahi sab se bara fix hai
  if(selectedRoad==="city") road.style.background="#3a3a3a";
  if(selectedRoad==="desert") road.style.background="#c68a3d";
  if(selectedRoad==="night") road.style.background="#0a1a3a";
  // CAR COLOUR APPLY
  player.style.filter=carFilters[selectedColor];
  player.style.left="50%"; player.textContent="🚕";
  road.querySelectorAll(".enemy,.coin,.fuel").forEach(e=>e.remove());
  show("gameScreen"); isPlaying=true; isPaused=false;
  startSound(); playMusic();
  clearInterval(gameInterval); clearInterval(spawnInterval); clearInterval(fuelInterval);
  gameInterval=setInterval(moveObjects,30); spawnInterval=setInterval(spawn,850);
  fuelInterval=setInterval(()=>{ if(!isPaused){ fuel-=1.2; document.getElementById("fuelBar").style.width=fuel+"%"; if(fuel<=0) gameOver(); } },200);
}
const traffic=["🚛","🚜","🚎","🚚","🚐","🚙","🚌"];
function spawn(){
  if(!isPlaying||isPaused) return;
  const el=document.createElement("div");
  el.style.left=[12,42,72][Math.floor(Math.random()*3)]+"%"; el.style.top="-70px";
  const r=Math.random();
  if(r<0.62){ el.className="enemy"; el.textContent=traffic[Math.floor(Math.random()*traffic.length)]; }
  else if(r<0.86){ el.className="coin"; el.textContent="$"; }
  else { el.className="fuel"; el.textContent="⛽"; }
  road.appendChild(el);
}
function moveObjects(){
  if(!isPlaying||isPaused) return;
  score+=1; if(score%500===0){ level++; speed+=1; document.getElementById("level").textContent=level; }
  document.getElementById("score").textContent=score;
  const pRect=player.getBoundingClientRect();
  road.querySelectorAll(".enemy,.coin,.fuel").forEach(el=>{
    let top=parseInt(el.style.top)+speed+2; el.style.top=top+"px";
    if(top>430){ el.remove(); return; }
    const rect=el.getBoundingClientRect();
    const crash=!(pRect.right<rect.left+8||pRect.left>rect.right-8||pRect.bottom<rect.top+8||pRect.top>rect.bottom-8);
    if(crash){
      if(el.classList.contains("enemy")) gameOver();
      if(el.classList.contains("coin")){ coinSound(); coins++; document.getElementById("coins").textContent=coins; el.remove(); }
      if(el.classList.contains("fuel")){ coinSound(); fuel=Math.min(100,fuel+30); document.getElementById("fuelBar").style.width=fuel+"%"; el.remove(); }
    }
  });
}
function gameOver(){
  if(!isPlaying) return; isPlaying=false;
  clearInterval(gameInterval); clearInterval(spawnInterval); clearInterval(fuelInterval); stopMusic(); gameOverSound();
  let high=parseInt(localStorage.getItem("aleezaHigh")||0);
  if(score>high){ high=score; localStorage.setItem("aleezaHigh",high); }
  document.getElementById("finalScore").textContent=score; document.getElementById("finalCoins").textContent=coins; document.getElementById("finalHigh").textContent=high; document.getElementById("highScoreText").textContent=high;
  show("gameOverScreen");
}
function move(dir){
  if(dir==="left") playerX=Math.max(8,playerX-12);
  if(dir==="right") playerX=Math.min(82,playerX+12);
  if(dir==="up") speed=Math.min(12,speed+1);
  if(dir==="down") speed=Math.max(2,speed-1);
  player.style.left=playerX+"%";
}
document.addEventListener("keydown",e=>{ if(e.key==="ArrowLeft") move("left"); if(e.key==="ArrowRight") move("right"); if(e.key==="ArrowUp") move("up"); if(e.key==="ArrowDown") move("down"); });
document.getElementById("leftBtn").onclick=()=>{ clickSound(); move("left"); };
document.getElementById("rightBtn").onclick=()=>{ clickSound(); move("right"); };
document.getElementById("upBtn").onclick=()=>{ clickSound(); move("up"); };
document.getElementById("downBtn").onclick=()=>{ clickSound(); move("down"); };
document.getElementById("highScoreText").textContent=localStorage.getItem("aleezaHigh")||0;
