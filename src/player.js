// Kleiner Vorhör-Player für die Lied-Karten: liest Noten aus dem Arduino-Sketch.

let audioContext = null;

const getContext = () => {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  return audioContext;
};

export const parseSketch = (text) => {
  if (typeof text !== 'string') return null;

  const defines = new Map();
  for (const match of text.matchAll(/#define\s+([A-Za-z]\d+)\s+(\d+)/g)) {
    defines.set(match[1], Number(match[2]));
  }

  const melodie = text.match(/int\s+melodie\s*\[\s*\]\s*=\s*\{([\s\S]*?)\}/);
  const dauer = text.match(/int\s+dauer\s*\[\s*\]\s*=\s*\{([\s\S]*?)\}/);

  if (!melodie || !dauer) return null;

  const names = melodie[1]
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  const durations = dauer[1]
    .split(',')
    .map((entry) => Number(entry.trim()))
    .filter((value) => !Number.isNaN(value));

  if (!names.length || names.length !== durations.length) return null;

  return names.map((name, index) => ({
    freq: defines.get(name) ?? Number(name),
    ms: durations[index],
  }));
};

export const playMelody = (notes) => {
  const context = getContext();
  if (!context || !notes?.length) return null;

  if (context.state === 'suspended') context.resume();

  const voices = [];
  const startedAt = context.currentTime + 0.06;
  let time = startedAt;

  for (const note of notes) {
    const duration = note.ms / 1000;

    if (note.freq > 0) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = 'square';
      oscillator.frequency.value = note.freq;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.14, time + 0.01);
      gain.gain.setValueAtTime(0.14, time + duration - 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      oscillator.connect(gain).connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time + duration);
      voices.push(oscillator);
    }

    // delay(40) aus dem Sketch
    time += duration + 0.04;
  }

  return {
    total: (time - startedAt) * 1000,
    stop() {
      for (const voice of voices) {
        try {
          voice.stop();
        } catch {
          // schon beendet
        }
      }
    },
  };
};
