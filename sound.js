/* Sounds for Bayt Kfarchima: the oud (maqam Hijaz) and the derbakeh. Shared by app.js and page.js. */
window.BaytSound = (() => {
  const HIJAZ = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
  const NAMES = ['D', 'E♭', 'F♯', 'G', 'A', 'B♭', 'C', 'D'];
  let actx = null;
  function audio() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function pluck(i, scope, when = 0) {
    const ac = audio(), t = ac.currentTime + when;
    const out = ac.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.35, t + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + 0.5);
    lp.connect(out); out.connect(ac.destination);
    for (const [type, det, g] of [['sawtooth', 0, 0.6], ['triangle', 6, 0.5], ['sine', -4, 0.4]]) {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = type; o.frequency.value = HIJAZ[i]; o.detune.value = det; og.gain.value = g;
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + 1.7);
    }
    setTimeout(() => {
      if (!scope) return;
      const s = scope.querySelectorAll('[data-strings] span')[i];
      if (s) { s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); }
      const n = scope.querySelector('[data-notes]');
      if (n) n.textContent = `Note: ${NAMES[i]}`;
    }, when * 1000);
  }
  function playPhrase(scope) {
    [[4, 0], [3, .32], [2, .56], [1, .8], [2, 1.2], [1, 1.44], [0, 1.68], [0, 2.3], [1, 2.6], [2, 2.84], [3, 3.08], [4, 3.32], [5, 3.6], [4, 3.84], [3, 4.08], [2, 4.4], [1, 4.64], [0, 5.0]]
      .forEach(([n, t]) => pluck(n, scope, t));
  }
  function drum(kind, when = 0) {
    const ac = audio(), t = ac.currentTime + when;
    if (kind === 'dum') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.25);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.5);
    } else {
      const len = Math.floor(ac.sampleRate * 0.12);
      const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
      const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.2; g.gain.value = 0.9;
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t);
    }
  }
  function maqsoum() {
    const beat = 0.24;
    for (let bar = 0; bar < 3; bar++) {
      const b = bar * 8 * beat;
      [['dum', 0], ['tek', 1], ['tek', 3], ['dum', 4], ['tek', 6]].forEach(([k, s]) => drum(k, b + s * beat));
    }
  }

  return { audio, pluck, playPhrase, drum, maqsoum };
})();
