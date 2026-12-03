import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../data/games';
import {
  extractHostname,
  getEmojiVariant,
  getGoogleFaviconUrl,
  getInitialLetter,
} from './tileUtils';

test('GAMES list contains all 46 curated daily games in exact order with custom logos on the 4 NYT/Quordle games', () => {
  assert.equal(GAMES.length, 46);
  assert.equal(GAMES[0].name, 'Wordle');
  assert.equal(GAMES[0].logo, '/logos/wordle.png');
  assert.equal(GAMES[0].emoji, undefined);

  assert.equal(GAMES[2].name, 'Connections');
  assert.equal(GAMES[2].logo, '/logos/connections.png');
  assert.equal(GAMES[2].emoji, undefined);

  assert.equal(GAMES[7].name, 'Strands');
  assert.equal(GAMES[7].logo, '/logos/strands.png');
  assert.equal(GAMES[7].emoji, undefined);

  assert.equal(GAMES[31].name, 'Quordle');
  assert.equal(GAMES[31].logo, '/logos/quordle.png');

  assert.equal(GAMES[25].name, 'Noilirk');
  assert.equal(GAMES[25].url, 'https://noillirk.com');
  assert.equal(GAMES[43].name, 'Squirtle');
  assert.equal(GAMES[43].url, 'https://squirdle.fireblend.com');
  assert.equal(GAMES[45].name, 'Larpmegle');
  assert.equal(GAMES[45].url, 'https://larpmegle.com');

  const ids = new Set(GAMES.map((g) => g.id));
  assert.equal(ids.size, GAMES.length, 'Every game must have a unique id');
});

test('extractHostname and getGoogleFaviconUrl format Google s2 favicon URLs properly', () => {
  assert.equal(extractHostname('https://www.nytimes.com/games/wordle/index.html'), 'www.nytimes.com');
  assert.equal(extractHostname('https://krillion.io/'), 'krillion.io');
  assert.equal(
    getGoogleFaviconUrl('https://www.flagle.io'),
    'https://www.google.com/s2/favicons?domain=www.flagle.io&sz=128',
  );
  assert.equal(
    getGoogleFaviconUrl('https://dlegames.org/game/verityle'),
    'https://www.google.com/s2/favicons?domain=dlegames.org&sz=128',
  );
});

test('getEmojiVariant classifies single, pair, and sequence emojis accurately', () => {
  assert.equal(getEmojiVariant('💜'), 'single');
  assert.equal(getEmojiVariant('💛🩵'), 'pair');
  assert.equal(getEmojiVariant('🟩🟩🟨🟩🟨'), 'sequence');
});

test('getInitialLetter extracts uppercase fallback initial', () => {
  assert.equal(getInitialLetter('Poople'), 'P');
  assert.equal(getInitialLetter('minute cryptic'), 'M');
  assert.equal(getInitialLetter(''), '?');
});
