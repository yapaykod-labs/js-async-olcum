// Üç kargo firmasından fiyat soruyoruz: biri hızlı, biri yavaş, biri hata veriyor.
const sorgu = (firma, ms, fiyat) =>
  new Promise((coz, reddet) =>
    setTimeout(() => (fiyat === null
      ? reddet(new Error(`${firma} yanıt vermedi`))
      : coz({ firma, fiyat })), ms));

const firmalar = () => [
  sorgu('Hızlı Kargo', 30, 89),
  sorgu('Ucuz Kargo', 120, 64),
  sorgu('Bozuk Kargo', 60, null),
];

async function dene(ad, fn, girdi = firmalar) {
  const bas = performance.now();
  try {
    const sonuc = await fn(girdi());
    const yaz = (x) => (x instanceof Error ? x.message : x);
    console.log(`${ad} (${Math.round(performance.now() - bas)} ms) ->`, JSON.stringify(sonuc, (k, v) => yaz(v)));
  } catch (hata) {
    const ek = hata instanceof AggregateError ? ` [${hata.errors.length} hata]` : '';
    console.log(`${ad} (${Math.round(performance.now() - bas)} ms) -> HATA: ${hata.constructor.name}: ${hata.message}${ek}`);
  }
}

await dene('all       ', (p) => Promise.all(p));
await dene('allSettled', (p) => Promise.allSettled(p));
await dene('race      ', (p) => Promise.race(p));
await dene('any       ', (p) => Promise.any(p));
await dene('any (hepsi bozuk)', (p) => Promise.any(p),
  () => [sorgu('A Kargo', 10, null), sorgu('B Kargo', 20, null)]);
await new Promise((r) => setTimeout(r, 200)); // arkada kalan zamanlayıcılar bitsin
