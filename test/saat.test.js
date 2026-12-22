import test from 'node:test';
import assert from 'node:assert/strict';
import { dakikaya, dijital, dijital24, okunus, okunus24, okunuslar, ornekler, saat } from '../js/konular/saat.js';
import { bosKayit } from '../js/motor/ilerleme.js';
import { turKur } from '../js/motor/tur.js';
import { tohumlu } from '../js/motor/rastgele.js';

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

const hepsi = () => new Map(Array.from({ length: 144 }, (_, i) => [okunus(i * 5), i * 5]));

test('okunuşlar birbirinden farklı', () => assert.equal(hepsi().size, 144));

const DAKIKA = { 1: [0], 2: [30], 3: [15], 4: [45], 5: [5, 10, 20, 25, 35, 40, 50, 55], 6: [0, 15, 30, 45] };
for (const s of saat.seviyeler) {
  test(`${s.no}. seviye: 10.000 soru doğru ve sınırlar içinde`, () => {
    const rng = tohumlu(s.no);
    const gorulen = new Set(), turler = new Set();
    for (let i = 0; i < 1000; i++) {
      const { kuyruk } = turKur(saat, s.no, bosKayit(), rng);
      assert.equal(kuyruk.length, 10);
      kuyruk.forEach((q, j) => {
        const gun = s.no === 6;
        assert.ok(Number.isInteger(q.cevap) && q.cevap >= 0 && q.cevap < (gun ? 1440 : 720));
        assert.ok(DAKIKA[s.no].includes(q.cevap % 60));
        assert.ok(gun ? ['yaz24', 'oku24'].includes(q.tur) : ['oku', 'kur'].includes(q.tur));
        if (j) assert.notEqual(q.anahtar, kuyruk[j - 1].anahtar);
        const yazi = gun ? okunus24 : okunus;
        assert.ok(q.metin.includes(yazi(q.cevap)));
        if (q.siklar) {
          assert.equal(q.siklar.length, gun ? 3 : 4);
          assert.equal(new Set(q.siklar.map(yazi)).size, q.siklar.length, 'şıklar farklı');
          assert.equal(q.siklar.filter((x) => x === q.cevap).length, 1);
          for (const x of q.siklar) assert.ok(x >= 0 && x < (gun ? 1440 : 720));
        }
        if (q.tur === 'kur') {
          assert.notEqual(q.baslangic, q.cevap);
          assert.ok(q.baslangic >= 60 && q.baslangic < 720);
        }
        // Her yanlış şık için dolu bir açıklama
        for (const y of (q.siklar ?? [q.cevap + 5]).filter((x) => x !== q.cevap))
          assert.doesNotMatch(saat.yanlisTani(q, y).metin, /undefined|NaN|^$/);
        gorulen.add(q.anahtar); turler.add(q.tur);
      });
    }
    assert.equal(gorulen.size, s.bilgiler.length);
    assert.equal(turler.size, 2);
  });
}

test('saat yanlışlarının türü tanınır', () => {
  const tur = (h, m, y) => saat.yanlisTani({ tur: 'oku', cevap: dakikaya(h, m), anahtar: 'saat:x' }, hepsi().get(y)).tur;
  assert.equal(tur(3, 45, 'üçe çeyrek var'), 'onceki-saat');
  assert.equal(tur(12, 45, 'on ikiye çeyrek var'), 'onceki-saat');
  assert.equal(tur(3, 0, 'on iki'), 'karistirma');
  assert.equal(tur(5, 15, 'üçü çeyrek geçiyor'), 'karistirma');
  assert.equal(tur(3, 45, 'dördü çeyrek geçiyor'), 'yon');
  assert.equal(tur(7, 15, 'yediye çeyrek var'), 'yon');
  assert.equal(tur(8, 30, 'dokuz buçuk'), 'saat');
  assert.equal(tur(8, 20, 'sekizi yirmi beş geçiyor'), 'dakika');
  const kur = { tur: 'kur', cevap: dakikaya(3, 0), anahtar: 'saat:3.00' };
  assert.equal(saat.yanlisTani(kur, dakikaya(12, 15)).tur, 'karistirma');
  const gun = (tur, c, y) => saat.yanlisTani({ tur, cevap: c, anahtar: 'saat:g15' }, y).tur;
  assert.equal(gun('yaz24', 15 * 60, 3 * 60), 'gun-yarisi');
  assert.equal(gun('yaz24', 15 * 60, 13 * 60), 'on-ekleme');
  assert.equal(gun('oku24', 15 * 60, 17 * 60), 'on-ekleme');
  assert.equal(gun('yaz24', 15 * 60 + 45, 16 * 60 + 45), 'onceki-saat');
});

test('dijital gösterim', () => {
  assert.equal(dijital(dakikaya(12, 5)), '12.05');
  assert.equal(dijital24(7 * 60 + 15), '07.15');
  assert.equal(okunus24(15 * 60 + 45), 'öğleden sonra dörde çeyrek var');
});

test('Gör anlatımındaki okunuşlar kadranla aynı', () => {
  for (const s of saat.seviyeler)
    for (const g of s.gor) {
      if (g.yazi && !/\d/.test(g.yazi)) assert.equal(g.yazi, okunus(g.saat));
      if (g.alt) {
        const [h, m] = g.yazi.split('.').map(Number);
        assert.equal(g.alt, okunus24(h * 60 + m));
        assert.equal((h * 60 + m) % 720, g.saat);
      }
    }
});

test('Birlikte yap örnekleri tutarlı', () => {
  const rng = tohumlu(3);
  for (let no = 1; no <= 6; no++)
    for (let i = 0; i < 300; i++)
      for (const o of ornekler(no, rng)) {
        for (const a of o.adimlar) {
          assert.ok(Number.isInteger(a.cevap), a.soru);
          if (a.siklar) assert.equal(a.siklar.filter((x) => x.deger === a.cevap).length, 1);
        }
        assert.equal(o.sonMetin, no === 6 ? okunus24(o.dk) : okunus(o.dk));
      }
});
