/** @file Nothing of Pip's Post, from which the scaffolding was copied, is left in what is shipped. */
import { oldNameRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

const OLD = /pips?[ -’']*post|pip’s post|letter[- ]?box|brievenbus|house number|huisnummer|\bsums?\b|\bsommen\b|sums-messages|pip-post/i;

oldNameRules({
  repo,
  old: (line) => OLD.test(line),
  credit: /Pip[’']s Post|pips-post/,
  found: ["const key = 'pip-post.v1';", '<p>Sums for children</p>', 'a letter box'],
  clean: ['const summary = 1;', 'post(message);', 'the sumptuous feast'],
});
