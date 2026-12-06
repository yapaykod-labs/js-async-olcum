// 02_sira dosyasını .mjs ve .cjs olarak 10'ar kez çalıştırır;
// son iki satırın (setImmediate / setTimeout 0) sırasını sayar.
import { execFileSync } from 'node:child_process';

for (const dosya of ['02_sira.mjs', '02_sira.cjs']) {
  const sayim = {};
  for (let i = 0; i < 10; i++) {
    const satirlar = execFileSync(process.execPath, [dosya], { encoding: 'utf8' }).trim().split('\n');
    const once = satirlar.at(-2).trim();
    sayim[once] = (sayim[once] ?? 0) + 1;
  }
  console.log(dosya, 'önce gelen:', JSON.stringify(sayim));
}
