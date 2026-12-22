// Sesler: doğru cevapta kısa bir tını, soruyu cihazın Türkçe sesiyle okuma. Ses dosyası yoktur.

const SOZ = { '×': ' çarpı ', '÷': ' bölü ', '−': ' eksi ', '+': ' artı ', '=': ' eşittir ' };
/** Yazıyı okunacak hale getirir: "3 × 4 = 12" → "3 çarpı 4 eşittir 12", "3.45" → "3 45". */
export const okunacak = (metin) =>
  metin.replace(/\u00a0/g, ' ').replace(/(\d)\.(\d)/g, '$1 $2').replace(/ ?[×÷−+=] ?/g, (x) => SOZ[x.trim()]).trim();

/**
 * Yalnızca cihazın kendi Türkçe sesi. Sunucudan gelen sesler (localService: false)
 * internet ister ve metni dışarı gönderir, bu yüzden kullanılmaz.
 */
export const turkceSes = (sesler) => sesler.find((s) => /^tr\b/i.test(s.lang.replace('_', '-')) && s.localService);

export function sesAc(acikMi) {
  const okuyucu = globalThis.speechSynthesis;
  let calar = null;
  const bul = () => {
    try { return turkceSes(okuyucu?.getVoices() ?? []); } catch { return undefined; }
  };
  /** Dinle düğmesi görünsün mü? CSS bu işarete bakar. */
  const tazele = () => { document.documentElement.toggleAttribute('data-okur', acikMi() && !!bul()); };
  // Ses listesi tarayıcıda sonradan gelebilir.
  okuyucu?.addEventListener?.('voiceschanged', tazele);
  tazele();

  const nota = (frekans, bas, sure) => {
    const o = calar.createOscillator(), g = calar.createGain();
    const t = calar.currentTime + bas;
    o.type = 'sine';
    o.frequency.value = frekans;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g).connect(calar.destination);
    o.start(t);
    o.stop(t + sure);
  };

  return {
    tazele,
    dogru() {
      if (!acikMi()) return;
      try {
        calar ??= new AudioContext();
        if (calar.state === 'suspended') calar.resume();
        nota(659, 0, 0.18);
        nota(880, 0.1, 0.32);
      } catch { /* ses çalınamıyorsa sessiz devam */ }
    },
    oku(metin) {
      const ses = bul();
      if (!ses || !acikMi()) return;
      okuyucu.cancel();
      const soz = new SpeechSynthesisUtterance(okunacak(metin));
      soz.voice = ses;
      soz.lang = 'tr-TR';
      soz.rate = 0.9;
      okuyucu.speak(soz);
    },
    sus() { okuyucu?.cancel(); },
  };
}
