import 'basecoat-css/all';
import './index.css';
import './snow.js';
import { getAllSongs } from './library.js';
import { initStudio } from './studio.js';
import { parseSketch, playMelody } from './player.js';
import { initDoku } from './doku.js';
import {
  getSongSketch,
  getTestSketch,
  isSongVisible,
  isTestSketchVisible,
} from './visibility.js';

const CLIPBOARD_TEXT = 'hello world';

const toaster = document.getElementById('toaster');

const themeToggle = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const moonIcon = document.getElementById('theme-icon-moon');
const sunIcon = document.getElementById('theme-icon-sun');

const songGrid = document.getElementById('song-grid');
const testSketchButton = document.getElementById('test-sketch-button');

const findSong = (id) => getAllSongs().find((song) => song.id === id);

const writeToClipboard = async (text) => {
  if (window.desktopClipboard?.writeText) {
    await window.desktopClipboard.writeText(text);
    return;
  }
  await navigator.clipboard.writeText(text);
};

const copyText = async (text) => {
  try {
    await writeToClipboard(text);
    toaster?.toast({
      category: 'success',
      title: 'Kopiert',
      description:
        text.length > 80
          ? 'Der Inhalt liegt jetzt in der Zwischenablage.'
          : `„${text}“ ist jetzt in der Zwischenablage.`,
      cancel: { label: 'Schließen' },
    });
    return true;
  } catch (error) {
    console.error('Clipboard write failed', error);
    toaster?.toast({
      category: 'error',
      title: 'Kopieren fehlgeschlagen',
      description:
        'Der Text konnte nicht in die Zwischenablage kopiert werden.',
    });
    return false;
  }
};

const songCard = (song) => `
  <div class="card" data-song="${song.id}">
    <img
      class="aspect-video w-full object-cover"
      src="${song.cover}"
      alt="${song.coverAlt}"
    />
    <header>
      <h3>${song.title}</h3>
    </header>
    <footer class="flex flex-wrap gap-2">
      <button type="button" class="btn" data-size="sm" data-play>
        <svg data-icon="inline-start" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="6 3 20 12 6 21 6 3" />
        </svg>
        Play
      </button>
      <button type="button" class="btn" data-variant="outline" data-size="sm" data-copy="${getSongSketch(song)}">
        <svg data-icon="inline-start" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </svg>
        Kopieren
      </button>
    </footer>
  </div>
`;

const renderSongs = () => {
  if (!songGrid) return;

  const visible = getAllSongs().filter(isSongVisible);

  songGrid.innerHTML = visible.length
    ? visible.map(songCard).join('')
    : '<p class="text-sm text-muted-foreground">Alle Karten sind ausgeblendet – in der Doku wieder einschaltbar.</p>';
};

const syncTestSketch = () => {
  if (!testSketchButton) return;
  testSketchButton.hidden = !isTestSketchVisible();
  testSketchButton.dataset.copy = getTestSketch();
};

let playingSongButton = null;
let songStop = null;
let songTimer = null;

const stopSongPlayback = () => {
  songStop?.();
  songStop = null;
  clearTimeout(songTimer);
  if (playingSongButton) playingSongButton.textContent = 'Play';
  playingSongButton = null;
};

songGrid?.addEventListener('click', (event) => {
  const playButton = event.target.closest('[data-play]');
  if (!playButton) return;

  if (playingSongButton === playButton) {
    stopSongPlayback();
    return;
  }

  stopSongPlayback();

  const song = findSong(playButton.closest('[data-song]')?.dataset.song);
  const notes = song ? parseSketch(getSongSketch(song)) : null;

  if (!notes) {
    toaster?.toast({
      category: 'warning',
      title: 'Keine Noten gefunden',
      description: 'Aus diesem Sketch konnte ich keinen Tonablauf lesen.',
    });
    return;
  }

  const playback = playMelody(notes);
  if (!playback) return;

  playingSongButton = playButton;
  playButton.textContent = 'Stopp';
  songStop = playback.stop;
  songTimer = setTimeout(stopSongPlayback, playback.total + 250);
});

const syncThemeUi = () => {
  const dark = document.documentElement.classList.contains('dark');
  if (themeLabel)
    themeLabel.textContent = dark ? 'Helles Theme' : 'Dunkles Theme';
  themeToggle?.setAttribute(
    'aria-label',
    dark ? 'Zum hellen Theme wechseln' : 'Zum dunklen Theme wechseln',
  );
  themeToggle?.setAttribute('aria-pressed', String(dark));
  if (moonIcon) moonIcon.hidden = dark;
  if (sunIcon) sunIcon.hidden = !dark;
};

themeToggle?.addEventListener('click', () => {
  if (window.basecoat?.theme) {
    window.basecoat.theme.toggle();
  } else {
    document.documentElement.classList.toggle('dark');
  }
  syncThemeUi();
});

document.addEventListener('basecoat:themechange', syncThemeUi);

// Kopieren läuft über Delegation, damit neu gerenderte Karten mitfunktionieren.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  copyText(button.dataset.copy || CLIPBOARD_TEXT);
});

const layoutStudio = initStudio({ copyText });

const navButtons = document.querySelectorAll('[data-nav]');
const pages = document.querySelectorAll('[data-page]');

const showPage = (name) => {
  for (const page of pages) page.hidden = page.dataset.page !== name;
  for (const button of navButtons) {
    const active = button.dataset.nav === name;
    button.dataset.variant = active ? 'secondary' : 'ghost';
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (name === 'studio') layoutStudio?.();
};

for (const button of navButtons) {
  button.addEventListener('click', () => showPage(button.dataset.nav));
}

renderSongs();
syncTestSketch();

initDoku({
  onChange: () => {
    renderSongs();
    syncTestSketch();
  },
  notify: (description, category = 'info') => {
    toaster?.toast({
      category,
      title: category === 'success' ? 'Gespeichert' : 'Hinweis',
      description,
    });
  },
});

syncThemeUi();
showPage('vorlagen');
