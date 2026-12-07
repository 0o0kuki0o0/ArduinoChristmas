// Lied-Bibliothek: eingebaute Lieder plus die in der Doku hinzugefügten.

import { coverPresets, songs } from './songs.js';

const STORAGE_KEY = 'customSongs';

const presetsById = new Map(coverPresets.map((preset) => [preset.id, preset]));

const readCustom = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const writeCustom = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ohne Storage bleibt das Lied nur für diese Sitzung.
  }
};

// Gespeichert wird nur die Preset-ID, die Bild-URL kommt beim Lesen dazu.
const withCover = (entry) => {
  const preset = presetsById.get(entry.coverId) ?? coverPresets[0];
  return {
    ...entry,
    custom: true,
    cover: preset.src,
    coverAlt: preset.alt,
  };
};

export const getCustomSongs = () => readCustom().map(withCover);

export const getAllSongs = () => [...songs, ...getCustomSongs()];

export const addCustomSong = ({ title, copy }) => {
  const preset = coverPresets[Math.floor(Math.random() * coverPresets.length)];

  const entry = {
    id: `custom-${Date.now()}`,
    title,
    coverId: preset.id,
    copy,
  };

  writeCustom([...readCustom(), entry]);
  return entry;
};

export const removeCustomSong = (id) => {
  writeCustom(readCustom().filter((entry) => entry.id !== id));
};
