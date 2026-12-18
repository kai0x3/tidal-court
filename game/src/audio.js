// Tiny synthesized sound effects — no audio files, no network.
window.TidalAudio = (() => {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (when || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    play(name) {
      if (name === 'draw') tone(620, 0.12, 'triangle', 0.08);
      else if (name === 'play') { tone(440, 0.14, 'triangle', 0.12); tone(660, 0.18, 'triangle', 0.1, 0.07); }
      else if (name === 'attack') { tone(180, 0.16, 'sawtooth', 0.1); tone(90, 0.2, 'square', 0.07, 0.03); }
      else if (name === 'hurt') tone(220, 0.2, 'sawtooth', 0.1);
      else if (name === 'spell') { tone(880, 0.2, 'sine', 0.1); tone(1174, 0.28, 'sine', 0.09, 0.09); }
      else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.13, i * 0.13));
      else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, i * 0.15));
      else if (name === 'click') tone(740, 0.07, 'triangle', 0.06);
    },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
})();
