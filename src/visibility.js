// Was die Startseite anzeigt und welche Sketches gespeichert sind.

import { testSketch } from './songs.js';

const SONG_PREFIX = 'songVisible:';
const SKETCH_PREFIX = 'songSketch:';
const TEST_SKETCH_TEXT_KEY = 'testSketchText';
const TEST_SKETCH_KEY = 'showTestSketch';

export const readFlag = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : stored === 'true';
  } catch {
    return fallback;
  }
};

export const writeFlag = (key, value) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ohne Storage bleibt die Änderung nur für diese Sitzung.
  }
};

export const isSongVisible = (song) =>
  readFlag(`${SONG_PREFIX}${song.id}`, song.visible !== false);

export const setSongVisible = (song, visible) =>
  writeFlag(`${SONG_PREFIX}${song.id}`, visible);

export const isTestSketchVisible = () => readFlag(TEST_SKETCH_KEY, true);

export const setTestSketchVisible = (visible) =>
  writeFlag(TEST_SKETCH_KEY, visible);

const readText = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeText = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ohne Storage bleibt die Änderung nur für diese Sitzung.
  }
};

// Sketches: gespeicherter Text hat Vorrang vor der Voreinstellung.
export const getSongSketch = (song) =>
  readText(`${SKETCH_PREFIX}${song.id}`) ?? song.copy;

export const setSongSketch = (song, text) =>
  writeText(`${SKETCH_PREFIX}${song.id}`, text);

export const getTestSketch = () => readText(TEST_SKETCH_TEXT_KEY) ?? testSketch;

export const setTestSketch = (text) => writeText(TEST_SKETCH_TEXT_KEY, text);
