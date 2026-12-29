let muted = false;`nconst AudioCtor = window.AudioContext || window.webkitAudioContext;`nfunction unlock(){ try { if(AudioCtor){ ctx ||= new AudioCtor(); ctx.resume(); } } catch (_) {} }`nwindow.addEventListener("pointerdown", unlock, {once:true}); window.addEventListener("keydown", unlock, {once:true});
let ctx;
function tone(freq, duration=.12, type="sine") { if (muted) return; try { unlock(); const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(.04,ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration); o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+duration); } catch (_) {} }
const button=document.getElementById("sfxToggle");
button?.addEventListener("click",()=>{ muted=!muted; button.textContent=muted?"🔇 静音":"🔊 音效"; if(!muted) tone(660,.08); });
window.trashJetsSfx={ unlock, setMuted:(v)=>{muted=!!v;}, crisis:()=>tone(880,.08,"square"), repair:()=>tone(220,.1,"triangle"), success:()=>tone(660,.18), fail:()=>tone(160,.22,"sawtooth"), victory:()=>{tone(523,.12);setTimeout(()=>tone(784,.18),100);} };

