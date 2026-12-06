// Deney sunucusu: yalnızca 127.0.0.1 üzerinde dinler.
// Her istek /is?ms=<süre> kadar "çalışır". Aynı anda KAPASITE'den fazla
// istek gelirse fazlası beklemeden 429 alır (eşzamanlılık sınırı uygulayan bir API gibi).
import http from 'node:http';

export function sunucuBaslat({ kapasite = 10, enUzunMs = 5000 } = {}) {
  let aktif = 0;
  const sayac = { enYuksek: 0, basarili: 0, reddedilen: 0 };

  const sunucu = http.createServer((istek, yanit) => {
    let sure;
    try {
      const adres = new URL(istek.url, 'http://127.0.0.1');
      sure = Number(adres.searchParams.get('ms') ?? 100);
    } catch {
      sure = NaN; // ayrıştırılamayan adres
    }
    if (!Number.isInteger(sure) || sure < 0 || sure > enUzunMs) {
      yanit.writeHead(400, { 'content-type': 'text/plain' });
      yanit.end('gecersiz ms');
      return;
    }

    if (aktif >= kapasite) {
      sayac.reddedilen++;
      yanit.writeHead(429, { 'content-type': 'text/plain' });
      yanit.end('cok fazla istek');
      return;
    }

    aktif++;
    sayac.enYuksek = Math.max(sayac.enYuksek, aktif);
    let bitti = false;
    const zamanlayici = setTimeout(() => {
      bitti = true;
      aktif--;
      sayac.basarili++;
      yanit.writeHead(200, { 'content-type': 'application/json' });
      yanit.end(JSON.stringify({ tamam: true, sure }));
    }, sure);

    // İstemci yanıtı beklemeden giderse yuvayı boşalt.
    yanit.on('close', () => {
      if (!bitti) {
        bitti = true;
        clearTimeout(zamanlayici);
        aktif--;
      }
    });
  });

  return new Promise((coz, reddet) => {
    sunucu.once('error', reddet); // ör. port açılamazsa çağıran yakalayabilsin
    sunucu.listen(0, '127.0.0.1', () => {
      sunucu.off('error', reddet);
      const { port } = sunucu.address();
      coz({
        adres: `http://127.0.0.1:${port}`,
        sayac,
        sifirla() {
          sayac.enYuksek = 0; sayac.basarili = 0; sayac.reddedilen = 0;
        },
        kapat: () => new Promise((k) => { sunucu.close(k); sunucu.closeAllConnections(); }),
      });
    });
  });
}
