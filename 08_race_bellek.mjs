// Uzun yaşayan bir süreçte (sunucu gibi): 50 000 hızlı işlem, her birine 30 sn zaman aşımı.
// Kullanım: node --expose-gc 08_race_bellek.mjs <temizlemeden|temiz> <sonuc_boyutu_bayt>
// sonuc_boyutu_bayt = 0 ise iş sadece bir sayı döndürür.
import { randomBytes } from 'node:crypto';

function asimTemizlemeden(is, ms) {
  const asim = new Promise((_, r) => setTimeout(() => r(new Error('zaman aşımı')), ms));
  return Promise.race([is, asim]);
}
async function asimTemizleyerek(is, ms) {
  let z;
  const asim = new Promise((_, r) => { z = setTimeout(() => r(new Error('zaman aşımı')), ms); });
  try { return await Promise.race([is, asim]); } finally { clearTimeout(z); }
}

const mod = process.argv[2];
const boyut = Number(process.argv[3]);
if (!['temiz', 'temizlemeden'].includes(mod) || ![0, 1024].includes(boyut)) {
  console.error('kullanım: node --expose-gc 08_race_bellek.mjs <temiz|temizlemeden> <0|1024>');
  process.exit(2);
}
const yontem = mod === 'temiz' ? asimTemizleyerek : asimTemizlemeden;
// Her işin sonucu ayrı ve gerçekten `boyut` karakterlik bir metin (rastgele hex).
const sonucUret = (i) => (boyut > 0 ? randomBytes(boyut / 2).toString('hex') : i);

global.gc?.();
const once = process.memoryUsage().heapUsed;
for (let i = 0; i < 50_000; i++) {
  await yontem(Promise.resolve(sonucUret(i)), 30_000);
}
global.gc?.();
const sonra = process.memoryUsage().heapUsed;
const bekleyen = process.getActiveResourcesInfo().filter((r) => r === 'Timeout').length;
console.log(`${mod}, sonuç ${boyut} bayt: heap farkı ${((sonra - once) / 1024 / 1024).toFixed(1)} MiB, bekleyen zamanlayıcı: ${bekleyen}`);
process.exit(0);
