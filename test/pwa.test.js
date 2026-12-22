import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { beklenenSw } from '../tools/surum.mjs';

const oku = (d) => readFileSync(new URL(`../${d}`, import.meta.url), 'utf8');
const sw = oku('sw.js');
const dosyalar = JSON.parse(sw.match(/^const DOSYALAR = (.*);$/m)[1]);

test('sw.js güncel (değilse: npm run surum)', () => assert.ok(sw === beklenenSw()));

test('önbellek listesi var olan dosyalardan oluşur, manifest simgeleri içinde', () => {
  for (const d of dosyalar) assert.ok(existsSync(new URL(`../${d}`, import.meta.url)), d);
  for (const i of JSON.parse(oku('manifest.webmanifest')).icons) assert.ok(dosyalar.includes(i.src), i.src);
});

test('uygulama dış adres istemez', () => {
  for (const d of ['index.html', 'sw.js', ...dosyalar.filter((x) => /\.(js|css)$/.test(x))])
    assert.doesNotMatch(oku(d), /https?:\/\//, d);
});
