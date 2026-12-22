import { acikSeviye } from './motor/ilerleme.js';
import { depoAc } from './depo.js';
import { duyur } from './ekran/ortak.js';
import { mahalle } from './ekran/mahalle.js';
import { YERLER } from './ekran/yerler.js';
import { dukkan, seviye } from './ekran/dukkan.js';
import { gor } from './ekran/gor.js';
import { birlikte } from './ekran/birlikte.js';
import { kendin } from './ekran/kendin.js';
import * as buyuk from './ekran/buyukler.js';
import { kagit } from './ekran/kagit.js';
import { sor } from './ekran/sor.js';
import { tahta } from './ekran/tahta.js';
import { meydan, meydanTur } from './ekran/meydan.js';
import { temaUygula } from './ekran/tema.js';
import { sesAc } from './ses.js';

const kok = document.getElementById('uygulama');
kok.tabIndex = -1;

let yerelDepo = null;
try { yerelDepo = localStorage; } catch { /* depo yasak: kayıtsız çalışır */ }

let kurulumOlayi = null;
const depo = depoAc(yerelDepo);
const baglam = {
  depo,
  ses: sesAc(() => depo.kayit.ayar.ses),
  rng: Math.random,
  kurulum: {
    hazir: () => kurulumOlayi !== null,
    sor: () => {
      kurulumOlayi?.prompt();
      kurulumOlayi = null;
      kurDugmesi();
    },
  },
};
const kurDugmesi = () => {
  const d = document.querySelector('.kur');
  if (d) d.hidden = !kurulumOlayi;
};
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kurulumOlayi = e; kurDugmesi(); });
addEventListener('appinstalled', () => { kurulumOlayi = null; kurDugmesi(); });

// Yollar: #/  #/firin  #/firin/tablo  #/saat/2  #/saat/2/gor|birlikte|kendin  #/meydan  #/meydan/tur
//         #/cocuk  #/buyukler  #/buyukler/durum|sor|tahta|kagit|...
let ekran = {};
const mahallede = () => !location.hash.replace(/^#\/?/, '');
const BUYUK = { durum: buyuk.durum, seviyeler: buyuk.seviyeler, cocuklar: buyuk.cocuklar, yedek: buyuk.yedek, sifirla: buyuk.sifirla, sor, tahta, kagit };
const ADIM = { gor, birlikte, kendin };

function ac() {
  ekran.kapat?.();
  duyur('');
  temaUygula(baglam.depo.kayit.ayar.gorunum);
  const [yol, no, adim] = location.hash.replace(/^#\/?/, '').split('/');
  const yer = YERLER.find((x) => x.yol === yol);
  const s = yer?.konu.seviyeler.find((x) => String(x.no) === no);
  if (yol === 'meydan') ekran = (no === 'tur' ? meydanTur : meydan)(kok, baglam);
  else if (yol === 'buyukler') ekran = (BUYUK[no] ?? buyuk.menu)(kok, baglam);
  else if (yol === 'cocuk') ekran = buyuk.kimOynuyor(kok, baglam);
  else if (!yer) ekran = mahalle(kok, baglam);
  else if (yer.ek && no === yer.ek.yol) ekran = yer.ek.ac(kok, baglam);
  else if (s && s.no <= acikSeviye(baglam.depo.kayit, yer.konu.id) && !yer.konu.engel?.(baglam.depo.kayit, s)) ekran = (ADIM[adim] ?? seviye)(kok, baglam, yer, s);
  else ekran = dukkan(kok, baglam, yer);
  scrollTo(0, 0);
}

addEventListener('hashchange', () => {
  if (mahallede() && yenilemeBekliyor) return location.reload();
  ac();
  kok.focus({ preventScroll: true });
  if (mahallede()) guncellemeBak();
});

kok.addEventListener('click', (e) => {
  const d = e.target.closest('[data-a]');
  if (!d) return;
  // Dokunulan tuşta odak kalırsa klavyedeki Enter aynı tuşa bir daha basar.
  if (e.detail > 0) d.blur();
  ekran.eylem?.[d.dataset.a]?.(d.dataset.n);
});

kok.addEventListener('change', (e) => ekran.degisti?.(e.target.dataset.d, e.target));

addEventListener('keydown', (e) => {
  if (!ekran.tus || e.ctrlKey || e.metaKey || e.altKey) return;
  const dugmede = document.activeElement?.closest('button,a,select,input');
  const t = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'sil' : e.key === 'Enter' && !dugmede && !e.repeat ? 'tamam' : null;
  if (!t) return;
  e.preventDefault();
  ekran.tus(t);
});

// Güncelleme: yeni sürüm yalnızca mahalle ekranındayken devreye girer, soru ortasında sayfa yenilenmez.
let yenilemeBekliyor = false;
let kayitliSw = null;
function guncellemeBak() {
  if (mahallede()) kayitliSw?.waiting?.postMessage('gec');
}
if ('serviceWorker' in navigator) {
  // İlk kurulumda da controllerchange gelir; o zaman yenilemeye gerek yok.
  let denetleniyor = navigator.serviceWorker.controller !== null;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!denetleniyor) { denetleniyor = true; return; }
    if (mahallede()) location.reload();
    else yenilemeBekliyor = true;
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((k) => {
    kayitliSw = k;
    guncellemeBak();
    k.addEventListener('updatefound', () => {
      const yeni = k.installing;
      yeni?.addEventListener('statechange', () => { if (yeni.state === 'installed' && navigator.serviceWorker.controller) guncellemeBak(); });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') k.update().catch(() => {});
    });
  }).catch(() => { /* service worker yoksa uygulama yine çalışır */ });
}

// Birden çok çocuk varsa önce kimin oynadığı sorulur.
if (mahallede() && depo.cocuklar.length > 1) history.replaceState(null, '', '#/cocuk');
ac();
