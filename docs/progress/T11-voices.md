# T11: the tales in English and French

Status: under way. French text of all tales and screens, polished English. Recorded and in the game: Little Red Riding Hood, the three little pigs, Goldilocks, Hansel and Gretel and the Bremen musicians in French.

Asked by the owner on 2027-01-02. They chose the two voices, left the check of the texts to Claude, and allowed these voices to go online without hearing them first.

## How it was checked
- **Texts:** read sentence by sentence against the Dutch; set phrases looked up (the three bears, the three little pigs, Hansel and Gretel).
- **Every take:** transcribed by a speech recogniser and compared with the text; long silences, cut ends and speed measured (`docs/voice.md`, "English and French").
- **Every page:** a time for every shown word, and silence where the voice waits for a game (`tests/tales/voice-times.test.js`).
- **Fit:** every page of every tale opened at 320x568, 375x667, 667x375 and 1024x768 in French: nothing sticks out. The smallest letter is 15 px, as in Dutch; the 16 to 17 px the plan asks is not reached on the longest pages in any language.

A word on its own (a knock, a number) often comes out wrong. Such words are then said together in one breath and cut apart at the silences.

## Found and mended
In French a sentence in quotation marks never began a new line, so a page of talk was one block and stuck out of a small screen (`src/ui/book/words.js`).

## Not checked
- Nobody who speaks French or English natively has read the texts or heard the voices.
- The pictures and games were not played through with the new voices by a person.
- No real phone or tablet.
