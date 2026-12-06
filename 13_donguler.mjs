const bekle = (ms, d) => new Promise((c) => setTimeout(() => c(d), ms));
const fiyatGetir = (urun) => bekle(50, { urun, fiyat: urun.length * 10 });
const urunler = ['kalem', 'defter', 'silgi', 'cetvel'];

let bas = performance.now();
const sirali = [];
for (const u of urunler) sirali.push(await fiyatGetir(u));
console.log(`for...of + await  : ${Math.round(performance.now() - bas)} ms`);

bas = performance.now();
const paralel = await Promise.all(urunler.map(fiyatGetir));
console.log(`map + Promise.all : ${Math.round(performance.now() - bas)} ms`);

// reduce tuzağı: akümülatör bir Promise olur
bas = performance.now();
const toplamYanlis = await urunler.reduce(async (toplam, u) => {
  const { fiyat } = await fiyatGetir(u);
  return toplam + fiyat;          // toplam burada Promise!
}, 0);
console.log(`reduce (yanlış)   : ${toplamYanlis}`);

const toplamDogru = await urunler.reduce(async (oncekiP, u) => {
  const toplam = await oncekiP;
  const { fiyat } = await fiyatGetir(u);
  return toplam + fiyat;
}, Promise.resolve(0));
console.log(`reduce (doğru)    : ${toplamDogru} (${Math.round(performance.now() - bas)} ms toplamda)`);

// for await...of: sırayla gelen veriler için (async iterable)
async function* sayfalar() {
  for (let sayfa = 1; sayfa <= 3; sayfa++) {
    yield bekle(20, { sayfa, kayit: sayfa * 25 });
  }
}
for await (const s of sayfalar()) console.log('sayfa geldi:', s);
