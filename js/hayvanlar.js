// Çocuklar isimle değil hayvan simgesiyle ayrılır.
export const EN_COK_COCUK = 4;
export const HAYVANLAR = [
  { id: 'tavsan', ad: 'Tavşan', im: '🐰' },
  { id: 'ayi', ad: 'Ayı', im: '🐻' },
  { id: 'kaplumbaga', ad: 'Kaplumbağa', im: '🐢' },
  { id: 'kurbaga', ad: 'Kurbağa', im: '🐸' },
  { id: 'ari', ad: 'Arı', im: '🐝' },
  { id: 'balik', ad: 'Balık', im: '🐟' },
  { id: 'civciv', ad: 'Civciv', im: '🐥' },
  { id: 'panda', ad: 'Panda', im: '🐼' },
];
export const hayvan = (id) => HAYVANLAR.find((h) => h.id === id);
export const hayvanYazisi = (id) => `<span aria-hidden="true">${hayvan(id).im}</span> ${hayvan(id).ad}`;
