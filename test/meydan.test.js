import test from 'node:test';
import assert from 'node:assert/strict';
import { acikSeviye, adimIsaretle, ARALIK, bosKayit, cevapIsle, durum, temizle, tekrarGeldi, tekrarGunu } from '../js/motor/ilerleme.js';
import { bugunBitti, havuz, karisik, meydanBitir, meydanSec, meydanTuru, susBul, SUSLER } from '../js/motor/meydan.js';
import { turIlerle } from '../js/motor/tur.js';
import { gunEkle } from '../js/motor/tarih.js';
import { secim, tohumlu } from '../js/motor/rastgele.js';
import { depoAc } from '../js/depo.js';
import { geceMi } from '../js/ekran/tema.js';
import { YERLER } from '../js/ekran/yerler.js';
import { okunacak, turkceSes } from '../js/ses.js';

const KONULAR = YERLER.map((y) => y.konu);
const GUN = '2026-12-22';
const cevap = (kayit, x) => cevapIsle(kayit, { konu: 'carpma', seviye: null, anahtar: 'carpma:2x3', dogru: true, ipucu: false, ilk: true, gun: GUN, ...x }).kayit;
const tumu = (acik) => ({ ...bosKayit(), seviye: Object.fromEntries(KONULAR.map((k) => [k.id, { acik: Math.min(acik, k.seviyeler.length), son: {}, adim: {} }])) });

test('gün ekleme: ay, yıl ve artık yıl', () => {
  assert.equal(gunEkle('2026-12-31', 1), '2027-01-01');
  assert.equal(gunEkle('2028-02-28', 1), '2028-02-29');
  assert.equal(gunEkle('2026-12-22', 21), '2027-01-12');
  assert.equal(gunEkle('', 3), '');
  assert.equal(gunEkle(undefined, 0), '');
});

test('aralıklı tekrar: 1, 3, 7, 21 gün; yanlışta başa döner', () => {
  const K = 'carpma:2x3';
  let k = bosKayit();
  for (let i = 0; i < 3; i++) k = cevap(k, {});
  let gun = GUN;
  for (const n of [...ARALIK, 21]) {
    const hedef = gunEkle(gun, n);
    assert.equal(tekrarGunu(k, K), hedef);
    assert.equal(tekrarGeldi(k, K, gunEkle(hedef, -1)), false);
    assert.equal(tekrarGeldi(k, K, hedef), true);
    // Günü gelmeden bilmek takvimi değiştirmez.
    assert.equal(tekrarGunu(cevap(k, { gun: gunEkle(hedef, -1) }), K), hedef);
    gun = gunEkle(hedef, n === 7 ? 2 : 0); // geç kalınca bilinen günden sayılır
    k = cevap(k, { gun });
  }
  assert.deepEqual(temizle(JSON.parse(JSON.stringify(k))), k);
  let y = cevap(k, { gun, dogru: false });
  assert.equal(durum(y, K), 'zor');
  assert.equal(tekrarGeldi(y, K, '2099-01-01'), false);
  for (let i = 0; i < 3; i++) y = cevap(y, { gun });
  assert.equal(tekrarGunu(y, K), gunEkle(gun, 1));
});

test('eski kayıtta öğrenilen bilgi ertesi gün gelir', () => {
  const k = temizle({ bilgi: { 'carpma:2x3': { seri: 3, zor: false, gun: '2026-12-21' } }, seviye: {} });
  assert.equal(tekrarGeldi(k, 'carpma:2x3', '2026-12-21'), false);
  assert.equal(tekrarGeldi(k, 'carpma:2x3', GUN), true);
  assert.deepEqual(k.ayar, { ses: true, gorunum: 'otomatik' });
});

test('yeni çocukta: 1. seviyelerden, beş konudan ikişer soru', () => {
  const rng = tohumlu(1);
  for (let i = 0; i < 300; i++) {
    const s = meydanSec(bosKayit(), KONULAR, GUN, rng);
    assert.equal(new Set(s).size, 10);
    for (const k of KONULAR) {
      const bunun = s.filter((a) => a.startsWith(`${k.id}:`));
      assert.equal(bunun.length, 2);
      assert.ok(bunun.every((a) => k.seviyeler[0].bilgiler.includes(a)));
    }
  }
});

test('dağılım: yarısı zorlanılan, üçte biri tekrar günü gelen, kalanı son öğrenilen', () => {
  const rng = tohumlu(2);
  const k = tumu(4);
  const hepsi = havuz(k, KONULAR).map((x) => x.anahtar);
  hepsi.slice(0, 60).forEach((a, i) => {
    k.bilgi[a] = i < 20 ? { seri: 0, zor: true, gun: GUN }
      : i < 40 ? { seri: 3, zor: false, gun: '2026-12-10', asama: 1, tekrar: i < 23 ? '2026-12-13' : '2026-12-20' }
        : { seri: 3, zor: false, gun: i < 42 ? GUN : '2026-12-15', asama: 0, tekrar: '2027-01-05' };
  });
  for (let i = 0; i < 200; i++) {
    const s = meydanSec(k, KONULAR, GUN, rng);
    assert.equal(s.filter((a) => durum(k, a) === 'zor').length, 5);
    const gelen = s.filter((a) => tekrarGeldi(k, a, GUN));
    assert.equal(gelen.length, 3);
    assert.ok(gelen.every((a) => k.bilgi[a].tekrar === '2026-12-13'), 'en çok bekleyen önce');
    assert.equal(s.filter((a) => k.bilgi[a]?.gun === GUN && durum(k, a) === 'ogrenildi').length, 2);
  }
});

test('10.000 Meydan sorusu: yalnız açık seviyelerden, cevaplar tutarlı, tur biter', () => {
  const rng = tohumlu(3);
  const konu = karisik(KONULAR);
  let sorulan = 0;
  for (let acik = 1; acik <= 8; acik++) {
    let k = tumu(acik);
    for (let t = 0; t < 130; t++) {
      if (t === 60) for (const x of KONULAR) k = adimIsaretle(k, x.id, acikSeviye(k, x.id), 'gor');
      const izinli = new Set(havuz(k, KONULAR, GUN).map((x) => x.anahtar));
      for (const x of KONULAR)
        for (const s of x.seviyeler)
          if (s.no > acikSeviye(k, x.id))
            for (const a of s.bilgiler) assert.ok(!izinli.has(a) || x.seviyeler.some((y) => y.no <= acikSeviye(k, x.id) && y.bilgiler.includes(a)));
      let tur = meydanTuru(k, KONULAR, GUN, rng);
      assert.equal(new Set(tur.kuyruk.map((q) => q.kimlik ?? q.anahtar)).size, 10, 'turda aynı soru iki kez yok');
      let n = 0;
      while (tur.kuyruk.length) {
        const q = tur.kuyruk[0];
        assert.ok(izinli.has(q.anahtar), q.anahtar);
        assert.ok(Number.isInteger(q.cevap));
        const yer = YERLER.find((y) => y.konu === konu.konuBul(q.anahtar));
        for (const m of [yer.ozet(q), yer.gorunum.seslen(q)]) assert.doesNotMatch(m, /undefined|NaN/);
        const dogru = rng() < 0.7;
        const onceki = acikSeviye(k, yer.konu.id);
        const c = cevapIsle(k, { konu: yer.konu.id, seviye: null, anahtar: q.anahtar, dogru, ipucu: false, ilk: q.ilk, gun: GUN });
        k = c.kayit;
        assert.equal(c.acilan, null);
        assert.equal(acikSeviye(k, yer.konu.id), onceki, 'Meydan seviye açmaz');
        tur = turIlerle(tur, konu, { dogru, ipucu: false }, rng);
        assert.notEqual(tur.kuyruk[0]?.kimlik ?? tur.kuyruk[0]?.anahtar, q.kimlik ?? q.anahtar);
        assert.ok(++n < 40);
        sorulan++;
      }
      assert.equal(tur.isaret.length, 10);
    }
  }
  assert.ok(sorulan >= 10000, String(sorulan));
});

test('süs: günde bir, sırayla; gün kaçırınca sayı durur ama silinmez', () => {
  let k = bosKayit();
  const gelen = [];
  for (const gun of ['2026-12-20', '2026-12-20', '2026-12-21', '2026-12-25', '2027-01-30']) {
    const b = meydanBitir(k, gun);
    k = b.kayit;
    gelen.push(b.sus?.resim ?? null);
    assert.ok(bugunBitti(k, gun));
  }
  assert.deepEqual(gelen, ['saksi', null, 'bank', 'lamba', 'kusevi']);
  assert.equal(k.meydan.sayi, 4);
  assert.equal(susBul(SUSLER.length + 1), SUSLER[0]);
});

test('ayarlar ve süsler kayıtta kalır, bozuk değer düşer', () => {
  const m = new Map();
  const d = { getItem: (a) => m.get(a) ?? null, setItem: (a, v) => m.set(a, v) };
  const k = { ...bosKayit(), meydan: { gun: GUN, sayi: 7 }, ayar: { ses: false, gorunum: 'gece' } };
  depoAc(d).yaz(k);
  assert.deepEqual(depoAc(d).kayit, k);
  const t = temizle({ meydan: { sayi: -4 }, ayar: { ses: 'x', gorunum: 'mor' } });
  assert.deepEqual(t, bosKayit());
});

test('bütün konularda sesli okunacak metin düzgün', () => {
  const rng = tohumlu(5);
  for (const y of YERLER)
    for (const s of y.konu.seviyeler)
      for (let i = 0; i < 100; i++) {
        const q = y.konu.soruYap(secim(rng, s.bilgiler), rng);
        const m = okunacak(y.gorunum.seslen(q));
        assert.doesNotMatch(m, /undefined|NaN|null|[×÷−+=]|\d\.\d/, m);
      }
  assert.equal(okunacak('3\u00a0× 4 = 12.'), '3 çarpı 4 eşittir 12.');
  assert.equal(okunacak('Saati kur: 3.45'), 'Saati kur: 3 45');
});

test('yalnızca cihazdaki Türkçe ses kullanılır', () => {
  const internet = { lang: 'tr-TR', localService: false }, cihaz = { lang: 'tr_TR', localService: true }, en = { lang: 'en-US', localService: true };
  assert.equal(turkceSes([en, internet]), undefined);
  assert.equal(turkceSes([en, internet, cihaz]), cihaz);
});

test('gece görünümü', () => {
  const saatler = Array.from({ length: 24 }, (_, i) => i);
  assert.deepEqual(saatler.filter((s) => geceMi('otomatik', s)), [0, 1, 2, 3, 4, 5, 19, 20, 21, 22, 23]);
  assert.ok(saatler.every((s) => geceMi('gece', s) && !geceMi('gunduz', s)));
});
