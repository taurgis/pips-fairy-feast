/** @file The shared texts of a start screen (pips-engine), with this game's own words. */
import shared from 'pips-engine/ui/home/messages.js';
import { mergeMessages, registerMessages } from '../../i18n/index.js';
import own from './own-messages.js';

registerMessages('home', mergeMessages(shared, own));
