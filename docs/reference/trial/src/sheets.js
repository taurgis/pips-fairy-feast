/**
 * @file De regie: wie op elk blad waar loopt, wat hij doet, en bij welk woord. `L(n, s)` is het moment waarop
 * zin n begint plus s seconden; bij zelf lezen schat main.js die momenten.
 */
export function sheets(S) {
  const { pip, wolf, rood, mam, gran, go, later, box, L, places, held, basket, plate, sound, pluck, cut, eat, seen } = S;
  const kamer = places.kamer;
  const inBed = (muts) => { go.wolf.put(-2.7, -2.12, 0.1, 0.16); wolf.muts(muts); };
  const indoors = (night = 0) => { kamer.door(0, true); kamer.night(night, true); };
  return [
    // Er was eens een meisje met een rode kap. | genaaid | Roodkapje | Pip
    (cover) => {
      basket.visible = false; box(0.35, 1.55, 5.4, 3.7);
      if (cover) { go.rood.put(0.35, 0.55, 0.1); go.pip.put(1.65, 0.75, -0.3); later(1.2, () => rood.wave()); later(5, () => pip.setPose('cheer')); later(8.5, () => pip.setPose(null)); return; }
      go.rood.put(-1.75, -1.75, 0.2); go.pip.put(5.6, -2.4, -0.8);
      later(0.1, () => go.rood.go([[-1.2, -0.6], [0.35, 0.55]], 0.1, 1.35));
      later(L(1, 0.5), () => { rood.do('twirl'); go.rood.spin(1.3); }); later(L(2, 0.3), () => rood.wave());
      later(L(2, 1.1), () => { go.pip.go([[4.2, -0.3], [2.7, 0.75], [1.65, 0.75]], -0.35, 2.1); }); later(L(3, 0.2), () => { rood.look(seen(pip)); go.rood.face(0.45); });
      later(L(3, 1.3), () => { rood.hopNow(); pip.look(seen(rood)); }); later(L(3, 2.4), () => { pip.look(null); pip.setPose('cheer'); }); later(L(3, 3), () => rood.do('laugh')); later(L(3, 5), () => { pip.setPose(null); rood.look(null); go.rood.face(0.1); });
    },
    // Mama geeft het mandje | Grootmoeder is ziek | Dat beloof ik | zei | En ik ga mee! | riep | Die koek ruikt heerlijk
    () => {
      go.mama.put(-1.75, -1.6, 0.4); go.rood.put(0.7, 0.6, -0.5); go.pip.put(2.0, 0.85, -0.5); box(0.4, 1.65, 5.2, 3.9); held(mam);
      later(0.05, () => go.mama.go([[-1.35, -0.6], [-0.62, 0.1]], 0.8, 1.5)); rood.look([-0.6, 1.7, 0.2]);
      later(L(0, 1.7), () => { mam.look(seen(rood)); mam.do('give'); }); later(L(0, 1.95), () => rood.do('take')); later(L(0, 2.35), () => { held(rood); rood.want.upLx = 0.55; rood.want.elL = 0.7; sound.play('pop'); });
      later(L(0, 1), () => pip.look(seen(rood))); later(L(1, 1), () => mam.do('nod')); later(L(1, -1.6 + S.long(1)), () => mam.do('point', { lift: 1.2, out: 0.1 })); later(L(1, 1.4), () => { pip.look([-0.6, 1.8, 0.3]); });
      later(L(2, 0.1), () => rood.do('nod')); later(L(4, -0.1), () => { pip.look(null); pip.setPose('cheer'); rood.look(seen(pip)); mam.look(seen(pip)); }); later(L(5), () => mam.do('laugh'));
      later(L(6, -0.2), () => { pip.setPose(null); go.pip.go([[1.5, 0.95]], -0.95, 1.2); }); later(L(6, 0.6), () => { pip.look([0.95, 0.55, 0.65]); pip.setPose('think'); sound.play('sniff'); });
    },
    // Het bos was groen en stil | een wolf achter een boom | Dag Roodkapje | Naar grootmoeder | zei | drie grote eiken
    () => {
      go.rood.put(-5.4, 0.8, 1.5); go.pip.put(-6.7, 1, 1.5); go.wolf.put(3.05, -2.9, -1.2); box(0, 1.6, 6.5, 3.9); held(rood); rood.want.upLx = 0.3; rood.want.elL = 0.4;
      later(0.05, () => { go.rood.go([[-3.2, 0.7], [-1.0, 0.7]], 0.5, 1.75); go.pip.go([[-4.4, 1.0], [-2.15, 0.85]], 0.55, 1.9); });
      later(L(1, 0.25), () => go.wolf.go([[3.5, -1.75], [2.8, -0.7], [1.65, -0.25]], -0.8, 1.9)); later(L(1, 0.5), () => pip.setPose('think')); later(L(1, 1.2), () => { rood.look([1.6, 1.9, -0.3]); rood.do('gasp'); pip.setPose(null); pip.look([1.6, 1.4, -0.3]); go.pip.face(0.75); });
      later(L(2, -0.1), () => { wolf.look(seen(rood)); wolf.setPose('wave'); }); later(L(3, -0.1), () => { wolf.setPose(null); rood.do('nod'); }); later(L(3, 0.4), () => wolf.setPose('think'));
      later(L(4, 0.5), () => go.rood.face(1.35)); later(L(5, 0), () => { rood.look([6, 2.6, -4]); rood.do('point', { lift: 1.75, out: 0.35 }); }); later(L(5, 0.9), () => { wolf.setPose(null); wolf.look([6, 2.4, -4]); wolf.perk(); }); later(L(5, 2.6), () => { go.rood.face(0.55); rood.look(seen(wolf)); wolf.look([0, 1.4, 5]); });
    },
    // mooie bloemen | zei de wolf | Dat was waar | stapte van het pad, en nog een, en nog een | Pip keek om | Waar is die wolf?
    () => {
      go.rood.put(-1.0, 0.7, 0.5); go.pip.put(-2.3, 0.55, 0.55); go.wolf.put(1.65, -0.25, -0.6); box(0, 1.5, 6.4, 3.8); held(rood); rood.want.upLx = 0.3; rood.want.elL = 0.4; rood.look(seen(wolf));
      later(L(0, 0.1), () => { wolf.look([-0.6, 0.4, 2]); wolf.setPose('point'); }); later(L(0, 1.2), () => { rood.look([-1.5, 0.5, 2.2]); go.rood.face(0.15); }); later(L(2, -0.1), () => { rood.do('nod'); wolf.setPose(null); wolf.look(null); });
      const F = places.bos.flowers; const n = Math.max(1.75, (S.long(3) - 0.4) / 3);
      [[-1.5, 1.22, 2], [-0.82, 1.5, 3], [0.46, 1.45, 4]].forEach(([x, z, f], i) => { const t = L(3, 0.05 + i * n); later(t, () => { rood.look([x + 0.1, 0.4, z + 0.6]); go.rood.go([[x, z]], 0.05, 1.5); }); later(t + (i ? 0.75 : 0.55), () => { rood.do('pick'); pluck(F[f], 0.8); }); });
      later(L(3, 0.7), () => { go.wolf.go([[2.9, -0.5], [4.4, -1.4], [6.6, -3.4]], 2.2, 1.9); });
      later(L(4, -0.1), () => { go.pip.face(0.9); pip.look([5, 0.8, -1.5]); pip.setPose('point'); }); later(L(5, 0), () => { pip.look([0, 1.2, 5]); pip.setPose('think'); }); later(L(5, 0.8), () => { rood.look([5, 1.4, -1]); rood.do('search'); }); later(L(5, 3), () => { pip.setPose(null); pip.look(null); });
    },
    // de deur open | een muts op | grote oren | beter horen | grote ogen | beter zien
    () => {
      indoors(); inBed(true); go.rood.put(3.6, 1.5, -1.5); go.pip.put(4.9, 1.7, -1.5); held(rood); rood.want.upLx = 0.3; rood.want.elL = 0.4; box(-0.35, 1.8, 6.6, 4);
      later(0.05, () => { go.rood.go([[1.8, 1.15], [-0.35, 0.5]], -0.8, 1.5); go.pip.go([[2.9, 1.45], [1.05, 0.85]], -0.65, 1.7); }); later(L(1), () => { rood.look([-2.6, 1.9, -1.9]); box(-1.2, 1.75, 5.6, 3.7); pip.look([-2.6, 1.6, -1.9]); }); later(L(1, 1), () => pip.setPose('think'));
      later(L(2, -0.15), () => { pip.setPose(null); rood.do('big'); box(-1.75, 1.95, 4.3, 3.1); }); later(L(3, -0.1), () => { wolf.perk(); wolf.hop(0.05); wolf.look([-0.3, 1.5, 0.6]); }); later(L(3, 0.7), () => wolf.perk());
      later(L(4, -0.15), () => { rood.do('big'); go.rood.go([[-0.75, 0.62]], -0.85, 0.9); }); later(L(5, -0.1), () => { wolf.look([-1.6, 2.1, 6]); box(-2.05, 2.0, 3.9, 2.8); wolf.perk(); }); later(L(5, 1), () => { rood.do('gasp'); });
    },
    // Pip snuffelde | Dat is de wolf! | een stem uit de kast | Joehoe! | Daar stapte grootmoeder naar buiten
    () => {
      indoors(); inBed(true); go.rood.put(0.05, 0.7, -0.75); go.pip.put(1.15, 1.1, -0.7); held(rood); rood.want.upLx = 0.3; rood.want.elL = 0.4; rood.look([-2.6, 1.9, -1.9]); box(-0.8, 1.7, 5.6, 3.7); go.oma.put(3.75, -2.35, 0);
      later(0.02, () => { go.pip.go([[0.2, 1.4], [-0.95, 1.05]], -0.95, 2); sound.play('sniff'); }); later(L(0, 1), () => { pip.look([-2.6, 1.5, -1.9]); pip.setPose('think'); sound.play('sniff'); });
      later(L(1, -0.1), () => { pip.hop(0.1); pip.setPose('point'); }); later(L(1, S.long(1) * 0.55), () => { wolf.hop(0.08); wolf.setPose('oops'); rood.do('gasp'); go.rood.go([[0.55, 0.95]], -0.8, 1.2); });
      later(L(2, -0.1), () => { pip.setPose(null); box(1.1, 1.8, 7, 4); }); later(L(2, 0.7), () => { kamer.rattle(); sound.play('rattle'); go.rood.face(1); rood.look([3.75, 1.8, -2]); pip.look([3.75, 1.4, -2]); go.pip.face(0.8); wolf.look([3.75, 1.4, 0]); });
      later(L(3, -0.35), () => { kamer.door(1); sound.play('door'); }); later(L(3, 0.1), () => gran.wave()); later(L(4, 0), () => { go.oma.go([[3.7, -1.2], [2.75, -0.15]], -0.75, 1.15); rood.look([2.75, 1.6, -0.15]); });
      later(L(4, 0.9), () => { rood.hopNow(); go.rood.go([[1.75, 0.35]], 1.35, 1.6); }); later(L(4, 1.6), () => pip.setPose('cheer')); later(L(4, 2.6), () => { gran.look(seen(rood)); gran.do('laugh'); rood.do('laugh'); }); later(L(4, 5), () => { pip.setPose(null); pip.look(null); });
    },
    // liet zijn oren hangen | Sorry | Grootmoeder moest lachen | gewoon moeten vragen | zei ze | de koek in vier stukken
    () => {
      indoors(); inBed(true); go.oma.put(2.55, 0.05, -0.55); go.rood.put(-0.85, 0.6, 0.5); go.pip.put(-1.95, 1, 0.6); box(0.35, 1.6, 6, 3.8); basket.visible = false; rood.look([0.8, 1.5, -0.4]); gran.look([0.8, 1.6, -0.4]); pip.look([0.8, 1.2, -0.4]);
      later(0.12, () => go.wolf.leap(0.6, -0.45, 0, 0.1, 0.62, 0.78)); later(1.45, () => { wolf.setPose('oops'); }); later(L(1, -0.05), () => { wolf.look([2.5, 1.7, 0.1]); if (wolf.pose !== 'oops') wolf.setPose(null); }); later(L(1, 1.2), () => { rood.do('nod'); });
      later(L(2, -0.2), () => { gran.do('laugh'); wolf.look(null); wolf.perk(); }); later(L(3, 0.1), () => { wolf.muts(false); sound.play('pop'); gran.do('point', { lift: 1.0, out: 0.1 }); }); later(L(4, -0.1), () => { gran.look(null); go.oma.go([[2.3, 0.95]], -0.8, 1.1); });
      plate.position.set(1.45, 0.04, 1.55); later(L(5, -0.45), () => { S.cake(true); box(0.45, 1.36, 6, 4); sound.play('pop'); }); later(L(5, 0.1), () => { gran.look([1.45, 0.2, 1.55]); gran.do('cut'); wolf.look([1.45, 0.2, 1.55]); rood.look([1.45, 0.2, 1.55]); pip.look([1.45, 0.3, 1.55]); cut(0.35, 1.3); });
      later(L(5, 1.95), () => { eat(0, rood); rood.look(null); }); later(L(5, 2.35), () => { eat(1); wolf.look(null); wolf.setPose('cheer'); }); later(L(5, 2.75), () => { eat(2, gran); gran.look(null); }); later(L(5, 3.2), () => { eat(3); pip.look(null); pip.setPose('cheer'); }); later(L(5, 6), () => { wolf.setPose(null); pip.setPose(null); });
    },
    // donker, sterren | wolf gaapte, Roodkapje gaapte | Pip ging liggen | Slaap lekker | En jij ook
    () => {
      kamer.door(0, true); kamer.night(1); go.rood.put(-2.7, -2.15, 0.12, 0.35); go.oma.put(2.9, -0.68, -0.4, 0.02); gran.sit = true; kamer.stoel.visible = true; go.wolf.put(1.0, 0.3, -0.4); go.pip.put(-0.75, 0.75, 0.5); basket.visible = false; box(0.1, 1.65, 7, 3.9);
      rood.look([1.2, 2.6, -3]); pip.look([1.2, 2.4, -3]); gran.want.headY = -0.3; later(L(0, 2.6), () => { rood.look(null); pip.look(null); });
      later(L(1, -0.3), () => { wolf.setPose('tired'); }); later(L(1, S.long(1) * 0.5), () => rood.do('yawn')); later(L(1, S.long(1) * 0.5 + 2.8), () => { rood.asleep = true; });
      // Een vos draait een rondje voor hij gaat liggen.
      later(L(2, -0.3), () => go.pip.go([[-0.55, 0.95], [-0.6, 0.4], [-0.95, 0.35], [-1.0, 0.85], [-0.65, 0.85]], 0.55, 1.25)); later(L(2, 2.1), () => pip.setPose('tired')); later(L(3, 0.2), () => { gran.do('hush'); box(-0.1, 1.55, 6.2, 3.5); }); later(L(4, 0.4), () => { gran.asleep = true; gran.want.headY = 0; }); later(L(4, 0.8), () => kamer.dim(0.55));
    },
  ];
}
