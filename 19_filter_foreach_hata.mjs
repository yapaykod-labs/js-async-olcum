const stoktaVarMi = async (urun) => urun !== 'silgi';
const urunler = ['kalem', 'defter', 'silgi'];

// filter async geri çağrının döndürdüğü Promise'e bakar: Promise her zaman "doğru" sayılır
console.log('filter(async):', urunler.filter(async (u) => await stoktaVarMi(u)));

// doğrusu: önce sonuçları bekle, sonra süz
const durumlar = await Promise.all(urunler.map(stoktaVarMi));
console.log('doğrusu      :', urunler.filter((_, i) => durumlar[i]));

// forEach içindeki async geri çağrı hata verirse dıştaki try/catch yakalayamaz
try {
  urunler.forEach(async (u) => {
    if (!(await stoktaVarMi(u))) throw new Error(`${u} stokta yok`);
  });
} catch {
  console.log('buraya hiç gelinmez');
}
