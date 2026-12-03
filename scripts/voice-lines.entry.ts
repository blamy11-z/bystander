import { clipKey } from '../src/voice/clipKey';
import { speakableLines } from '../src/voice/lines';

process.stdout.write(JSON.stringify(speakableLines().map((l) => ({ ...l, key: clipKey(l.lang, l.text) }))));
