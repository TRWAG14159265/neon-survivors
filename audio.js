/* Neon Survivors — Pumping Dark-Synthwave BGM & Addictive Gem-Vacuum SFX (Web Audio API) */
(() => {
  'use strict';

  const KEY_MUSIC = 'neon_survivors_music_v1';
  const KEY_SFX = 'neon_survivors_sfx_v1';

  let ctx = null;
  let musicOn = localStorage.getItem(KEY_MUSIC) !== '0';
  let sfxOn = localStorage.getItem(KEY_SFX) !== '0';
  let playing = false;
  let bgmTimer = null;
  let step = 0;
  let gemPitch = 0;
  let lastGemAt = 0;
  let lastHitAt = 0;

  // Driving gothic-synthwave Vampire Survivors inspired minor bass & arp!
  const BASS = [110.0, 110.0, 130.81, 146.83, 110.0, 110.0, 98.0, 103.83];
  const ARP = [
    440, 523.25, 659.25, 523.25, 440, 659.25, 587.33, 523.25,
    392, 493.88, 587.33, 493.88, 415.30, 493.88, 659.25, 783.99
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, vol, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function tickBgm() {
    if (!musicOn || !playing) return;
    const f = ARP[step % ARP.length];
    tone(f, 0.14, 'triangle', 0.026);
    if (step % 2 === 0) {
      const b = BASS[Math.floor(step / 2) % BASS.length];
      tone(b, 0.24, 'sawtooth', 0.024);
    }
    step++;
  }

  function syncBgm() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (musicOn && playing) {
      bgmTimer = setInterval(tickBgm, 150);
    }
  }

  window.SurvAudio = {
    unlock() {
      ensureCtx();
      syncBgm();
    },
    isMusicOn() { return musicOn; },
    isSfxOn() { return sfxOn; },
    setPlaying(v) {
      playing = Boolean(v);
      syncBgm();
    },
    toggleMusic() {
      musicOn = !musicOn;
      try { localStorage.setItem(KEY_MUSIC, musicOn ? '1' : '0'); } catch (_) {}
      syncBgm();
    },
    toggleSfx() {
      sfxOn = !sfxOn;
      try { localStorage.setItem(KEY_SFX, sfxOn ? '1' : '0'); } catch (_) {}
    },
    playGem() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      if (now - lastGemAt < 0.032) return;
      // Rising combo pitch when vacuuming streaks of gems!
      if (now - lastGemAt > 0.35) gemPitch = 0;
      else gemPitch = Math.min(14, gemPitch + 1);
      lastGemAt = now;
      const freq = 660 * Math.pow(1.06, gemPitch);
      tone(freq, 0.075, 'sine', 0.05);
    },
    playHit() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      if (now - lastHitAt < 0.045) return;
      lastHitAt = now;
      tone(190 + Math.random() * 80, 0.05, 'triangle', 0.035);
    },
    playLightning() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1180, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.14);
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    },
    playBoom() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.24);
      g.gain.setValueAtTime(0.085, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    },
    playLevelUp() {
      if (!sfxOn) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.22, 'triangle', 0.075, i * 0.065);
      });
    },
    playChest() {
      if (!sfxOn) return;
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) => {
        tone(f, 0.28, 'sine', 0.085, i * 0.07);
      });
    },
    playMagnet() {
      if (!sfxOn) return;
      [440, 660, 880, 1320].forEach((f, i) => {
        tone(f, 0.18, 'sine', 0.065, i * 0.04);
      });
    },
    playHurt() {
      if (!sfxOn) return;
      tone(130, 0.16, 'square', 0.08);
    }
  };
})();
