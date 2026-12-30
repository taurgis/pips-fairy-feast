/**
 * @file Redraws everything that comes from tools/brand/art.mjs: the drawing and the launch image links in
 * index.html, favicon.svg, the install icons and the launch images. Run: npm run images
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeImages } from 'pips-engine/brand/make-images.mjs';
import { iconSvg, LAUNCH, withDrawings } from './art.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');

await makeImages({ root, iconSvg, LAUNCH, withDrawings });
