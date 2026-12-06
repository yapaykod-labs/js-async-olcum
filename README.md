# JavaScript async/await ve eşzamanlılık ölçümü (Node 24)

Aynı 40 isteği, aynı anda en fazla 10 isteği kabul eden yerel bir deney sunucusuna sekiz farklı yolla gönderdik: sırayla, `Promise.all` ile, `Promise.allSettled` ile, 10'lu partiler hâlinde ve limiti 2/5/10/20 olan bir işçi havuzuyla. Her yöntem için toplam süreye, sunucunun gördüğü en yüksek eşzamanlı istek sayısına ve 429 yanıtlarına baktık. Yanında async/await'in sık görülen tuzaklarını (forEach, olay döngüsü sırası, yakalanmamış red, `return` / `return await`, `Promise.race` ile zaman aşımının bellek bedeli, AbortSignal ile iptal) çalıştırılabilir küçük betikler olarak topladık. Ölçümlerin anlatımı ve yorumları YapayKod'daki makalede:
Makale: https://yapaykod.com/t/79

Bu depo, makaledeki her sayıyı ve her çıktıyı kendi bilgisayarında yeniden üretebilmen için var.

## Sonuçlar

Windows 11, Node 24.13.0, 5 tekrarın ortancası (`sonuclar/olcum.txt`):

| Strateji | Süre | Sunucuda en yüksek eşzamanlı | 200 | 429 | Sonuç |
|---|---|---|---|---|---|
| Sıralı (`for...of` + `await`) | 5208 ms | 1 | 40 | 0 | başarılı |
| `Promise.all` | 7 ms | 10 | 10 | 30 | HTTP 429 ile düştü |
| `Promise.allSettled` | 203 ms | 10 | 10 | 30 | 30 istek başarısız |
| Parti parti (10'lu `Promise.all`) | 809 ms | 10 | 40 | 0 | başarılı |
| Havuz, limit 2 | 2632 ms | 2 | 40 | 0 | başarılı |
| Havuz, limit 5 | 1137 ms | 5 | 40 | 0 | başarılı |
| Havuz, limit 10 | 637 ms | 10 | 40 | 0 | başarılı |
| Havuz, limit 20 | 2 ms | 10 | 10 | 10 | HTTP 429 ile düştü |

- Süre, işlemin bittiği ya da düştüğü ana kadardır: `Promise.all` ve limit 20 için ilk 429'a kadar, `allSettled` için 40 isteğin hepsi sonuçlanana kadar. 200 ve 429 sütunları son turdan alınır ve istemci vazgeçtikten sonra arka planda biten istekleri de içerir.
- Bu giriş sırasıyla ek maliyetsiz ideal bitiş süreleri: parti 779 ms, havuz limit 10 591 ms, limit 5 1076 ms, limit 2 2486 ms. İşler uzundan kısaya sıralansa havuz için 492 / 979 / 2433 ms olurdu.
- Aynı betik aynı makinede WSL2 Ubuntu içinde (Node 24.22.1) çalıştırıldığında sıralı 4915 ms, havuz limit 10 596 ms, parti 783 ms sürdü; 200/429 sayıları birebir aynıydı (`sonuclar/olcum_linux_wsl.txt`). Ağsız 40 zamanlayıcı Windows'ta istenen sürenin üstüne toplam 283 ms, Linux'ta 10 ms ekledi (`21_zamanlayici_gecikme.mjs`); Windows'taki fazlalığın büyük kısmı büyük olasılıkla buradan geliyor (Node sürümleri de farklı).
- `Readable.from(...).map(fn, { concurrency: 10 })`: 638 ms, 429 yok, sıra korunuyor (`sonuclar/14_stream_map.txt`).

`Promise.race` ile zaman aşımı, 50 000 işlem, 30 sn zaman aşımı, `--expose-gc` (`sonuclar/08_race_bellek_*.txt`):

| Sürüm | Sonuç boyutu | Heap farkı | Bekleyen zamanlayıcı |
|---|---|---|---|
| zamanlayıcı temizlenmiyor | 0 (sayı) | 36,7 MiB | 50000 |
| zamanlayıcı temizlenmiyor | 1024 bayt | 86,3 MiB | 50000 |
| `finally` içinde `clearTimeout` | 0 (sayı) | 0,1 MiB | 0 |
| `finally` içinde `clearTimeout` | 1024 bayt | 0,1 MiB | 0 |

Her turun ham süreleri: `sonuclar/olcum_ham.csv` ve `sonuclar/olcum_ham.json`.

## Veri ve deney sunucusu (önemli)

- Gerçek bir servise istek gönderilmez. `sunucu.mjs` yalnızca `127.0.0.1` üzerinde, rastgele boş bir portta dinler. Her istek `?ms=` parametresi kadar bekleyip yanıt verir; aynı anda 10'dan fazla istek işlenirken gelen istek 429 alır.
- 40 işin süreleri kurgusaldır ve sabit bir formülle üretilir: `40 + ((i * 37) % 161)` ms (40–200 ms, toplam 4861 ms). Gerçek bir API'nin gecikme dağılımı değildir.
- Sunucu eşzamanlılık sınırı uygular. Gerçek API'lerin çoğu sınırı zaman penceresiyle (saniyede/dakikada N istek) koyar; sonuçlar o modele doğrudan taşınmaz.
- Sunucu bozuk girdiye 400 verir (`ms` 0–5000 arası tam sayı olmalı), istemci bağlantıyı keserse yuvayı boşaltır (`sonuclar/17_sunucu_girdi_testi.txt`). Yine de bir deney sunucusudur, üretim için örnek değildir.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `sunucu.mjs` | Deney sunucusu (yalnızca 127.0.0.1) |
| `havuz.mjs` | `sinirliCalistir(isler, limit, gorev)`: sınırlı eşzamanlı işçi havuzu, sonuçlar giriş sırasıyla, ilk hatada yeni iş başlatmaz |
| `olcum.mjs` | Ana ölçüm: 8 strateji × 5 tur; `sonuclar/olcum_ham.*` dosyalarını yazar |
| `01_foreach.mjs` | `forEach` içinde `await` tuzağı |
| `02_sira.mjs`, `02_sira.cjs`, `20_sira_tekrar.mjs` | nextTick / microtask / setImmediate / setTimeout sırası, ESM ve CommonJS farkı, 10 tekrarda sıra sayımı |
| `03_yakalanmamis.mjs`, `15_son_care.mjs`, `18_kontrollu_kapanis.mjs` | Yakalanmamış red (çıkış kodu 1), `unhandledRejection` dinleyicisi, sunucuda kontrollü kapanış |
| `04_return_await.mjs`, `05_stack.mjs` | `return` ile `return await` farkı: try/catch ve stack trace |
| `06_race_sizinti.mjs`, `07_race_duzgun.mjs`, `08_race_bellek.mjs` | `Promise.race` ile zaman aşımı: süreç kapanma süresi ve bellek |
| `09_iptal.mjs`, `10_timers.mjs`, `11_sunucu_iptal.mjs`, `16_timeout_ref.mjs` | AbortController, `AbortSignal.timeout` / `any`, `timers/promises`, sunucu tarafında iptali fark etme |
| `12_birlestiriciler.mjs` | `all` / `allSettled` / `race` / `any` aynı senaryoda |
| `13_donguler.mjs`, `19_filter_foreach_hata.mjs` | Döngüler, `reduce`, `filter(async)` ve `forEach` içindeki hata |
| `14_stream_map.mjs` | Node'un yerleşik `Readable.map` eşzamanlılığı |
| `17_sunucu_girdi_testi.mjs` | Deney sunucusunun bozuk girdi ve iptal davranışı |
| `21_zamanlayici_gecikme.mjs` | Ağsız 40 zamanlayıcının istenen süreden ne kadar geç tetiklendiği |
| `hepsini-calistir.mjs` | Hepsini sırayla çalıştırır, çıktıları `sonuclar/<ad>.txt` dosyalarına yazar |

Bazı betikler bilerek 1 koduyla biter (03, 15, 18, 19): gösterdikleri şey tam olarak budur.

## Çalıştırma

Gerekenler: Node.js 24 veya üstü. Ek paket yok, yalnızca Node'un kendi modülleri. Ağ yalnızca 127.0.0.1, dosya sistemine yalnızca `sonuclar/` altına yazılır.

```bash
node olcum.mjs                 # ana ölçüm, yaklaşık 1 dakika
node hepsini-calistir.mjs      # bütün örnekler + ölçüm, birkaç dakika
node --expose-gc 08_race_bellek.mjs temizlemeden 1024
```

Süreler makineye ve işletim sistemine göre değişir; stratejilerin sıralaması ve 200/429 sayıları değişmemeli.

## Ölçüm ortamı

- Windows 11 Pro (26300), Node.js v24.13.0
- Karşılaştırma: aynı makinede WSL2 Ubuntu, çekirdek 6.18.58.1, Node.js v24.22.1
- 32 mantıksal çekirdek

## Sınırlar

- Tek makine; istemci ve sunucu aynı süreçte, yerel bağlantı üzerinden. Gerçek ağda gecikme ve dalgalanma çok daha fazla olur.
- İş süreleri tek bir kurgusal dağılım. Parti ile havuz arasındaki fark bu dağılıma bağlıdır; bütün işler eşit sürseydi iki yöntem aynı sürede biterdi.
- Bellek ölçümü `process.memoryUsage().heapUsed` farkıdır, zorlanmış çöp toplamadan sonra alınır; V8 sürümüne göre değişebilir.

## Lisans

MIT, bkz. `LICENSE`.
