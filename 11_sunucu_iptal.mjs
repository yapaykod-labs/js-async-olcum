// İstemci iptal ettiğinde sunucu ne görür?
import http from 'node:http';

const sunucu = http.createServer((istek, yanit) => {
  const bas = performance.now();
  const zamanlayici = setTimeout(() => {
    console.log('sunucu: iş bitti, yanıt yazılıyor');
    yanit.end('tamam');
  }, 1000);

  yanit.on('close', () => {
    if (!yanit.writableFinished) {
      clearTimeout(zamanlayici); // istemci gitti: işi bırak
      console.log(`sunucu: istemci ${Math.round(performance.now() - bas)} ms sonra bağlantıyı kapattı, iş durduruldu`);
    }
  });
});

await new Promise((r) => sunucu.listen(0, '127.0.0.1', r));
const { port } = sunucu.address();

try {
  await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(200) });
} catch (hata) {
  console.log('istemci:', hata.name);
}

await new Promise((r) => setTimeout(r, 1200));
sunucu.close();
