// Gerçek tarayıcıda denetim (Playwright gerekir): node tools/ekran.mjs [resim klasörü] [firin|saat|manav|bakkal|pastane|meydan|gece|buyukler]
// 360 px telefon, tablet ve 1920 px tahtada bütün ekranlar; ölçüler, uçak modu ve güncelleme.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dijital, okunus, okunus24, dijital24 } from '../js/konular/saat.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const KOK = fileURLToPath(new URL('../', import.meta.url));
const CIKTI = process.argv[2] ?? `${KOK}ekran-goruntusu`;
mkdirSync(CIKTI, { recursive: true });

const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const CSP = readFileSync(`${KOK}netlify.toml`, 'utf8').match(/Content-Security-Policy = "(.*)"/)[1];
let swEki = '';
const sunucu = createServer((i, y) => {
  let yol = new URL(i.url, 'http://x').pathname;
  if (yol === '/') yol = '/index.html';
  try {
    let veri = readFileSync(KOK + yol.slice(1));
    if (yol === '/sw.js') veri = swEki ? veri.toString().replace(/SURUM = '/, `SURUM = '${swEki}`) : veri;
    y.writeHead(200, { 'Content-Type': TUR[extname(yol)] ?? 'text/plain', 'Content-Security-Policy': CSP, 'Cache-Control': 'no-cache' }).end(veri);
  } catch { y.writeHead(404).end(); }
});
await new Promise((r) => sunucu.listen(0, r));
const ADRES = `http://localhost:${sunucu.address().port}/`;
const tarayici = await chromium.launch();
const hatalar = [];

async function sayfaAc({ sessiz = false, ...secenek }) {
  const baglam = await tarayici.newContext({ deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'tr-TR', timezoneId: 'Europe/Istanbul', ...secenek });
  // Saat sabittir; yoksa görüntüler denetimin çalıştığı saate göre gece ya da gündüz çıkar.
  await baglam.clock.setFixedTime(new Date('2026-12-22T10:00:00+03:00'));
  // Bu tarayıcıda Türkçe ses yoktur; Dinle düğmesi de ölçülsün diye sahtesi konur.
  if (!sessiz) await baglam.addInitScript(() => {
    window.okunan = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'tr-TR', localService: true }], speak: (u) => window.okunan.push(u.text), cancel() {} } });
    window.notalar = 0;
    const eski = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () { window.notalar++; return eski.call(this); };
  });
  const s = await baglam.newPage();
  s.setDefaultTimeout(10000);
  s.on('pageerror', (e) => hatalar.push(`sayfa hatası: ${e.message}`));
  s.on('console', (m) => m.type() === 'error' && hatalar.push(`konsol: ${m.text()}`));
  s.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(ADRES)) hatalar.push(`dış istek: ${r.url()}`); });
  return { baglam, s };
}
const git = async (s, yol) => { await s.goto(`${ADRES}#/${yol}`); await s.evaluate(() => document.fonts.ready); };
const oku = (s) => s.locator('.soru').innerText().then((t) => t.match(/\d+/g).slice(0, 2).map(Number));
const yaz = async (s, n) => { for (const r of String(n)) await s.locator(`[data-a=tus][data-n="${r}"]`).click(); await s.locator('[data-n=tamam]').click(); };

async function bak(s, etiket, ad) {
  await s.waitForTimeout(80);
  await s.screenshot({ path: `${CIKTI}/${etiket}-${ad}.png`, fullPage: true });
  const sorun = await s.evaluate(() => {
    const c = [];
    if (document.documentElement.scrollWidth > innerWidth) c.push(`yatay kaydırma ${document.documentElement.scrollWidth}`);
    for (const e of document.querySelectorAll('button,a,select,.dosya')) {
      const r = e.getBoundingClientRect();
      if (r.width && (r.width < 48 || r.height < 48)) c.push(`küçük dokunma alanı ${Math.round(r.width)}x${Math.round(r.height)} ${e.textContent.trim()}`);
    }
    for (const e of document.querySelectorAll('#uygulama *')) {
      const metin = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
      if (!metin || e.closest('.gizli-yazi,svg') || !e.getClientRects().length) continue;
      if (parseFloat(getComputedStyle(e).fontSize) < 18) c.push(`küçük yazı: ${e.textContent.trim()}`);
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') c.push(`taşan yazı: ${e.textContent.trim()}`);
    }
    // Yazı-zemin karşıtlığı (WCAG AA). Çizimlerin içi buraya girmez, gözle bakılır.
    const renk = (x) => x.match(/[\d.]+/g).map(Number);
    const isik = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    for (const e of document.querySelectorAll('#uygulama *,.bildirim')) {
      if (!e.getClientRects().length || e.closest('.gizli-yazi,.cizili') || (e.closest('svg') && !e.matches('svg.simge')) || (!e.matches('svg.simge') && ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))) continue;
      const st = getComputedStyle(e);
      let z = e;
      while (z && (renk(getComputedStyle(z).backgroundColor)[3] ?? 1) < 1) z = z.parentElement;
      const [a, b] = [isik(renk(st.color)), isik(renk(z ? getComputedStyle(z).backgroundColor : 'rgb(255,255,255)'))].sort((x, y) => y - x);
      const oran = (a + 0.05) / (b + 0.05), boy = parseFloat(st.fontSize);
      if (oran < (boy >= 24 || (boy >= 18.6 && st.fontWeight >= 700) || e.matches('svg') ? 3 : 4.5)) c.push(`düşük karşıtlık ${oran.toFixed(1)}: ${e.textContent.trim() || 'simge'} (${e.className.baseVal ?? e.className})`);
    }
    for (const t of document.querySelectorAll('.saat text, .nesne text, .cengel text')) {
      const boy = parseFloat(getComputedStyle(t).fontSize) * t.getScreenCTM().a;
      if (boy < 18) c.push(`çizimde küçük yazı ${boy.toFixed(1)}: ${t.textContent}`);
    }
    for (const i of document.images) if (i.complete && !i.naturalWidth) c.push(`yüklenmeyen resim ${i.src}`);
    return c;
  });
  hatalar.push(...sorun.map((x) => `${etiket}/${ad}: ${x}`));
}

// Bölümler birbirinden bağımsızdır, aynı anda çalışır.
const BOYLAR = [
  ['telefon', { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true }],
  ['tablet', { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }],
  ['tahta', { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }],
];

// Baştan sona bir çocuk gibi oynar
async function akis([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  await git(s, '');
  await bak(s, etiket, '01-mahalle');
  await s.locator('.dukkan[href="#/firin"]').click();
  await bak(s, etiket, '02-firin');
  await s.locator('a.seviye').first().click();
  await bak(s, etiket, '03-seviye');
  await s.locator('a.seviye').first().click();
  for (let i = 0; i < 2; i++) await s.locator('.ana').click();
  await bak(s, etiket, '04-gor-sayma');
  while (await s.locator('button.ana').count()) await s.locator('button.ana').click();
  await bak(s, etiket, '05-gor-son');
  await s.locator('.ana').click();
  await yaz(s, 99);
  await bak(s, etiket, '06-birlikte');
  while (!(await s.locator('.bitis').count())) {
    if (await s.locator('button.ana').count()) { await s.locator('button.ana').click(); continue; }
    const m = await s.locator('.mesaj').innerText();
    if (/Doğrusu/.test(m)) await yaz(s, m.match(/\d+/)[0]); else await yaz(s, 999);
  }
  await s.locator('.ana').click();

  // Tur: ilk soru yanlış, ikincisi ipuçlu, kalanlar doğru → 8/10, 2. seviye açılır.
  const ilk = await oku(s);
  await bak(s, etiket, '07-soru');
  await yaz(s, ilk[0] * ilk[1] + ilk[1]);
  await bak(s, etiket, '08-yanlis');
  await s.locator('[data-a=anladim]').click();
  await s.locator('[data-a=ipucu]').click();
  await bak(s, etiket, '09-ipucu');
  let gecen = 0, tekrarYeri = 0;
  while (!(await s.locator('.puan').count())) {
    const [a, b] = await oku(s);
    gecen++;
    if (!tekrarYeri && a === ilk[0] && b === ilk[1]) tekrarYeri = gecen;
    await yaz(s, a * b);
    if (gecen === 1) await bak(s, etiket, '10-dogru');
    await s.locator('.mesaj.iyi').waitFor({ state: 'detached' });
  }
  assert.ok(tekrarYeri === 3 || tekrarYeri === 4, `yanlış soru ${tekrarYeri}. sırada geldi`);
  await bak(s, etiket, '11-sonuc');
  assert.match(await s.locator('.canlandi').innerText(), /Fırın canlandı!\s+Tente renklendi/);
  assert.match(await s.locator('.puan').innerText(), /^8 \/ 10/);
  await s.locator('a.ana').click();
  assert.match(s.url(), /firin\/2$/, '2. seviye açılmalı');
  await git(s, 'firin/tablo');
  await s.locator('.satir').first().click();
  await bak(s, etiket, '12-tablo');
  await s.goBack();
  await git(s, 'firin/4/kendin');
  assert.equal(await s.locator('.kilitli').count(), 6, 'kilitli seviyeye adresle girilmez');

  await baglam.close();
}

// En kalabalık çizimler: bütün seviyeler açıkken her Gör sayfası ve 4. seviyede büyük bir yanlış
async function cizimler([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  await git(s, '');
  await s.evaluate(() => {
    localStorage['hesap-mahallesi'] = JSON.stringify({ surum: 1, bilgi: {}, seviye: { carpma: { acik: 4 } } });
  });
  await s.reload();
  for (const n of [1, 2, 3, 4]) {
    await git(s, `firin/${n}/gor`);
    for (let i = 1; ; i++) {
      await bak(s, etiket, `gor-${n}-${String(i).padStart(2, '0')}`);
      if (!(await s.locator('button.ana').count())) break;
      await s.locator('button.ana').click();
    }
  }
  await git(s, 'firin/4/kendin');
  let [a, b] = await oku(s);
  for (let i = 0; i < 40 && a * b < 70; i++) { await s.reload(); [a, b] = await oku(s); }
  await yaz(s, a * b - b);
  await bak(s, etiket, '13-yanlis-buyuk');
  await baglam.close();
}

// Saat kulesi: kadran, kolların açısından okunur; uygulamanın iç durumuna bakılmaz.
const kadran = (s) => s.locator('.saat').evaluate((e) => {
  const aci = (k) => Number(e.querySelector(k).getAttribute('transform').match(/rotate\(([\d.]+)/)[1]);
  return Math.floor((aci('.akrep') * 2) / 60 + 0.001) * 60 + aci('.yelkovan') / 6;
});
const OKUNAN = new Map(Array.from({ length: 144 }, (_, i) => [okunus(i * 5), i * 5]));
const YAZILAN = new Map(Array.from({ length: 144 }, (_, i) => [dijital(i * 5), i * 5]));

/** Kolu parmakla sürükler: önce yelkovanı, sonra akrebi hedefe götürür. */
async function surukle(s, hedef) {
  await s.locator('.saat').scrollIntoViewIfNeeded();
  const uc = (kol) => s.locator(`.saat .${kol} .tutamak`).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const merkez = await s.locator('.saat .gobek').evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const cek = async (kol, aci) => {
    const [x, y] = await uc(kol);
    const r = Math.hypot(x - merkez[0], y - merkez[1]);
    const bas = Math.atan2(x - merkez[0], merkez[1] - y);
    let fark = (aci * Math.PI) / 180 - bas;
    fark = Math.atan2(Math.sin(fark), Math.cos(fark));
    await s.mouse.move(x, y);
    await s.mouse.down();
    for (let i = 1; i <= 12; i++) await s.mouse.move(merkez[0] + r * Math.sin(bas + (fark * i) / 12), merkez[1] - r * Math.cos(bas + (fark * i) / 12));
    await s.mouse.up();
  };
  if ((await kadran(s)) % 60 !== hedef % 60) await cek('yelkovan', (hedef % 60) * 6);
  if ((await s.locator('.saat.cevrilir').count()) && (await kadran(s)) !== hedef) await cek('akrep', hedef / 2);
}

/** Ekrandaki soruyu görünenden çözer. */
async function saatCoz(s) {
  if (await s.locator('.gun').count()) {
    const dk = (await kadran(s)) + (/sonra/.test(await s.locator('.gun').innerText()) ? 720 : 0);
    return { tur: 'yaz24', dk };
  }
  if (await s.locator('.saat.cevrilir').count()) {
    const d = s.locator('h2 .dijital');
    return { tur: 'kur', dk: await d.count() ? YAZILAN.get(await d.innerText()) : OKUNAN.get(await s.locator('.istenen').innerText()) };
  }
  const d = s.locator('.dijital');
  if (await d.count()) { const [h, m] = (await d.innerText()).split('.').map(Number); return { tur: 'oku24', dk: h * 60 + m }; }
  return { tur: 'oku', dk: await kadran(s) };
}
async function saatCevapla(s, { tur, dk }) {
  if (tur === 'kur') { await surukle(s, dk); assert.equal(await kadran(s), dk, 'kollar hedefte'); return s.locator('[data-a=tamam]').click(); }
  if (tur === 'yaz24') return yaz(s, dijital24(dk).replace('.', ''));
  return s.locator('.siklar').getByRole('button', { name: tur === 'oku24' ? okunus24(dk) : okunus(dk), exact: true }).click();
}

async function saatSayfasi(secenek) {
  const { baglam, s } = await sayfaAc(secenek);
  // "Doğru!" beklemesi burada kısaltılır; gerçek süre Fırın akışında denenir.
  await s.addInitScript(() => { const eski = window.setTimeout; window.setTimeout = (f, ms) => eski(f, Math.min(ms ?? 0, 150)); });
  await git(s, '');
  await s.evaluate(() => { localStorage['hesap-mahallesi'] = JSON.stringify({ surum: 1, bilgi: {}, seviye: { saat: { acik: 6 } } }); });
  await s.reload();
  return { baglam, s };
}

async function saatGenel([etiket, secenek]) {
  const { baglam, s } = await saatSayfasi(secenek);
  await s.locator('.dukkan[href="#/saat"]').click();
  await bak(s, etiket, 'saat-00-kule');
  await git(s, 'saat/oyna');
  await s.locator('[data-n="-5"]').click();
  assert.equal(await s.locator('.okunus').innerText(), 'ona beş var');
  await bak(s, etiket, 'saat-01-oyna');
  for (const [n, t] of [[5, 'oku'], [5, 'kur'], [6, 'yaz24'], [6, 'oku24']]) {
    await git(s, `saat/${n}/kendin`);
    await s.reload();
    for (let i = 0; i < 40 && (await saatCoz(s)).tur !== t; i++) await s.reload();
    await s.locator('[data-a=ipucu]').click();
    await bak(s, etiket, `saat-ipucu-${n}-${t}`);
  }
  await baglam.close();
}


async function saatSeviyesi([etiket, secenek], n) {
  const { baglam, s } = await saatSayfasi(secenek);
  const cekilen = new Set();
  const cek = async (ad) => { if (!cekilen.has(ad)) { cekilen.add(ad); await bak(s, etiket, `saat-${ad}`); } };
  await git(s, `saat/${n}/gor`);
  for (let i = 1; ; i++) {
    await cek(`gor-${n}-${i}`);
    if (await s.locator('.saat.cevrilir').count()) {
      const hedef = { 1: 240, 2: 210, 3: 195, 4: 225, 5: 490 }[n];
      await surukle(s, hedef);
      await s.locator('.saat:not(.cevrilir)').waitFor();
      await cek(`gor-${n}-${i}-oldu`);
    }
    if (!(await s.locator('button.ana').count())) break;
    await s.locator('button.ana').click();
  }
  await git(s, `saat/${n}/birlikte`);
  while (!(await s.locator('.bitis').count())) {
    if (await s.locator('button.ana').count()) { await cek(`birlikte-${n}-son`); await s.locator('button.ana').click(); continue; }
    const m = await s.locator('.mesaj').innerText();
    if (await s.locator('.siklar').count()) {
      const okunan = m.match(/"(.+)"/)?.[1] ?? m.match(/Doğrusu (sağ|sol) yarı/)?.[1].replace(/^s/, 'S');
      await cek(`birlikte-${n}-sik`);
      await (okunan ? s.locator('.siklar button', { hasText: new RegExp(`^${okunan}${/(sağ|sol) yarı/.test(m) ? ' yarı.*' : ''}$`) }) : s.locator('.siklar button').first()).click();
    } else await yaz(s, /Doğrusu/.test(m) ? m.match(/\d+/)[0] : 999);
  }
  // Turu ilk soru yanlış, gerisi doğru oynar.
  if (etiket !== 'telefon') { await baglam.close(); return; }
  await git(s, `saat/${n}/kendin`);
  const bir = await saatCoz(s);
  await cek(`${bir.tur}-${n}`);
  if (bir.tur === 'yaz24') await yaz(s, dijital24((bir.dk + 720) % 1440).replace('.', ''));
  else if (bir.tur === 'kur') await s.locator('[data-a=tamam]').click();
  else await s.locator('.siklar button', { hasNotText: new RegExp(`^${bir.tur === 'oku' ? okunus(bir.dk) : okunus24(bir.dk)}$`) }).first().click();
  await cek(`yanlis-${n}-${bir.tur}`);
  await s.locator('[data-a=anladim]').click();
  while (!(await s.locator('.puan').count())) {
    const q = await saatCoz(s);
    await cek(`${q.tur}-${n}`);
    await saatCevapla(s, q);
    await s.locator('.mesaj.iyi').waitFor({ state: 'detached' });
  }
  assert.match(await s.locator('.puan').innerText(), /^9 \/ 10/);
  await cek(`sonuc-${n}`);
  await baglam.close();
}

// Manav, Bakkal, Pastane ve Fırın 5-8. Alt alta işlem, tablonun erişilebilir adından okunur.
const islemOku = async (s) => {
  const ad = await s.locator('.altalta').getAttribute('aria-label');
  const n = ad.match(/\d+/g).map(Number);
  return ad.includes('+') ? n.reduce((a, b) => a + b, 0) : ad.includes('×') ? n[0] * n[1] : n[0] - n[1];
};
/** Ekrandaki soruyu görünenden çözüp yazar. yanlis: bilerek yanlış cevap. */
async function islemCoz(s, yanlis = false) {
  if (await s.locator('.altalta').count()) {
    const c = await islemOku(s);
    if (await s.locator('[data-n=b0]').count()) await s.locator('[data-n=s0]').click();
    return sagdanYaz(s, yanlis ? (c === 11 ? 22 : 11) : c);
  }
  const metin = await s.locator('.soru').innerText();
  const [a, b] = metin.match(/\d+/g).map(Number);
  if (metin.includes('×')) return yaz(s, a * b + (yanlis ? 1 : 0));
  await yaz(s, Math.floor(a / b) + (yanlis ? 1 : 0));
  if (await s.locator('.alanlar').count()) await yaz(s, a % b);
}
const sagdanYaz = (s, n) => yaz(s, [...String(n)].reverse().join(''));

async function dukkanSeviyesi([etiket, secenek], yer, n) {
  const { baglam, s } = await sayfaAc(secenek);
  await s.addInitScript(() => { const eski = window.setTimeout; window.setTimeout = (f, ms) => eski(f, Math.min(ms ?? 0, 150)); });
  await git(s, '');
  await s.evaluate(() => { localStorage['hesap-mahallesi'] = JSON.stringify({ surum: 1, bilgi: {}, seviye: { toplama: { acik: 5 }, cikarma: { acik: 5 }, carpma: { acik: 8 }, bolme: { acik: 5 } } }); });
  await s.reload();
  const cek = (ad) => bak(s, etiket, `${yer}-${n}-${ad}`);
  if (n === 1) { await s.locator(`.dukkan[href="#/${yer}"]`).click(); await cek('dukkan'); }
  await git(s, `${yer}/${n}/gor`);
  for (let i = 1; ; i++) {
    await cek(`gor-${i}`);
    if (await s.locator('[data-a=bekle]').count()) {
      while (await s.locator('[data-a=bekle]').count()) await s.locator('[data-a=bekle]').click();
      await cek(`gor-${i}-oldu`);
    }
    if (!(await s.locator('button.ana').count())) break;
    await s.locator('button.ana').click();
  }
  await git(s, `${yer}/${n}/birlikte`);
  for (let i = 0; !(await s.locator('.bitis').count()); i++) {
    if (await s.locator('button.ana').count()) { if (i < 20) await cek('birlikte-son'); await s.locator('button.ana').click(); continue; }
    const m = await s.locator('.mesaj').innerText();
    if (i < 12) await cek(`birlikte-${String(i).padStart(2, '0')}`);
    if (await s.locator('.siklar').count()) await s.locator('.siklar button').nth(/yetmez/.test(m) ? 1 : 0).click();
    else await yaz(s, /Doğrusu/.test(m) ? m.match(/\d+/)[0] : 999);
  }
  await git(s, `${yer}/${n}/kendin`);
  await cek('soru');
  if (await s.locator('[data-a=dagit]').count()) {
    for (let i = 0; i < 6; i++) await s.locator('[data-a=dagit]').click();
    await cek('dagitilmis');
  }
  if (await s.locator('[data-n=n1]').count()) {
    // Üst kutuya yaz, sil, birlikleri atla: uyarı gelmeli ve soru sayılmamalı.
    await s.locator('[data-n=n1]').click();
    await s.locator('[data-a=tus][data-n="1"]').click();
    await s.locator('[data-n=s1]').click();
    await yaz(s, 5);
    assert.match(await s.locator('.mesaj').innerText(), /Birlik kutusu boş/);
    await s.locator('[data-n=s1]').click();
    await s.locator('[data-n=sil]').click();
    await s.locator('[data-n=s0]').click();
  }
  await islemCoz(s, true);
  await cek('yanlis');
  await s.locator('[data-a=anladim]').click();
  await s.locator('[data-a=ipucu]').click();
  await cek('ipucu');
  if (etiket !== 'telefon') { await baglam.close(); return; }
  while (!(await s.locator('.puan').count())) {
    await islemCoz(s);
    await s.locator('.mesaj.iyi').waitFor({ state: 'detached' });
  }
  assert.match(await s.locator('.puan').innerText(), /^8 \/ 10/);
  await baglam.close();
}

// Pastane'nin 2. seviyesi Fırın'a bağlıdır.
async function pastaneKilidi([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  const kur = async (carpma) => {
    await git(s, '');
    await s.evaluate((acik) => { localStorage['hesap-mahallesi'] = JSON.stringify({ surum: 1, bilgi: {}, seviye: { bolme: { acik: 2 }, carpma: { acik } } }); }, carpma);
    await s.reload();
  };
  await kur(1);
  await git(s, 'pastane/2/kendin');
  assert.equal(await s.locator('.kilitli').count(), 4);
  await s.locator('.kilitli').first().click();
  await bak(s, etiket, 'pastane-kilit');
  await kur(2);
  await git(s, 'pastane/2');
  assert.match(await s.locator('#uygulama').innerText(), /bölenler: 2, 5 ve 10/);
  await bak(s, etiket, 'pastane-bolenler');
  await baglam.close();
}

const kayitKoy = async (s, kayit) => {
  await git(s, '');
  await s.evaluate((k) => { localStorage['hesap-mahallesi'] = JSON.stringify({ surum: 1, bilgi: {}, seviye: {}, ...k }); }, kayit);
  await s.reload();
};
const HEPSI = { toplama: { acik: 6 }, cikarma: { acik: 5 }, carpma: { acik: 8 }, bolme: { acik: 5 }, saat: { acik: 6 } };
const kisaBekle = (s) => s.addInitScript(() => { const eski = window.setTimeout; window.setTimeout = (f, ms) => eski(f, Math.min(ms ?? 0, 150)); });

/** Yeni bir çocuk Meydan'ı iki gün oynar: ilk gün bir yanlış, süs, ses; ertesi gün yeni süs. */
async function meydanAkisi([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  await kisaBekle(s);
  await kayitKoy(s, {});
  const coz = async () => {
    if (await s.locator('.ust img[src*="saat"]').count()) await saatCevapla(s, await saatCoz(s));
    else await islemCoz(s);
    await s.locator('.mesaj.iyi').waitFor({ state: 'detached' });
  };
  const tur = async () => { while (!(await s.locator('.puan').count())) await coz(); };
  await s.locator('.dukkan[href="#/meydan"]').click();
  await bak(s, etiket, 'meydan-01-giris');
  await s.locator('a.ana').click();
  await s.locator('.noktalar').waitFor();
  while (await s.locator('.ust img[src*="saat"]').count()) await coz();
  await s.locator('.dinle').click();
  assert.match((await s.evaluate(() => window.okunan)).at(-1), /\d+ (artı|eksi|çarpı|bölü) \d+/);
  await islemCoz(s, true);
  await bak(s, etiket, 'meydan-02-yanlis');
  await s.locator('.dinle').click();
  assert.match((await s.evaluate(() => window.okunan)).at(-1), /^Doğrusu: .*eşittir/);
  await s.locator('[data-a=anladim]').click();
  await tur();
  assert.match(await s.locator('.puan').innerText(), /^9 \/ 10/);
  assert.ok(await s.evaluate(() => window.notalar) > 0, 'doğruda ses çalar');
  await bak(s, etiket, 'meydan-03-sonuc');
  await s.locator('a.ana').click();
  await s.locator('.susler li').first().waitFor();
  assert.equal(await s.locator('.susler li').count(), 1);
  await bak(s, etiket, 'meydan-04-mahalle');
  await s.locator('[data-a=ses]').click();
  await s.evaluate(() => { window.notalar = 0; });
  await s.locator('.dukkan[href="#/meydan"]').click();
  await bak(s, etiket, 'meydan-05-bitti');
  if (etiket === 'telefon') {
    await s.locator('.kart .dugme').click();
    await s.locator('.noktalar').waitFor();
    assert.equal(await s.locator('.dinle').isVisible(), false, 'ses kapalıyken Dinle gizli');
    await tur();
    assert.equal(await s.evaluate(() => window.notalar), 0, 'ses kapalıyken çalmaz');
    assert.equal(await s.locator('.odul').count(), 0, 'günde bir süs');
    await baglam.clock.setFixedTime(new Date('2026-12-24T10:00:00+03:00'));
    await s.locator('[data-a=yeniden]').click();
    await tur();
    assert.match(await s.locator('.odul').getAttribute('alt'), /Bank/);
  }
  await baglam.close();
}

/** Dolu bir mahalle ve gece görünümünde her tür ekran. */
async function geceMahallesi([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  const kayit = { seviye: HEPSI, meydan: { gun: '2026-12-22', sayi: 17 } };
  // Dükkânların dört canlanma hali
  const say = { carpma: 8, saat: 6, toplama: 5, cikarma: 5, bolme: 5 };
  for (const gorunum of ['gunduz', 'gece'])
    for (const a of [0, 1, 2, 3]) {
      await kayitKoy(s, { ayar: { gorunum }, seviye: Object.fromEntries(Object.entries(say).map(([k, n]) => [k, { acik: [0, 1, Math.ceil(n / 2), n][a] + 1 }])) });
      assert.deepEqual([await s.locator('.soluk').count(), await s.locator('.yanik').count(), await s.locator('.cicek').count()], [a ? 0 : 4, a > 1 ? 5 : 0, a > 2 ? 10 : 0]);
      await bak(s, etiket, `canli-${gorunum}-${a}`);
    }
  await kayitKoy(s, { ...kayit, ayar: { gorunum: 'gunduz' } });
  await bak(s, etiket, 'dolu-mahalle');
  await kayitKoy(s, kayit);
  assert.equal(await s.locator('html[data-gece]').count(), 0);
  await baglam.clock.setFixedTime(new Date('2026-12-22T21:00:00+03:00'));
  await s.reload();
  assert.equal(await s.locator('html[data-gece]').count(), 1, 'akşam kendiliğinden gece');
  await bak(s, etiket, 'gece-mahalle');
  await s.locator('[data-a=gorunum]').click();
  await s.locator('[data-a=gorunum]').click();
  assert.equal(await s.locator('html[data-gece]').count(), 0, 'gündüz seçilince gündüz');
  await s.locator('[data-a=gorunum]').click();
  for (const y of ['firin', 'firin/tablo', 'saat/oyna', 'saat/3/gor', 'manav/2', 'manav/2/gor', 'bakkal/2/gor', 'pastane/1/gor', 'firin/1/gor', 'meydan']) {
    await git(s, y);
    if (y === 'saat/3/gor') await s.locator('[data-a=ileri]').click();
    await bak(s, etiket, `gece-${y.replaceAll('/', '-')}`);
  }
  await kayitKoy(s, { ...kayit, seviye: { ...HEPSI, carpma: { acik: 2 } } });
  await git(s, 'firin');
  await bak(s, etiket, 'gece-kilitli');
  await kayitKoy(s, kayit);
  for (const y of ['firin/4', 'firin/5', 'firin/8', 'manav/4', 'bakkal/5', 'pastane/1', 'pastane/2', 'pastane/3', 'pastane/4', 'saat/5', 'saat/6']) {
    await git(s, `${y}/kendin`);
    const ad = `gece-${y.replace('/', '-')}`;
    await bak(s, etiket, `${ad}-soru`);
    if (!y.startsWith('saat')) {
      await islemCoz(s, true);
      await bak(s, etiket, `${ad}-yanlis`);
      await s.locator('[data-a=anladim]').click();
    }
    await s.locator('[data-a=ipucu]').click();
    await bak(s, etiket, `${ad}-ipucu`);
  }
  await baglam.close();
}

// Büyükler bölümü
async function buyukEkranlar([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  const kayit = () => s.evaluate(() => JSON.parse(localStorage['hesap-mahallesi']));
  const b = (ad) => bak(s, etiket, `buyuk-${ad}`);
  const git2 = async (y) => { await git(s, `buyukler${y}`); await s.locator('h1').waitFor(); };
  await git(s, '');
  await s.locator('a[href="#/buyukler"]').click();
  await s.locator('a[href="#/buyukler/durum"]').waitFor();
  await b('01-menu');
  await s.locator('a[href="#/buyukler/durum"]').click();
  await s.locator('.konu').first().waitFor();
  await b('02-durum-bos');

  const yanlis = (n, zor = 2) => ({ seri: 0, zor, gun: '2026-12-21', yanlis: n });
  const iyi = { seri: 3, zor: 0, gun: '2026-12-21', asama: 0, tekrar: '2026-12-22' };
  await kayitKoy(s, { seviye: { carpma: { acik: 4 }, toplama: { acik: 6 } }, meydan: { gun: '2026-12-21', sayi: 5 }, bilgi: { 'carpma:7x8': yanlis(4), 'cikarma:5/iki-kez': yanlis(3), 'toplama:4/ikili': yanlis(2), 'saat:dk35': yanlis(2, 1), 'bolme:3/artan/6': yanlis(1, 1), 'carpma:6x7': yanlis(1, 1), 'carpma:2x3': iyi, 'carpma:2x4': iyi } });
  await git2('/durum');
  assert.equal(await s.locator('.takilan li').count(), 5);
  await b('03-durum');

  // Ben sorayım
  await git2('/sor');
  await b('04-sor');
  await s.locator('[data-d=konu]').selectOption('saat');
  await s.locator('[data-d=seviye]').selectOption('2');
  for (let i = 0; i < 30 && !(await s.locator('[data-a=goster]').count()); i++) await s.locator('[data-a=cevap][data-n="1"]').click();
  await b('05-sor-saat');
  await s.locator('[data-a=goster]').click();
  assert.match(await s.locator('.ipucu').innerText(), /buçuk|yarım/);
  await s.locator('[data-a=cevap][data-n="1"]').click();
  const once = Object.keys((await kayit()).cocuklar[0].bilgi).length;
  await s.locator('[data-d=konu]').selectOption('pastane');
  await s.locator('[data-d=seviye]').selectOption('4');
  await s.locator('[data-a=cevap][data-n="0"]').click();
  assert.equal(Object.keys((await kayit()).cocuklar[0].bilgi).length, once + 1, 'sözlü cevap işlenir');
  assert.equal((await kayit()).cocuklar[0].seviye.bolme, undefined, 'sözlü cevap seviye açmaz');

  // Tahta: her seviye tek ekrana sığar
  await git2('/tahta');
  await b('06-tahta-giris');
  for (const [yol, n] of [['firin', 8], ['saat', 6], ['manav', 5], ['bakkal', 5], ['pastane', 5]])
    for (let no = 1; no <= n; no++) {
      await s.locator('[data-d=konu]').selectOption(yol);
      await s.locator('[data-d=seviye]').selectOption(String(no));
      await s.locator('[data-a=basla]').click();
      for (let i = 0; i < (yol === 'saat' ? 5 : 2); i++) {
        if (i) await s.locator('[data-a=sonraki]').click();
        if (!i) await b(`tahta-${yol}-${no}`);
        await s.locator('[data-a=goster]').click();
        const tasma = await s.locator('.tahta').evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]);
        if (tasma[0] > 0 || tasma[1] > 0) hatalar.push(`${etiket}/tahta ${yol} ${no}: ekrana sığmıyor ${tasma} ${await s.locator('.dev').innerText()}`);
        if (!i) await b(`tahta-${yol}-${no}-cevap`);
      }
      if (no === 1) { // klavye ya da kumanda: Enter önce cevabı, sonra yeni soruyu açar
        await s.keyboard.press('Enter');
        await s.locator('[data-a=goster]').waitFor();
        await s.keyboard.press('Enter');
        await s.locator('.dev-cevap:not(.gizli)').waitFor();
      }
      await s.locator('[data-a=kapat]').click();
    }

  // Çocuklar
  await git2('/cocuklar');
  for (let i = 0; i < 3; i++) await s.locator('[data-a=ekle]').click();
  assert.equal(await s.locator('[data-a=ekle]').count(), 0);
  await b('07-cocuklar');
  await s.locator('[data-a=degistir]').nth(1).click();
  await b('08-simge');
  await s.locator('[data-n=panda]').click();
  await s.locator('[data-a=silSor]').last().click();
  await b('09-cocuk-sil');
  await s.locator('[data-a=sil]').click();
  assert.deepEqual((await kayit()).cocuklar.map((c) => c.hayvan), ['tavsan', 'panda', 'kaplumbaga']);
  await s.goto('about:blank');
  await s.goto(ADRES);
  await s.locator('.kim').first().waitFor();
  await b('10-kim');
  await s.locator('.kim').nth(1).click();
  await s.locator('.cocuk').waitFor();
  assert.equal((await kayit()).etkin, 1);
  await b('11-mahalle');
  await git(s, 'cocuk');
  await s.locator('.kim').first().click();
  await s.locator('.dukkan').first().waitFor();

  // Seviyeler
  await git2('/seviyeler');
  await s.locator('[data-n="bakkal/3"]').click();
  await b('12-seviyeler');
  assert.equal((await kayit()).cocuklar[0].seviye.cikarma.acik, 3);
  await s.locator('[data-a=hepsi]').click();
  await git(s, 'pastane/3');
  assert.equal(await s.locator('a.seviye').count(), 3, 'elle açılan bölme seviyesi kilitli değil');

  // Yedek
  await git2('/yedek');
  await b('13-yedek');
  const [inen] = await Promise.all([s.waitForEvent('download'), s.locator('[data-a=indir]').click()]);
  assert.equal(inen.suggestedFilename(), 'hesap-mahallesi-2026-12-22.json');
  const dosya = `${CIKTI}/${etiket}-yedek.json`;
  await inen.saveAs(dosya);
  const tam = await kayit();
  await git2('/sifirla');
  await b('14-sifirla');
  await s.locator('[data-a=sil]').click();
  await b('15-sifirlandi');
  assert.deepEqual((await kayit()).cocuklar[0].bilgi, {});
  assert.deepEqual((await kayit()).cocuklar[1], tam.cocuklar[1], 'öteki çocuk durur');
  await git2('/yedek');
  await s.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await s.locator('.bildirim').waitFor();
  await b('16-yanlis-dosya');
  await s.locator('input[type=file]').setInputFiles(dosya);
  await s.locator('[data-a=yukle]').waitFor();
  await b('17-yukle');
  await s.locator('[data-a=yukle]').click();
  assert.deepEqual(await kayit(), tam, 'yedek aynen geri gelir');
  await baglam.close();
}

async function geceBuyukler([etiket, secenek]) {
  const { baglam, s } = await sayfaAc({ ...secenek, deviceScaleFactor: 1 });
  await kayitKoy(s, { ayar: { gorunum: 'gece' }, bilgi: { 'carpma:7x8': { seri: 0, zor: 2, gun: '2026-12-21', yanlis: 4 } } });
  for (const y of ['', '/durum', '/sor', '/seviyeler', '/cocuklar', '/yedek', '/sifirla', '/kagit']) {
    await git(s, `buyukler${y}`);
    await bak(s, etiket, `gece-buyuk${y.replace('/', '-')}`);
  }
  await git(s, 'buyukler/tahta');
  await s.locator('[data-d=konu]').selectOption('saat');
  await s.locator('[data-a=basla]').click();
  await bak(s, etiket, 'gece-buyuk-tahta');
  await baglam.close();
}

// Çalışma kâğıdı: ekrandaki önizleme ve yazıcıya giden sayfalar
async function kagitlar([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  await git(s, 'buyukler/kagit');
  for (const [yol, n] of [['firin', 8], ['saat', 6], ['manav', 5], ['bakkal', 5], ['pastane', 5]])
    for (let no = 1; no <= n; no++) {
      await s.locator('[data-d=konu]').selectOption(yol);
      await s.locator('[data-d=seviye]').selectOption(String(no));
      await bak(s, etiket, `kagit-${yol}-${no}`);
      if (etiket !== 'telefon') continue;
      await s.locator('[data-d=adet]').selectOption('30');
      await s.pdf({ path: `${CIKTI}/kagit-${yol}-${no}.pdf`, preferCSSPageSize: true });
      await s.locator('[data-d=adet]').selectOption('20');
    }
  await baglam.close();
}

// Klavye
async function klavye() {
  const { baglam, s } = await sayfaAc({ viewport: { width: 1280, height: 800 } });
  await git(s, 'firin/1/kendin');
  const [a, b] = await oku(s);
  await s.locator('[data-a=tus][data-n="1"]').click();
  await s.keyboard.press('Backspace');
  await s.keyboard.type(String(a * b));
  await s.keyboard.press('Enter');
  await s.locator('.mesaj.iyi').waitFor();
  await baglam.close();
}

// Uçak modu ve soru ortasında güncelleme
async function ucakModu() {
  const { baglam, s } = await sayfaAc({ viewport: { width: 360, height: 640 }, sessiz: true });
  await git(s, '');
  await s.evaluate(() => navigator.serviceWorker.ready);
  await s.waitForFunction(() => navigator.serviceWorker.controller);
  await baglam.setOffline(true);
  await s.reload();
  await bak(s, 'ucak', '01-mahalle');
  await git(s, 'firin/1/kendin');
  await s.reload();
  await bak(s, 'ucak', '02-soru');
  assert.equal(await s.locator('.dinle').isVisible(), false, 'Türkçe ses yoksa Dinle düğmesi gizli');
  const yeni = await baglam.newPage();
  await yeni.goto(ADRES);
  assert.equal(await yeni.locator('.dukkan').count(), 6);
  await yeni.close();
  await baglam.setOffline(false);

  const surumler = () => s.evaluate(() => caches.keys());
  const eski = await surumler();
  await s.evaluate(() => { window.ayniSayfa = true; });
  await s.locator('[data-a=tus][data-n="4"]').click();
  swEki = 'yeni';
  await s.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
  await s.waitForFunction(async () => (await navigator.serviceWorker.getRegistration()).waiting);
  await s.waitForTimeout(500);
  assert.equal(await s.evaluate(() => window.ayniSayfa), true, 'soru sırasında sayfa yenilenmemeli');
  assert.equal(await s.locator('#cevap').innerText(), '4');
  await s.locator('header a').click();
  await s.locator('header a').click();
  await s.locator('header a').click();
  await s.waitForFunction(() => !window.ayniSayfa && document.querySelector('.dukkan'));
  const sonra = await surumler();
  assert.equal(sonra.length, 1);
  assert.notEqual(sonra[0], eski[0]);
  await baglam.close();
}

// En çok 8 sayfa aynı anda açık durur.
const yalniz = process.argv[3];
const isler = Object.entries({
  firin: [klavye, ucakModu, ...BOYLAR.flatMap((b) => [() => akis(b), () => cizimler(b), ...[5, 6, 7, 8].map((n) => () => dukkanSeviyesi(b, 'firin', n))])],
  saat: BOYLAR.flatMap((b) => [() => saatGenel(b), ...[1, 2, 3, 4, 5, 6].map((n) => () => saatSeviyesi(b, n))]),
  ...Object.fromEntries(['manav', 'bakkal', 'pastane'].map((y) => [y, BOYLAR.flatMap((b) => [1, 2, 3, 4, 5].map((n) => () => dukkanSeviyesi(b, y, n)))])),
  meydan: BOYLAR.map((b) => () => meydanAkisi(b)),
  gece: BOYLAR.map((b) => () => geceMahallesi(b)),
  buyukler: BOYLAR.flatMap((b) => [() => buyukEkranlar(b), () => geceBuyukler(b), () => kagitlar(b)]),
}).map(([ad, x]) => [ad, ad === 'pastane' ? [...x, ...BOYLAR.map((b) => () => pastaneKilidi(b))] : x]).filter(([ad]) => !yalniz || ad === yalniz).flatMap(([, x]) => x);
await Promise.all(Array.from({ length: 8 }, async () => { while (isler.length) await isler.shift()(); }));
await tarayici.close();
sunucu.close();
if (hatalar.length) {
  console.error([...new Set(hatalar)].join('\n'));
  process.exit(1);
}
console.log(`Hepsi tamam. Görüntüler: ${CIKTI}`);
