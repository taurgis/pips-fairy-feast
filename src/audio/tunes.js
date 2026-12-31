/**
 * @file The written tunes: the wood, the six tales and the evening. To correct a note, change it here.
 *
 * Tunes taken from music generated with Google Flow Music (AI), cleaned up with software and by AI. No
 * recording is used: the game plays these notes itself. We claim no rights in the tunes
 * (public/THIRD_PARTY_NOTICES.txt).
 *
 * Each has eight bars: a question of four bars that stays open on the V, and an answer of four bars that
 * comes home to the I. A bar is written as "step:note" pairs; a bar has 16 steps, or 12 in the waltz. A note
 * lasts until the next one, also over the bar line. `chords` are degrees of the major scale (0 = I, 4 = V), two
 * for each bar: before step 8 and from step 8 on.
 */

const PITCH = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

const midiOf = (name) => {
  const [, pitch, octave] = /^([A-G][b#]?)(\d)$/.exec(name);
  return PITCH[pitch] + 12 * (Number(octave) + 1);
};

/** The written bars as notes `[step from the start, midi, length in steps]`. */
function notesOf(bars, long) {
  const written = bars.flatMap((bar, i) => bar.split(' ').map((token) => {
    const [step, name] = token.split(':');
    return [i * long + Number(step), midiOf(name)];
  }));
  const end = bars.length * long;
  return written.map(([step, midi], i) => [step, midi, (written[i + 1]?.[0] ?? end) - step]);
}

const tune = ({ beats = 4, bars, ...rest }) => ({ ...rest, beats, tune: notesOf(bars, beats * 4) });

export const TUNES = {
  // Fairy Wood Walk
  menu: tune({
    tonic: 55, bpm: 88,
    chords: [[0, 2], [2, 5], [1, 4], [0, 4], [0, 2], [2, 5], [1, 4], [0, 0]],
    bars: [
      '0:A5 2:B5 4:A5 6:G5 8:F#5 10:D5 12:B4', '0:F#5 6:D5 8:E5 14:B4', '0:E5 8:G5 10:F#5 12:E5 14:D5', '0:B4 8:A4 12:D5 14:F#5',
      '0:A5 2:B5 4:A5 6:G5 8:F#5 10:D5 12:B4', '0:F#5 6:D5 8:E5 14:B4', '0:E5 6:C5 7:B4 8:A4 11:B4 12:G4 14:F#4', '0:G4 8:B4 12:D5 14:G5',
    ],
  }),
  // Forest Stroll: Little Red Riding Hood
  red: tune({
    tonic: 53, bpm: 90,
    chords: [[0, 3], [4, 0], [5, 1], [4, 4], [0, 3], [4, 0], [5, 3], [4, 0]],
    bars: [
      '0:C5 2:F5 4:A5 6:C6 8:D6 12:D6 14:Bb5', '0:C6 2:E5 6:Bb5 9:A5 11:F5 14:A5', '0:D5 2:F5 4:D5 6:A5 8:Bb5 12:Bb5 14:G5', '0:A5 4:G5 6:D5 8:C5 12:E5 14:G5',
      '0:C5 2:F5 4:A5 6:C6 8:D6 12:D6 14:Bb5', '0:C6 2:E5 6:Bb5 9:A5 11:F5 13:A5 15:E5', '0:F5 2:E5 3:F5 8:Bb5 10:F5 12:D5', '0:A5 4:G5 6:E5 8:F5',
    ],
  }),
  // Little Builders: The Three Little Pigs
  pigs: tune({
    tonic: 60, bpm: 100,
    chords: [[0, 3], [2, 5], [1, 4], [0, 4], [0, 3], [2, 5], [1, 4], [0, 0]],
    bars: [
      '0:C5 4:E5 8:A5 12:C6 14:A5', '0:G5 4:G5 7:E5 10:A5 12:C6 14:A5', '0:D5 4:F5 6:E5 8:D5 12:D5 14:B4', '0:C5 6:E5 8:D5 12:G5',
      '0:C5 4:E5 8:A5 12:C6 14:A5', '0:G5 4:G5 7:E5 10:A5 12:C6 14:A5', '0:D5 4:F5 6:E5 8:D5 12:D5 14:B4', '0:C5 8:E5 12:D5 14:C5',
    ],
  }),
  // Three Bears: Goldilocks
  bears: tune({
    tonic: 53, bpm: 84,
    chords: [[1, 4], [0, 0], [4, 4], [0, 4], [4, 4], [5, 3], [1, 4], [0, 0]],
    bars: [
      '0:G5 8:C5 12:E5 14:G5', '0:F5 8:A4 12:C5 14:F5', '0:E5 6:D5 8:C5 12:Bb4', '0:C5 8:G4 12:C5 14:E5',
      '0:G5 8:C5 12:E5 14:G5', '0:D5 8:F5 12:G5 14:A5', '0:Bb5 6:A5 8:G5 12:G5 14:E5', '0:F5 8:A5 12:F5',
    ],
  }),
  // Pebble Path: Hansel and Gretel
  cake: tune({
    tonic: 60, bpm: 80,
    chords: [[0, 0], [3, 3], [2, 1], [4, 4], [0, 0], [3, 3], [0, 4], [0, 0]],
    bars: [
      '0:E5 6:C5 8:E5 12:G5', '0:F5 6:A4 8:C5 12:A5', '0:G5 6:F5 7:E5 8:D5 14:C5', '0:B4 4:E5 8:D5 12:G4 14:B4',
      '0:G5 4:C5 6:E5 8:G5 10:C5 12:E5 14:G5', '0:B5 4:A5 8:F5 14:C5', '0:G5 6:F5 8:E5 12:D5', '0:C5 8:E5 12:C5',
    ],
  }),
  // Town Musicians: The Bremen Town Musicians
  band: tune({
    tonic: 55, bpm: 104,
    chords: [[0, 1], [4, 5], [5, 0], [4, 4], [0, 1], [4, 5], [3, 4], [0, 0]],
    bars: [
      '0:D6 2:E6 4:D6 6:B5 8:C6 10:B5 11:A5 12:G5 14:E5', '0:D5 8:E5 11:F#5 12:G5 14:E5', '0:E5 2:B5 4:A5 6:G5 8:A5 12:B5', '0:A5 8:D6 11:E6 12:D6',
      '0:D6 2:E6 4:D6 6:B5 8:C6 10:B5 11:A5 12:G5 14:E5', '0:D5 8:E5 11:F#5 12:G5 14:E5', '0:E5 2:C6 4:B5 6:A5 8:G5 12:F#5', '0:G5 8:B5 12:G5',
    ],
  }),
  // Castle Waltz: Cinderella and the feast. It ends at home, and the second part follows
  feast: tune({
    tonic: 62, bpm: 176, beats: 3,
    chords: [[0, 0], [0, 0], [5, 5], [5, 4], [4, 4], [4, 4], [0, 0], [0, 0]],
    bars: [
      '0:D5 6:A5 8:F#5 10:A5', '0:E5 4:D5 8:E5', '0:F#5 6:F#5 8:E5 10:F#5', '0:D5 8:C#5', '0:E5 6:E5 8:D5 10:E5', '0:A5 8:C#5', '0:D5 8:E5', '0:F#5 8:D5',
    ],
  }),
  // The second part of the waltz. It rests on the V, so the first part has to come back
  feast2: tune({
    tonic: 62, bpm: 176, beats: 3, home: 4,
    chords: [[0, 0], [0, 0], [5, 5], [5, 5], [1, 1], [1, 1], [4, 4], [4, 4]],
    bars: [
      '0:D5 6:A5 8:F#5 10:A5', '0:E5 4:D5 8:C#5', '0:D5 6:B5 8:A5 10:B5', '0:D5 8:F#5', '0:G5 6:E5 10:E5', '0:F#5 4:E5 8:B4', '0:C#5 4:G5 8:F#5', '0:E5 8:A4',
    ],
  }),
  // Nightfall in the Woods: the evening
  evening: tune({
    tonic: 53, bpm: 67,
    chords: [[0, 4], [5, 0], [0, 1], [4, 4], [0, 4], [5, 2], [3, 4], [0, 0]],
    bars: [
      '0:F5 3:E5 4:F5 8:G5', '0:D5 8:C5 12:A4', '0:F5 3:E5 4:F5 8:G5 11:F5 12:E5 14:D5', '0:C5 8:G4 12:C5',
      '0:F5 3:E5 4:F5 8:G5', '0:D5 8:C5 12:A4', '0:D5 2:E5 3:F5 4:E5 6:D5 8:C5 11:Bb4 12:A4 14:G4', '0:F4 8:A4 12:C5',
    ],
  }),
};
