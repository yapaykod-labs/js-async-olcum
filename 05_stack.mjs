const bekle = (ms) => new Promise((coz) => setTimeout(coz, ms));

async function veritabaniSorgusu() {
  await bekle(5);
  throw new Error('bağlantı koptu');
}

async function kullaniciBulAwaitsiz() { return veritabaniSorgusu(); }
async function kullaniciBulAwaitli()  { return await veritabaniSorgusu(); }

for (const fn of [kullaniciBulAwaitsiz, kullaniciBulAwaitli]) {
  try { await fn(); }
  catch (h) {
    console.log(`--- ${fn.name}`);
    console.log(h.stack.split('\n').slice(0, 3).join('\n'));
  }
}
