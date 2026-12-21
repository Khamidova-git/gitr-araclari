/* GITR Onarıcı — Sürüm modülü (surum-onarici.js, sürüm 1.2.2, 2026-12-21)
 *  1.2.2: description satırı bilgi kutusunun kapanışıyla (}}) aynı satırdaysa kapanış korunur (4.6'da şablon açık kalıyordu).
 *  Sürüm/X sayfalarını EN vikideki Version/X sayfasından, Sayfa Kılavuzları'ndaki "Sürüm sayfaları" düzenine göre kurar.
 *  Sayfa onarıcı adı "Sürüm/" ile başlayan sayfalarda modülü bu depodan yükler (Khamidova-git/gitr-araclari).
 *
 * NE YAPAR
 *  - {{Version}} bilgi kutusu: title Türkçe (Sözlük > Sürüm navkutusu), ardından engname (EN sürüm adı), bağlantı etiketleri Türkçe; 3.3 ve sonrası için
 *    duyuru bağlantıları genshin.hoyoverse.com/tr/ adresine çevrilir (Türkçe duyurular 3.3'te başlıyor; 3.4'ün bakım
 *    duyurusu Türkçe yok). TR'de Türkçe description varsa korunur.
 *  - 1.2: Veri sayfası (Kullanıcı:Khamidova/surum-veri.json, surum-veri-derleyici.js üretir) varsa:
 *      · description → fragman açıklamasının resmî Türkçesi (resmî sitedeki fragman/önizleme duyurusu), EN'deki <br> düzeniyle;
 *      · Yama sonrası düzeltmeler → HoYoLAB'daki "Ver.X Oyunun güncelleme düzeltmeleri ve iyileştirme notları"nın resmî Türkçesi.
 *        Tarih başlıkları EN'deki gibi kalır; TR bölüm aynı gün ve en yakın saatle eşlenir (EN vikide saat bazen 1 saat kaymış).
 *        Madde sayısı tutarsa madde madde yazılır, EN maddedeki bağlantılar Türkçe metindeki adın üstüne taşınır;
 *        tutmazsa EN maddeler kalır, TR metin yorum olarak eklenir ve satırlar Claude'a düşer.
 *  - Başlıklar (== ==) ve alt başlıklar (;…) HEAD/SUB tablolarıyla, cümle düzeninde.
 *  - Ad listeleri (karakterler, dilekler, silahlar, görevler, etkinlikler, kartlar, tarifler…): bağlantı hedefleri
 *    TR sayfası > Sözlük > TextMap > EN sayfanın Other Languages tr sırasıyla; görünen ad aynı kaynaklardan.
 *    Çözülemeyen hedef İngilizce kalır (kırmızı bağlantı) ve raporlanır.
 *  - Kalıp cümleler (Hiçlik Sarmalı, Ay Döngüsü, emoji seti, metin düzeltmeleri…) PAT tablosuyla Türkçeye çevrilir.
 *  - 1.1: Düzyazı satırı TextMap EN ile birebir aynıysa TR oyun metni yazılır (ham TextMap önbelleği gerekir).
 *  - Diğer düzyazı satırları İngilizce kalır; içlerindeki bağlantıların hedefi Türkçeleştirilir ([[TR hedef|EN metin]]),
 *    satır "Claude'a kalanlar" listesine düşer ve sayfaya {{Geridön}} eklenir. Bu satırlar Claude'a gönderilir:
 *    3.3 ve sonrasında Türkçe duyurudan, öncesinde çeviriyle tamamlanır (Proje: claude/surum-onarici-notu.md).
 *  - TR'de zaten Türkçe olan bölümler korunur (bölüm düzeyinde).
 *  - Galeri altyazıları, Müzik tablosu, Diğer diller, Bakınız, Gezinti ({{Sürüm navkutusu}}), dil bağlantıları.
 *  - Düzenleme kutusuna yazar, kaydetmez.
 */
(async function () {
'use strict';
var TEST = (typeof window !== 'undefined' && window.SURUM_TEST) || null;
var USER = TEST ? 'Khamidova' : (mw.config.get('wgUserName') || 'Khamidova');
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var VERISAYFA = 'Kullanıcı:Khamidova/surum-veri.json';
var TA = TEST ? null : document.getElementById('wpTextbox1');
var PAGE = TEST ? TEST.title : (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TEST && !TA) { alert('Sürüm onarıcı: sayfanın düzenleme ekranında çalıştır.'); return; }
if (!/^Sürüm\/./.test(PAGE)) { alert('Sürüm onarıcı yalnız Sürüm/… sayfalarında çalışır.'); return; }

/* ---------- panel ---------- */
var P = null, LOG = null, LOGT = [];
if (!TEST) {
  var old = document.getElementById('so-panel'); if (old) old.remove();
  P = document.createElement('div'); P.id = 'so-panel';
  P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:480px;max-height:72vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #6b4fd8;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
  P.innerHTML = '<b>Sayfa onarıcı · sürüm</b> <a href="#" id="so-x" style="float:right">kapat</a><div id="so-log"></div>';
  document.body.appendChild(P);
  P.querySelector('#so-x').onclick = function (e) { e.preventDefault(); P.remove(); };
  LOG = P.querySelector('#so-log');
  try { await mw.loader.using(['jquery.textSelection', 'mediawiki.util']); } catch (e) {}
}
function getText() { if (TEST) return TEST.text; try { return $(TA).textSelection('getContents'); } catch (e) { return TA.value; } }
function setText(t) { if (TEST) { TEST.out = t; return; } try { $(TA).textSelection('setContents', t); } catch (e) { TA.value = t; } }
function log(h) { if (TEST) { LOGT.push(h.replace(/<[^>]+>/g, '')); return { innerHTML: '' }; } var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); return d; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- ortak önbellek ve viki yardımcıları (sayfa onarıcı ile aynı) ---------- */
function db() { return new Promise(function (ok, no) { var r = indexedDB.open('replikOnarici', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
async function iget(k) { if (TEST) return TEST.idb ? TEST.idb[k] : null; var d = await db(); return new Promise(function (ok) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }
async function iset(k, v) { if (TEST) return; var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
async function api(base, p) { if (TEST) return TEST.api(base, p); var b = new URLSearchParams(Object.assign({ format: 'json', formatversion: '2' }, p)); var r = await fetch(base + '/api.php', { method: 'POST', body: b }); return r.json(); }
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
async function en2trMap() {
  var d = await iget('pages');
  if (d && Date.now() - d.t < 864e5) return d.m;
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
  if (TEST) return TEST.gl || null;
  try {
    var r = await fetch(mw.util.getUrl(SOZLUK, { action: 'raw' })); if (!r.ok) return null;
    var g = {}; (await r.text()).split('\n').forEach(function (l) { if (/^\s*#/.test(l)) return; var m = l.match(/^(.+?) = (.+)$/); if (m) g[m[1].trim().toLowerCase()] = m[2].trim(); });
    return g;
  } catch (e) { return null; }
}
/* 1.2: resmî Türkçe metinler (surum-veri-derleyici.js üretir) */
/* sayfa yoksa action=raw 200 ve boş metin döner: "yok" ile "bozuk" ayrılır */
var VERIHATA = '';
async function veri() {
  if (TEST) return TEST.veri || null;
  try {
    var r = await fetch(mw.util.getUrl(VERISAYFA, { action: 'raw', ctype: 'application/json', t: Date.now() }));
    var t = r.ok ? await r.text() : '';
    if (!t.trim()) { VERIHATA = 'yok'; return null; }
    try { var v = JSON.parse(t); if (!v.desc && !v.yama) { VERIHATA = 'bozuk'; return null; } return v; } catch (e) { VERIHATA = 'bozuk'; return null; }
  } catch (e) { VERIHATA = 'ağ'; return null; }
}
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
function olTr(tpl) {
  var m = tpl.match(/^[ \t]*\|[ \t]*tr[ \t]*=[ \t]*(.*)$/m) || tpl.match(/^[ \t]*\|[ \t]*1_tr[ \t]*=[ \t]*(.*)$/m); if (!m) return '';
  return m[1].replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '').replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/<br\s*\/?>/gi, ' ')
    .replace(/\{\{[^{}]*\}\}/g, '').replace(/'''?/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
}
function ucf(s) { return s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s; }
function rx(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
/* sayının okunuşuna göre bulunma eki (sayfa onarıcıdaki numLoc, 40/60 düzeltmesiyle) */
function numLoc(n) { var s = String(n), d = s.slice(-1), s2 = s.slice(-2); if (s2 === '10' || s2 === '30' || s2 === '90') return "'da"; if (s2 === '20' || s2 === '50' || s2 === '70' || s2 === '80') return "'de"; if (s2 === '40' || s2 === '60') return "'ta"; return { '0': "'da", '1': "'de", '2': "'de", '3': "'te", '4': "'te", '5': "'te", '6': "'da", '7': "'de", '8': "'de", '9': "'da" }[d]; }
/* 11 → 11'deki, 9 → 9'daki */
function numKi(n) { return n + numLoc(n).replace("'ta", "'taki").replace(/'([dt][ae])$/, "'$1ki"); }

/* ---------- tablolar ---------- */
/* Bölüm başlıkları (Sayfa Kılavuzları · Sürüm sayfaları; cümle düzeni) */
var HEAD = {
  'New Content': 'Yeni içerik', 'Adjustments & Optimizations': 'Düzenlemeler ve iyileştirmeler', 'Adjustments &amp; Optimizations': 'Düzenlemeler ve iyileştirmeler',
  'Genius Invokation TCG Balance Adjustments': 'Dehanın Yakarışı Kart Oyunu denge ayarlaması', 'Balance Adjustments': 'Dehanın Yakarışı Kart Oyunu denge ayarlaması',
  'Bug Fixes': 'Giderilen sorunlar', 'Known Issues': 'Bilinen sorunlar', 'Post-patch Optimization & Fixes': 'Yama sonrası düzeltmeler ve iyileştirmeler',
  'Post-patch Optimization &amp; Fixes': 'Yama sonrası düzeltmeler ve iyileştirmeler', 'Post-Patch Optimization & Fixes': 'Yama sonrası düzeltmeler ve iyileştirmeler',
  'Preview Music': 'Müzik', 'Music': 'Müzik', 'Gallery': 'Galeri', 'Other Languages': 'Diğer diller', 'References': 'Kaynakça', 'See Also': 'Bakınız', 'See also': 'Bakınız',
  'Navigation': 'Gezinti', 'Trivia': 'Eğlenceli bilgiler', 'Notes': 'Notlar', 'Mail': 'Posta', 'Change History': 'Güncelleme geçmişi'
};
/* TR'de görülen eski başlıklar → EN anahtarı (TR bölümü korunacaksa eşlemek için) */
var ALIAS = {
  'yeni içerik': 'New Content', 'yeni içerikler': 'New Content', 'düzenlemeler ve iyileştirmeler': 'Adjustments & Optimizations', 'optimizasyonlar': 'Adjustments & Optimizations',
  'dehanın yakarışı kart oyunu denge ayarlaması': 'Genius Invokation TCG Balance Adjustments', 'giderilen sorunlar': 'Bug Fixes', 'düzeltmeler': 'Bug Fixes',
  'bilinen sorunlar': 'Known Issues', 'yama sonrası düzeltmeler ve iyileştirmeler': 'Post-patch Optimization & Fixes', 'yama öncesi optimizasyon ve düzetmeler': 'Post-patch Optimization & Fixes',
  'müzik': 'Preview Music', 'galeri': 'Gallery', 'diğer diller': 'Other Languages', 'kaynakça': 'References', 'bakınız': 'See Also', 'gezinti': 'Navigation', 'eğlenceli bilgiler': 'Trivia', 'notlar': 'Notes', 'posta': 'Mail'
};
/* ; alt başlıkları */
var SUB = {
  'New Characters': 'Yeni karakterler', 'New Character': 'Yeni karakter', 'Event Wishes': 'Etkinlik dilekleri', 'New Weapons': 'Yeni silahlar', 'New Weapon': 'Yeni silah',
  'New Artifacts': 'Yeni yadigarlar', 'New Artifact Sets': 'Yeni yadigarlar', 'New Areas': 'Yeni bölgeler', 'New Area': 'Yeni bölge', 'New Region': 'Yeni bölge', 'New Regions': 'Yeni bölgeler',
  'New Traveler Element': 'Yeni [[Gezgin]] elementi', 'New Quests': 'Yeni görevler', 'New Hidden Exploration Objectives': 'Yeni [[Gizli Keşif Hedefi|Gizli Keşif Hedefleri]]',
  'New Events': 'Yeni etkinlikler', 'New Systems': 'Yeni sistemler', 'New System': 'Yeni sistem', 'New Enemies': 'Yeni düşmanlar', 'New Bosses': 'Yeni bosslar', 'New Materials': 'Yeni malzemeler',
  'New Monster Drops': 'Yeni düşman ganimetleri', 'New Wildlife': 'Yeni vahşi hayvanlar', 'New Fish': 'Yeni balıklar', 'New Domains': 'Yeni zindanlar',
  'New Genius Invokation TCG Cards': 'Yeni Dehanın Yakarışı Kart Oyunu kartları', 'New Genius Invokation TCG Duels': 'Yeni Dehanın Yakarışı Kart Oyunu düelloları',
  'New Genius Invokation TCG Gamemodes': 'Yeni Dehanın Yakarışı Kart Oyunu oyun modları', 'New Genius Invokation TCG Game Modes': 'Yeni Dehanın Yakarışı Kart Oyunu oyun modları',
  'Recipes': 'Yeni tarifler', 'New Recipes': 'Yeni tarifler', 'New Recipe': 'Yeni tarif', 'New Specialty Dishes': 'Yeni karakter spesiyalleri', 'New Character Specialties': 'Yeni karakter spesiyalleri',
  'Achievements': 'Yeni başarımlar', 'New Achievements': 'Yeni başarımlar', 'Namecards': 'Yeni isim kartları', 'New Namecards': 'Yeni isim kartları',
  'Gadgets': 'Yeni aygıtlar', 'New Gadgets': 'Yeni aygıtlar', 'Furnishings': 'Dekorasyonlar', 'New Furnishings': 'Dekorasyonlar', 'Furnishing Sets': 'Dekorasyon setleri',
  'New Outfits': 'Yeni giysiler', 'Outfits': 'Yeni giysiler', 'Other Additions': 'Diğer güncelleme ayrıntıları', 'Other Update Details': 'Diğer güncelleme ayrıntıları', 'Spiral Abyss': 'Hiçlik Sarmalı',
  'Genius Invokation TCG': 'Dehanın Yakarışı Kart Oyunu', 'Audio': 'Ses', 'System': 'Sistem', 'Systems': 'Sistem', 'Enemies': 'Düşmanlar', 'Quests': 'Görevler', 'Characters': 'Karakterler',
  'Other': 'Diğer', 'Others': 'Diğer', 'Weapons': 'Silahlar', 'Artifacts': 'Yadigarlar', 'Domains': 'Zindanlar', 'Events': 'Etkinlikler', 'Gameplay': 'Oynanış', 'Serenitea Pot': 'Dinginçay Çaydanlığı',
  'Imaginarium Theater': 'Hayal Dünyası Tiyatrosu', 'Stygian Onslaught': 'Kasvetli Taarruz', 'Co-Op Mode': 'Eşli Mod', 'Wishes': 'Dilekler', 'Text': 'Metin', 'Other Content': 'Diğer içerikler'
};
var ELEM = { Anemo: 'Rüzgar', Geo: 'Toprak', Electro: 'Elektrik', Dendro: 'Doğa', Hydro: 'Su', Pyro: 'Ateş', Cryo: 'Buz' };
var WTYPE = { Sword: 'Kılıç', Claymore: 'Çift Elli Kılıç', Polearm: 'Mızrak', Bow: 'Yay', Catalyst: 'Katalizör' };
/* EN sayfa adlarındaki ayırt edici ekler (TR'deki yerleşik biçim; anasayfa onarıcı ile aynı) */
/* kart türleri TextMap'teki adlarla (10 Ara): Character Card = Karakter Kartı, Equipment Card = Ekipman Kartı, Event Card = Etki Kartı,
   Support Card = Destek Kartı, Summon = Minyon, Combat Status = Savaş Durumu. "Character Card Skill" TextMap'te yok (öneri). */
var ASSUF = { 'Event': 'etkinlik', 'Character Card': 'karakter kartı', 'Equipment Card': 'ekipman kartı', 'Event Card': 'etki kartı', 'Support Card': 'destek kartı',
  'Summon': 'minyon', 'Combat Status': 'savaş durumu', 'Character Card Skill': 'karakter kartı becerisi' };
/* çoğul bağlantılar: [[Hangout Event]]s */
var PLUR = { 'Hangout Event': 'Arkadaşlık Etkinlikleri', 'World Quest': 'Dünya görevleri', 'Archon Quest': 'Hükümdar görevleri', 'Story Quest': 'Hikâye görevleri', 'Elemental Skill': 'Element Becerileri', 'Elemental Reaction': 'Element Tepkimeleri' };
/* görev türleri (guide: [[Hükümdar görevi]], [[Hikâye görevi]], [[Dünya görevleri]]) */
var QTYPE = { 'Archon Quest': 'Hükümdar görevi', 'Story Quest': 'Hikâye görevi', 'World Quest': 'Dünya görevleri', 'World Quests': 'Dünya görevleri', 'Hangout Event': 'Arkadaşlık Etkinliği', 'Event Quest': 'Etkinlik görevi' };
/* bilgi kutusu bağlantı etiketleri */
var LINKLAB = [
  [/^Update Details$/, 'Güncelleme ayrıntıları'], [/^Update Maintenance (Notice|Preview)$/, 'Güncelleme bakım önizlemesi'], [/^Version Highlights$/, 'Sürümün öne çıkanları'],
  [/^Preview Page$/, 'Önizleme sayfası'], [/^Special Program$/, 'Özel Program'], [/^New Content Display Page$/, 'Yeni içerik tanıtım sayfası'],
  [/^Developers?'?s?'? Discussion(.*)$/, function (m) { return 'Geliştirme Ekibi Tartışması' + m[1]; }]
];
/* galeri altyazıları */
var CAP = [
  [/^Special Program Announcement$/, 'Özel Program Duyurusu'], [/^Special Program Coming Soon$/, 'Özel Program Yakında Başlıyor'], [/^Special Program (Already )?Ended$/, 'Özel Program Bitti'],
  [/^Preview Page Announcement$/, 'Önizleme Sayfası Duyurusu'], [/^Update Details Announcement$/, 'Güncelleme Ayrıntıları Duyurusu'], [/^Update Maintenance Announcement$/, 'Güncelleme Bakımı Duyurusu'],
  [/^Wallpaper(?: (\d+))?$/, function (m) { return 'Duvar Kâğıdı' + (m[1] ? ' ' + m[1] : ''); }], [/^Full Wallpaper(?: (\d+))?$/, function (m) { return 'Tam Boy Duvar Kâğıdı' + (m[1] ? ' ' + m[1] : ''); }],
  [/^Key Visual(?: (\d+))?$/, function (m) { return 'Anahtar Görseli' + (m[1] ? ' ' + m[1] : ''); }], [/^Splash ?[Ss]creen(?: (\d+))?$/, function (m) { return 'Açılış Görseli' + (m[1] ? ' ' + m[1] : ''); }]
];
var ROMAN = '[IVXLC]+';
/* kalıp cümleler: madde içeriğinin tamamı (bağlantılar çözülmüş hâliyle değil, EN hâliyle) eşleşir; f(m, L) Türkçe satırı döndürür.
   L(t) = EN hedefin TR bağlantısı, N(t) = TR görünen ad */
var PAT = [
  [/^Updated the monster lineup on Floor (\d+) of the (?:\[\[Spiral Abyss\]\]|Spiral Abyss)\.?$/, function (m) { return '[[Hiçlik Sarmalı]] Kat ' + numKi(m[1]) + ' canavar dizilimi güncellendi.'; }],
  [/^Updated the monster lineup on Floors? (\d+)\s*(?:-|–|to)\s*(\d+) of the (?:\[\[Spiral Abyss\]\]|Spiral Abyss)\.?$/, function (m) { return '[[Hiçlik Sarmalı]] Kat ' + m[1] + ' - Kat ' + numKi(m[2]) + ' canavar dizilimi güncellendi.'; }],
  [/^Floor (\d+) Ley Line Disorders? (?:changed|adjusted|updated) to:?$/, function (m) { return 'Kat ' + m[1] + ' Ley Hattı Bozuklukları şu şekilde düzenlendi:'; }],
  [/^Starting from the first time that the Lunar Phase refreshes after updating to Version ([\d.]+|Luna [IVX]+), the (two|three) Lunar Phases will be as follows\s*[:：]$/, function (m) { return m[1] + ' Sürümü güncellendikten sonra Ay Döngüsünün ilk defa yenilenmesinden itibaren, ' + (m[2] === 'two' ? 'iki' : 'üç') + ' Ay Döngüsü şu şekilde olacaktır:'; }],
  [/^Phase (I{1,3}): (.+)$/, function (m, L, N) { var n = N(m[2]); return n ? 'Döngü ' + m[1] + ': ' + n : null; }],
  [/^Added Set (\d+) of "\[\[Paimon's Paintings\]\]" (?:\[\[chat\]\]|chat) emojis\.?$/, function (m) { return '"[[Paimon\'un Resimleri]]" Set ' + m[1] + ' [[sohbet]] emojileri eklendi.'; }],
  [/^Added some prompts for (?:\[\[loading screen\]\]s|loading screens)\.?$/, function () { return '[[Yükleme ekranı|Yükleme Ekranına]] bazı hatırlatmalar eklendi.'; }],
  [/^Additions to \[\[([^\]|]+)\]\] category$/, function (m, L, N) { return '[[' + L(m[1]) + ']] kategorisine yeni Başarımlar'; }],
  [/^New Achievements? (?:added )?(?:to|in) the "?\[\[([^\]|]+)\]\]"? category\.?$/, function (m, L) { return '[[' + L(m[1]) + ']] kategorisine yeni Başarımlar'; }],
  [/^Fixes a text error in the item "\[\[([^\]|]+)\]\]\."?"?$/, function (m, L, N) { return '"[[' + L(m[1]) + ']]" eşyasındaki bir metin hatası giderildi.'; }],
  [/^Fixes an issue of missing sound effects in some objects\.$/, function () { return 'Bazı nesnelerdeki kayıp ses efektleri sorunu giderildi.'; }],
  [/^Updates resources related to subsequent events\.$/, function () { return 'Sonraki etkinliklerle ilgili kaynaklar güncellendi.'; }],
  [/^Optimizes the sound performance of certain quest NPCs\.$/, function () { return "Belirli görevlerdeki NPC'lerin ses performansı iyileştirildi."; }],
  [/^Optimizes certain description texts and punctuation in Genius Invokation TCG\.$/, function () { return 'Dehanın Yakarışı Kart Oyunundaki bazı açıklama metinlerinde ve noktalama işaretlerinde iyileştirmeler yapıldı.'; }],
  [/^Optimizes the defeat menu presentation in Genius Invokation TCG\.$/, function () { return 'Dehanın Yakarışı Kart Oyunundaki yenilgi menüsünün görünümünde iyileştirmeler yapıldı.'; }]
];
/* metin düzeltmeleri maddesi: "Fixes some text errors in N languages …" + EN'ye özgü alt maddeler → TR duyurusundaki maddeyle değiştirilecek */
var TEXTFIX = /^Fixes (?:some )?text errors in (?:(\d+)|some|certain) languages and optimizes (?:the )?text\./i;
var EN_WORDS = /\b(the|of|and|to|in|is|are|will|an|for|with|by|when|after|this|that|from|on|be|can|has|have|was|were|its|their|now|added|adds|fixes|fixed|optimizes|optimized|adjusts|adjusted|changes|changed|updated|updates|reach|unlock|new|some|certain|issue|whereby|abnormally|players?|travelers?)\b/i;
/* yama sonrası notlarında madde sonu fiilleri (EN'den fazla kalan son satır bunlardan birini taşımıyorsa önceki maddeye eklenir) */
var TRVERB = /(giderildi|güncellendi|düzeltildi|iyileştirildi|eklendi|düzenlendi|değiştirildi|kaldırıldı|ayarlandı|yapıldı)[.!]?\s*$/;

try {
  var text = getText(), ORIG = text;
  var R = { done: [], src: [], eng: [], claude: [], flags: [], kept: [], page: 0 };
  var M = await en2trMap(), GL = await glossary(), G = await iget('game'), V = await veri();
  if (!GL) log('<span style="color:#a60">Sözlük sayfası bulunamadı; TR sayfalar, Other Languages ve TextMap kullanılıyor.</span>');
  if (!G || !G.names) log('<span style="color:#a60">TextMap ad önbelleği yok; bir kez herhangi bir silah ya da konaklama sayfasında sayfa onarıcıyı çalıştırırsan kart, unvan ve döngü adları da TextMap\'ten çözülür.</span>');
  if (!V) log('<span style="color:#a60">' + (VERIHATA === 'yok' ? 'Veri sayfası henüz yok (<a href="' + esc(mw.util.getUrl(VERISAYFA)) + '" target="_blank">' + esc(VERISAYFA) + '</a>): hoyolab.com\'da surum-veri-derleyici.js\'i çalıştırıp "Vikiye aktar" ile kaydet.'
    : VERIHATA === 'bozuk' ? esc(VERISAYFA) + ' geçerli bir JSON değil; derleyiciyi yeniden çalıştırıp sayfayı baştan kaydet.' : esc(VERISAYFA) + ' okunamadı (bağlantı hatası).') + ' Bu çalıştırmada fragman açıklaması ve yama sonrası notları Claude\'a kalır.</span>');
  function gl(s) { return GL && s ? GL[s.toLowerCase()] : null; }
  function tmn(s) { var v = G && G.names && s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }

  /* ---------- EN sayfa ---------- */
  var REST = PAGE.replace(/^Sürüm\//, '');
  var enT = (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1];
  if (!enT) { var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE }); var pg = ll.query && ll.query.pages && ll.query.pages[0]; enT = pg && pg.langlinks ? pg.langlinks[0].title : 'Version/' + REST; }
  enT = enT.replace(/_/g, ' ').trim();
  var ENW = await wikitexts(ENB, [enT]), en = ENW[enT];
  if (!en) { log('<b style="color:#c00">EN sayfa okunamadı:</b> ' + esc(enT)); finish(); return; }
  log('Tür: <b>sürüm sayfası</b> · EN: ' + esc(enT));
  var VER = (en.match(/\|\s*version\s*=\s*([^\n|]+)/) || [])[1]; VER = VER ? VER.trim() : REST;
  var VNUM = /^Luna/i.test(VER) ? 6.0 : parseFloat(VER);
  var TRNEWS = VNUM >= 3.3;
  var VD = V && V.desc ? V.desc[VER] : null, VY = V && V.yama ? V.yama[VER] : null;

  /* ---------- Sürüm navkutusu: sürüm → TR başlık ---------- */
  var NAV = {};
  try {
    var pr = await api(TRB, { action: 'parse', text: '{{Sürüm navkutusu}}', prop: 'text', contentmodel: 'wikitext' });
    var html = pr.parse && pr.parse.text; if (html && typeof html === 'object') html = html['*'];
    String(html || '').replace(/<a [^>]*title="Sürüm\/([^"]+)"[^>]*>([^<]+)<\/a>/g, function (x, v, t) { var m = t.match(/^\s*([^\s].*?)\s+-\s+(.+?)\s*$/); if (m) NAV[v] = m[2]; });
  } catch (e) {}

  /* ---------- hedef adayları ve Other Languages ---------- */
  var OL = {}, cand = new Set();
  function addCand(t) {
    if (/^[a-z]{2,3}(-[a-z]+)?:/.test(String(t || '').trim())) return;
    t = ucf(String(t || '').replace(/_/g, ' ').trim()); if (!t || /^(File|Dosya|Category|Kategori|Image):/i.test(t) || M[t]) return;
    var i = t.indexOf('/');
    cand.add(t);
    if (i > 0) { addCand(t.slice(0, i)); return; }
    var m = t.match(/^(.+?) \(([^)]+)\)$/); if (m) addCand(m[1]);
  }
  (en.match(/\[\[[^\]|#]+/g) || []).forEach(function (x) { addCand(x.slice(2)); });
  var olT = findTpl(en, 'Other Languages'), olArg = olT ? (olT.t.match(/^\{\{\s*Other Languages\s*\|([^|}]+)/) || [])[1] : null;
  if (olArg) addCand(olArg.trim());
  if (cand.size) {
    var s0 = log('Other Languages okunuyor (' + cand.size + ' EN sayfa)…'), wt = await wikitexts(ENB, Array.from(cand));
    cand.forEach(function (t) { var o = wt[t] && findTpl(wt[t], 'Other Languages'), v = o ? olTr(o.t) : ''; if (v) OL[t] = v; });
    s0.innerHTML += ' ' + Object.keys(OL).length + ' Türkçe ad.';
  }

  /* ---------- çözüm ---------- */
  function res(T) {
    T = ucf(String(T || '').replace(/_/g, ' ').trim()); if (!T) return null;
    if (M[T]) return { v: M[T], s: 'TR sayfası' };
    var i = T.indexOf('/');
    if (i > 0) {
      var r = res(T.slice(0, i)); if (!r) return null; var part = false;
      var rest = T.slice(i + 1).split('/').map(function (p) { if (/^[\d.\-]+$/.test(p)) return p; var q = res(p); if (!q) { part = true; return p; } return q.v; });
      return { v: r.v + '/' + rest.join('/'), s: r.s + (part ? '; alt sayfa adı İngilizce kaldı' : '') };
    }
    var g = gl(T); if (g) return { v: g, s: 'Sözlük' };
    var m = T.match(/^(.+?) \(([^)]+)\)$/);
    if (m && ASSUF[m[2]]) {
      var bt = tmn(m[1]), b = bt ? { v: bt, s: 'TextMap' } : OL[T] ? { v: OL[T], s: 'Other Languages' } : res(m[1]);
      return b ? { v: b.v + ' (' + ASSUF[m[2]] + ')', s: b.s + '; ek: (' + ASSUF[m[2]] + ')' } : null;
    }
    /* TextMap oyunun kendi verisi: Other Languages'ten önce gelir (EN sayfalarda birden çok Other Languages olabiliyor) */
    var t = tmn(T);
    if (t) return { v: t, s: 'TextMap' + (OL[T] && OL[T] !== t ? ' — Other Languages başka diyor: ' + OL[T] : '') };
    if (OL[T]) return { v: OL[T], s: 'Other Languages' + (OL[T] === T ? ', yazılışı aynı' : '') };
    if (QTYPE[T]) return { v: QTYPE[T], s: 'görev türü tablosu' };
    return null;
  }
  /* görünen ad (bağlantısız): Sözlük > TextMap > TR sayfa adı (parantezsiz) > Other Languages */
  function nameOf(s) {
    s = String(s || '').trim(); if (!s) return null;
    var g = gl(s); if (g) return g;
    var t = tmn(s); if (t) return t;
    var r = res(s); if (r) return r.v.replace(/ \([^)]*\)$/, '').replace(/\/.*$/, '');
    return null;
  }
  var SEEN = {};
  function note(arr, k, v) { if (!SEEN[k]) { SEEN[k] = 1; arr.push(v); } }
  function L(enLink) {
    var r = res(enLink);
    if (!r) { note(R.eng, 'e' + enLink, enLink); return enLink; }
    if (r.s === 'TR sayfası') R.page++; else note(R.src, 's' + enLink, enLink + ' → ' + r.v + ' (' + r.s + ')');
    return r.v;
  }
  function N(s) { var n = nameOf(s); if (!n) note(R.eng, 'n' + s, s + ' (ad)'); return n; }
  function base(t) { return t.replace(/\/.*$/, '').replace(/ \([^)]*\)$/, ''); }

  /* bağlantıyı çevir. mode 'name': görünen ad Türkçeleşir; 'keep': görünen metin İngilizce kalır (düzyazı satırları) */
  function link(target, disp, mode) {
    var T = target.trim(), D = disp == null ? null : disp;
    if (/^(File|Dosya|Image|Category|Kategori):/i.test(T) || /^:/.test(T)) return '[[' + T + (D != null ? '|' + D : '') + ']]';
    var tg = L(T);
    if (mode === 'keep') { var shown = D != null ? D : T; return '[[' + tg + (tg !== shown ? '|' + shown : '') + ']]'; }
    var dd;
    if (D == null || D === T) dd = tg;
    else if (D === base(T)) dd = (OL[T] && T.indexOf('/') > 0) ? OL[T] : base(tg);
    else { dd = OL[T] || nameOf(D); if (!dd) { note(R.eng, 'd' + D, D + ' (görünen ad)'); dd = D; } }
    return '[[' + tg + (dd !== tg ? '|' + dd : '') + ']]';
  }
  function links(s, mode) {
    return s.replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\](s?)/g, function (x, a, d, pl) {
      if (d == null && pl && mode !== 'keep') { var p = PLUR[a.trim()]; if (p) return '[[' + L(a) + '|' + p + ']]'; }
      return link(a, d == null ? null : d, mode) + pl;
    });
  }
  function tpls(s) {
    return s.replace(/\{\{(Anemo|Geo|Electro|Dendro|Hydro|Pyro|Cryo)\}\}/g, function (x, e) { return '{{' + ELEM[e] + '}}'; })
      .replace(/<nowiki>:<\/nowiki>/g, '{{Colon}}');
  }
  /* yazı dışı her şey çıkarıldığında İngilizce sözcük kalıyor mu */
  function isEng(s) {
    var t = s.replace(/<!--[\s\S]*?-->/g, '').replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\{\{[^{}]*\}\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/"[^"]*"/g, ' ');
    return EN_WORDS.test(t);
  }

  /* ---------- 1.2: EN maddedeki bağlantıları Türkçe metne taşı ----------
     Her EN bağlantısı için TR hedef (L) ve aday adlar (görünen adın Türkçesi, hedefin parantezsiz adı) Türkçe metinde aranır;
     ilk geçtiği yere konur. Kesme işaretsiz ek bağlantı metninin içine alınır ([[Harabe Muhafızı|Harabe Muhafızını]]),
     kesmeli ek dışarıda kalır ([[Avare]]'ye). Bulunamayanlar raporlanır. */
  function placeLinks(tr, enItem) {
    var hold = [], lost = [];
    function mask(s) { return s.replace(/\[\[[^\]]*\]\]/g, function (x) { hold.push(x); return '\u0001' + (hold.length - 1) + '\u0002'; }); }
    function unmask(s) { return s.replace(/\u0001(\d+)\u0002/g, function (x, i) { return hold[+i]; }); }
    var t = mask(tr), seen = {};
    (enItem.match(/\[\[[^\]]+\]\]/g) || []).forEach(function (x) {
      var m = x.match(/^\[\[([^\]|]+)(?:\|([^\]]*))?\]\]$/), a = m[1].trim(), d = m[2];
      if (/^(File|Dosya|Image|Category|Kategori):/i.test(a) || /^[a-z]{2,3}(-[a-z]+)?:/.test(a) || seen[a]) return; seen[a] = 1;
      var tg = L(a), names = [];
      [d != null ? nameOf(d) : null, base(tg), nameOf(a)].forEach(function (n) { if (n && n.length > 1 && names.indexOf(n) < 0) names.push(n); });
      var ok = false;
      names.forEach(function (nm) {
        if (ok) return;
        var re = new RegExp('(^|[^0-9A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû\\u0001])(' + rx(nm) + ')([a-zçğıöşüâîû]*)');
        t = t.replace(re, function (y, p, w, sfx) { ok = true; var shown = w + sfx; hold.push('[[' + tg + (shown !== tg ? '|' + shown : '') + ']]'); return p + '\u0001' + (hold.length - 1) + '\u0002'; });
      });
      if (!ok) lost.push(a);
    });
    return { t: unmask(t), lost: lost };
  }
  /* TR not satırlarını EN madde sayısına göre gruplar; sığmazsa null.
     Madde numarası "1. " biçimindedir ("3.7 Sürümü" numara sayılmaz). Kaynakta cümle ortasından bölünmüş satırlar
     (sonu noktalamasız, ardından küçük harfle başlayan satır) birleştirilir. EN'den bir fazla satır varsa ve son satır
     bir düzeltme cümlesi değilse (ör. "Yukarıdaki sorunlardan etkilenen Gezginler…") extra olarak döner. */
  /* madde numarası sırayla aranır: "1." sonra "2." … ("2.5.0 Sürümü" → 2. madde "5.0 Sürümü…"; numarasız notta "3.7 Sürümü" numara sayılmaz) */
  function numOf(l, k) { var m = l.match(new RegExp('^' + k + '[.．、]\\s*')); return m ? l.slice(m[0].length) : null; }
  var AFTER = /^Yukarıda(ki)? /; /* "Yukarıdaki sorunlardan etkilenen Gezginler…" gibi genel not: maddeye değil maddelerin ardına */
  function trItems(lines, n) {
    var ls = [];
    lines.forEach(function (l) {
      var hd = l.match(/^〓\s*(.+?)\s*〓$/); if (hd) l = '▌' + hd[1];
      var p = ls[ls.length - 1];
      if (p && !/[.!?:;)"”»…]$/.test(p) && /^[a-zçğıöşü]/.test(l)) ls[ls.length - 1] = p + ' ' + l; else ls.push(l);
    });
    var it = [], extra = null, k = 1, num = ls.length && numOf(ls[0], 1) != null;
    ls.forEach(function (l) {
      if (AFTER.test(l)) { extra = extra ? extra + '<br>' + l : l; return; }
      var b = num ? numOf(l, k) : null;
      if (num && b != null) { it.push(b); k++; }
      else if (num && it.length) it[it.length - 1] += '<br>' + l;
      else it.push(l);
    });
    if (extra == null && it.length === n + 1 && !TRVERB.test(it[n])) { extra = it.pop(); }
    if (it.length === n) return { it: it, extra: extra };
    if (n === 1) return { it: [it.concat(extra != null ? [extra] : []).join('<br>')] };
    return null;
  }
  /* tarih başlığı → dakika (UTC+8 olduğu gibi); 2024-11-33 gibi bozuk günler null */
  function tmin(y, mo, d, h, mi) { var t = Date.UTC(+y, +mo - 1, +d, +h, +mi); var dt = new Date(t); return dt.getUTCDate() === +d ? t / 6e4 : null; }
  var DATEHEAD = /^;\s*(\d{4})[-\/](\d{2})[-\/](\d{2}),?\s*(\d{1,2})\s*(?:<nowiki>:<\/nowiki>|\{\{[Cc]olon\}\}|:)\s*(\d{2})/;
  /* yama sonrası bölümünü resmî Türkçe notla kurar; işlenemeyen bloklar body() ile olağan yoldan geçer */
  function yamaSec(key, lines) {
    if (!VY || !VY.s) return null;
    var keys = Object.keys(VY.s).map(function (k) { var m = k.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/); return { k: k, t: m ? tmin(m[1], m[2], m[3], m[4], m[5]) : null, d: k.slice(0, 10), used: false }; });
    var out = [], pre = [], blocks = [], B = null, shift = [];
    lines.forEach(function (l) {
      var h = l.match(DATEHEAD);
      if (h) { B = { head: l, h: h, units: [], tail: [], gap: [] }; blocks.push(B); return; }
      if (!B) { pre.push(l); return; }
      /* maddeler arasındaki boş satırlar atılır (numarayı bölmesin); maddelerden sonra gelenler tail'e */
      if (!l.trim() && !B.tail.length) { B.gap.push(l); return; }
      if (/^[#*]/.test(l) && !/^[#*][#*:]/.test(l) && !B.tail.length) { B.gap = []; B.units.push([l]); }
      else if (/^[#*:]/.test(l) && B.units.length && !B.tail.length) { B.gap = []; B.units[B.units.length - 1].push(l); }
      else { if (!B.tail.length) { B.tail = B.gap; B.gap = []; } B.tail.push(l); }
    });
    blocks.forEach(function (b) { b.tail = b.tail.concat(b.gap); });
    if (!blocks.length) return null;
    body(key, pre).forEach(function (l) { out.push(l); });
    var nOk = 0, nAll = 0;
    blocks.forEach(function (b) {
      nAll++;
      var h = b.h, t = tmin(h[1], h[2], h[3], h[4], h[5]), day = h[1] + '-' + h[2] + '-' + h[3], best = null;
      keys.forEach(function (k) {
        if (k.used) return;
        var dlt = t != null && k.t != null ? Math.abs(k.t - t) : (k.d === day ? 0 : Infinity);
        var sc = (k.d === day ? 0 : 1e6) + dlt;
        if (dlt <= 720 && (!best || sc < best.sc)) best = { k: k, sc: sc, dlt: dlt };
      });
      var heading = tpls(b.head).replace(/\{\{colon\}\}/g, '{{Colon}}');
      var n = b.units.length, its = best ? trItems(VY.s[best.k.k], n) : null;
      if (!best || !n || !its) {
        if (best) {
          best.k.used = true;
          R.flags.push('Yama sonrası ' + day + ': madde sayısı tutmadı (EN ' + n + ', TR notu ' + VY.s[best.k.k].length + ' satır). EN maddeler kaldı, TR metin yorum olarak eklendi.');
          R.claude.push('Yama sonrası ' + day + ': TR notu yorumdaki metinden maddelere dağıtılacak');
        } else note(R.flags, 'yn' + day, 'Yama sonrası ' + day + ': TR notunda bu tarih yok; EN maddeler Claude\'a.');
        out.push(heading);
        if (best) out.push('<!-- TR (HoYoLAB ' + VY.kaynak + ', ' + best.k.k + ' UTC+8): ' + VY.s[best.k.k].join(' ¦ ').replace(/--/g, '—') + ' -->');
        body(key, [].concat.apply([], b.units).concat(b.tail)).forEach(function (l) { out.push(l); });
        return;
      }
      best.k.used = true; nOk++;
      if (best.dlt) shift.push(day + ' (EN ' + h[4] + ':' + h[5] + ', TR ' + best.k.k.slice(11) + ')');
      out.push(heading);
      b.units.forEach(function (u, i) {
        var lead = (u[0].match(/^([#*]+)/) || ['', '#'])[1];
        var pl = placeLinks(its.it[i], u.join('\n'));
        if (pl.lost.length) R.flags.push('Yama sonrası ' + day + ', madde ' + (i + 1) + ': bağlantı Türkçe metne yerleştirilemedi: ' + pl.lost.join(', '));
        out.push(lead + ' ' + pl.t);
      });
      /* maddelerden sonraki düz paragraf (ör. "Travelers affected by the above issues…"): TR'deki fazla satır onun karşılığıdır */
      var prose = b.tail.filter(function (l) { return l.trim() && !/^<!--|^\{\{|^\[\[/.test(l); }), extra = its.extra;
      if (extra && prose.length === 1) {
        b.tail.forEach(function (l) { out.push(l === prose[0] ? placeLinks(extra, l).t : l); });
        return;
      }
      if (extra) out[out.length - 1] += '<br>' + placeLinks(extra, '').t;
      body(key, b.tail).forEach(function (l) { out.push(l); });
    });
    var unused = keys.filter(function (k) { return !k.used; }).map(function (k) { return k.k; });
    if (unused.length) R.flags.push('Yama sonrası: TR notunda EN\'de olmayan bölümler var (' + unused.join(', ') + ' UTC+8); EN viki eksik olabilir.');
    if (shift.length) R.flags.push('Yama sonrası: ' + shift.length + ' tarihte EN başlığının saati TR notundan farklı (EN başlığı korundu): ' + shift.join('; '));
    R.done.push('Yama sonrası: ' + nOk + '/' + nAll + ' tarih resmî Türkçe notla yazıldı (HoYoLAB ' + VY.kaynak + ').');
    return out;
  }

  /* ---------- tam oyun metni (sayfa onarıcının ham TextMap önbelleği tmEN/tmTR varsa) ---------- */
  var TXT = null;
  async function loadTxt() {
    var e = await iget('tmEN'), t = await iget('tmTR');
    if (!e || !t || !e.raw || !t.raw) { log('<span style="color:#a60">Ham TextMap önbelleği yok: düzyazıda oyun metni aranmadı. Herhangi bir silah sayfasında sayfa onarıcıyı bir kez çalıştırınca kurulur.</span>'); return; }
    var s = log('TextMap\'te tam metin dizini kuruluyor…'), EN = Object.assign(JSON.parse(e.raw[0]), JSON.parse(e.raw[1])), TRM = Object.assign(JSON.parse(t.raw[0]), JSON.parse(t.raw[1]));
    TXT = {};
    for (var h in EN) { var v = EN[h]; if (v.length < 30 || /[{]/.test(v)) continue; var k = normEN(v); if (!TXT[k] && TRM[h]) TXT[k] = TRM[h]; }
    s.innerHTML += ' tamam.';
  }
  function normEN(v) { return v.replace(/<color=[^>]*>|<\/color>/gi, '').replace(/\\n/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase(); }
  function wikiPlain(s) { return s.replace(/\{\{Color\|[^|}]*\|([^}]*)\}\}/gi, '$1').replace(/\{\{(Anemo|Geo|Electro|Dendro|Hydro|Pyro|Cryo)\}\}/g, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'''?/g, '').replace(/<br\s*\/?>/gi, ' '); }
  function gameText(s) {
    if (!TXT) return null;
    var v = TXT[normEN(wikiPlain(s))]; if (!v) return null;
    return v.replace(/<color=#([0-9A-Fa-f]{6})[0-9A-Fa-f]{0,2}>([\s\S]*?)<\/color>/g, '{{Color|#$1|$2}}').replace(/\\n/g, '<br />');
  }

  /* ---------- bir liste maddesi ---------- */
  var CUR = { sec: '', sub: '' };
  function item(line) {
    var m = line.match(/^([*#:]+)\s?(.*)$/); if (!m) return line;
    var lead = m[1], c = m[2], c0 = c;
    /* kalıp cümle */
    for (var i = 0; i < PAT.length; i++) {
      var pm = c.trim().match(PAT[i][0]);
      if (pm) { var o = PAT[i][1](pm, function (t) { return L(t); }, N); if (o) { R.done.push('Kalıp: ' + o.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')); return lead + ' ' + o; } }
    }
    /* ad listesi maddesi */
    c = tpls(c)
      .replace(/\((\d)-Star( \{\{[^}]+\}\})? (Sword|Claymore|Polearm|Bow|Catalyst)\)/g, function (x, n, e, w) { return '(' + n + ' Yıldız' + (e || '') + ' ' + WTYPE[w] + ')'; })
      .replace(/\b(Act|Part) ([IVXLC]+)\b/g, function (x, a, r) { return (a === 'Act' ? 'Sahne ' : 'Bölüm ') + r; })
      .replace(/: Series ([IVXLC]+)\b/g, ': Seri $1');
    var probe = c.replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\{\{[^{}]*\}\}/g, ' ');
    var nameItem = !EN_WORDS.test(probe.replace(/"[^"]*"/g, ' ')) && !/[.!?]\s*$/.test(probe.trim()) || /^"[^"]+" \[\[/.test(c.trim());
    if (nameItem) {
      c = c.replace(/"([^"]+)"(?=\s*\[\[)/g, function (x, t) { var n = nameOf(t); if (!n) { note(R.eng, 'u' + t, t + ' (unvan)'); return x; } return '"' + n + '"'; });
      c = links(c, 'name');
      /* bağlantısız düz adlar (ör. "Phase I" altındaki "(Yoimiya & Kirara)" içinde Kirara) olduğu gibi kalır */
      c = c.replace(/^Phase (I{1,3})$/, 'Aşama $1').replace(/^PvP: /, 'PvP: ').replace(/^PvE: /, 'PvE: ');
      if (isEng(c)) { note(R.claude, 'c' + c0, c0); }
      return lead + ' ' + c;
    }
    /* düzyazı: önce oyun metni mi diye TextMap'te birebir aranır (döngü açıklamaları, kart metinleri…) */
    var gt = gameText(c0);
    if (gt) { R.done.push('TextMap metni: ' + gt.slice(0, 80) + (gt.length > 80 ? '…' : '')); return lead + ' ' + gt; }
    /* düzyazı: bağlantı hedefleri Türkçe, metin Claude'a */
    c = links(tpls(c0), 'keep');
    R.claude.push(c0.length > 160 ? c0.slice(0, 157) + '…' : c0);
    return lead + ' ' + c;
  }

  /* ---------- EN'yi bölümlere ayır ---------- */
  function sections(t) {
    var lines = t.split('\n'), pre = [], secs = [], cur = null;
    var cm = false;
    lines.forEach(function (l) {
      var h = !cm && l.match(/^==\s*([^=].*?)\s*==\s*$/);
      if (h) { cur = { h: h[1], body: [] }; secs.push(cur); } else (cur ? cur.body : pre).push(l);
      var a = l.lastIndexOf('<!--'), b = l.lastIndexOf('-->'); if (a > b) cm = true; else if (b > a) cm = false;
    });
    return { pre: pre, secs: secs };
  }
  await loadTxt();
  var E = sections(en), T = sections(text);
  /* TR'de Türkçe olan bölümler korunur */
  var TRSEC = {};
  T.secs.forEach(function (s) {
    var k = ALIAS[s.h.toLocaleLowerCase('tr')] || s.h, b = s.body.join('\n'), bare = b.replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/\[\[[a-z-]+:[^\]]*\]\]/g, '').trim();
    if (bare.replace(/[\s*#;:{}|\[\]=-]/g, '').length > 20 && !isEng(bare)) TRSEC[k] = s;
  });

  /* ---------- bilgi kutusu ---------- */
  var ibE = findTpl(en, 'Version'), ibT = findTpl(text, 'Version');
  var trDesc = ibT ? (ibT.t.match(/\|\s*description\s*=([^\n]*)/) || [])[1] : null;
  /* 1.2: EN açıklamadaki her <br> parçası resmî Türkçesiyle (parça sayısı tutmazsa Türkçe parçalar <br> ile) */
  /* 1.2.2: satır sonundaki dengesiz }} (açıklama ile şablon kapanışı aynı satırda) açıklamadan ayrılır */
  function closeOff(s) {
    var o = (s.match(/\{\{/g) || []).length, c = (s.match(/\}\}/g) || []).length, m = c > o && s.match(/^([\s\S]*?)(\s*\}\}\s*)$/);
    return m ? [m[1], m[2]] : [s, ''];
  }
  function descTr(v) {
    var parts = v.split(/(<br\s*\/?>)/i), texts = parts.filter(function (p, i) { return i % 2 === 0 && p.trim(); });
    if (texts.length === VD.tr.length) { var k = 0; return parts.map(function (p, i) { return i % 2 === 0 && p.trim() ? p.replace(p.trim(), function () { return VD.tr[k++]; }) : p; }).join(''); }
    R.flags.push('Açıklama: EN ' + texts.length + ' parça, Türkçe ' + VD.tr.length + ' parça; Türkçe parçalar <br> ile birleştirildi.');
    return ' ' + VD.tr.join('<br>');
  }
  function infobox(t) {
    return t.replace(/^(\|\s*title\s*=\s*)(.*)$/m, function (x, k, v) {
      var tt = gl(v.trim()) || gl('"' + v.trim() + '"') || NAV[VER];
      if (!tt) { note(R.eng, 'title', v.trim() + ' (sürüm adı)'); return x; }
      if (!gl(v.trim()) && NAV[VER]) R.src.push('Sürüm adı: ' + tt + ' (Sürüm navkutusu)');
      /* engname: EN sürüm adı, title'ın hemen ardında (Khami'nin sayfalarındaki düzen: 1.1, 4.0, 4.1, Luna I–II) */
      var ws = (k.match(/^\|\s*title(\s*)=/) || [, ' '])[1], eng = /^\|\s*engname\s*=/m.test(t) ? '' : '\n|engname' + ws.slice(Math.max(0, 'engname'.length - 'title'.length)) + '= ' + v.trim().replace(/\s+$/, '');
      return k + tt.replace(/^"(.*)"$/, '$1') + eng;
    }).replace(/^(\|\s*link(\d+)\s*=\s*)(.*)$/gm, function (x, k, n, v) {
      return k + v.replace(/\[(\S+)\s+([^\]]+)\]/g, function (y, u, lab) {
        var lt = null; LINKLAB.forEach(function (p) { var mm = lab.trim().match(p[0]); if (mm && lt == null) lt = typeof p[1] === 'function' ? p[1](mm) : p[1]; });
        if (lt == null) { note(R.eng, 'lab' + lab, lab + ' (bilgi kutusu bağlantısı)'); lt = lab; }
        var nu = u;
        if (/genshin\.hoyoverse\.com\/en\/news\/detail\/\d+/.test(u)) {
          if (TRNEWS && !(VER === '3.4' && n === '2')) nu = u.replace('/en/news/', '/tr/news/');
          else R.flags.push('link' + n + ': Türkçe duyuru yok (' + VER + '), İngilizce bağlantı kaldı.');
        }
        return '[' + nu + ' ' + lt + ']';
      });
    }).replace(/^(\|\s*description\s*=)(.*)$/m, function (x, k, v0) {
      var sv = closeOff(v0), v = sv[0], close = sv[1], td = trDesc != null ? closeOff(trDesc)[0] : null;
      if (td && td.trim() && !isEng(td)) { R.kept.push('Bilgi kutusu: Türkçe fragman açıklaması'); return k + td + close; }
      if (v.trim() && VD && VD.tr && VD.tr.length) { R.done.push('Bilgi kutusu: fragman açıklaması resmî Türkçe (resmî site duyurusu ' + VD.kaynak + ').'); return k + descTr(v) + close; }
      if (v.trim()) R.claude.push('Bilgi kutusu description: ' + v.trim().slice(0, 120) + '…');
      return x;
    });
  }

  /* ---------- bölümler ---------- */
  /* TR galerisinde aynı dosyanın Türkçe altyazısı korunur */
  var TRCAP = {};
  (text.match(/<gallery[^>]*>[\s\S]*?<\/gallery>/g) || []).forEach(function (g) { g.split('\n').forEach(function (l) { var m = l.match(/^([^|<]+)\|(.+)$/); if (m && /[çğıöşüÇĞİÖŞÜâ]/.test(m[2]) && !isEng(m[2])) TRCAP[m[1].trim()] = m[2].trim(); }); });
  function galleryLine(l) {
    var m = l.match(/^([^|]+)\|(.*)$/); if (!m) return l;
    var cap = m[2].trim(), o = null, mm;
    if (TRCAP[m[1].trim()] && TRCAP[m[1].trim()] !== cap) { R.kept.push('Galeri altyazısı: ' + TRCAP[m[1].trim()]); return m[1] + '|' + TRCAP[m[1].trim()]; }
    CAP.forEach(function (p) { if (o == null && (mm = cap.match(p[0]))) o = typeof p[1] === 'function' ? p[1](mm) : p[1]; });
    if (o == null) { var g = gl(cap); if (g) o = g; }
    if (o == null) { note(R.claude, 'g' + cap, 'Galeri altyazısı: ' + cap); return l; }
    return m[1] + '|' + o;
  }
  function body(key, lines) {
    var out = [], inGal = false, inCmt = false;
    lines.forEach(function (l) {
      if (/<!--/.test(l) && !/-->/.test(l)) inCmt = true;
      if (inCmt) { out.push(l.replace(/^==\s*(.+?)\s*==$/, function (x, h) { return '==' + (HEAD[h] || h) + '=='; }).replace(/^;\s*(.+)$/, function (x, h) { return ';' + (SUB[h.trim()] || h); })); if (/-->/.test(l)) inCmt = false; return; }
      if (/<gallery/.test(l)) { inGal = true; out.push(l); return; }
      if (/<\/gallery>/.test(l)) { inGal = false; out.push(l); return; }
      if (inGal) { out.push(galleryLine(l)); return; }
      var sh = l.match(/^;\s*(.+?)\s*$/);
      if (sh) {
        var h = tpls(sh[1]);
        if (/^\d{4}[-\/]\d\d[-\/]\d\d/.test(h)) { out.push(';' + h); return; }
        CUR.sub = sh[1];
        var t = SUB[sh[1]] || SUB[h];
        if (!t) { var mm = sh[1].match(/^New (.+)$/); note(R.eng, 'sub' + sh[1], sh[1] + ' (alt başlık)'); t = h; }
        out.push(';' + t); return;
      }
      if (key === 'See Also' && /^\*\s*\[https?:/.test(l)) { out.push(l); return; }
      if (/^[*#:]/.test(l)) { out.push(item(l)); return; }
      if (/^\{\|/.test(l) || /^\|/.test(l) || /^!/.test(l)) {
        out.push(l.replace(/\|Name!!/, '|İsim!!').replace(/\|Player$/, '|Oynatıcı')); return;
      }
      var mo = l.match(/^\{\{\s*Other Languages\s*\|([^|}]+)\}\}$/);
      /* şablon, adı verilen TR sayfasındaki Other Languages tablosunu çeker (10 Ara'da denendi: {{Other Languages|Şogun Raiden}} dolu,
         sayfası olmayan adla tablo boş, yalnız sayfa adı görünür). Ad Türkçe yazılır; sayfa yoksa açılınca kendiliğinden dolar. */
      if (mo) {
        var r = res(mo[1].trim()), nm = r ? r.v : (gl(mo[1].trim()) || null);
        if (!nm) { note(R.flags, 'ol', 'Diğer diller: "' + mo[1].trim() + '" için Türkçe ad bulunamadı; tablo boş kalır.'); out.push(l); return; }
        if (!r || r.s !== 'TR sayfası') note(R.flags, 'ol', 'Diğer diller: tablo "' + nm + '" sayfasından gelir; bu sayfa TR\'de yok, açılana kadar tablo boş görünür.');
        out.push('{{Other Languages|' + nm + '}}'); return;
      }
      if (/^\{\{\s*Version Navbox\s*\}\}$/.test(l)) { out.push('{{Sürüm navkutusu}}'); return; }
      if (/^\s*$/.test(l) || /^\{\{|^\[\[(File|Dosya):|^<|^\}\}/.test(l)) { out.push(l); return; }
      /* düz paragraf */
      if (isEng(l)) { R.claude.push(l.slice(0, 160)); out.push(links(tpls(l), 'keep')); } else out.push(links(tpls(l), 'name'));
    });
    return out;
  }

  /* metin düzeltmeleri maddesi: TR biçimi + EN'ye özgü alt maddeler atılır (Türkçe düzeltmeler duyurudan gelecek) */
  function textFix(lines) {
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^\*\s?(.*)$/);
      if (m && TEXTFIX.test(m[1])) {
        var n = (m[1].match(TEXTFIX) || [])[1];
        out.push('* ' + (n ? n + ' dildeki' : 'Bazı dillerdeki') + ' metin hataları giderildi ve metinler iyileştirildi. "Not: İlgili oyun içi işlevler değişmedi." (Paimon Menüsü > Ayarlar > Dil > Dili Değiştir diyerek ilgili değişiklikleri görebilirsin.)');
        out.push('* Türkçe dilindeki düzenlemeler ve iyileştirmeler şu şekildedir:');
        out.push('<!-- Türkçe duyurudaki ◆ maddeleri buraya gelecek (Claude tamamlayacak) -->');
        var k = i + 1; while (k < lines.length && /^\*\*/.test(lines[k])) k++;
        R.done.push('Metin düzeltmeleri: EN\'ye özgü ' + (k - i - 1) + ' alt madde atıldı; Türkçe düzeltmeler duyurudan eklenecek.');
        R.claude.push('Türkçe dilindeki düzenlemeler ve iyileştirmeler (duyurudaki ◆ maddeleri)');
        i = k - 1; continue;
      }
      out.push(lines[i]);
    }
    return out;
  }

  var OUT = [];
  /* ön kısım: TR'deki {{Geridön}} ve diğer TR'ye özgü üst şablonlar + EN bilgi kutusu */
  var geri = T.pre.filter(function (l) { return /\{\{\s*[Gg]eridön/.test(l); });
  geri.forEach(function (l) { OUT.push(l); });
  var preE = E.pre.join('\n');
  if (ibE) preE = preE.replace(ibE.t, infobox(ibE.t));
  preE.split('\n').forEach(function (l) { OUT.push(l); });
  while (OUT.length && !OUT[OUT.length - 1].trim()) OUT.pop();

  E.secs.forEach(function (s) {
    CUR.sec = s.h;
    var key = ALIAS[s.h.toLocaleLowerCase('tr')] || s.h.replace('&amp;', '&');
    var tr = HEAD[s.h] || HEAD[key];
    if (!tr) { note(R.eng, 'h' + s.h, s.h + ' (başlık)'); tr = s.h; }
    if (TRSEC[key] && !/^(Navigation|Other Languages|Gallery)$/.test(key)) {
      R.kept.push('Bölüm: ' + tr + ' (TR\'de Türkçe; EN\'deki yeni maddeler eklenmedi, EN ile karşılaştır)'); OUT.push('==' + tr + '==');
      var kb = TRSEC[key].body.filter(function (l) { return !/^\[\[(Kategori|Category|[a-z]{2,3}(-[a-z]+)?):[^\]]+\]\]$/.test(l.trim()) && !/^<!--\s*(Lang|lang|Interviki|interviki)\s*-->$/.test(l.trim()); });
      while (kb.length && !kb[kb.length - 1].trim()) kb.pop();
      kb.forEach(function (l) { OUT.push(l); }); OUT.push(''); return;
    }
    var b = s.body.slice();
    /* dil bağlantıları son bölümün gövdesinde */
    b = b.filter(function (l) { return !/^\[\[[a-z]{2}(-[a-z]+)?:[^\]]+\]\]$/.test(l.trim()); });
    if (key === 'Bug Fixes') b = textFix(b);
    OUT.push('==' + tr + '==');
    var yb = /^Post-patch/i.test(key) ? yamaSec(key, b) : null;
    (yb || body(key, b)).forEach(function (l) { OUT.push(l); });
  });
  while (OUT.length && !OUT[OUT.length - 1].trim()) OUT.pop();
  /* dil bağlantıları */
  var langs = (en.match(/^\[\[[a-z]{2}(-[a-z]+)?:[^\]]+\]\]$/gm) || []).filter(function (l) { return !/^\[\[tr:/.test(l); });
  OUT.push(''); OUT.push('<!--Interviki-->'); OUT.push('[[en:' + enT + ']]'); langs.forEach(function (l) { OUT.push(l); });
  /* TR'ye özgü kategoriler korunur */
  (text.match(/^\[\[(Kategori|Category):[^\]]+\]\]$/gm) || []).forEach(function (l) { OUT.push(l); });
  if (R.claude.length && !geri.length) { OUT.unshift('{{Geridön}}'); R.done.push('{{Geridön}} eklendi (İngilizce satırlar var).'); }

  text = OUT.join('\n') + '\n';
  setText(text);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (sürüm): EN vikiden kılavuz düzeninde kurulum'; }

  /* ---------- rapor ---------- */
  log('<hr><b>Bağlantılar:</b> ' + R.page + ' TR sayfasıyla' + (TRNEWS ? ' · Türkçe duyuru var (' + esc(VER) + ')' : ' · Türkçe duyuru yok (3.3 öncesi)'));
  if (R.kept.length) log('<b>Korunanlar</b>:<br>' + R.kept.map(esc).join('<br>'));
  if (R.src.length) log('<b>TR sayfası olmadan çözülenler (' + R.src.length + ')</b> — kaynağıyla, denetle:<br>' + R.src.map(esc).join('<br>'));
  if (R.eng.length) log('<b>Türkçesi bulunamayanlar (' + R.eng.length + ')</b> — İngilizce kaldı:<br>' + R.eng.map(esc).join('<br>'));
  if (R.claude.length) log('<b>Claude\'a kalan satırlar (' + R.claude.length + ')</b> — "Claude için kopyala" ile vikimetni gönder:<br>' + R.claude.map(function (x) { return '· ' + esc(x); }).join('<br>'));
  if (R.done.length) log('<b>Yapılanlar</b>:<br>' + R.done.map(esc).join('<br>'));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  finish();
} catch (err) {
  log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err));
  if (TEST) TEST.err = String(err && err.stack || err);
}
function finish() {
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-prev">Önizlemeyi göster</button> <button id="so-diff">Değişiklikleri göster</button> <button id="so-copy">Claude için kopyala</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-prev').onclick = function () { var d = document.getElementById('wpPreview'); if (d) d.click(); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
    P.querySelector('#so-copy').onclick = function () { var t = getText(); navigator.clipboard.writeText(t).then(function () { log('Vikimetni panoya kopyalandı. Claude\'a "' + PAGE + '\'yi tamamla" diyerek yapıştır.'); }); };
  }
  if (typeof window !== 'undefined') window.surumOnariciRapor = R;
  if (TEST) { TEST.R = R; TEST.log = LOGT.join('\n'); }
}
})();
