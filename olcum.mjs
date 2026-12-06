// 40 isteği farklı stratejilerle aynı yerel sunucuya gönderir.
// Her strateji 5 kez çalışır; ortanca süre raporlanır.
import { sunucuBaslat } from './sunucu.mjs';
import { sinirliCalistir } from './havuz.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

// Sabit "iş süreleri" (ms): 40 istek, 40 ile 200 arasında, tekrar üretilebilir.
const sureler = Array.from({ length: 40 }, (_, i) => 40 + ((i * 37) % 161));

const srv = await sunucuBaslat({ kapasite: 10 });

async function istekAt(ms) {
  const yanit = await fetch(`${srv.adres}/is?ms=${ms}`);
  if (!yanit.ok) {
    await yanit.body?.cancel(); // okunmayan gövde bağlantıyı meşgul etmesin
    throw new Error(`HTTP ${yanit.status}`);
  }
  return yanit.json();
}

const stratejiler = {
  'sirali (for...of + await)': async () => {
    const out = [];
    for (const ms of sureler) out.push(await istekAt(ms));
    return out;
  },
  'Promise.all (hepsi birden)': () => Promise.all(sureler.map(istekAt)),
  'Promise.allSettled (hepsi birden)': async () => {
    const r = await Promise.allSettled(sureler.map(istekAt));
    const hata = r.filter((x) => x.status === 'rejected').length;
    if (hata) throw new Error(`${hata} istek reddedildi`);
    return r;
  },
  'parti parti (10lu Promise.all)': async () => {
    const out = [];
    for (let i = 0; i < sureler.length; i += 10) {
      out.push(...await Promise.all(sureler.slice(i, i + 10).map(istekAt)));
    }
    return out;
  },
  'havuz limit=2': () => sinirliCalistir(sureler, 2, istekAt),
  'havuz limit=5': () => sinirliCalistir(sureler, 5, istekAt),
  'havuz limit=10': () => sinirliCalistir(sureler, 10, istekAt),
  'havuz limit=20': () => sinirliCalistir(sureler, 20, istekAt),
};

const TEKRAR = 5;
const ham = [];
console.log(`Node ${process.version}, ${sureler.length} istek, toplam is suresi ${sureler.reduce((a, b) => a + b, 0)} ms, sunucu kapasitesi 10`);
console.log('strateji | ortanca ms | sunucuda en yuksek eszamanli | 200 | 429 | sonuc  (200/429: son turda, hata sonrasi arka planda bitenler dahil)');

for (const [ad, calistir] of Object.entries(stratejiler)) {
  const sureList = [];
  let son;
  for (let t = 0; t < TEKRAR; t++) {
    srv.sifirla();
    await new Promise((r) => setTimeout(r, 300)); // önceki turun istekleri bitsin
    srv.sifirla();
    const bas = performance.now();
    let durum = 'basarili';
    try { await calistir(); } catch (e) { durum = 'HATA: ' + e.message; }
    sureList.push(performance.now() - bas);
    await new Promise((r) => setTimeout(r, 1500)); // geride kalan istekler bitsin
    son = { ...srv.sayac, durum };
  }
  ham.push({ strateji: ad, sureler_ms: sureList.map((x) => Math.round(x)), ...son });
  sureList.sort((a, b) => a - b);
  const ortanca = Math.round(sureList[Math.floor(TEKRAR / 2)]);
  console.log(`${ad} | ${ortanca} | ${son.enYuksek} | ${son.basarili} | ${son.reddedilen} | ${son.durum}`);
}

await srv.kapat();

// Ham sonuçlar (her turun süresi) sonuclar/ klasörüne yazılır.
mkdirSync(new URL('./sonuclar/', import.meta.url), { recursive: true });
writeFileSync(new URL('./sonuclar/olcum_ham.json', import.meta.url), JSON.stringify({ node: process.version, isSureleri: sureler, sonuclar: ham }, null, 2));
const csv = ['strateji;tur1;tur2;tur3;tur4;tur5;en_yuksek_eszamanli;basarili_200;reddedilen_429;durum',
  ...ham.map((h) => [h.strateji, ...h.sureler_ms, h.enYuksek, h.basarili, h.reddedilen, h.durum].join(';'))];
writeFileSync(new URL('./sonuclar/olcum_ham.csv', import.meta.url), csv.join('\n') + '\n');
