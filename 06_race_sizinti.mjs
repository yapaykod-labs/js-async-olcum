// Promise.race ile zaman aşımı: iş 20 ms'de bitiyor, zaman aşımı 3 saniye.
// Süreç ne zaman kapanıyor?
const basla = performance.now();
process.on('exit', () => {
  console.log(`süreç kapandı: ${Math.round(performance.now() - basla)} ms`);
});

const bekle = (ms, deger) => new Promise((coz) => setTimeout(() => coz(deger), ms));

function zamanAsimi(ms) {
  return new Promise((_, reddet) => {
    setTimeout(() => reddet(new Error(`${ms} ms zaman aşımı`)), ms);
  });
}

const sonuc = await Promise.race([bekle(20, 'rapor hazır'), zamanAsimi(3000)]);
console.log(`${Math.round(performance.now() - basla)} ms: ${sonuc}`);
