import { setTimeout as uyu } from 'node:timers/promises';

const ac = new AbortController();
setTimeout(() => ac.abort(), 50);
try {
  await uyu(5000, null, { signal: ac.signal });
} catch (hata) {
  console.log(hata.name, hata.code);
}
