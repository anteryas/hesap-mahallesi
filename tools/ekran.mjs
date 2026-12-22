// Gerçek tarayıcıda denetim (Playwright gerekir): node tools/ekran.mjs [resim klasörü]
// 360 px telefon, tablet ve 1920 px tahtada bütün ekranlar; ölçüler, uçak modu ve güncelleme.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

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

async function sayfaAc(secenek) {
  const baglam = await tarayici.newContext({ deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'tr-TR', ...secenek });
  const s = await baglam.newPage();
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
    for (const e of document.querySelectorAll('button,a')) {
      const r = e.getBoundingClientRect();
      if (r.width && (r.width < 48 || r.height < 48)) c.push(`küçük dokunma alanı ${Math.round(r.width)}x${Math.round(r.height)} ${e.textContent.trim()}`);
    }
    for (const e of document.querySelectorAll('#uygulama *')) {
      const metin = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
      if (!metin || e.closest('.gizli-yazi,svg') || !e.getClientRects().length) continue;
      if (parseFloat(getComputedStyle(e).fontSize) < 18) c.push(`küçük yazı: ${e.textContent.trim()}`);
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') c.push(`taşan yazı: ${e.textContent.trim()}`);
    }
    for (const i of document.images) if (i.complete && !i.naturalWidth) c.push(`yüklenmeyen resim ${i.src}`);
    return c;
  });
  hatalar.push(...sorun.map((x) => `${etiket}/${ad}: ${x}`));
}

// Bölümler birbirinden bağımsızdır, aynı anda çalışır.
const BOYLAR = [
  ['telefon', { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true }],
  ['tablet', { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }],
  ['tahta', { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }],
];

// Baştan sona bir çocuk gibi oynar
async function akis([etiket, secenek]) {
  const { baglam, s } = await sayfaAc(secenek);
  await git(s, '');
  await bak(s, etiket, '01-mahalle');
  await s.locator('.dukkan').first().click();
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
  assert.match(await s.locator('.puan').innerText(), /^8 \/ 10/);
  await s.locator('a.ana').click();
  assert.match(s.url(), /firin\/2$/, '2. seviye açılmalı');
  await git(s, 'firin/tablo');
  await s.locator('.satir').first().click();
  await bak(s, etiket, '12-tablo');
  await s.goBack();
  await git(s, 'firin/4/kendin');
  assert.equal(await s.locator('.kilitli').count(), 2, 'kilitli seviyeye adresle girilmez');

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
  const { baglam, s } = await sayfaAc({ viewport: { width: 360, height: 640 } });
  await git(s, '');
  await s.evaluate(() => navigator.serviceWorker.ready);
  await s.waitForFunction(() => navigator.serviceWorker.controller);
  await baglam.setOffline(true);
  await s.reload();
  await bak(s, 'ucak', '01-mahalle');
  await git(s, 'firin/1/kendin');
  await s.reload();
  await bak(s, 'ucak', '02-soru');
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

await Promise.all([...BOYLAR.map(akis), ...BOYLAR.map(cizimler), klavye(), ucakModu()]);
await tarayici.close();
sunucu.close();
if (hatalar.length) {
  console.error([...new Set(hatalar)].join('\n'));
  process.exit(1);
}
console.log(`Hepsi tamam. Görüntüler: ${CIKTI}`);
