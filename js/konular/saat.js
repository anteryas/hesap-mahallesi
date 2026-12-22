// Saat okunuşları. Ekler elle yazılmış tablodan gelir, kodla türetilmez.
// Saat kulesi ekranı 2. aşamada yapılacak; okunuşlar şimdiden burada ve testlidir.

const AD = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
const GECIYOR = ['', 'biri', 'ikiyi', 'üçü', 'dördü', 'beşi', 'altıyı', 'yediyi', 'sekizi', 'dokuzu', 'onu', 'on biri', 'on ikiyi'];
const VAR = ['', 'bire', 'ikiye', 'üçe', 'dörde', 'beşe', 'altıya', 'yediye', 'sekize', 'dokuza', 'ona', 'on bire', 'on ikiye'];
const DAKIKA = { 5: 'beş', 10: 'on', 15: 'çeyrek', 20: 'yirmi', 25: 'yirmi beş' };

/** Doğru kabul edilen okunuşlar, ilki tercih edilen. saat 1-12, dakika 0-55 ve 5'in katı. */
export function okunuslar(saat, dakika) {
  if (!AD[saat] || !(dakika === 0 || dakika === 30 || DAKIKA[dakika] || DAKIKA[60 - dakika]))
    throw new RangeError(`Geçersiz saat: ${saat}.${dakika}`);
  if (dakika === 0) return [AD[saat]];
  if (dakika === 30) return saat === 12 ? ['yarım', 'on iki buçuk'] : [`${AD[saat]} buçuk`];
  if (dakika < 30) return [`${GECIYOR[saat]} ${DAKIKA[dakika]} geçiyor`];
  return [`${VAR[(saat % 12) + 1]} ${DAKIKA[60 - dakika]} var`];
}
