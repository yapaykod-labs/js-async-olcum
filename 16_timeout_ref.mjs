// AbortSignal.timeout süreci açık tutar mı?
const basla = performance.now();
process.on('exit', () => console.log(`süreç kapandı: ${Math.round(performance.now() - basla)} ms`));
const sinyal = AbortSignal.timeout(3000);
sinyal.addEventListener('abort', () => console.log('iptal tetiklendi'));
await new Promise((c) => setTimeout(c, 20));
console.log('iş bitti');
