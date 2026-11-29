/* =========================================================
   GEnC YAŞLAN – ORTAK VERİLER (dilden bağımsız)
   Adresler, simgeler ve telefon numaraları burada.
   Metinler her dil için lang/tr.js, lang/en.js, lang/lv.js
   dosyalarında, aynı "id" ile tutulur.
   ========================================================= */

const ED = "https://www.turkiye.gov.tr";
const edSearch = q => ED + "/arama?aranan=" + encodeURIComponent(q);
const MHRS  = "https://www.mhrs.gov.tr";
const NABIZ = "https://enabiz.gov.tr";

/* Hasta İşlemlerim */
const SAGLIK = [
  { id:"h-randevu", ic:"🏥", url:MHRS },
  { id:"h-aile",    ic:"👩‍⚕️", url:MHRS },
  { id:"h-iptal",   ic:"📅", url:MHRS },
  { id:"h-tahlil",  ic:"🧪", url:NABIZ },
  { id:"h-recete",  ic:"💊", url:NABIZ },
  { id:"h-rapor",   ic:"📋", url:NABIZ },
  { id:"h-yakin",   ic:"👨‍👩‍👧", url:NABIZ },
];

/* e-Devlet */
const DEVLET = [
  { id:"d-maas",   ic:"💰", url:edSearch("emekli maaş bilgisi") },
  { id:"d-hizmet", ic:"📄", url:edSearch("hizmet dökümü") },
  { id:"d-65",     ic:"🤝", url:edSearch("65 yaş aylığı") },
  { id:"d-adres",  ic:"🏠", url:edSearch("yerleşim yeri belgesi") },
  { id:"d-nufus",  ic:"👪", url:edSearch("nüfus kayıt örneği") },
  { id:"d-nvi",    ic:"🪪", url:"https://randevu.nvi.gov.tr" },
  { id:"d-hat",    ic:"📱", url:edSearch("adıma tescilli hatlar") },
  { id:"d-fatura", ic:"🧾", url:edSearch("fatura") },
  { id:"d-vergi",  ic:"🏛️", url:edSearch("vergi borcu") },
  { id:"d-tapu",   ic:"🏡", url:edSearch("tapu bilgileri") },
  { id:"d-arac",   ic:"🚗", url:edSearch("araç sorgulama") },
  { id:"d-sifre",  ic:"🔑", url:ED + "/sifremi-unuttum" },
];

/* Banka işleri (yalnızca anlatım, adres yok) */
const BANKA_ISLER = [
  { id:"b-ilk",    ic:"📱" },
  { id:"b-para",   ic:"💸" },
  { id:"b-fatura", ic:"🧾" },
  { id:"b-maas",   ic:"💰" },
  { id:"b-atm",    ic:"🏧" },
  { id:"b-kart",   ic:"🔒" },
];

/* Bankaların resmi adresleri */
const BANKALAR = [
  ["Ziraat Bankası","https://www.ziraatbank.com.tr"],
  ["VakıfBank","https://www.vakifbank.com.tr"],
  ["Halkbank","https://www.halkbank.com.tr"],
  ["İş Bankası","https://www.isbank.com.tr"],
  ["Garanti BBVA","https://www.garantibbva.com.tr"],
  ["Akbank","https://www.akbank.com"],
  ["Yapı Kredi","https://www.yapikredi.com.tr"],
  ["QNB","https://www.qnb.com.tr"],
  ["DenizBank","https://www.denizbank.com"],
  ["TEB","https://www.teb.com.tr"],
  ["Kuveyt Türk","https://www.kuveytturk.com.tr"],
  ["PTT","https://www.ptt.gov.tr"],
];

/* Dolandırıcılık testi cevapları – sırası dil dosyalarındaki "test" ile aynı.
   true = dolandırıcılık, false = güvenli */
const TEST_CEVAP = [true, true, false, true, true, false, true];

/* Önemli numaralar – açıklamaları dil dosyalarında */
const NUMARALAR = ["112","155","156","160","170","182","183"];

/* Dil dosyaları buraya kendini ekler */
const LANGS = {};
