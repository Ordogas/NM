const Audio = /* @__PURE__ */ (() => {
  let ac = null, master, amb, cue, verb, verbIn, noiseBuf, bed = null, bedName = "", stimBed = null, timers = [];
  let lastCue = 0;
  const lastBy = {};
  const on = () => !!ac && ac.state === "running";
  function init() {
    if (ac) return ac.resume();
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = 0.7;
    master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    comp.connect(master);
    amb = ac.createGain();
    amb.gain.value = 0.9;
    amb.connect(comp);
    cue = ac.createGain();
    cue.gain.value = 0.8;
    cue.connect(comp);
    verb = ac.createConvolver();
    const len = ac.sampleRate * 3.2, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    verb.buffer = ir;
    verbIn = ac.createGain();
    verbIn.gain.value = 0.5;
    verbIn.connect(verb);
    verb.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return ac.resume();
  }
  const t0 = () => ac.currentTime;
  function noise(type, freq, q, gain, dest) {
    const s = ac.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    s.playbackRate.value = 0.5 + Math.random();
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ac.createGain();
    g.gain.value = gain;
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start();
    return { s, f, g };
  }
  function osc(type, freq, gain, dest, detune = 0) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    const g = ac.createGain();
    g.gain.value = gain;
    o.connect(g);
    g.connect(dest);
    o.start();
    return { o, g };
  }
  function lfo(param, rate, depth) {
    const l = ac.createOscillator();
    l.frequency.value = rate;
    const g = ac.createGain();
    g.gain.value = depth;
    l.connect(g);
    g.connect(param);
    l.start();
    return l;
  }
  function env(dest, a, d, peak) {
    const g = ac.createGain();
    const t = t0();
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(1e-4, t + a + d);
    g.connect(dest);
    return g;
  }
  function blip(type, f1, f2, dur, peak, dest = cue, delay = 0) {
    const t = t0() + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 8e-3);
    g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function burst(type, freq, q, dur, peak, dest = cue, delay = 0, rate = 1) {
    const t = t0() + delay, s = ac.createBufferSource();
    s.buffer = noiseBuf;
    s.playbackRate.value = rate;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 5e-3);
    g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  }
  const every = (ms, fn) => {
    const id = setInterval(() => {
      if (on()) fn();
    }, ms);
    timers.push(id);
    return id;
  };
  const sometimes = (min, max, fn) => {
    let id;
    const go = () => {
      id = setTimeout(() => {
        if (on()) fn();
        go();
      }, min + Math.random() * (max - min));
      timers.push(id);
    };
    go();
  };
  const BEDS = {
    chiba(out) {
      noise("bandpass", 2600, 0.4, 0.07, out);
      noise("highpass", 6e3, 0.3, 0.025, out);
      const h = osc("sawtooth", 60, 0.014, out);
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 200;
      h.g.disconnect();
      h.g.connect(lp);
      lp.connect(out);
      lfo(h.g.gain, 7.3, 6e-3);
      sometimes(5e3, 11e3, () => {
        const n = noise("lowpass", 380, 0.7, 0, out);
        const t = t0();
        n.g.gain.linearRampToValueAtTime(0.09, t + 2);
        n.g.gain.linearRampToValueAtTime(0, t + 4.5);
        setTimeout(() => n.s.stop(), 5e3);
      });
    },
    sprawl(out) {
      noise("lowpass", 160, 0.5, 0.16, out);
      osc("sine", 55, 0.03, out);
      osc("sine", 82.4, 0.018, out, 6);
      sometimes(9e3, 18e3, () => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "triangle";
        const t = t0();
        o.frequency.setValueAtTime(620, t);
        for (let i = 0; i < 4; i++) {
          o.frequency.linearRampToValueAtTime(900, t + i * 1.4 + 0.7);
          o.frequency.linearRampToValueAtTime(620, t + i * 1.4 + 1.4);
        }
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(8e-3, t + 1);
        g.gain.linearRampToValueAtTime(0, t + 5.6);
        o.connect(g);
        g.connect(verbIn);
        o.start();
        o.stop(t + 6);
      });
    },
    istanbul(out) {
      const w = noise("bandpass", 500, 0.8, 0.07, out);
      lfo(w.f.frequency, 0.07, 260);
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;
      lp.connect(out);
      [110, 164.8].forEach((f) => {
        const o = osc("sawtooth", f, 0.01, lp);
      });
      sometimes(7e3, 14e3, () => blip("sine", 660, 655, 3.2, 0.02, verbIn));
    },
    freeside(out) {
      noise("highpass", 4200, 0.4, 0.018, out);
      const g = ac.createGain();
      g.gain.value = 1;
      g.connect(out);
      lfo(g.gain, 0.09, 0.35);
      [261.6, 329.6, 392, 493.9].forEach((f, i) => osc("sine", f, 7e-3, g, i * 4 - 6));
    },
    zion(out) {
      const dl = ac.createDelay(1.5), fb = ac.createGain(), wet = ac.createGain();
      dl.delayTime.value = 0.625;
      fb.gain.value = 0.48;
      wet.gain.value = 0.5;
      dl.connect(fb);
      fb.connect(dl);
      dl.connect(wet);
      wet.connect(out);
      const beat = 60 / 72, bass = [55, 55, 65.4, 73.4, 55, 49, 55, 61.7];
      let step = 0;
      every(beat * 500, () => {
        const t = t0();
        const s = step % 8;
        if (s % 2 === 0) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.setValueAtTime(90, t);
          o.frequency.exponentialRampToValueAtTime(42, t + 0.25);
          g.gain.setValueAtTime(0.32, t);
          g.gain.exponentialRampToValueAtTime(1e-3, t + 0.4);
          o.connect(g);
          g.connect(out);
          o.start(t);
          o.stop(t + 0.45);
          const b = ac.createOscillator(), bg = ac.createGain(), bl = ac.createBiquadFilter();
          bl.type = "lowpass";
          bl.frequency.value = 240;
          b.type = "sawtooth";
          b.frequency.value = bass[(step / 2 | 0) % 8];
          bg.gain.setValueAtTime(0.05, t);
          bg.gain.exponentialRampToValueAtTime(1e-3, t + beat * 0.9);
          b.connect(bl);
          bl.connect(bg);
          bg.connect(out);
          b.start(t);
          b.stop(t + beat);
        } else {
          [220, 261.6, 329.6].forEach((f) => {
            const o = ac.createOscillator(), g = ac.createGain(), hp = ac.createBiquadFilter();
            hp.type = "bandpass";
            hp.frequency.value = 1400;
            o.type = "square";
            o.frequency.value = f;
            g.gain.setValueAtTime(0.012, t);
            g.gain.exponentialRampToValueAtTime(5e-4, t + 0.12);
            o.connect(hp);
            hp.connect(g);
            g.connect(dl);
            g.connect(out);
            o.start(t);
            o.stop(t + 0.15);
          });
        }
        step++;
      });
      noise("lowpass", 300, 0.5, 0.03, out);
    },
    straylight(out) {
      osc("sine", 41.2, 0.06, out);
      osc("sine", 61.7, 0.03, out, 4);
      noise("lowpass", 240, 0.4, 0.04, out);
      sometimes(1800, 5200, () => blip("sine", 1300 + Math.random() * 500, 700, 0.18, 0.05, verbIn));
    },
    matrix(out) {
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 300;
      lp.connect(out);
      osc("sawtooth", 55, 0.03, lp);
      osc("sawtooth", 55.4, 0.03, lp);
      const dl = ac.createDelay(1), fb = ac.createGain();
      dl.delayTime.value = 0.375;
      fb.gain.value = 0.35;
      dl.connect(fb);
      fb.connect(dl);
      dl.connect(out);
      const scale = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
      const pat = [0, 4, 2, 5, 1, 6, 3, 7, 0, 5, 2, 8, 4, 6, 1, 3];
      let i = 0;
      every(125, () => {
        const t = t0();
        const f = scale[pat[i % 16]] * (i % 32 < 16 ? 1 : 1.5);
        const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter();
        o.type = "square";
        o.frequency.value = f;
        fl.type = "lowpass";
        fl.frequency.setValueAtTime(2400, t);
        fl.frequency.exponentialRampToValueAtTime(400, t + 0.1);
        g.gain.setValueAtTime(0.022, t);
        g.gain.exponentialRampToValueAtTime(5e-4, t + 0.11);
        o.connect(fl);
        fl.connect(g);
        g.connect(out);
        g.connect(dl);
        o.start(t);
        o.stop(t + 0.13);
        i++;
      });
    },
    beach(out) {
      const s = noise("lowpass", 900, 0.5, 0, out);
      const t = t0();
      lfo(s.g.gain, 0.085, 0.09);
      s.g.gain.value = 0.1;
      noise("bandpass", 1800, 0.5, 0.015, out);
    },
    title(out) {
      noise("highpass", 5e3, 0.3, 0.02, out);
      osc("sine", 49, 0.03, out);
    }
  };
  function setScene(name) {
    if (!on() || name === bedName) return;
    bedName = name;
    timers.forEach((id) => {
      clearInterval(id);
      clearTimeout(id);
    });
    timers = [];
    const old = bed;
    if (old) {
      old.gain.setTargetAtTime(1e-4, t0(), 0.6);
      setTimeout(() => old.disconnect(), 3e3);
    }
    const g = ac.createGain();
    g.gain.value = 1e-4;
    g.connect(amb);
    g.gain.setTargetAtTime(1, t0(), 0.9);
    (BEDS[name] || BEDS.title)(g);
    bed = g;
    if (stimBed) setStim(true, true);
  }
  function setStim(v, force) {
    if (!on()) return;
    if (stimBed && (!v || force)) {
      const o = stimBed;
      o.gain.setTargetAtTime(1e-4, t0(), 0.3);
      clearInterval(o._id);
      setTimeout(() => o.disconnect(), 1500);
      stimBed = null;
    }
    if (v && !stimBed) {
      const g = ac.createGain();
      g.gain.value = 1;
      g.connect(amb);
      stimBed = g;
      g._id = setInterval(() => {
        if (!on()) return;
        blip("sine", 70, 38, 0.16, 0.22, g);
        blip("sine", 64, 36, 0.14, 0.14, g, 0.22);
      }, 860);
    }
  }
  const CUESND = {
    rain() {
      burst("highpass", 5e3, 0.3, 0.9, 0.06);
    },
    neon() {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sawtooth";
      o.frequency.value = 120;
      const t = t0();
      g.gain.setValueAtTime(0, t);
      for (let i = 0; i < 6; i++) g.gain.setValueAtTime(i % 2 ? 0 : 0.03, t + i * 0.05);
      g.gain.setValueAtTime(0, t + 0.35);
      o.connect(g);
      g.connect(cue);
      o.start();
      o.stop(t + 0.4);
    },
    static() {
      burst("highpass", 1200, 0.2, 0.45, 0.18);
      burst("bandpass", 3e3, 2, 0.3, 0.08, cue, 0.05, 1.7);
    },
    shot() {
      burst("lowpass", 2400, 0.5, 0.22, 0.55);
      blip("sine", 140, 40, 0.3, 0.5);
      burst("bandpass", 900, 0.7, 1.2, 0.08, verbIn, 0.02);
    },
    boom() {
      blip("sine", 80, 25, 1.6, 0.7);
      burst("lowpass", 500, 0.4, 2.2, 0.45);
      burst("lowpass", 200, 0.4, 2.5, 0.2, verbIn);
    },
    glass() {
      burst("highpass", 3500, 0.5, 0.35, 0.25);
      [2300, 3100, 4400, 5200].forEach((f, i) => blip("sine", f, f * 0.98, 0.5, 0.04, cue, i * 0.04));
    },
    phone() {
      for (let k = 0; k < 2; k++) {
        const t = t0() + k * 0.5;
        [440, 480].forEach((f) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = f;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.05, t + 0.02);
          g.gain.setValueAtTime(0.05, t + 0.38);
          g.gain.linearRampToValueAtTime(0, t + 0.4);
          o.connect(g);
          g.connect(cue);
          o.start(t);
          o.stop(t + 0.42);
        });
      }
    },
    ding() {
      blip("sine", 1046, 1040, 1.2, 0.08, cue);
      blip("sine", 1318, 1310, 1.4, 0.05, verbIn, 0.02);
    },
    door() {
      blip("sine", 90, 50, 0.25, 0.3);
      burst("lowpass", 600, 0.5, 0.2, 0.15);
    },
    blade() {
      burst("highpass", 6e3, 1, 0.25, 0.12);
      blip("sine", 3800, 5200, 0.25, 0.05);
    },
    laser() {
      blip("sawtooth", 2400, 300, 0.3, 0.08);
    },
    heart() {
      blip("sine", 70, 38, 0.16, 0.35);
      blip("sine", 64, 36, 0.14, 0.22, cue, 0.22);
    },
    flat() {
      const t = t0(), o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine";
      o.frequency.value = 1e3;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.01);
      g.gain.setValueAtTime(0.06, t + 1.4);
      g.gain.linearRampToValueAtTime(0, t + 1.5);
      o.connect(g);
      g.connect(cue);
      o.start();
      o.stop(t + 1.6);
    },
    jack() {
      blip("sawtooth", 80, 1800, 0.7, 0.07);
      burst("bandpass", 2e3, 3, 0.5, 0.06, cue, 0.5);
    },
    data() {
      for (let i = 0; i < 5; i++) blip("square", 800 + Math.random() * 2400, 900, 0.05, 0.03, cue, i * 0.06);
    },
    siren() {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle";
      const t = t0();
      o.frequency.setValueAtTime(600, t);
      o.frequency.linearRampToValueAtTime(950, t + 0.6);
      o.frequency.linearRampToValueAtTime(600, t + 1.2);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.1);
      g.gain.linearRampToValueAtTime(0, t + 1.25);
      o.connect(g);
      g.connect(verbIn);
      g.connect(cue);
      o.start();
      o.stop(t + 1.3);
    },
    dub() {
      blip("sine", 55, 50, 0.9, 0.25);
      [220, 261.6, 329.6].forEach((f) => blip("square", f, f, 0.12, 0.015, verbIn, 0.3));
    },
    rotor() {
      const n = noise("lowpass", 500, 0.6, 0, cue);
      const t = t0();
      for (let i = 0; i < 16; i++) {
        n.g.gain.setValueAtTime(0.12 * (1 - i / 16), t + i * 0.08);
        n.g.gain.setValueAtTime(0.01, t + i * 0.08 + 0.04);
      }
      setTimeout(() => n.s.stop(), 1500);
    },
    whisper() {
      burst("bandpass", 2800, 4, 0.8, 0.05);
      burst("bandpass", 1900, 5, 0.7, 0.03, cue, 0.15);
    },
    scream() {
      burst("bandpass", 1500, 2, 0.5, 0.12);
      blip("sawtooth", 900, 600, 0.5, 0.03);
    },
    spark() {
      for (let i = 0; i < 7; i++) burst("highpass", 3e3, 0.5, 0.03, 0.12, cue, Math.random() * 0.3);
    },
    drip() {
      blip("sine", 1400, 700, 0.15, 0.07, verbIn);
      blip("sine", 1400, 700, 0.12, 0.04);
    },
    gust() {
      const n = noise("bandpass", 700, 0.7, 0, cue);
      const t = t0();
      n.g.gain.linearRampToValueAtTime(0.1, t + 0.6);
      n.f.frequency.linearRampToValueAtTime(1400, t + 0.8);
      n.g.gain.linearRampToValueAtTime(0, t + 1.8);
      setTimeout(() => n.s.stop(), 2e3);
    },
    surf() {
      const n = noise("lowpass", 1e3, 0.5, 0, cue);
      const t = t0();
      n.g.gain.linearRampToValueAtTime(0.12, t + 1);
      n.g.gain.linearRampToValueAtTime(0, t + 3);
      setTimeout(() => n.s.stop(), 3200);
    },
    engine() {
      blip("sawtooth", 45, 38, 1.4, 0.1);
      burst("lowpass", 180, 0.5, 1.4, 0.2);
    },
    twinkle() {
      [1760, 2093, 2637].forEach((f, i) => blip("sine", f, f, 0.6, 0.02, verbIn, i * 0.12));
    },
    keys() {
      for (let i = 0; i < 6; i++) burst("bandpass", 2500 + Math.random() * 1500, 3, 0.025, 0.09, cue, i * 0.07 + Math.random() * 0.03);
    },
    lighter() {
      burst("highpass", 4e3, 1, 0.04, 0.15);
      burst("bandpass", 1200, 0.5, 0.6, 0.04, cue, 0.05);
    },
    pain() {
      blip("sine", 60, 40, 0.5, 0.25);
    },
    blood() {
      blip("sine", 55, 40, 0.4, 0.18);
    },
    laugh() {
      burst("bandpass", 900, 6, 0.08, 0.04);
      burst("bandpass", 950, 6, 0.08, 0.035, cue, 0.15);
      burst("bandpass", 880, 6, 0.08, 0.03, cue, 0.3);
    }
  };
  function play(name) {
    if (!on() || !CUESND[name]) return false;
    const now = performance.now();
    if (now - lastCue < 320 || now - (lastBy[name] || 0) < 1400) return false;
    lastCue = now;
    lastBy[name] = now;
    try {
      CUESND[name]();
    } catch (e) {
    }
    return true;
  }
  function jackIn() {
    if (!on()) return;
    blip("sawtooth", 60, 2400, 1.1, 0.09);
    burst("highpass", 2e3, 0.3, 0.9, 0.1, cue, 0.2);
  }
  function jackOut() {
    if (!on()) return;
    burst("highpass", 800, 0.2, 0.6, 0.2);
    blip("sine", 1600, 60, 0.5, 0.08);
  }
  return {
    init,
    play,
    setScene,
    setStim,
    jackIn,
    jackOut,
    on,
    volume(v) {
      if (master) master.gain.setTargetAtTime(v, t0(), 0.05);
    },
    pause() {
      if (ac) {
        ac.suspend();
        bedName = "";
      }
    },
    get bedName() {
      return bedName;
    },
    reset() {
      bedName = "";
    }
  };
})();
