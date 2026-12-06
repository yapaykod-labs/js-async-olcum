// Node 24'ün yerleşik alternatifi: Readable.from(...).map(fn, { concurrency })
import { Readable } from 'node:stream';
import { sunucuBaslat } from './sunucu.mjs';

const srv = await sunucuBaslat({ kapasite: 10 });
const sureler = Array.from({ length: 40 }, (_, i) => 40 + ((i * 37) % 161));

const bas = performance.now();
const sonuclar = await Readable.from(sureler)
  .map(async (ms) => {
    const y = await fetch(`${srv.adres}/is?ms=${ms}`);
    if (!y.ok) {
      await y.body?.cancel(); // okunmayan gövde bağlantıyı meşgul etmesin
      throw new Error(`HTTP ${y.status}`);
    }
    return y.json();
  }, { concurrency: 10 })
  .toArray();

console.log(`${sonuclar.length} sonuç, ${Math.round(performance.now() - bas)} ms, sunucuda en yüksek eşzamanlı: ${srv.sayac.enYuksek}, 429: ${srv.sayac.reddedilen}`);
console.log('sıra korunuyor mu:', sonuclar.every((s, i) => s.sure === sureler[i]));
await srv.kapat();
