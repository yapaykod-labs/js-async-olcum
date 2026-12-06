// Son çare: yakalanmamış redleri kaydet, süreci kontrollü kapat.
process.on('unhandledRejection', (neden) => {
  console.error('yakalanmamış red:', neden instanceof Error ? neden.message : neden);
  process.exitCode = 1; // süreç kendiliğinden biterse çıkış kodu 1 olsun
});

async function stokDus(urunId) {
  throw new Error(`stok bulunamadı: ${urunId}`);
}

stokDus(42);
setTimeout(() => console.log('100 ms sonra: süreç hâlâ ayakta'), 100);
