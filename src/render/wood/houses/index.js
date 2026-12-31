/** @file The house of every tale, by its name: how it looks before and after the tale. */

import { band } from './band.js';
import { bears } from './bears.js';
import { cake } from './cake.js';
import { feast } from './feast.js';
import { pigs } from './pigs.js';
import { red } from './red.js';

/** @type {Readonly<Record<string, (look: 'before'|'after') => import('./parts.js').House>>} */
export const HOUSES = Object.freeze({ red, pigs, bears, cake, band, feast });
