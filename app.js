/*
 * Password Asteroids — game logic
 *
 * ES module. Imports { t, applyStaticI18n } from ./i18n.js and translates the
 * static markup on boot. All user-facing strings go through t() — HUD labels,
 * overlay screens, tier badges and buffer hints. The password word lists stay
 * English on purpose: they are the strings the player has to type.
 *
 * A neon arcade typing shooter on a full-screen canvas: asteroids encrypted
 * with passwords fall toward Earth; type each password exactly to crack and
 * destroy it before it breaches the defence line. Synthesised Web Audio music
 * and sound effects — no external assets, no backend, no storage.
 */

import { t, applyStaticI18n } from './i18n.js';

applyStaticI18n();

// ═══════════════════════════════════════════════════════════
// AUDIO ENGINE  (Web Audio API — no external files needed)
// ═══════════════════════════════════════════════════════════
let audioCtx = null;
let musicNode = null;   // background drone/music
let soundOn   = true;

function getACtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function toggleSound(on) {
  soundOn = on;
  if (!on) stopMusic();
  else if (state === 'playing') startMusic();
}

// ── Synthesised background music ─────────────────────────
// Pulsing arpeggiated drone — 3 oscillators, LFO modulation
function startMusic() {
  if (!soundOn) return;
  stopMusic();
  const ac = getACtx();

  const masterGain = ac.createGain();
  masterGain.gain.setValueAtTime(0.08, ac.currentTime);
  masterGain.connect(ac.destination);

  // Reverb convolver (simple impulse)
  const conv = ac.createConvolver();
  const irLen = ac.sampleRate * 1.5;
  const irBuf = ac.createBuffer(2, irLen, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = irBuf.getChannelData(ch);
    for (let i = 0; i < irLen; i++) d[i] = (Math.random()*2-1) * Math.pow(1-i/irLen, 2);
  }
  conv.buffer = irBuf;
  const convGain = ac.createGain();
  convGain.gain.setValueAtTime(0.3, ac.currentTime);
  conv.connect(convGain); convGain.connect(masterGain);

  // Bass drone note sequence
  const bassNotes = [55, 55, 65.41, 49]; // A1, A1, C2, G1 Hz
  const stepTime  = 0.8; // seconds per note
  const nodes = [];

  function scheduleArp(startT) {
    bassNotes.forEach((freq, i) => {
      const t0 = startT + i * stepTime;
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t0);
      env.gain.setValueAtTime(0, t0);
      env.gain.linearRampToValueAtTime(0.5, t0 + 0.05);
      env.gain.exponentialRampToValueAtTime(0.001, t0 + stepTime * 0.9);
      osc.connect(env); env.connect(masterGain); env.connect(conv);
      osc.start(t0); osc.stop(t0 + stepTime);
      nodes.push(osc);
    });
  }

  // High shimmer pad
  const padFreqs = [220, 330, 440, 550];
  padFreqs.forEach((freq, i) => {
    const osc  = ac.createOscillator();
    const filt = ac.createBiquadFilter();
    const env  = ac.createGain();
    const lfo  = ac.createOscillator();
    const lfoG = ac.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(800 + i * 200, ac.currentTime);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12 + i * 0.07, ac.currentTime);
    lfoG.gain.setValueAtTime(15, ac.currentTime);
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    env.gain.setValueAtTime(0.04 + i * 0.01, ac.currentTime);

    osc.connect(filt); filt.connect(env);
    env.connect(masterGain); env.connect(conv);
    osc.start(); lfo.start();
    nodes.push(osc, lfo);
  });

  // Schedule bass arp loop
  let nextLoop = ac.currentTime;
  const totalBarTime = bassNotes.length * stepTime;
  function schedulerTick() {
    if (!musicNode || musicNode._stopped) return;
    while (nextLoop < ac.currentTime + 2.0) {
      scheduleArp(nextLoop);
      nextLoop += totalBarTime;
    }
    musicNode._schedTimer = setTimeout(schedulerTick, 400);
    // Lookahead: always queue ~2s of notes ahead so the 400ms tick can't underrun.
  }

  musicNode = { _stopped: false, _nodes: nodes, _gain: masterGain };
  schedulerTick();
}

function stopMusic() {
  if (!musicNode) return;
  musicNode._stopped = true;
  clearTimeout(musicNode._schedTimer);
  try {
    musicNode._gain.gain.setValueAtTime(musicNode._gain.gain.value, audioCtx.currentTime);
    musicNode._gain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);
    musicNode._nodes.forEach(n => { try { n.stop(audioCtx.currentTime + 0.35); } catch(e){} });
  } catch(e){}
  musicNode = null;
}

// ── Sound effects ─────────────────────────────────────────
function sfxLaser() {
  if (!soundOn) return;
  const ac = getACtx();
  const osc  = ac.createOscillator();
  const gain = ac.createGain();
  const filt = ac.createBiquadFilter();
  osc.type = 'sawtooth';
  filt.type = 'bandpass';
  filt.frequency.setValueAtTime(1800, ac.currentTime);
  filt.Q.setValueAtTime(8, ac.currentTime);
  osc.frequency.setValueAtTime(1400, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(200, ac.currentTime + 0.12);
  gain.gain.setValueAtTime(0.25, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.13);
  osc.connect(filt); filt.connect(gain); gain.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + 0.15);
}

function sfxKeyHit() {
  if (!soundOn) return;
  const ac = getACtx();
  const osc  = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(440, ac.currentTime + 0.06);
  gain.gain.setValueAtTime(0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.07);
  osc.connect(gain); gain.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + 0.08);
}

function sfxExplode(pts) {
  if (!soundOn) return;
  const ac = getACtx();
  // White noise burst
  const bufLen = Math.floor(ac.sampleRate * 0.35);
  const buf    = ac.createBuffer(1, bufLen, ac.sampleRate);
  const data   = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
  const src   = ac.createBufferSource();
  const filt  = ac.createBiquadFilter();
  const gain  = ac.createGain();
  src.buffer  = buf;
  filt.type   = 'bandpass';
  // Bigger asteroids = deeper boom
  filt.frequency.setValueAtTime(pts >= 500 ? 180 : pts >= 200 ? 300 : 500, ac.currentTime);
  filt.Q.setValueAtTime(1.5, ac.currentTime);
  gain.gain.setValueAtTime(0.6, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.35);
  src.connect(filt); filt.connect(gain); gain.connect(ac.destination);
  src.start(); src.stop(ac.currentTime + 0.36);

  // Pitch sweep overlay
  const osc  = ac.createOscillator();
  const og   = ac.createGain();
  osc.type   = 'sawtooth';
  osc.frequency.setValueAtTime(pts >= 500 ? 80 : 140, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(20, ac.currentTime + 0.3);
  og.gain.setValueAtTime(0.2, ac.currentTime);
  og.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.3);
  osc.connect(og); og.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + 0.32);
}

function sfxMiss() {
  if (!soundOn) return;
  const ac = getACtx();
  const osc  = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(120, ac.currentTime);
  osc.frequency.linearRampToValueAtTime(60, ac.currentTime + 0.1);
  gain.gain.setValueAtTime(0.12, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.1);
  osc.connect(gain); gain.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + 0.12);
}

function sfxBreachAlarm() {
  if (!soundOn) return;
  const ac = getACtx();
  [0, 0.18, 0.36].forEach(offset => {
    const osc  = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, ac.currentTime + offset);
    osc.frequency.setValueAtTime(180, ac.currentTime + offset + 0.09);
    gain.gain.setValueAtTime(0.18, ac.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + offset + 0.16);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(ac.currentTime + offset);
    osc.stop(ac.currentTime + offset + 0.18);
  });
}

// ═══════════════════════════════════════════════════════════
// CANVAS & RESIZE
// ═══════════════════════════════════════════════════════════
const CV  = document.getElementById('c');
const ctx = CV.getContext('2d');
let CW, CH;

const stars = [];

function fit() {
  const rect = CV.getBoundingClientRect();
  const dpr  = Math.min(window.devicePixelRatio || 1, 2);
  CV.width   = Math.round(rect.width  * dpr);
  CV.height  = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  CW = Math.round(rect.width);
  CH = Math.round(rect.height);
  stars.length = 0;
  for (let i = 0; i < 220; i++)
    stars.push({ x:Math.random()*CW, y:Math.random()*CH, r:Math.random()*1.5+0.3, b:Math.random() });
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', ()=>setTimeout(fit,250));

// ═══════════════════════════════════════════════════════════
// PASSWORDS
// (Game data — the strings the player must type. Kept English
//  in every language build on purpose.)
// ═══════════════════════════════════════════════════════════
const COMMON = ['password','123456','admin','qwerty','lucky','welcome',
  'amigo','online','master','login','hello','shadow','pass','abc123',
  'iloveyou','cloud','server','system','football','superman',
  'machine','easy','access','test'];
const WORDS  = ['123abc','blue123','liverpool','met2002','John','gdragon','peter1','birthday1',
  'Michelle','Disney','trustno1','Netflix','87654321','testing1','xyz123','asdf123',
  'bond007','Boston','manutd','apollo13','letmein','jordan23','tacobell','wolverine'];
const PAIRS  = [['Blue','Bird'],['Star','Gate'],['Fire','Wall'],['Dark','Moon'],
  ['Ice','Cap'],['Red','Hawk'],['Sun','Rise'],['Deep','Sea'],
  ['High','Land'],['Wolf','Pack'],['Long','Ship'],['Fast','Lane']];
const SYM = '!@#$%^&*-_+=';
const NUM = '0123456789';

const rnd  = a => a[Math.floor(Math.random()*a.length)];
const rndC = s => s[Math.floor(Math.random()*s.length)];
const shuf = s => s.split('').sort(()=>Math.random()-.5).join('');
const cap  = s => s[0].toUpperCase()+s.slice(1);

// Difficulty rises with wave level: each Rock picks a password tier
// within a band that widens as gLevel grows, so early waves stay easy.
function genPw(lv) {
  switch(lv) {
    case 1: return rnd(COMMON);
    case 2: return rnd(WORDS);
    case 3: { const p=rnd(PAIRS); return p[0]+p[1]+(Math.random()>.5?Math.floor(Math.random()*99+1):''); }
    case 4: return cap(rnd(WORDS))+cap(rnd(WORDS))+Math.floor(Math.random()*900+100)+rndC(SYM);
    case 5: { const e=Array.from({length:2},()=>rndC(SYM+NUM)).join('');
               return shuf(rnd(WORDS).toUpperCase().slice(0,4)+rnd(WORDS)+e).slice(0,11); }
    default:{ const b=shuf(rnd(WORDS).toUpperCase()+rnd(WORDS)+cap(rnd(WORDS)));
               const s=Array.from({length:4},()=>rndC(SYM+NUM)).join('');
               return (b+s).slice(0,12+Math.floor(Math.random()*4)); }
  }
}

// TIERS[0] is unused (levels start at 1). Each tier defines:
//   label  — i18n key for the badge shown on the asteroid
//   col    — neon colour used for glow, lasers and particles
//   pts    — score awarded for cracking this tier's password
//   sr     — asteroid radius as a fraction of canvas width
//   spd    — fall speed (multiplied by screen-height scaling)
const TIERS = [null,
  {label:'tier.common',   col:'#aaaaff', pts: 50,  sr:.046, spd:.35},
  {label:'tier.simple',   col:'#44aaff', pts:100,  sr:.052, spd:.45},
  {label:'tier.moderate', col:'#00ffcc', pts:200,  sr:.060, spd:.60},
  {label:'tier.strong',   col:'#ffaa00', pts:350,  sr:.069, spd:.75},
  {label:'tier.hard',     col:'#ff6622', pts:500,  sr:.077, spd:.90},
  {label:'tier.fortKnox', col:'#ff44aa', pts:800,  sr:.085, spd:1.1},
];

// ═══════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════
let state='menu', score=0, lives=3, gLevel=1;
let rocks=[], parts=[], popups=[];
let lasers=[];          // active laser beam effects
let typed='', target=null;
let frame=0, spawnT=0, spawnI=200, shake=0;
let rafId=null;
let dyingThisFrame=false;

fit(); // must come after stars[] is declared

// ═══════════════════════════════════════════════════════════
// LASER BEAMS
// ═══════════════════════════════════════════════════════════
// A laser is fired each time the player types a correct character.
// It travels from the turret to the asteroid, then fades.
function fireLaser(tx, ty, col) {
  const turretX = CW / 2;
  const turretY = CH - Math.floor(CH * .025) - 2;
  lasers.push({
    x1: turretX, y1: turretY,
    x2: tx,      y2: ty,
    col,
    life: 1,          // 1 → 0
    decay: 0.18,      // fast flash
  });
  sfxLaser();
}

function tickLasers() {
  lasers = lasers.filter(l => l.life > 0);
  lasers.forEach(l => l.life -= l.decay);
}

function drawLasers() {
  lasers.forEach(l => {
    const a = Math.max(0, l.life);
    // Core beam
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth   = 1.5;
    ctx.shadowColor = l.col;
    ctx.shadowBlur  = 18;
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    ctx.stroke();
    // Glow outer
    ctx.strokeStyle = l.col;
    ctx.lineWidth   = 4;
    ctx.shadowBlur  = 30;
    ctx.globalAlpha = a * 0.4;
    ctx.stroke();
    // Impact flash dot at asteroid
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle   = '#ffffff';
    ctx.shadowColor = l.col;
    ctx.shadowBlur  = 24;
    ctx.beginPath();
    ctx.arc(l.x2, l.y2, 4 * a, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

// ═══════════════════════════════════════════════════════════
// ASTEROID
// ═══════════════════════════════════════════════════════════
class Rock {
  constructor() {
    // Choose a password tier inside a level-scaled band
    // (e.g. level 10 can spawn any tier; level 1 stays common/simple).
    const mx=Math.min(6,Math.ceil(gLevel/1.5)), mn=Math.max(1,mx-2);
    this.lv  = mn+Math.floor(Math.random()*(mx-mn+1));
    this.cfg = TIERS[this.lv];
    this.pw  = genPw(this.lv);
    this.ok  = 0;
    this.sz  = Math.max(30, Math.floor(this.cfg.sr * CW));
    const mg = this.sz+20;
    this.x   = mg + Math.random()*(CW-mg*2);
    this.y   = -(this.sz+10);
    this.vx  = (Math.random()-.5)*0.3;
    // vy normalised to a ~580px-tall reference screen so fall speed stays consistent across devices.
    this.vy  = this.cfg.spd*(0.85+Math.random()*0.3)*(CH/580);
    this.ang = Math.random()*Math.PI*2;
    this.spn = (Math.random()-.5)*0.012;
    this.shk = 0;
    const sd = 7+Math.floor(Math.random()*3);
    this.vts = Array.from({length:sd},(_,i)=>{
      const a=(i/sd)*Math.PI*2;
      return {a, r:this.sz*(0.72+0.28*Math.sin(a*2.3+Math.random()*2))};
    });
    this.cks = Array.from({length:6},()=>({a:Math.random()*Math.PI*2, l:Math.random()*.35+.15}));
  }
  update() {
    this.x+=this.vx; this.y+=this.vy; this.ang+=this.spn;
    const m=this.sz+8;
    if(this.x<m&&this.vx<0) this.vx*=-.6;
    if(this.x>CW-m&&this.vx>0) this.vx*=-.6;
    if(this.shk>0) this.shk*=.8;
  }
  draw() {
    const iT=this===target;
    const sx=this.x+(this.shk>.5?(Math.random()-.5)*this.shk*2:0);
    const sy=this.y;
    ctx.save();
    ctx.translate(sx,sy); ctx.rotate(this.ang);
    ctx.shadowColor=this.cfg.col; ctx.shadowBlur=iT?28:10;
    ctx.beginPath();
    this.vts.forEach((v,i)=>{
      const px=Math.cos(v.a)*v.r, py=Math.sin(v.a)*v.r;
      i?ctx.lineTo(px,py):ctx.moveTo(px,py);
    });
    ctx.closePath();
    const g=ctx.createRadialGradient(0,0,0,0,0,this.sz);
    g.addColorStop(0,this.cfg.col+'28'); g.addColorStop(.65,this.cfg.col+'14'); g.addColorStop(1,this.cfg.col+'05');
    ctx.fillStyle=g; ctx.fill();
    ctx.strokeStyle=this.cfg.col+(iT?'ff':'88'); ctx.lineWidth=iT?2.5:1.5; ctx.stroke();
    const prog=this.ok/this.pw.length;
    if(prog>0) {
      const n=Math.ceil(prog*this.cks.length);
      ctx.shadowColor='#fff'; ctx.shadowBlur=5;
      ctx.strokeStyle=`rgba(255,255,255,${.3+prog*.5})`; ctx.lineWidth=1;
      for(let i=0;i<n;i++){
        const c=this.cks[i];
        ctx.beginPath(); ctx.moveTo(0,0);
        ctx.lineTo(Math.cos(c.a)*this.sz*c.l, Math.sin(c.a)*this.sz*c.l); ctx.stroke();
      }
    }
    ctx.restore();
    this._badge(sx, sy-this.sz-7, iT);
    this._label(sx, sy, iT);
  }
  _badge(x,y,iT) {
    const fs=Math.max(7,Math.floor(CW*.009));
    ctx.save(); ctx.textAlign='center';
    ctx.font=`bold ${fs}px 'Orbitron',sans-serif`;
    ctx.fillStyle=this.cfg.col+(iT?'dd':'44');
    ctx.shadowColor=this.cfg.col; ctx.shadowBlur=iT?8:0;
    ctx.fillText(t(this.cfg.label).toUpperCase(),x,y); ctx.restore();
  }
  _label(cx,cy,iT) {
    const pw=this.pw;
    const fs=Math.max(9,Math.min(Math.floor(CW/55), Math.floor(CW*1.6/pw.length/10)));
    const cw=fs*.65, tw=pw.length*cw;
    const sx=cx-tw/2, ly=cy+this.sz+fs+4;
    ctx.font=`bold ${fs}px 'Share Tech Mono',monospace`;
    ctx.textBaseline='middle';
    ctx.fillStyle='#00000099';
    ctx.fillRect(sx-4, ly-fs/2-2, tw+8, fs+4);
    for(let i=0;i<pw.length;i++){
      ctx.textAlign='center';
      const cx2=sx+i*cw+cw/2;
      if(i<this.ok){ ctx.fillStyle='#00ff88'; ctx.shadowColor='#00ff88'; ctx.shadowBlur=10; }
      else if(iT&&i===this.ok){ const p=.55+.45*Math.sin(frame*.18); ctx.fillStyle=`rgba(255,221,0,${p})`; ctx.shadowColor='#ffdd00'; ctx.shadowBlur=12; }
      else { ctx.fillStyle=iT?this.cfg.col+'dd':this.cfg.col+'44'; ctx.shadowBlur=0; }
      ctx.fillText(pw[i],cx2,ly);
    }
    ctx.shadowBlur=0; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }
  gone() { return this.y>CH+100; }
}

// ═══════════════════════════════════════════════════════════
// PARTICLES
// ═══════════════════════════════════════════════════════════
function boom(x,y,col,n=45) {
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, s=1+Math.random()*6;
    parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,decay:.018+Math.random()*.028,sz:2+Math.random()*4,col});
  }
  for(let i=0;i<10;i++)
    parts.push({x,y,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7-2,
      life:1,decay:.022,sz:2,col:'#fff',txt:true,ch:String.fromCharCode(33+Math.floor(Math.random()*60))});
  // The 10 txt particles are printable-symbol "shrapnel" for extra juice.
}
function tickParts() {
  parts=parts.filter(p=>p.life>0);
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.09;p.vx*=.97;p.life-=p.decay;});
}
function drawParts() {
  parts.forEach(p=>{
    ctx.globalAlpha=Math.max(0,p.life);
    if(p.txt){
      ctx.font=`${10+p.sz*2}px 'Share Tech Mono'`;
      ctx.fillStyle=p.col; ctx.shadowColor=p.col; ctx.shadowBlur=6;
      ctx.fillText(p.ch,p.x,p.y);
    } else {
      ctx.beginPath(); ctx.arc(p.x,p.y,p.sz*Math.max(0,p.life),0,Math.PI*2);
      ctx.fillStyle=p.col; ctx.shadowColor=p.col; ctx.shadowBlur=10; ctx.fill();
    }
  });
  ctx.globalAlpha=1; ctx.shadowBlur=0;
}

// ═══════════════════════════════════════════════════════════
// INPUT
// ═══════════════════════════════════════════════════════════
// Two paths feed handleChar(): physical keyboards via document keydown,
// touch devices via a hidden <input> whose 'input' events are drained
// char-by-char (mobile keyboards deliver bursts, paste and autocorrect).
const inp   = document.getElementById('inp');
const kbBtn = document.getElementById('kbBtn');

function openKb() {
  inp.value=''; inp.removeAttribute('readonly'); inp.focus();
  kbBtn.classList.add('active');
}
kbBtn.addEventListener('click', openKb);
inp.addEventListener('blur', ()=>kbBtn.classList.remove('active'));
inp.addEventListener('input', ()=>{
  if(state!=='playing'){inp.value='';return;}
  [...inp.value].forEach(handleChar);
  inp.value='';
});
inp.addEventListener('keydown', e=>{
  if(state!=='playing') return;
  if(e.key==='Backspace'||e.key==='Escape') clearTarget();
});
document.addEventListener('keydown', e=>{
  if(document.activeElement===inp) return;
  if(contactSheet && !contactSheet.hidden) return;
  if(state!=='playing') return;
  if(e.key==='Backspace'||e.key==='Escape'){clearTarget();return;}
  if(e.ctrlKey||e.altKey||e.metaKey||e.key.length!==1) return;
  handleChar(e.key);
});
CV.addEventListener('pointerdown', ()=>{
  if(state==='playing'&&isMobile()) openKb();
});

const isMobile = ()=>window.matchMedia('(hover:none) and (pointer:coarse)').matches;

function clearTarget() {
  if(target){target.ok=0;target=null;}
  typed=''; inp.value=''; syncUI();
}

function handleChar(ch) {
  if(state!=='playing'||ch.length!==1) return;

  // Ensure AudioContext is resumed on first user gesture
  getACtx();

  if(!target) {
    // No asteroid targeted yet: pick the lowest on-screen rock
    // whose password starts with this character.
    let best=null, by=-Infinity;
    rocks.forEach(r=>{ if(r.pw[0]===ch&&r.y>by){best=r;by=r.y;} });
    if(!best){ shake=5; sfxMiss(); return; }
    target=best;
  }

  if(ch===target.pw[target.ok]) {
    target.ok++; typed=target.pw.slice(0,target.ok); target.shk=4;

    // Fire laser from turret to asteroid centre
    fireLaser(target.x, target.y, target.cfg.col);
    sfxKeyHit();

    if(target.ok===target.pw.length) {
      // Destroyed — bigger final laser + explosion
      fireLaser(target.x, target.y, '#ffffff');
      boom(target.x, target.y, target.cfg.col, 65);
      sfxExplode(target.cfg.pts);
      score+=target.cfg.pts;
      popups.push({x:target.x,y:target.y-35,txt:`+${target.cfg.pts}`,life:1,vy:-1.8});
      rocks=rocks.filter(r=>r!==target); target=null; typed='';
    }
  } else {
    // Wrong character: all progress on the current target is lost.
    target.ok=0; target=null; typed=''; shake=10;
    sfxMiss();
  }
  syncUI();
}

// ═══════════════════════════════════════════════════════════
// UI SYNC
// ═══════════════════════════════════════════════════════════
function syncUI() {
  document.getElementById('elScore').textContent=score;
  document.getElementById('elWave').textContent=gLevel;
  document.getElementById('elLives').textContent='♥ '.repeat(Math.max(0,lives)).trim()||'✕';
  document.getElementById('typeBuffer').textContent=
    typed||(target?'▌':(isMobile()?t('buf.tapToType'):t('buf.typeToTarget')));
}

// ═══════════════════════════════════════════════════════════
// GAME CONTROL
// ═══════════════════════════════════════════════════════════
function startGame() {
  if(rafId){cancelAnimationFrame(rafId);rafId=null;}
  document.getElementById('overlay').style.display='none';
  state='playing'; score=0; lives=3; gLevel=1;
  rocks=[]; parts=[]; popups=[]; lasers=[]; typed=''; target=null;
  spawnT=0; spawnI=200; frame=0; shake=0;
  dyingThisFrame=false;
  syncUI();
  startMusic();
  // Delay so the overlay finishes hiding before focus lands on the input.
  if(isMobile()) setTimeout(openKb,400);
  rafId=requestAnimationFrame(loop);
}

function die() {
  if(dyingThisFrame) return;
  dyingThisFrame=true;
  lives--; shake=22;
  sfxBreachAlarm();
  boom(CW/2, CH-28, '#ff3333', 35);
  syncUI();
  if(lives<=0) over();
}

function over() {
  state='gameover';
  stopMusic();
  const ok=score>=500; // ≥500 pts counts as a win
  const ol=document.getElementById('overlay');
  document.getElementById('startScreen').hidden=true;
  document.getElementById('winScreen').hidden=!ok;
  document.getElementById('failScreen').hidden=ok;
  document.getElementById('winScore').textContent=score;
  document.getElementById('failScore').textContent=score;
  const failInline=document.getElementById('failScoreInline');
  if(failInline) failInline.textContent=score;
  // Keep every sound toggle in sync with the current setting.
  document.querySelectorAll('.soundToggle').forEach(cb=>{ cb.checked=soundOn; });
  ol.style.display='flex';
  // Re-start menu loop for starfield
  rafId=requestAnimationFrame(menuLoop);
}

// ═══════════════════════════════════════════════════════════
// MAIN LOOP
// ═══════════════════════════════════════════════════════════
function loop() {
  rafId=null;
  if(state!=='playing') return;
  frame++;
  dyingThisFrame=false;
  // Wave/level scales with score: every 600 pts = +1 level, capped at 10.
  gLevel=Math.min(10,1+Math.floor(score/600));
  // Higher levels spawn rocks more often (lower frame interval).
  spawnI=Math.max(55,210-gLevel*14);
  if(++spawnT>=spawnI){if(rocks.length<9)rocks.push(new Rock());spawnT=0;} // cap keeps the screen readable

  for(const r of [...rocks]) {
    r.update();
    if(r.gone()) {
      if(target===r){target=null;typed='';}
      rocks=rocks.filter(x=>x!==r);
      die();
      if(state!=='playing') return;
    }
  }
  tickParts();
  tickLasers();
  popups=popups.filter(p=>p.life>0);
  popups.forEach(p=>{p.y+=p.vy;p.life-=.018;});

  ctx.clearRect(0,0,CW,CH);
  let ox=0,oy=0;
  if(shake>0){ox=(Math.random()-.5)*7;oy=(Math.random()-.5)*7;shake--;}
  ctx.save(); ctx.translate(ox,oy);

  // Stars
  stars.forEach(s=>{
    const tw=.25+.75*Math.abs(Math.sin(frame*.008+s.b*10));
    ctx.globalAlpha=tw*.55; ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
  });
  ctx.globalAlpha=1;

  // Grid
  const gx=Math.floor(CW/16), gy=Math.floor(CH/10);
  ctx.strokeStyle='#00ff8805'; ctx.lineWidth=1;
  for(let x=0;x<CW;x+=gx){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,CH);ctx.stroke();}
  for(let y=0;y<CH;y+=gy){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(CW,y);ctx.stroke();}

  // Edge markers
  const em=Math.floor(CW*.08);
  ctx.strokeStyle='#ff333315'; ctx.lineWidth=1; ctx.setLineDash([4,8]);
  ctx.beginPath();ctx.moveTo(em,0);ctx.lineTo(em,CH-30);ctx.stroke();
  ctx.beginPath();ctx.moveTo(CW-em,0);ctx.lineTo(CW-em,CH-30);ctx.stroke();
  ctx.setLineDash([]);

  // Defence line + turret
  ctx.save();
  ctx.strokeStyle='#00ff8828'; ctx.setLineDash([8,12]); ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(0,CH-2);ctx.lineTo(CW,CH-2);ctx.stroke();
  ctx.setLineDash([]);
  const tw2=Math.floor(CW*.042), th=Math.floor(CH*.025);
  ctx.fillStyle='#00ff8840'; ctx.shadowColor='#00ff88'; ctx.shadowBlur=12;
  ctx.fillRect(CW/2-tw2/2, CH-th-2, tw2, th);
  ctx.fillRect(CW/2-tw2*.1, CH-th*2-2, tw2*.2, th);
  // Turret barrel tracks target
  if(target){
    const dx=target.x-CW/2, dy=target.y-(CH-th-2);
    const a=Math.atan2(dy,dx);
    ctx.strokeStyle='#00ff88cc'; ctx.lineWidth=2.5;
    ctx.shadowColor='#00ff88'; ctx.shadowBlur=8;
    ctx.beginPath();ctx.moveTo(CW/2,CH-th-2);
    ctx.lineTo(CW/2+Math.cos(a)*th*1.8, CH-th-2+Math.sin(a)*th*1.8);ctx.stroke();
  }
  ctx.restore();

  // Draw order: lasers BEHIND asteroids, particles ON TOP
  drawLasers();
  rocks.forEach(r=>r.draw());
  drawParts();

  // Score popups
  const pfs=Math.max(14,Math.floor(CW*.02));
  ctx.textAlign='center';
  popups.forEach(p=>{
    ctx.globalAlpha=Math.max(0,p.life);
    ctx.font=`bold ${pfs}px 'Orbitron',sans-serif`;
    ctx.fillStyle='#ffdd00'; ctx.shadowColor='#ffdd00'; ctx.shadowBlur=14;
    ctx.fillText(p.txt,p.x,p.y);
  });
  ctx.globalAlpha=1; ctx.shadowBlur=0; ctx.textAlign='left';
  ctx.restore();
  syncUI();
  rafId=requestAnimationFrame(loop);
}

// ═══════════════════════════════════════════════════════════
// MENU STARFIELD
// ═══════════════════════════════════════════════════════════
function menuLoop() {
  rafId=null;
  if(state!=='menu'&&state!=='gameover') return;
  frame++;
  ctx.clearRect(0,0,CW,CH);
  stars.forEach(s=>{
    const tw=.25+.75*Math.abs(Math.sin(frame*.008+s.b*10));
    ctx.globalAlpha=tw*.45; ctx.fillStyle='#fff';
    ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
  });
  ctx.globalAlpha=1;
  rafId=requestAnimationFrame(menuLoop);
}

// ═══════════════════════════════════════════════════════════
// WIRING (buttons, sound toggles, language, share)
// ═══════════════════════════════════════════════════════════
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('playAgainBtn').addEventListener('click', startGame);
document.getElementById('tryAgainBtn').addEventListener('click', startGame);

// Sound toggles appear on every overlay screen — one delegated listener.
document.addEventListener('change', e=>{
  if(e.target.classList && e.target.classList.contains('soundToggle'))
    toggleSound(e.target.checked);
});

// Start the menu loop
rafId=requestAnimationFrame(menuLoop);

/* ---------- Language selector ---------- */
// Each language is a separate HTML file; picking one navigates to it.
const langSelect = document.getElementById('langSelect');
if (langSelect) {
  const langBtn = langSelect.querySelector('.lang-btn');
  const langMenu = langSelect.querySelector('.lang-menu');
  const langItems = [...langMenu.querySelectorAll('li')];
  const langFull = langBtn.querySelector('.lang-full');
  const langCode = langBtn.querySelector('.lang-code');
  const curFile = location.pathname.split('/').pop() || 'index.html';
  const markLang = () => {
    langItems.forEach(li => {
      const on = li.dataset.value === curFile;
      li.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) { langFull.textContent = li.dataset.full; langCode.textContent = li.dataset.code; }
    });
  };
  const closeLang = () => { langMenu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); };
  markLang();
  langBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    langBtn.setAttribute('aria-expanded', String(open));
  });
  langItems.forEach(li => li.addEventListener('click', () => { location.href = li.dataset.value; }));
  document.addEventListener('click', e => { if (!langSelect.contains(e.target)) closeLang(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLang(); });
}

/* ---------- Share ---------- */
async function sharePage(){
  const data = { title: document.title, url: location.href };
  try {
    if (navigator.share) { await navigator.share(data); }
    else { await navigator.clipboard.writeText(location.href); }
  } catch (e) {}
}
const shareBtn = document.getElementById('shareBtn');
if (shareBtn) shareBtn.addEventListener('click', sharePage);
document.querySelectorAll('[data-foot-share]').forEach(b => b.addEventListener('click', sharePage));

/* ---------- Contact dialog ---------- */
const contactSheet = document.getElementById('contactSheet');
const contactBtns = document.querySelectorAll('[data-contact-open]');
const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');
const cfSend = document.getElementById('cfSend');

function closeContact(){ if (contactSheet) contactSheet.hidden = true; }
contactBtns.forEach(btn => btn.addEventListener('click', () => {
  if (!contactSheet) return;
  contactStatus.hidden = true; contactStatus.textContent = '';
  contactStatus.className = 'cStatus';
  contactSheet.hidden = false;
  const n = document.getElementById('cfName'); if (n) n.focus();
}));
document.querySelectorAll('[data-close-contact]').forEach(el => el.addEventListener('click', closeContact));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && contactSheet && !contactSheet.hidden) closeContact(); });

if (contactForm) contactForm.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (cfSend.disabled) return;
  const status = (msg, ok) => {
    contactStatus.hidden = false;
    contactStatus.textContent = msg;
    contactStatus.className = 'cStatus ' + (ok ? 'ok' : 'err');
  };
  const name = document.getElementById('cfName').value.trim();
  const email = document.getElementById('cfEmail').value.trim();
  const message = document.getElementById('cfMessage').value.trim();
  if (!name) { status(t('contact.errName'), false); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status(t('contact.errEmail'), false); return; }
  if (message.length < 10) { status(t('contact.errMessage'), false); return; }
  cfSend.disabled = true;
  const sendLabel = cfSend.querySelector('span');
  const oldLabel = sendLabel ? sendLabel.textContent : '';
  if (sendLabel) sendLabel.textContent = t('contact.sending');
  try {
    const body = new URLSearchParams({
      name, email, message,
      website: document.querySelector('#contactForm [name="website"]').value || ''
    });
    const res = await fetch('https://jctansg.alwaysdata.net/contact/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) {
      contactForm.reset();
      status(t('contact.success'), true);
      setTimeout(closeContact, 2200);
    } else {
      status(t('contact.error'), false);
    }
  } catch (e) {
    status(t('contact.error'), false);
  } finally {
    cfSend.disabled = false;
    if (sendLabel) sendLabel.textContent = oldLabel;
  }
});
