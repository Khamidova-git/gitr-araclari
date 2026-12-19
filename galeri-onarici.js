/* Galeri onarıcı — TR Genshin Viki /Galeri sayfaları için (sürüm 1.4, 2026-11-10 — EN galeri DPL çağrılarından; Geridön düğmesi; ifade adları; bölüm çapaları; onaylanan terimler ve yeni altyazı kuralları)
 *
 * KURULUM
 *  1. Bu dosyanın tamamını vikide  Kullanıcı:Khamidova/galeri-onarici.js  sayfasına yapıştır.
 *  2. Sözlük, Replik onarıcı ile ortaktır: Kullanıcı:Khamidova/Sözlük ("EN = TR" satırları).
 *  3. Tarayıcıya şu yer imini ekle (adı: Galeri onarıcı):
 *     javascript:fetch('/tr/index.php?title=Kullan%C4%B1c%C4%B1:Khamidova/galeri-onarici.js&action=raw&_='+Date.now()).then(r=>r.text()).then(t=>(0,eval)(t));void 0
 *
 * KULLANIM
 *  Bir X/Galeri sayfasında "Kaynağı değiştir"i aç, yer imine tıkla. Araç EN X/Gallery sayfasını okur,
 *  oradaki {{Files by Character Gallery}} ve {{Paimon's Paintings Images}} çağrılarını EN API'siyle
 *  dosya listesine açar (User:Khamidova/Sandbox/Character Gallery Pages DPL'inin elle yaptığı iş) ve
 *  sayfayı EN düzenine göre yeniden kurar. Düzenleme kutusuna koyar, kaydetmez: "Değişiklikleri göster"
 *  ile denetle, sonra kendin kaydet. "Geri al" kutuyu eski hâline döndürür. Boş sayfada sayfanın tamamını kurar.
 *  Oyun verisi ve TR sayfa eşlemesi Replik onarıcı ile ortak önbellektedir (IndexedDB "replikOnarici").
 *
 * NE YAPAR
 *  - Başlıkları Sayfa Kılavuzları'ndaki Türkçe karşılıklarına çevirir; etkinlik/görev başlıklarını
 *    TR sayfa > Sözlük > TextMap sırasıyla Türkçeleştirir. {{Main}} hedeflerini de aynı yolla çevirir.
 *  - Altyazı önceliği: bu sayfadaki mevcut TR altyazı > başka TR galeri sayfasında aynı dosyanın altyazısı
 *    (altyazı belleği) > kalıp kuralları > EN altyazı. Kalan İngilizce parçalar kurallarla Türkçeleştirilir.
 *  - Bağlantılardaki bölüm çapalarını (#Trivia → #Eğlenceli bilgiler) Türkçeleştirir; önceki sürümlerin
 *    çoğalttığı çapaları (#Trivia#Trivia#Trivia) tek çapaya indirir.
 *  - Ad, Takımyıldızı, Önsezi ve İsim kartı gibi şablon bölümlerinde TR'deki mevcut içeriği korur.
 *  - TR'de olup EN'de olmayan dosyaları ve bölümleri silmez: ilgili bölümün sonuna / sayfa sonuna taşır ve raporlar.
 *  - Bulamadıklarını panelde listeler. "{{Geridön}} etiketine ekle" düğmesi seçilen listeleri etikete yazar:
 *    Eklenecekler (TR adı bulunamayan terimler), Öneriler (yıldızlı ifadeler ve kılavuzda olmayan başlıklar),
 *    İngilizce altyazılar. Var olan listelerle birleştirir, tekrarları atar; düğmeye yeniden basmak güvenlidir.
 */
(async function () {
'use strict';
var GH = 'https://raw.githubusercontent.com/DimbreathBot/AnimeGameData/master/';
var TEST = window.GALERI_TEST || null;
var USER = mw.config.get('wgUserName') || 'Khamidova';
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var TA = TEST ? null : document.getElementById('wpTextbox1');
var PAGE = TEST ? TEST.title : (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TEST && (!TA || !/\/Galeri$/.test(PAGE))) { alert('Galeri onarıcı: bir /Galeri sayfasının düzenleme ekranında çalıştır.'); return; }

/* ---------- panel ---------- */
var old = document.getElementById('go-panel'); if (old) old.remove();
var P = document.createElement('div'); P.id = 'go-panel';
P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:460px;max-height:72vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #2f8f6f;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
P.innerHTML = '<b>Galeri onarıcı</b> <a href="#" id="go-x" style="float:right">kapat</a><div id="go-log"></div>';
document.body.appendChild(P);
document.getElementById('go-x').onclick = function (e) { e.preventDefault(); P.remove(); };
var LOG = document.getElementById('go-log');
try { await mw.loader.using(['jquery.textSelection', 'mediawiki.util']); } catch (e) {}
function getText() { if (TEST) return TEST.text; try { return $(TA).textSelection('getContents'); } catch (e) { return TA.value; } }
function setText(t) { if (TEST) { TEST.out = t; return; } try { $(TA).textSelection('setContents', t); } catch (e) { TA.value = t; } }
function log(h) { var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); return d; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- ortak önbellek (Replik onarıcı ile aynı) ---------- */
function db() { return new Promise(function (ok, no) { var r = indexedDB.open('replikOnarici', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
async function iget(k) { var d = await db(); return new Promise(function (ok) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }
async function iset(k, v) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
function norm(s) { return (s || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase(); }
function isName(e) { return e.length > 0 && e.length <= 60 && !/[\n{<]|\\n/.test(e) && /^["'A-ZÀ-ɏ]/.test(e) && !/[.!?…:]$/.test(e); }

/* Replik onarıcı ile aynı biçimde kaydeder; iki araç birbirinin önbelleğini kullanır */
async function gameData(force) {
  var d = await iget('game');
  if (d && d.hasShort && !force && Date.now() - d.t < 14 * 864e5) return d;
  var s = log('Oyun verisi indiriliyor (yaklaşık 140 MB, iki haftada bir)…');
  var j = async function (f) { var r = await fetch(GH + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); };
  var F = await j('ExcelBinOutput/FettersExcelConfigData.json'), A = await j('ExcelBinOutput/AvatarExcelConfigData.json');
  var need = new Set();
  F.forEach(function (f) { need.add(String(f.voiceTitleTextMapHash)); need.add(String(f.voiceFileTextTextMapHash)); });
  A.forEach(function (a) { need.add(String(a.nameTextMapHash)); });
  s.innerHTML += ' EN…';
  var en = Object.assign(await j('TextMap/TextMapEN.json'), await j('TextMap/TextMap_MediumEN.json'));
  var enShort = {}, enNeed = {}, enLine = {};
  for (var h in en) { var e = en[h]; if (need.has(h)) enNeed[h] = e; if (isName(e)) enShort[h] = e; var e2 = e.trim(); if (e2.length > 0 && e2.length <= 80 && !/\\n|[<{]/.test(e2) && /[.!?~…]$/.test(e2)) enLine[h] = norm(e2); }
  en = null;
  s.innerHTML += ' TR…';
  var tr = Object.assign(await j('TextMap/TextMapTR.json'), await j('TextMap/TextMap_MediumTR.json'));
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
  d = { t: Date.now(), names: names, vo: vo, hasShort: 1 };
  await iset('game', d); s.innerHTML += ' tamam.';
  return d;
}

async function api(base, p) {
  var b = new URLSearchParams(Object.assign({ format: 'json', formatversion: '2' }, p));
  var r = await fetch(base + '/api.php', { method: 'POST', body: b }); return r.json();
}
var TRB = '/tr', ENB = '';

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

/* ---------- galeri yardımcıları ---------- */
function nf(f) { f = String(f).replace(/^\s*(?:File|Dosya|Image|Resim):/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim(); return f.charAt(0).toUpperCase() + f.slice(1); }
function gLine(l) {
  if (!l.trim() || /^\s*<\/?gallery|^\s*\{\{|^\s*<!--/.test(l)) return null;
  var i = l.indexOf('|'); var f = i < 0 ? l : l.slice(0, i), c = i < 0 ? '' : l.slice(i + 1);
  return { f: nf(f), c: c.trim() };
}
/* metindeki tüm galeri satırları: dosya → altyazı */
function galleryCaps(text) {
  var m = {}, re = /<gallery[^>]*>([\s\S]*?)<\/gallery>/gi, g;
  while ((g = re.exec(text))) g[1].split('\n').forEach(function (l) { var x = gLine(l); if (x && x.f) m[x.f] = x.c; });
  return m;
}
async function capMemory(force) {
  var d = await iget('galeriMem');
  if (d && !force && Date.now() - d.t < 864e5) return d.m;
  var s = log('TR galeri sayfalarındaki altyazılar toplanıyor…'), pages = [], cont = {}, n = 0;
  do {
    var r = await api(TRB, Object.assign({ action: 'query', list: 'allpages', apnamespace: '0', aplimit: '500', apfilterredir: 'nonredirects' }, cont));
    ((r.query && r.query.allpages) || []).forEach(function (p) { if (/\/Galeri$/.test(p.title)) pages.push(p.title); });
    cont = r.continue || null; n++;
  } while (cont && n < 100);
  var m = {};
  for (var i = 0; i < pages.length; i += 50) {
    var rr = await api(TRB, { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: pages.slice(i, i + 50).join('|') });
    ((rr.query && rr.query.pages) || []).forEach(function (p) {
      if (!p.revisions) return;
      var c = galleryCaps(p.revisions[0].slots.main.content);
      for (var f in c) if (c[f] && !(f in m)) m[f] = c[f];
    });
  }
  await iset('galeriMem', { t: Date.now(), m: m }); s.innerHTML += ' ' + pages.length + ' sayfa, ' + Object.keys(m).length + ' dosya.';
  return m;
}
function ucf(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function lowTR(s) { return s.toLocaleLowerCase('tr'); }
/* özel ad + ' + ilgi eki (Citlali'nin, Ayaka'nın, Kazuha'nın, Itto'nun) */
function gen(name) {
  var v = (lowTR(name).match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0];
  var h = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v];
  return name + "'" + (/[aeıioöuü]$/i.test(name) ? 'n' : '') + h;
}

/* ---------- sabit eşlemeler ---------- */
/* Sayfa Kılavuzları → Galeri; * işaretliler kılavuzda yok, öneridir */
var HEAD = {
  'In-Game Assets': 'Oyun içi görseller', 'Namecard': 'İsim kartı', 'Constellation': 'Takımyıldızı', 'Genius Invokation TCG': 'Dehanın Yakarışı Kart Oyunu',
  'Animations': 'Animasyonlar', 'Talent GIFs': "Yetenek GIF'leri", 'Character Screen Animations': 'Karakter ekran animasyonları',
  'Screenshots': 'Ekran görüntüleri', 'Expressions': 'İfadeler', 'Vision': 'Önsezi', 'Turnarounds': 'Farklı açılar',
  'Character Details': 'Karakter ayrıntıları', 'Character Notes': 'Karakter notları', 'Artwork': 'Sanat çalışmaları', 'Birthdays': 'Doğum günleri',
  'Character Shorts': 'Karakter kısa metrajları', 'Taking Pictures and Recounting Good Times': 'Fotoğraf Çek ve Güzel Zamanları Anlat',
  'Holidays': 'Tatiller', 'Promotions': 'Promosyonlar', 'Promotional Artwork': 'Promosyonlar', 'Social Media': 'Sosyal medya', 'Quest Stills': 'Görev fotoğrafları',
  'Miscellaneous': 'Çeşitli', 'Miscellaneous Artwork': 'Çeşitli', 'Event Artwork': 'Etkinlik görselleri', 'Comics': 'Çizgi romanlar',
  'Genshin Impact Manga Preview': 'Genshin Impact manga önizlemesi', '4-Panel Comics': '4-Panel çizgi romanlar',
  'Birthday Shorts': 'Doğum günü kısa metrajları', 'Wish Shorts': 'Dilek kısa metrajları', 'Other Shorts': 'Diğer kısa metrajlar',
  'Hangout Memories': 'Arkadaşlık Hatıraları', 'Hangout Events': 'Arkadaşlık Hatıraları', 'Stickers': 'Çıkartmalar', "Paimon's Paintings": "Paimon'un Resimleri",
  'Special Program Chibis': 'Özel Program Chibileri', 'Teyvat Times Emojis': 'Teyvat Times Emojileri', 'Others': 'Diğerleri', 'Other': 'Diğerleri',
  'Videos': 'Videolar', 'Appearances': 'Küçük roller', 'Cameos': 'Küçük roller', 'References': 'Kaynakça', 'Navigation': 'Gezinti',
  'Concept Art': 'Konsept çizimi', 'Default Outfit': 'Varsayılan giysi', 'Default': 'Varsayılan', 'Aether': 'Aether', 'Lumine': 'Lumine'
};
/* bağlantı çapalarında sık geçen, galeri dışı bölüm başlıkları (TR vikide yerleşik biçimleriyle; çapalar büyük/küçük harfe duyarlıdır) */
var SECA = { 'Trivia': 'Eğlenceli bilgiler', 'Change History': 'Güncelleme geçmişi', 'Other Languages': 'Diğer diller', 'Gallery': 'Galeri', 'Notes': 'Notlar', 'Lore': 'Hikâye', 'Profile': 'Profil' };
/* kılavuzda captionalign="center" kullanan bölümler */
var CENTER = /^(Karakter ayrıntıları|Sanat çalışmaları|Doğum günleri|Tatiller|Promosyonlar|Sosyal medya|Genshin Impact manga önizlemesi|4-Panel çizgi romanlar|Karakter kısa metrajları|Paimon'un Resimleri|Videolar|Küçük roller)$/;
/* fotoğraf modu ifadeleri (PhotographExpressionExcelConfigData + TextMap) */
var EXPR = { 'Default': 'Varsayılan', 'Happy': 'Mutlu', 'Wink': 'Göz Kırpma', 'Disappointed': 'Üzgün', 'Smiley': 'Güler Yüzlü', 'Smiling': 'Güler Yüzlü', 'Serious': 'Ciddi', 'Expectant': 'Sabırsız', 'Confident': 'Özgüvenli', 'Pensive': 'Endişeli' };
var SUB = { Story: 'Hikâye', Gallery: 'Galeri', Profile: 'Profil', 'Voice-Overs': 'Replikler', Companion: 'Konaklama' };
var MON = { January: 'Ocak', February: 'Şubat', March: 'Mart', April: 'Nisan', May: 'Mayıs', June: 'Haziran', July: 'Temmuz', August: 'Ağustos', September: 'Eylül', October: 'Ekim', November: 'Kasım', December: 'Aralık' };
var LANGN = { Japanese: 'Japonca', JP: 'Japonca', Korean: 'Korece', KR: 'Korece', Chinese: 'Çince', CN: 'Çince', Spanish: 'İspanya', Brazilian: 'Brezilya', Thai: 'Tayland', French: 'Fransa', German: 'Almanya', Russian: 'Rusya', Vietnamese: 'Vietnam', Indonesian: 'Endonezya', Italian: 'İtalya' };
/* tam altyazılar (pywikibot genshin düzeltmelerinden; 1.4) */
var CAPX = {
  'birthday artwork': 'Doğum Günü Çizimi', 'concept art': 'Konsept Çizimi', 'website art': 'İnternet Sitesi Çizimi',
  'official wallpaper': 'Resmî Duvar Kâğıdı', 'official genshin release artwork': 'Resmî Genshin Yayınlanış Çizimi',
  'official playstation blog': 'Resmî PlayStation Blog Yazısı', 'official playstation twitter': 'Resmî PlayStation Twitterı',
  'official playstation korea twitter': 'Resmî PlayStation Kore Twitterı', 'official art for the ps4 release announcement': 'PS4 Duyurusu İçin Resmî Görsel',
  'event banner': 'Etkinlik Afişi', 'multi-wish artwork': 'Çoklu dilek çizimi', 'sticker': 'Çıkartma', 'weapon showcase': 'Silah gösterimi',
  'weapon details announcement': 'Silah detayları duyurusu', 'weapon details reveal': 'Silah detayları duyurusu',
  'teyvat broadcasting station (genshin radio) thumbnail': 'Teyvat Yayın İstasyonu (Genshin Radyosu) Kapak Görseli',
  'genshin concert': 'GENSHIN KONSERİ', 'genius invokation tcg promotional artwork': 'Dehanın Yakarışı Kart Oyunu Tanıtım Görseli',
  'voice actor announcement': 'Seslendirmen Duyurusu', 'official voice artist announcement': 'Resmî Seslendirmen Duyurusu',
  "new year's greeting image - let's take a photo together!": "Yeni Yılı'nı Karşılama Görseli - Birlikte Fotoğraf Çekelim!"
};
/* tatiller ve etkinlikler: yıl ve sıra numarası korunur (Songkran Festival 2025 → Songkran Festivali 2025) */
var HOL = { 'April Fools': '1 Nisan', 'Chinese New Year': 'Çin Yeni Yılı', 'Day of the Dead': 'Ölüler Günü', 'Dragon Boat Festival': 'Ejderha Teknesi Festivali', 'Moonchase Festival': 'Ay Tutkusu Festivali', 'New Year': 'Yılbaşı', 'Songkran Festival': 'Songkran Festivali' };

/* ---------- ana akış ---------- */
try {
  var text = getText(), ORIG = text;
  var base = PAGE.replace(/\/Galeri$/, '');
  var enTitle = (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1];
  if (!enTitle) {
    var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE + '|' + base });
    var byT = {}; ((ll.query && ll.query.pages) || []).forEach(function (p) { if (p.langlinks) byT[p.title] = p.langlinks[0].title; });
    enTitle = byT[PAGE] || (byT[base] ? byT[base] + '/Gallery' : base + '/Gallery');
  }
  log('EN sayfa: <i>' + esc(enTitle) + '</i>');
  var er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı.</b>'); return; }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content;
  var avatar = enTitle.replace(/\/Gallery$/, '');

  var G = await gameData(false), M = await en2trMap(false), GL = await glossary(), MEM = await capMemory(false);
  var SH = (await iget('short')) || {};
  if (!GL) log('<span style="color:#a60">Sözlük sayfası (' + esc(SOZLUK) + ') bulunamadı; yalnızca TR sayfalar ve TextMap kullanılıyor.</span>');
  var R = { learned: {}, unresolved: {}, eng: [], moved: [], movedSec: [], flags: [], empty: [], reused: [], newHead: {}, gen: 0, mem: 0, rule: 0, keep: 0, files: 0 };

  /* --- EN çağrılarını tek istekte aç --- */
  var CALL = /^\s*\{\{\s*(Files by Character Gallery|Paimon's Paintings Images)\s*[|}].*\}\}\s*$/;
  var calls = []; enText.split('\n').forEach(function (l) { if (CALL.test(l) && calls.indexOf(l.trim()) < 0) calls.push(l.trim()); });
  var EXP = {};
  if (calls.length) {
    var SEP = '\n@@GO-SEP@@\n';
    var ex = await api(ENB, { action: 'expandtemplates', text: calls.join(SEP), title: enTitle, prop: 'wikitext' });
    var parts = ((ex.expandtemplates && ex.expandtemplates.wikitext) || '').split('@@GO-SEP@@');
    if (parts.length !== calls.length) throw new Error('EN galeri çağrıları açılamadı (' + parts.length + '/' + calls.length + ').');
    calls.forEach(function (c, i) {
      var p = parts[i], files = [], g, re = /<gallery[^>]*>([\s\S]*?)<\/gallery>/gi;
      while ((g = re.exec(p))) g[1].replace(/\{\{Extension DPL\}\}/g, '').split('\n').forEach(function (l) { var x = gLine(l); if (x && x.f) files.push(x); });
      var mn = p.match(/Main article:\s*\[\[:?([^\]|]+)/);
      EXP[c] = { files: files, main: mn ? mn[1].trim() : null };
    });
  }

  /* --- EN bağlantı hedeflerinin yönlendirmelerini çöz --- */
  var allT = new Set();
  function collect(s) { var re = /\[\[:?([^\]|#]+)/g, m; while ((m = re.exec(s))) if (!/^(File|Category|[a-z-]{2,5}):/i.test(m[1])) allT.add(ucf(m[1].trim())); }
  collect(enText); Object.keys(EXP).forEach(function (k) { EXP[k].files.forEach(function (x) { collect(x.c); }); if (EXP[k].main) allT.add(EXP[k].main); });
  (enText.match(/\{\{Main\|([^}|]+)/g) || []).forEach(function (x) { allT.add(ucf(x.slice(7).trim())); });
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
    var k = c.indexOf('/');
    if (k > 0) { var root = target(c.slice(0, k)); if (root) return root + '/' + c.slice(k + 1).split('/').map(function (p) { return SUB[p] || p; }).join('/'); }
    if (HEAD[c] && !/\*$/.test(HEAD[c]) && /[A-Z].* [A-Z']/.test(c)) return HEAD[c];
    return null;
  }
  var TRNAME = target(avatar) || base, LTRUST = false;
  var TRSET = new Set(Object.keys(M).map(function (k) { return M[k]; }).concat(Object.keys(HEAD).map(function (k) { return HEAD[k]; })));
  function name(s) { s = s.trim(); if (s === avatar) return TRNAME; return target(s) || s.replace(/^Version (?=\d)/, 'Sürüm '); }

  /* --- altyazı kuralları (TR galerilerindeki yerleşik kalıplardan) --- */
  function off(l) {
    var m;
    if ((m = l.match(/^Official\s+(?:(Japanese|Korean|Chinese|Spanish|Brazilian|Thai|French|German|Russian|Vietnamese|Indonesian|Italian)\s+)?Genshin Impact\s+(?:(JP|KR|CN)\s+)?(?:X \(Twitter\)|Twitter|X)$/i))) { var ln = LANGN[m[1] ? ucf(m[1].toLowerCase()) : m[2]]; return 'Resmî Genshin Impact ' + (ln ? ln + ' ' : '') + 'Twitterı'; }
    if ((m = l.match(/^Official\s+Genshin Impact\s+(Japanese|Korean|Chinese|Spanish|Brazilian|Thai|French|German|Russian|Vietnamese|Indonesian|Italian)\s+(?:X \(Twitter\)|Twitter|X)$/i))) return 'Resmî Genshin Impact ' + LANGN[ucf(m[1].toLowerCase())] + ' Twitterı';
    if ((m = l.match(/^Official\s+(.+?)\s+(?:X \(Twitter\)|Twitter|X)$/i))) return 'Resmî ' + m[1] + ' Twitterı';
    if ((m = l.match(/^Official\s+(HoYoLAB|Miyoushe|Bilibili|Weibo|Facebook|Reddit|Instagram|YouTube|VK|Website)(?:\s+(?:CN|JP|EN))?\s+Post$/i))) return 'Resmî ' + m[1] + ' Gönderisi';
    /* dil adlı İnternet sitesi (1.4): Official Genshin Impact Chinese Website → Resmî Genshin Impact Çince İnternet Sitesi */
    if ((m = l.match(/^Official\s+(?:(Japanese|Korean|Chinese|Spanish|Brazilian|Thai|French|German|Russian|Vietnamese|Indonesian|Italian)\s+)?Genshin Impact\s+(?:(Japanese|Korean|Chinese|Spanish|Brazilian|Thai|French|German|Russian|Vietnamese|Indonesian|Italian)\s+)?[Ww]ebsite$/i))) { var lw = m[1] || m[2]; return 'Resmî Genshin Impact ' + (lw ? LANGN[ucf(lw.toLowerCase())] + ' ' : '') + 'İnternet Sitesi'; }
    if ((m = l.match(/^Official\s+(.+?)\s+[Ww]ebsite$/))) return 'Resmî ' + m[1] + ' İnternet Sitesi';
    if ((m = l.match(/^Official\s+(?:(Thai|Japanese|Korean)\s+)?Genshin Impact\s+(Bilibili|Weibo|Facebook|YouTube|HoYoLAB|VK)$/i))) { var ln2 = m[1] ? LANGN[ucf(m[1].toLowerCase())] + ' ' : ''; return 'Resmî Genshin Impact ' + ln2 + m[2]; }
    if ((m = l.match(/^Official\s+(.+?)\s+press release$/i))) return 'Resmî ' + m[1] + ' Basın Bülteni';
    if ((m = l.match(/^Version\s+("?[\w. ]+?["”]?)\s+(Japanese\s+)?Special Program$/i))) return 'Sürüm ' + m[1] + ' ' + (m[2] ? 'Japonca ' : '') + 'Özel Programı';
    if ((m = l.match(/^(.+?)\s*\((?:Archive|Archived)\)$/i))) return (off(m[1]) || m[1]) + ' (Arşiv)';
    return null;
  }
  var RULES = [
    [/^(.+?) (?:Character )?Details (\d+)$/, function (m) { return 'Karakter ayrıntıları ' + m[2]; }],
    [/^(.+?) (?:Character )?Notes (\d+(?: \d+)?)$/, function (m) { return 'Karakter notları ' + m[2]; }],
    [/^(.+?) Birthday (\d{4})(?: (\d+))?$/, function (m) { return name(m[1]) + ' Doğum Günü ' + m[2] + (m[3] ? ' ' + m[3] : ''); }],
    [/^(.+?) Birthday (\d{4}) - (?:Shorts|Kısa Metraj)$/, function (m) { return name(m[1]) + ' Doğum Günü ' + m[2] + ' - Kısa Metraj'; }],
    [/^Version (.+?) Preview Website Announcement$/, function (m) { return 'Sürüm ' + m[1] + ' Ön İzlemesi İnternet Sitesi Duyurusu'; }],
    [/^(?:Version|Sürüm) (.+?) Key Visual(?: (\d+))?$/, function (m) { return 'Sürüm ' + m[1] + ' Anahtar Görseli' + (m[2] ? ' ' + m[2] : ''); }],
    [/^Wallpaper(?: (\d+))?$/, function (m) { return 'Duvar Kâğıdı' + (m[1] ? ' ' + m[1] : ''); }],
    [/^Version (.+?) (Full )?Wallpaper(?: (\d+))?$/, function (m) { return 'Sürüm ' + m[1] + ' ' + (m[2] ? 'Tam Boy ' : '') + 'Duvar Kâğıdı' + (m[3] ? ' ' + m[3] : ''); }],
    [/^Calendar Wallpaper (\w+) (\d{4})$/, function (m) { return MON[m[1]] ? 'Takvim Duvar Kâğıdı ' + MON[m[1]] + ' ' + m[2] : null; }],
    [/^Valentine's Day (\d{4})(.*)$/, function (m) { return 'Sevgililer Günü ' + m[1] + m[2]; }],
    [/^(.+?) Special Program Chibi(?: (\d+))?$/, function (m) { return name(m[1]) + ' Özel Program Chibisi' + (m[2] ? ' ' + m[2] : ''); }],
    [/^(.+?) Quest Still (\d+)$/, function (m) { var q = target(m[1]); if (!q) { if (!inC) R.unresolved[m[1]] = 1; return null; } return q + ' Görev Fotoğrafı ' + m[2]; }],
    [/^(.+?) (X|Twitter|Bilibili|Weibo|YouTube|HoYoLAB) (\d+(?:\.\d+)?[KM]) Followers$/, function (m) { return m[1] + ' ' + m[2] + ' ' + m[3] + ' Takipçi'; }],
    [/^Portrait$/, function () { return 'Portre'; }],
    [/^HoYoverse Website Character Profile$/, function () { return 'HoYoverse İnternet Sitesi Karakter Profili'; }],
    [/^Website Character Profile$/, function () { return 'İnternet Sitesi Karakter Profili'; }],
    [/^(?:Official )?(?:Character )?Introduction (?:Card|Illustration)$/, function () { return 'Resmî Karakter Tanıtım Çizimi'; }],
    [/^Offic?ial Character Introduction Illustration$/, function () { return 'Resmî Karakter Tanıtım Çizimi'; }],
    [/^Character Introduction Banner$/, function () { return 'Karakter Tanıtım Afişi'; }],
    [/^Official (EN and JP|EN|JP|CN|KR) Voice Actors? Announcement$/, function (m) { return 'Resmî ' + m[1].replace('and', 've') + ' Seslendirmen Duyurusu'; }],
    [/^(.+?)'s Vision$/, function (m) { return gen(name(m[1])) + ' Önsezisi'; }],
    [/^(.+) Constellation$/, function (m) { return m[1] + ' Takımyıldızı'; }],
    /* 1.4 — pywikibot genshin düzeltmelerinden */
    [/^Impact Sticker Vol\.?\s*(\d+)$/, function (m) { return 'Impact Çıkartması Vol. ' + m[1]; }],
    [/^(April Fools|Chinese New Year|Day of the Dead|Dragon Boat Festival|Moonchase Festival|New Year|Songkran Festival)((?: \d{4})?(?: \d+)?)$/, function (m) { return HOL[m[1]] + m[2]; }],
    [/^(.+?) Promotional Artwork$/, function (m) { return name(m[1]) + ' Reklam Çizimi'; }],
    [/^(.+?) Characters Promo$/, function (m) { return name(m[1]) + ' Karakterleri Tanıtımı'; }],
    [/^(.+?) Collab$/, function (m) { return name(m[1]) + ' Ortaklığı'; }],
    [/^(.+?) Poster$/, function (m) { return name(m[1]) + ' Afişi'; }],
    [/^(.+?) [Ee]mojis$/, function (m) { return name(m[1]) + ' emojileri'; }],
    [/^(.+?) Announcement$/, function (m) { return name(m[1]) + ' Duyurusu'; }]
  ];
  function rule(s) {
    var t = s.trim(); if (!t) return null;
    var cx = CAPX[t.toLowerCase()]; if (cx) return cx;
    for (var i = 0; i < RULES.length; i++) { var m = t.match(RULES[i][0]); if (m) { var r = RULES[i][1](m); if (r) return r; } }
    var o = off(t); if (o) return o;
    var g = gl(t) || tm(t); if (g) return g;
    /* Sözlük'teki ad + yıl / sıra numarası (Oktoberfest 2023 → Ekim Festivali 2023) */
    var my = t.match(/^(.+?) (\d{4})((?: \d+)?)$/); if (my) { var gy = gl(my[1]); if (gy) return gy + ' ' + my[2] + my[3]; }
    var sh = SH[norm(t)]; if (sh) return Object.keys(sh).sort(function (a, b) { return sh[b] - sh[a]; })[0];
    return null;
  }
  /* bölüm çapası: TR vikideki başlık biçimiyle (SECA > kılavuz başlıkları); bulunamazsa olduğu gibi bırakılır ve raporlanır */
  function ancTr(a) {
    var s = a.replace(/_/g, ' ').trim();
    if (!s || /[ığüşöçİĞÜŞÖÇ]/.test(s)) return s;
    var r = SECA[s] || HEAD[s];
    if (r) return r.replace(/\*$/, '');
    if (!/^Set \d+$/.test(s) && !LTRUST && !inC) R.unresolved['#' + s + ' (bölüm)'] = 1;
    return s;
  }
  function linkTr(s) {
    return s.replace(/\[\[(:?)([^\]|]+)(?:\|([^\]]*))?\]\]/g, function (x, col, t, d) {
      if (/^(File|Dosya|Category|Kategori):/i.test(t) || /^[a-z-]{2,5}:/.test(t)) return x;
      /* sayfa adı ile çapayı ayır; 1.2'ye kadarki sürümlerin çoğalttığı #X#X#X tek #X'e iner (#Diyalog Seti #11 gibi çapalar bozulmaz) */
      var hi = t.indexOf('#'), pg = (hi < 0 ? t : t.slice(0, hi)).trim();
      var anc = hi < 0 ? null : t.slice(hi + 1).replace(/^(.+?)(?:#\1)+$/, '$1');
      var hash = anc == null ? '' : '#' + ancTr(anc);
      if (!pg) return '[[' + col + hash + (d == null ? '' : '|' + d) + ']]';
      var tg = /[ığüşöçİĞÜŞÖÇ]/.test(pg) || TRSET.has(pg) ? pg : target(pg);
      if (!tg) { if (!LTRUST && !inC) R.unresolved[pg] = 1; return x; }
      var disp = d == null ? null : d, nd;
      if (disp == null || disp === t) nd = tg;
      else {
        var root = t.replace(/_/g, ' ').split(/[\/#]/)[0], trRoot = tg.split('/')[0];
        nd = disp.indexOf(root) >= 0 ? disp.split(root).join(trRoot) : (rule(disp) || disp);
      }
      return '[[' + col + tg + hash + (nd === tg + hash || nd === tg ? '' : '|' + nd) + ']]';
    });
  }
  var ENW = /\b(Official|Wallpaper|Birthday|Art by|Version|Details|Still|Day|Card|Announcement|Program|Post|Event|Artwork|Banner|Shorts|Sticker|Poster|Preview|Trailer|Images?|Collab|Celebration|Followers|Archived?|press|release|Website|Comments|Thinking|Teaser|Fan Art|Festival|Commemorative|Background|Reputation|of|the|and|with|for|by|from|on|to)\b/;
  function segTr(s) {
    var lead = (s.match(/^\s*/) || [''])[0], t = s.trim(); if (!t) return { s: s, eng: false };
    t = t.replace(/^Art by\s+/i, 'Çizer: ');
    t = linkTr(t);
    t = t.replace(/\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]/g, function (x, u, l) { return '[' + u + ' ' + (rule(l) || l) + ']'; });
    if (!/^\[/.test(t) && !/\[\[/.test(t)) { var r = rule(t); if (r) t = r; }
    else if (/\[\[/.test(t) && !/^\[\[[^\]]+\]\]\s+\S/.test(t)) { var L = []; var mk = t.replace(/\[\[[^\]]*\]\]/g, function (x) { L.push(x); return '\u0001' + (L.length - 1) + '\u0001'; }); if (!/^\[/.test(mk)) { var rm = rule(mk); if (rm) t = rm.replace(/\u0001(\d+)\u0001/g, function (x, n) { return L[+n]; }); } }
    else if (/^\[\[[^\]]+\]\]\s+\S/.test(t)) { /* [[Patina Anavatlaca]] Constellation */ var r2 = t.match(/^(\[\[[^\]]+\]\])\s+(.+)$/); var rr2 = rule('X ' + r2[2]); if (rr2) t = r2[1] + rr2.slice(1); }
    t = t.replace(/^Sürüm (.+?) Full Wallpaper\b/, 'Sürüm $1 Tam Boy Duvar Kâğıdı').replace(/^Sürüm (.+?) Wallpaper\b/, 'Sürüm $1 Duvar Kâğıdı')
      .replace(/(Tam Boy|Takvim Duvar Kâğıdı|Görev Fotoğrafı|Basın Bülteni|Arşiv|Kısa Metrajı|Karakter notları)\*/g, '$1') /* 1.4.1: onaylanan eski yıldızlar, korunan TR altyazılardan da silinir */
      .replace(/(\[https?:\/\/\S+ )Official (\S+) Gönderisi\]/g, '$1Resmî $2 Gönderisi]').replace(/ - ([^\[\]]+?) Shorts( \d+)?$/, function (x, n, k) { return ' - ' + name(n) + ' Kısa Metrajı' + (k || ''); }).replace(/\]\] and \[\[/g, ']] ve [[');
    var plain = t.replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<[^>]+>/g, ' ');
    return { s: lead + t, eng: ENW.test(plain) };
  }
  function capTr(file, enCap) {
    var f = nf(file), src = 'en', b = enCap;
    if (OLD[f] != null && OLD[f] !== '') { b = OLD[f]; src = 'old'; }
    else if (MEM[f]) { b = MEM[f]; src = 'mem'; }
    if (!b) return '';
    if (src !== 'en' && enCap) { var bp = b.split(/(<br\s*\/?>)/i), ep0 = enCap.split(/<br\s*\/?>/i)[0]; if (!bp[0].trim() && ep0.trim()) { bp[0] = ep0; b = bp.join(''); } }
    LTRUST = src !== 'en';
    var parts = b.split(/(<br\s*\/?>)/i), eng = false;
    for (var i = 0; i < parts.length; i += 2) { var x = segTr(parts[i]); parts[i] = x.s; if (x.eng) eng = true; }
    var out = parts.join('');
    if (src === 'old') R.keep++; else if (src === 'mem') R.mem++; else if (out !== enCap) R.rule++;
    if (eng) R.eng.push({ f: f, c: out });
    return out;
  }

  /* --- eski TR sayfa: altyazılar ve bölümler --- */
  function hd(l) { var m = l.match(/^(=+)\s*(.*?)\s*\1\s*$/); if (m) return { lv: m[1].length, t: m[2] }; m = l.match(/^;\s*(.+?)\s*$/); if (m) return { lv: 9, t: m[1] }; return null; }
  function isMark(l) { return /^\s*(<!--|-->)\s*$/.test(l); }
  var OLD = galleryCaps(text);
  var OLDSEC = {}, oldOrder = [], l2o = '', curO = null, oldHead = [], oldFoot = [];
  var inCo = false;
  text.split('\n').forEach(function (l) {
    if (/^\s*<!--\s*$/.test(l)) inCo = true; else if (/^\s*-->\s*$/.test(l)) inCo = false;
    var h = hd(l);
    if (h) { if (h.lv <= 2) l2o = h.t; curO = { k: h.lv <= 2 ? h.t : l2o + '>' + h.t, h: l, body: [], c: inCo }; if (!OLDSEC[curO.k]) { OLDSEC[curO.k] = curO; oldOrder.push(curO.k); } return; }
    if (/^\[\[[a-z-]{2,5}:[^\]]+\]\]\s*$/.test(l)) return;
    if (curO) curO.body.push(l); else oldHead.push(l);
  });
  function secFiles(body) { return galleryCaps(body.join('\n')); }
  var PH = /GörevAdı|EtkinlikAdı|KarakterAdı|SayfaAdı|İngilizceAd|TürkçeAd|TakımyıldızıAdı|\|X\|X\}\}/;
  function hasContent(body) { return body.some(function (l) { return l.trim() && !isMark(l) && !PH.test(l) && !/^\s*<\/?gallery[^>]*>\s*$/.test(l) && !/^\s*<!--.*-->\s*$/.test(l); }); }

  /* --- EN'yi akışa ayır: başlık / yorum işareti / satır --- */
  var enLines = enText.split('\n'), items = [];
  enLines.forEach(function (l) {
    if (/^\[\[[a-z-]{2,5}:[^\]]+\]\]\s*$/.test(l)) return;
    var h = hd(l);
    if (h) items.push({ h: h, l: l }); else if (isMark(l)) items.push({ m: l.trim() }); else items.push({ l: l });
  });

  function headTr(t, l2) {
    if (l2 === 'Videolar' && /^Featured$/i.test(t)) return null;
    var k = HEAD[t];
    if (k) { if (/\*$/.test(k)) { R.newHead[t] = k.slice(0, -1); k = k.slice(0, -1); } return k; }
    var tg = target(t.replace(/ Images$/, ''));
    if (tg) return tg.split('/').pop() === tg ? tg : tg;
    if (!inC) R.unresolved[t] = 1; UNH = t; return t;
  }
  function lineTr(l, ctx) {
    var s = l.trim(), m;
    if (CALL.test(l)) return expand(s, ctx);
    if (/^\{\{Character Tabs\}\}$/i.test(s)) return ['{{KarakterBaşlığı}}'];
    if (/^\{\{TOC Limit\}\}$/i.test(s)) return ['{{TOC limit}}'];
    if ((m = s.match(/^\{\{Character Navbox\|?(.*)\}\}$/))) return ['{{Character Navbox|link type=gallery}}'];
    if ((m = s.match(/^\{\{Main\|([^}]+)\}\}$/))) { var tg = target(m[1]); if (!tg && !inC && !Object.keys(R.learned).some(function (k) { return R.learned[k] === m[1].trim(); })) R.unresolved[m[1].trim()] = 1; return ['{{Main|' + (tg || m[1].trim()) + '}}']; }
    if ((m = s.match(/^\{\{Assets\/Namecard\|([^|}]+)\|([^|}]+)\}\}$/))) {
      var nc = tm(m[2].trim() + ': ' + m[1].trim()), ncT = nc ? nc.replace(/^[^:]+:\s*/, '') : null;
      if (!ncT) R.flags.push('İsim kartının Türkçe adı bulunamadı: ' + m[2] + ': ' + m[1]);
      return ['{{Assets/Namecard|' + m[1].trim() + '|' + TRNAME + (ncT ? '|' + ncT : '') + '}}'];
    }
    if ((m = s.match(/^\{\{Talent Previews by Character\|([^}|]+)\}\}$/))) return ['{{Talent Previews by Character|' + TRNAME + '}}'];
    if ((m = s.match(/^\{\{Character Expression((?:\|[^|}]*)*)\}\}$/))) {
      var ps = m[1].split('|').slice(1), pos = 0;
      if (!ps.length || /=/.test(ps[0])) ps.unshift(avatar); else if (!ps[0].trim()) ps[0] = avatar;
      if (ps.length === 1) ps.push('Default'); /* EN şablonunda 1. ifade varsayılanı Default; TR şablonunda varsayılan yok */
      ps = ps.map(function (v, i) {
        var kv = v.match(/^\s*(expression\d)\s*=\s*(.*)$/), val = kv ? kv[2].trim() : v.trim();
        if (!kv && i === 0) return val;
        if (!kv && i === 1 && !val) val = 'Default';
        var t2 = EXPR[val] || tm(val);
        if (val && !t2 && !/[ığüşöçİĞÜŞÖÇ]/.test(val)) { if (!inC) R.unresolved[val + ' (ifade)'] = 1; t2 = val; }
        return kv ? kv[1] + '=' + (t2 || val) : (t2 || val);
      });
      return ['{{Character Expression|' + ps.join('|') + '}}'];
    }
    if ((m = l.match(/^(\s*<gallery[^>]*>)(.+)<\/gallery>\s*$/))) { var x = gLine(m[2]); USED[x.f] = 1; R.files++; ctx.full = true; var c1 = capTr(x.f, x.c); return [m[1] + x.f + (c1 ? '|' + c1 : '') + '</gallery>']; }
    return [l];
  }
  var USED = {};
  function gal(files, ctx) {
    var open = CENTER.test(ctx.h || '') ? '<gallery captionalign="center">' : '<gallery>';
    var out = [open];
    files.forEach(function (x) { USED[x.f] = 1; R.files++; var c = capTr(x.f, x.c); out.push(x.f + (c ? '|' + c : '')); });
    out.push('</gallery>');
    return out;
  }
  function expand(call, ctx) {
    var e = EXP[call]; if (!e) return [call];
    var out = [];
    if (e.main && !ctx.hasMain) { var tg = target(e.main); if (!tg) R.unresolved[e.main] = 1; out.push('{{Main|' + (tg || e.main) + '}}'); }
    if (!e.files.length) { ctx.empty = true; out.push('<gallery>', '</gallery>'); return out; }
    ctx.full = true;
    return out.concat(gal(e.files, ctx));
  }

  /* --- yeni sayfayı kur --- */
  var out = [], inC = false, l2en = '', l2tr = '', NEWKEYS = {}, SLOT = {}, UNH = null;
  var head0 = oldHead.filter(function (l) { return /\{\{\s*Geridön/.test(l); });
  out.push.apply(out, head0);
  out.push('<!-- Sadece HoYoVerse tarafından onaylanmış içerik -->');
  var i0 = 0, sec = null;
  function flush() {
    if (!sec) return;
    if (sec.un && sec.hl) {
      var ef = {}; sec.body.forEach(function (l) { var e = CALL.test(l) && EXP[l.trim()]; if (e) e.files.forEach(function (x) { ef[x.f] = 1; }); });
      var hit = null; oldOrder.some(function (k) { var o2 = OLDSEC[k]; if (NEWKEYS[k] || !/^=+/.test(o2.h)) return false; var f2 = secFiles(o2.body); for (var f in f2) if (ef[f]) { hit = k; return true; } return false; });
      if (hit) {
        var o3 = OLDSEC[hit], t3 = hd(o3.h).t, lv = (sec.hl.match(/^=+/) || ['==='])[0];
        delete R.unresolved[sec.un]; R.learned[sec.un] = t3; NEWKEYS[hit] = 1; sec.key = hit; sec.tr = t3; sec.hl = lv + t3 + lv;
        var om = o3.body.filter(function (l) { return /^\s*\{\{Main\|/.test(l); })[0];
        sec.body = sec.body.map(function (l) { return /^\s*\{\{Main\|/.test(l) ? (om || '{{Main|' + t3 + '}}') : l; });
        if (R.unresolved[(sec.body.join('\n').match(/\{\{Main\|([^}]+)\}\}/) || [])[1]]) delete R.unresolved[sec.un];
      }
    }
    var ctx = { h: sec.tr, hasMain: sec.body.some(function (l) { return /^\s*\{\{Main\|/.test(l); }) };
    var hasGal = sec.body.some(function (l) { return CALL.test(l) || /<gallery|\{\{Character Expression/i.test(l); });
    var o = sec.key ? OLDSEC[sec.key] : null, body = [];
    var enHas = sec.body.some(function (l) { return l.trim(); });
    if (o && enHas && !hasGal && hasContent(o.body) && !o.body.some(function (l) { return PH.test(l); }) && !/^(Gezinti|Kaynakça)$/.test(sec.tr)) {
      body = o.body.filter(function (l) { return !isMark(l); });
      for (var uf in secFiles(body)) USED[uf] = 1;
      while (body.length && !body[body.length - 1].trim()) body.pop();
      if (body.length && sec.body.length && !sec.body[sec.body.length - 1].trim()) body.push('');
      R.reused.push(sec.tr);
    } else {
      var inG = false;
      sec.body.forEach(function (l) {
        if (/^\s*<gallery[^>]*>\s*$/.test(l)) { inG = true; body.push(CENTER.test(sec.tr || '') && !/captionalign/.test(l) ? l.replace('<gallery', '<gallery captionalign="center"') : l); return; }
        if (/^\s*<\/gallery>\s*$/.test(l)) { inG = false; body.push(l); return; }
        if (inG) { var x = gLine(l); if (x) { USED[x.f] = 1; R.files++; var c = capTr(x.f, x.c); body.push(x.f + (c ? '|' + c : '')); ctx.full = true; } else body.push(l); return; }
        body.push.apply(body, lineTr(l, ctx));
      });
      /* TR'de olup EN'de olmayan dosyalar: bölüm sonuna */
    }
    var hl = sec.hl;
    var empty = ctx.empty && !ctx.full && !body.some(function (l) { return l.trim() && !/^\s*<\/?gallery|\{\{Main\|/.test(l); });
    if (empty && !inC && hl) { out.push('<!--', hl); out.push.apply(out, body); out.push('-->'); R.empty.push(sec.tr); }
    else {
      if (hl) out.push(hl);
      var st = out.length; out.push.apply(out, body);
      if (sec.key && !inC) for (var q = out.length - 1; q >= st; q--) if (/^\s*<\/gallery>/.test(out[q])) { SLOT[sec.key] = { i: q, tr: sec.tr }; break; }
      if (sec.key && !SLOT[sec.key] && !inC) SLOT[sec.key] = { i: out.length, tr: sec.tr, open: 1 };
    }
    sec = null;
  }
  items.forEach(function (it) {
    if (it.m) { flush(); out.push(it.m); inC = it.m === '<!--'; return; }
    if (it.h) {
      flush();
      var h = it.h, l2 = h.lv <= 2 ? null : l2tr;
      var tr = headTr(h.t, l2);
      if (h.lv <= 2) { l2en = h.t; l2tr = tr; }
      var key = h.lv <= 2 ? tr : l2tr + '>' + tr;
      var hl = tr == null ? null : (h.lv === 9 ? ';' + tr : new Array(h.lv + 1).join('=') + tr + new Array(h.lv + 1).join('='));
      if (tr != null) NEWKEYS[key] = 1;
      sec = { tr: tr == null ? l2tr : tr, key: tr == null ? l2tr : key, hl: hl, body: [], un: UNH }; UNH = null;
      return;
    }
    if (!sec) { var r0 = lineTr(it.l, { h: '' }); if (it.l.trim()) out.push.apply(out, r0); return; }
    sec.body.push(it.l);
  });
  flush();
  var ins = [];
  Object.keys(SLOT).forEach(function (k) {
    var o = OLDSEC[k]; if (!o) return;
    var of = secFiles(o.body), extra = Object.keys(of).filter(function (f) { return !USED[f] && !PH.test(f); });
    if (!extra.length) return;
    var add = extra.map(function (f) { USED[f] = 1; R.moved.push(f + ' (' + SLOT[k].tr + ')'); var c = capTr(f, of[f]); return f + (c ? '|' + c : ''); });
    if (SLOT[k].open) add = [CENTER.test(SLOT[k].tr) ? '<gallery captionalign="center">' : '<gallery>'].concat(add, ['</gallery>']);
    ins.push({ i: SLOT[k].i, a: add });
  });
  ins.sort(function (a, b) { return b.i - a.i; }).forEach(function (x) { out.splice.apply(out, [x.i, 0].concat(x.a)); });
  function regal(body) {
    var g = false, r = [];
    body.forEach(function (l) {
      if (isMark(l)) return;
      if (/^\s*<gallery[^>]*>\s*$/.test(l)) { g = true; r.push(l); return; }
      if (/^\s*<\/gallery>/.test(l)) { g = false; r.push(l); return; }
      if (g) { var x = gLine(l); if (!x) return; var c = capTr(x.f, x.c); r.push(x.f + (c ? '|' + c : '')); return; }
      r.push(l);
    });
    return r;
  }
  /* TR'de olup EN'de olmayan bölümler: Kaynakça/Gezinti öncesine */
  var orphan = [];
  oldOrder.forEach(function (k) {
    if (NEWKEYS[k]) return;
    var o = OLDSEC[k], of = secFiles(o.body), left = Object.keys(of).filter(function (f) { return !USED[f]; });
    var other = o.body.some(function (l) { return l.trim() && !isMark(l) && !PH.test(l) && !/<\/?gallery|^\s*<!--.*-->\s*$/.test(l) && !gLine(l); });
    if (!left.length && !other) return;
    if (o.c && !left.length) return;
    if (/^\s*;/.test(o.h) || !Object.keys(of).length || left.length) {
      orphan.push(o.h); orphan.push.apply(orphan, regal(o.body));
      R.movedSec.push(o.h.replace(/^[=;]+|=+$/g, ''));
      left.forEach(function (f) { USED[f] = 1; });
    }
  });
  if (orphan.length) {
    var at = out.findIndex(function (l) { return /^==\s*(Kaynakça|Gezinti)\s*==\s*$/.test(l); });
    if (at > 0) { var pv = at - 1; while (pv > 0 && !out[pv].trim()) pv--; if (/^\s*<!--\s*$/.test(out[pv])) at = pv; }
    var blk = ['<!-- Galeri onarıcı: TR\'de olup EN\'de bulunmayan bölümler -->'].concat(orphan, ['']);
    if (at < 0) out = out.concat(blk); else out.splice.apply(out, [at, 0].concat(blk));
  }
  /* dil bağlantıları */
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  text.split('\n').forEach(function (l) { var m = l.match(/^\[\[([a-z-]{2,5}):[^\]]+\]\]\s*$/); if (m && m[1] !== 'tr' && !langs.some(function (x) { return x.indexOf('[[' + m[1] + ':') === 0; })) langs.push(l.trim()); });
  while (out.length && !out[out.length - 1].trim()) out.pop();
  out = out.filter(function (l) { return !/^\s*<!--\s*Lang\s*-->\s*$/i.test(l); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  text = out.join('\n').replace(/\n{3,}/g, '\n\n');

  setText(text);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Galeri onarıcı: EN galeriyle eşitleme'; }

  /* --- rapor --- */
  var un = Object.keys(R.unresolved);
  log('<hr><b>Yapılanlar</b><br>Galeriye giren dosya: <b>' + R.files + '</b> · Altyazı korundu: <b>' + R.keep + '</b> · Altyazı bellekten: <b>' + R.mem + '</b> · Kuralla çevrildi: <b>' + R.rule + '</b>' + (R.reused.length ? ' · TR içeriği korunan bölüm: <b>' + R.reused.length + '</b>' : ''));
  function locateF(f) { var txt = getText(), k = txt.indexOf('\n' + f + '|'); if (k < 0) k = txt.indexOf('\n' + f + '\n'); if (k < 0) k = txt.indexOf(f); if (k < 0) return null; var st = txt.charAt(k) === '\n' ? k + 1 : k, en = txt.indexOf('\n', st); return { st: st, en: en < 0 ? txt.length : en, line: txt.slice(0, st).split('\n').length }; }
  function goTo(f) { if (TEST) return; var p = locateF(f); if (!p) { alert(f + ' bulunamadı.'); return; } try { $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('scrollToCaretPosition'); } catch (e) {} var ed = document.querySelector('.cm-editor') || TA; ed.scrollIntoView({ block: 'nearest' }); }
  function where(f) { var p = locateF(f); return ' <a href="#" class="go-go" data-k="' + esc(f) + '" title="Satıra git">' + (p ? 'satır ' + p.line : 'git') + '</a>'; }
  P.addEventListener('mousedown', function (e) { if (e.target.closest('.go-go, button')) e.preventDefault(); });
  P.addEventListener('click', function (e) { var a = e.target.closest('.go-go'); if (a) { e.preventDefault(); goTo(a.getAttribute('data-k')); } });
  if (R.eng.length) log('<b>İngilizce parça kalan altyazılar (' + R.eng.length + ')</b> — elle çevir ya da kuralı ekle:<br>' + R.eng.map(function (x) { return esc(x.c) + ' <span style="color:#777">(' + esc(x.f) + ')</span>' + where(x.f); }).join('<br>'));
  var lk = Object.keys(R.learned); if (lk.length) log('<b>Eski TR başlığı korundu — Sözlük önerisi (' + lk.length + ')</b>:<br>' + lk.map(function (k) { return esc(k + ' = ' + R.learned[k]); }).join('<br>'));
  var nh = Object.keys(R.newHead); if (nh.length) log('<b>Kılavuzda olmayan başlıklar (öneri)</b>: ' + nh.map(function (k) { return esc(k) + ' → ' + esc(R.newHead[k]); }).join(' · '));
  if (/\*/.test(text)) R.flags.push('Yıldızlı (*) ifadeler öneridir; kabul edersen yıldızı sil, etmezsen düzelt.');
  if (R.moved.length) log('<b>TR\'de olup EN\'de olmayan dosyalar (' + R.moved.length + ')</b> — bölüm sonuna bırakıldı:<br>' + R.moved.map(esc).join('<br>'));
  if (R.movedSec.length) log('<b>TR\'de olup EN\'de olmayan bölümler</b> — Kaynakça/Gezinti öncesine taşındı: ' + R.movedSec.map(esc).join(', '));
  if (R.empty.length) log('<b>Boş bölümler yoruma alındı</b>: ' + R.empty.map(esc).join(', '));
  if (un.length) log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>'));
  /* --- {{Geridön}} notu: eksik terimler, yıldızlı öneriler, İngilizce kalan altyazılar --- */
  /* 1.4: önceki yıldızlı ifadelerin hepsi onaylandı; yeni öneri eklenirse buraya ['Metin*', 'Etiket'] olarak yazılır */
  var STAR = [];
  function clean(s) { return String(s).replace(/<[^>]*>/g, ' ').replace(/[|={}\[\];]/g, '').replace(/,/g, ' ').replace(/\s+/g, ' ').trim(); }
  function engLabel(x) {
    var s = x.c.split(/<br\s*\/?>/i)[0].replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');
    s = clean(s); if (!s) s = clean(x.f.replace(/\.\w+$/, ''));
    return s.length > 60 ? s.slice(0, 57) + '…' : s;
  }
  function gdLists() {
    var txt = getText(), st = [], en = [];
    STAR.forEach(function (x) { if (txt.indexOf(x[0]) >= 0) st.push(x[1]); });
    nh.forEach(function (k) { var v = R.newHead[k]; if (txt.indexOf('=' + v + '=') >= 0 && st.indexOf(v) < 0) st.push(v + ' (başlık)'); });
    R.eng.forEach(function (x) { if (txt.indexOf(x.c) < 0) return; var l = engLabel(x); if (l && en.indexOf(l) < 0) en.push(l); });
    return { 'Eklenecekler': un.map(clean).filter(Boolean), 'Öneriler': st, 'İngilizce altyazılar': en };
  }
  var GL0 = gdLists(), gdN = GL0['Eklenecekler'].length + GL0['Öneriler'].length + GL0['İngilizce altyazılar'].length;
  if (gdN && !TEST) {
    log('<b>{{Geridön}} notu</b> — eksik terim: <b>' + GL0['Eklenecekler'].length + '</b> · yıldızlı öneri: <b>' + GL0['Öneriler'].length + '</b> · İngilizce altyazı: <b>' + GL0['İngilizce altyazılar'].length + '</b><br>'
      + '<label><input type="checkbox" class="go-gd" value="Eklenecekler" checked> eksik terimler</label> '
      + '<label><input type="checkbox" class="go-gd" value="Öneriler" checked> yıldızlı öneriler</label> '
      + '<label><input type="checkbox" class="go-gd" value="İngilizce altyazılar" checked> İngilizce altyazılar</label><br>'
      + '<button type="button" id="go-ekle">{{Geridön}} etiketine ekle</button>');
    document.getElementById('go-ekle').onclick = function () {
      var lists = gdLists(), pick = [].slice.call(P.querySelectorAll('.go-gd:checked')).map(function (c) { return c.value; });
      var txt = getText(), RE = /\{\{\s*Geridön\s*(?:\|([^{}]*))?\}\}/, m = txt.match(RE), nt;
      function merge(note) {
        note = (note || '').trim();
        pick.forEach(function (lab) {
          var add = lists[lab]; if (!add.length) return;
          var re = new RegExp(lab + ':\\s*([^;' + (lab === 'Eklenecekler' ? '.' : '') + ']*)'), em = note.match(re);
          var have = em ? em[1].split(/\s*,\s*/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
          add.forEach(function (t) { if (have.indexOf(t) < 0) have.push(t); });
          var part = lab + ': ' + have.join(', ');
          if (em) note = note.replace(re, part);
          else note = note ? note.replace(/[.;]?\s*$/, '; ') + part : part;
        });
        return note;
      }
      if (m) nt = txt.replace(RE, '{{Geridön|' + merge(m[1]) + '}}');
      else if (/\{\{\s*Geridön/.test(txt)) { alert('{{Geridön}} etiketinin içinde şablon var; listeyi elle ekle.'); return; }
      else nt = '{{Geridön|' + merge('') + '}}\n' + txt;
      setText(nt); this.textContent = 'Eklendi'; this.disabled = true;
    };
  }
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!TEST) {
    log('<br><button id="go-undo">Geri al</button> <button id="go-diff">Değişiklikleri göster</button> <button id="go-ref">Veriyi yenile</button>');
    document.getElementById('go-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    document.getElementById('go-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
    document.getElementById('go-ref').onclick = async function () { await gameData(true); await en2trMap(true); await capMemory(true); log('Veri yenilendi; aracı yeniden çalıştır.'); };
  }
  window.galeriOnariciRapor = R;
  if (TEST) TEST.R = R;
} catch (err) {
  log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err));
  if (TEST) TEST.err = String(err && err.stack || err);
}
})();
