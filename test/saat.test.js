import test from 'node:test';
import assert from 'node:assert/strict';
import { okunuslar } from '../js/konular/saat.js';

// 144 okunuş uygulamadaki tablolardan bağımsız, elle yazıldı.
// Sıra: tam, 5, 10, 15, 20, 25 geçiyor | buçuk | 25, 20, 15, 10, 5 var
const GECE = ['beş', 'on', 'çeyrek', 'yirmi', 'yirmi beş'];
const SATIR = [
  ['bir', 'biri', 'bir buçuk', 'ikiye'],
  ['iki', 'ikiyi', 'iki buçuk', 'üçe'],
  ['üç', 'üçü', 'üç buçuk', 'dörde'],
  ['dört', 'dördü', 'dört buçuk', 'beşe'],
  ['beş', 'beşi', 'beş buçuk', 'altıya'],
  ['altı', 'altıyı', 'altı buçuk', 'yediye'],
  ['yedi', 'yediyi', 'yedi buçuk', 'sekize'],
  ['sekiz', 'sekizi', 'sekiz buçuk', 'dokuza'],
  ['dokuz', 'dokuzu', 'dokuz buçuk', 'ona'],
  ['on', 'onu', 'on buçuk', 'on bire'],
  ['on bir', 'on biri', 'on bir buçuk', 'on ikiye'],
  ['on iki', 'on ikiyi', 'yarım', 'bire'],
];

test('12 saatin 144 okunuşu', () => {
  let n = 0;
  SATIR.forEach(([tam, gecen, bucuk, kalan], i) => {
    const beklenen = [tam, ...GECE.map((d) => `${gecen} ${d} geçiyor`), bucuk, ...[...GECE].reverse().map((d) => `${kalan} ${d} var`)];
    beklenen.forEach((b, j) => { assert.equal(okunuslar(i + 1, j * 5)[0], b); n++; });
  });
  assert.equal(n, 144);
});

test('TASARIM.md örnekleri', () => {
  assert.equal(okunuslar(3, 15)[0], 'üçü çeyrek geçiyor');
  assert.equal(okunuslar(3, 45)[0], 'dörde çeyrek var');
  assert.deepEqual(okunuslar(12, 30), ['yarım', 'on iki buçuk']);
  assert.equal(okunuslar(12, 45)[0], 'bire çeyrek var');
  assert.throws(() => okunuslar(13, 0));
  assert.throws(() => okunuslar(3, 7));
});
