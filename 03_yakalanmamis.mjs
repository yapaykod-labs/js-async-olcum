async function stokDus(urunId) {
  throw new Error(`stok bulunamadı: ${urunId}`);
}

stokDus(42);              // await yok, catch yok
console.log('bu satır çalışır mı?');
setTimeout(() => console.log('100 ms sonra: süreç hâlâ ayakta mı?'), 100);
