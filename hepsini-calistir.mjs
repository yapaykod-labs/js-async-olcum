// Bütün örnekleri sırayla çalıştırır, her birinin çıktısını sonuclar/<ad>.txt dosyasına yazar.
// Bazı örnekler bilerek hata koduyla biter (03_yakalanmamis gibi); çıkış kodu da dosyaya yazılır.
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const klasor = path.dirname(fileURLToPath(import.meta.url));
mkdirSync(path.join(klasor, 'sonuclar'), { recursive: true });

const isler = [
  ['01_foreach.mjs'], ['02_sira.mjs'], ['02_sira.cjs'], ['03_yakalanmamis.mjs'],
  ['04_return_await.mjs'], ['05_stack.mjs'], ['06_race_sizinti.mjs'], ['07_race_duzgun.mjs'],
  ['08_race_bellek.mjs', '--expose-gc', 'temizlemeden', '0'],
  ['08_race_bellek.mjs', '--expose-gc', 'temizlemeden', '1024'],
  ['08_race_bellek.mjs', '--expose-gc', 'temiz', '0'],
  ['08_race_bellek.mjs', '--expose-gc', 'temiz', '1024'],
  ['09_iptal.mjs'], ['10_timers.mjs'], ['11_sunucu_iptal.mjs'], ['12_birlestiriciler.mjs'],
  ['13_donguler.mjs'], ['14_stream_map.mjs'], ['15_son_care.mjs'], ['16_timeout_ref.mjs'],
  ['17_sunucu_girdi_testi.mjs'], ['18_kontrollu_kapanis.mjs'], ['19_filter_foreach_hata.mjs'],
  ['20_sira_tekrar.mjs'], ['21_zamanlayici_gecikme.mjs'],
  ['olcum.mjs'],
];

for (const [dosya, ...ek] of isler) {
  const bayraklar = ek.filter((x) => x.startsWith('--'));
  const argumanlar = ek.filter((x) => !x.startsWith('--'));
  const r = spawnSync(process.execPath, [...bayraklar, dosya, ...argumanlar], { cwd: klasor, encoding: 'utf8' });
  const ad = dosya.replace(/\.(mjs|cjs)$/, (m) => (m === '.cjs' ? '_cjs' : '')) + (argumanlar.length ? '_' + argumanlar.join('_') : '');
  const metin = `$ node ${[...bayraklar, dosya, ...argumanlar].join(' ')}\n${r.stdout}${r.stderr}\n[cikis kodu: ${r.status}]\n`;
  // Çıktıdaki yerel klasör yolunu "." ile kısalt (kişisel yol depoya girmesin).
  const duzYol = klasor.split(path.sep).join('/');
  const temiz = metin
    .replaceAll(encodeURI('file:///' + duzYol), 'file:///.')
    .replaceAll('file://' + encodeURI(duzYol), 'file://.')
    .replaceAll(duzYol, '.')
    .replaceAll(klasor, '.');
  writeFileSync(path.join(klasor, 'sonuclar', `${ad}.txt`), temiz);
  console.log(`${dosya} ${argumanlar.join(' ')} -> cikis kodu ${r.status}`);
}
