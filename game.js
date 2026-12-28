(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const screens = { home: $('#homeScreen'), shelter: $('#shelterScreen'), game: $('#gameScreen') };
  const palette = ['🐈','🐈‍⬛','🐱','🐈','🐈‍⬛','🐱'];
  const names = ['Miel','Nube','Canela','Luna','Copito','Trufa','Mora','Chispa','Manchitas','Sol'];
  const saveKey = 'rescateMichi_v1';
  let state;
  try { state = JSON.parse(localStorage.getItem(saveKey)); } catch (_) { state = null; }
  if (!state || !Array.isArray(state.cats)) state = { coins: 24, cats: [], nextName: 0 };
  state.coins = Math.max(0, Number(state.coins) || 0);
  state.nextName = Number(state.nextName) || state.cats.length;
  state.cats.forEach((cat, i) => { cat.emoji ||= palette[i % palette.length]; cat.pets ||= 0; });
  let selectedCat = 0, toastTimer, muted = false;
  function save() { localStorage.setItem(saveKey, JSON.stringify(state)); }
  function toast(message) {
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }
  function showScreen(which) {
    Object.entries(screens).forEach(([key, el]) => el.classList.toggle('active', key === which));
    if (which === 'shelter') renderShelter();
    if (which === 'home' || which === 'shelter') { updateWallet(); audio.setMode('calm'); }
  }
  function updateWallet() {
    $('#coinCount').textContent = state.coins;
    $('#heartCount').textContent = state.cats.length;
    $('#shelterCoinCount').textContent = state.coins;
    $('#shelterHeartCount').textContent = state.cats.length;
    $('#homeCatCount').textContent = state.cats.length;
  }
  function catMood(cat) {
    const average = (cat.hunger + cat.clean + cat.health) / 3;
    return average > 75 ? 'Feliz y ronroneando' : average > 45 ? 'Mejorando poquito a poco' : 'Necesita muchos mimos';
  }
  function renderShelter() {
    updateWallet();
    const list = $('#catList');
    $('#railCount').textContent = state.cats.length;
    if (!state.cats.length) {
      list.innerHTML = '<div class="rail-note"><span>🐾</span><p>Aún no hay michis. ¡Sal a rescatar!</p></div>';
      $('#catDetail').innerHTML = '<div class="empty-refuge"><div class="empty-illustration">🏡🐾</div><h2>Un hogar espera</h2><p>Tus rescates encontrarán aquí un lugar seguro. Corre por el bosque y encuentra michis que necesitan una familia.</p><button class="button button-primary" id="emptyPlay">¡VAMOS A RESCATAR! <span>➜</span></button></div>';
      $('#emptyPlay').onclick = startRun;
      return;
    }
    list.innerHTML = state.cats.map((cat, i) => `<button class="cat-list-item ${i === selectedCat ? 'selected' : ''}" data-cat="${i}"><span class="cat-avatar">${cat.emoji}</span><span><b class="cat-name">${cat.name}</b><small class="cat-mood">${catMood(cat).split(' ')[0]} ${catMood(cat).split(' ')[1] || ''}</small></span></button>`).join('');
    list.querySelectorAll('[data-cat]').forEach(button => button.onclick = () => { selectedCat = Number(button.dataset.cat); renderShelter(); });
    selectedCat = Math.min(selectedCat, state.cats.length - 1);
    const cat = state.cats[selectedCat];
    const stat = (name, value) => `<div class="status-item"><div class="status-label"><span>${name}</span><span>${Math.round(value)}%</span></div><div class="status-track"><div class="status-fill" style="width:${value}%"></div></div></div>`;
    $('#catDetail').innerHTML = `<div class="detail-header"><div><h2 class="detail-name">${cat.name}</h2><div class="detail-subtitle">Rescatado del bosque · Siempre parte de la familia</div></div><span class="mood-badge">● ${catMood(cat)}</span></div><div class="cat-showcase"><div class="cat-glow"></div><div class="big-cat">${cat.emoji}</div><div class="heart-pop">♥</div></div><div class="status-grid">${stat('🍗 Hambre',cat.hunger)}${stat('🫧 Limpieza',cat.clean)}${stat('✚ Salud',cat.health)}</div><div class="action-row"><button class="care-button" data-care="feed"><span class="care-icon">🥣</span>Alimentar<small>5 🪙</small></button><button class="care-button" data-care="wash"><span class="care-icon">🛁</span>Bañar<small>6 🪙</small></button><button class="care-button" data-care="vet"><span class="care-icon">🩹</span>Veterinario<small>10 🪙</small></button><button class="care-button" data-care="pet"><span class="care-icon">💛</span>Acariciar<small>+ monedas</small></button></div><p class="care-hint">${cat.pets >= 3 ? '¡Ya recibió sus mimos de hoy! Vuelve mañana por más monedas.' : '¡Acarícialo para escuchar su ronroneo y ganar moneditas!'}</p>`;
    $('#catDetail').querySelectorAll('[data-care]').forEach(button => button.onclick = () => care(button.dataset.care));
  }
  function care(action) {
    const cat = state.cats[selectedCat]; if (!cat) return;
    const spend = { feed: 5, wash: 6, vet: 10 };
    if (action !== 'pet' && state.coins < spend[action]) { toast('Te faltan monedas. ¡Busca algunas en el bosque!'); return; }
    if (action === 'feed') { state.coins -= 5; cat.hunger = Math.min(100, cat.hunger + 38); toast('¡Ñam! Comida y agüita para ' + cat.name + ' 🥣'); }
    if (action === 'wash') { state.coins -= 6; cat.clean = Math.min(100, cat.clean + 42); toast('¡Qué baño tan rico! ' + cat.name + ' quedó limpito 🫧'); }
    if (action === 'vet') { state.coins -= 10; cat.health = Math.min(100, cat.health + 45); toast('¡Curitas y vitaminas! ' + cat.name + ' se siente mejor 🩹'); }
    if (action === 'pet') {
      if (cat.pets >= 3) { toast(cat.name + ' ya recibió muchos mimos hoy 💛'); return; }
      cat.pets++; state.coins += 2; cat.health = Math.min(100, cat.health + 2); toast('¡Prrr, prrr! ' + cat.name + ' te regala 2 monedas 💛');
    }
    save(); renderShelter();
  }

  // Audio procedural: soft plucked notes, no external assets required.
  const audio = (() => {
    let ctx, timer, step = 0, mode = 'calm';
    const calm = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46];
    const run = [659.25,783.99,987.77,783.99,698.46,880,1046.5,880];
    function note(freq, duration, volume) {
      if (muted) return;
      try {
        ctx ||= new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
        osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration);
      } catch (_) {}
    }
    function setMode(next) { mode = next; if (timer) return; timer = setInterval(() => { const seq = mode === 'run' ? run : calm; note(seq[step++ % seq.length], mode === 'run' ? .28 : .48, mode === 'run' ? .035 : .022); if (mode === 'run' && step % 4 === 0) note(seq[(step + 2) % seq.length] / 2, .38, .018); }, mode === 'run' ? 260 : 510); }
    return { setMode, ping: (f=880) => note(f,.14,.06) };
  })();
  $('#soundToggle').onclick = () => { muted = !muted; $('#soundToggle').innerHTML = muted ? '♫ <span>Sin sonido</span>' : '♫ <span>Sonido</span>'; if (!muted) audio.ping(); };

  // Perspective runner: a hand-drawn, three-lane forest rendered on a responsive canvas.
  const canvas = $('#gameCanvas'), ctx = canvas.getContext('2d');
  let W=0,H=0,DPR=1,frame=0,lastTime=0,spawnClock=0,runData=null,anim=0;
  const runner = { lane:1, visualLane:1, jump:0, slide:0, stumble:0 };
  function resize() { const r=canvas.getBoundingClientRect(); DPR=Math.min(2,window.devicePixelRatio||1); W=r.width; H=r.height; canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0); }
  window.addEventListener('resize',resize);
  function roadAt(z) { const horizon=H*.36; return { y:horizon+Math.pow(z,1.72)*(H-horizon), half:W*(.075+z*.35) }; }
  function laneX(lane,z) { const road=roadAt(z), offset=lane-1; return W/2+offset*road.half*.65; }
  function ellipse(x,y,rx,ry,color) { ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill(); }
  function drawTree(x,y,s,variant) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ellipse(2,2,29,8,'#284b3555');ctx.fillStyle=variant?'#74543d':'#805a3c';ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(-3,-47);ctx.lineTo(7,-49);ctx.lineTo(11,0);ctx.fill();
    const colors=variant?['#387354','#47855f','#5c986b']:['#367657','#478b62','#5b9b69'];
    ellipse(0,-61,25,33,colors[0]);ellipse(-13,-54,17,22,colors[1]);ellipse(13,-49,19,20,colors[2]);ellipse(-2,-79,17,21,colors[2]);
    ctx.restore();
  }
  function drawForest() {
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#93d5c4');sky.addColorStop(.42,'#d4edbc');sky.addColorStop(1,'#7eaf6c');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ellipse(W*.77,H*.13,Math.min(41,W*.055),Math.min(41,H*.07),'#ffe29a');
    // distant green slopes and rounded canopy walls
    ctx.fillStyle='#9dc78a';ctx.beginPath();ctx.moveTo(0,H*.4);ctx.quadraticCurveTo(W*.22,H*.22,W*.47,H*.4);ctx.quadraticCurveTo(W*.77,H*.18,W,H*.39);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    ctx.fillStyle='#78a976';ctx.beginPath();ctx.moveTo(0,H*.49);ctx.quadraticCurveTo(W*.18,H*.32,W*.39,H*.49);ctx.quadraticCurveTo(W*.7,H*.31,W,H*.48);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    // parallax tree rows
    for(let side of [-1,1]) for(let i=0;i<7;i++) {
      const z=((i/7+(runData?runData.distance*.006:0))%1);const y=H*.34+z*z*H*.56;const scale=.2+z*.98;const edge=W/2+side*(W*(.12+z*.49));drawTree(edge,y,scale,(i%2));
    }
    const top=roadAt(0), bottom=roadAt(1);
    ctx.fillStyle='#c7aa77';ctx.beginPath();ctx.moveTo(W/2-top.half,top.y);ctx.lineTo(W/2+top.half,top.y);ctx.lineTo(W/2+bottom.half,bottom.y);ctx.lineTo(W/2-bottom.half,bottom.y);ctx.closePath();ctx.fill();
    ctx.fillStyle='#cdb483';ctx.beginPath();ctx.moveTo(W/2-top.half*.82,top.y);ctx.lineTo(W/2+top.half*.82,top.y);ctx.lineTo(W/2+bottom.half*.83,bottom.y);ctx.lineTo(W/2-bottom.half*.83,bottom.y);ctx.closePath();ctx.fill();
    // road texture speckles
    for(let i=0;i<26;i++){let z=(i/26+(runData?runData.distance*.023:0))%1;let p=roadAt(z);let x=W/2+Math.sin(i*97)*p.half*.78;ellipse(x,p.y,1+z*2,.7+z*1.5,i%2?'#937a5540':'#fff0bd60');}
    ctx.strokeStyle='#fff0c877';ctx.lineWidth=2;
    for(let divider of [-1,1]){let x1=W/2+divider*top.half/3,x2=W/2+divider*bottom.half/3;ctx.beginPath();ctx.moveTo(x1,top.y);ctx.lineTo(x2,bottom.y);ctx.stroke();}
    // short dash markings along two lane separators
    for(let d=0;d<2;d++)for(let i=0;i<8;i++){
      const z=((i/8+(runData?runData.distance*.014:0))%1);const p=roadAt(z),half=p.half*.83;const x=W/2+(d===0?-1:1)*half/3;ctx.strokeStyle='#fff4ce';ctx.lineWidth=1+z*2;ctx.globalAlpha=.38+z*.5;ctx.beginPath();ctx.moveTo(x,p.y);ctx.lineTo(x,p.y+3+z*14);ctx.stroke();ctx.globalAlpha=1;
    }
  }
  function drawCat(x,y,s) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,4,19,5,'#38533f55');
    ctx.fillStyle='#e9aa68';ctx.beginPath();ctx.ellipse(0,-16,15,13,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(-13,-24);ctx.lineTo(-12,-39);ctx.lineTo(-2,-29);ctx.moveTo(13,-24);ctx.lineTo(12,-39);ctx.lineTo(2,-29);ctx.fill();
    ellipse(-5,-17,1.5,2,'#364638');ellipse(5,-17,1.5,2,'#364638');ctx.fillStyle='#d77f68';ctx.beginPath();ctx.arc(0,-12,2,0,Math.PI);ctx.fill();ctx.strokeStyle='#5c6650';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-11);ctx.lineTo(-13,-9);ctx.moveTo(3,-11);ctx.lineTo(13,-9);ctx.stroke();ctx.restore();
  }
  function drawObstacle(e) {
    const p=roadAt(e.z),x=laneX(e.lane,e.z),s=.27+e.z*.9;ctx.save();ctx.translate(x,p.y);ctx.scale(s,s);ellipse(0,4,25,7,'#38533f55');
    if(e.type==='log'){ctx.fillStyle='#79543a';ctx.beginPath();ctx.roundRect(-30,-19,60,18,8);ctx.fill();ctx.fillStyle='#bd9261';ellipse(28,-10,7,8,'#c09a68');ellipse(28,-10,3,4,'#7e6045');ctx.strokeStyle='#674a34';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,-17);ctx.lineTo(-8,-4);ctx.moveTo(4,-18);ctx.lineTo(12,-3);ctx.stroke();}
    else if(e.type==='branch'){ctx.fillStyle='#76523a';ctx.beginPath();ctx.roundRect(-30,-34,60,11,5);ctx.fill();ctx.strokeStyle='#684831';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-15,-30);ctx.lineTo(-23,-43);ctx.moveTo(11,-29);ctx.lineTo(18,-42);ctx.stroke();ctx.fillStyle='#4d8b56';ellipse(-23,-43,7,4,'#528a56');ellipse(18,-42,7,4,'#538e57');}
    else {ctx.fillStyle=e.type==='bush'?'#367552':'#806046';if(e.type==='tree'){ctx.fillRect(-10,-55,20,56);ellipse(0,-59,28,31,'#397653');ellipse(-16,-45,18,22,'#4a8a5b');ellipse(15,-44,17,21,'#559462');}else{ellipse(-13,-9,18,14,'#397853');ellipse(4,-15,21,17,'#49865a');ellipse(18,-8,15,12,'#5b965e');}}
    ctx.restore();
  }
  function drawCoin(x,y,s) { ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,3,12,4,'#364f3d55');ctx.fillStyle='#efa841';ctx.beginPath();ctx.arc(0,-12,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffe084';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff0b2';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦',0,-12);ctx.restore(); }
  function drawRunner() {
    const x=laneX(runner.visualLane,.99),base=H*.84-runner.jump*55;const bob=Math.sin(anim*13)*3;
    ellipse(x,base+12,31,9,'#294c3b55');
    // running legs
    ctx.save();ctx.translate(x,base+bob);
    const swing=Math.sin(anim*14)*9;
    ctx.strokeStyle='#3e544b';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-8,-31);ctx.lineTo(-12+swing,-7);ctx.moveTo(8,-31);ctx.lineTo(12-swing,-7);ctx.stroke();
    ctx.strokeStyle='#e8bc8d';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-12+swing,-7);ctx.lineTo(-18+swing,-4);ctx.moveTo(12-swing,-7);ctx.lineTo(20-swing,-4);ctx.stroke();
    // backpack and peeky rescue cats
    ctx.fillStyle='#477d67';ctx.beginPath();ctx.roundRect(14,-82,37,46,13);ctx.fill();ctx.fillStyle='#6a9b7b';ctx.beginPath();ctx.roundRect(17,-78,30,13,7);ctx.fill();
    ctx.fillStyle='#e0aa6d';ctx.beginPath();ctx.arc(27,-78,9,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(19,-83);ctx.lineTo(20,-93);ctx.lineTo(26,-84);ctx.moveTo(31,-84);ctx.lineTo(37,-93);ctx.lineTo(36,-81);ctx.fill();ellipse(24,-78,1,1.4,'#33483c');ellipse(30,-78,1,1.4,'#33483c');
    ctx.fillStyle='#e8914f';ctx.beginPath();ctx.roundRect(-19,-73,39,48,13);ctx.fill();ctx.fillStyle='#f1bd75';ctx.beginPath();ctx.roundRect(12,-71,7,42,4);ctx.fill();
    ctx.strokeStyle='#edbd8b';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-15,-65);ctx.lineTo(-28,-43);ctx.moveTo(15,-63);ctx.lineTo(26,-44);ctx.stroke();
    // head, cap, friendly profile viewed from behind
    ctx.fillStyle='#dca77b';ctx.beginPath();ctx.arc(0,-91,19,0,Math.PI*2);ctx.fill();ctx.fillStyle='#503f36';ctx.beginPath();ctx.arc(0,-98,19,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#e99454';ctx.beginPath();ctx.ellipse(0,-106,24,7,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-11,-112,22,6);
    ctx.restore();
    // following playful dogs
    const dogY=H*.91;for(let i=0;i<2;i++){let dx=x+(i===0?-65:65)+Math.sin(anim*8+i)*8;ctx.save();ctx.translate(dx,dogY+i*6);ctx.scale(.76,.76);ellipse(0,2,24,6,'#294c3b55');ctx.fillStyle=i?'#ba7953':'#d69a64';ctx.beginPath();ctx.ellipse(0,-13,20,12,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(15,-25,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#754d39';ctx.beginPath();ctx.ellipse(8,-34,5,12,-.5,0,Math.PI*2);ctx.ellipse(22,-35,5,12,.5,0,Math.PI*2);ctx.fill();ellipse(19,-24,2,2,'#30443a');ctx.fillStyle='#e69481';ctx.beginPath();ctx.ellipse(24,-18,5,6,0,0,Math.PI*2);ctx.fill();ctx.restore();}
  }
  function drawFrame(dt) {
    if(!W||!H)return;anim+=dt;drawForest();
    if(runData){runData.entities.sort((a,b)=>a.z-b.z);for(const e of runData.entities){if(e.z<0)continue;const x=laneX(e.lane,e.z),p=roadAt(e.z),s=.24+e.z*.9;if(e.type==='cat')drawCat(x,p.y,s);else if(e.type==='coin')drawCoin(x,p.y-10*s,s);else drawObstacle(e);}}
    drawRunner();
  }
  function loop(time) {
    requestAnimationFrame(loop);const dt=Math.min(.04,(time-lastTime)/1000||0);lastTime=time;
    if(runData && !runData.paused && !runData.ended) updateRun(dt);
    drawFrame(dt);
  }
  function spawnEntity() {
    if(!runData)return;
    const lane=Math.floor(Math.random()*3),roll=Math.random();
    let type=roll<.22?'cat':roll<.46?'coin':(['log','branch','tree','bush'][Math.floor(Math.random()*4)]);
    // Keep a readable rhythm, and don't make the only route impossible.
    if(runData.entities.some(e=>e.z>.38&&Math.abs(e.lane-lane)===0&&e.type!=='coin')) lane=(lane+1+Math.floor(Math.random()*2))%3;
    runData.entities.push({type,lane,z:-.04});
    if(type==='coin'&&Math.random()<.55) runData.entities.push({type:'coin',lane,z:-.24});
  }
  function updateRun(dt) {
    const r=runData;r.elapsed+=dt;r.distance+=dt*(17+Math.min(9,r.distance*.012));r.scoreDistance=Math.floor(r.distance);$('#distance').textContent=r.scoreDistance;
    runner.visualLane+=(runner.lane-runner.visualLane)*Math.min(1,dt*12);
    if(runner.jump>0)runner.jump=Math.max(0,runner.jump-dt*1.65);if(runner.slide>0)runner.slide=Math.max(0,runner.slide-dt*1.25);if(runner.stumble>0)runner.stumble-=dt;
    r.spawnClock-=dt;if(r.spawnClock<=0){spawnEntity();r.spawnClock=Math.max(.53,1.08-r.distance*.003)+Math.random()*.3;}
    const speed=.39+Math.min(.15,r.distance*.0004);
    for(const e of r.entities){e.z+=dt*speed;if(!e.done&&e.z>.885&&e.z<.995&&Math.abs(e.lane-runner.lane)<.43){
      if(e.type==='cat'){e.done=true;r.cats.push(newCat());audio.ping(1050);showToastRun('¡Un michi a salvo! 🐱');}
      else if(e.type==='coin'){e.done=true;r.coins++;audio.ping(1240);}
      else if((e.type==='log'&&runner.jump>.13)||(e.type==='branch'&&runner.slide>.13)){e.done=true;}
      else {e.done=true;r.misses++;runner.stumble=.3;$('#chaseFill').style.width=Math.min(100,18+r.misses*27)+'%';if(r.misses>=2){finishRun(true);return;}}
    }}
    r.entities=r.entities.filter(e=>e.z<1.16&&!e.done);
    $('#runCoins').textContent=r.coins;$('#runCats').textContent=r.cats.length;
  }
  let tipTimer;
  function showToastRun(text){const tip=$('#gameTip');tip.textContent=text;tip.style.opacity='1';clearTimeout(tipTimer);tipTimer=setTimeout(()=>{tip.textContent='← → CAMBIAR CARRIL  ·  ↑ SALTAR  ·  ↓ DESLIZARSE';},1300);}
  function newCat() { const index=state.nextName++;return {name:names[index%names.length]+(index>=names.length?' '+(Math.floor(index/names.length)+1):''),emoji:palette[index%palette.length],hunger:48+Math.floor(Math.random()*27),clean:55+Math.floor(Math.random()*25),health:60+Math.floor(Math.random()*27),pets:0}; }
  function startRun() {
    runner.lane=1;runner.visualLane=1;runner.jump=0;runner.slide=0;runner.stumble=0;
    runData={entities:[],cats:[],coins:0,distance:0,scoreDistance:0,elapsed:0,spawnClock:.35,misses:0,paused:false,ended:false};
    $('#runCoins').textContent='0';$('#runCats').textContent='0';$('#distance').textContent='0';$('#chaseFill').style.width='18%';
    $('#pauseOverlay').classList.add('hidden');$('#endOverlay').classList.add('hidden');
    showScreen('game');resize();audio.setMode('run');lastTime=performance.now();
  }
  function finishRun(caught) {
    if(!runData||runData.ended)return;const r=runData;r.ended=true;
    state.coins+=r.coins;r.cats.forEach(cat=>state.cats.push(cat));save();updateWallet();
    $('#endTitle').textContent=caught?(r.cats.length?'¡Los perritos te alcanzaron!':'¡Fin de la carrera!'):'¡Buen rescate!';
    $('#endEmoji').textContent=caught?'🐕':'🏆';
    $('#endMessage').textContent=r.cats.length?`¡Pusiste a salvo ${r.cats.length} michi${r.cats.length===1?'':'s'}! Ya están esperando en el refugio.`:'No pasa nada: cada carrera es una nueva oportunidad para ayudar.';
    $('#endCats').textContent=r.cats.length;$('#endCoins').textContent=r.coins;$('#endDistance').textContent=r.scoreDistance+' m';$('#endOverlay').classList.remove('hidden');audio.setMode('calm');
  }
  function action(action) {
    if(!runData||runData.paused||runData.ended)return;
    if(action==='left')runner.lane=Math.max(0,runner.lane-1);
    if(action==='right')runner.lane=Math.min(2,runner.lane+1);
    if(action==='jump'&&runner.jump<=0)runner.jump=.95;
    if(action==='slide')runner.slide=.9;
    document.querySelectorAll('.lane-dots i').forEach((dot,i)=>dot.classList.toggle('selected',i===runner.lane));
  }
  document.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown',' ','a','d','w','s'].includes(key))e.preventDefault();
    if(key==='arrowleft'||key==='a')action('left');if(key==='arrowright'||key==='d')action('right');if(key==='arrowup'||key==='w'||key===' ')action('jump');if(key==='arrowdown'||key==='s')action('slide');
    if(key==='escape'&&runData&&!runData.ended)togglePause();
  });
  document.querySelectorAll('.touch-controls button').forEach(button=>{button.addEventListener('pointerdown',e=>{e.preventDefault();action(button.dataset.action);});});
  let touchStart=null;canvas.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});canvas.addEventListener('touchend',e=>{if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;if(Math.max(Math.abs(dx),Math.abs(dy))>25)action(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'jump':'slide'));touchStart=null;},{passive:true});
  function togglePause(){if(!runData||runData.ended)return;runData.paused=!runData.paused;$('#pauseOverlay').classList.toggle('hidden',!runData.paused);if(!runData.paused)lastTime=performance.now();}
  $('#playButton').onclick=startRun;$('#playFromShelter').onclick=startRun;$('#shelterButton').onclick=()=>showScreen('shelter');$('#homeFromShelter').onclick=()=>showScreen('home');
  $('#pauseButton').onclick=togglePause;$('#resumeButton').onclick=togglePause;$('#quitButton').onclick=()=>finishRun(false);
  $('#returnHome').onclick=()=>{runData=null;showScreen('shelter');};$('#runAgain').onclick=startRun;
  updateWallet();showScreen('home');resize();requestAnimationFrame(loop);
})();
