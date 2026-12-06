// En fazla `limit` iş aynı anda çalışır. Sonuçlar giriş sırasıyla döner.
// Bir iş hata verirse yeni iş başlatılmaz; o an çalışanlar kendiliğinden biter.
export async function sinirliCalistir(isler, limit, gorev) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError(`limit pozitif bir tam sayı olmalı, gelen: ${limit}`);
  }
  const sonuclar = new Array(isler.length);
  let siradaki = 0;
  let hataVar = false;

  async function isci() {
    while (!hataVar && siradaki < isler.length) {
      const i = siradaki++;           // tek iş parçacığı: burada yarış yok
      try {
        sonuclar[i] = await gorev(isler[i], i);
      } catch (hata) {
        hataVar = true;
        throw hata;
      }
    }
  }

  const isciSayisi = Math.min(limit, isler.length);
  await Promise.all(Array.from({ length: isciSayisi }, isci));
  return sonuclar;
}
