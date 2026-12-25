/* GITR Onarıcı (Sayfa onarıcı) — TR Genshin Viki için tek giriş noktası (sürüm 1.14.1, 2026-12-25)
 *  1.14.1: İngilizce kalmış TR değerdeki bağlantılar ([[X|us]]) yeni Türkçe metne taşınmaz; taşınan bağlantıda ek, bağlantı metnine katılır.
 *  1.14: Yöresel ürünler (Local Specialties) da malzeme modülüyle onarılır; eşya verisine bu ürünler eklendi (önbellek v4, bir kez
 *        yeniden hazırlanır).
 *  1.13: Kod Fandom'dan GitHub'a taşındı (github.com/Khamidova-git/gitr-araclari). Yer imi ve bütün modüller (replik, galeri,
 *        karakter, modül, sürüm, ana sayfa, malzeme) oradan okunur; Fandom'a kod kaydetmek gerekmez (büyük .js sayfaları
 *        kayıtta 500/504 veriyordu). Sözlük ve sürüm veri sayfaları vikide kalır.
 *  1.12.1: Gelişim malzemesi bölümü ayrı sayfaya taşındı (Kullanıcı:Khamidova/malzeme-onarici.js); ana dosya 205 KB'a çıkınca
 *          Fandom kaydı 500/504 ile zaman aşımına düşürüyordu. Bölüm gerektiğinde vikiden yüklenir.
 *  1.12: Gelişim malzemesi sayfaları ({{Item Infobox}}, EN envanteri Character Development Items); boş sayfada da kurulur.
 *  1.11: Modül:…/data veri modülleri ve Modül:Card/items, /weapons, /characters sayfalarında modul-onarici.js yüklenir.
 *  Silah, yadigar, kitap, konaklama, giyinme odası ve dilek sayfalarını kendisi onarır; /Replikler ve /Galeri sayfalarında Replik ve
 *  Galeri onarıcıyı çalıştırır. Hangi onarıcının çalışacağına açık sayfaya bakarak kendisi karar verir.
 *
 * KURULUM (1.13)
 *  1. Kod GitHub'da durur: github.com/Khamidova-git/gitr-araclari (her modül ayrı dosya). Güncelleme depoya yazılır; vikiye kod kaydedilmez.
 *  2. Sözlük vikide kalır: Kullanıcı:Khamidova/Sözlük. Önbellek (IndexedDB replikOnarici) bütün modüller için ortaktır.
 *  3. Yer imi (adı: GITR - Onarıcı (sayfa, galeri, replik)):
 *     javascript:fetch('https://raw.githubusercontent.com/Khamidova-git/gitr-araclari/main/sayfa-onarici.js?_='+Date.now()).then(r=>r.text()).then(t=>(0,eval)(t));void 0
 *     GITR Araçları eklentisi yer imlerini kendisi okur. Adında "replik" geçtiği için Alt+Shift+R kısayolu da
 *     bu yer imini çalıştırır; artık her sayfa türünde aynı kısayol kullanılabilir.
 *
 * KULLANIM
 *  Bir silah, yadigar, kitap, konaklama ya da giyinme odası sayfasında "Kaynağı değiştir"i aç, yer imine tıkla. Araç sayfanın
 *  türünü şablondan anlar ({{Weapon Infobox}}, {{Artifact Set Infobox}}, {{Artifact Infobox}}, {{Book Collection Infobox}},
 *  {{Book Infobox}}; adı /Konaklama ile biten ya da category = Companion olan {{Furnishing Infobox}}; adı /Giyinme Odası ile biten).
 *  Silah, yadigar ve kitapta yalnız var olan sayfaları onarır; konaklama ve giyinme odası boş sayfada da kurulur. EN sayfayı okur, sayfayı EN düzenine göre yeniden kurar ve
 *  düzenleme kutusuna koyar; kaydetmez. "Değişiklikleri göster" ile denetle, sonra kendin kaydet.
 *  "Geri al" kutuyu eski hâline döndürür.
 *
 * OYUN VERİSİ (1.3)
 *  Araç her çalıştığında, en çok 6 saatte bir, depodaki TextMap'in son commit'ini sorar; önbellekteki veri o
 *  commit'ten eskiyse kendiliğinden yeniden indirir. Panelin başında hangi sürümle çalıştığı yazar.
 *  TextMap dosyaları tarayıcıda saklanır (IndexedDB "replikOnarici": tmEN, tmTR); konaklama onarımı bunları kullanır.
 *
 * NE YAPAR (silah)
 *  - Infobox: title, passive ve effect oyundaki Türkçe metinle (effect'te değerler (varN) olarak);
 *    type, obtain ve 2nd_stat_type şablonun tanıdığı değerlerle; series ve eff_att TR sayfa > Sözlük >
 *    TextMap > vikideki yerleşik karşılıklarla. Elle girilmiş Türkçe değerlere dokunmaz.
 *    Yükseltme malzemeleri şablon gereği İngilizce kalır.
 *  - {{Description}} oyundaki kısa açıklama; "Açıklama" bölümü oyundaki silah hikâyesi (Readable),
 *    EN'deki bağlantılar Türkçe metne yerleştirilerek. Türkçe olan mevcut hikâyeye dokunmaz.
 *  - Depodaki oyun verisinde olmayan yeni silahlar (1.3): hikâye kimlikten (Readable/TR/WeaponNNNNN_TR.txt) çekilir;
 *    ad, açıklama, pasif ve etki paneldeki kutuya yapıştırılan Saccharose metninden alınır (kimlik başına saklanır);
 *    hikâye dosyası depoda da yoksa Açıklama bölümü Saccharose'dan yapıştırılan hikâyeden (Story › Readable) kurulur.
 *  - Giriş cümlesi İngilizceyse yerleşik kalıpla kurulur ("… 5 yıldız bir [[kılıç|kılıçtır]]. … bir parçasıdır.").
 *  - Başlıklar çevrilir; Türkçe olan bölümler korunur; İngilizce kalan bölümler (Oynanış notları,
 *    Eğlenceli bilgiler…) EN'den güncel hâliyle gelir ve raporlanır. TR'de olup EN'de olmayan bölümler silinmez.
 *  - Galeri altyazıları: sayfadaki TR altyazı > vikideki yerleşik karşılık > EN.
 *  - Diğer diller: TR'deki çeviriler korunur, EN'deki yeni alanlar eklenir, _tr_tl alanları boşaltılır.
 *    1.9: _tl alanları çevrilmediği için İngilizce sayılmaz; "İngilizce bölümler"e yalnız İngilizce kalan _note alanları girer.
 *    1.8'in {{Geridön}} notuna yazdığı "Diğer diller (N _tl/_note alanı)" maddesi silinir; İngilizce _note varsa doğru sayıyla yeniden yazılır.
 *
 * NE YAPAR (yadigar)
 *  - Set: parça adları (flower…circlet) ve 2/4 parça bonusları oyundaki Türkçe metinle, bağlantılar EN'den;
 *    source alanlarındaki bağlantılar Türkçe sayfa adlarına çevrilir (elle yazılmış TR değeri korunur).
 *  - Parça: set ve piece alanları, {{Description}} ve "Açıklama" bölümü (parça hikâyesi) oyundaki metinle.
 *  - Giriş cümlesi İngilizceyse yerleşik kalıpla kurulur ("… setinde bir [[Yadigâr|yadigardır]].").
 *  - 1.9: {{Artifact Set Navbox|…}} setin Türkçe adıyla yazılır (şablon adı başlık bağlantısında ve "Artifact X Artifacts" kategorisinde kullanıyor).
 *
 * NE YAPAR (kitap)
 *  - Derleme: her "Vol. N" bölümü "Cilt N" olur; cildin {{Description}}'ı ve metni oyundaki Türkçe metinle,
 *    EN'deki bağlantılar yerleştirilerek. Türkçe olan ciltlere dokunmaz. volN (konum) alanları TR'den korunur.
 *  - Tekil kitap: description alanı ve "Metin" bölümü oyundaki metinle.
 *  - Satır sonları sayfanın kendi biçimini izler (<br><!--⏎--> ya da EN'deki <br>).
 *
 * NE YAPAR (konaklama, 1.3)
 *  - Sayfayı EN X/Companion düzenine göre kurar: {{Character Tabs}} → {{KarakterBaşlığı}}; infobox'a id'nin ardından
 *    engname; description "Misafir Karakter"; TR'deki görsel adı korunur.
 *  - Giriş cümlesi Türkçe değilse kalıpla kurulur: '''X'''{{'}}yı elde ettikten ve {{Quest|Çay Sohbeti}} dünya görevini
 *    tamamladıktan sonra [[Dinginçay Çaydanlığı]]'na yoldaş olarak davet edilebilir.
 *  - 1.5: Türkçe giriş cümlesi korunurken onarılır: {'} ya da düz ' → {{'}}; belirtme eki ada göre (Durin'i, Ifa'yı).
 *    {{'}} ile elle yazılmış ek korunur (okunuşa göre seçilmiş olabilir: Amber'ı, Jean'i); yalnız eski toplu "yu"
 *    hatası (ad o/u ile bitmiyorsa) ve geçersiz ekler yeniden kurulur. Okunuşu yazılışından ayrılan adlar KOKU tablosunda.
 *    Infobox'ın }} satırından sonraki boş satırlar silinir. EN'de id boşsa TR'deki id korunur.
 *  - 1.6: EN'de adı değişip TR'de eski adıyla duran şablonlar TR adıyla yazılır (KTPL tablosu):
 *    {{Companion Favor Table}} → {{Companion Favors Table}}.
 *  - Başlıklar: Favori dekorasyon setleri, Boş durma sözleri, Sohbet, Özel konuşma, Güncelleme geçmişi, Gezinti;
 *    dekorasyon seti başlıkları oyundaki adla. {{Dialogue start}} / {{Dialogue end}} küçük harfle.
 *  - Etiketler: (Oyuncu yakındayken) (önünde boş satır olmadan), <nowiki>(6:00 ve 19:00 arasında)</nowiki>,
 *    (Arkadaşlık Sv. 4'te açılır). Diğer etiketlerde TR sayfadaki aynı sıradaki Türkçe etiket korunur.
 *  - Her diyalog satırı oyundaki Türkçe metinle: EN satırı TextMap'te birebir aranır. Aynı metnin oyunda birden çok
 *    farklı Türkçesi varsa en sık olanı yazılır ve satır raporlanır (1.4). {NICKNAME} → (Gezgin), {M#…}{F#…} → {{MC|m=…|f=…}}.
 *    Oyunda bulunamayan satırda TR sayfada aynı ses dosyasıyla duran Türkçe satır korunur; o da yoksa EN kalır ve raporlanır.
 *  - Saccharose metni (1.4): depoda henüz olmayan yoldaşlar için paneldeki kutuya karakterin Saccharose
 *    "Serenitea Pot Companion Dialogue" sayfasındaki Türkçe vikimetin yapıştırılır. Satırlar ses dosyasıyla (kesin),
 *    seçenek satırları sırayla EN satırlarına eşlenir; metin sayfa başına saklanır, öncelik bu metindedir.
 *    Boş durma sözleri Saccharose'da yok; onlar TextMap'ten ya da TR sayfadan gelir, yoksa İngilizce kalır.
 *  - Konuşmacı adları Türkçe sayfa adlarıyla (Traveler → Gezgin). Dil bağlantıları <!--Lang--> altında, [[en:…]] ile.
 *
 *  - 1.7: EN'deki bağlantının Türkçe hedefi belli ama ifadesi Türkçe metinde bulunamazsa Replik onarıcının akışı izlenir:
 *    önce hedefin ayırt edici sözcüğü ya da kökü aranır ("Tahmini bağlantılar"); ifade başka bir hedefe bağlıysa
 *    "Hedefi değiştir" düğmesi çıkar; kalanlar "Hedefi belli ama metinde bulunamadı" listesinde, konuma git bağlantısı
 *    (infobox alanı, {{Description}} ya da bölüm) ve "Seçimi bağla" düğmesiyle.
 *  - 1.9.2: Raporda bölümdeki terimler kendi satırını gösterir (önceden hepsi bölümün ilk satırını gösteriyordu); bağlantı
 *    tıklanınca o satır seçilir. Metinde bulunamayan terimde satır EN'deki satırdan bulunur; EN ile TR'nin satır sayısı
 *    tutmazsa konum orantıyla tahmin edilir ve "~satır" diye yazılır.
 *    EN ile TR'nin satır sayısı tutuyorsa bağlantı (tam eşleşme de tahmin de) yalnız EN'deki bağlantının satırında aranır;
 *    önceden metnin tamamında aranıyordu ve tahmin başka bir satırdaki benzer sözcüğe düşebiliyordu
 *    (kings → 24. satırdaki "hükümdarı", Sea of Stars → bir önceki satırdaki "denizlerin"). Terimin kendisi (TR sayfa adı,
 *    Sözlük karşılığı) o satırda yoksa metnin tamamında aranmaya devam eder. Adın iki sözcüğü aynı satırda ayrı yerlerde
 *    geçiyorsa (sahte … gökyüzünü) tahmin yapılmaz, terim "metinde bulunamadı" listesine düşer.
 *
 * NE YAPAR (giyinme odası, 1.8)
 *  - Adı /Giyinme Odası ile biten sayfayı (boşsa da) EN X/Dressing Room düzenine göre kurar. EN sayfa: [[en:…]] > TR karakter
 *    sayfasının dil bağlantısı + /Dressing Room > TR adla aynı EN ad.
 *  - {{Character Tabs}} → {{KarakterBaşlığı}} (Gezgin'deki {{KarakterSayfaları}} korunur); {{Geridön}} korunur.
 *  - Giriş: "Contents of X's [[Dressing Room]]." → "X'nın [[Giyinme Odası]]'nın içeriği." (ilgi eki okunuşa göre, KOKU'dan).
 *  - Başlıklar: Karakter giysileri listesi, Yankı listesi, Güncelleme geçmişi, Gezinti. Giysi ve yankı tabloları EN'deki gibi
 *    (nocharacter=1 dahil; kategori adları İngilizce kalır). TR'de olmayan Yankı listesi bölümü eklenir.
 *  - {{Character Navbox|Dressing Room}} → {{Character Navbox|link type=outfits}} (TR şablonu konum parametresini tanımaz).
 *  - {{Güncelleme geçmişi|…}} kullanan sayfada o ad korunur. Dil bağlantıları <!--Lang--> altında, [[en:…]] ile.
 *
 * NE YAPAR (dilek, 1.10)
 *  - {{Wish}} (tarihli alt sayfa: X/2020-09-28, X/7.3) ve {{Wish Series Infobox}} (ana sayfa) sayfalarını EN düzenine göre kurar;
 *    boş sayfada da çalışır. EN sayfa: [[en:…]] > dil bağlantısı > sayfa adının kökü (TR sayfa eşlemesi, Sözlük) + aynı ek.
 *  - {{Wish}}: name (TR ad + tarih), hemen ardından engname; type/type2 şablonun anahtarlarıyla (Karakter Etkinliği, Silah Etkinliği,
 *    Nostaljik…); preceding/succeeding/alongside/previous/next TR sayfa adlarıyla (sayfa açılmamışsa kırmızı bağlantı kalır);
 *    link boşsa resmî duyurunun /tr/ sayfası. TR'deki dolu değerler korunur; görsel ve tarih alanları EN'den.
 *  - Afiş adı: TR sayfa > Sözlük (Dilek afişleri) > TR alt sayfalardan çıkan kök > EN sayfanın Diğer diller tr alanı (rapora düşer).
 *  - Giriş cümlesi Türkçe değilse kalıpla kurulur; Özet satırları yerleşik kalıplarla çevrilir; {{Wish Pool}} her zaman EN'deki
 *    listeden (adlar TR sayfa > Sözlük > TextMap), çevresindeki Türkçe düzyazı korunur. Türkçe olan bölümler korunur.
 *  - Ana sayfa: Wish Series Infobox type (Karakter Etkinliği Dilekleri, Nostaljik Dilekler); TR adlı görsel dosyası yoksa
 *    image = EN ad.png; EN'deki Eğlenceli bilgiler ve Güncelleme geçmişi eklenir (İngilizce bölüm raporlanır).
 *
 * NE YAPAR (gelişim malzemesi, 1.12; yöresel ürün, 1.14)
 *  - Yöresel ürünler (EN'de type = Local Specialty (Bölge), group = Local Specialties, invCategory = Materials) aynı akışla; bkz. malzeme-onarici.js.
 *  - {{Item Infobox}} sayfalarını (EN'de envanter kategorisi Character Development Items olanları) EN düzenine göre kurar; boş sayfada
 *    da çalışır. EN sayfa: engname > [[en:]] > dil bağlantısı > TR sayfa eşlemesi > oyundaki TR ad > aynı ad.
 *  - Infobox: engname id'nin ardında; title (EN'deki &shy;'li görünen ad) alınmaz; type/group/group2/invCategory vikideki TR malzeme
 *    sayfalarından öğrenilen kategori adlarıyla (yazım hatalı olanlar düzeltilir), yeni gruplar kalıpla (X Books → kitabın TR kökü +
 *    Kitapları, X Materials → düşmanın TR adı + Malzemeleri); description oyundaki metin (EN'deki bağlantılarla); day1–3 Türkçe gün;
 *    source alanları öğrenilmiş karşılıklar ve kalıplarla (Sv. 40 ve üzeri [[X|Xden]] düşer, Macera Rütbesi N Ödülü…).
 *  - Giriş cümlesi Türkçe değilse yerleşik kalıplarla kurulur (düşen, … günleri [[Zindan]]'dan elde edilen, … tarafından kullanılan,
 *    savaş yetenekleri, TP veren, saflaştırma malzemesi); ekler bağlantının içinde, özel adlarda kesmeyle.
 *  - Başlıklar Sayfa Kılavuzları'ndaki "Malzeme sayfaları kılavuzu"na göre (Nelerden düşer, Simya, Üretim kullanımı, Yetenek seviyesi
 *    kullanımı, Yükseltme kullanımı…). EN'nin eski düzeni (Usage > Craft) ve TR'nin eski düzeni (Kullanım > Üretim) yeni düzenle eşlenir.
 *  - Şablonla dolan bölümler EN'deki güncel hâliyle; {{Recipe}} malzeme adları TR sayfa adlarıyla; {{Development Item Navbox}} TR anahtarıyla;
 *    {{EVT}} altyazıları TR sayfadaki ya da öğrenilmiş karşılıkla. Türkçe düzyazı bölümleri korunur.
 *  - Depoda olmayan yeni malzemelerde ad EN sayfanın Diğer diller tr alanından; ad ve açıklama paneldeki Saccharose kutusuna yapıştırılabilir.
 *
 *  - "{{Geridön}} etiketine ekle" düğmesi Eklenecekler / İngilizce bölümler / İngilizce altyazılar
 *    listelerini etikete yazar; Replik ve Galeri onarıcının biçimiyle uyumludur.
 */
(async function () {
'use strict';
var GH = 'https://raw.githubusercontent.com/DimbreathBot/AnimeGameData/master/';
/* 1.13: onarıcıların kodu GitHub'da (Khamidova-git/gitr-araclari); modüller buradan okunur */
var KOD = window.GITR_KOD || 'https://raw.githubusercontent.com/Khamidova-git/gitr-araclari/main/';
var TEST = window.SAYFA_TEST || null;
var USER = mw.config.get('wgUserName') || 'Khamidova';
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var TA = TEST ? null : document.getElementById('wpTextbox1');
var PAGE = TEST ? TEST.title : (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TEST && !TA) { alert('GITR Onarıcı: bir sayfanın düzenleme ekranında çalıştır.'); return; }

/* ---------- yönlendirme: /Replikler ve /Galeri sayfaları kendi modüllerine gider ---------- */
/* Modüller GitHub deposunda ayrı dosyalarda durur (replik-onarici.js, galeri-onarici.js…); her çalıştırmada
   güncel hâlleri okunur, böylece biri güncellendiğinde bu dosyaya dokunmak gerekmez. Önbellek ve Sözlük ortaktır. */
if (!TEST) {
  try { await mw.loader.using(['jquery.textSelection', 'mediawiki.util']); } catch (e) {}
  var BODY0 = ''; try { BODY0 = window.$ && $(TA).textSelection ? $(TA).textSelection('getContents') : TA.value; } catch (e) { BODY0 = TA.value; }
  var MOD = /^Sürüm\/./.test(PAGE) ? 'surum-onarici.js'
          : /^Şablon:(Hoş geldin|Etkinlikler|CurrentVersion)$/.test(PAGE) ? 'anasayfa-onarici.js'
          : /\/Replikler$/.test(PAGE) || /\{\{\s*VO\/Story/.test(BODY0) ? 'replik-onarici.js'
          : /\/Galeri$/.test(PAGE) ? 'galeri-onarici.js'
          : /^Modül:((Weapon Ascensions and Stats|Character Ascensions and Stats|Talent Upgrade|Model Type|Character Roles)\/data|Card\/(items|weapons|characters))$/.test(PAGE) ? 'modul-onarici.js'
          : PAGE.indexOf('/') < 0 && /\{\{\s*Character[ _]Infobox/i.test(BODY0) ? 'karakter-onarici.js' : null;
  if (MOD) {
    try {
      var mr = await fetch(KOD + MOD + '?_=' + Date.now());
      if (!mr.ok) throw new Error(MOD + ' okunamadı (' + mr.status + ')');
      (0, eval)(await mr.text());
    } catch (e) { alert('GITR Onarıcı: ' + MOD + ' modülü yüklenemedi.\n' + e.message); }
    return;
  }
}

/* ---------- panel ---------- */
var old = document.getElementById('so-panel'); if (old) old.remove();
var P = document.createElement('div'); P.id = 'so-panel';
P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:460px;max-height:72vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #6b4fd8;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
P.innerHTML = '<b>Sayfa onarıcı</b> <a href="#" id="so-x" style="float:right">kapat</a><div id="so-log"></div>';
if (!TEST) document.body.appendChild(P);
P.querySelector('#so-x').onclick = function (e) { e.preventDefault(); P.remove(); };
var LOG = P.querySelector('#so-log');
try { await mw.loader.using(['jquery.textSelection', 'mediawiki.util']); } catch (e) {}
function getText() { if (TEST) return TEST.out != null ? TEST.out : TEST.text; try { return $(TA).textSelection('getContents'); } catch (e) { return TA.value; } }
function setText(t) { if (TEST) { TEST.out = t; return; } try { $(TA).textSelection('setContents', t); } catch (e) { TA.value = t; } }
function log(h) { var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); return d; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* aracı depodaki güncel hâliyle yeniden çalıştırır (Saccharose metni kaydedildikten sonra) */
function rerun() {
  var u = KOD + 'sayfa-onarici.js?_=' + Date.now();
  fetch(u).then(function (r) { return r.text(); }).then(function (t) { (0, eval)(t); });
}

/* ---------- ortak önbellek (Replik ve Galeri onarıcı ile aynı veritabanı) ---------- */
function db() { return new Promise(function (ok, no) { var r = indexedDB.open('replikOnarici', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
async function iget(k) { var d = await db(); return new Promise(function (ok) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }
async function iset(k, v) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
async function idel(k) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = ok; t.onerror = ok; }); }
function norm(s) { return (s || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase(); }
function isName(e) { return e.length > 0 && e.length <= 60 && !/[\n{<]|\\n/.test(e) && /^["'A-ZÀ-ɏ]/.test(e) && !/[.!?…:]$/.test(e); }
async function jget(f) { var r = await fetch(GH + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }

/* ---------- oyun verisinin sürümü (1.3): depodaki son TextMap commit'i, en çok 6 saatte bir sorulur ---------- */
var V = null;
async function dataVer(force) {
  var k = 'gitr-veri-surumu', c = null;
  try { c = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
  if (c && !force && Date.now() - c.t < 6 * 36e5) return c;
  try {
    var r = await fetch('https://api.github.com/repos/DimbreathBot/AnimeGameData/commits?path=TextMap/TextMapTR.json&per_page=1');
    if (!r.ok) throw new Error(r.status);
    var j = await r.json(), m = j[0] && j[0].commit;
    if (!m) throw new Error('boş');
    c = { t: Date.now(), sha: j[0].sha, ver: (m.message.match(/\d+\.\d+(\.\d+)?/) || [m.message.slice(0, 20)])[0], date: (m.committer && m.committer.date || '').slice(0, 10) };
    try { localStorage.setItem(k, JSON.stringify(c)); } catch (e) {}
    return c;
  } catch (e) { return c; }
}
/* önbellek eskidi mi: commit biliniyorsa commit'e, bilinmiyorsa yaşa göre */
function stale(d, days) { if (!d) return true; if (V && V.sha) return d.sha !== V.sha; return Date.now() - d.t > days * 864e5; }
/* TextMap (ana + Medium) tarayıcıda ham metin olarak saklanır; çalıştırma boyunca ayrıştırılmış hâli bellekte kalır */
var TMC = {};
async function tm(lang) {
  if (TMC[lang]) return TMC[lang];
  var key = 'tm' + lang, d = await iget(key), raw;
  if (d && d.raw && !stale(d, 14)) raw = d.raw;
  else {
    var s = log('TextMap ' + lang + ' indiriliyor…');
    raw = [];
    var fs = ['TextMap/TextMap' + lang + '.json', 'TextMap/TextMap_Medium' + lang + '.json'];
    for (var i = 0; i < fs.length; i++) { var r = await fetch(GH + fs[i]); if (!r.ok) throw new Error(fs[i] + ' ' + r.status); raw.push(await r.text()); }
    await iset(key, { t: Date.now(), sha: V && V.sha, raw: raw }); s.innerHTML += ' tamam.';
  }
  return (TMC[lang] = Object.assign(JSON.parse(raw[0]), JSON.parse(raw[1])));
}

/* Replik onarıcının "game" önbelleği (ad dizini); aynı biçimde kurar */
async function gameData(force) {
  var d = await iget('game');
  if (d && d.hasShort && !force && !stale(d, 14)) return d;
  var s = log('Ortak oyun verisi hazırlanıyor (yeni sürümde bir kez)…');
  var F = await jget('ExcelBinOutput/FettersExcelConfigData.json'), A = await jget('ExcelBinOutput/AvatarExcelConfigData.json');
  var need = new Set();
  F.forEach(function (f) { need.add(String(f.voiceTitleTextMapHash)); need.add(String(f.voiceFileTextTextMapHash)); });
  A.forEach(function (a) { need.add(String(a.nameTextMapHash)); });
  s.innerHTML += ' EN…';
  var en = await tm('EN');
  var enShort = {}, enNeed = {}, enLine = {};
  for (var h in en) { var e = en[h]; if (need.has(h)) enNeed[h] = e; if (isName(e)) enShort[h] = e; var e2 = e.trim(); if (e2.length > 0 && e2.length <= 80 && !/\\n|[<{]/.test(e2) && /[.!?~…]$/.test(e2)) enLine[h] = norm(e2); }
  en = null;
  s.innerHTML += ' TR…';
  var tr = await tm('TR');
  var names = {};
  for (h in enShort) { var t = tr[h]; if (t && !/[{<]|^#/.test(t)) { var k = enShort[h].toLowerCase(); if (!(k in names)) names[k] = t; } }
  var trNeed = {}; need.forEach(function (h) { if (tr[h] !== undefined) trNeed[h] = tr[h]; });
  var short = {};
  for (h in enLine) { var tt0 = tr[h]; if (!tt0 || /[<{]/.test(tt0)) continue; var o0 = short[enLine[h]] || (short[enLine[h]] = {}); o0[tt0] = (o0[tt0] || 0) + 1; }
  enLine = null; await iset('short', short); short = null;
  tr = null;
  var av = {}; A.forEach(function (a) { av[a.id] = enNeed[a.nameTextMapHash]; });
  var vo = {};
  F.forEach(function (f) { var n = av[f.avatarId]; if (!n) return; (vo[n] = vo[n] || []).push([enNeed[f.voiceTitleTextMapHash] || '', trNeed[f.voiceTitleTextMapHash] || '', trNeed[f.voiceFileTextTextMapHash] || '']); });
  d = { t: Date.now(), sha: V && V.sha, names: names, vo: vo, hasShort: 1 };
  await iset('game', d); s.innerHTML += ' tamam.';
  return d;
}

/* Sayfa onarıcının kendi oyun verisi: silah adları, açıklamaları, pasifleri ve hikâye dosyaları */
async function itemData(force) {
  var d = await iget('sayfaGame');
  if (d && d.v === 4 && !force && !stale(d, 14)) return d;
  var s = log('Eşya verisi hazırlanıyor (yeni sürümde bir kez)…');
  var W = await jget('ExcelBinOutput/WeaponExcelConfigData.json'), AF = await jget('ExcelBinOutput/EquipAffixExcelConfigData.json');
  var DOC = await jget('ExcelBinOutput/DocumentExcelConfigData.json'), LOC = await jget('ExcelBinOutput/LocalizationExcelConfigData.json');
  var RQ = await jget('ExcelBinOutput/ReliquaryExcelConfigData.json'), RS = await jget('ExcelBinOutput/ReliquarySetExcelConfigData.json');
  var MAT = await jget('ExcelBinOutput/MaterialExcelConfigData.json'), BSU = await jget('ExcelBinOutput/BookSuitExcelConfigData.json'), BCX = await jget('ExcelBinOutput/BooksCodexExcelConfigData.json');
  var aff = {}; AF.forEach(function (a) { (aff[a.id] = aff[a.id] || {})[a.level] = a; });
  var doc = {}; DOC.forEach(function (x) { doc[x.id] = x; });
  var loc = {}; LOC.forEach(function (x) { loc[x.id] = x; });
  var need = new Set(), w = {};
  function paths(docId) { var dc = doc[docId], o = []; if (dc) (dc.questIDList || []).forEach(function (q) { var l = loc[q]; if (l && l.trPath) o.push(l.trPath.replace(/^ART\/UI\//, '') + '.txt'); }); return o; }
  function nd() { for (var i = 0; i < arguments.length; i++) if (arguments[i]) need.add(String(arguments[i])); }
  /* yadigar parçaları (en yüksek nadirlikteki kayıt) ve setleri */
  var SLOT = { EQUIP_BRACER: 'flower', EQUIP_NECKLACE: 'plume', EQUIP_SHOES: 'sands', EQUIP_RING: 'goblet', EQUIP_DRESS: 'circlet' };
  var rq = {}; RQ.forEach(function (x) { if (!x.nameTextMapHash) return; var k = x.nameTextMapHash; if (!rq[k] || x.rankLevel > rq[k].rankLevel) rq[k] = x; });
  var rs = {}; RS.forEach(function (x) { var a = aff[x.equipAffixId]; if (!a || !a[0]) return; rs[x.setId] = { name: a[0].nameTextMapHash, need: x.setNeedNum || [], bon: Object.keys(a).sort().map(function (lv) { return a[lv].descTextMapHash; }), pcs: {} }; nd(a[0].nameTextMapHash); rs[x.setId].bon.forEach(function (h) { nd(h); }); });
  Object.keys(rq).forEach(function (k) { var x = rq[k]; nd(x.nameTextMapHash, x.descTextMapHash); if (rs[x.setId] && SLOT[x.equipType]) rs[x.setId].pcs[SLOT[x.equipType]] = x.nameTextMapHash; });
  /* kitaplar: belge türü Book olan tüm eşyalar; derlemeler BookSuit + BooksCodex sırasıyla */
  var bk = {}; MAT.forEach(function (x) { var dc = doc[x.id]; if (!dc || dc.documentType !== 'Book' || !x.nameTextMapHash) return; bk[x.id] = { name: x.nameTextMapHash, desc: x.descTextMapHash, read: paths(x.id), suit: x.setID || 0 }; nd(x.nameTextMapHash, x.descTextMapHash); });
  /* 1.12: gelişim malzemeleri (yetenek kitapları, mücevherler, boss ve düşman ödülleri, TP ve saflaştırma malzemeleri);
     1.14: yöresel ürünler (MATERIAL_EXCHANGE, id 100000–101999; aynı aralıktaki yemek malzemeleri ve cevherler de gelir, zararsız) */
  var MT = { MATERIAL_AVATAR_MATERIAL: 1, MATERIAL_EXP_FRUIT: 1, MATERIAL_WEAPON_EXP_STONE: 1, MATERIAL_RARE_GROWTH_MATERIAL: 1 };
  var mt = {}; MAT.forEach(function (x) { var i = x.id; if (!x.nameTextMapHash || !(MT[x.materialType] || (i >= 104000 && i < 105000) || (i >= 112000 && i < 115000) || (i >= 200100 && i < 200200) || (x.materialType === 'MATERIAL_EXCHANGE' && i >= 100000 && i < 102000))) return; mt[i] = { name: x.nameTextMapHash, desc: x.descTextMapHash }; nd(x.nameTextMapHash, x.descTextMapHash); });
  var cx = {}; BCX.forEach(function (c) { cx[c.materialId] = c.sortOrder; });
  var bs = {}; BSU.forEach(function (x) { bs[x.id] = { name: x.suitNameTextMapHash, vols: [] }; nd(x.suitNameTextMapHash); });
  Object.keys(bk).forEach(function (id) { var b = bk[id]; if (cx[id] != null && bs[b.suit]) bs[b.suit].vols.push(+id); });
  Object.keys(bs).forEach(function (k) { bs[k].vols.sort(function (a, b) { return cx[a] - cx[b] || a - b; }); });
  W.forEach(function (x) {
    var o = { name: x.nameTextMapHash, desc: x.descTextMapHash, aff: [], story: [] };
    var a = aff[x.skillAffix && x.skillAffix[0]];
    if (a) { o.affName = a[0] && a[0].nameTextMapHash; for (var lv = 0; lv < 5; lv++) if (a[lv]) o.aff.push(a[lv].descTextMapHash); }
    var dc = doc[x.storyId];
    if (dc) (dc.questIDList || []).forEach(function (q) { var l = loc[q]; if (l && l.enPath) o.story.push([l.enPath.replace(/^ART\/UI\//, '') + '.txt', (l.trPath || '').replace(/^ART\/UI\//, '') + '.txt']); });
    [o.name, o.desc, o.affName].concat(o.aff).forEach(function (h) { if (h) need.add(String(h)); });
    w[x.id] = o;
  });
  W = AF = DOC = LOC = RQ = RS = MAT = BSU = BCX = null;
  var pick = async function (lang) {
    var m = await tm(lang), o = {};
    need.forEach(function (h) { if (m[h] !== undefined) o[h] = m[h]; });
    return o;
  };
  s.innerHTML += ' EN…'; var en = await pick('EN');
  s.innerHTML += ' TR…'; var tr = await pick('TR');
  var out = {};
  for (var id in w) {
    var o = w[id], ne = en[o.name];
    if (!ne) continue;
    out[id] = { en: ne, tr: tr[o.name] || '', descTr: tr[o.desc] || '', descEn: en[o.desc] || '', affEn: en[o.affName] || '', affTr: tr[o.affName] || '',
      effEn: o.aff.map(function (h) { return en[h] || ''; }), effTr: o.aff.map(function (h) { return tr[h] || ''; }), story: o.story };
  }
  var T = function (h) { return tr[h] || ''; }, E = function (h) { return en[h] || ''; }, low = function (h) { return E(h).toLowerCase(); };
  var r = {}; Object.keys(rq).forEach(function (k) { var x = rq[k], st = rs[x.setId]; if (!E(x.nameTextMapHash)) return; r[low(x.nameTextMapHash)] = { tr: T(x.nameTextMapHash), descTr: T(x.descTextMapHash), story: paths(x.storyId), set: st ? T(st.name) : '', slot: SLOT[x.equipType] || '' }; });
  var sets = {}; Object.keys(rs).forEach(function (k) { var x = rs[k]; if (!E(x.name)) return; var pc = {}; for (var sl in x.pcs) pc[sl] = T(x.pcs[sl]); sets[low(x.name)] = { tr: T(x.name), need: x.need, bon: x.bon.map(T), pcs: pc }; });
  var books = {}; Object.keys(bk).forEach(function (id) { var x = bk[id]; if (!E(x.name)) return; var k = low(x.name); if (!books[k] || x.read.length) books[k] = { tr: T(x.name), descTr: T(x.desc), read: x.read }; });
  var suits = {}; Object.keys(bs).forEach(function (k) { var x = bs[k]; if (!E(x.name) || !x.vols.length) return; suits[low(x.name)] = { tr: T(x.name), vols: x.vols.map(function (id) { var b = bk[id]; return { tr: T(b.name), descTr: T(b.desc), read: b.read }; }) }; });
  var mats = {}; Object.keys(mt).forEach(function (id) { var x = mt[id]; if (!E(x.name)) return; mats[id] = { en: E(x.name), tr: T(x.name), descTr: T(x.desc), descEn: E(x.desc) }; });
  d = { t: Date.now(), sha: V && V.sha, v: 4, w: out, r: r, rs: sets, bk: books, bs: suits, mat: mats };
  await iset('sayfaGame', d); s.innerHTML += ' tamam.';
  return d;
}

/* ---------- Saccharose metni (1.3): depoda olmayan silahlar için yapıştırılan Türkçe tablo ---------- */
/* Saccharose'un silah sayfasındaki tablo: "Name\t…", "Description" (alt satırda), "Passive\t…", "Level N" (alt satırda) */
function colorTpl(s) { return String(s || '').replace(/\{\{Color\|([^|{}]*)\|([^{}]*)\}\}/gi, '<color=$1>$2</color>'); }
function parseSacc(t) {
  t = String(t || '').replace(/\r/g, '');
  var o = { effTr: [] }, m;
  if ((m = t.match(/^[ \t]*Name\t+(.+)$/m))) o.tr = m[1].trim();
  if ((m = t.match(/^[ \t]*Description\t*([\s\S]*?)\n[ \t]*(?:Quality|Icon|2nd Ascension Icon|Item Type|Weapon Type|Added In Version|Passive)\b/m))) o.descTr = colorTpl(m[1].trim());
  if ((m = t.match(/^[ \t]*Passive\t+(.+)$/m))) o.affTr = m[1].trim();
  var re = /^[ \t]*Level[ \t]*(\d)[ \t]*\n([\s\S]*?)(?=\n[ \t]*Level[ \t]*\d[ \t]*\n|\n[ \t]*Story\b|$)/gm;
  while ((m = re.exec(t))) o.effTr[+m[1] - 1] = colorTpl(m[2].trim());
  /* Story › Readable bölümü: "Path / WeaponNNNNN_TR / Copy" satırlarından sonraki metin */
  if ((m = t.match(/\n[ \t]*Copy[ \t]*\n([\s\S]+)$/))) o.story = m[1].trim();
  return o;
}
/* Saccharose'un vikimetin biçimindeki hikâyesini (<br><!--⏎⏎-->) oyun dosyası biçimine çevirir */
function saccStory(s) {
  return String(s || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n').replace(/<br\s*\/?>\s*/gi, '\n')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- Saccharose metni (1.4): depoda olmayan konaklama yoldaşları ---------- */
/* Saccharose'un "Serenitea Pot Companion Dialogue" sayfası Türkçe vikimetin verir:
   :{{A|vo marionette mimitomo hello 01.ogg}} '''Sandrone:''' …   (karakterin seslendirilmiş satırları)
   ::{{DIcon}} …                                                   (oyuncunun seçenekleri)
   Ses dosyası adları EN sayfadakilerle aynıdır; eşlemenin kesin bağı onlardır. */
function saccA(f) { return String(f || '').toLowerCase().replace(/_/g, ' ').replace(/\.ogg$/, '').replace(/\s+/g, ' ').trim(); }
function kEntry(l) {
  var m = l.match(/^(:+)\s*((?:\{\{(?:A|DIcon)(?:\|[^{}]*)?\}\}\s*)*)(?:'''([^']+?):'''\s*)?(.*)$/);
  if (!m) return null;
  var a = m[2].match(/\{\{A\|([^}]+)\}\}/), di = m[2].match(/\{\{DIcon(?:\|([^{}]*))?\}\}/);
  return { d: m[1].length, a: a ? saccA(a[1]) : '', idle: !!(di && /idle/i.test(di[1] || '')), sp: m[3] || '', tx: m[4].trim() };
}
function parseSaccK(t) {
  return String(t || '').replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /^:/.test(l); })
    .map(kEntry).filter(function (e) { return e && e.tx; });
}
/* EN satırlarını yapıştırılan satırlarla hizalar (sıralı hizalama; ses dosyası aynıysa güçlü bağ, farklıysa eşleşmez;
   seçenek satırları sırayla, aynı girintide olanlar yeğlenir). Sırası karışık yapıştırılan seslendirilmiş satırlar
   ayrıca dosya adıyla bulunur. Dönen nesne: EN sırası → Saccharose sırası. */
function alignK(en, sc) {
  var n = en.length, m = sc.length, NEG = -1e9, GAP = -1;
  function s0(a, b) {
    if (a.a || b.a) return a.a && b.a && a.a === b.a ? 10 : NEG;
    if (a.idle || b.idle) return a.idle && b.idle ? 2 : NEG;
    return a.d === b.d ? 3 : 1;
  }
  var D = [], B = [], i, j;
  for (i = 0; i <= n; i++) { D.push(new Float64Array(m + 1)); B.push(new Int8Array(m + 1)); }
  for (i = 1; i <= n; i++) { D[i][0] = i * GAP; B[i][0] = 1; }
  for (j = 1; j <= m; j++) { D[0][j] = j * GAP; B[0][j] = 2; }
  for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
    var s = s0(en[i - 1], sc[j - 1]), best = s > NEG / 2 ? D[i - 1][j - 1] + s : NEG, b = 0;
    if (D[i - 1][j] + GAP > best) { best = D[i - 1][j] + GAP; b = 1; }
    if (D[i][j - 1] + GAP > best) { best = D[i][j - 1] + GAP; b = 2; }
    D[i][j] = best; B[i][j] = b;
  }
  var map = {}; i = n; j = m;
  while (i > 0 && j > 0) { var bb = B[i][j]; if (bb === 0) { map[i - 1] = j - 1; i--; j--; } else if (bb === 1) i--; else j--; }
  var byA = {}; sc.forEach(function (e, k) { if (e.a && !(e.a in byA)) byA[e.a] = k; });
  en.forEach(function (e, k) { if (map[k] == null && e.a && byA[e.a] != null) map[k] = byA[e.a]; });
  return map;
}

async function api(base, p) {
  var b = new URLSearchParams(Object.assign({ format: 'json', formatversion: '2' }, p));
  var r = await fetch(base + '/api.php', { method: 'POST', body: b }); return r.json();
}
var TRB = '/tr', ENB = '';
async function wikitexts(base, titles) {
  var m = {};
  for (var i = 0; i < titles.length; i += 50) {
    var r = await api(base, { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: titles.slice(i, i + 50).join('|'), redirects: '1' });
    var rd = {}; ((r.query && r.query.redirects) || []).forEach(function (x) { rd[x.to] = x.from; });
    var nm = {}; ((r.query && r.query.normalized) || []).forEach(function (x) { nm[x.to] = x.from; });
    ((r.query && r.query.pages) || []).forEach(function (p) { var k = rd[p.title] || p.title; k = nm[k] || k; m[k] = p.revisions ? p.revisions[0].slots.main.content : ''; });
  }
  return m;
}
async function embedded(base, t) {
  var out = [], cont = {}, n = 0;
  do { var r = await api(base, Object.assign({ action: 'query', list: 'embeddedin', eititle: t, eilimit: '500', einamespace: '0' }, cont)); ((r.query && r.query.embeddedin) || []).forEach(function (x) { out.push(x.title); }); cont = r.continue || null; n++; } while (cont && n < 20);
  return out;
}
async function en2trMap(force) {
  var d = await iget('pages');
  if (d && !force && Date.now() - d.t < 864e5) return d.m;
  var s = log('TR sayfa eşlemesi çekiliyor…'), m = {}, cont = {}, n = 0;
  do {
    var r = await api(TRB, Object.assign({ action: 'query', generator: 'allpages', gapnamespace: '0', gaplimit: '500', gapfilterredir: 'nonredirects', prop: 'langlinks', lllang: 'en', lllimit: '500' }, cont));
    ((r.query && r.query.pages) || []).forEach(function (p) { if (p.langlinks) m[p.langlinks[0].title] = p.title; });
    cont = r.continue || null; n++;
  } while (cont && n < 100);
  await iset('pages', { t: Date.now(), m: m }); s.innerHTML += ' ' + Object.keys(m).length + ' sayfa.';
  return m;
}
async function glossary() {
  try {
    var r = await fetch(mw.util.getUrl(SOZLUK, { action: 'raw' }));
    if (!r.ok) return null;
    var g = {}; (await r.text()).split('\n').forEach(function (l) { if (/^\s*#/.test(l)) return; var m = l.match(/^(.+?) = (.+)$/); if (m) g[m[1].trim().toLowerCase()] = m[2].trim(); });
    return g;
  } catch (e) { return null; }
}

/* ---------- metin yardımcıları ---------- */
function ucf(s) { return s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s; }
function lowTR(s) { return s.toLocaleLowerCase('tr'); }
function sameFirst(a, b) { return a === b || ucf(a) === ucf(b); }
/* özel ad + ilgi eki: Inazuma Serisi'nin, Göçebe Kumpanyası'nın */
function genSuf(name) {
  var v = (lowTR(name).match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0];
  var h = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v];
  return "'" + (/[aeıioöuü]$/i.test(name) ? 'n' : '') + h;
}
/* ek fiil -dır: kılıçtır, yaydır, katalizördür, mızraktır */
function copula(w) {
  var v = (lowTR(w).match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0];
  var h = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[v];
  return (/[çfhkpsşt]$/i.test(w) ? 't' : 'd') + h + 'r';
}
/* belirtme eki (1.3): Kirara → yı, Albedo → yu, Diluc → u (kesme işareti {{'}} ile ayrıca yazılır) */
function accSuf(name) {
  var v = (lowTR(name).match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0];
  var h = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[v];
  return (/[aeıioöuü]$/i.test(name) ? 'y' : '') + h;
}
/* 1.5: okunuşu yazılışından ayrılan adların belirtme eki (TR konaklama sayfalarında elle seçilmiş olanlar) */
var KOKU = { Amber: 'ı', Avare: 'yi', Bennett: 'ı', Candace: 'ı', Charlotte: 'u', Chevreuse: 'ü', Clorinde: 'i', Fischl: 'ı', Jean: 'i',
  Lynette: 'i', Neuvillette: 'i', Noelle: 'i', Prune: 'u', Sandrone: 'u', Shenhe: 'yı', Sigewinne: 'i', Sucrose: 'u', Zibai: 'ı' };
function kAcc(name) { return KOKU[name] || accSuf(name); }
/* sessiz son e gibi okunuşu belirsiz adlar (Nicole): rapora düşer */
function kAccChk(name) { return !KOKU[name] && /[^aeıioöuü]e$/i.test(name); }
/* Türkçe giriş cümlesinin ad + kesme + ek kısmını onarır: '''Durin'''{'}yu elde… → '''Durin'''{{'}}i elde… */
function kIntroFix(l) {
  var m = l.match(/^'''([^']+)'''(\{\{'\}\}|\{'\}|'|’)([a-zçğıöşü]*)(?= elde ettikten)/);
  if (!m) return { l: l };
  var nm = m[1], sep = m[2], suf = m[3];
  var keep = sep === "{{'}}" && /^y?[ıiuü]$/.test(suf) && (suf !== 'yu' || suf === accSuf(nm));
  var w = KOKU[nm] || (keep ? suf : accSuf(nm));
  var nl = "'''" + nm + "'''{{'}}" + w + l.slice(m[0].length);
  return { l: nl, ch: nl !== l ? nm + sep + suf + ' → ' + nm + "{{'}}" + w : null, chk: kAccChk(nm) && !keep, nm: nm };
}
/* oyun metni temizliği */
function gclean(s) {
  return String(s || '').replace(/<color=[^>]*>|<\/color>/gi, '').replace(/\\n/g, '\n')
    .replace(/\{LAYOUT_MOBILE#[^}]*\}\{LAYOUT_PC#([^}]*)\}\{LAYOUT_PS#[^}]*\}/g, '$1')
    .replace(/\{NICKNAME\}/g, '(Gezgin)').replace(/\{M#([^}]*)\}\{F#([^}]*)\}/g, '$1/$2');
}
/* yalın metin: İngilizce mi Türkçe mi diye bakmak için */
function plain(s) {
  return String(s || '').replace(/<!--[\s\S]*?-->/g, ' ').replace(/\[\[(?:File|Dosya|Category|Kategori|[a-z-]{2,5}):[^\]]*\]\]/gi, ' ')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+\s*([^\]]*)\]/g, '$1').replace(/<[^>]+>/g, ' ')
    .replace(/\{\{\s*[^|{}]+/g, ' ').replace(/\|\s*[\w-]+\s*=/g, ' ').replace(/[{}|]/g, ' ').replace(/https?:\S+/g, ' ');
}
var EN_SW = new Set('the of and to is a an in with for that it this will be are on by as from when which its can was has not or at their they his her if after while into only also each per'.split(' '));
var TR_SW = new Set('ve bir bu ile için da de olan olarak daha gibi çok ise ki en her ancak sonra kadar veya göre artırır olur'.split(' '));
function isEng(s) {
  var w = lowTR(plain(s)).match(/[a-zçğıöşüâîû']+/g) || [];
  var e = 0, t = 0;
  w.forEach(function (x) { if (EN_SW.has(x)) e++; if (TR_SW.has(x) || /[çğıöşü]/.test(x)) t++; });
  return e >= 2 && e > t;
}
/* satırlardan biri İngilizce kalmışsa (kısmen çevrilmiş bölümler) */
var EN_SW2 = new Set('all until have been made more than but during before only both every other'.split(' '));
function engLine(s) {
  return s.split('\n').some(function (l) {
    var w = lowTR(plain(l)).match(/[a-zçğıöşüâîû']+/g) || [], e = 0, t = 0;
    w.forEach(function (x) { if (EN_SW.has(x) || EN_SW2.has(x)) e++; if (TR_SW.has(x) || /[çğıöşü]/.test(x)) t++; });
    return (e >= 2 && e > t) || (e >= 1 && t === 0 && w.length >= 4);
  });
}
var ENWORD = /\b(Phase|Full|Weapon|Icon|Visual|Indicator|Stacks?|Passive|Artwork|Wish|Details|Announcement|Ascension|Base|Effect|Activated|Official|of|for|the|and|with)\b/;

/* ---------- vikitext ayrıştırma ---------- */
function hd(l) { var m = l.match(/^(=+)\s*(.*?)\s*\1\s*$/); return m ? { lv: m[1].length, t: m[2] } : null; }
function isMark(l) { return /^\s*(<!--|-->)\s*$/.test(l); }
function isLang(l) { return /^\[\[[a-z]{2,3}(?:-[a-z]+)?:[^\]]+\]\]\s*$/.test(l); }
/* bir şablon bloğunu bul (iç içe {{ }} sayarak) */
function findTpl(text, name) {
  var re = new RegExp('\\{\\{\\s*' + name.replace(/ /g, '[ _]') + '\\s*(?=[|}\\n])', 'i'), m = re.exec(text);
  if (!m) return null;
  var i = m.index, dep = 0;
  for (var j = i; j < text.length - 1; j++) {
    if (text[j] === '{' && text[j + 1] === '{') { dep++; j++; }
    else if (text[j] === '}' && text[j + 1] === '}') { dep--; j++; if (!dep) return { s: i, e: j + 1, t: text.slice(i, j + 1) }; }
  }
  return null;
}
/* çok satırlı şablonun parametreleri (galeri ve iç içe şablon içindeki | işaretlerine dikkat ederek) */
function params(tpl) {
  var body = tpl.replace(/^\{\{[^|\n}]*/, '').replace(/\}\}$/, ''), out = [], cur = null, dep = 0, gal = false;
  body.split('\n').forEach(function (l, i) {
    var m = !gal && dep === 0 ? l.match(/^\s*\|\s*([\w.-]+)\s*=\s?(.*)$/) : null;
    if (m) { cur = { k: m[1], v: m[2] }; out.push(cur); }
    else if (cur) cur.v += '\n' + l;
    else if (l.trim() && i === 0 && /^\s*\|/.test(l)) { /* tek satırlık şablon */ }
    if (/<gallery/i.test(l)) gal = true; if (/<\/gallery>/i.test(l)) gal = false;
    dep += (l.match(/\{\{/g) || []).length - (l.match(/\}\}/g) || []).length; if (dep < 0) dep = 0;
  });
  out.forEach(function (p) { p.v = p.v.replace(/\s+$/, ''); });
  return out;
}
function pget(ps, k) { for (var i = 0; i < ps.length; i++) if (ps[i].k === k) return ps[i].v; return null; }
function phas(ps, k) { return ps.some(function (p) { return p.k === k; }); }
/* ref: biçimi korunacak şablon metni (TR sayfadaki); hizalama ve = sonrası boşluk ondan alınır */
function tplOut(name, ps, ref) {
  var w = 0, sp = ' ', single = false, esp = '';
  ps.forEach(function (p) { if (p.k.length > w) w = p.k.length; });
  if (ref) {
    var cols = [], sps = 0, one = 0, n = 0, e1 = 0, e0 = 0;
    ref.split('\n').forEach(function (l) { var m = l.match(/^\|([\w.-]+)(\s*)=( ?)/); if (m) { cols.push(m[1].length + m[2].length); n++; if (m[3]) sps++; if (m[2].length <= 1) one++; } if (/^\|[\w.-]+\s*= $/.test(l)) e1++; else if (/^\|[\w.-]+\s*=$/.test(l)) e0++; });
    if (e1 > e0) esp = ' ';
    if (n) { var cnt = {}; cols.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); w = +Object.keys(cnt).sort(function (x, y) { return cnt[y] - cnt[x]; })[0] - 1; sp = sps * 2 >= n ? ' ' : ''; single = one === n; }
  }
  return '{{' + name + '\n' + ps.map(function (p) { return '|' + p.k + (single ? ' ' : new Array(Math.max(2, w - p.k.length + 2)).join(' ')) + '=' + (p.v === '' ? esp : sp + p.v); }).join('\n') + '\n}}';
}
/* sayfayı öğelere ayır: ön kısım, başlıklı bölümler, dil bağlantıları */
function parse(text) {
  var pre = [], secs = [], langs = [], cats = [], cur = null, inC = false, l2 = '';
  text.split('\n').forEach(function (l) {
    if (isLang(l)) { langs.push(l.trim()); return; }
    if (/^\s*<!--\s*Lang\s*-->\s*$/i.test(l)) return;
    if (/^\[\[(Kategori|Category):[^\]]+\]\]\s*$/.test(l)) { cats.push(l.trim()); return; }
    var h = hd(l);
    if (h) { if (h.lv <= 2) l2 = h.t; cur = { lv: h.lv, t: h.t, l2: h.lv <= 2 ? h.t : l2, body: [], c: inC }; secs.push(cur); return; }
    if (/^\s*<!--\s*$/.test(l)) inC = true; else if (/^\s*-->\s*$/.test(l)) inC = false;
    (cur ? cur.body : pre).push(l);
  });
  return { pre: pre, secs: secs, langs: langs, cats: cats };
}

/* ---------- başlıklar ---------- */
/* Sayfa Kılavuzları'na ve TR silah sayfalarındaki yerleşik kullanıma göre; * işaretliler öneri */
var HEAD = {
  'Ascensions and Stats': 'Yükseltmeler ve istatistikler', 'Ascensions': 'Yükseltmeler ve istatistikler', 'Description': 'Açıklama', 'Lore': 'Hikâye',
  'Gallery': 'Galeri', 'Availability': 'Elde edilebilirlik', 'Weapon Event Wishes': 'Silah etkinliği dilekleri', 'Chronicled Wishes': 'Nostaljik dilekler',
  'Trivia': 'Eğlenceli bilgiler', 'Other Languages': 'Diğer diller', 'Change History': 'Güncelleme geçmişi', 'References': 'Kaynakça', 'Navigation': 'Gezinti',
  'Gameplay Notes': 'Oynanış notları', 'Gameplay Note': 'Oynanış notları', 'Preview': 'Ön izleme', 'Recipe': 'Tarif', 'Refinement': 'Saflaştırma',
  'Etymology': 'Etimoloji', 'Notes': 'Notlar', 'Translation Notes': 'Çeviri notları', 'Video Guides': 'Video rehberler',
  "Paimon's Bargains": "Paimon'un Dükkanı", "Paimon's Bargain": "Paimon'un Dükkanı", 'Shop Availability': 'Dükkân*', 'Animations': 'Animasyonlar',
  'Known Issues': 'Bilinen sorunlar*', 'Archive Entry': 'Arşiv kaydı*', 'Tutorial': 'Eğitim*', 'Event Wishes': 'Etkinlik dilekleri', 'Wishes': 'Dilekler',
  /* yadigar */
  'See Also': 'Bakınız', 'Dropped By': 'Düşenler', 'How to Obtain': 'Nasıl elde edilir?',
  /* kitap */
  'Text': 'Metin', 'Hilichurlian Translation': 'Dağ Yabanisi Dili çevirisi', '1st Poem': 'İlk şiir', 'Book Locations': 'Kitap konumları*', 'Locations': 'Konumlar*',
  'Map': 'Harita*', 'Context': 'Bağlam*'
};
/* TR sayfalarda görülen eski/alternatif başlıklar → EN anahtar */
var ALIAS = { 'Kaynaklar': 'References', 'Referanslar': 'References', 'Önizleme': 'Preview', 'Hikaye': 'Lore', 'Bulunabilirlik': 'Availability',
  'Silah etkinlik dilekleri': 'Weapon Event Wishes', 'Video anlatımlar': 'Video Guides', 'Mağaza': 'Shop Availability', 'Dükkan': 'Shop Availability',
  'Dükkan Elde Edilebilirliği': 'Shop Availability', 'Nostaljik Dilek': 'Chronicled Wishes', 'Nasıl elde edilir': 'How to Obtain',
  'Etkinlik dilekleri': 'Weapon Event Wishes' /* silah sayfalarında eski adı */ };
/* numaralı başlıklar: Vol. 1 → Cilt 1, Page #1 → Sayfa 1 */
function numHead(t) { var m = t.match(/^Vol\.?\s*(\d+)$/i); if (m) return 'Cilt ' + m[1]; m = t.match(/^Page #?\s*(\d+)$/); if (m) return 'Sayfa ' + m[1]; return null; }
/* şablonla dolan, çevrilecek düzyazı içermeyen bölümler: İngilizce sayılmaz */
var NOFLAG = /^(Ascensions and Stats|Ascensions|Recipe|Availability|Weapon Event Wishes|Chronicled Wishes|Event Wishes|Wishes|Lightrace Wishes|Change History|Navigation|References|Refinement|Video Guides|Lore|See Also|Dropped By|Map)$/;
/* yadigar parça türleri (Şablon:Artifact Infobox piece) */
var PIECE = { 'Flower of Life': 'Yaşam Çiçeği', 'Plume of Death': 'Ölüm Tüyü', 'Sands of Eon': 'Kadim Kum Taneleri', 'Goblet of Eonothem': 'Eonotem Kadehi', 'Circlet of Logos': 'Logos Tacı' };
/* galeri ve infobox görsel altyazıları; vikideki yerleşik karşılıklar bunlara eklenir */
var CAP = { 'Base': 'Temel', '2nd Ascension': '2. Yükseltme', 'Full Weapon': 'Tam silah', 'Full Weapon - Base': 'Tam silah - Temel',
  'Full Weapon - 2nd Ascension': 'Tam silah - 2. yükseltme kademesi', '2nd Ascension Phase Full Weapon': 'Tam silah - 2. yükseltme kademesi',
  'Multi-Wish Artwork': 'Çoklu dilek çizimi', 'Weapon Details Announcement': 'Silah detayları duyurusu' };
/* şablonların tanıdığı değerler (Şablon:Weapon Infobox) */
var TYPE = { Sword: 'Kılıç', Bow: 'Yay', Catalyst: 'Katalizör', Claymore: 'Çift elli kılıç', Polearm: 'Mızrak' };
var OBTAIN = { 'Wishes': 'Dilekler', 'Weapon Event Wishes': 'Silah Etkinliği Dileği', 'Events': 'Etkinlikler' };
var STAT = { 'ATK': 'Saldırı', 'CRIT DMG': 'Kritik Hasar', 'CRIT Rate': 'Kritik Oranı', 'HP': 'Can', 'Energy Recharge': 'Enerji Yüklemesi',
  'Elemental Mastery': 'Element Ustalığı', 'Physical DMG Bonus': 'Fiziksel Hasar Bonusu', 'DEF': 'Savunma' };
var SUB = { Story: 'Hikâye', Gallery: 'Galeri', Profile: 'Profil', 'Voice-Overs': 'Replikler', Companion: 'Konaklama' };

var IBS = ['Weapon Infobox', 'Artifact Set Infobox', 'Artifact Infobox', 'Book Collection Infobox', 'Book Infobox'];
/* vikideki TR silah, yadigar ve kitap sayfalarından öğrenilen karşılıklar (1 gün önbellek) */
async function learnMem(force) {
  var d = await iget('sayfaMem');
  if (d && d.v === 2 && !force && Date.now() - d.t < 864e5) return d;
  var s = log('Vikideki yerleşik karşılıklar toplanıyor…');
  var titles = [];
  for (var ti = 0; ti < IBS.length; ti++) titles = titles.concat(await embedded(TRB, 'Şablon:' + IBS[ti]));
  var trT = await wikitexts(TRB, titles.filter(function (x, i) { return titles.indexOf(x) === i; }));
  var pairs = [];
  for (var k in trT) { var m = trT[k].match(/\|\s*engname\s*=\s*([^\n|]+)/) || trT[k].match(/\[\[en:([^\]]+)\]\]/); if (m) pairs.push([trT[k], m[1].trim()]); }
  var enT = await wikitexts(ENB, pairs.map(function (p) { return p[1]; }));
  var caps = {}, prm = {}, heads = {};
  function add(o, a, b) { if (!a || !b || a === b) return; var x = o[a] || (o[a] = {}); x[b] = (x[b] || 0) + 1; }
  function gcaps(t) { var m = {}; (t.match(/<gallery[^>]*>[\s\S]*?<\/gallery>/gi) || []).forEach(function (g) { g.split('\n').forEach(function (l) { var i = l.indexOf('|'); if (i < 0 || /gallery/.test(l)) return; m[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }); }); return m; }
  function urlTxt(c) { var m = c.match(/^\[https?:\S+\s+([^\]]+)\]$/); return m ? m[1] : c; }
  pairs.forEach(function (p) {
    var et = enT[p[1]]; if (!et) return;
    var a = gcaps(et), b = gcaps(p[0]);
    for (var f in a) if (f in b) add(caps, urlTxt(a[f]), urlTxt(b[f]));
    IBS.forEach(function (n) {
      var ia = findTpl(et, n), ib = findTpl(p[0], n);
      if (ia && ib) { var pa = params(ia.t), pb = params(ib.t); pa.forEach(function (x) { if (/^(series|eff_att\d+|type)$/.test(x.k)) add(prm, x.v, pget(pb, x.k)); }); }
    });
    var ha = (et.match(/^(=+)[^=\n]+\1\s*$/gm) || []).map(function (h) { return hd(h).t; }), hb = (p[0].match(/^(=+)[^=\n]+\1\s*$/gm) || []).map(function (h) { return hd(h).t; });
    if (ha.length === hb.length) ha.forEach(function (h, i) { add(heads, h, hb[i]); });
  });
  function best(o, minN) { var r = {}; for (var a in o) { var e = Object.keys(o[a]).sort(function (x, y) { return o[a][y] - o[a][x]; }); var b = e.filter(function (x) { return !ENWORD.test(x) && !/\[\[|\{\{|<|=/.test(x); })[0]; if (b && o[a][b] >= minN) r[a] = b; } return r; }
  d = { t: Date.now(), v: 2, caps: best(caps, 2), prm: best(prm, 2), heads: best(heads, 3) };
  await iset('sayfaMem', d); s.innerHTML += ' ' + pairs.length + ' sayfa.';
  return d;
}

/* ---------- konaklama sayfaları (1.3) ---------- */
var KHEAD = { 'Favorite Furnishing Sets': 'Favori dekorasyon setleri', 'Idle Quotes': 'Boş durma sözleri', 'Dialogue': 'Sohbet', 'Special Dialogue': 'Özel konuşma',
  'Change History': 'Güncelleme geçmişi', 'Navigation': 'Gezinti', 'Trivia': 'Eğlenceli bilgiler', 'Notes': 'Notlar', 'References': 'Kaynakça' };
/* Arkadaşlık Sv. 4'te, 7'de: sayının okunuşuna göre bulunma eki */
function numLoc(n) { var d = String(n).slice(-1), s2 = String(n).slice(-2); if (s2 === '10' || s2 === '30' || s2 === '90') return "'da"; if (s2 === '20' || s2 === '50' || s2 === '70' || s2 === '80') return "'de"; return { '0': "'da", '1': "'de", '2': "'de", '3': "'te", '4': "'te", '5': "'te", '6': "'da", '7': "'de", '8': "'de", '9': "'da" }[d]; }
/* 1.6: EN'de adı değişmiş, TR'de eski adıyla duran şablonlar (EN adı → TR şablon adı) */
var KTPL = { 'Companion Favor Table': 'Companion Favors Table' };
function kTpl(s, R) {
  Object.keys(KTPL).forEach(function (en) {
    var re = new RegExp('\\{\\{\\s*' + en.replace(/ /g, '[ _]') + '\\s*(?=[|}\\n])', 'gi');
    if (re.test(s)) { s = s.replace(re, '{{' + KTPL[en]); R.done.push('Şablon adı TR\'ye göre yazıldı: ' + en + ' → ' + KTPL[en]); }
  });
  return s;
}
/* EN vikitext satırını oyun metniyle karşılaştırılabilir hâle getirir */
function kPrep(s) {
  var p; do { p = s; s = s.replace(/\{\{\s*MC\s*\|\s*m\s*=\s*([^|{}]*?)\s*\|\s*f\s*=\s*([^|{}]*?)\s*\}\}/gi, '{M#$1}{F#$2}').replace(/\{\{\s*MC\s*\|\s*f\s*=\s*([^|{}]*?)\s*\|\s*m\s*=\s*([^|{}]*?)\s*\}\}/gi, '{M#$2}{F#$1}'); } while (p !== s);
  return s.replace(/\{\{\s*[Tt]raveler\s*\}\}/g, '{NICKNAME}').replace(/\{\{\s*(?:Color|w)\s*\|(?:[^|{}]*\|)?([^|{}]*)\}\}/gi, '$1')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'''?/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '').replace(/<!--[\s\S]*?-->/g, '');
}
function kNorm(s) {
  return String(s || '').replace(/^#/, '').replace(/\\n/g, ' ').replace(/<[^>]+>/g, '')
    .replace(/\{M#([^}]*)\}\{F#([^}]*)\}/g, '$1|$2').replace(/\{F#([^}]*)\}\{M#([^}]*)\}/g, '$2|$1').replace(/\{NICKNAME\}/g, '@t')
    .replace(/&nbsp;| /g, ' ').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;|…/g, '...').replace(/&quot;|[“”]/g, '"')
    .replace(/&#0?39;|&apos;|[’‘]/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().toLowerCase();
}
async function konaklama() {
  var text = getText(), ORIG = text;
  var R = { done: [], eng: [], unresolved: {}, flags: [], game: 0, kept: 0, sacc: 0, amb: [] };
  var base = PAGE.replace(/\/Konaklama$/, '');
  var enTitle = ((text.match(/\|\s*engname\s*=\s*([^\n|]+)/) || [])[1] || (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
  if (!enTitle) {
    var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE + '|' + base });
    ((ll.query && ll.query.pages) || []).forEach(function (p) { if (!p.langlinks) return; if (p.title === PAGE) enTitle = p.langlinks[0].title; else if (!enTitle) enTitle = p.langlinks[0].title + '/Companion'; });
  }
  if (!enTitle) { log('<b style="color:#c00">EN sayfa bulunamadı.</b> Sayfaya <code>|engname = X/Companion</code> ya da <code>[[en:…]]</code> ekleyip yeniden çalıştır.'); return; }
  var er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı:</b> ' + esc(enTitle)); return; }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content;
  log('EN sayfa: <i>' + esc(enTitle) + '</i> · tür: <b>konaklama</b>');

  var G = await gameData(false), M = await en2trMap(false), GL = await glossary();
  if (!GL) log('<span style="color:#a60">Sözlük sayfası (' + esc(SOZLUK) + ') bulunamadı; yalnızca TR sayfalar ve TextMap kullanılıyor.</span>');
  function gl(s) { return GL && s ? GL[s.toLowerCase()] : null; }
  function tmn(s) { var v = s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }
  function target(t) { t = ucf(String(t).replace(/_/g, ' ').trim()); return M[t] || gl(t) || tmn(t) || null; }

  /* oyun metni dizini: normalize EN metin → hash'ler */
  var s0 = log('Diyalog dizini kuruluyor…');
  var EN = await tm('EN'), TRM = await tm('TR'), IDX = new Map();
  for (var h in EN) { var v = EN[h]; if (!v || v.length > 1200) continue; var k = kNorm(v); if (!k) continue; var a = IDX.get(k); if (a) a.push(h); else IDX.set(k, [h]); }
  /* karakterin kendi konuşma dosyaları: aynı metin birden çok yerde geçiyorsa bunlar seçilir.
     Not (9 Kas): depodaki Talk dosyalarının metin hash'leri şu an TextMap anahtarlarıyla eşleşmiyor; bu küme boş kalırsa
     aynı metnin birden çok Türkçesi olan satırlar raporlanır. */
  var S = new Set(), furn = ((enText.match(/\|\s*id\s*=\s*(\d+)/) || text.match(/\|\s*id\s*=\s*(\d+)/) || [])[1]) || '';
  try {
    var HN = await jget('ExcelBinOutput/HomeWorldNPCExcelConfigData.json'), HE = await jget('ExcelBinOutput/HomeWorldEventExcelConfigData.json');
    var npc = HN.filter(function (x) { return String(x.furnitureID) === furn; })[0];
    if (npc) {
      var ids = [], pre = Math.floor(((npc.talkIDs || [])[0] || 0) / 100);
      HE.forEach(function (e) { if (e.avatarID === npc.avatarID) ids.push(e.talkID); });
      (npc.talkIDs || []).forEach(function (t) { if (ids.indexOf(t) < 0) ids.push(t); });
      var grab = async function (id) { try { var r = await fetch(GH + 'BinOutput/Talk/Npc/' + id + '.json'); if (!r.ok) return false; ((await r.text()).match(/\b\d{6,10}\b/g) || []).forEach(function (x) { if (EN[x]) S.add(x); }); return true; } catch (e) { return false; } };
      await Promise.all(ids.map(grab));
      if (pre && S.size) { var miss = 0; for (var i = 1; i <= 60 && miss < 5; i++) { var id = pre * 100 + i; if (ids.indexOf(id) >= 0) { miss = 0; continue; } if (await grab(id)) miss = 0; else miss++; } }
    } else R.flags.push('Konaklama kaydı (id ' + esc(furn || 'yok') + ') oyun verisinde bulunamadı; satırlar TextMap\'in genelinden eşlendi.');
  } catch (e) { R.flags.push('Konuşma dosyaları okunamadı: ' + esc(e.message || e)); }
  s0.innerHTML += ' ' + S.size + ' satır karakterin konuşmalarından.';
  function pick(enBody) {
    var hs = IDX.get(kNorm(kPrep(enBody))); if (!hs) return null;
    var own = hs.filter(function (x) { return S.has(x) && TRM[x]; });
    if (own.length) return TRM[own[0]];
    var c = {}; hs.forEach(function (x) { var t = TRM[x]; if (t) c[t] = (c[t] || 0) + 1; });
    var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
    if (ks.length > 1) R.amb.push(plain(enBody).trim().slice(0, 60) + ' → ' + ks.length + ' karşılık (' + ks.slice(0, 3).map(function (x) { return fmt(x, false).slice(0, 30); }).join(' / ') + ')');
    return ks[0] || null;
  }
  function fmt(tr, mc) {
    var s = String(tr).replace(/^#/, '');
    if (mc) s = s.replace(/\{M#([^}]*)\}\{F#([^}]*)\}/g, '{{MC|m=$1|f=$2}}').replace(/\{F#([^}]*)\}\{M#([^}]*)\}/g, '{{MC|m=$2|f=$1}}');
    return gclean(s).replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* TR sayfadan korunacaklar: ses dosyasına göre satırlar, bölüm içi sırasıyla etiketler, başlıklar */
  var trByAudio = {}, trSemi = {}, trHeads = [], sec = '';
  text.split('\n').forEach(function (l) {
    var h0 = hd(l); if (h0) { trHeads.push(h0); sec = 'h' + trHeads.length; return; }
    var a = l.match(/\{\{A\|([^}]+)\}\}/); if (a) { var m = l.match(/^(:+(?:\s*\{\{(?:A|DIcon)(?:\|[^{}]*)?\}\})*)\s*(?:'''[^']+?:'''\s*)?(.*)$/); if (m) trByAudio[a[1].trim()] = m[2]; }
    if (/^;/.test(l)) (trSemi[sec] = trSemi[sec] || []).push(l);
  });

  var out = [], ib = findTpl(enText, 'Furnishing Infobox'), ibT = findTpl(text, 'Furnishing Infobox');
  if (!ib) { log('<b style="color:#c00">EN sayfada {{Furnishing Infobox}} yok.</b>'); return; }
  var lines = enText.slice(ib.e).split('\n');

  /* 1.4: kaydedilmiş Saccharose metni → EN satır numarası başına Türkçe satır */
  var SKEY = 'saccK:' + enTitle, SK = await iget(SKEY), SMAP = {};
  if (SK && SK.list && SK.list.length) {
    var enE = [], enLi = [];
    lines.forEach(function (l, i) { var t = l.trim(); if (!/^:/.test(t)) return; var e = kEntry(t); if (!e || !e.tx || !/[A-Za-z]/.test(plain(e.tx))) return; enE.push(e); enLi.push(i); });
    var am = alignK(enE, SK.list), nA = 0, nAll = 0;
    for (var ak in am) { SMAP[enLi[ak]] = SK.list[am[ak]].tx; nA++; }
    enE.forEach(function (e) { if (!e.idle) nAll++; });
    if (nA < nAll) R.flags.push('Saccharose metni EN\'deki ' + nAll + ' diyalog satırının ' + nA + ' tanesiyle eşleşti; kalanlar TextMap\'e ya da TR sayfaya bakıldı.');
  }

  /* ön kısım: başlık şablonu ve {{Geridön}} */
  enText.slice(0, ib.s).split('\n').forEach(function (l) { if (!l.trim()) return; out.push(/^\{\{\s*Character Tabs\s*\}\}$/.test(l.trim()) ? '{{KarakterBaşlığı}}' : l); });
  var trPre = ibT ? text.slice(0, ibT.s) : '';
  trPre.split('\n').forEach(function (l) { if (/\{\{\s*Geridön/.test(l)) out.splice(out[0] === '{{KarakterBaşlığı}}' ? 1 : 0, 0, l); });
  /* infobox */
  var PE = params(ib.t), PT = ibT ? params(ibT.t) : [], ps = [];
  PE.forEach(function (p) {
    var k = p.k, v = p.v, tv = pget(PT, k);
    if (k === 'engname') return;
    if (k === 'title') v = base;
    else if (k === 'id' && !v.trim() && tv && tv.trim()) v = tv;
    else if (k === 'image' && tv && tv.trim()) v = tv;
    else if (k === 'description') v = tv && tv.trim() && tv.trim() !== v.trim() ? tv : (v.trim() === 'Character In-Residence' ? 'Misafir Karakter' : v);
    ps.push({ k: k, v: v });
    if (k === 'id') ps.push({ k: 'engname', v: enTitle });
  });
  if (!phas(ps, 'engname')) ps.splice(0, 0, { k: 'engname', v: enTitle });
  PT.forEach(function (p) { if (!phas(ps, p.k)) { ps.push(p); R.done.push('TR infobox\'taki ek alan korundu: ' + p.k); } });
  out.push(tplOut('Furnishing Infobox', ps, ibT ? ibT.t : null));

  /* gövde */
  var trIntro = (ibT ? text.slice(ibT.e) : text).split('\n').filter(function (l) { return /^'''/.test(l); })[0];
  var hn = 0, semiN = {}, csec = '', lead = true;
  for (var li = 0; li < lines.length; li++) {
    var l = lines[li], t = l.trim(), m;
    /* 1.5: infobox'ın }} satırıyla giriş cümlesi arasında boş satır bırakılmaz */
    if (lead) { if (!t) continue; lead = false; }
    if (isLang(t) || /^\[\[(Category|Kategori):/.test(t) || /^<!--\s*Lang\s*-->$/i.test(t)) continue;
    if (/^'''/.test(t)) {
      if (trIntro && !isEng(trIntro)) {
        var fx = kIntroFix(trIntro);
        if (fx.ch) R.done.push('Giriş cümlesi onarıldı: ' + fx.ch);
        if (fx.chk) R.flags.push('Belirtme eki yazılışa göre konuldu (' + fx.nm + "{{'}}" + kAcc(fx.nm) + '); okunuşa göre denetle.');
        out.push(fx.l); continue;
      }
      m = t.match(/^'''[^']+''' can be invited as a Companion into (?:the player's|your) \[\[Serenitea Pot\]\] after (obtaining (?:him|her|them|<!--[^>]*-->) and )?completing the (?:World Quest ''\[\[([^\]|]+)(?:\|[^\]]*)?\]\]''|\{\{Quest\|([^}|]+)\}\})\.\s*(.*)$/);
      if (!m) { out.push(l); R.eng.push('Giriş cümlesi'); continue; }
      var q = (m[2] || m[3]).trim(), qt = target(q); if (!qt) { qt = q; R.unresolved[q + ' (görev)'] = 1; }
      var sp = M['Serenitea Pot'] || 'Dinginçay Çaydanlığı', spl = '[[' + sp + ']]' + (/Çaydanlığı$/.test(sp) ? "'na" : "'na");
      var nm = "'''" + base + "'''";
      var s1 = m[1] ? nm + "{{'}}" + kAcc(base) + ' elde ettikten ve {{Quest|' + qt + '}} dünya görevini tamamladıktan sonra ' + spl + ' yoldaş olarak davet edilebilir.'
                    : nm + ', {{Quest|' + qt + '}} dünya görevini tamamladıktan sonra ' + spl + ' yoldaş olarak davet edilebilir.';
      if (m[4]) { s1 += ' ' + m[4]; R.eng.push('Giriş cümlesinin devamı'); }
      out.push(s1); R.done.push('Giriş cümlesi kuruldu (belirtme eki: ' + base + "'" + kAcc(base) + ')');
      if (m[1] && kAccChk(base)) R.flags.push('Belirtme eki yazılışa göre konuldu (' + base + "{{'}}" + kAcc(base) + '); okunuşa göre denetle.');
      continue;
    }
    var h0 = hd(t);
    if (h0) {
      hn++; csec = 'h' + hn;
      var th = KHEAD[h0.t] || tmn(h0.t) || gl(h0.t) || M[h0.t];
      if (!th) { var t0 = trHeads[hn - 1]; if (t0 && t0.lv === h0.lv && !isEng(t0.t) && t0.t !== h0.t) th = t0.t; }
      if (!th) { th = h0.t; R.unresolved[h0.t + ' (başlık)'] = 1; }
      var eq = new Array(h0.lv + 1).join('=');
      out.push(eq + th + eq); continue;
    }
    if (/^\{\{\s*Dialogue Start\s*\}\}$/i.test(t)) { out.push('{{Dialogue start}}'); continue; }
    if (/^\{\{\s*Dialogue End\s*\}\}$/i.test(t)) { out.push('{{Dialogue end}}'); continue; }
    if (/^;/.test(t)) {
      semiN[csec] = (semiN[csec] || 0) + 1;
      var lab = null;
      if (/^;\(When the player is nearby\)$/i.test(t)) { lab = ';(Oyuncu yakındayken)'; while (out.length && !out[out.length - 1].trim()) out.pop(); }
      else if ((m = t.match(/^;(?:<nowiki>)?\(Between (\d{1,2}:\d\d) and (\d{1,2}:\d\d)\)(?:<\/nowiki>)?$/i))) lab = ';<nowiki>(' + m[1] + ' ve ' + m[2] + ' arasında)</nowiki>';
      else if ((m = t.match(/^;\(Unlocks at Friendship Level (\d+)\)$/i))) lab = ';(Arkadaşlık Sv. ' + m[1] + numLoc(m[1]) + ' açılır)';
      else if (/^;\{\{[^{}]*\}\}$/.test(t)) lab = l;
      else { var tl = (trSemi[csec] || [])[semiN[csec] - 1]; if (tl && !isEng(tl) && tl !== t) { lab = tl; R.kept++; } else { lab = l; R.eng.push('Etiket: ' + t.slice(1, 60)); } }
      out.push(lab); continue;
    }
    if (/^:/.test(t)) {
      m = t.match(/^(:+(?:\s*\{\{(?:A|DIcon)(?:\|[^{}]*)?\}\})*)\s*(?:'''([^']+?):'''\s*)?(.*)$/);
      var pfx = m[1], spk = m[2], body = m[3];
      var gap = /\}\}$/.test(pfx) ? ' ' : '';
      if (spk) { var st = spk === 'Traveler' ? 'Gezgin' : (target(spk) || spk); spk = gap + "'''" + st + ":''' "; } else spk = body ? gap : '';
      if (!body || !/[A-Za-z]/.test(plain(body))) { out.push(t); continue; }
      if (SMAP[li] != null) { out.push(pfx + spk + SMAP[li]); R.sacc++; continue; }
      var trl = pick(body);
      if (trl) { out.push(pfx + spk + fmt(trl, /\{\{\s*MC\s*\|/i.test(body))); R.game++; continue; }
      var au = t.match(/\{\{A\|([^}]+)\}\}/), keep = au && trByAudio[au[1].trim()];
      if (keep && !isEng(keep)) { out.push(pfx + spk + keep); R.kept++; continue; }
      out.push(t); R.eng.push(plain(body).trim().slice(0, 70)); continue;
    }
    out.push(l);
    if (t && !/^[{<|}!]/.test(t) && isEng(t)) R.eng.push(t.slice(0, 70));
  }
  /* kategoriler ve dil bağlantıları */
  while (out.length && !out[out.length - 1].trim()) out.pop();
  var cats = text.split('\n').filter(function (l) { return /^\[\[(Kategori|Category):[^\]]+\]\]\s*$/.test(l); });
  if (cats.length) { out.push(''); out.push.apply(out, cats); }
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  var res = kTpl(out.join('\n').replace(/\n{3,}/g, '\n\n'), R);
  setText(res);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (konaklama): EN sayfayla eşitleme, oyun içi diyaloglar'; }

  /* rapor */
  var un = Object.keys(R.unresolved);
  log('<hr><b>Oyundaki Türkçe metinle kurulan satır:</b> ' + R.game + (R.sacc ? ' · Saccharose metninden: ' + R.sacc : '') + (R.kept ? ' · TR sayfadan korunan: ' + R.kept : ''));
  if (R.done.length) log(R.done.map(esc).join('<br>'));
  if (R.eng.length) log('<b>İngilizce kalan satırlar (' + R.eng.length + ')</b> — oyun verisinde bulunamadı, elle çevrilecek:<br>' + R.eng.slice(0, 40).map(esc).join('<br>') + (R.eng.length > 40 ? '<br>…' : ''));
  if (R.amb.length) log('<b>Oyunda birden çok Türkçesi olan satırlar (' + R.amb.length + ')</b> — en sık olanı yazıldı, oyundakiyle karşılaştır:<br>' + R.amb.map(esc).join('<br>'));
  if (un.length) log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>'));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!R.eng.length && !un.length) log('<b style="color:#2f8f6f">Sayfada İngilizce kalan satır ya da eksik terim yok.</b> Farkı denetledikten sonra {{Geridön}}\'ü kaldırabilirsin.');

  /* --- Saccharose kutusu (1.4): depoda olmayan yoldaş diyalogları --- */
  if (!TEST && (R.eng.length || SK)) {
    var sName = enTitle.replace(/\/Companion$/, '').replace(/ /g, '_');
    log('<hr><b>Saccharose metni</b> — <a href="https://saccharose.wiki/genshin/character/companion-dialogue/' + encodeURIComponent(sName) + '" target="_blank" rel="noopener">karakterin Saccharose sayfasını aç</a> (Output Language: Turkish). '
      + 'Diyalog kutularının hepsini (Sohbet ve Özel konuşma) sırasıyla kopyalayıp art arda buraya yapıştır; ilk kutudaki "Copy All" bağlı konuşmaları birlikte kopyalar. '
      + 'Boş durma sözleri Saccharose\'da yok; onlar İngilizce kalır.'
      + '<br><textarea id="so-ksacc" style="width:100%;height:90px;font:12px monospace;box-sizing:border-box"></textarea>'
      + '<br><button type="button" id="so-ksacc-go">Kaydet ve yeniden çalıştır</button>'
      + (SK ? ' <button type="button" id="so-ksacc-del">Kayıtlı metni sil</button> <span style="color:#777">Kayıtlı: ' + SK.list.length + ' satır</span>' : ''));
    P.querySelector('#so-ksacc-go').onclick = async function () {
      var list = parseSaccK(P.querySelector('#so-ksacc').value);
      if (!list.length) { alert('Metinde ":" ile başlayan diyalog satırı bulunamadı. Saccharose kutularındaki vikimetni kopyaladığından emin ol.'); return; }
      if (!list.some(function (e) { return e.a; })) { alert('Metinde ses dosyası ({{A|…}}) bulunamadı; eşleme için seslendirilmiş satırlar gerekiyor.'); return; }
      await iset(SKEY, { t: Date.now(), list: list }); setText(ORIG); P.remove(); rerun();
    };
    var kd = P.querySelector('#so-ksacc-del'); if (kd) kd.onclick = async function () { await idel(SKEY); setText(ORIG); P.remove(); rerun(); };
  }
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button> <button id="so-ref">Veriyi yenile</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
    P.querySelector('#so-ref').onclick = async function () { await dataVer(true); await idel('tmEN'); await idel('tmTR'); TMC = {}; await gameData(true); await en2trMap(true); log('Veri yenilendi; aracı yeniden çalıştır.'); };
  }
  window.sayfaOnariciRapor = R;
  if (TEST) TEST.R = R;
}

/* ---------- Giyinme Odası sayfaları (1.8) ---------- */
/* EN X/Dressing Room sayfalarının tamamı aynı kalıpta (123 sayfa, 24 Kas): giriş cümlesi, giysi ve yankı listeleri,
   Change History, {{Character Navbox|Dressing Room}}. TR'deki 119 sayfanın düzeni bunu izliyor; farklar aşağıda onarılır. */
var GHEAD = { 'List of Character Outfits': 'Karakter giysileri listesi', 'List of Echoes': 'Yankı listesi', 'Change History': 'Güncelleme geçmişi',
  'Navigation': 'Gezinti', 'Trivia': 'Eğlenceli bilgiler', 'Notes': 'Notlar', 'References': 'Kaynakça' };
/* ilgi eki okunuşa göre: KOKU'daki belirtme ekinden türetilir (Amber'ın, Charlotte'un, Avare'nin), yoksa yazılışa göre */
function kGen(name) { var a = KOKU[name]; return a ? "'" + a.replace(/^y/, 'n') + 'n' : genSuf(name); }
async function giyinme() {
  var text = getText(), ORIG = text, R = { done: [], eng: [], flags: [], moved: [] };
  var base = PAGE.replace(/\/Giyinme Odası$/, '');
  var enTitle = ((text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
  if (!enTitle) {
    var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE + '|' + base });
    ((ll.query && ll.query.pages) || []).forEach(function (p) { if (!p.langlinks) return; if (p.title === PAGE) enTitle = p.langlinks[0].title; else if (!enTitle) enTitle = p.langlinks[0].title + '/Dressing Room'; });
  }
  /* yeni karakterlerde TR ad çoğu zaman EN adla aynıdır (Alyosha, Vesna) */
  if (!enTitle) enTitle = base + '/Dressing Room';
  var er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı:</b> ' + esc(enTitle) + '. Sayfaya <code>[[en:X/Dressing Room]]</code> ekleyip yeniden çalıştır.'); return; }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content;
  log('EN sayfa: <i>' + esc(enTitle) + '</i> · tür: <b>giyinme odası</b>');

  /* TR sayfadan korunacaklar: {{Geridön}}, kategoriler, EN'de karşılığı olmayan bölümler */
  var TRP = parse(text), trHeads = TRP.secs.map(function (s) { return s.t; });
  var out = [], used = {}, hn = 0, enHeads = [];
  text.split('\n').forEach(function (l) { if (/\{\{\s*Geridön/.test(l)) out.push(l); });
  enText.split('\n').forEach(function (l) {
    var t = l.trim(), m;
    if (isLang(t) || /^\[\[(Category|Kategori):/.test(t) || /^<!--\s*Lang\s*-->$/i.test(t)) return;
    /* Gezgin/Giyinme Odası {{KarakterSayfaları}} kullanıyor; TR'deki karakter başlık şablonu korunur */
    if (/^\{\{\s*Character Tabs\s*\}\}$/.test(t)) { out.splice(0, 0, (text.match(/^\{\{\s*Karakter(?:Başlığı|Sayfaları)\s*\}\}/m) || ['{{KarakterBaşlığı}}'])[0]); return; }
    if ((m = t.match(/^Contents of (.+?)(?:'s|')\s+\[\[Dressing Room(?:\|[^\]]*)?\]\]\.?\s*(.*)$/))) {
      var s1 = base + kGen(base) + ' [[Giyinme Odası]]' + genSuf('Giyinme Odası') + ' içeriği.';
      var old = TRP.pre.filter(function (x) { return x.trim() && !/^\s*[{<]/.test(x); })[0];
      if (!old) R.done.push('Giriş cümlesi eklendi');
      else if (old.trim() !== s1) R.done.push('Giriş cümlesi yeniden kuruldu (eski: ' + old.trim().slice(0, 60) + ')');
      if (kAccChk(base)) R.flags.push('İlgi eki yazılışa göre konuldu (' + base + kGen(base) + '); okunuşa göre denetle.');
      if (m[2]) { s1 += ' ' + m[2]; R.eng.push('Giriş cümlesinin devamı'); }
      out.push(s1); return;
    }
    var h = hd(t);
    if (h) {
      hn++; enHeads.push(h.t);
      var th = GHEAD[h.t];
      if (!th) { var t0 = trHeads[hn - 1]; th = t0 && !isEng(t0) && t0 !== h.t ? t0 : h.t; if (th === h.t) R.eng.push('Başlık: ' + h.t); }
      used[th] = 1;
      if (h.t === 'List of Echoes' && trHeads.indexOf(th) < 0) R.done.push('Yankı listesi bölümü eklendi');
      var eq = new Array(h.lv + 1).join('=');
      out.push(eq + th + eq); return;
    }
    if (/^\{\{\s*Character Navbox\s*\|\s*Dressing Room\s*\}\}$/.test(t)) {
      if (!/\{\{\s*Character Navbox\s*\|\s*link type\s*=\s*outfits\s*\}\}/.test(text)) R.done.push('Gezinti: {{Character Navbox|link type=outfits}} (TR şablonu konum parametresini tanımıyor)');
      out.push('{{Character Navbox|link type=outfits}}'); return;
    }
    /* TR'de iki ad da kullanılıyor ({{Change History}} yönlendirme); sayfadaki ad korunur, yeni sayfada EN'deki kalır */
    if (/^\{\{\s*Change History\s*\|/.test(t) && /\{\{\s*Güncelleme geçmişi\s*\|/.test(text)) { out.push(t.replace(/^\{\{\s*Change History/, '{{Güncelleme geçmişi')); return; }
    if ((m = t.match(/^\{\{\s*(Outfits|Echoes) by Category Table\s*\|/))) {
      var tl = (text.match(new RegExp('^\\{\\{\\s*' + m[1] + ' by Category Table\\s*\\|.*$', 'm')) || [])[0];
      if (tl && tl.trim() !== t) R.done.push(m[1] === 'Outfits' ? 'Giysi tablosu EN\'ye göre güncellendi (' + tl.trim() + ' → ' + t + ')' : 'Yankı tablosu EN\'ye göre güncellendi');
      out.push(t); return;
    }
    out.push(l);
    if (t && !/^[{<|}!]/.test(t) && isEng(t)) R.eng.push(t.slice(0, 70));
  });
  /* TR'de olup EN'de olmayan bölümler: Gezinti'nin önüne */
  var orphan = [];
  TRP.secs.forEach(function (s) {
    if (used[s.t] || !s.body.some(function (x) { return x.trim(); })) return;
    var b = s.body.slice(); while (b.length && !b[b.length - 1].trim()) b.pop();
    orphan.push(new Array(s.lv + 1).join('=') + s.t + new Array(s.lv + 1).join('=')); orphan.push.apply(orphan, b); orphan.push('');
    R.moved.push(s.t);
  });
  if (orphan.length) { var at = out.findIndex(function (x) { return /^==\s*Gezinti\s*==\s*$/.test(x); }); if (at < 0) out = out.concat(orphan); else out.splice.apply(out, [at, 0].concat(orphan)); }
  while (out.length && !out[out.length - 1].trim()) out.pop();
  if (TRP.cats.length) { out.push(''); out.push.apply(out, TRP.cats); }
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  var res = out.join('\n').replace(/\n{3,}/g, '\n\n');
  setText(res);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (giyinme odası): EN sayfayla eşitleme'; }

  /* rapor */
  if (res === ORIG) log('<hr><b style="color:#2f8f6f">Sayfa EN ile zaten uyumlu; değişiklik yok.</b>');
  else if (!ORIG.trim()) log('<hr><b>Sayfa EN düzenine göre kuruldu.</b>');
  if (R.done.length) log('<hr><b>Yapılanlar</b><br>' + R.done.map(esc).join('<br>'));
  if (R.eng.length) log('<b>İngilizce kalanlar (' + R.eng.length + ')</b> — elle çevrilecek:<br>' + R.eng.map(esc).join('<br>'));
  if (R.moved.length) log('<b>TR\'de olup EN\'de olmayan bölümler</b> — silinmedi: ' + R.moved.map(esc).join(', '));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
  }
  window.sayfaOnariciRapor = R;
  if (TEST) TEST.R = R;
}

/* ---------- Dilek sayfaları (1.10) ---------- */
/* TR'deki 361 dilek sayfasının (293 tarihli alt sayfa + 68 ana sayfa) düzeni EN ile aynı; başlıklar, {{Wish}} tür değerleri ve
   Özet cümleleri yerleşik kalıplarla çevrilmiş (18 Ara taraması). Adlar: dilek afişleri Sözlük ve TR sayfa eşlemesinden,
   karakter ve silah adları TR sayfa > Sözlük > TextMap'ten. Türkçe olan bölümler korunur. */
var WHEAD = { 'Wish Details': 'Dilek detayları', 'Duration': 'Süre', 'Summary': 'Özet', 'Item Pool': 'Eşya havuzu', 'Change History': 'Güncelleme geçmişi',
  'References': 'Kaynakça', 'Trivia': 'Eğlenceli bilgiler', 'Gallery': 'Galeri', 'History': 'Geçmiş', 'Wish History': 'Dilek geçmişi', 'Other Languages': 'Diğer diller',
  'Navigation': 'Gezinti', 'Rates': 'Oranlar', 'Rules': 'Kurallar', 'Gameplay Notes': 'Oynanış notları', 'Notes': 'Notlar' };
/* TR'de görülen başlık çeşitleri → EN anahtar */
var WALIAS = { 'Dilek ayrıntıları': 'Wish Details', 'Dilek Detayları': 'Wish Details', 'Eşya Havuzu': 'Item Pool' };
/* Şablon:Wish'in #switch anahtarları (type) ve TR ana sayfalarındaki Wish Series Infobox değerleri */
var WTYPE = { 'Character Event': 'Karakter Etkinliği', 'Character Event-2': 'Karakter Etkinliği-2', 'Weapon Event': 'Silah Etkinliği', 'Chronicled': 'Nostaljik',
  "Beginners'": 'Acemi', 'Novice': 'Acemi', 'Standard': 'Standart' };
var WSTYPE = { 'Character Event Wishes': 'Karakter Etkinliği Dilekleri', 'Chronicled Wishes': 'Nostaljik Dilekler', 'Novice': 'Acemi', 'Standard': 'Standart' };
var WPAGE = { 'Character Event Wish': 'Karakter Etkinliği Dileği', 'Character Event Wish-2': 'Karakter Etkinliği Dileği-2', 'Weapon Event Wish': 'Silah Etkinliği Dileği',
  'Chronicled Wish': 'Nostaljik Dilek' };
var ELEM = { Anemo: 'Rüzgar', Hydro: 'Su', Pyro: 'Ateş', Electro: 'Elektrik', Cryo: 'Buz', Geo: 'Toprak', Dendro: 'Doğa' };
/* Sözlük, EN yazımıyla (büyük/küçük harf korunarak) */
async function sozlukCase() {
  try {
    var r = await fetch(mw.util.getUrl(SOZLUK, { action: 'raw' })); if (!r.ok) return {};
    var g = {}; (await r.text()).split('\n').forEach(function (l) { if (/^\s*#/.test(l)) return; var m = l.match(/^(.+?) = (.+)$/); if (m) g[m[1].trim()] = m[2].trim(); });
    return g;
  } catch (e) { return {}; }
}
async function dilek() {
  var text = getText(), ORIG = text, R = { done: [], eng: [], unresolved: {}, flags: [], moved: [] };
  var M = await en2trMap(false), G = await gameData(false), SZ = await sozlukCase(), SZL = {}, k;
  TMC = {};
  for (k in SZ) SZL[k.toLowerCase()] = SZ[k];
  /* ters eşlemeler (TR → EN) ve alt sayfalardan çıkan kök eşlemesi: Ballad in Goblets/2020-09-28 → Kadehlerdeki Şiir/… */
  var REV = {}, ROOT = {};
  for (k in M) if (!(M[k] in REV)) REV[M[k]] = k;
  for (k in M) { var i0 = k.indexOf('/'), j0 = M[k].indexOf('/'); if (i0 > 0 && j0 > 0) { var er = k.slice(0, i0), tr0 = M[k].slice(0, j0); if (!(er in ROOT)) ROOT[er] = tr0; if (!(tr0 in REV)) REV[tr0] = er; } }
  for (k in SZ) if (!(SZ[k] in REV)) REV[SZ[k]] = k;
  function tmn(s) { var v = s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }
  function name(t) { t = String(t || '').trim(); if (!t) return null; if (REV[t]) return t; return M[t] || M[ucf(t)] || SZ[t] || SZL[t.toLowerCase()] || tmn(t) || null; }
  var OLT = {};
  function rootTr(r) { return M[r] || SZ[r] || SZL[r.toLowerCase()] || ROOT[r] || OLT[r] || null; }
  /* dilek sayfa adı: kök çevrilir, tarih/sürüm eki aynen kalır */
  function wtitle(t) {
    t = t.trim(); if (!t) return t;
    if (M[t]) return M[t];
    var i = t.indexOf('/'), r = rootTr(i < 0 ? t : t.slice(0, i));
    if (!r) { R.unresolved[(i < 0 ? t : t.slice(0, i)) + ' (dilek afişi)'] = 1; return t; }
    return r + (i < 0 ? '' : t.slice(i));
  }

  /* --- EN sayfa --- */
  var isSub = PAGE.indexOf('/') > 0, base = isSub ? PAGE.slice(0, PAGE.indexOf('/')) : PAGE, sfx = isSub ? PAGE.slice(PAGE.indexOf('/')) : '';
  var enTitle = ((text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
  if (!enTitle) {
    var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE });
    var lp = ll.query && ll.query.pages && ll.query.pages[0]; enTitle = lp && lp.langlinks ? lp.langlinks[0].title : '';
  }
  if (!enTitle) enTitle = REV[PAGE] || (REV[base] ? REV[base] + sfx : '');
  if (!enTitle) { log('<b style="color:#c00">EN sayfa bulunamadı.</b> Afişin adı Sözlük\'te ya da TR sayfalarda yok. Sayfaya <code>[[en:EN ad' + esc(sfx) + ']]</code> ekleyip yeniden çalıştır.'); return; }
  var er0 = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er0.query.pages[0];
  if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı:</b> ' + esc(enTitle)); return; }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content;
  var IBE = findTpl(enText, 'Wish'), SIBE = findTpl(enText, 'Wish Series Infobox');
  if (!IBE && !SIBE) {
    log('EN sayfa: <i>' + esc(enTitle) + '</i>');
    log('<b style="color:#a60">EN sayfa bir dilek sayfası değil.</b> Boş sayfa yalnız dilek, konaklama ve giyinme odası sayfaları için kurulur.'); return;
  }
  var KD = IBE ? 'dilek (alt sayfa)' : 'dilek serisi';
  log('EN sayfa: <i>' + esc(enTitle) + '</i> · tür: <b>' + KD + '</b>');
  var enRoot = enTitle.split('/')[0], trRoot = base;
  /* TR adı Sözlük'te ve TR sayfalarda olmayan afişler: EN ana sayfasının {{Other Languages}} tr alanı (resmî TR ad) */
  var need = [enRoot];
  if (IBE) params(IBE.t).forEach(function (p) { if (/^(preceding|succeeding|alongside|previous|next)\d*$/.test(p.k)) { var x = p.v.replace(/<!--|-->/g, '').trim().split('/')[0]; if (x) need.push(x); } });
  need = need.filter(function (x, i) { return need.indexOf(x) === i && !rootTr(x); });
  if (need.length) {
    var ot = await wikitexts(ENB, need);
    need.forEach(function (x) { var m = (ot[x] || '').match(/^\|\s*tr\s*=\s*(.+)$/m); if (m && m[1].trim() && !/[{<]/.test(m[1])) { OLT[x] = m[1].trim(); R.flags.push('"' + x + '" için TR ad, EN sayfanın Diğer diller bölümünden alındı: ' + OLT[x] + ' (Sözlük\'e eklenebilir)'); } });
  }
  var want = rootTr(enRoot);
  if (want && want !== base) R.flags.push('Afişin Sözlük/TR\'deki adı "' + want + '", sayfa adı "' + base + '". Sayfa taşınmalı mı?');
  if (!want) R.unresolved[enRoot + ' (dilek afişi)'] = 1;

  /* --- yardımcılar --- */
  function noTpl(s) { var p; do { p = s; s = s.replace(/\{\{[^{}]*\}\}/g, ' '); } while (s !== p); return s; }
  function isLead(x) { return /^(The )?'''/.test(x) || (!/^\s*[{<|*=:;]/.test(x) && x.indexOf("'''") >= 0); }
  function isEngish(v) { return /[a-z]/i.test(v) && !/[çğıöşüİ]/.test(v); }
  function list(s) { return s.split(';').map(function (x) { return x.trim(); }); }
  function mapList(v) {
    var sep = /;\s/.test(v) ? '; ' : ';';
    return list(v).map(function (x) { if (!x) return x; var t = name(x); if (!t) { R.unresolved[x] = 1; return x; } return t; }).join(sep);
  }
  function items(s) {
    s = s.replace(/\{\{Wish Item\|([^{}]*)\}\}/g, function (x, l) { return '{{Wish Item|' + mapList(l) + '}}'; });
    s = s.replace(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g, function (x, t) { var tg = name(t); if (!tg) { R.unresolved[t] = 1; return x; } return '[[' + tg + ']]'; });
    s = s.replace(/\{\{(Anemo|Hydro|Pyro|Electro|Cryo|Geo|Dendro)\}\}/g, function (x, e) { return '{{' + ELEM[e] + '}}'; });
    /* karakter unvanları: "Windborne Bard" → "Rüzgarın Ozanı" */
    s = s.replace(/"([^"\[\]{}]+)"/g, function (x, t) { var tg = SZ[t] || SZL[t.toLowerCase()] || tmn(t); if (!tg) { R.unresolved[t + ' (unvan)'] = 1; return x; } return '"' + tg + '"'; });
    return s;
  }
  function andTr(s) { return s.replace(/,? and /g, ' ve '); }
  function cnt(l) { var w = l.match(/\{\{Wish Item\|([^{}]*)\}\}/); if (w) return list(w[1]).filter(Boolean).length; return (l.match(/\[\[/g) || []).length || 1; }
  function grp(ex, n, kind, l) {
    var pl = cnt(l) > 1, ch = /^character/i.test(kind);
    return (ex ? 'etkinliğe özel ' : '') + n + ' yıldızlı ' + (ch ? (pl ? 'karakterler' : 'karakter') : (pl ? 'silahlar' : 'silah')) + ' ' + andTr(items(l));
  }
  /* Özet bölümünün yerleşik kalıpları (TR alt sayfalarında en çok kullanılan biçimler) */
  function sumLine(l) {
    var t = l.trim(), m;
    if (!t) return l;
    /* yoruma alınmış satır (yaklaşan dileklerde): içi çevrilir */
    if ((m = t.match(/^<!--\s*([\s\S]*?)\s*-->$/)) && !/<!--|-->/.test(m[1])) { var ic = sumLine(m[1]); return ic == null ? null : '<!-- ' + ic + ' -->'; }
    if (/^\*\s*For information about rates, see \[\[Wish(?:\|[^\]]*)?\]\]e?s?\.?$/.test(t)) return '* Oranlar hakkında bilgi için [[' + (name('Wish') || 'Dilek') + ']] makalesine bakınız.';
    if ((m = t.match(/^\*\s*Of the above (characters|weapons), the event-exclusive (?:characters?|weapons?) will not be available in the standard wish "\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\.?"\.?$/))) {
      var c = m[1] === 'characters' ? 'karakterler' : 'silahlar';
      return '* Yukarıdaki ' + c + ' içinde etkinliğe özel olan ' + c + ' "[[' + (name(m[2]) || m[2]) + ']]" standart dileğinde elde edilemez.';
    }
    if ((m = t.match(/^\*\s*(?:In|During) (?:this|the) event(?: wish)?, the (event-exclusive )?(\d)-star (characters?|weapons?) (.+?)(?:,? as well as (?:the )?(event-exclusive )?(\d)-star (characters?|weapons?) (.+?))? will (?:get|receive) a huge drop-rate boost!*$/i))) {
      var s1 = '* Etkinlik süresince, ' + grp(m[1], m[2], m[3], m[4]);
      if (m[8] !== undefined) s1 += ' beraberinde ' + grp(m[5], m[6], m[7], m[8]);
      return s1 + ' elde etme olasılığı büyük oranda artar!';
    }
    if ((m = t.match(/^\*\s*During the event wish, use \[\[Epitomized Path\]\] to chart a course towards a promotional 5-star weapon, such as (.+?) or (.+?)\. For more information on Epitomized Path, go to the Wish screen and select Details in the bottom-left corner\.?$/))) {
      var ip = name('Epitomized Path') || 'İlahi Yol';
      return '* Etkinlik süresince, [[' + ip + ']] kullanarak elde etme olasılığı yüksek olan ' + items(m[1]) + ' veya ' + items(m[2]) + ' arasından seçilmiş olan elde edilebilir. ' + ip + ' hakkında daha fazla bilgi elde etmek için Dilek ekranına git ve sol alt köşedeki Ayrıntılar butonuna tıkla.';
    }
    if (/^\*\s*During this event wish, you can freely select and chart a course towards your chosen boosted 5-star character or weapon amongst all 5-star items in the (?:"[^"]*" |<!--[\s\S]*?-->\s*)?Event Wish of this period!?$/.test(t))
      return '* Etkinlik süresince, bu aşamanın "' + trRoot + '" Etkinlik Dileğindeki elde etme olasılığı yükseltilmiş tüm 5 yıldızlı eşyalar arasından seçtiğin 1 adet 5 yıldızlı karakteri veya silahı almak için bir yol oluşturabilirsin!';
    if ((m = t.match(/^\*\s*During this event wish, (.+) will be available for a limited time\.?$/))) {
      var ok = true, pts = m[1].replace(/,? as well as /, ', ').split(/,\s*(?=the )/).map(function (p) {
        var q = p.trim().match(/^the (event-exclusive )?(\d)-star (characters?|weapons?) (.+)$/); if (!q) { ok = false; return p; } return grp(q[1], q[2], q[3], q[4]);
      });
      if (ok) return '* Etkinlik süresince, ' + pts.join(', ') + ' sınırlı süreliğine elde edilebilecek.';
    }
    if (/^\*\s*All 5-star and 4-star items in this Chronicled Wish:$/.test(t)) return '* Mevcut Nostaljik Dilek etkinliğindeki tüm 5 yıldızlı ve 4 yıldızlı eşyalar:';
    if ((m = t.match(/^\*\*\s*(\d)-Star (Characters?|Weapons?):\s*(.+)$/i))) return '** ' + m[1] + ' Yıldızlı ' + (/^c/i.test(m[2]) ? 'Karakterler' : 'Silahlar') + ': ' + andTr(items(m[3]));
    if (/^\*\s*This is for "Chronicled Wish\."/.test(t)) return '* Bu "Nostaljik Dilek" içindir. Garanti dilek sayısı, yalnızca "Nostaljik Dilek" içerisinde birikir ve diğer türlerdeki dileklerin garanti sayılarından bağımsızdır.';
    if (/^\*\s*For information about Designated Item, Chronicled Path, and rates, see \[\[Chronicled Wish\]\]\.?$/.test(t))
      return '* Belirlenen eşya, Nostaljik Yol ve oranlar hakkında bilgi için [[' + (name('Chronicled Wish') || 'Nostaljik Dilek') + ']] makalesine bakınız.';
    return null;
  }
  function verLink(s) {
    var m = s.match(/\{\{LL\|Version ([^|}]+)(?:\|[^}]*)?\}\}/) || s.match(/\[\[Version ([^\]|]+)(?:\|[^\]]*)?\]\]/);
    if (!m) return null;
    var v = m[1].replace(/"/g, '').trim(), tg = name('Version ' + m[1].trim()) || name('Version ' + v) || 'Sürüm/' + v;
    return '[[' + tg + '|Sürüm ' + v + ']]';
  }
  function typeLink(t) {
    var tg = WPAGE[t] || name(t); if (!tg) { R.unresolved[t] = 1; return null; }
    var d = tg.replace(/-\d+$/, ''), w = d.split(' ').pop();
    return '[[' + tg + '|' + d + copula(w) + ']]';
  }
  /* giriş cümlesi: alt sayfa "X is a [[Tür]] in [[Version N]]."; seri "X is a [[Tür]] with the 5 Star [[Character]] … as the promoted character …"
     ya da "X is a type of [[Chronicled Wish]] themed around [[Bölge]]." */
  function introTr(l) {
    var m, nm = "'''" + trRoot + "'''";
    if ((m = l.match(/^'''.+?''' is an? \[\[([^\]|]+)(?:\|[^\]]*)?\]\] in (.+?)\s*$/))) {
      var vl = verLink(m[2]), tl = typeLink(m[1]); if (!vl || !tl) return null;
      return nm + ' ' + vl + ' dahilinde bir ' + tl + '.';
    }
    if ((m = l.match(/^'''.+?''' is an? \[\[([^\]|]+)(?:\|[^\]]*)?\]\] with the (\d)[ -]Star \[\[Characters?(?:\|[^\]]*)?\]\] (?:"([^"]+)" )?(\{\{Wish Item\|[^{}]+\}\}|\[\[[^\]]+\]\])(?: \(\{\{(\w+)\}\}\))? as the promoted character with an increased chance to be obtained\.\s*$/))) {
      var tl2 = typeLink(m[1]); if (!tl2) return null;
      var ch = items(m[4]), cn = ch.replace(/^\{\{Wish Item\||^\[\[/, '').replace(/\}\}$|\]\]$/, '').split('|')[0];
      var ut = m[3] ? items('"' + m[3] + '"') + ' ' : '', el = m[5] && ELEM[m[5]] ? '{{' + ELEM[m[5]] + '}} ' : '';
      return nm + ' ' + m[2] + ' yıldız ' + el + '[[Karakterler|karakteri]] ' + ut + ch + kGen(cn) + ' elde etme olasılığının büyük oranda arttırıldığı bir ' + tl2 + '.';
    }
    if ((m = l.match(/^'''.+?''' is a type of \[\[([^\]|]+)(?:\|[^\]]*)?\]\] themed around \[\[([^\]|]+)(?:\|[^\]]*)?\]\]\.\s*$/))) {
      var tl3 = typeLink(m[1]), rg = name(m[2]); if (!tl3) return null; if (!rg) { R.unresolved[m[2]] = 1; rg = m[2]; }
      return nm + ', [[' + rg + ']] temalı bir ' + tl3 + '.';
    }
    return null;
  }

  /* --- infobox'lar --- */
  var EN = parse(enText), TR = parse(text);
  var IBT = findTpl(text, 'Wish'), SIBT = findTpl(text, 'Wish Series Infobox');
  function wishIb() {
    var PE = params(IBE.t), PT = IBT ? params(IBT.t) : [], out = [];
    PE.forEach(function (p) {
      var k = p.k, v = p.v, tv = pget(PT, k), tv0 = tv == null ? '' : tv.replace(/<!--[\s\S]*?-->/g, '').trim();
      if (k === 'engname') return;
      if (k === 'name') {
        var nm = v.trim(); v = nm.indexOf(enRoot) === 0 ? trRoot + nm.slice(enRoot.length) : (tv0 || nm);
        if (tv0 && tv0 !== v) R.done.push('name: ' + tv0 + ' → ' + v);
        out.push({ k: 'name', v: v }); out.push({ k: 'engname', v: nm }); return;
      }
      if (k === 'type' || k === 'type2') {
        var tt = WTYPE[v.trim()];
        if (tt) { if (tv0 && tv0 !== tt) R.done.push(k + ': ' + tv0 + ' → ' + tt); else if (!tv0 && IBT) R.done.push(k + ' eklendi: ' + tt); v = tt; }
        else if (tv0) v = tv; else if (v.trim()) R.unresolved[v.trim() + ' (dilek türü)'] = 1;
      }
      else if (/^(preceding|succeeding|alongside|previous|next)\d*$/.test(k)) {
        if (v.trim()) { var w = v.replace(/^(\s*<!--\s*)?([\s\S]*?)(\s*-->\s*)?$/, function (x, a, b, c) { return (a || '') + wtitle(b) + (c || ''); }).trim(); if (tv0 && tv0 !== w) R.done.push(k + ': ' + tv0 + ' → ' + w); else if (!tv0 && IBT) R.done.push(k + ' dolduruldu: ' + w); v = w; }
        else if (tv0) v = tv;
      }
      else if (k === 'link') {
        if (tv0) v = tv;
        else if (/genshin\.hoyoverse\.com\/en\/news\//.test(v)) { v = v.replace('/en/news/', '/tr/news/'); R.done.push('link: resmî duyurunun Türkçe sayfası'); }
      }
      else if (tv0 && tv0 !== v.trim() && !/^(image|time_\w+|duration)$/.test(k)) v = tv;
      out.push({ k: k, v: v });
    });
    PT.forEach(function (p) { if (p.k !== 'engname' && !phas(out, p.k)) { out.push(p); R.done.push('TR infobox\'taki ek alan korundu: ' + p.k); } });
    if (!phas(out, 'engname')) out.splice(0, 0, { k: 'engname', v: enTitle });
    if (IBT && !/\|\s*engname\s*=/.test(IBT.t)) R.done.push('engname eklendi');
    return tplOut('Wish', out, IBT ? IBT.t : null);
  }
  var IMGMISS = false;
  if (SIBE && !isSub) {
    try { var fq = await api(TRB, { action: 'query', titles: 'Dosya:' + PAGE + '.png' }), fp = fq.query.pages[0]; IMGMISS = !!(fp.missing && !fp.known); } catch (e) {}
  }
  function seriesIb() {
    var PE = params(SIBE.t), PT = SIBT ? params(SIBT.t) : [], out = [];
    PE.forEach(function (p) {
      var k = p.k, v = p.v, tv = pget(PT, k), tv0 = tv == null ? '' : tv.trim();
      if (k === 'character') { var c = name(v); if (c) v = c; else if (v.trim()) R.unresolved[v.trim()] = 1; }
      else if (k === 'type') {
        var tt = WSTYPE[v.trim()];
        if (tt) v = tt; else if (tv0 && !isEngish(tv0)) v = tv;
        else { R.flags.push('Wish Series Infobox type "' + v.trim() + '" için yerleşik bir TR değeri yok; EN değeri kaldı.'); }
      }
      else if (tv0 && tv0 !== v.trim()) v = tv;
      out.push({ k: k, v: v });
    });
    PT.forEach(function (p) { if (!phas(out, p.k)) { out.push(p); R.done.push('TR infobox\'taki ek alan korundu: ' + p.k); } });
    if (IMGMISS && !phas(out, 'image')) { out.push({ k: 'image', v: enRoot + '.png' }); R.done.push('Dosya:' + PAGE + '.png TR vikide yok; görsel EN dosya adıyla (image = ' + enRoot + '.png)'); }
    return tplOut('Wish Series Infobox', out, SIBT ? SIBT.t : null);
  }

  /* --- ön kısım --- */
  var out = [];
  TR.pre.forEach(function (l) { if (/\{\{\s*Geridön/.test(l)) out.push(l); });
  var ibE = IBE || SIBE, ibT = IBE ? IBT : SIBT;
  var enPre = EN.pre.join('\n'), trPre = TR.pre.join('\n');
  out.push(IBE ? wishIb() : seriesIb());
  var nPre = out.length; /* infobox ile giriş arasında boş satır bırakılmaz */
  var enRest = (enPre.slice(0, ibE.s) + enPre.slice(ibE.e)).split('\n'), trRest = (ibT ? trPre.slice(0, ibT.s) + trPre.slice(ibT.e) : trPre).split('\n').filter(function (l) { return l.trim() && !/\{\{\s*Geridön/.test(l); });
  var used = {};
  enRest.forEach(function (l) {
    if (!l.trim()) { if (out.length > nPre && out[out.length - 1] !== '') out.push(l); return; }
    if (/^\{\{Description\|/.test(l)) {
      var td = trRest.filter(function (x) { return /^\{\{Description\|/.test(x); })[0]; if (td) used[td] = 1;
      if (td && !isEng(td.replace(/<ref[\s\S]*?<\/ref>/g, ''))) out.push(td);
      else { out.push(l); R.eng.push('Açıklama ({{Description}})'); }
      return;
    }
    if (isLead(l)) {
      var ti = trRest.filter(function (x) { return isLead(x); })[0]; if (ti) used[ti] = 1;
      if (ti && !isEng(ti)) { out.push(ti); return; }
      var it = introTr(l.trim());
      if (it) { out.push(it); R.done.push(ti ? 'Giriş cümlesi Türkçeleştirildi' : 'Giriş cümlesi kuruldu'); }
      else { out.push(l); R.eng.push('Giriş cümlesi'); }
      return;
    }
    var sl = l.trim().match(/^See \[\[Wish(?:es)?(?:\|[^\]]*)?\]\] for more information on rates\.?$/);
    if (sl) { var tsee = trRest.filter(function (x) { return !used[x] && /Oranlar hakkında/.test(x); })[0]; if (tsee) used[tsee] = 1; out.push(tsee || 'Oranlar hakkında daha fazla bilgi için [[' + (name('Wish') || 'Dilek') + ']] makalesine bakınız.'); return; }
    var same = trRest.filter(function (x) { return !used[x] && x.split(/[|}]/)[0] === l.split(/[|}]/)[0]; })[0];
    if (same) { used[same] = 1; out.push(same); return; }
    out.push(l); if (isEng(l)) R.eng.push('Giriş');
  });
  trRest.forEach(function (x) { if (!used[x]) { out.push(x); R.done.push('TR girişteki satır korundu: ' + x.slice(0, 40)); } });
  while (out.length && !out[out.length - 1].trim()) out.pop();
  out.push('');

  /* --- bölümler --- */
  function trHeadKey(t) { if (WALIAS[t]) return WALIAS[t]; for (var a in WHEAD) if (WHEAD[a] === t) return a; return t; }
  var TRS = {}, USED = new Set(), l2 = '';
  TR.secs.forEach(function (s) { var kk = trHeadKey(s.t); if (s.lv <= 2) l2 = kk; var key = s.lv <= 2 ? kk : l2 + '>' + kk; if (!TRS[key]) TRS[key] = s; if (!TRS['*' + kk]) TRS['*' + kk] = s; });
  var NOINC = /<noinclude>/i.test(enText);
  function body(ls) { var b = ls.filter(function (x) { if (!NOINC && /^\s*<\/?noinclude>\s*$/i.test(x)) { R.done.push('Dil bağlantılarını saran <noinclude> kaldırıldı'); return false; } return !/^\s*<!--\s*interviki\s*-->\s*$/i.test(x); }); while (b.length && !b[b.length - 1].trim()) b.pop(); while (b.length && !b[0].trim()) b.shift(); return b; }
  function pool(ls) {
    return ls.map(function (l) { var m = l.match(/^(\|\s*(?:character|weapon)_\d(?:_F)?\s*=\s*)(.*)$/); return m ? m[1] + mapList(m[2]) : l; });
  }
  function olang(eb, tb) {
    var et = findTpl(eb.join('\n'), 'Other Languages'); if (!et) return tb.length ? tb : eb;
    var tt = findTpl(tb.join('\n'), 'Other Languages'), pe = params(et.t), pt = tt ? params(tt.t) : [], nEng = 0;
    var o = pe.map(function (p) {
      var v = p.v, tv = pget(pt, p.k);
      if (/^(\d+_)?tr_tl$/.test(p.k)) v = '';
      else if (/_note$/.test(p.k)) { if (tv != null && tv.trim() && tv.trim() !== p.v.trim()) v = tv; else if (v.trim() && isEngish(v)) nEng++; }
      if (p.k === 'tr' && v.trim() && v.trim() !== trRoot) R.flags.push('Diğer diller: tr "' + v.trim() + '", sayfa adı "' + trRoot + '".');
      return { k: p.k, v: v };
    });
    pt.forEach(function (p) { if (!phas(o, p.k)) o.push(p); });
    if (nEng) R.eng.push('Diğer diller (' + nEng + ' _note alanı)');
    var all = eb.join('\n');
    return (all.slice(0, et.s) + tplOut('Other Languages', o, tt ? tt.t : null) + all.slice(et.e)).split('\n');
  }
  l2 = '';
  EN.secs.forEach(function (s) {
    if (s.lv <= 2) l2 = s.t;
    var key = s.lv <= 2 ? s.t : l2 + '>' + s.t, th = WHEAD[s.t] || name(s.t);
    if (!th) { th = s.t; R.unresolved[s.t + ' (başlık)'] = 1; }
    var trS = TRS[key] || TRS['*' + s.t] || null; if (trS && USED.has(trS)) trS = null; if (trS) USED.add(trS);
    var eb = body(s.body), tb = trS ? body(trS.body) : [], res, n0;
    if (s.t === 'Item Pool') {
      /* TR'deki düzyazı korunur; yalnız {{Wish Pool}} EN'deki listeden yeniden kurulur */
      var bse = tb.length && !isEng(noTpl(tb.join('\n'))) ? tb : eb, bj = bse.join('\n'), pe0 = findTpl(eb.join('\n'), 'Wish Pool'), pt0 = findTpl(bj, 'Wish Pool');
      if (pe0 && pt0) bj = bj.slice(0, pt0.s) + pool(pe0.t.split('\n')).join('\n') + bj.slice(pt0.e); else if (pe0) { bse = eb; bj = pool(eb).join('\n'); }
      res = bj.split('\n');
      if (bse === eb && engLine(noTpl(bj))) R.eng.push(th);
      if (tb.length) { n0 = res.filter(function (x, i) { return /^\|/.test(x) && tb.indexOf(x) < 0; }).length; if (n0) R.done.push('Eşya havuzu EN\'ye göre güncellendi (' + n0 + ' satır)'); }
    }
    else if (s.t === 'Summary') {
      if (tb.length && !isEng(tb.join('\n'))) {
        var nF = 0; res = tb.map(function (l) { if (!engLine(noTpl(l))) return l; var x = sumLine(l); if (x == null) return l; nF++; return x; });
        if (nF) R.done.push('Özet: TR\'de İngilizce kalan ' + nF + ' satır kalıpla çevrildi');
        if (engLine(noTpl(res.join('\n')))) R.eng.push('Özet');
      }
      else {
        var nE = 0; res = eb.map(function (l) { var x = sumLine(l); if (x == null) { if (l.trim()) nE++; return l; } return x; });
        R.done.push('Özet kalıplarla kuruldu' + (tb.length ? ' (TR\'deki İngilizce kaldırıldı)' : ''));
        if (nE) R.eng.push('Özet (' + nE + ' satır)');
      }
    }
    else if (s.t === 'Duration') { res = tb.length ? tb : eb; if (engLine(noTpl(res.join('\n')))) R.eng.push('Süre'); }
    else if (s.t === 'Other Languages') res = olang(eb, tb);
    else if (s.t === 'Gallery') {
      res = tb.length ? tb : eb;
      var nc = res.filter(function (l) { var i = l.indexOf('|'); return i > 0 && !/gallery/.test(l) && (ENWORD.test(l.slice(i + 1)) || isEng(l.slice(i + 1))); }).length;
      if (nc) R.eng.push('Galeri altyazıları (' + nc + ')');
    }
    else if (/^(Change History|References|History|Wish History|Navigation)$/.test(s.t)) { res = tb.length ? tb : eb; }
    else {
      res = tb.length && !isEng(tb.join('\n')) ? tb : eb;
      if (res.length && engLine(noTpl(res.join('\n')))) R.eng.push(th);
      if (res === eb && eb.length && !tb.length) R.done.push(th + ' bölümü EN\'den eklendi');
    }
    var eq = new Array(s.lv + 1).join('=');
    out.push(eq + th + eq); out.push.apply(out, res); if (res.length) out.push('');
  });
  /* TR'de olup EN'de olmayan bölümler: Kaynakça/Gezinti öncesine */
  var orphan = [];
  TR.secs.forEach(function (s) {
    var b = body(s.body); if (USED.has(s) || !b.some(function (x) { return x.trim(); })) return;
    orphan.push(new Array(s.lv + 1).join('=') + s.t + new Array(s.lv + 1).join('=')); orphan.push.apply(orphan, b); orphan.push('');
    R.moved.push(s.t);
  });
  if (orphan.length) { var at = out.findIndex(function (x) { return /^==\s*(Kaynakça|Gezinti)\s*==\s*$/.test(x); }); if (at < 0) out = out.concat(orphan); else out.splice.apply(out, [at, 0].concat(orphan)); }
  while (out.length && !out[out.length - 1].trim()) out.pop();
  if (TR.cats.length) { out.push(''); out.push.apply(out, TR.cats); }
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  var res0 = out.join('\n').replace(/\n{3,}/g, '\n\n');
  setText(res0);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (' + KD + '): EN sayfayla eşitleme'; }

  /* --- rapor --- */
  var un = Object.keys(R.unresolved);
  function uq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  R.done = uq(R.done); R.eng = uq(R.eng); R.flags = uq(R.flags);
  if (res0 === ORIG) log('<hr><b style="color:#2f8f6f">Sayfa EN ile zaten uyumlu; değişiklik yok.</b>');
  else if (!ORIG.trim()) log('<hr><b>Sayfa EN düzenine göre kuruldu.</b>');
  if (R.done.length) log('<hr><b>Yapılanlar</b><br>' + R.done.map(esc).join('<br>'));
  if (R.eng.length) log('<b>İngilizce kalanlar (' + R.eng.length + ')</b> — elle çevrilecek: ' + R.eng.map(esc).join(', '));
  if (un.length) log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>'));
  if (R.moved.length) log('<b>TR\'de olup EN\'de olmayan bölümler</b> — silinmedi: ' + R.moved.map(esc).join(', '));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!un.length && !R.eng.length) log('<b style="color:#2f8f6f">Sayfada İngilizce kalan bölüm ya da eksik terim yok.</b> Farkı denetledikten sonra {{Geridön}}\'ü kaldırabilirsin.');
  var gdl = un.map(function (x) { return x.replace(/[|={}\[\];,]/g, ''); }), gde = R.eng.map(function (x) { return x.replace(/[|={}\[\];,]/g, ''); });
  if (!TEST && (gdl.length || gde.length)) {
    log('<button type="button" id="so-ekle">{{Geridön}} etiketine ekle</button>');
    P.querySelector('#so-ekle').onclick = function () {
      var txt = getText(), RE = /\{\{\s*Geridön\s*(?:\|([^{}]*))?\}\}/, m = txt.match(RE);
      function merge(note) {
        note = (note || '').trim();
        [['Eklenecekler', gdl], ['İngilizce bölümler', gde]].forEach(function (pr) {
          var lab = pr[0], add = pr[1]; if (!add.length) return;
          var re = new RegExp(lab + ':\\s*([^;' + (lab === 'Eklenecekler' ? '.' : '') + ']*)'), em = note.match(re);
          var have = em ? em[1].split(/\s*,\s*/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
          add.forEach(function (t) { if (have.indexOf(t) < 0) have.push(t); });
          var part = lab + ': ' + have.join(', ');
          note = em ? note.replace(re, part) : (note ? note.replace(/[.;]?\s*$/, '; ') + part : part);
        });
        return note;
      }
      if (m) setText(txt.replace(RE, '{{Geridön|' + merge(m[1]) + '}}'));
      else if (/\{\{\s*Geridön/.test(txt)) { alert('{{Geridön}} etiketinin içinde şablon var; listeyi elle ekle.'); return; }
      else setText('{{Geridön|' + merge('') + '}}\n' + txt);
      this.textContent = 'Eklendi'; this.disabled = true;
    };
  }
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
  }
  window.sayfaOnariciRapor = R;
  if (TEST) TEST.R = R;
}

/* ---------- Gelişim malzemeleri (1.12): ayrı modül, Kullanıcı:…/malzeme-onarici.js ---------- */
/* 1.12.1: Bu bölüm ana dosyayı 205 KB'a çıkarınca Fandom kaydı zaman aşımına düşürdü (500/504); ayrı sayfada durur, gerektiğinde
   yüklenir. Ortak yardımcılar ve değişebilen önbellek durumu window.GITR_SO ile verilir. SAYFA_TEST'te TEST.mods['malzeme-onarici.js']
   verilirse modül vikiden okunmaz. Boş sayfada EN'si malzeme değilse false döner (sonra dilek onarıcı denenir). */
async function loadMod(file) {
  var src = TEST && TEST.mods && TEST.mods[file];
  if (!src) {
    var r = await fetch(KOD + file + '?_=' + Date.now());
    if (!r.ok) throw new Error(file + ' okunamadı (' + r.status + ')');
    src = await r.text();
  }
  (0, eval)(src);
}
async function malzeme() {
  window.GITR_SO = { TEST: TEST, PAGE: PAGE, P: P, getText: getText, setText: setText, log: log, esc: esc, rerun: rerun, iget: iget, iset: iset, idel: idel, norm: norm,
    gameData: gameData, itemData: itemData, api: api, TRB: TRB, ENB: ENB, wikitexts: wikitexts, embedded: embedded, en2trMap: en2trMap, ucf: ucf, lowTR: lowTR,
    sameFirst: sameFirst, genSuf: genSuf, copula: copula, gclean: gclean, plain: plain, isEng: isEng, engLine: engLine, isMark: isMark, findTpl: findTpl, params: params,
    pget: pget, phas: phas, tplOut: tplOut, parse: parse, HEAD: HEAD, sozlukCase: sozlukCase,
    clearTM: function () { TMC = {}; }, refreshVer: async function () { V = await dataVer(true); } };
  try { await loadMod('malzeme-onarici.js'); }
  catch (e) {
    if (!getText().trim()) { log('<span style="color:#a60">malzeme-onarici.js yüklenemedi (' + esc(e.message) + '); dilek onarıcı deneniyor.</span>'); return false; }
    throw e;
  }
  if (typeof window.GITR_SO.malzeme !== 'function') throw new Error('malzeme-onarici.js beklenen malzeme() işlevini tanımlamadı');
  return window.GITR_SO.malzeme();
}

/* ---------- ana akış ---------- */
try {
  var text = getText(), ORIG = text;
  V = await dataVer(false);
  log('<span style="color:#777">Oyun verisi: ' + (V ? esc(V.ver) + ' · ' + esc(V.date) : 'sürüm sorulamadı (önbellek yaşa göre yenilenir)') + '</span>');
  if (/\/Giyinme Odası$/.test(PAGE)) { await giyinme(); return; }
  if (/\/Konaklama$/.test(PAGE) || /\{\{\s*Furnishing Infobox[^{}]*\|\s*category\s*=\s*Companion\b/.test(text)) { await konaklama(); return; }
  /* 1.12: gelişim malzemeleri ({{Item Infobox}}); boş sayfa EN'si malzeme sayfasıysa kurulur, değilse dilek onarıcı denenir */
  if (/\{\{\s*Item[ _]Infobox\s*(?=[|}\n])/i.test(text) || !text.trim()) { if (await malzeme()) return; }
  /* 1.10: dilek sayfaları ({{Wish}}, {{Wish Series Infobox}}); boş sayfa da EN'si dilek sayfasıysa kurulur */
  if (/\{\{\s*Wish(?:[ _]Series[ _]Infobox)?\s*(?=[|}\n])/i.test(text) || !text.trim()) { await dilek(); return; }
  var KINDS = { 'Weapon Infobox': 'weapon', 'Artifact Set Infobox': 'set', 'Artifact Infobox': 'piece', 'Book Collection Infobox': 'bookc', 'Book Infobox': 'book' };
  var KNAME = { weapon: 'silah', set: 'yadigar seti', piece: 'yadigar parçası', bookc: 'kitap derlemesi', book: 'kitap' };
  function kindOf(t) { for (var n in KINDS) if (new RegExp('\\{\\{\\s*' + n.replace(/ /g, '[ _]') + '\\s*[|}\\n]', 'i').test(t)) return n; return null; }
  var IBN = kindOf(text), KIND = IBN ? KINDS[IBN] : null;
  var enTitle = ((text.match(/\|\s*engname\s*=\s*([^\n|]+)/) || [])[1] || (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
  if (!enTitle) {
    var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE });
    var lp = ll.query && ll.query.pages && ll.query.pages[0]; enTitle = lp && lp.langlinks ? lp.langlinks[0].title : '';
  }
  if (!enTitle) { log('<b style="color:#c00">EN sayfa bulunamadı.</b> Sayfaya <code>|engname = …</code> ya da <code>[[en:…]]</code> ekleyip yeniden çalıştır.'); return; }
  var er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) {
    /* engname yanlışsa dil bağlantısına bak */
    var alt = ((text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
    if (!alt) { var ll2 = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE }); var lp2 = ll2.query && ll2.query.pages && ll2.query.pages[0]; alt = lp2 && lp2.langlinks ? lp2.langlinks[0].title : ''; }
    if (alt && alt !== enTitle) { log('<span style="color:#a60">engname "' + esc(enTitle) + '" EN vikide yok; dil bağlantısındaki "' + esc(alt) + '" kullanılıyor.</span>'); enTitle = alt; er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' }); ep = er.query.pages[0]; }
    if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı:</b> ' + esc(enTitle)); return; }
  }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content;
  if (!KIND) { IBN = kindOf(enText); KIND = IBN ? KINDS[IBN] : null; }
  if (!KIND && /\{\{\s*Wish(?:[ _]Series[ _]Infobox)?\s*(?=[|}\n])/i.test(enText)) { await dilek(); return; }
  if (!KIND && /\{\{\s*Item[ _]Infobox\s*(?=[|}\n])/i.test(enText)) { await malzeme(); return; }
  log('EN sayfa: <i>' + esc(enTitle) + '</i> · tür: <b>' + (KNAME[KIND] || 'bilinmiyor') + '</b>');
  if (!KIND) { log('<b style="color:#a60">Sayfa türü tanınmadı.</b> Araç silah, yadigar (set ve parça), kitap (derleme ve tekil), konaklama, giyinme odası, dilek, gelişim malzemesi ve yöresel ürün sayfalarını onarır.'); return; }

  var G = await gameData(false), ID = await itemData(false), M = await en2trMap(false), GL = await glossary(), MEM = await learnMem(false);
  TMC = {}; /* ayrıştırılmış TextMap'leri bellekten bırak */
  if (!GL) log('<span style="color:#a60">Sözlük sayfası (' + esc(SOZLUK) + ') bulunamadı; yalnızca TR sayfalar ve TextMap kullanılıyor.</span>');
  var R = { unresolved: {}, engSec: [], engCap: [], flags: [], done: [], moved: [], nolink: [], guessed: [], other: [], red: [] };

  /* --- EN bağlantı hedeflerinin yönlendirmelerini çöz --- */
  var allT = new Set();
  (enText.match(/\[\[:?([^\]|#]+)/g) || []).forEach(function (x) { var t = x.replace(/^\[\[:?/, '').trim(); if (!/^(File|Category|Image|[a-z-]{2,5}):/i.test(t)) allT.add(ucf(t)); });
  var canon = {}, arr = Array.from(allT);
  for (var i = 0; i < arr.length; i += 50) {
    var rr = await api(ENB, { action: 'query', titles: arr.slice(i, i + 50).join('|'), redirects: '1' });
    var nm = {}; ((rr.query && rr.query.normalized) || []).forEach(function (x) { nm[x.to] = x.from; });
    ((rr.query && rr.query.redirects) || []).forEach(function (x) { canon[nm[x.from] || x.from] = x.to; });
  }
  function tm(s) { var v = s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }
  function gl(s) { return GL && s ? GL[s.toLowerCase()] : null; }
  function target(t) {
    t = ucf(String(t).replace(/_/g, ' ').trim()); var c = canon[t] ? canon[t].split('#')[0] : t;
    var r = M[t] || M[c] || gl(t) || gl(c) || tm(t) || tm(c);
    if (r) return r;
    /* EN sayfa adındaki ayırt edici ek: The Chasm (Area), Kitsune (Species) */
    var q = c.match(/^(.+?)\s*\([^)]*\)$/);
    if (q) { r = M[q[1]] || gl(q[1]) || tm(q[1]); if (r) return r; }
    var k = c.indexOf('/');
    if (k > 0) { var root = target(c.slice(0, k)); if (root) return root + '/' + c.slice(k + 1).split('/').map(function (p) { return SUB[p] || p; }).join('/'); }
    return null;
  }

  /* --- bağlantıları Türkçe metne yerleştir --- */
  function enLinks(s) {
    var out = [], seen = {}, re = /\[\[:?([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, m;
    var ln = enSegN(s);
    while ((m = re.exec(s))) { var t = m[1].trim(); if (/^(File|Category|Image|[a-z-]{2,5}):/i.test(t) || seen[ucf(t)]) continue; seen[ucf(t)] = 1; out.push({ t: t, d: m[3] != null ? m[3] : t, li: enSeg(s, m.index), ln: ln }); }
    return out;
  }
  /* 1.9.2: satır (segment) hesabı. EN'de satırlar <br> ya da satır sonuyla, oyun metninde \u0002 (satır) ve \u0003 (paragraf) ile ayrılır;
     storyText bunları sayfanın biçimine (<br><!--⏎--> …) çevirir, segAt düzenleyicide aynı ayrımı geri bulur. */
  function enSeg(s, pos) { var x = String(s).slice(0, pos).replace(/<!--[\s\S]*?-->/g, '').replace(/^\s+/, ''); return (x.match(/(?:<br\s*\/?>|\n)(?:\s|<br\s*\/?>)*/g) || []).length; }
  function enSegN(s) { s = String(s).replace(/(?:\s|<br\s*\/?>|<!--[\s\S]*?-->)+$/, ''); return enSeg(s, s.length) + 1; }
  function trSeg(s, pos) { return (String(s).slice(0, pos).match(/[\u0002\u0003]/g) || []).length; }
  function trSegN(s) { return trSeg(s, s.length) + 1; }
  /* bölüm anahtarına terimin satırını ekler: konum biliniyorsa ondan, yoksa EN'deki satırdan (satır sayıları tutmuyorsa orantıyla, ap = yaklaşık) */
  function atSeg(key, s, L, pos) {
    if (!key || !key.h) return key;
    var N = trSegN(s), n, ap = false;
    if (pos != null) n = trSeg(s, pos);
    else if (L && L.ln === N) n = L.li;
    else { n = L ? Math.min(N - 1, Math.floor(L.li * N / Math.max(1, L.ln || 1))) : 0; ap = true; }
    return Object.assign({}, key, { n: (key.b || 0) + n, ap: ap });
  }
  /* oyun metninde n. satırın başı ve sonu (ayraçlar \u0002 ve \u0003) */
  function segRange(s, n) {
    var lo = 0, i = 0, re = /[\u0002\u0003]/g, m;
    while (i < n && (m = re.exec(s))) { lo = m.index + 1; i++; }
    if (i < n) return null;
    re.lastIndex = lo; m = re.exec(s);
    return { lo: lo, hi: m ? m.index : s.length };
  }
  function protect(s) { var r = [], re = /\[\[[\s\S]*?\]\]|\{\{[\s\S]*?\}\}|<[^>]+>|\[https?:[^\]]*\]/g, m; while ((m = re.exec(s))) r.push([m.index, m.index + m[0].length]); return r; }
  function findTerm(s, cand, rg) {
    var low = lowTR(s), prot = protect(s), best = null;
    cand.forEach(function (c) {
      if (!c || c.length < 2) return; var lc = lowTR(c), i = -1;
      while ((i = low.indexOf(lc, i + 1)) >= 0) {
        if (i > 0 && /[a-zçğıöşüâîû0-9]/i.test(low.charAt(i - 1))) continue;
        if (prot.some(function (p) { return i < p[1] && i + lc.length > p[0]; })) continue;
        if (rg && (i < rg.lo || i + lc.length > rg.hi)) continue;
        if (!best || i < best.i || (i === best.i && lc.length > best.n)) best = { i: i, n: lc.length };
        break;
      }
    });
    return best;
  }
  /* 1.7 (Replik onarıcıdan): tahmini eşleşme — hedefin ayırt edici sözcüğü ya da kökü (Kilisesi → kilise) cümlede aranır,
     sözcüğün tamamı bağlanır. Yalnız iki tür sözcük: EN görünen metinde de geçen özel ad ya da çevrilmiş baş ad. */
  var PAGES = new Set(Object.keys(M).map(function (k) { return lowTR(M[k]); }));
  function mask(s) { return s.replace(/\[\[[^\]]*\]\]|\{\{[^}]*\}\}|<[^>]*>/g, function (x) { return '\u0000'.repeat(x.length); }); }
  function stemOf(w) { var lw = lowTR(w), m = lw.match(/^(.{4,}?)(ları|leri|sı|si|su|sü|ı|i|u|ü)$/); return m ? m[1] : lw; }
  function guess(tg, L, trTx, ml, rg) {
    var words = tg.split(/\s+/);
    if (words.length < 2) return null;
    var dW = lowTR(L.d).split(/[\s,]+/), tW = lowTR(L.t).split(/[\s,]+/);
    for (var w = 0; w < words.length; w++) {
      var lw = lowTR(words[w]);
      if (words[w].length < 4 || PAGES.has(lw)) continue;
      if (dW.indexOf(lw) < 0 && !(w === words.length - 1 && tW.indexOf(lw) < 0)) continue;
      var st0 = stemOf(words[w]), sts = [st0, st0.replace(/ğ$/, 'k').replace(/b$/, 'p').replace(/c$/, 'ç').replace(/d$/, 't')].filter(function (x, i, a) { return x.length >= 4 && a.indexOf(x) === i; });
      for (var si = 0; si < sts.length; si++) { var st = sts[si], from = 0, pos;
      while ((pos = ml.indexOf(st, from)) >= 0) {
        if (rg && (pos < rg.lo || pos >= rg.hi)) { from = pos + 1; continue; }
        if (!/[\p{L}\p{N}]/u.test(pos ? trTx.charAt(pos - 1) : ' ')) {
          var end = pos + (trTx.slice(pos).match(/^[\p{L}]+/u) || [''])[0].length;
          if (w === 0 && L.d.split(/\s+/).length > 1) { var nx = trTx.slice(end).match(/^ [\p{L}]+/u); if (nx) end += nx[0].length; }
          /* adın önceki sözcükleri de cümlede hemen önce geçiyorsa bağlantıya kat (İpek + Çiçeklerinden) */
          var start = pos, inc = {}; inc[w] = 1; if (w === 0 && nx) inc[1] = 1;
          for (var j = w - 1; j >= 0; j--) { var pm = trTx.slice(0, start).match(/([\p{L}']+)\s+$/u); if (pm && lowTR(pm[1]) === lowTR(words[j])) { start -= pm[0].length; inc[j] = 1; } else break; }
          /* 1.9.2: adın başka bir sözcüğü aynı satırda başka bir yerde de geçiyorsa (sahte … gökyüzünü) hangisinin bağlanacağı belirsiz */
          var lo2 = rg ? rg.lo : 0, hi2 = rg ? rg.hi : ml.length;
          if (words.some(function (x, q) { if (inc[q] || x.length < 4) return false; var at = ml.indexOf(stemOf(x), lo2); return at >= 0 && at < hi2 && (at < start || at >= end); })) return null;
          return { p: start, n: end - start };
        }
        from = pos + 1;
      }
      }
    }
    return null;
  }
  /* bir metne, EN karşılığındaki bağlantıları ekler; ilk geçişe, mevcut bağlantılara dokunmadan.
     key (1.7): raporda düzenleyicideki yerini bulmak için — { p: alan } infobox alanı, { d: bölüm } {{Description}}, { h: bölüm } bölüm gövdesi */
  function linkify(s, links, key) {
    links.forEach(function (L) {
      var tg = target(L.t);
      if (!tg) {
        /* TR karşılığı yok ama özel ad Türkçe metinde aynen geçiyor (Tatarigami, Yougou Tengu): kırmızı bağlantı olarak ekle */
        var b0 = /^[A-Z]/.test(L.t) && !/^[a-z]/.test(L.d) ? findTerm(s, [ucf(L.t)]) : null;
        if (b0 && s.substr(b0.i, b0.n) === ucf(L.t)) { s = s.slice(0, b0.i) + '[[' + ucf(L.t) + ']]' + s.slice(b0.i + b0.n); R.red.push(ucf(L.t)); return; }
        R.unresolved[L.t] = 1; return;
      }
      var root = tg.split(/[#\/]/)[0];
      if (new RegExp('\\[\\[' + root.replace(/[.*+?^$\{}()|[\]\\]/g, '\\$&') + '[\\]|#/]', 'i').test(s)) return;
      var cand = [tg, root, root.replace(/\s*\([^)]*\)$/, ''), gl(L.d), tm(L.d), gl(L.t), tm(L.t), M[ucf(L.d)]].filter(Boolean);
      /* özel adlar Türkçe metinde çoğu zaman aynen geçer (Vennessa, Dvalin); alt sayfa eşlemesi şüpheli olduğundan onda değil */
      if (tg.indexOf('/') < 0 && /^[A-Z]/.test(L.d) && !/\s(of|the|and)\s/i.test(L.d)) cand.push(L.d);
      /* 1.9.2: EN ile TR'nin satır sayısı tutuyorsa yalnız EN'deki bağlantının satırında ara */
      var rg = key && key.h && L.ln && L.ln === trSegN(s) ? segRange(s, L.li) : null;
      var b = findTerm(s, cand, rg) || (rg ? findTerm(s, cand) : null);
      if (!b) {
        var gg = guess(tg, L, s, lowTR(mask(s)), rg);
        if (gg) {
          var an = s.substr(gg.p, gg.n);
          s = s.slice(0, gg.p) + (sameFirst(an, tg) ? '[[' + an + ']]' : '[[' + tg + '|' + an + ']]') + s.slice(gg.p + gg.n);
          R.guessed.push({ tg: tg, a: an, d: L.d, k: atSeg(key, s, L, gg.p) }); return;
        }
        /* ifade zaten başka bir hedefe bağlıysa (ör. [[Morax|Toprak Hükümdarı]]) ayrıca raporla */
        var lc = cand.concat([L.d]).map(lowTR), ex = null, re2 = /\[\[([^\]|#]+)(?:\|([^\]]*))?\]\]/g, mm;
        while ((mm = re2.exec(s))) { if (rg && (mm.index < rg.lo || mm.index >= rg.hi)) continue; var dsp = lowTR(mm[2] || mm[1]); if (lc.some(function (c) { return c.length >= 2 && dsp.indexOf(c) === 0; })) { ex = { full: mm[0], old: mm[1], disp: mm[2] || mm[1], i: mm.index }; break; } }
        if (ex) R.other.push({ tg: tg, d: L.d, k: atSeg(key, s, L, ex.i), full: ex.full, old: ex.old, disp: ex.disp });
        else R.nolink.push({ tg: tg, d: L.d, k: atSeg(key, s, L) });
        return;
      }
      var m = s.slice(b.i, b.i + b.n), rest = s.slice(b.i + b.n), sf = rest.match(/^('?)([a-zçğıöşüâîû]*)/i), ap = sf[1], lt = sf[2], rep;
      if (ap || !lt) rep = sameFirst(m, tg) ? '[[' + m + ']]' : '[[' + tg + '|' + m + ']]';
      else rep = '[[' + tg + '|' + m + lt + ']]';
      s = s.slice(0, b.i) + rep + s.slice(b.i + b.n + (ap || !lt ? 0 : lt.length));
    });
    return s;
  }

  /* --- altyazılar --- */
  function capTr(enCap) {
    if (!enCap) return { s: '', eng: false };
    var u = enCap.match(/^(\[https?:\S+\s+)([^\]]+)(\].*)$/);
    if (u) { var x = capTr(u[2]); return { s: u[1] + x.s + u[3], eng: x.eng }; }
    var t = CAP[enCap] || MEM.caps[enCap];
    if (t) return { s: t, eng: false };
    return { s: enCap, eng: ENWORD.test(enCap) || isEng(enCap) };
  }
  function trCapOk(c) { return c != null && c !== '' && !ENWORD.test(plain(c)) && !isEng(c); }

  /* --- iki sayfayı ayrıştır --- */
  var EN = parse(enText), TR = parse(text);
  function trHeadKey(t) { if (ALIAS[t]) return ALIAS[t]; for (var k in HEAD) if (HEAD[k].replace(/\*$/, '') === t) return k; for (var k2 in MEM.heads) if (MEM.heads[k2] === t) return k2; return t; }
  var TRSEC = {}, TRORD = [];
  var l2k = '';
  var TRLIT = {}, l2l = '';
  TR.secs.forEach(function (s) { var k = trHeadKey(s.t); if (s.lv <= 2) { l2k = k; l2l = s.t; } var key = s.lv <= 2 ? k : l2k + '>' + k; s.key = key; if (!TRSEC[key]) { TRSEC[key] = s; TRORD.push(key); } var lit = s.lv <= 2 ? s.t : l2l + '>' + s.t; if (!TRLIT[lit]) TRLIT[lit] = s; });
  var USEDS = new Set();
  function headTr(t) {
    var nh = numHead(t); if (nh) return nh;
    var k = HEAD[t] || MEM.heads[t];
    if (k) { if (/\*$/.test(k)) { R.flags.push('Başlık önerisi: ' + t + ' → ' + k.slice(0, -1) + ' (yerleşik bir karşılık yok)'); k = k.slice(0, -1); } return k; }
    var g = gl(t) || tm(t); if (g) return g;
    R.unresolved[t + ' (başlık)'] = 1; return t;
  }
  function body(lines) { var b = lines.slice(); while (b.length && !b[b.length - 1].trim()) b.pop(); while (b.length && !b[0].trim()) b.shift(); return b; }
  function hasBody(lines) { return lines.some(function (l) { return l.trim() && !isMark(l) && !/^\s*<!--.*-->\s*$/.test(l); }); }

  /* --- oyun verisi --- */
  var IB_EN = findTpl(enText, IBN), IB_TR = findTpl(text, IBN);
  var PE = IB_EN ? params(IB_EN.t) : [], PT = IB_TR ? params(IB_TR.t) : [];
  /* oyun kaydı: silah id ile, diğerleri EN adla (ayırt edici ek atılarak) */
  function byName(map) { var n = enTitle.replace(/\s*\([^)]*\)$/, ''), c = [enTitle, n, (pget(PE, 'title') || '').replace(/&shy;/g, '')]; for (var i = 0; i < c.length; i++) if (c[i] && map[c[i].toLowerCase()]) return map[c[i].toLowerCase()]; return null; }
  var W = null, GR = null, WID = '', SACC = false;
  if (KIND === 'weapon') { WID = (pget(PE, 'id') || pget(PT, 'id') || '').trim(); W = GR = ID.w[WID] || null; }
  else GR = byName({ set: ID.rs, piece: ID.r, bookc: ID.bs, book: ID.bk }[KIND]);
  /* 1.3: depodaki oyun verisinde olmayan yeni silah — hikâye kimlikten, diğer metinler Saccharose'dan yapıştırılan tablodan */
  if (KIND === 'weapon' && !W && /^\d+$/.test(WID)) {
    var SP = await iget('sacc:' + WID);
    W = GR = { en: enTitle, tr: (SP && SP.tr) || '', descTr: (SP && SP.descTr) || '', descEn: '', affEn: '', affTr: (SP && SP.affTr) || '', effEn: [], effTr: (SP && SP.effTr) || [],
      story: [['Readable/EN/Weapon' + WID + '_EN.txt', 'Readable/TR/Weapon' + WID + '_TR.txt']], sacc: !!SP, saccStory: SP && SP.story ? saccStory(SP.story) : '' };
    SACC = true;
    R.flags.push('Bu silah depodaki oyun verisinde yok (yeni sürüm). Hikâye kimlikten (' + WID + ') çekildi; ' + (SP ? 'ad, açıklama, pasif ve etki kaydettiğin Saccharose metninden.' : 'ad, açıklama, pasif ve etki için aşağıdaki Saccharose kutusunu kullan.') + ' Hikâye dosyası depoda yoksa Açıklama bölümü yapıştırılan hikâyeden kurulur.');
  }
  if (!GR) R.flags.push('Oyun verisinde ' + KNAME[KIND] + ' bulunamadı (' + (KIND === 'weapon' ? 'id: ' + (WID || 'yok') : esc(enTitle)) + '); oyun içi metinler doldurulamadı.');
  var TRNAME = GR && GR.tr ? GR.tr : PAGE;
  if (GR && GR.tr && GR.tr !== PAGE) R.flags.push('Oyundaki ad "' + GR.tr + '", sayfa adı "' + PAGE + '". Sayfa taşınmalı mı?');
  /* yerelleştirilmiş bağlantılar: [[EN hedef|görünen]] → [[TR hedef|…]]; çözülemeyen EN hedefi raporlanır */
  function linkTr(v) {
    return v.replace(/\[\[(:?)([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, function (x, col, t, h, d) {
      if (/^(File|Dosya|Category|Kategori|Image|[a-z-]{2,5}):/i.test(t)) return x;
      var tg = target(t); if (!tg) { R.unresolved[t.trim()] = 1; return x; }
      var keep = d != null && d !== t && !isEngish(d); /* elle Türkçeleştirilmiş görünen metin */
      return '[[' + col + tg + (h || '') + (keep && d !== tg ? '|' + d : '') + ']]';
    });
  }

  /* oyun metni alanı: TR'deki değer, bağlantıları atılınca oyundaki metinle aynıysa TR'yi koru;
     değilse yeni metne TR'de elle konmuş bağlantıları da taşı */
  function unlink(x) { return norm(String(x || '').replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\{\{Color\|(?:[^|{}]*\|)?([^{}|]*)\}\}/gi, '$1').replace(/<br\s*\/?>/gi, ' ')).replace(/[.\s]+$/, ''); }
  function keepTr(tv, nv) {
    if (tv == null || !tv.trim()) return nv;
    if (unlink(tv) === unlink(nv)) return tv;
    var cm = tv.match(/<!--[\s\S]*?(-->|$)/g); /* TR'deki açıklama notları yeni metnin sonunda korunur */
    if (cm) cm.forEach(function (c) { if (nv.indexOf(c) < 0) nv += c; });
    if (isEng(tv.replace(/^\s*\{\{Description\|([\s\S]*)\}\}\s*$/i, '$1'))) return nv; /* 1.14.1 */
    var re = /\[\[([^\]|]+)\|([^\]]+)\]\]|\[\[([^\]|]+)\]\]/g, m;
    while ((m = re.exec(tv))) {
      var tg = m[1] || m[3], d = m[2] || m[3];
      if (nv.indexOf('[[' + tg) >= 0) continue;
      var b = findTerm(nv, [d]); if (!b || nv.substr(b.i, b.n) !== d) continue;
      var sx = nv.slice(b.i + b.n).match(/^\p{L}*/u)[0]; if (sx && d.length < 4) continue;
      d += sx;
      nv = nv.slice(0, b.i) + (d === tg ? '[[' + tg + ']]' : '[[' + tg + '|' + d + ']]') + nv.slice(b.i + d.length);
    }
    return nv;
  }

  /* effect: oyundaki 1. saflaştırma metni, renkli değerler (varN) ile */
  function effectTr(enWiki) {
    var tr0 = W.effTr[0] || '', ct = [];
    var trOut = tr0, k = 0;
    var vars = {}; PE.forEach(function (p) { var mm = p.k.match(/^eff_rank1_var(\d+)$/); if (mm) vars[mm[1]] = p.v.trim(); });
    function nv(x) { return String(x).replace(/%/g, '').replace(/,/g, '.').replace(/\s+/g, ''); }
    var order = (enWiki.match(/\(var\d+\)/g) || []).map(function (x) { return x.replace(/\D/g, ''); });
    Object.keys(vars).forEach(function (n) { if (order.indexOf(n) < 0) order.push(n); });
    trOut = tr0.replace(/<color=[^>]*>([^<]*)<\/color>/gi, function (x, v) {
      var e = (v.match(/\d[\d.,\/]*\d|\d/) || [''])[0]; k++; /* %120'si → 120 */
      /* değişkeni TR değerinin kendisiyle eşle (EN ve TR'de renkli değer sayısı farklı olabilir);
         aynı değerli birden çok değişken varsa EN metindeki sırayla, kullanılmamış olanı seç */
      var c = order.filter(function (n) { return vars[n] != null && nv(e) === nv(vars[n]); }), hit;
      hit = c.filter(function (n) { return ct.indexOf(n) < 0; })[0] || c[0] || null;
      if (!hit) return v;
      ct.push(hit);
      return v.replace(/\d[\d.,\/]*\d|\d/, '(var' + hit + ')');
    });
    var need = (enWiki.match(/\(var\d+\)/g) || []).map(function (x) { return x.replace(/\D/g, ''); });
    var miss = need.filter(function (n) { return ct.indexOf(n) < 0; });
    if (miss.length) R.flags.push('effect: (var' + miss.join('), (var') + ') oyun metnindeki değerlerle eşleşmedi; elle yerleştir.');
    return gclean(trOut).replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* --- infobox --- */
  function infobox() {
    if (!IB_EN) return IB_TR ? IB_TR.t : null;
    var out = [];
    PE.forEach(function (p) {
      var k = p.k, v = p.v, tv = pget(PT, k), tvOk = tv != null && tv.trim() && tv.trim() !== v.trim();
      if (k === 'engname') return;
      if (k === 'title') { v = TRNAME; }
      else if (/^(id|displayid)$/.test(k) && tv != null && tv.trim()) v = tv; /* TR vikinin kendi kimlik düzeni */
      /* --- yadigar seti --- */
      else if (KIND === 'set' && /^(flower|plume|sands|goblet|circlet)$/.test(k)) { if (GR && GR.pcs[k]) v = GR.pcs[k]; else if (tvOk) v = tv; else { var pt0 = target(v.trim()); if (pt0) v = pt0; else if (v.trim()) R.unresolved[v.trim() + ' (parça)'] = 1; } }
      else if (KIND === 'set' && /^\dpcBonus$/.test(k)) {
        var bi = GR ? GR.need.indexOf(+k.charAt(0)) : -1;
        if (bi >= 0 && GR.bon[bi]) { var nb = keepTr(tv, linkify(gclean(GR.bon[bi]).replace(/\n/g, '<br>').trim(), enLinks(v), { p: k })); if (tv && tv.trim() !== nb) R.done.push(k + ' oyundaki metne eşitlendi'); v = nb; }
        else if (tvOk && !isEng(tv)) v = tv; else if (isEng(v)) R.engSec.push('Infobox ' + k);
      }
      /* --- yadigar parçası --- */
      else if (KIND === 'piece' && k === 'set') { v = GR && GR.set ? GR.set : (tvOk ? tv : (target(v.trim()) || v)); }
      else if (KIND === 'piece' && k === 'piece') { v = PIECE[v.trim()] || (tvOk ? tv : v); }
      /* --- kitap --- */
      else if (KIND === 'book' && k === 'description') { if (GR && GR.descTr) { var bd = keepTr(tv, gclean(GR.descTr).replace(/\n/g, '<br>').trim()); if (tv && tv.trim() !== bd) R.done.push('description oyundaki metne eşitlendi'); v = bd; } else if (tvOk) v = tv; }
      else if (KIND === 'book' && k === 'type') v = tvOk ? tv : (MEM.prm[v.trim()] || gl(v.trim()) || v);
      else if (/^vol\d+$/.test(k) || /^(author|publisher)$/.test(k)) { if (tvOk) v = tv; else { v = linkTr(v); if (isEng(v) || engLine(v)) R.engSec.push('Infobox ' + k); } }
      /* kaynak alanları: elle düzenlenmiş TR değeri korunur, yoksa bağlantılar Türkçeleştirilir */
      else if (/^source[\d.]+$/.test(k)) { if (tvOk) v = tv; else { v = linkTr(v); if (engLine(v)) R.engSec.push('Infobox ' + k); } }
      else if (k === 'image') {
        v = v.split('\n').map(function (l) { var i2 = l.indexOf('|'); if (i2 < 0 || /gallery/.test(l)) return l; var c = capTr(l.slice(i2 + 1).trim()); return l.slice(0, i2) + '|' + c.s; }).join('\n');
      }
      else if (k === 'type') v = TYPE[v.trim()] || (tvOk ? tv : v);
      else if (/^obtain\d?$/.test(k)) v = tvOk && !isEng(tv) ? tv : (OBTAIN[v.trim()] || v);
      else if (k === '2nd_stat_type') v = STAT[v.trim()] || (tvOk ? tv : v);
      else if (k === 'series' || /^series\d$/.test(k)) {
        var sp = M[v.trim() + ' Series'] || M[v.trim() + ' series'];
        var sv = tvOk && !isEng(tv) ? tv : (sp ? sp.replace(/\s+[Ss]erisi$/, '') : null) || MEM.prm[v.trim()] || gl(v.trim() + ' Series') || gl(v.trim()) || null;
        if (!sv && tv != null && tv.trim() === v.trim()) sv = v; /* TR'de de aynı ad (Inazuma, Sumeru…) */
        if (sv) v = sv; else if (v.trim()) R.unresolved[v.trim() + ' (seri)'] = 1;
      }
      else if (k === 'passive') { if (W && W.affTr) v = W.affTr; else if (tvOk) v = tv; }
      else if (k === 'effect') {
        if (W && W.effTr[0]) { var nv2 = keepTr(tv, linkify(effectTr(v), enLinks(v), { p: 'effect' })); if (tv && tv.trim() !== nv2) R.done.push('effect oyundaki metne göre yeniden kuruldu'); v = nv2; }
        else if (tvOk && !isEng(tv)) v = tv;
      }
      else if (/^eff_att\d$/.test(k)) {
        var ev = tvOk && !isEng(tv) && !ENWORD.test(tv) ? tv : (gl(v.trim()) || tm(v.trim()) || MEM.prm[v.trim()]);
        if (ev) v = ev; else if (v.trim()) R.unresolved[v.trim() + ' (eff_att)'] = 1;
      }
      else if (tvOk && /[a-z]/i.test(v) && !/^\s*[\d.%b]+\s*$/.test(v) && isEngish(v) && !isEngish(tv)) v = tv; /* elle çevrilmiş metin alanları (eff_scale, caption, obtain_note…) */
      out.push({ k: k, v: v });
    });
    PT.forEach(function (p) {
      if (/^(egname|engame|enname|engnam|engnme)$/.test(p.k)) { R.done.push('Yazım hatalı alan kaldırıldı: ' + p.k + ' (engname eklendi)'); return; }
      if (p.k !== 'engname' && !phas(out, p.k)) { out.push(p); R.done.push('TR infobox\'taki ek alan korundu: ' + p.k); } });
    /* engname: TR'deki yerinde; yoksa id'nin hemen ardına, id yoksa başa */
    var ei = PT.map(function (p) { return p.k; }).indexOf('engname'), at = 0;
    if (ei > 0) { var prev = PT[ei - 1].k; at = out.map(function (p) { return p.k; }).indexOf(prev) + 1; }
    else if (ei < 0) at = out.map(function (p) { return p.k; }).indexOf('id') + 1;
    out.splice(Math.max(0, at), 0, { k: 'engname', v: enTitle });
    return tplOut(IBN, out, IB_TR ? IB_TR.t : null);
  }

  /* --- yadigar ve kitap giriş cümleleri (yerleşik TR kalıpları) --- */
  function lastV(w) { return (lowTR(w).match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0]; }
  function back(w) { return /[aıou]/.test(lastV(w)); }
  function hard(w) { return /[çfhkpsşt]$/i.test(w); }
  function abl(w) { return "'" + (hard(w) ? 't' : 'd') + (back(w) ? 'an' : 'en'); }   /* Kırmızı Bahçe'den */
  function locS(w) { return "'" + (hard(w) ? 't' : 'd') + (back(w) ? 'a' : 'e'); }    /* Mondstadt'ta */
  function nameB(apos) { return "'''" + apos + TRNAME.replace(/'/g, "{{'}}") + apos + "'''"; }
  function lk(t) { var tg = target(t); if (!tg) { R.unresolved[t] = 1; return null; } return tg; }
  function otherLead(l) {
    var m, lng = (l.match(/\{\{Lang\|[^}]*\}\}/) || [''])[0];
    if (KIND === 'piece' && (m = l.match(/ is an? \[\[Artifacts?(?:\|[^\]]*)?\]\] in the set \[\[([^\]|]+)(?:\|[^\]]*)?\]\]\.\s*$/))) {
      var st = (GR && GR.set) || lk(m[1]), ar = target('Artifact') || 'Yadigâr'; if (!st) return null;
      return nameB('') + lng + ' [[' + st + ']] setinde bir [[' + ar + '|yadigardır]].';
    }
    if (KIND === 'set' && (m = l.match(/ is an? \[\[Artifact Set\]\] available at (.+?) rarit(?:y|ies)(?: which can be obtained from (.+?))?\.\s*$/))) {
      var rar = m[1].replace(/\[\[(:Category:(\d)-Star Artifacts)\|\d-star\]\]/g, '[[$1|$2-yıldız]]').replace(/,? and /g, ' ve ');
      if (/[a-z]{3,}/i.test(rar.replace(/\[\[[^\]]*\]\]/g, '').replace(/\bve\b/g, ''))) return null;
      var src = '';
      if (m[2]) {
        var srcEn = m[2].replace(/ in \[\[[^\]]+\]\]$/, ''), ls = [], ok = true;
        srcEn.replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, function (x, t) { var tg = lk(t); if (!tg) ok = false; ls.push(tg); return x; });
        if (!ok || !ls.length || /[a-z]{3,}/i.test(srcEn.replace(/\[\[[^\]]*\]\]/g, '').replace(/\b(and|or)\b/g, ''))) return null;
        src = ls.map(function (t) { return '[[' + t + ']]'; }); var last = src.pop();
        src = (src.length ? src.join(', ') + ' ve ' : '') + last + abl(ls[ls.length - 1]) + ' elde edilebilen ';
      }
      var as = 'Yadigâr seti'; /* TR set sayfalarındaki yerleşik bağlantı */
      return nameB('') + lng + ', ' + src + rar + ' nadirliklerde bulunan [[' + as + '|yadigar setidir]].';
    }
    if (KIND === 'bookc' && (m = l.match(/ is an? \[\[Book Collection\]\](?: that can be found in \[\[([^\]|]+)(?:\|[^\]]*)?\]\])?\.\s*$/))) {
      var kd = 'Kitap derlemesi', rg = m[1] ? lk(m[1]) : ''; /* TR kitap sayfalarındaki yerleşik bağlantı */
      if (m[1] && !rg) return null;
      return nameB("''") + lng + ' ' + (rg ? '[[' + rg + ']]' + locS(rg) + ' bulunan ' : '') + 'bir [[' + kd + '|kitap derlemesidir]].';
    }
    return null;
  }

  /* 1.9: 1.8 {{Geridön}} notuna "Diğer diller (N _tl/_note alanı)" yazıyordu; _tl alanları da sayıldığı için çoğu sayfada yanlış.
     Madde silinir; İngilizce _note kaldıysa sayfa kurulduktan sonra doğru sayıyla geri yazılır (gdRe). */
  var GDFIX = false;
  function gdFix(l) {
    var m = l.match(/^(.*?\{\{\s*Geridön\s*)\|([^{}]*)(\}\}.*)$/);
    if (!m || !/_tl\/_note alanı/.test(m[2])) return l;
    var parts = m[2].split(/\s*;\s*/).map(function (p) {
      var q = p.match(/^([^:]+):\s*(.*)$/);
      if (!q) return /_tl\/_note alanı/.test(p) ? '' : p;
      var it = q[2].split(/\s*,\s*/).filter(function (x) { return x.trim() && !/^Diğer diller \(\d+ _tl\/_note alanı\)\.?$/.test(x.trim()); });
      return it.length ? q[1] + ': ' + it.join(', ') : '';
    }).filter(function (p) { return p.trim(); });
    GDFIX = true;
    return parts.length ? m[1] + '|' + parts.join('; ') + m[3] : m[1] + m[3];
  }
  function gdRe(t) {
    if (!GDFIX) return t;
    var di = R.engSec.filter(function (x) { return /^Diğer diller \(/.test(x); })[0];
    if (!di) { R.done.push('{{Geridön}}: "Diğer diller (_tl/_note)" maddesi kaldırıldı (İngilizce kalan _note alanı yok)'); return t; }
    R.done.push('{{Geridön}}: Diğer diller maddesi yalnız _note alanlarıyla yeniden yazıldı (' + di + ')');
    return t.replace(/\{\{\s*Geridön\s*(?:\|([^{}]*))?\}\}/, function (x, n) {
      n = (n || '').trim();
      if (/İngilizce bölümler:/.test(n)) n = n.replace(/(İngilizce bölümler:[^;]*)/, function (s) { return s.replace(/\s*$/, '') + ', ' + di; });
      else n = n ? n.replace(/[.;]?\s*$/, '; ') + 'İngilizce bölümler: ' + di : 'İngilizce bölümler: ' + di;
      return '{{Geridön|' + n + '}}';
    });
  }
  /* 1.9: {{Artifact Set Navbox|X}} — şablon X'i başlık bağlantısı ([[X]]) ve kategori adı (Artifact X Artifacts) olarak kullanıyor;
     TR sayfalarda X setin Türkçe adı. EN'den gelen İngilizce ad oyundaki Türkçe adla değiştirilir. */
  function navFix(lines) {
    return lines.map(function (l) {
      return l.replace(/(\{\{\s*Artifact[ _]Set[ _]Navbox\s*\|\s*)([^|{}=]+?)(\s*(?:\||\}\}))/g, function (x, a, n, b) {
        var tr = KIND === 'set' && GR && GR.tr ? GR.tr : KIND === 'piece' && GR && GR.set ? GR.set : null;
        if (!tr) { var rs = ID.rs[n.toLowerCase()]; tr = (rs && rs.tr) || target(n); }
        if (!tr) { if (!/[çğıöşüİ]/.test(n)) R.unresolved[n + ' (Artifact Set Navbox)'] = 1; return x; }
        if (tr !== n) R.done.push('Gezinti: {{Artifact Set Navbox}} Türkçe set adıyla yazıldı (' + n + ' → ' + tr + ')');
        return a + tr + b;
      });
    });
  }

  /* --- giriş: {{Description}} ve giriş cümlesi --- */
  function preamble() {
    var out = [], trPre = TR.pre.join('\n'), enPre = EN.pre.join('\n');
    TR.pre.forEach(function (l) { if (/\{\{\s*Geridön/.test(l)) out.push(gdFix(l)); });
    var ib = infobox(); if (ib) out.push(ib);
    var enRest = IB_EN ? enPre.slice(0, IB_EN.s) + enPre.slice(IB_EN.e) : enPre;
    var trRest = IB_TR ? trPre.slice(0, IB_TR.s) + trPre.slice(IB_TR.e) : trPre;
    var trLines = trRest.split('\n').filter(function (l) { return l.trim() && !/\{\{\s*Geridön/.test(l); });
    var used = {};
    enRest.split('\n').forEach(function (l) {
      if (!l.trim()) { out.push(l); return; }
      var m = l.match(/^\{\{Description\|([\s\S]*)\}\}\s*$/);
      if (m) {
        var t0 = trLines.filter(function (x) { return /^\{\{Description\|/.test(x); })[0]; if (t0) used[t0] = 1;
        if (GR && GR.descTr && (KIND === 'weapon' || KIND === 'piece')) { var d0 = '{{Description|' + linkify(gclean(GR.descTr).replace(/\n/g, '<br>'), enLinks(m[1]), { d: '' }) + '}}', d = t0 ? keepTr(t0, d0) : d0; if (t0 && t0 !== d) R.done.push('{{Description}} oyundaki metne eşitlendi'); out.push(d); }
        else out.push(t0 || l);
        return;
      }
      var lead = KIND !== 'weapon' ? null : l.match(/^(\{\{Lang\|'''[^']+'''((?:\|[^}]*)?)\}\}|'''[^']+''') is an? (\[\[[Ff]org(?:e|ing)(?:\|forge)?\]\]able |\[\[[Ff]orging\|forgeable\]\] |forgeable )?(\d)-Star \[\[(\w+)(?:\|[^\]]*)?\]\]\.(?: It is part of the \[\[([^\]|]+)(?:\|[^\]]*)?\]\]\.)?\s*$/);
      /* TR giriş cümlesi: ''' ile başlayan ya da içinde kalın ad geçen ilk düzyazı satırı ("Aynı zamanda … '''Sürgün''', …") */
      var tLead = trLines.filter(function (x) { return !used[x] && (/^'''|^\{\{Lang\|/.test(x) || (!/^\s*[{<|]/.test(x) && x.indexOf("'''") >= 0)); })[0];
      if (/^'''|^\{\{Lang\|/.test(l)) {
        if (tLead) used[tLead] = 1;
        if (tLead && !isEng(tLead)) { out.push(tLead); return; }
        if (KIND !== 'weapon') { var ol = otherLead(l); if (ol) { R.done.push('Giriş cümlesi kuruldu'); out.push(ol); } else { out.push(l); R.engSec.push('Giriş cümlesi'); } return; }
        if (!lead) { out.push(l); R.engSec.push('Giriş cümlesi'); return; }
        var nm = "'''" + TRNAME.replace(/'/g, "{{'}}") + "'''";
        var head = lead[2] != null && /^\{\{Lang/.test(lead[1]) ? '{{Lang|' + nm + lead[2] + '}}' : nm;
        var ty = lowTR(TYPE[ucf(lead[5])] || lead[5]);
        var forge = '';
        if (lead[3]) { var fg = target('Forging'); forge = (fg ? '[[' + fg + '|işlenebilir]]' : 'işlenebilir') + ' '; if (!fg) R.unresolved['Forging'] = 1; }
        var s1 = head + ' ' + forge + lead[4] + ' yıldız bir [[' + ty + '|' + ty + copula(ty) + ']].';
        if (lead[6]) { var st = target(lead[6]); if (st) s1 += ' [[' + st + ']]' + genSuf(st) + ' bir parçasıdır.'; else { R.unresolved[lead[6]] = 1; s1 += ' It is part of the [[' + lead[6] + ']].'; R.engSec.push('Giriş cümlesi'); } }
        R.done.push('Giriş cümlesi kuruldu'); out.push(s1); return;
      }
      var same = trLines.filter(function (x) { return !used[x] && x.split(/[|}]/)[0] === l.split(/[|}]/)[0] && /^\{\{/.test(x); })[0];
      if (same) { used[same] = 1; out.push(same); return; }
      /* düzyazı satırı: TR'de sıradaki kullanılmamış Türkçe düzyazı satırı varsa onu al */
      if (!/^\s*[{<]/.test(l)) {
        var tp = trLines.filter(function (x) { return !used[x] && !/^\s*[{<]/.test(x) && !/^'''|^\{\{Lang\|/.test(x); })[0];
        if (tp && !isEng(tp)) { used[tp] = 1; out.push(tp); return; }
      }
      out.push(l); if (isEng(l)) R.engSec.push('Giriş');
    });
    trLines.forEach(function (x) { if (!used[x] && !/^\{\{Description\|/.test(x) && !/^'''|^\{\{Lang\|/.test(x)) { out.push(x); R.done.push('TR girişteki satır korundu: ' + x.slice(0, 40)); } });
    return out;
  }

  /* --- hikâye (Açıklama bölümü): oyundaki Readable metin --- */
  async function fetchTxt(paths) {
    var o = [];
    for (var i = 0; i < paths.length; i++) { var r = await fetch(GH + paths[i]); if (!r.ok) { R.flags.push('Oyun metninin Türkçe dosyası bulunamadı: ' + paths[i]); return null; } o.push((await r.text()).replace(/\r/g, '')); }
    return o;
  }
  var STORY = null, VOLS = null;
  if (GR && KIND === 'weapon' && GR.story.length) STORY = await fetchTxt(GR.story.map(function (x) { return x[1]; }));
  /* 1.3: hikâye dosyası depoda yoksa Saccharose'dan yapıştırılan hikâye */
  if (KIND === 'weapon' && !STORY && W && W.saccStory) { STORY = [W.saccStory]; R.flags = R.flags.filter(function (f) { return !/Türkçe dosyası bulunamadı/.test(f); }); R.done.push('Açıklama için Saccharose\'dan yapıştırılan hikâye kullanıldı'); }
  else if (GR && KIND === 'piece' && GR.story.length) STORY = await fetchTxt(GR.story);
  else if (GR && KIND === 'book' && GR.read.length) STORY = await fetchTxt(GR.read);
  else if (GR && KIND === 'bookc') { VOLS = []; for (var vi = 0; vi < GR.vols.length; vi++) { var vt = await fetchTxt(GR.vols[vi].read); VOLS.push({ descTr: GR.vols[vi].descTr, text: vt ? vt.join('\n\n') : null }); } }
  /* satır sonu biçimi: TR sayfa <br><!--⏎--> kullanıyorsa onu, yoksa EN'dekini izle */
  function brStyle(enBody, trBody) {
    var t = (trBody || []).join('\n'), e = enBody.join('\n');
    var tag = (t.match(/<br\s*\/?>/i) || e.match(/<br\s*\/?>/i) || ['<br>'])[0];
    if (/<br\s*\/?><!--\n-->/i.test(t)) return { line: tag + '<!--\n-->', para: tag + tag + '<!--\n-->' };
    var nl = (e.match(/<br\s*\/?>\n/gi) || []).length, inl = (e.match(/<br\s*\/?>(?!\n)/gi) || []).length;
    return { line: nl >= inl ? tag + '\n' : tag, para: '\n\n' };
  }
  function storyText(raw, enBody, trBody, key) {
    var st = brStyle(enBody, trBody);
    var paras = gclean(raw).trim().split(/\n\s*\n/).map(function (p) { return p.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).join('\u0002'); });
    var enParas = enBody.join('\n').replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n').trim().split(/\n\s*\n/);
    if (enParas.length === paras.length) { var base = 0; paras = paras.map(function (p, i) { var r = linkify(p, enLinks(enParas[i]), Object.assign({}, key, { b: base })); base += trSegN(p); return r; }); }
    else { var all = linkify(paras.join('\u0003'), enLinks(enBody.join('\n')), key); paras = all.split('\u0003'); }
    if (/\{\{w\|/.test(enBody.join('\n'))) R.flags.push('EN metindeki Vikipedi bağlantıları ({{w|…}}) Türkçe metne eklenmedi.');
    return paras.map(function (p) { return p.replace(/\u0002/g, st.line); }).join(st.para).split('\n');
  }

  /* --- galeri --- */
  function gallery(enBody, trBody) {
    var trCap = {}; trBody.forEach(function (l) { var i2 = l.indexOf('|'); if (i2 > 0 && !/gallery/.test(l)) trCap[l.slice(0, i2).trim()] = l.slice(i2 + 1).trim(); else if (l.trim() && !/[<{]/.test(l)) trCap[l.trim()] = ''; });
    var seen = {}, out = [], inG = false;
    enBody.forEach(function (l) {
      if (/^\s*<gallery/i.test(l)) { inG = true; out.push(l); return; }
      if (/^\s*<\/gallery>/i.test(l)) {
        inG = false;
        Object.keys(trCap).forEach(function (f) { if (!seen[f] && enBody.join('\n').indexOf(f) < 0) { seen[f] = 1; out.push(f + (trCap[f] ? '|' + trCap[f] : '')); R.moved.push(f + ' (Galeri)'); } });
        out.push(l); return;
      }
      if (!inG || !l.trim()) { out.push(l); return; }
      var i2 = l.indexOf('|'), f = (i2 < 0 ? l : l.slice(0, i2)).trim(), c = i2 < 0 ? '' : l.slice(i2 + 1).trim();
      seen[f] = 1;
      if (trCapOk(trCap[f])) { out.push(f + '|' + trCap[f]); return; }
      var x = capTr(c); if (x.eng) R.engCap.push(plain(x.s).trim() || f);
      out.push(f + (x.s ? '|' + x.s : ''));
    });
    return out;
  }

  /* --- diğer diller --- */
  function otherLang(enBody, trBody) {
    var et = findTpl(enBody.join('\n'), 'Other Languages'); if (!et) return trBody.length ? trBody : enBody;
    var tt = findTpl(trBody.join('\n'), 'Other Languages'), pe = params(et.t), pt = tt ? params(tt.t) : [];
    var nEng = 0;
    var out = pe.map(function (p) {
      var v = p.v, tv = pget(pt, p.k);
      if (/^(\d+_)?tr_tl$/.test(p.k)) v = '';
      else if (tv != null && tv.trim() && tv.trim() !== p.v.trim() && (/_(tl|note)$/.test(p.k) || (isEngish(p.v) && !isEngish(tv)))) v = tv;
      else if (/_note$/.test(p.k) && v.trim() && isEngish(v)) nEng++; /* 1.9: _tl çevrilmez; yalnız _note sayılır */
      if (/^(\d+_)?tr$/.test(p.k) && GR) { var want = W ? (p.k === '1_tr' ? W.tr : p.k === '2_tr' ? W.affTr : null) : (p.k === 'tr' || p.k === '1_tr' ? GR.tr : null); if (want && v.trim() && v.trim() !== want) R.flags.push('Diğer diller: ' + p.k + ' "' + v.trim() + '", oyunda "' + want + '".'); }
      return { k: p.k, v: v };
    });
    pt.forEach(function (p) { if (!phas(out, p.k)) out.push(p); });
    if (nEng) R.engSec.push('Diğer diller (' + nEng + ' _note alanı)');
    var all = enBody.join('\n');
    return (all.slice(0, et.s) + tplOut('Other Languages', out, tt ? tt.t : null) + all.slice(et.e)).split('\n');
  }
  function noTpl(s) { var p; do { p = s; s = s.replace(/\{\{[^{}]*\}\}/g, ' '); } while (s !== p); return s; }
  function isEngish(v) { return /[a-z]/i.test(v) && !/[çğıöşüİ]/.test(v); }

  /* --- bölümleri kur --- */
  var out = preamble(), l2th = '';
  EN.secs.forEach(function (s, idx) {
    var key = s.lv <= 2 ? s.t : s.l2 + '>' + s.t;
    var th = headTr(s.t), hl = new Array(s.lv + 1).join('=') + th + new Array(s.lv + 1).join('=');
    if (s.lv <= 2) l2th = th;
    /* TR bölümü: EN anahtarıyla, bulunamazsa çevrilmiş başlığıyla (Cilt 1, Sayfa 1…) */
    var trS = TRSEC[key]; if (!trS || USEDS.has(trS)) trS = TRLIT[s.lv <= 2 ? th : l2th + '>' + th] || null;
    if (trS && USEDS.has(trS)) trS = null;
    if (trS) USEDS.add(trS);
    var eb = s.body, tb = trS ? trS.body : [];
    /* EN'de bölümün sonundaki yorum işaretleri (sonraki başlığı yoruma alan) yerinde kalsın */
    var tail = []; var bb = eb.slice(); while (bb.length && (isMark(bb[bb.length - 1]) || !bb[bb.length - 1].trim())) tail.unshift(bb.pop());
    var res;
    var pgn = KIND === 'weapon' ? s.t.match(/^Page #?\s*(\d+)$/) : null;
    if (s.c) { res = hasBody(tb) ? body(tb) : body(bb); if (hasBody(tb) && trS && !trS.c) R.flags.push('"' + th + '" EN\'de yoruma alınmış, ama TR\'de içerik var; içerik şimdi yorumun içinde kaldı, denetle.'); }
    else if (pgn && s.l2 === 'Description' && STORY && STORY[+pgn[1] - 1] != null) {
      if (hasBody(tb) && !isEng(tb.join('\n'))) res = body(tb);
      else { res = storyText(STORY[+pgn[1] - 1], bb, tb, { h: th }); R.done.push('Açıklama ' + th + ' oyundaki hikâyeyle kuruldu'); }
    }
    else if (s.t === 'Description' && STORY && hasBody(bb)) {
      if (hasBody(tb) && !isEng(tb.join('\n'))) res = body(tb);
      else { var sub = /^\s*=+/.test(bb.join('\n')) ? null : STORY.join('\n\n'); res = storyText(sub || STORY[0], bb, tb, { h: th }); R.done.push('Açıklama bölümü oyundaki hikâyeyle kuruldu'); }
    }
    else if (KIND === 'bookc' && (pgn = s.t.match(/^Vol\.?\s*(\d+)$/i)) && VOLS && VOLS[+pgn[1] - 1] && VOLS[+pgn[1] - 1].text != null) {
      var V0 = VOLS[+pgn[1] - 1];
      if (hasBody(tb) && !isEng(noTpl(tb.join('\n'))) && !isEng(tb.join('\n'))) res = body(tb);
      else {
        var eb2 = body(bb).filter(function (l) { return !/^\{\{Description\|/.test(l); }), tdesc = tb.filter(function (l) { return /^\{\{Description\|/.test(l) && !isEng(l); })[0];
        var edl = body(bb).filter(function (l) { return /^\{\{Description\|/.test(l); })[0] || '';
        var dl = tdesc || (V0.descTr ? '{{Description|' + linkify(gclean(V0.descTr).replace(/\n/g, '<br>').trim(), enLinks(edl), { d: th }) + '}}' : null);
        res = (dl ? [dl, ''] : []).concat(storyText(V0.text, eb2, tb, { h: th }));
        if (eb2.some(function (l) { return /^=|^\{\{(?!Description)/.test(l); })) R.flags.push(th + ': EN bölümünde metin dışında içerik var (alt başlık ya da şablon); denetle.');
        R.done.push(th + ' oyundaki metinle kuruldu');
      }
    }
    else if (KIND === 'book' && /^Text$/i.test(s.t) && STORY) {
      if (hasBody(tb) && !isEng(tb.join('\n'))) res = body(tb);
      else { res = storyText(STORY.join('\n\n'), body(bb), tb, { h: th }); R.done.push(th + ' bölümü oyundaki metinle kuruldu'); }
    }
    else if (s.t === 'Gallery') res = gallery(body(bb), tb);
    else if (s.t === 'Other Languages') res = otherLang(body(bb), body(tb));
    else {
      var tj = tb.join('\n');
      res = hasBody(tb) && (!isEng(tj) || (NOFLAG.test(s.t) && !isEng(noTpl(tj)))) ? body(tb) : body(bb);
      var rj = res.join('\n');
      if (hasBody(res) && (engLine(noTpl(rj)) || (!NOFLAG.test(s.t) && engLine(rj)))) R.engSec.push(th);
    }
    res = navFix(res);
    /* 1.9.1: EN'den gelen kuyruk işaretleri (<!-- / -->) eklenecekse TR gövdesinin sonundaki aynı işaretler atılır; yoksa yorum iç içe girer ve sayfada "-->" görünür */
    if (tail.some(isMark)) while (res.length && (isMark(res[res.length - 1]) || !res[res.length - 1].trim())) res.pop();
    out.push(hl); out.push.apply(out, res);
    if (res.length) out.push('');
    out.push.apply(out, tail.filter(function (l) { return l.trim(); }));
    if (tail.some(function (l) { return l.trim(); })) out.push('');
  });
  /* TR'de olup EN'de olmayan bölümler: Kaynakça/Gezinti öncesine */
  var orphan = [];
  TR.secs.forEach(function (s) {
    if (USEDS.has(s) || !hasBody(s.body) || s.c) return;
    /* içeriği zaten yeni sayfada aynen duran bölüm (ör. eski adlı {{Featured}} bölümü) tekrarlanmaz */
    var have = new Set(out.map(function (l) { return l.trim(); }));
    if (body(s.body).every(function (l) { return !l.trim() || isMark(l) || have.has(l.trim()); })) { R.done.push('Eski başlıklı yinelenen bölüm atlandı: ' + s.t); return; }
    orphan.push(new Array(s.lv + 1).join('=') + s.t + new Array(s.lv + 1).join('='));
    orphan.push.apply(orphan, body(s.body)); orphan.push('');
    R.moved.push(s.t + ' (bölüm)');
  });
  if (orphan.length) {
    var at = out.findIndex(function (l) { return /^==\s*(Kaynakça|Gezinti)\s*==\s*$/.test(l); });
    var blk = ['<!-- Sayfa onarıcı: TR\'de olup EN\'de bulunmayan bölümler -->'].concat(orphan);
    if (at < 0) out = out.concat(blk); else out.splice.apply(out, [at, 0].concat(blk));
  }
  /* kategoriler ve dil bağlantıları */
  while (out.length && !out[out.length - 1].trim()) out.pop();
  if (TR.cats.length) { out.push(''); out.push.apply(out, TR.cats); }
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  EN.langs.concat(TR.langs).forEach(function (l) { var m = l.match(/^\[\[([a-z-]+):/); if (m && m[1] !== 'tr' && !langs.some(function (x) { return x.indexOf('[[' + m[1] + ':') === 0; })) langs.push(l); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  text = gdRe(out.join('\n').replace(/\n{3,}/g, '\n\n'));

  setText(text);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (' + KNAME[KIND] + '): EN sayfayla eşitleme, oyun içi metinler'; }

  /* --- rapor --- */
  var un = Object.keys(R.unresolved);
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  /* 1.7: rapordaki satırın düzenleyicideki yeri — infobox alanının değeri, {{Description|…}} içi ya da bölüm gövdesi */
  function keyLab(k) { return !k ? '' : k.p ? k.p : k.h ? k.h : k.d ? k.d + ' · Description' : 'Description'; }
  function reEsc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function locate(k) {
    if (!k) return null;
    var txt = getText(), st = -1, en = -1, m, from = 0;
    if (k.p) { m = new RegExp('^\\|\\s*' + reEsc(k.p) + '\\s*=[ \\t]?', 'm').exec(txt); if (!m) return null; st = m.index + m[0].length; en = txt.indexOf('\n', st); }
    else {
      if (k.h || k.d) { m = new RegExp('^=+\\s*' + reEsc(k.h || k.d) + '\\s*=+[ \\t]*$', 'm').exec(txt); if (!m) return null; from = m.index + m[0].length; }
      if (k.h) {
        st = from + 1; var nx = /^=+[^=\n]+=+[ \t]*$/m.exec(txt.slice(st)); en = nx ? st + nx.index : txt.length;
        while (en > st && /\s/.test(txt.charAt(en - 1))) en--;
        if (k.n != null) { var sg = segAt(txt, st, en, k.n); if (sg) { st = sg.st; en = sg.en; } }
      } else {
        var di = txt.indexOf('{{Description|', from); if (di < 0) return null;
        st = di + 14; var le = txt.indexOf('\n', st); if (le < 0) le = txt.length; en = txt.lastIndexOf('}}', le); if (en < st) en = le;
      }
    }
    if (en < 0) en = txt.length;
    return { st: st, en: en, line: txt.slice(0, st).split('\n').length };
  }
  /* 1.9.2: bölüm gövdesinde n. satırı (segment) bulur; ayraçlar storyText'in yazdığı <br>, <br><!--⏎--> ve boş satır. Kitap ciltlerinin başındaki {{Description}} satırı sayılmaz. */
  function segAt(txt, a, b, n) {
    var body = txt.slice(a, b), off = 0, m, i = 0, s0;
    var dm = body.match(/^\{\{Description\|[^\n]*\n[ \t]*\n?/); if (dm) off = dm[0].length;
    var re = /(?:<br\s*\/?>[ \t]*)+(?:<!--\n-->)?\n?|\n[ \t]*\n+/g; re.lastIndex = off; s0 = off;
    while ((m = re.exec(body))) { if (i === n) return { st: a + s0, en: a + m.index }; i++; s0 = m.index + m[0].length; }
    return i === n ? { st: a + s0, en: b } : null;
  }
  function goTo(k) {
    var p = locate(k); if (!p) { alert(keyLab(k) + ' bulunamadı.'); return; }
    try { $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('scrollToCaretPosition'); } catch (e) {}
    var ed = document.querySelector('.cm-editor') || TA; ed.scrollIntoView({ block: 'nearest' });
  }
  var KEYS = [];
  function where(k) { if (!k) return ''; var p = locate(k), i = KEYS.push(k) - 1; return ' <a href="#" class="so-go" data-i="' + i + '" title="Konuma git">' + esc(keyLab(k)) + (p ? ' · ' + (k.ap ? '~' : '') + 'satır ' + p.line : '') + '</a>'; }
  if (!TEST) {
    P.addEventListener('mousedown', function (e) { if (e.target.closest('.so-go, .so-lk')) e.preventDefault(); });
    P.addEventListener('click', function (e) { var a = e.target.closest('.so-go'); if (a) { e.preventDefault(); goTo(KEYS[+a.getAttribute('data-i')]); } });
  }
  function dedupe(a) { var seen = {}; return a.filter(function (x) { var q = keyLab(x.k) + '|' + x.tg; if (seen[q]) return false; seen[q] = 1; return true; }); }
  R.engSec = uniq(R.engSec); R.engCap = uniq(R.engCap); R.done = uniq(R.done); R.flags = uniq(R.flags);
  R.nolink = dedupe(R.nolink); R.guessed = dedupe(R.guessed); R.other = dedupe(R.other);
  if (R.done.length) log('<hr><b>Yapılanlar</b><br>' + R.done.map(esc).join('<br>'));
  if (R.engSec.length) log('<b>İngilizce kalan bölümler (' + R.engSec.length + ')</b> — elle çevrilecek: ' + R.engSec.map(esc).join(', '));
  if (R.engCap.length) log('<b>İngilizce kalan altyazılar (' + R.engCap.length + ')</b>:<br>' + R.engCap.map(esc).join('<br>'));
  if (un.length) log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>'));
  if (R.guessed.length) log('<b>Tahmini bağlantılar (' + R.guessed.length + ')</b> — gözden geçir:<br>' + R.guessed.map(function (x) { return esc(x.tg) + ' ← ' + esc(x.a) + ' <span style="color:#777">(EN: ' + esc(x.d) + ')</span>' + where(x.k); }).join('<br>'));
  if (R.other.length) {
    var ob = log('<b>Zaten başka bir hedefe bağlı (' + R.other.length + ')</b> — EN\'ye göre hedef farklı; uygunsa değiştir:');
    R.other.forEach(function (o) {
      var row = document.createElement('div'); row.style.margin = '2px 0';
      row.innerHTML = '<button type="button" class="so-lk">Hedefi değiştir</button> ' + esc(o.full) + ' → <b>' + esc(o.tg) + '</b> <span style="color:#777">(EN: ' + esc(o.d) + ')</span>' + where(o.k);
      row.querySelector('button').onclick = function () {
        var p = locate(o.k); if (!p) { alert(keyLab(o.k) + ' bulunamadı.'); return; }
        var seg = getText().slice(p.st, p.en); if (seg.indexOf(o.full) < 0) { alert('Bağlantı bu konumda artık yok.'); return; }
        var nl = seg.replace(o.full, sameFirst(o.disp, o.tg) ? '[[' + o.disp + ']]' : '[[' + o.tg + '|' + o.disp + ']]');
        $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('replaceSelection', nl);
        row.style.opacity = '.5'; this.textContent = 'Değiştirildi'; this.disabled = true;
      };
      ob.appendChild(row);
    });
  }
  if (R.nolink.length) {
    var ub = log('<b>Hedefi belli ama metinde bulunamadı (' + R.nolink.length + ')</b> — konuma tıkla, karşılığını seç, düğmeye bas:');
    R.nolink.forEach(function (u) {
      var row = document.createElement('div'); row.style.margin = '2px 0';
      row.innerHTML = '<button type="button" class="so-lk">Seçimi bağla</button> ' + esc(u.tg) + ' <span style="color:#777">(EN: ' + esc(u.d) + ')</span>' + where(u.k);
      row.querySelector('button').onclick = function () {
        var sel = ''; try { sel = $(TA).textSelection('getSelection'); } catch (e) {}
        if (!sel || /[\[\]\n|]/.test(sel)) { alert('Önce düzenleme kutusunda bağlanacak ifadeyi seç (tek satır, köşeli parantezsiz).'); return; }
        $(TA).textSelection('replaceSelection', sameFirst(sel, u.tg) ? '[[' + sel + ']]' : '[[' + u.tg + '|' + sel + ']]');
        row.style.opacity = '.5'; this.textContent = 'Bağlandı';
      };
      ub.appendChild(row);
    });
  }
  if (R.red.length) log('<b>TR sayfası olmayan adlar kırmızı bağlantı olarak eklendi (' + R.red.length + ')</b>: ' + uniq(R.red).map(esc).join(', '));
  if (R.moved.length) log('<b>TR\'de olup EN\'de olmayanlar</b> — silinmedi: ' + R.moved.map(esc).join(', '));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!un.length && !R.engSec.length && !R.engCap.length) log('<b style="color:#2f8f6f">Sayfada İngilizce kalan bölüm ya da eksik terim yok.</b> Farkı denetledikten sonra {{Geridön}}\'ü kaldırabilirsin.');

  /* --- Saccharose kutusu (1.3): depoda olmayan silah --- */
  if (SACC && !TEST) {
    log('<hr><b>Saccharose metni</b> — <a href="https://saccharose.wiki/genshin/weapons/' + esc(WID) + '" target="_blank" rel="noopener">silahın Saccharose sayfasını aç</a> (çıktı dili Türkçe). "Name" satırından son "Level 5" metnine kadar seçip kopyala, buraya yapıştır:'
      + '<br><textarea id="so-sacc" style="width:100%;height:90px;font:12px monospace;box-sizing:border-box"></textarea>'
      + '<br>Açıklama (hikâye), isteğe bağlı — Story › Readable altındaki metin; yukarıdaki kutuya "Copy" satırıyla birlikte yapıştırdıysan burayı boş bırak. Depodaki hikâye dosyası varsa o kullanılır:'
      + '<br><textarea id="so-sacc-st" style="width:100%;height:70px;font:12px monospace;box-sizing:border-box"></textarea>'
      + '<br><button type="button" id="so-sacc-go">Kaydet ve yeniden çalıştır</button>' + (W.sacc ? ' <button type="button" id="so-sacc-del">Kayıtlı metni sil</button> <span style="color:#777">Kayıtlı: ' + esc(W.tr || '?') + ' · ' + W.effTr.filter(Boolean).length + ' saflaştırma' + (W.saccStory ? ' · hikâye' : '') + '</span>' : ''));
    P.querySelector('#so-sacc-go').onclick = async function () {
      var o = parseSacc(P.querySelector('#so-sacc').value), st = P.querySelector('#so-sacc-st').value.trim();
      if (st) o.story = st;
      if (W.sacc) { var old = await iget('sacc:' + WID); if (old) { if (!o.tr && !o.affTr && !o.effTr.length) { o.tr = old.tr; o.descTr = old.descTr; o.affTr = old.affTr; o.effTr = old.effTr || []; } if (!o.story && old.story) o.story = old.story; } }
      if (!o.tr && !o.affTr && !o.effTr.length && !o.story) { alert('Metinde Name / Passive / Level satırları ya da hikâye bulunamadı. Saccharose sayfasındaki tabloyu kopyaladığından emin ol.'); return; }
      await iset('sacc:' + WID, o); setText(ORIG); P.remove(); rerun();
    };
    var dl = P.querySelector('#so-sacc-del'); if (dl) dl.onclick = async function () { await idel('sacc:' + WID); setText(ORIG); P.remove(); rerun(); };
  }

  /* --- {{Geridön}} notu --- */
  function clean(s) { return String(s).replace(/<[^>]*>/g, ' ').replace(/[|={}\[\];]/g, '').replace(/,/g, ' ').replace(/\s+/g, ' ').trim(); }
  function gdLists() {
    var txt = getText();
    return { 'Eklenecekler': un.map(clean).filter(Boolean), 'İngilizce bölümler': R.engSec.map(clean).filter(Boolean),
      'İngilizce altyazılar': R.engCap.filter(function (c) { return txt.indexOf(c) >= 0 || true; }).map(function (c) { c = clean(c); return c.length > 60 ? c.slice(0, 57) + '…' : c; }).filter(Boolean) };
  }
  var GL0 = gdLists(), gdN = GL0['Eklenecekler'].length + GL0['İngilizce bölümler'].length + GL0['İngilizce altyazılar'].length;
  if (gdN && !TEST) {
    log('<b>{{Geridön}} notu</b><br>'
      + '<label><input type="checkbox" class="so-gd" value="Eklenecekler" checked> eksik terimler (' + GL0['Eklenecekler'].length + ')</label> '
      + '<label><input type="checkbox" class="so-gd" value="İngilizce bölümler" checked> İngilizce bölümler (' + GL0['İngilizce bölümler'].length + ')</label> '
      + '<label><input type="checkbox" class="so-gd" value="İngilizce altyazılar" checked> İngilizce altyazılar (' + GL0['İngilizce altyazılar'].length + ')</label><br>'
      + '<button type="button" id="so-ekle">{{Geridön}} etiketine ekle</button>');
    P.querySelector('#so-ekle').onclick = function () {
      var lists = gdLists(), pick = [].slice.call(P.querySelectorAll('.so-gd:checked')).map(function (c) { return c.value; });
      var txt = getText(), RE = /\{\{\s*Geridön\s*(?:\|([^{}]*))?\}\}/, m = txt.match(RE), nt;
      function merge(note) {
        note = (note || '').trim();
        pick.forEach(function (lab) {
          var add = lists[lab]; if (!add.length) return;
          var re = new RegExp(lab + ':\\s*([^;' + (lab === 'Eklenecekler' ? '.' : '') + ']*)'), em = note.match(re);
          var have = em ? em[1].split(/\s*,\s*/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
          add.forEach(function (t) { if (have.indexOf(t) < 0) have.push(t); });
          var part = lab + ': ' + have.join(', ');
          if (em) note = note.replace(re, part); else note = note ? note.replace(/[.;]?\s*$/, '; ') + part : part;
        });
        return note;
      }
      if (m) nt = txt.replace(RE, '{{Geridön|' + merge(m[1]) + '}}');
      else if (/\{\{\s*Geridön/.test(txt)) { alert('{{Geridön}} etiketinin içinde şablon var; listeyi elle ekle.'); return; }
      else nt = '{{Geridön|' + merge('') + '}}\n' + txt;
      setText(nt); this.textContent = 'Eklendi'; this.disabled = true;
    };
  }
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button> <button id="so-ref">Veriyi yenile</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
    P.querySelector('#so-ref').onclick = async function () { V = await dataVer(true); await idel('tmEN'); await idel('tmTR'); TMC = {}; await gameData(true); await itemData(true); await en2trMap(true); await learnMem(true); log('Veri yenilendi; aracı yeniden çalıştır.'); };
  }
  window.sayfaOnariciRapor = R;
  if (TEST) TEST.R = R;
} catch (err) {
  log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err));
  if (TEST) TEST.err = String(err && err.stack || err);
}
})();
