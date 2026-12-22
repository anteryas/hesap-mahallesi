import { carpma } from './konular/carpma.js';
import { acikSeviye } from './motor/ilerleme.js';
import { depoAc } from './depo.js';
import { duyur } from './ekran/ortak.js';
import { mahalle } from './ekran/mahalle.js';
import { firin, seviye, tablo } from './ekran/firin.js';
import { gor } from './ekran/gor.js';
import { birlikte } from './ekran/birlikte.js';
import { kendin } from './ekran/kendin.js';

const kok = document.getElementById('uygulama');
kok.tabIndex = -1;

let yerelDepo = null;
try { yerelDepo = localStorage; } catch { /* depo yasak: kayıtsız çalışır */ }

let kurulumOlayi = null;
const baglam = {
  depo: depoAc(yerelDepo),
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

// Yollar: #/  #/firin  #/firin/tablo  #/firin/2  #/firin/2/gor|birlikte|kendin
let ekran = {};
const mahallede = () => !location.hash.replace(/^#\/?/, '');
const ADIM = { gor, birlikte, kendin };

function ac() {
  ekran.kapat?.();
  duyur('');
  const [yer, no, adim] = location.hash.replace(/^#\/?/, '').split('/');
  const s = carpma.seviyeler.find((x) => String(x.no) === no);
  if (yer !== 'firin') ekran = mahalle(kok, baglam);
  else if (no === 'tablo') ekran = tablo(kok, baglam);
  else if (s && s.no <= acikSeviye(baglam.depo.kayit, carpma.id)) ekran = (ADIM[adim] ?? seviye)(kok, baglam, s);
  else ekran = firin(kok, baglam);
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

addEventListener('keydown', (e) => {
  if (!ekran.tus || e.ctrlKey || e.metaKey || e.altKey) return;
  const dugmede = document.activeElement?.closest('button,a');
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

ac();
