// Gece teması: aynı mahalle, pencereler ışıklı.
const ZEMIN = { gunduz: '#ffd02e', gece: '#17143a' };

/** otomatik: akşam 7'den sabah 6'ya kadar gece. */
export const geceMi = (gorunum, saat) => gorunum === 'gece' || (gorunum === 'otomatik' && (saat >= 19 || saat < 6));

export function temaUygula(gorunum) {
  const gece = geceMi(gorunum, new Date().getHours());
  document.documentElement.toggleAttribute('data-gece', gece);
  document.querySelector('meta[name=theme-color]').content = ZEMIN[gece ? 'gece' : 'gunduz'];
}
