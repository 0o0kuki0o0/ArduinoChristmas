// Doku: Melodien prüfen, bearbeiten, ein-/ausblenden und neue Lieder anlegen.

import { testSketch } from './songs.js';
import { addCustomSong, getAllSongs, removeCustomSong } from './library.js';
import { exampleSketch } from './studio.js';
import { parseSketch } from './player.js';
import {
  getSongSketch,
  getTestSketch,
  isSongVisible,
  isTestSketchVisible,
  setSongSketch,
  setTestSketch,
  setSongVisible,
  setTestSketchVisible,
} from './visibility.js';

const melodyInfo = (sketch) => {
  const notes = parseSketch(sketch);

  if (!notes) {
    return 'Kein Notenablauf erkennbar';
  }

  const seconds = notes.reduce((total, note) => total + note.ms, 0) / 1000;
  return `${notes.length} Noten · ${seconds.toFixed(1).replace('.', ',')} s`;
};

const makeButton = (label, variant, onClick) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.dataset.size = 'sm';
  button.dataset.variant = variant;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
};

const buildEditor = ({ sketch, defaultSketch, onSave }) => {
  const editor = document.createElement('div');
  editor.className = 'doc-editor';
  editor.hidden = true;

  const textarea = document.createElement('textarea');
  textarea.className = 'doc-textarea';
  textarea.spellcheck = false;
  textarea.rows = 12;
  textarea.value = sketch;
  textarea.setAttribute('aria-label', 'Sketch-Text');

  const actions = document.createElement('div');
  actions.className = 'flex flex-wrap gap-2';

  actions.append(
    makeButton('Speichern', 'default', () => onSave(textarea.value)),
    makeButton('Zurücksetzen', 'ghost', () => {
      textarea.value = defaultSketch;
      onSave(defaultSketch);
    }),
  );

  editor.append(textarea, actions);
  return { editor, textarea };
};

const buildRow = ({
  title,
  sketch,
  defaultSketch,
  visible,
  onToggle,
  onSave,
  onRemove,
}) => {
  const row = document.createElement('div');
  row.className = 'doc-row';

  const text = document.createElement('div');
  text.className = 'grid gap-0.5';

  const name = document.createElement('span');
  name.className = 'text-sm font-medium';
  name.textContent = title;

  const details = document.createElement('span');
  details.className = 'text-xs text-muted-foreground';
  details.textContent = melodyInfo(sketch);

  text.append(name, details);

  const { editor, textarea } = buildEditor({ sketch, defaultSketch, onSave });

  const controls = document.createElement('div');
  controls.className = 'flex flex-wrap items-center gap-2';

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.dataset.variant = visible ? 'secondary' : 'outline';
  badge.textContent = visible ? 'Sichtbar' : 'Ausgeblendet';

  const editButton = makeButton('Bearbeiten', 'outline', () => {
    editor.hidden = !editor.hidden;
    if (!editor.hidden) textarea.focus();
  });

  controls.append(
    badge,
    editButton,
    makeButton(
      visible ? 'Ausblenden' : 'Anzeigen',
      visible ? 'outline' : 'secondary',
      () => onToggle(!visible),
    ),
  );

  if (onRemove) controls.append(makeButton('Entfernen', 'ghost', onRemove));

  row.append(text, controls, editor);

  return row;
};

export const initDoku = ({ onChange, notify }) => {
  const list = document.getElementById('doc-melodies');
  const template = document.getElementById('doc-template');
  const titleInput = document.getElementById('new-song-title');
  const sketchInput = document.getElementById('new-song-sketch');
  const addButton = document.getElementById('new-song-add');

  if (template) template.textContent = exampleSketch();

  if (!list) return;

  const render = () => {
    list.textContent = '';

    for (const song of getAllSongs()) {
      list.append(
        buildRow({
          title: song.title,
          sketch: getSongSketch(song),
          defaultSketch: song.copy,
          visible: isSongVisible(song),
          onToggle: (visible) => {
            setSongVisible(song, visible);
            render();
            onChange();
          },
          onSave: (text) => {
            if (!text.trim()) {
              notify?.(
                'Der Sketch ist leer – bitte erst Text einfügen.',
                'warning',
              );
              return;
            }
            setSongSketch(song, text);
            render();
            onChange();
            notify?.(`${song.title} gespeichert.`, 'success');
          },
          onRemove: song.custom
            ? () => {
                removeCustomSong(song.id);
                render();
                onChange();
                notify?.(`„${song.title}“ entfernt.`, 'success');
              }
            : undefined,
        }),
      );
    }

    list.append(
      buildRow({
        title: 'Test-Skript',
        sketch: getTestSketch(),
        defaultSketch: testSketch,
        visible: isTestSketchVisible(),
        onToggle: (visible) => {
          setTestSketchVisible(visible);
          render();
          onChange();
        },
        onSave: (text) => {
          if (!text.trim()) {
            notify?.(
              'Der Sketch ist leer – bitte erst Text einfügen.',
              'warning',
            );
            return;
          }
          setTestSketch(text);
          render();
          onChange();
          notify?.('Test-Skript gespeichert.', 'success');
        },
      }),
    );
  };

  addButton?.addEventListener('click', () => {
    const title = titleInput?.value.trim();

    if (!title) {
      notify?.('Bitte einen Titel eingeben.', 'warning');
      titleInput?.focus();
      return;
    }

    const sketch = sketchInput?.value.trim();
    addCustomSong({ title, copy: sketch || testSketch });

    if (titleInput) titleInput.value = '';
    if (sketchInput) sketchInput.value = '';

    render();
    onChange();
    notify?.(
      `„${title}“ hinzugefügt – mit zufälligem Weihnachtsbild.`,
      'success',
    );
  });

  render();
};
