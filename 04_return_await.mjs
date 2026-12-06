const bekle = (ms) => new Promise((coz) => setTimeout(coz, ms));

async function kurGetir() {
  await bekle(10);
  throw new Error('kur servisi yanıt vermedi');
}

async function returnIle() {
  try {
    return kurGetir();          // Promise'i olduğu gibi geri veriyor
  } catch {
    return 'yedek kur: 1.00';   // buraya hiç gelinmez
  }
}

async function returnAwaitIle() {
  try {
    return await kurGetir();    // önce bekle, hata burada fırlasın
  } catch {
    return 'yedek kur: 1.00';
  }
}

console.log('return await ->', await returnAwaitIle());
try {
  console.log('return       ->', await returnIle());
} catch (hata) {
  console.log('return       -> catch atlandı, hata dışarı sızdı:', hata.message);
}
