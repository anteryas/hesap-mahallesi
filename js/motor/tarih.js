// Cihazın yerel takvim günü. toISOString kullanılmaz: UTC yüzünden gece yarısından
// sonra bir önceki günü verirdi.
export function yerelGun(t = new Date()) {
  const iki = (n) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
}

/** 'YYYY-AA-GG' gününe n gün ekler. Geçersiz günde '' döndürür. */
export function gunEkle(gun, n) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(gun);
  return m ? yerelGun(new Date(+m[1], +m[2] - 1, +m[3] + n, 12)) : '';
}
