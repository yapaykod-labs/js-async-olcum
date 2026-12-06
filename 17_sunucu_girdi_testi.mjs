// Deney sunucusunun bozuk girdi ve iptal davranışını sınar (yalnızca 127.0.0.1).
import net from 'node:net';
import { sunucuBaslat } from './sunucu.mjs';

const srv = await sunucuBaslat({ kapasite: 2 });
const port = new URL(srv.adres).port;

// 1) Ham, ayrıştırılamayan istek yolu
const ham = await new Promise((coz) => {
  const s = net.connect(port, '127.0.0.1', () => s.write('GET // HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n'));
  let veri = ''; s.on('data', (d) => (veri += d)); s.on('end', () => coz(veri.split('\r\n')[0]));
});
console.log('GET //          ->', ham);

for (const ms of ['abc', '-5', '1000000000', '2.5']) {
  const y = await fetch(`${srv.adres}/is?ms=${ms}`);
  console.log(`ms=${ms.padEnd(10)} ->`, y.status, await y.text());
}

// 2) İptal edilen istekler yuvayı boşaltıyor mu? Kapasite 2, iki uzun isteği iptal et.
await Promise.allSettled([1, 2].map(() => fetch(`${srv.adres}/is?ms=5000`, { signal: AbortSignal.timeout(100) })));
await new Promise((r) => setTimeout(r, 50));
const y = await fetch(`${srv.adres}/is?ms=10`);
console.log('iptal sonrası yeni istek ->', y.status);
await y.text();
await srv.kapat();
