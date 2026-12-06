// Aynı dosyayı .mjs ve .cjs uzantısıyla çalıştırıp sırayı karşılaştır.
console.log('senkron: başladı');

setTimeout(() => console.log('setTimeout 0'), 0);
setImmediate(() => console.log('setImmediate'));

Promise.resolve().then(() => console.log('then'));
queueMicrotask(() => console.log('queueMicrotask'));
process.nextTick(() => console.log('process.nextTick'));

(async () => {
  console.log('async fonksiyonun await öncesi kısmı');
  await null;
  console.log('await sonrası');
})();

console.log('senkron: bitti');
