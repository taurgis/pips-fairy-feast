/** The sound comes back after a phone call, a locked screen or a tab that was away. */
import { stayingAliveRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';

/** The rules ask for the sound of a button; here that is `click`. */
function withButton(env) {
  const audio = createAudio(env);
  return { ...audio, sfx: (name, detail) => audio.sfx(name === 'button' ? 'click' : name, detail) };
}

stayingAliveRules({ createAudio: withButton, sounds: ['pop', 'turn', 'yay', 'knock'], one: 'yay', line: 'Kom mee naar het bos.' });
