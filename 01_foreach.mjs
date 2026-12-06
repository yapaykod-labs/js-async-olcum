const bekle = (ms) => new Promise((coz) => setTimeout(coz, ms));

async function siparisKaydet(no) {
  await bekle(50);
  console.log(`kaydedildi: ${no}`);
}

async function hepsiniKaydet(siparisler) {
  siparisler.forEach(async (no) => {
    await siparisKaydet(no);
  });
  console.log('bitti, rapor gönderiliyor');
}

await hepsiniKaydet([101, 102, 103]);
