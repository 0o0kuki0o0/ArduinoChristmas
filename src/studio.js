// Studio: Raster anklicken -> Beat, Playback per Web Audio, Export als Arduino-Sketch.

const STEP_MS = 200;
const GAP_MS = 40;

// Raster-Maße (müssen zu .beat-cell / .beat-label in index.css passen).
const CELL_WIDTH = 28;
const CELL_GAP = 4;
const LABEL_WIDTH = 32;
const MIN_STEPS = 8;
const MAX_STEPS = 64;

// Von oben (hoch) nach unten (tief).
const NOTES = [
  { name: 'C6', freq: 1047 },
  { name: 'B5', freq: 988 },
  { name: 'A5', freq: 880 },
  { name: 'G5', freq: 784 },
  { name: 'F5', freq: 698 },
  { name: 'E5', freq: 659 },
  { name: 'D5', freq: 587 },
  { name: 'C5', freq: 523 },
];

const melody = [];

let audioContext = null;
let playing = false;
let stopTimer = null;
let voices = [];
let gridObserver = null;

const showToast = (config) => document.getElementById('toaster')?.toast(config);

const usedSteps = () => {
  for (let i = melody.length - 1; i >= 0; i -= 1) {
    if (melody[i]) return i + 1;
  }
  return 0;
};

const formatSketch = (notes) => {
  const steps = notes.length;
  if (!steps) return null;

  const defines = NOTES.filter((note) => notes.includes(note))
    .map((note) => `#define ${note.name} ${note.freq}`)
    .join('\n');

  const melodieRows = [];
  const dauerRows = [];

  for (let i = 0; i < steps; i += 4) {
    const row = notes.slice(i, Math.min(i + 4, steps));
    melodieRows.push(
      `  ${row.map((note) => (note ? note.name : '0')).join(', ')}`,
    );
    dauerRows.push(`  ${row.map(() => STEP_MS).join(', ')}`);
  }

  return `int Taster = 6;
int Tasterstatus = 0;

${defines}

int melodie[] = {
${melodieRows.join(',\n')}
};

int dauer[] = {
${dauerRows.join(',\n')}
};

void setup() {
  pinMode(Taster, INPUT);
}

void loop() {
  Tasterstatus = digitalRead(Taster);

  if (Tasterstatus == HIGH) {

    for (int i = 0; i < ${steps}; i++) {
      if (melodie[i] == 0) {
        delay(dauer[i]);
      } else {
        tone(8, melodie[i]);
        delay(dauer[i]);
        noTone(8);
      }
      delay(40);
    }

    delay(500);
  }
}`;
};

const buildSketch = () => {
  const steps = usedSteps();
  return steps ? formatSketch(melody.slice(0, steps)) : null;
};

// Beispiel für die Doku: so sieht die Vorlage des Editors aus.
export const exampleSketch = () =>
  formatSketch([NOTES[7], NOTES[5], NOTES[0]]) ?? '';

const markCells = (grid) => {
  for (const cell of grid.querySelectorAll('.beat-cell')) {
    const note = NOTES.find((entry) => entry.name === cell.dataset.note);
    const on = melody[Number(cell.dataset.step)] === note;
    if (on) cell.dataset.on = 'true';
    else delete cell.dataset.on;
    cell.setAttribute('aria-pressed', String(on));
  }
};

const buildGrid = (grid) => {
  grid.textContent = '';

  for (const note of NOTES) {
    const row = document.createElement('div');
    row.className = 'beat-row';

    const label = document.createElement('span');
    label.className = 'beat-label';
    label.textContent = note.name;

    row.append(label);

    for (let step = 0; step < melody.length; step += 1) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'beat-cell';
      cell.dataset.step = String(step);
      cell.dataset.note = note.name;
      cell.setAttribute('aria-pressed', 'false');
      cell.setAttribute('aria-label', `Schritt ${step + 1}, Ton ${note.name}`);
      row.append(cell);
    }

    grid.append(row);
  }
};

const ensureAudio = () => {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  return audioContext;
};

const stopPlayback = (playButton) => {
  for (const voice of voices) {
    try {
      voice.stop();
    } catch {
      // schon beendet
    }
  }
  voices = [];
  clearTimeout(stopTimer);
  playing = false;
  playButton.textContent = 'Play';
};

const startPlayback = (playButton) => {
  const context = ensureAudio();
  if (!context) return false;

  if (context.state === 'suspended') context.resume();

  const steps = usedSteps();
  if (!steps) return false;

  const duration = STEP_MS / 1000;
  const stepTime = (STEP_MS + GAP_MS) / 1000;
  let time = context.currentTime + 0.08;

  voices = [];

  for (let i = 0; i < steps; i += 1) {
    const note = melody[i];

    if (note) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = 'square';
      oscillator.frequency.value = note.freq;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.15, time + 0.01);
      gain.gain.setValueAtTime(0.15, time + duration - 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      oscillator.connect(gain).connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time + duration);
      voices.push(oscillator);
    }

    time += stepTime;
  }

  playing = true;
  playButton.textContent = 'Stopp';
  stopTimer = setTimeout(
    () => stopPlayback(playButton),
    steps * (STEP_MS + GAP_MS) + 300,
  );

  return true;
};

const fitGrid = (grid) => {
  const width = grid.clientWidth;
  const fit = width
    ? Math.floor((width - LABEL_WIDTH - CELL_GAP) / (CELL_WIDTH + CELL_GAP))
    : 0;
  const target = Math.min(MAX_STEPS, Math.max(MIN_STEPS, fit));

  if (target <= melody.length) return;

  while (melody.length < target) melody.push(null);
  buildGrid(grid);
  markCells(grid);
};

export const initStudio = ({ copyText }) => {
  const grid = document.getElementById('beat-grid');
  const playButton = document.getElementById('beat-play');
  const copyButton = document.getElementById('beat-copy');

  if (!grid || !playButton || !copyButton) return () => {};

  const layout = () => fitGrid(grid);

  layout();

  if ('ResizeObserver' in window) {
    if (!gridObserver) {
      gridObserver = new ResizeObserver(layout);
      gridObserver.observe(grid);
    }
  } else {
    window.addEventListener('resize', layout);
  }

  grid.addEventListener('click', (event) => {
    const cell = event.target.closest('.beat-cell');
    if (!cell) return;

    const step = Number(cell.dataset.step);
    const note = NOTES.find((entry) => entry.name === cell.dataset.note);
    melody[step] = melody[step] === note ? null : note;
    markCells(grid);
  });

  playButton.addEventListener('click', () => {
    if (playing) {
      stopPlayback(playButton);
      return;
    }

    if (!startPlayback(playButton)) {
      showToast({
        category: 'warning',
        title: 'Noch keine Töne',
        description: 'Klick erst ein paar Kästchen im Raster an.',
      });
    }
  });

  copyButton.addEventListener('click', () => {
    const sketch = buildSketch();

    if (!sketch) {
      showToast({
        category: 'warning',
        title: 'Noch keine Töne',
        description: 'Klick erst ein paar Kästchen im Raster an.',
      });
      return;
    }

    copyText(sketch);
  });

  return layout;
};
