const SoundEngine = (() => {
  let soundMode = 'all'; // 'all' | 'sfx' | 'mute'
  let audioCtx = null;
  let cachedVoices = [];

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    cachedVoices = window.speechSynthesis.getVoices() || [];
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  function pickBestVoice(langPrefix) {
    if (!cachedVoices.length) loadVoices();
    const matching = cachedVoices.filter((v) =>
      v.lang && v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
    );
    if (!matching.length) return null;

    // Prefer natural / Google / Microsoft / local Arabic & English voices
    const preferredKeywords = ['natural', 'google', 'salma', 'hoda', 'zeina', 'laila', 'tariq', 'microsoft'];
    for (const kw of preferredKeywords) {
      const found = matching.find((v) => v.name.toLowerCase().includes(kw));
      if (found) return found;
    }
    return matching[0];
  }

  function getCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', startTimeOffset = 0, gainVal = 0.18) {
    if (soundMode === 'mute') return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playPop() {
    playTone(540, 0.08, 'triangle', 0, 0.14);
  }

  function playBallDrop(stepNum = 1) {
    // Musical ascending pitch as child counts balls!
    const base = 380 + (stepNum % 10) * 45;
    playTone(base, 0.11, 'sine', 0, 0.16);
  }

  function playSuccess() {
    playTone(523.25, 0.12, 'triangle', 0, 0.18);
    playTone(659.25, 0.12, 'triangle', 0.1, 0.18);
    playTone(783.99, 0.22, 'triangle', 0.2, 0.2);
  }

  function playGentleTryAgain() {
    playTone(300, 0.14, 'sine', 0, 0.12);
    playTone(250, 0.18, 'sine', 0.12, 0.1);
  }

  function playWinFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.24, 'triangle', i * 0.12, 0.2));
  }

  function getNativeTTS() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech
      ? window.Capacitor.Plugins.TextToSpeech
      : null;
  }

  function unlockAudio() {
    getCtx();
  }
  window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
  window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });

  async function speak(text, lang = 'ar-SA') {
    if (soundMode !== 'all' || !text) return;

    const nativeTTS = getNativeTTS();
    const prefix = lang.split('-')[0];

    if (nativeTTS) {
      try {
        await nativeTTS.stop().catch(() => {});
        await nativeTTS.speak({
          text: String(text),
          lang,
          rate: prefix === 'ar' ? 0.95 : 0.9,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient'
        });
      } catch (_) {
        // Fallback to base language code (e.g. 'ar' or 'en') if specific locale fails
        try {
          await nativeTTS.speak({
            text: String(text),
            lang: prefix,
            rate: prefix === 'ar' ? 0.95 : 0.9,
            pitch: 1.0,
            volume: 1.0,
            category: 'ambient'
          });
        } catch (__) {}
      }
      return;
    }

    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const bestVoice = pickBestVoice(lang) || pickBestVoice(prefix);
      if (bestVoice) {
        utter.voice = bestVoice;
        utter.lang = bestVoice.lang;
      } else {
        utter.lang = lang;
      }
      utter.rate = prefix === 'ar' ? 0.98 : 0.92;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Ignore speech synthesis errors on unsupported WebViews
    }
  }

  function toggle() {
    const nativeTTS = getNativeTTS();
    if (soundMode === 'all') {
      soundMode = 'sfx';
      if (nativeTTS) nativeTTS.stop().catch(() => {});
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } else if (soundMode === 'sfx') {
      soundMode = 'mute';
    } else {
      soundMode = 'all';
    }
    return soundMode;
  }

  function isEnabled() {
    return soundMode !== 'mute';
  }

  function toArabicNumber(n) {
    const units = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
      'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
    const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون'];
    if (n < 20) return units[n] ?? String(n);
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (u === 0) return tens[t] ?? String(n);
    return `${units[u]} و${tens[t]}`;
  }

  function speakNumber(n, lang = 'ar') {
    if (lang === 'en') {
      speak(String(n), 'en-US');
    } else {
      speak(toArabicNumber(Number(n)), 'ar-SA');
    }
  }

  return {
    playPop,
    playBallDrop,
    playSuccess,
    playGentleTryAgain,
    playWinFanfare,
    speak,
    speakNumber,
    toArabicNumber,
    toggle,
    isEnabled
  };
})();
