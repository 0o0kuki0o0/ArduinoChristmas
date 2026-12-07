import marryChristmasCover from './assets/covers/marry-christmas.jpg';
import jingleBellsCover from './assets/covers/jingle-bells.jpg';
import presetNativity from './assets/covers/presets/preset-0.jpg';
import presetCandles from './assets/covers/presets/preset-1.jpg';
import presetAngel from './assets/covers/presets/preset-2.jpg';
import presetWinter from './assets/covers/presets/preset-3.jpg';

// Mitgelieferte Weihnachtsbilder für selbst hinzugefügte Lieder.
export const coverPresets = [
  {
    id: 'nativity',
    src: presetNativity,
    alt: 'Weihnachtskrippe in einer Kirche',
  },
  {
    id: 'candles',
    src: presetCandles,
    alt: 'Adventskranz mit brennenden Kerzen',
  },
  {
    id: 'angel',
    src: presetAngel,
    alt: 'Engel-Anhänger an einem Weihnachtsbaum',
  },
  { id: 'winter', src: presetWinter, alt: 'Verschneiter Nadelwald' },
  {
    id: 'tree',
    src: marryChristmasCover,
    alt: 'Geschmückter Weihnachtsbaum mit Geschenken darunter',
  },
  {
    id: 'bells',
    src: jingleBellsCover,
    alt: 'Mehrere glänzende Schellen vor dunklem Hintergrund',
  },
];

// Beide Lieder nutzen aktuell denselben Sketch. Sobald sich die Werte
// unterscheiden, einfach pro Lied einen eigenen String einsetzen.
const arduinoMelodySketch = `int Taster = 6;
int Tasterstatus = 0;

#define E5 659
#define G5 784
#define C5 523
#define D5 587
#define F5 698

int melodie[] = {
  E5, E5, E5,
  E5, E5, E5,
  E5, G5, C5, D5, E5,
  F5, F5, F5, F5,
  F5, E5, E5, E5,
  E5, D5, D5, E5, D5, G5
};

int dauer[] = {
  200, 200, 400,
  200, 200, 400,
  200, 200, 200, 200, 600,
  200, 200, 200, 200,
  200, 200, 200, 200,
  200, 200, 200, 200, 400, 400
};

void setup() {
  pinMode(Taster, INPUT);
}

void loop() {
  Tasterstatus = digitalRead(Taster);

  if (Tasterstatus == HIGH) {

    for (int i = 0; i < 25; i++) {
      tone(8, melodie[i]);
      delay(dauer[i]);
      noTone(8);
      delay(40);
    }

    delay(500);
  }
}`;

// Kleiner Sketch für den Test-Button unter den Karten.
export const testSketch = `int Taster = 6;
int Tasterstatus = 0;

void setup() {
  pinMode(Taster, INPUT);
}

void loop() {
  Tasterstatus = digitalRead(Taster);
  if (Tasterstatus == HIGH) {
    tone(8, 300);
    delay(1000);
    noTone(8);
  }
}`;

// One entry per song card. Add another object here for a third or fourth song.
export const songs = [
  {
    id: 'marry-christmas',
    title: 'Marry Christmas',
    cover: marryChristmasCover,
    coverAlt: 'Geschmückter Weihnachtsbaum mit Geschenken darunter',
    copy: arduinoMelodySketch,
    // Standardmäßig ausgeblendet, in der Doku wieder einschaltbar.
    visible: false,
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    cover: jingleBellsCover,
    coverAlt: 'Mehrere glänzende Schellen vor dunklem Hintergrund',
    copy: arduinoMelodySketch,
    visible: true,
  },
];
