// Ağsız, sunucusuz: 40 zamanlayıcıyı sırayla bekle, istenen süreye göre gecikmeyi topla.
const sureler = Array.from({ length: 40 }, (_, i) => 40 + ((i * 37) % 161));
let sapma = 0;
for (const ms of sureler) {
  const bas = performance.now();
  await new Promise((coz) => setTimeout(coz, ms));
  sapma += performance.now() - bas - ms;
}
console.log(`${process.platform}, Node ${process.version}: 40 zamanlayıcıda toplam gecikme ${Math.round(sapma)} ms (zamanlayıcı başına ${(sapma / 40).toFixed(1)} ms)`);
