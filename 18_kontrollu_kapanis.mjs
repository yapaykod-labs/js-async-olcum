// Bir HTTP sunucusunda yakalanmamış red: kaydet, yeni bağlantı almayı bırak, kapan.
import http from 'node:http';

const sunucu = http.createServer((istek, yanit) => yanit.end('tamam'));
await new Promise((r) => sunucu.listen(0, '127.0.0.1', r));
console.log('sunucu ayakta');

let kapaniyor = false;
process.on('unhandledRejection', (neden) => {
  console.error('yakalanmamış red:', neden instanceof Error ? neden.message : neden);
  if (kapaniyor) return;
  kapaniyor = true;
  process.exitCode = 1;
  sunucu.close(() => console.log('açık istekler bitti, sunucu kapandı'));
  // Bitmeyen bağlantı varsa 10 sn sonra zorla çık; bu zamanlayıcı süreci tek başına açık tutmasın.
  setTimeout(() => process.exit(1), 10_000).unref();
});

async function stokDus(urunId) {
  throw new Error(`stok bulunamadı: ${urunId}`);
}
stokDus(42);
