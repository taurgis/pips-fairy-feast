/**
 * @file Which screen is up, and the way between them: the start over the wood, the wood, a tale and its end.
 * The wood and each tale have their own stage in the one scene.
 */

import { Group } from 'three';
import { createVoice } from '../audio/voice.js';
import { journey } from '../core/journey.js';
import { getLocale, onLocale, t } from '../i18n/index.js';
import { createStory } from './story.js';

/** Pip has to wait this long at a door before he is seen to sniff at it, in ms. */
const SNIFF_AFTER = 350;

/**
 * @param {Object} parts
 * @param {ReturnType<typeof import('../render/stage/engine.js').createEngine>} parts.engine
 * @param {ReturnType<typeof import('../render/stage/theatre.js').createTheatre>} parts.theatre
 * @param {ReturnType<typeof import('../render/wood/index.js').createWood>} parts.wood
 * @param {ReturnType<typeof import('../ui/home/index.js').createHome>} parts.home
 * @param {ReturnType<typeof import('../ui/wood/index.js').createWoodBar>} parts.bar
 * @param {ReturnType<typeof import('../ui/book/index.js').createBook>} parts.book
 * @param {{ unlock(): void, sfx(name: string): void, scene(name: string): void, music(loud: 'full'|'soft'|'off'): void }} parts.audio
 * @param {ReturnType<typeof import('./library.js').createLibrary>} parts.library
 * @param {ReturnType<typeof import('./state.js').createState>} parts.state
 * @param {readonly import('../tales/index.js').Entry[]} parts.tales
 * @param {() => boolean} parts.makeRoom reloads when a new version has taken over, and says whether it does
 * @param {(go: () => void) => void} [parts.allow] runs `go`, unless today's time is used up
 * @param {() => void} [parts.onTaleEnd] a tale came to its end
 */
export function createScreens({
  engine, theatre, wood, home, bar, book, audio, library, state, tales, makeRoom, allow = (go) => go(), onTaleEnd = () => {},
}) {
  const made = tales.filter((tale) => tale.load).map((tale) => tale.id);
  /** The tales that were opened, each with its stage. @type {Map<string, { story: ReturnType<typeof createStory>, group: Group }>} */
  const stories = new Map();
  /** 'start', 'wood' or 'tale'. */
  let screen = 'start';
  /** The tale being told. @type {{ story: ReturnType<typeof createStory>, group: Group } | null} */
  let current = null;
  /** Counts the choices: what an earlier one started is dropped. */
  let wanted = 0;
  /** What had been read when the tale opened, to show what is new back home. @type {string[]} */
  let before = [];

  const voice = createVoice({
    onEnded: () => current?.story.voiceEnded(),
    onFail: () => current?.story.voiceFailed(),
  });

  /** The bar says what the save says. */
  function sync() {
    const { way, muted, read } = state.save;
    const voiced = tales.some((tale) => tale.spoken?.includes(getLocale()));
    bar.set({ way, muted, voiced, read, light: journey(read, made).light });
    engine.canvas.setAttribute('aria-label', t(screen === 'tale' ? 'book.picture' : 'wood.picture'));
  }
  onLocale(sync);

  /** The tune of the wood ('menu') or of a tale; the evening has one of its own. @param {string} name */
  function tune(name) {
    audio.scene(state.save.way === 'evening' ? 'evening' : name);
    audio.music('full');
  }

  /** The start or the wood comes up. @param {'start'|'wood'} name */
  function outside(name) {
    wanted += 1;
    current?.story.leave();
    current = null;
    screen = name;
    tune('menu');
    for (const { group } of stories.values()) group.visible = false;
    wood.set(journey(state.save.read, made));
    wood.wait(false);
    home.show(name === 'start');
    bar.show(name === 'wood');
    // It takes the book off the picture, and says which screen is up: the picture's size goes by that.
    book.screen(name);
    engine.resize();
    wood.enter(name === 'start');
    sync();
  }

  function toStart() {
    wood.put('start');
    outside('start');
  }

  function toWood() {
    const fresh = current ? state.save.read.filter((id) => !before.includes(id)) : [];
    outside('wood');
    bar.place(wood.tags());
    for (const id of fresh) wood.celebrate(id);
  }

  /**
   * The tale comes up, on the stage it was given the first time.
   * @param {string} id @param {Parameters<typeof createStory>[0]['book']} tale
   * @param {import('../contracts.js').Way} way @param {number} page
   */
  function open(id, tale, way, page) {
    let stage = stories.get(id);
    if (!stage) {
      const group = new Group();
      const story = createStory({ book: tale, theatre: theatre.stage(group), ui: book, audio, voice, state, onEnd: onTaleEnd });
      story.set.setCalm(theatre.calm);
      stage = { story, group };
      stories.set(id, stage);
    }
    before = [...state.save.read];
    current = stage;
    screen = 'tale';
    wood.leave();
    home.show(false);
    bar.show(false);
    for (const other of stories.values()) other.group.visible = other === stage;
    book.screen('story');
    engine.resize();
    stage.story.start(way, page);
    sync();
    engine.compile(stage.group).catch(() => {});
  }

  /** A house was chosen: Pip goes there, and the tale is fetched while he walks. @param {string} id */
  function tap(id) {
    if (screen !== 'wood') return;
    if (wood.walking) {
      wood.hurry();
      return;
    }
    audio.unlock();
    voice.prime();
    // A new version that waits takes over now, before anything of the old one is fetched.
    if (makeRoom()) return;
    const entry = tales.find((tale) => tale.id === id);
    if (!entry) return;
    // Only the opening of a tale asks about today's time: a tale that has begun is never stopped.
    if (entry.load) allow(() => visit(entry));
    else visit(entry);
  }

  /** @param {import('../tales/index.js').Entry} entry */
  function visit(entry) {
    const { id } = entry;
    // The time may have been asked for: another screen can be up by now.
    if (screen !== 'wood' || wood.walking) return;
    const turn = ++wanted;
    wood.wait(false);
    if (!entry.load) {
      // Nothing is broken: somebody snores, and Pip goes to have a look and yawns along.
      bar.say('wood.soon');
      audio.sfx('snore');
      wood.snore(id);
      wood.go(id, () => wood.yawn(id));
      return;
    }
    const { way, at } = state.save;
    const page = at?.tale === id ? at.page : 0;
    const loading = library.load(id, page, way);
    loading.catch(() => {});
    // The tune of the tale is heard on the way there; when the story begins it goes on softly.
    tune(id);
    wood.go(id, async () => {
      const late = window.setTimeout(() => {
        if (turn !== wanted) return;
        wood.wait(true);
        bar.say('wood.sniff');
      }, SNIFF_AFTER);
      try {
        const tale = await loading;
        if (turn === wanted) open(id, tale, way, page);
      } catch (error) {
        console.warn('The tale could not be fetched', error);
        if (turn !== wanted) return;
        wood.wait(false);
        tune('menu');
        bar.say('wood.offline');
      } finally {
        window.clearTimeout(late);
      }
    });
  }

  return {
    toStart,
    tap,
    /** The large button of the start. It is the tap that sound waits for. */
    go() {
      audio.unlock();
      voice.prime();
      if (!state.save.soundChosen) state.change({ muted: false, soundChosen: true });
      toWood();
    },
    toWood,
    /** The button of the wood that says how a tale is read. */
    way() {
      // Choosing to be read to asks for sound.
      if (state.save.way === 'aloud') state.change({ way: 'self' });
      else state.change({ way: 'aloud', muted: false, soundChosen: true });
    },
    sound() {
      audio.unlock();
      state.change({ muted: !state.save.muted, soundChosen: true });
    },
    again() {
      current?.story.again();
    },
    /** A finger on the picture. @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (screen === 'tale') {
        current.story.touch(x, y, down);
        return;
      }
      if (!down) return;
      if (wood.walking) {
        wood.hurry();
        return;
      }
      const what = wood.touch(x, y);
      const house = tales.find((tale) => tale.id === what);
      if (!house) return;
      if (screen === 'wood') tap(what);
      // At the start a door answers, and Pip stays: a cheer, or a snore from who still sleeps.
      else if (house.load) wood.celebrate(what);
      else {
        audio.sfx('snore');
        wood.snore(what);
      }
    },
    /** The finger left the picture. */
    lift() {
      if (screen === 'tale') current.story.lift();
    },
    /** The tale that is up, or null. */
    get story() {
      return screen === 'tale' ? current.story : null;
    },
    get screen() {
      return screen;
    },
    /** The save changed. */
    sync,
    /** @param {boolean} calm */
    setCalm(calm) {
      theatre.setCalm(calm);
      for (const { story } of stories.values()) story.set.setCalm(calm);
    },
    /** @param {boolean} muted */
    mute(muted) {
      voice.muted = muted;
    },
    /** How loud everything is (iOS leaves this to its own buttons). @param {number} value 0 to 1 */
    volume(value) {
      voice.volume = value;
    },
    /** The window goes out of sight. */
    hide() {
      current?.story.hide();
    },
    /** The picture changed its size. */
    resize() {
      engine.resize();
      if (screen === 'tale') book.fit();
      else {
        wood.resize();
        if (screen === 'wood') bar.place(wood.tags());
      }
    },
    /** @param {number} dt */
    update(dt) {
      if (screen === 'tale') current.story.update(dt);
      else {
        wood.update(dt);
        if (screen === 'wood') {
          bar.moving(wood.walking);
          bar.place(wood.tags());
        }
      }
    },
  };
}
