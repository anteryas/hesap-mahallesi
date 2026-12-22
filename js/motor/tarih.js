// Cihazın yerel takvim günü. toISOString kullanılmaz: UTC yüzünden gece yarısından
// sonra bir önceki günü verirdi.
export function yerelGun(t = new Date()) {
  const iki = (n) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
}
