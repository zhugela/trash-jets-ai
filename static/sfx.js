let muted = false;
let ctx;
let lastCrisisAt = -Infinity;
const AudioCtor = window.AudioContext || window.webkitAudioContext;

function unlock() {
  try {
    if (AudioCtor && !ctx) ctx = new AudioCtor();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  } catch (_) {}
}

window.addEventListener("pointerdown", unlock, { once: true });
window.addEventListener("keydown", unlock, { once: true });

function tone(freq, duration = 0.12, type = "sine") {
  if (muted) return;
  try {
    unlock();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (_) {}
}

const button = document.getElementById("sfxToggle");
button?.addEventListener("click", () => {
  muted = !muted;
  button.textContent = muted ? "🔇 静音" : "🔊 音效";
  if (!muted) tone(660, 0.08);
});

window.trashJetsSfx = {
  unlock,
  setMuted: (value) => { muted = !!value; },
  crisis: () => {
    const now = performance.now();
    if (now - lastCrisisAt < 850) return;
    lastCrisisAt = now;
    tone(880, 0.08, "square");
  },
  repair: () => tone(220, 0.1, "triangle"),
  success: () => tone(660, 0.18),
  fail: () => tone(160, 0.22, "sawtooth"),
  victory: () => { tone(523, 0.12); setTimeout(() => tone(784, 0.18), 100); },
};
