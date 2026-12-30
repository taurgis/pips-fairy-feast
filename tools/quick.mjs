/** The quick check of the commit hook (pips-engine, tools/check/quick.mjs). Run: npm run quick */
import { quickCli } from 'pips-engine/check/quick.mjs';

quickCli({ root: new URL('../', import.meta.url), base: 'origin/develop' });
