// Uygulama simgelerini kedi.webp'den üretir (Playwright gerekir). Yalnızca görsel değişirse çalıştır.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const KOK = fileURLToPath(new URL('../', import.meta.url));
const kedi = readFileSync(`${KOK}assets/img/kedi.webp`).toString('base64');
const tarayici = await chromium.launch();
for (const [ad, boy, oran, kose] of [['ikon-192', 192, 0.86, 22], ['ikon-512', 512, 0.86, 22], ['maske-512', 512, 0.68, 0], ['apple-180', 180, 0.84, 0]]) {
  const s = await tarayici.newPage({ viewport: { width: boy, height: boy } });
  await s.setContent(`<body style="margin:0"><div style="width:${boy}px;height:${boy}px;background:#ffd02e;border-radius:${kose}%;display:grid;place-items:center"><img src="data:image/webp;base64,${kedi}" style="height:${oran * 100}%"></div>`);
  await s.locator('img').evaluate((i) => i.decode());
  await s.screenshot({ path: `${KOK}assets/ikon/${ad}.png`, omitBackground: true });
}
await tarayici.close();
