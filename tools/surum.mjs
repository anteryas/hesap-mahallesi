// sw.js içindeki dosya listesini ve sürümü (dosya içeriklerinin özeti) günceller.
// Uygulama dosyası değişince: npm run surum
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('../', import.meta.url));

export function beklenenSw() {
  const dosyalar = ['index.html', 'manifest.webmanifest'];
  for (const klasor of ['css', 'js', 'assets'])
    for (const d of readdirSync(KOK + klasor, { recursive: true, withFileTypes: true }))
      if (d.isFile() && /\.(css|js|woff2|webp|png)$/.test(d.name))
        dosyalar.push(`${d.parentPath}/${d.name}`.slice(KOK.length));
  dosyalar.sort();
  const sw = readFileSync(`${KOK}sw.js`, 'utf8');
  const ozet = createHash('sha256').update(sw.replace(/^const (SURUM|DOSYALAR) = .*$/gm, ''));
  for (const d of dosyalar) ozet.update(d).update(readFileSync(KOK + d));
  const adresler = dosyalar.map((d) => (d === 'index.html' ? './' : d));
  return sw
    .replace(/^const SURUM = .*$/m, `const SURUM = '${ozet.digest('hex').slice(0, 12)}';`)
    .replace(/^const DOSYALAR = .*$/m, `const DOSYALAR = ${JSON.stringify(adresler)};`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(`${KOK}sw.js`, beklenenSw());
  console.log('sw.js güncellendi');
}
