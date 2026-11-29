# GEnC YAŞLAN – Banka, Sağlık ve e-Devlet Rehberi

**Intergenerational Digital Mentorship** · Erasmus+ · 🇹🇷 Türkiye · 🇳🇱 Netherlands · 🇱🇻 Latvia

Yaşlıların banka, hastane (MHRS, e-Nabız) ve e-Devlet işlerini adım adım, büyük yazılarla ve güvenle yapabilmesi için hazırlanmış, mobil uyumlu bir rehber sitesi.
Türkçe, İngilizce ve Letonca kullanılabilir.

A mobile-friendly guide helping older people do their banking, health and e-Government tasks step by step and safely. Available in Turkish, English and Latvian.

## Özellikler

- Adım adım rehber (tek tek adımlar, ilerleme çubuğu, sesli okuma)
- Hasta İşlemlerim (MHRS, e-Nabız), e-Devlet, Banka bölümleri
- Resmi siteye geçmeden önce güvenlik uyarısı
- Dolandırıcılığa karşı 8 kural ve test
- Yazı büyütme, yüksek karşıtlık, sık kullanılanlar, “Yakınımı Ara”
- Telefona uygulama olarak eklenebilir (PWA), internetsiz açılabilir
- Hiçbir şifre veya kişisel bilgi istemez; ayarlar yalnızca kullanıcının cihazında saklanır

## Dosya yapısı

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Sayfa iskeleti |
| `css/style.css` | Görünüm |
| `js/data.js` | Ortak veriler: adresler, simgeler, telefon numaraları |
| `lang/tr.js`, `lang/en.js`, `lang/lv.js` | Her dilin tüm metinleri |
| `js/app.js` | Uygulama kodu |
| `img/` | Logolar ve uygulama simgeleri |
| `manifest.webmanifest`, `sw.js` | Telefona ekleme ve çevrimdışı çalışma |

Yeni bir hizmet eklemek için: `js/data.js` içine `id`, simge ve adres; her dil dosyasının `items` bölümüne aynı `id` ile metin ekleyin.
Dosyalar değiştiğinde `sw.js` içindeki `CACHE` sürüm numarasını bir artırın.

## Yayınlama

GitHub Pages: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.

Bu site e-Devlet, SGK, Sağlık Bakanlığı veya herhangi bir bankanın resmi sitesi değildir ve bu kurumlarla bağlantısı yoktur.

---

![Co-funded by the European Union](img/eu-cofunded.jpg)

Funded by the European Union. Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the European Union or the European Education and Culture Executive Agency (EACEA). Neither the European Union nor EACEA can be held responsible for them.
