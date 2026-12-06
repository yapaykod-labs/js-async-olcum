// Aynı senaryo, zamanlayıcıyı temizleyen sürüm.
const basla = performance.now();
process.on('exit', () => {
  console.log(`süreç kapandı: ${Math.round(performance.now() - basla)} ms`);
});

const bekle = (ms, deger) => new Promise((coz) => setTimeout(() => coz(deger), ms));

async function zamanAsimiyla(is, ms) {
  // setTimeout 2 147 483 647 ms üstünü, NaN'ı ve negatifi sessizce 1 ms yapar: baştan reddet.
  if (!Number.isInteger(ms) || ms < 1 || ms > 2_147_483_647) {
    throw new RangeError(`geçersiz zaman aşımı: ${ms}`);
  }
  let zamanlayici;
  const asim = new Promise((_, reddet) => {
    zamanlayici = setTimeout(() => reddet(new Error(`${ms} ms zaman aşımı`)), ms);
  });
  try {
    return await Promise.race([is, asim]);
  } finally {
    clearTimeout(zamanlayici);
  }
}

const sonuc = await zamanAsimiyla(bekle(20, 'rapor hazır'), 3000);
console.log(`${Math.round(performance.now() - basla)} ms: ${sonuc}`);
