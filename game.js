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
    function setMode(next) {
      mode = next;
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        const seq = mode === 'run' ? run : calm;
        note(seq[step++ % seq.length], mode === 'run' ? .28 : .48, mode === 'run' ? .035 : .022);
        if (mode === 'run' && step % 4 === 0) note(seq[(step + 2) % seq.length] / 2, .38, .018);
      }, mode === 'run' ? 260 : 510);
    }
    function bark() {
      if (muted) return;
      try { ctx ||= new (window.AudioContext || window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();osc.type='sawtooth';osc.frequency.setValueAtTime(170,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(72,ctx.currentTime+.16);filter.type='lowpass';filter.frequency.value=520;gain.gain.setValueAtTime(.001,ctx.currentTime);gain.gain.linearRampToValueAtTime(.045,ctx.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.2);osc.connect(filter);filter.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.21);}catch(_){}
    }
    return { setMode, ping: (f=880) => note(f,.14,.06), bark };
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
    ellipse(3,4,38,11,'#10251c66');
    const bark=ctx.createLinearGradient(-12,0,12,0);bark.addColorStop(0,'#392f25');bark.addColorStop(.32,variant?'#76543a':'#604631');bark.addColorStop(.62,'#98704b');bark.addColorStop(1,'#3c3025');
    ctx.fillStyle=bark;ctx.beginPath();ctx.moveTo(-13,5);ctx.lineTo(-10,-67);ctx.lineTo(-5,-92);ctx.lineTo(8,-91);ctx.lineTo(12,-63);ctx.lineTo(17,5);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#d0a16a55';ctx.lineWidth=2;for(let k=-7;k<=8;k+=5){ctx.beginPath();ctx.moveTo(k,-4);ctx.lineTo(k-2,-34);ctx.lineTo(k+1,-64);ctx.stroke();}
    const colors=variant?['#153f2b','#245b39','#3a7447']:['#18462f','#286342','#457a49'];
    const crown=[[0,-92,27,35],[-22,-77,21,31],[20,-76,23,30],[-5,-116,25,29],[-34,-96,15,22],[34,-94,17,23]];
    crown.forEach((c,i)=>{const g=ctx.createRadialGradient(c[0]-7,c[1]-10,2,c[0],c[1],c[2]);g.addColorStop(0,i%2?'#6f9254': '#789254');g.addColorStop(.4,colors[i%3]);g.addColorStop(1,'#102e21');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(c[0],c[1],c[2],c[3],0,0,Math.PI*2);ctx.fill();});
    ctx.restore();
  }
  function drawForest() {
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#78988a');sky.addColorStop(.23,'#a9b99a');sky.addColorStop(.42,'#d5cba5');sky.addColorStop(.7,'#718a5e');sky.addColorStop(1,'#263e2d');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    const sunX=W*.69,sunY=H*.14;const glow=ctx.createRadialGradient(sunX,sunY,2,sunX,sunY,Math.min(W,H)*.42);glow.addColorStop(0,'#fff5d5aa');glow.addColorStop(.18,'#f9e8b477');glow.addColorStop(1,'#fff1c000');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H*.72);
    // Distant tree line, softened by morning mist.
    ctx.fillStyle='#435f48';for(let i=0;i<17;i++){const x=i*W/15-W*.06,hh=H*(.12+(i*37%9)/100);ctx.beginPath();ctx.moveTo(x-38,H*.48);ctx.lineTo(x,H*.25-hh*.18);ctx.lineTo(x+42,H*.48);ctx.fill();}
    ctx.fillStyle='#7f9870';ctx.beginPath();ctx.moveTo(0,H*.42);ctx.quadraticCurveTo(W*.22,H*.29,W*.43,H*.43);ctx.quadraticCurveTo(W*.73,H*.26,W,H*.41);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    // Sunbeams break through the canopy and move gently with the run.
    ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.2;for(let i=0;i<5;i++){const x=W*(.48+i*.105)+Math.sin(anim*.12+i)*W*.012;ctx.fillStyle=i%2?'#f8edc6':'#fff6d8';ctx.beginPath();ctx.moveTo(x,H*.12);ctx.lineTo(x+W*.035,H*.12);ctx.lineTo(x+W*.19,H*.57);ctx.lineTo(x+W*.12,H*.57);ctx.closePath();ctx.fill();}ctx.restore();
    // Near trunks create a strong third-person forest corridor.
    for(let side of [-1,1]) for(let i=0;i<8;i++) {const z=((i/8+(runData?runData.distance*.008:0))%1);const y=H*.31+z*z*H*.64;const scale=.23+z*1.24;const edge=W/2+side*(W*(.15+z*.53));drawTree(edge,y,scale,(i%2));}
    const top=roadAt(0),bottom=roadAt(1);
    const path=ctx.createLinearGradient(0,top.y,0,H);path.addColorStop(0,'#806e4e');path.addColorStop(.45,'#756044');path.addColorStop(1,'#493e30');ctx.fillStyle=path;ctx.beginPath();ctx.moveTo(W/2-top.half,top.y);ctx.lineTo(W/2+top.half,top.y);ctx.lineTo(W/2+bottom.half,bottom.y);ctx.lineTo(W/2-bottom.half,bottom.y);ctx.closePath();ctx.fill();
    ctx.save();ctx.beginPath();ctx.moveTo(W/2-top.half,top.y);ctx.lineTo(W/2+top.half,top.y);ctx.lineTo(W/2+bottom.half,bottom.y);ctx.lineTo(W/2-bottom.half,bottom.y);ctx.closePath();ctx.clip();
    for(let i=0;i<95;i++){const z=(i/95+(runData?runData.distance*.027:0))%1,p=roadAt(z),seed=Math.sin(i*127.1)*43758.5%1,x=W/2+seed*p.half*.9,size=.45+z*2.6;ellipse(x,p.y+Math.sin(i*13)*z*8,size*1.5,size*.65,i%3?'#c0a47144':'#26382d55');}
    ctx.restore();
    // Raised, mossy road shoulders and fine lane guides.
    ctx.strokeStyle='#b6a47c99';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2-top.half,top.y);ctx.lineTo(W/2-bottom.half,bottom.y);ctx.moveTo(W/2+top.half,top.y);ctx.lineTo(W/2+bottom.half,bottom.y);ctx.stroke();
    for(let d=0;d<2;d++)for(let i=0;i<9;i++){const z=((i/9+(runData?runData.distance*.016:0))%1),p=roadAt(z),x=W/2+(d===0?-1:1)*p.half*.32;ctx.strokeStyle='#e0d4ae';ctx.globalAlpha=.18+z*.5;ctx.lineWidth=1+z*2;ctx.beginPath();ctx.moveTo(x,p.y);ctx.lineTo(x,p.y+2+z*14);ctx.stroke();ctx.globalAlpha=1;}
    const haze=ctx.createLinearGradient(0,H*.3,0,H*.75);haze.addColorStop(0,'#e8e6c900');haze.addColorStop(.55,'#d9d7ba22');haze.addColorStop(1,'#18291e18');ctx.fillStyle=haze;ctx.fillRect(0,H*.28,W,H*.5);
  }
  function drawCat(x,y,s) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,4,19,5,'#38533f55');
    ctx.fillStyle='#e9aa68';ctx.beginPath();ctx.ellipse(0,-16,15,13,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(-13,-24);ctx.lineTo(-12,-39);ctx.lineTo(-2,-29);ctx.moveTo(13,-24);ctx.lineTo(12,-39);ctx.lineTo(2,-29);ctx.fill();
    ellipse(-5,-17,1.5,2,'#364638');ellipse(5,-17,1.5,2,'#364638');ctx.fillStyle='#d77f68';ctx.beginPath();ctx.arc(0,-12,2,0,Math.PI);ctx.fill();ctx.strokeStyle='#5c6650';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-11);ctx.lineTo(-13,-9);ctx.moveTo(3,-11);ctx.lineTo(13,-9);ctx.stroke();ctx.restore();
  }
  function drawObstacle(e) {
    const p=roadAt(e.z),x=laneX(e.lane,e.z),s=.3+e.z*1.02;ctx.save();ctx.translate(x,p.y);ctx.scale(s,s);
    // A warm rim light makes the action silhouette readable against the forest.
    ctx.shadowColor='#f4d79b';ctx.shadowBlur=9;ellipse(0,3,39,8,'#18291d77');ctx.shadowBlur=0;
    if(e.type==='log'){
      const wood=ctx.createLinearGradient(0,-27,0,0);wood.addColorStop(0,'#88613e');wood.addColorStop(.55,'#553c2c');wood.addColorStop(1,'#332d24');ctx.fillStyle=wood;ctx.beginPath();ctx.roundRect(-39,-30,78,28,13);ctx.fill();
      ctx.fillStyle='#c4a06a';ctx.beginPath();ctx.ellipse(37,-16,8,13,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#785b3b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(37,-16,4,8,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#b9a071';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-22,-27);ctx.lineTo(-15,-9);ctx.moveTo(1,-27);ctx.lineTo(9,-8);ctx.stroke();
      ctx.fillStyle='#426144';ellipse(-15,-29,19,5,'#496947');ellipse(10,-29,14,4,'#5d7447');ctx.fillStyle='#99a66a';ellipse(-16,-31,7,2,'#a4ac72');
    } else if(e.type==='branch') {
      // Suspended chest-height branch: clear open gap beneath for a slide.
      ctx.fillStyle='#41352a';ctx.fillRect(-39,-92,7,96);ctx.fillRect(32,-88,7,92);
      const wood=ctx.createLinearGradient(0,-91,0,-70);wood.addColorStop(0,'#95724c');wood.addColorStop(1,'#4c3828');ctx.fillStyle=wood;ctx.beginPath();ctx.roundRect(-43,-91,86,19,9);ctx.fill();
      ctx.strokeStyle='#533e2c';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-18,-83);ctx.lineTo(-31,-106);ctx.moveTo(12,-83);ctx.lineTo(27,-104);ctx.stroke();
      ctx.fillStyle='#4c7148';ellipse(-31,-107,12,5,'#4c7148');ellipse(28,-105,13,5,'#456844');ctx.fillStyle='#bd9b66';ctx.beginPath();ctx.moveTo(-43,-85);ctx.lineTo(-52,-79);ctx.lineTo(-43,-77);ctx.fill();
      ctx.globalAlpha=.7;ctx.fillStyle='#e9d79e';ctx.fillRect(-34,-94,68,2);ctx.globalAlpha=1;
    } else if(e.type==='tree') {
      const trunk=ctx.createLinearGradient(-17,0,18,0);trunk.addColorStop(0,'#302d25');trunk.addColorStop(.45,'#785539');trunk.addColorStop(1,'#352d24');ctx.fillStyle=trunk;ctx.beginPath();ctx.moveTo(-22,2);ctx.lineTo(-15,-89);ctx.lineTo(-7,-111);ctx.lineTo(16,-107);ctx.lineTo(24,2);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#c39a6544';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-7,-100);ctx.lineTo(-9,-13);ctx.moveTo(7,-100);ctx.lineTo(12,-31);ctx.stroke();
      const crown=ctx.createRadialGradient(-10,-130,4,0,-112,45);crown.addColorStop(0,'#719052');crown.addColorStop(.45,'#386448');crown.addColorStop(1,'#173e2a');ctx.fillStyle=crown;ctx.beginPath();ctx.arc(0,-119,43,0,Math.PI*2);ctx.fill();ellipse(-27,-108,23,27,'#2d5a3c');ellipse(25,-109,24,28,'#426e43');
    } else {
      const shrub=ctx.createRadialGradient(-9,-31,4,0,-16,45);shrub.addColorStop(0,'#8b9a5d');shrub.addColorStop(.4,'#477246');shrub.addColorStop(1,'#213f2b');ctx.fillStyle=shrub;ctx.beginPath();ctx.moveTo(-43,1);ctx.quadraticCurveTo(-41,-29,-24,-30);ctx.quadraticCurveTo(-20,-55,0,-45);ctx.quadraticCurveTo(28,-52,27,-28);ctx.quadraticCurveTo(47,-22,43,1);ctx.closePath();ctx.fill();
      for(let i=0;i<10;i++){const xx=-32+i*7,yy=-23-Math.abs(Math.sin(i*4))*18;ellipse(xx,yy,3,5,i%2?'#9aa66a':'#627e4c');}
    }
    ctx.restore();
  }
  function drawCoin(x,y,s) { ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,3,12,4,'#364f3d55');ctx.fillStyle='#efa841';ctx.beginPath();ctx.arc(0,-12,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffe084';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff0b2';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦',0,-12);ctx.restore(); }
  function drawRunner() {
    const x=laneX(runner.visualLane,.99),base=H*.84-runner.jump*76;const bob=Math.sin(anim*13)*2.5;
    ellipse(x,base+14,38,11,'#14251c66');
    ctx.save();ctx.translate(x,base+bob);
    const swing=Math.sin(anim*14)*10;
    // Boots, trousers and a compact, realistic rescue pack.
    ctx.lineCap='round';ctx.strokeStyle='#293a36';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(-9,-32);ctx.lineTo(-12+swing,-7);ctx.moveTo(9,-32);ctx.lineTo(12-swing,-7);ctx.stroke();
    ctx.strokeStyle='#493b2e';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-12+swing,-8);ctx.lineTo(-21+swing,-4);ctx.moveTo(12-swing,-8);ctx.lineTo(21-swing,-4);ctx.stroke();
    const pack=ctx.createLinearGradient(17,-86,53,-34);pack.addColorStop(0,'#45614a');pack.addColorStop(.48,'#294d3d');pack.addColorStop(1,'#172f29');ctx.fillStyle=pack;ctx.beginPath();ctx.roundRect(13,-83,37,50,12);ctx.fill();
    ctx.strokeStyle='#93a06d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(17,-72);ctx.lineTo(47,-72);ctx.moveTo(18,-44);ctx.lineTo(46,-44);ctx.stroke();
    ctx.fillStyle='#ad8558';ctx.beginPath();ctx.roundRect(21,-57,23,16,5);ctx.fill();ctx.strokeStyle='#d2b17b';ctx.lineWidth=2;ctx.strokeRect(25,-53,15,8);
    // Jacket with shaded fabric panels, seams, strap and rescue patch.
    const jacket=ctx.createLinearGradient(-22,-87,21,-32);jacket.addColorStop(0,'#b77a48');jacket.addColorStop(.46,'#875331');jacket.addColorStop(1,'#4e3b2c');ctx.fillStyle=jacket;ctx.beginPath();ctx.moveTo(-19,-80);ctx.quadraticCurveTo(-24,-75,-22,-40);ctx.quadraticCurveTo(0,-30,21,-40);ctx.lineTo(18,-78);ctx.quadraticCurveTo(0,-94,-19,-80);ctx.fill();
    ctx.strokeStyle='#d4a36e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-15,-74);ctx.lineTo(-16,-43);ctx.moveTo(4,-83);ctx.lineTo(5,-39);ctx.stroke();
    ctx.fillStyle='#d5c49b';ctx.fillRect(-14,-68,6,12);ctx.strokeStyle='#d1b07d';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(17,-72);ctx.lineTo(27,-43);ctx.moveTo(-16,-72);ctx.lineTo(-27,-44);ctx.stroke();
    ctx.fillStyle='#d8d0b2';ctx.fillRect(-10,-66,9,9);ctx.fillStyle='#547661';ctx.fillRect(-8,-64,5,5);
    // Neck and head seen from behind; brim catches the sun.
    const skin=ctx.createLinearGradient(-13,-111,13,-76);skin.addColorStop(0,'#d9ae84');skin.addColorStop(1,'#9a694b');ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(0,-94,17,21,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#382e27';ctx.beginPath();ctx.arc(0,-101,18,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-17,-100,34,9);
    const cap=ctx.createLinearGradient(0,-124,0,-105);cap.addColorStop(0,'#bd8b54');cap.addColorStop(1,'#674a32');ctx.fillStyle=cap;ctx.beginPath();ctx.ellipse(0,-112,22,7,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-13,-119,26,7);ctx.strokeStyle='#dfbd82';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-10,-117);ctx.lineTo(10,-117);ctx.stroke();
    ctx.restore();
    // The dogs remain safely behind unless a collision increases pressure.
    const pressure=runData?runData.pressure:0,dogY=H*(.96-pressure*.07);for(let i=0;i<2;i++){
      const dx=x+(i===0?-58:58)+Math.sin(anim*8+i)*7,dy=dogY+i*5;ctx.save();ctx.translate(dx,dy);ctx.scale(.72+pressure*.12,.72+pressure*.12);ellipse(0,3,28,7,'#14251c66');
      const fur=ctx.createLinearGradient(-18,-35,22,-10);fur.addColorStop(0,i?'#a36947':'#d0a16d');fur.addColorStop(1,'#543d2e');ctx.fillStyle=fur;ctx.beginPath();ctx.ellipse(0,-15,22,13,-.08,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(16,-28,13,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=i?'#4b3428':'#76513a';ctx.beginPath();ctx.ellipse(8,-39,6,13,-.5,0,Math.PI*2);ctx.ellipse(24,-39,6,13,.5,0,Math.PI*2);ctx.fill();ellipse(20,-28,2,2,'#1d251f');ctx.fillStyle='#332b26';ctx.beginPath();ctx.ellipse(26,-22,6,4,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#302b23';ctx.lineWidth=4;ctx.lineCap='round';const runSwing=Math.sin(anim*14+i)*7;ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(-11+runSwing,0);ctx.moveTo(8,-9);ctx.lineTo(10-runSwing,0);ctx.stroke();
      if(pressure>.25){ctx.globalAlpha=.38+Math.sin(anim*18)*.12;ellipse(33,-43,7,3,'#e9e4c8');ctx.globalAlpha=1;}
      ctx.restore();
    }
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
