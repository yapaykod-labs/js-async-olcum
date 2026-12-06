import { sunucuBaslat } from './sunucu.mjs';

const srv = await sunucuBaslat({ kapasite: 10 });

async function raporIndir(ms, signal) {
  const yanit = await fetch(`${srv.adres}/is?ms=${ms}`, { signal });
  if (!yanit.ok) {
    await yanit.body?.cancel(); // okunmayan gövde bağlantıyı meşgul etmesin
    throw new Error(`HTTP ${yanit.status}`);
  }
  return yanit.json();
}

// 1) Süre sınırı: AbortSignal.timeout
try {
  await raporIndir(2000, AbortSignal.timeout(300));
} catch (hata) {
  console.log('timeout   ->', hata.name, '|', hata.message);
}

// 2) Kullanıcı vazgeçti: AbortController
const kontrol = new AbortController();
setTimeout(() => kontrol.abort(), 100);
try {
  await raporIndir(2000, kontrol.signal);
} catch (hata) {
  console.log('abort()   ->', hata.name, '|', hata.message);
}

// 3) İkisi birden: hangisi önce olursa
const kullanici = new AbortController();
const birlesik = AbortSignal.any([kullanici.signal, AbortSignal.timeout(250)]);
const bas = performance.now();
try {
  await raporIndir(2000, birlesik);
} catch (hata) {
  console.log(`any()     -> ${hata.name} (${Math.round(performance.now() - bas)} ms)`);
}

// 4) Kendi nedeninle iptal
const neden = new AbortController();
neden.abort(new Error('sayfa kapatıldı'));
try {
  await raporIndir(100, neden.signal);
} catch (hata) {
  console.log('reason    ->', hata.name, '|', hata.message);
}

await srv.kapat();
