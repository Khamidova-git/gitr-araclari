/* GITR Onarıcı — Karakter modülü (karakter-onarici.js, sürüm 1.0, 2026-11-09)
 *  Oynanabilir ve gelecek karakterlerin ANA sayfalarını (alt sayfa değil) EN vikideki güncel düzene göre kurar,
 *  Türkçe viki kurallarına uyarlar, oyun verisinden (TextMap) doldurabildiğini doldurur, bulamadıklarını {{Geridön}}'e yazar.
 *
 * KURULUM
 *  1. Bu dosyanın tamamını vikide  Kullanıcı:Khamidova/karakter-onarici.js  sayfasına yapıştır.
 *  2. Kullanıcı:Khamidova/sayfa-onarici.js içindeki yönlendirme satırında
 *        : /\/Galeri$/.test(PAGE) ? 'galeri-onarici.js' : null;
 *     yerine şunu yaz:
 *        : /\/Galeri$/.test(PAGE) ? 'galeri-onarici.js'
 *        : PAGE.indexOf('/') < 0 && /\{\{\s*Character[ _]Infobox/i.test(BODY0) ? 'karakter-onarici.js' : null;
 *     Böylece aynı yer imi / Alt+Shift+R kısayolu karakter ana sayfasında bu modülü çalıştırır.
 *  Sözlük (Kullanıcı:Khamidova/Sözlük) ve önbellek (IndexedDB "replikOnarici": tmEN, tmTR, pages) diğer onarıcılarla ortaktır.
 *
 * KULLANIM
 *  Karakter sayfasında "Kaynağı değiştir"i aç, yer imine tıkla. Araç düzenleme kutusunu doldurur, KAYDETMEZ.
 *  "Değişiklikleri göster" ile denetle, sonra kendin kaydet. "Geri al" kutuyu eski hâline döndürür.
 *
 * NE YAPAR
 *  - Ön kısım: {{Geridön}} korunur; {{Character Tabs}} → {{KarakterBaşlığı}}; {{Stub}}/{{Upcoming}} EN'deki gibi.
 *  - Bilgi kutusu: EN'deki alanlar ve sıra; weapon/element şablonun Türkçe anahtarlarıyla; görsel altyazıları (Kart, Oyun içi,
 *    Dilek); constellation, dish, namecard, event_name, region, affiliation, title… TR sayfa > Sözlük > TextMap ile;
 *    bulunamayan ad EN kalır ve Geridön'e "Eklenecekler" olarak yazılır (TR'de elle girilmiş değer varsa o korunur).
 *    quote (resmî site alıntısı) gibi TR'ye özgü alanlar korunur; seslendirme kaynaklarında (Video Description) →
 *    (Video Açıklaması). Bölüm yorumları Sayfa Kılavuzları'ndaki Türkçeleriyle.
 *  - Giriş cümlesi kalıpla kurulur: '''X''' ''[[Genshin Impact]]''{{'}}te (gelecek olan) oynanabilir {{Element}}
 *    [[karakter|karakteridir]]. Diğer giriş paragrafları TR'de karşılığı (aynı bağlantılar/kaynaklar) varsa TR'den, yoksa EN
 *    kalır ve "İngilizce bölümler"e yazılır. TR'de olup EN'de olmayan giriş paragrafları silinmez.
 *  - Başlıklar Sayfa Kılavuzları'na göre; {{Transclude|X/Profile|Official Introduction}} → {{Transclude|X/Profil|Resmî tanıtım}};
 *    {{Constellation Table}} → {{Constellations Table}}; Talent Demo başlık/metinleri oyundaki Türkçe metinle.
 *  - Yorum içindeki (henüz açılmamış) bölümler de çevrilir; yorum işaretleri EN'deki yerinde kalır.
 *  - Diğer diller: TR çevirileri korunur, EN'deki yeni alanlar eklenir, tr_tl boşaltılır.
 *  - TR'de olup EN'de olmayan bölümler (ör. eski Galeri) silinmez: TR'deki yerine (komşu ortak bölümün yanına, yorum dışında)
 *    konur ve raporlanır. Yorum içindeki İngilizce yer tutucu bölümler (''(To be added.)'') taşınmaz.
 *  - Bilgi kutusunda type/quality/birthday/releaseDate gibi biçim alanları ve seslendirme kaynakları EN'deki güncel hâliyle gelir.
 */
(async function () {
'use strict';
var GH = 'https://raw.githubusercontent.com/DimbreathBot/AnimeGameData/master/';
var TEST = window.KARAKTER_TEST || null;
var USER = (window.mw && mw.config.get('wgUserName')) || 'Khamidova';
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var TA = TEST ? null : document.getElementById('wpTextbox1');
var PAGE = TEST ? TEST.title : (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TEST && !TA) { alert('Karakter onarıcı: bir sayfanın düzenleme ekranında çalıştır.'); return; }

/* ---------- panel ---------- */
var old = document.getElementById('so-panel'); if (old) old.remove();
var P = document.createElement('div'); P.id = 'so-panel';
P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:470px;max-height:72vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #6b4fd8;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
P.innerHTML = '<b>Karakter onarıcı</b> <a href="#" id="so-x" style="float:right">kapat</a><div id="so-log"></div>';
if (!TEST) document.body.appendChild(P);
P.querySelector('#so-x').onclick = function (e) { e.preventDefault(); P.remove(); };
var LOG = P.querySelector('#so-log');
if (!TEST) { try { await mw.loader.using(['jquery.textSelection', 'mediawiki.util']); } catch (e) {} }
function getText() { if (TEST) return TEST.out != null ? TEST.out : TEST.text; try { return $(TA).textSelection('getContents'); } catch (e) { return TA.value; } }
function setText(t) { if (TEST) { TEST.out = t; return; } try { $(TA).textSelection('setContents', t); } catch (e) { TA.value = t; } }
function log(h) { var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); return d; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- ortak önbellek (diğer onarıcılarla aynı veritabanı ve anahtarlar) ---------- */
function db() { return new Promise(function (ok, no) { var r = indexedDB.open('replikOnarici', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
async function iget(k) { var d = await db(); return new Promise(function (ok) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }
async function iset(k, v) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
async function idel(k) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = ok; t.onerror = ok; }); }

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
function stale(d, days) { if (!d) return true; if (V && V.sha) return d.sha !== V.sha; return Date.now() - d.t > days * 864e5; }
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

/* ---------- metin yardımcıları ---------- */
function ucf(s) { return s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s; }
function lowTR(s) { return s.toLocaleLowerCase('tr'); }
function norm(s) { return String(s || '').replace(/^#/, '').replace(/\{SPRITE#[^}]*\}/g, '').replace(/\\n/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;| /g, ' ').replace(/&mdash;/g, '—').replace(/&hellip;|…/g, '...')
  .replace(/&quot;|[“”]/g, '"').replace(/&#0?39;|&apos;|[’‘]/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().toLowerCase(); }
function plain(s) {
  return String(s || '').replace(/<!--[\s\S]*?(-->|$)/g, ' ').replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, ' ').replace(/\[\[(?:File|Dosya|Category|Kategori|[a-z-]{2,5}):[^\]]*\]\]/gi, ' ')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+\s*([^\]]*)\]/g, '$1').replace(/<[^>]+>/g, ' ')
    .replace(/\{\{\s*[^|{}]+/g, ' ').replace(/\|\s*[\w-]+\s*=/g, ' ').replace(/[{}|]/g, ' ').replace(/https?:\S+/g, ' ');
}
var EN_SW = new Set('the of and to is a an in with for that it this will be are on by as from when which its can was has not or at their they his her if after while into only also each per she he'.split(' '));
var TR_SW = new Set('ve bir bu ile için da de olan olarak daha gibi çok ise ki en her ancak sonra kadar veya göre olur'.split(' '));
function isEng(s) {
  var w = lowTR(plain(s)).match(/[a-zçğıöşüâîû']+/g) || [], e = 0, t = 0;
  w.forEach(function (x) { if (EN_SW.has(x)) e++; if (TR_SW.has(x) || /[çğıöşü]/.test(x)) t++; });
  return e >= 2 && e > t;
}
function isEngish(v) { return /[a-z]/i.test(v) && !/[çğıöşüİ]/.test(v); }
function hd(l) { var m = l.match(/^(=+)\s*(.*?)\s*\1\s*$/); return m ? { lv: m[1].length, t: m[2] } : null; }
function isLang(l) { return /^\[\[[a-z]{2,3}(?:-[a-z]+)?:[^\]]+\]\]\s*$/.test(l); }
function isCat(l) { return /^\[\[(Kategori|Category):[^\]]+\]\]\s*$/.test(l); }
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
/* çok satırlı şablon parametreleri; ilk satırdaki parametre de ({{Other Languages|default_hidden = 1) okunur */
function params(tpl) {
  var body = tpl.replace(/^\{\{[^|\n}]*/, '').replace(/\}\}$/, ''), out = [], cur = null, dep = 0, gal = false;
  body.split('\n').forEach(function (l) {
    var m = !gal && dep === 0 ? l.match(/^\s*\|\s*([\w.-]+)\s*=\s?(.*)$/) : null;
    if (m) { cur = { k: m[1], v: m[2] }; out.push(cur); }
    else if (cur) cur.v += '\n' + l;
    if (/<gallery/i.test(l)) gal = true; if (/<\/gallery>/i.test(l)) gal = false;
    dep += (l.match(/\{\{/g) || []).length - (l.match(/\}\}/g) || []).length; if (dep < 0) dep = 0;
  });
  out.forEach(function (p) { p.v = p.v.replace(/\s+$/, ''); });
  return out;
}
function pget(ps, k) { for (var i = 0; i < ps.length; i++) if (ps[i].k === k) return ps[i].v; return null; }
function phas(ps, k) { return ps.some(function (p) { return p.k === k; }); }
function tplOut(name, ps, ref, first) {
  var w = 0, sp = ' ', single = false, esp = '';
  ps.forEach(function (p) { if (p.k.length > w) w = p.k.length; });
  if (ref) {
    var cols = [], sps = 0, one = 0, n = 0, e1 = 0, e0 = 0;
    ref.split('\n').forEach(function (l) { var m = l.match(/^\|([\w.-]+)(\s*)=( ?)/); if (m) { cols.push(m[1].length + m[2].length); n++; if (m[3]) sps++; if (m[2].length <= 1) one++; } if (/^\|[\w.-]+\s*= $/.test(l)) e1++; else if (/^\|[\w.-]+\s*=$/.test(l)) e0++; });
    if (e1 > e0) esp = ' ';
    if (n) { var cnt = {}; cols.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); w = +Object.keys(cnt).sort(function (x, y) { return cnt[y] - cnt[x]; })[0] - 1; sp = sps * 2 >= n ? ' ' : ''; single = one === n; }
  }
  return '{{' + name + (first ? '|' + first : '') + '\n' + ps.map(function (p) { return '|' + p.k + (single ? ' ' : new Array(Math.max(2, w - p.k.length + 2)).join(' ')) + '=' + (p.v === '' ? esp : sp + p.v); }).join('\n') + '\n}}';
}
/* yorum bölgelerini izleyerek sayfayı bölümlere ayırır */
function parse(text) {
  var pre = [], secs = [], cur = null, l2 = '', inCm = false;
  text.split('\n').forEach(function (l) {
    if (isLang(l) || isCat(l) || /^\s*<!--\s*Lang\s*-->\s*$/i.test(l)) return;
    var h = hd(l);
    if (h) { if (h.lv <= 2) l2 = h.t; cur = { lv: h.lv, t: h.t, l2: h.lv <= 2 ? h.t : l2, body: [], c: inCm }; secs.push(cur); return; }
    var a = l.lastIndexOf('<!--'), b = l.lastIndexOf('-->'); if (a > b) inCm = true; else if (b > a) inCm = false;
    (cur ? cur.body : pre).push(l);
  });
  return { pre: pre, secs: secs };
}
function trimB(lines) { var b = lines.slice(); while (b.length && !b[b.length - 1].trim()) b.pop(); while (b.length && !b[0].trim()) b.shift(); return b; }
function isMark(l) { return /^\s*(<!--|-->)\s*$/.test(l); }
function hasBody(lines) { return lines.some(function (l) { return l.trim() && !isMark(l) && !/^\s*<!--[\s\S]*-->\s*$/.test(l); }); }

/* ---------- sabitler (Sayfa Kılavuzları ve Şablon:Character Infobox) ---------- */
var WEAPON = { Sword: 'Kılıç', Bow: 'Yay', Catalyst: 'Katalizör', Claymore: 'Çift elli', Polearm: 'Mızrak' };
var ELEM = { Anemo: 'Rüzgar', Cryo: 'Buz', Electro: 'Elektrik', Dendro: 'Doğa', Hydro: 'Su', Geo: 'Toprak', Pyro: 'Ateş' };
var CAPS = { 'Card': 'Kart', 'In-Game': 'Oyun içi', 'In Game': 'Oyun içi', 'Full Wish': 'Dilek', 'Wish': 'Dilek', 'Additional Content': 'Ek içerik' };
var NOTE = { 'in lore': 'hikayede', 'in-game': 'oyunda', 'in game': 'oyunda', 'formerly': 'eskiden' };
var CMT = [[/^Playable Character Information$/i, 'Oynanabilir karakter bilgisi'], [/^Character Information$/i, 'Karakter bilgisi'], [/^Titles$/i, 'Başlıklar'],
  [/^Voice Actors\b.*$/i, 'Seslendirme sanatçıları']];
/* yer tutucu yorumlar: kılavuzdaki Türkçe biçimleri */
var PH = { weapon: '<!--Kılıç/Mızrak/Yay/Katalizör/Çift elli kılıç-->', element: '<!--Buz/Su/Doğa/Toprak/Ateş/Rüzgar/Elektrik-->',
  obtain: '<!-- [[Dilek]], Karakter etkinlik dilekleri veya etkinlik listesi -->', type: '<!--Upcoming/Playable-->', quality: '<!--4/5-->' };
var CHEAD = {
  'Official Introduction': 'Resmî tanıtım', 'Gameplay Info': 'Oynanış bilgisi', 'Ascensions and Stats': 'Yükseltmeler ve istatistikler', 'Talents': 'Yetenekler',
  'Talent Upgrade': 'Yetenek geliştirme', 'Talent Demo': 'Yetenek Demosu', 'Constellation': 'Takımyıldızı', 'Constellations': 'Takımyıldızı',
  'Availability': 'Elde edilebilirlik', "Paimon's Bargains": "Paimon'un Dükkanı", 'Character Event Wishes': 'Etkinlik dilekleri', 'Event Wishes': 'Etkinlik dilekleri',
  'Chronicled Wishes': 'Nostaljik dilekler', 'Other Languages': 'Diğer diller', 'Change History': 'Güncelleme geçmişi', 'References': 'Kaynakça', 'Navigation': 'Gezinti',
  'Trivia': 'Eğlenceli bilgiler', 'Notes': 'Notlar', 'Gallery': 'Galeri', 'Mentions': 'Bahsetmeler', 'Quests and Events': 'Görevler ve etkinlikler',
  'Profile': 'Profil', 'Personality': 'Kişilik', 'Appearance': 'Görünüş', 'Etymology': 'Etimoloji', 'Story': 'Hikaye', 'Lore': 'Hikaye'
};
/* TR sayfalarda görülen eski başlıklar → EN anahtar */
var CALIAS = { 'Kaynaklar': 'References', 'Referanslar': 'References', 'Resmi tanıtım': 'Official Introduction', 'Karakter açıklaması': 'Talent Demo', 'Yetenek demosu': 'Talent Demo' };
/* karakter alt sayfa adları */
var SUB = { Profile: 'Profil', Storyline: 'Hikaye', Story: 'Profil', Lore: 'Profil', Gallery: 'Galeri', 'Voice-Overs': 'Replikler', Companion: 'Konaklama', 'Dressing Room': 'Giyinme Odası', Design: 'Tasarım', 'Change History': 'Güncelleme geçmişi' };
/* EN'de birebir aynen değiştirilecek kalıplar (kaynakça ve yer tutucular) */
var FIX = [[/\(Video Description\)/g, '(Video Açıklaması)'], [/''\(To be added\.?\)''/g, "''(Eklenecek.)''"]];
function fix(s) { FIX.forEach(function (f) { s = s.replace(f[0], f[1]); }); return s; }

/* ---------- ana akış ---------- */
async function main() {
  var text = getText(), ORIG = text;
  V = await dataVer(false);
  log('<span style="color:#777">Oyun verisi: ' + (V ? esc(V.ver) + ' · ' + esc(V.date) : 'sürüm sorulamadı') + '</span>');
  var R = { unresolved: {}, engSec: [], done: [], moved: [], flags: [], conflict: [], game: 0 };

  /* EN sayfa */
  var enTitle = ((text.match(/\|\s*engname\s*=\s*([^\n|]+)/) || [])[1] || (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
  if (!enTitle) { var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE }); var lp = ll.query && ll.query.pages && ll.query.pages[0]; enTitle = lp && lp.langlinks ? lp.langlinks[0].title : PAGE; }
  var er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı:</b> ' + esc(enTitle) + '. Sayfaya <code>[[en:…]]</code> ekleyip yeniden çalıştır.'); return; }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content;
  var IB_EN = findTpl(enText, 'Character Infobox'), IB_TR = findTpl(text, 'Character Infobox');
  var PE = IB_EN ? params(IB_EN.t) : [], PT = IB_TR ? params(IB_TR.t) : [];
  var etype = ((pget(PE, 'type') || '').replace(/<!--[\s\S]*?-->/g, '').trim());
  log('EN sayfa: <i>' + esc(enTitle) + '</i> · tür: <b>karakter</b> (' + esc(etype || '?') + ')');
  if (!IB_EN || !/^(Playable|Upcoming)$/i.test(etype)) { log('<b style="color:#a60">Bu modül yalnız oynanabilir ve gelecek karakterlerin ana sayfalarını kurar</b> (EN type = Playable/Upcoming). NPC sayfaları için kullanma.'); return; }
  var UPC = /^Upcoming$/i.test(etype) || /\{\{\s*Upcoming\s*\}\}/.test(enText);

  var M = await en2trMap(false), GL = await glossary();
  if (!GL) log('<span style="color:#a60">Sözlük sayfası (' + esc(SOZLUK) + ') bulunamadı; TR sayfalar ve TextMap kullanılıyor.</span>');

  /* oyun metni dizini: kısa metinler (adlar, unvanlar, demo metinleri) → TR */
  var s0 = log('Oyun metni dizini kuruluyor…');
  var EN = await tm('EN'), TRM = await tm('TR'), IDX = new Map();
  for (var h in EN) { var v0 = EN[h]; if (!v0 || v0.length > 1500) continue; var k0 = norm(v0); if (!k0) continue; var a0 = IDX.get(k0); if (a0) a0.push(h); else IDX.set(k0, [h]); }
  s0.innerHTML += ' tamam.';
  function tmx(s, raw) {
    var hs = IDX.get(norm(String(s).replace(/'''?/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1'))); if (!hs) return null;
    var c = {}; hs.forEach(function (x) { var t = TRM[x]; if (t && (raw ? !/\{(?!NICKNAME|SPRITE)[A-Z]/.test(t) : !/^#|\{(?!NICKNAME)[A-Z]/.test(t))) c[t] = (c[t] || 0) + 1; });
    var b = Object.keys(c).sort(function (a, b2) { return c[b2] - c[a]; })[0];
    if (!b) return null; if (raw) return b;
    return b.replace(/\\n/g, ' ').replace(/<color=[^>]*>|<\/color>/gi, '').replace(/\s+/g, ' ').trim();
  }
  function gl(s) { return GL && s ? GL[String(s).toLowerCase()] : null; }
  /* EN bağlantı hedeflerinin yönlendirmeleri */
  var canon = {}, allT = new Set();
  (enText.match(/\[\[:?([^\]|#]+)/g) || []).forEach(function (x) { var t = x.replace(/^\[\[:?/, '').trim(); if (!/^(File|Category|Image|imdb|[a-z-]{2,5}):/i.test(t)) allT.add(ucf(t)); });
  var arr = Array.from(allT);
  for (var i = 0; i < arr.length; i += 50) {
    var rr = await api(ENB, { action: 'query', titles: arr.slice(i, i + 50).join('|'), redirects: '1' });
    var nm = {}; ((rr.query && rr.query.normalized) || []).forEach(function (x) { nm[x.to] = x.from; });
    ((rr.query && rr.query.redirects) || []).forEach(function (x) { canon[nm[x.from] || x.from] = x.to; });
  }
  /* ad karşılığı: TR sayfa > Sözlük > TextMap (Sözlük ile TextMap ayrışırsa Sözlük kazanır, fark raporlanır) */
  function target(t) {
    t = ucf(String(t).replace(/_/g, ' ').trim()); if (!t) return null;
    var c = canon[t] ? canon[t].split('#')[0] : t;
    var g = gl(t) || gl(c), x = tmx(t);
    if (g && x && g !== x && R.conflict.indexOf(t) < 0) { R.conflict.push(t); R.flags.push('Sözlük/TextMap farkı: ' + t + ' → Sözlük "' + g + '", oyun "' + x + '" (Sözlük kullanıldı)'); }
    var r = M[t] || M[c] || g || x || (c !== t ? tmx(c) : null);
    if (r) return r;
    var q = c.match(/^(.+?)\s*\([^)]*\)$/);
    if (q) { r = M[q[1]] || gl(q[1]) || tmx(q[1]); if (r) return r; }
    var k = c.indexOf('/');
    if (k > 0) { var root = target(c.slice(0, k)); if (root) return root + '/' + c.slice(k + 1).split('/').map(function (p) { return SUB[p] || p; }).join('/'); }
    return null;
  }
  /* [[EN hedef|görünen]] → [[TR hedef|…]]; görünen metin İngilizceyse atılır */
  function linkTr(v, field) {
    return v.replace(/\[\[(:?)([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, function (x, col, t, hh, d) {
      if (/^(File|Dosya|Category|Kategori|Image|imdb|w|[a-z-]{2,5}):/i.test(t)) return x;
      var tg = target(t); if (!tg) { R.unresolved[t.trim() + (field ? ' (' + field + ')' : '')] = 1; return x; }
      var keep = d != null && d !== t && !isEngish(d);
      return '[[' + col + tg + (hh || '') + (keep && d !== tg ? '|' + d : '') + ']]';
    });
  }
  var TRNAME = PAGE;
  var gameName = tmx(pget(PE, 'name') || enTitle);
  if (gameName && gameName !== PAGE) R.flags.push('Oyundaki ad "' + gameName + '", sayfa adı "' + PAGE + '". Sayfa taşınmalı mı?');

  /* ---------- bilgi kutusu ---------- */
  function cmtTr(s) {
    return s.replace(/<!--([^>]*?)-->/g, function (x, c) { var t = c.trim(); for (var i2 = 0; i2 < CMT.length; i2++) if (CMT[i2][0].test(t)) return '<!--' + CMT[i2][1] + '-->'; return x; });
  }
  /* değer ile ardındaki yorum satırlarını ayır */
  function split(v) {
    var ls = v.split('\n'), j = ls.length;
    while (j > 1 && (!ls[j - 1].trim() || /^\s*<!--[\s\S]*-->\s*$/.test(ls[j - 1]))) j--;
    return { core: ls.slice(0, j).join('\n'), tail: ls.length > j ? '\n' + ls.slice(j).join('\n') : '' };
  }
  function onlyCmt(s) { return !s.replace(/<!--[\s\S]*?-->/g, '').trim(); }
  function nameVal(k, v, tv, field) {
    var core = v.trim(), tc = tv != null ? split(tv).core.trim() : '';
    if (/\[\[/.test(core)) { var lt = linkTr(core, field); return /\[\[[^\]]*\]\]/.test(lt) && lt !== core ? lt : (tc && tc !== core ? tc : lt); }
    var t = target(core);
    if (t) { if (tc && tc !== core && tc !== t && !isEngish(tc)) R.flags.push(k + ': TR "' + tc + '", bulunan karşılık "' + t + '" (bulunan kullanıldı)'); return t; }
    if (tc && tc !== core) return tc; /* elle girilmiş TR değeri */
    R.unresolved[core + ' (' + field + ')'] = 1; return core;
  }
  function infobox() {
    var out = [];
    PE.forEach(function (p) {
      var k = p.k, sp = split(p.v), v = sp.core, tail = cmtTr(sp.tail), tv = pget(PT, k), tc = tv != null ? split(tv).core : null;
      var tOk = tc != null && tc.trim() && !onlyCmt(tc);
      if (k === 'engname') return;
      var empty = !v.trim() || onlyCmt(v);
      if (empty) {
        /* EN boş ya da yer tutucu: TR'de değer varsa korunur; yoksa yer tutucu Türkçeleştirilir */
        if (tOk) v = tc; else if (PH[k] && onlyCmt(v) && v.trim()) v = PH[k];
        out.push({ k: k, v: v + tail }); return;
      }
      if (k === 'image') {
        var tcap = {}; (tc || '').split('\n').forEach(function (l) { var i2 = l.indexOf('|'); if (i2 > 0) tcap[l.slice(0, i2).trim()] = l.slice(i2 + 1).trim(); });
        v = v.split('\n').map(function (l) { var i2 = l.indexOf('|'); if (i2 < 0 || /gallery/i.test(l)) return l; var f = l.slice(0, i2).trim(), c = l.slice(i2 + 1).trim();
          if (tcap[f] && !isEngish(tcap[f]) && !CAPS[tcap[f]]) return f + '|' + tcap[f]; if (CAPS[c]) return f + '|' + CAPS[c]; if (tcap[f]) return f + '|' + tcap[f]; R.unresolved[c + ' (görsel altyazısı)'] = 1; return l; }).join('\n');
      }
      else if (k === 'weapon') v = WEAPON[v.trim()] || (tOk ? tc : v);
      else if (/^element\d?$/.test(k)) v = ELEM[v.trim()] || (tOk ? tc : v);
      else if (/^(regionNote|elementNote|affiliationNote|locationNote)\d*$/.test(k)) { var nt = NOTE[v.trim().toLowerCase()]; if (nt) v = nt; else if (tOk && !isEngish(tc)) v = tc; else R.unresolved[v.trim() + ' (' + k + ')'] = 1; }
      else if (k === 'name') v = TRNAME;
      else if (/^(constellation|dish|namecard|event_name|region\d*|location\d*|affiliation\d*|arkhe)$/.test(k)) v = nameVal(k, v, tc, k.replace(/\d+$/, ''));
      else if (/^title\d*$/.test(k)) {
        var tt = tmx(v) || gl(v);
        if (tt) { v = tt; R.game++; } else if (tOk && tc.trim() !== v.trim()) v = tc; else R.unresolved[v.trim() + ' (unvan)'] = 1;
      }
      else if (k === 'obtain') {
        var o = linkTr(v.replace(/\|\s*Event Wish\s*(&mdash;|—)\s*([^\]]+)\]\]/g, function (x, d, n) { var t = target(n.trim()) || n.trim(); return '|Etkinlik dileği &mdash; ' + t + ']]'; }), 'obtain');
        v = tOk && isEng(o) && !isEng(tc) ? tc : o;
      }
      else if (/^voice[A-Z]{2}\d?$/.test(k)) v = fix(v);
      else if (/^(biological|adoptive|creator|derivedFrom|creation|relatedCreation|ancestry\d*)$/.test(k)) { if (tOk) v = tc; }
      else if (/^(type|quality|releaseDate|obtainType|teamBonus|realname|birthday|pronunciation|deceased)$/.test(k)) { /* EN değeri */ }
      else if (tOk && isEngish(v) && !isEngish(tc)) v = tc;
      out.push({ k: k, v: v + tail });
    });
    /* TR'ye özgü alanlar: quote elementin (varsa teamBonus'un) ardına, diğerleri sona */
    PT.forEach(function (p) {
      if (phas(out, p.k)) return;
      if (p.k === 'quote') { var ks = out.map(function (x) { return x.k; }), at = ks.indexOf('teamBonus') >= 0 ? ks.indexOf('teamBonus') : ks.indexOf('element'); out.splice(at + 1, 0, p); }
      else { var ti = PT.indexOf(p), at3 = -1; for (var q3 = ti - 1; q3 >= 0 && at3 < 0; q3--) { var ix = out.map(function (x) { return x.k; }).indexOf(PT[q3].k); if (ix >= 0) at3 = ix; } if (at3 >= 0) out.splice(at3 + 1, 0, p); else out.push(p); if (p.v.trim()) R.done.push('TR bilgi kutusundaki ek alan korundu: ' + p.k); }
    });
    if (!phas(out, 'quote') || !split(pget(out, 'quote') || '').core.trim()) {
      if (!phas(out, 'quote')) { var ks2 = out.map(function (x) { return x.k; }), at2 = ks2.indexOf('teamBonus') >= 0 ? ks2.indexOf('teamBonus') : ks2.indexOf('element'); out.splice(at2 + 1, 0, { k: 'quote', v: '' }); }
      R.flags.push('quote boş: resmî sitedeki alıntı henüz girilmemiş (resmî site eklentisiyle doldurulabilir).');
    }
    /* quote değerinin ardına yorum düşmüşse (EN'deki element yorumu) yeri doğru kalsın */
    out.forEach(function (x, idx) { if (x.k === 'quote' && idx > 0) { var pv = split(out[idx - 1].v); if (pv.tail && !split(x.v).tail) { out[idx - 1].v = pv.core; x.v = split(x.v).core + pv.tail; } } });
    return cmtTr(tplOut('Character Infobox', out, IB_TR ? IB_TR.t : null));
  }

  /* ---------- ön kısım ve giriş ---------- */
  var ENP = parse(enText), TRP = parse(text);
  var enPre = ENP.pre.join('\n'), trPre = TRP.pre.join('\n');
  var out = [];
  TRP.pre.forEach(function (l) { if (/\{\{\s*[Gg]eridön/.test(l)) out.push(l); });
  var ibS = IB_EN ? enPre.indexOf(IB_EN.t) : -1;
  /* ön kısım şablonları: TR'de aynı şablon Türkçe yazılmışsa (ör. {{About|…}}) TR'deki korunur */
  var trPreT = TRP.pre.filter(function (l) { return /^\{\{/.test(l.trim()); });
  (ibS >= 0 ? enPre.slice(0, ibS) : '').split('\n').forEach(function (l) { var t = l.trim(); if (!t) return; if (/^\{\{\s*Character Tabs\s*\}\}$/.test(t)) { out.push('{{KarakterBaşlığı}}'); return; }
    var tn = (t.match(/^\{\{\s*([^|}]+)/) || [])[1], tt0 = tn && trPreT.filter(function (x) { return (x.trim().match(/^\{\{\s*([^|}]+)/) || [])[1] === tn; })[0];
    if (tt0 && tt0.trim() !== t && !isEng(tt0)) { out.push(tt0); return; }
    out.push(l); if (/^\{\{\s*About\|/.test(t) && isEng(t)) R.engSec.push('About şablonu'); });
  out.push(infobox());
  var enIntro = ibS >= 0 ? enPre.slice(ibS + IB_EN.t.length) : enPre;
  var tIbS = IB_TR ? trPre.indexOf(IB_TR.t) : -1;
  var trIntro = tIbS >= 0 ? trPre.slice(tIbS + IB_TR.t.length) : '';
  /* TR giriş paragrafları (yorum dışındakiler; yorum içindeki eski şablon kalıntıları atılır) */
  function paras(s) { var o = [], cur = []; s.replace(/<!--[\s\S]*?(-->|$)/g, '').split('\n').forEach(function (l) { if (!l.trim()) { if (cur.length) o.push(cur.join('\n')); cur = []; } else cur.push(l); }); if (cur.length) o.push(cur.join('\n')); return o; }
  var tParas = paras(trIntro), used = {};
  function sig(p) { var o = []; (p.match(/\[\[:?([^\]|#]+)/g) || []).forEach(function (x) { var t = x.replace(/^\[\[:?/, '').trim(); if (!/^(File|Dosya|Category|Kategori|[a-z-]{2,5}):/i.test(t)) o.push(lowTR(t)); }); (p.match(/https?:\/\/[^\s\]|<]+/g) || []).forEach(function (u) { o.push(u.replace(/[?#].*$/, '')); }); return o; }
  function trSig(p) { return sig(p).map(function (x) { return x; }); }
  function enSigTr(p) { return sig(p).map(function (x) { if (/^https?:/.test(x)) return x; var t = target(x); return t ? lowTR(t) : x; }); }
  function matchTr(enP) {
    var es = enSigTr(enP); if (!es.length) return null;
    var best = null, bs = 0;
    tParas.forEach(function (tp, i2) { if (used[i2] || /^'''|^\{\{Lang\|/.test(tp.trim()) || isEng(tp)) return; var ts = trSig(tp), n = es.filter(function (x) { return ts.indexOf(x) >= 0; }).length; var sc = n / es.length; if (n && sc > bs) { bs = sc; best = i2; } });
    return bs >= 0.5 ? best : null;
  }
  var LEAD = /^(\{\{Lang\|'''[^']+'''(?:\|[^}]*)?\}\}|'''[^']+'''),? is an? (upcoming )?(playable )?(?:\[\[[^\]]*\]\] )?\{\{(Anemo|Cryo|Electro|Dendro|Hydro|Geo|Pyro)\}\} (?:\[\[)?characters?(?:\]\])? in ''\[\[Genshin Impact\]\]''\.\s*(.*)$/;
  var outIntro = [];
  var eParas = paras(enIntro);
  eParas.forEach(function (ep0, pi) {
    var first = ep0.split('\n')[0];
    if (/^'''|^\{\{Lang\|'''/.test(first.trim())) {
      var tl = tParas.map(function (x, i2) { return [x, i2]; }).filter(function (x) { return /^'''|^\{\{Lang\|'''/.test(x[0].trim()); })[0];
      var m = first.match(LEAD);
      var tlOk = tl && !isEng(tl[0]) && !(UPC !== /gelecek olan/.test(tl[0]));
      if (tl) used[tl[1]] = 1;
      if (tlOk && !(m && m[5])) { outIntro.push(tl[0]); return; }
      if (!m) { if (tl && !isEng(tl[0])) { outIntro.push(tl[0]); R.flags.push('EN giriş cümlesi kalıba uymadı; TR\'deki giriş korundu, denetle.'); } else { outIntro.push(fix(ep0)); R.engSec.push('Giriş cümlesi'); } return; }
      var nameP = m[1].replace(/'''[^']+'''/, function (x) { return /^\{\{Lang/.test(m[1]) ? x : "'''" + TRNAME.replace(/'/g, "{{'}}") + "'''"; });
      var s1 = nameP + " ''[[Genshin Impact]]''{{'}}te " + (m[2] ? 'gelecek olan ' : '') + 'oynanabilir {{' + ELEM[m[4]] + '}} [[karakter|karakteridir]].';
      if (tlOk) { var rest = tl[0].replace(/^[^\n]*?karakter(?:i|)dir\]?\]?\.?\]?\]?\s*/, ''); s1 = rest && rest !== tl[0] && !isEng(rest) ? s1 + ' ' + rest : s1; }
      else if (m[5]) { s1 += ' ' + fix(m[5]); R.engSec.push('Giriş cümlesinin devamı'); }
      var more = ep0.split('\n').slice(1).join('\n'); if (more) { s1 += '\n' + fix(more); if (isEng(more)) R.engSec.push('Giriş'); }
      outIntro.push(s1); R.done.push('Giriş cümlesi kalıpla kuruldu'); return;
    }
    var hit = matchTr(ep0);
    if (hit != null) { used[hit] = 1; outIntro.push(tParas[hit]); return; }
    outIntro.push(fix(ep0)); if (isEng(ep0)) R.engSec.push('Giriş paragrafı ' + (pi + 1));
  });
  tParas.forEach(function (tp, i2) { if (!used[i2] && !isEng(tp) && tp.trim()) { outIntro.push(tp); R.moved.push('Giriş paragrafı: ' + plain(tp).trim().slice(0, 50) + '…'); } });
  /* EN girişin sonundaki açık yorum işareti (bölümleri yoruma alan) korunur */
  var enIntroTail = (enIntro.match(/<!--(?![\s\S]*-->)[\s\S]*$/) || [''])[0];
  out.push(outIntro.join('\n\n') + (enIntroTail ? enIntroTail.replace(/\s+$/, '') : ''));
  out.push('');

  /* ---------- bölümler ---------- */
  function trHeadKey(t) { if (CALIAS[t]) return CALIAS[t]; for (var k in CHEAD) if (CHEAD[k] === t) return k; return t; }
  var TRSEC = {}, l2k = '';
  TRP.secs.forEach(function (s) { var k = trHeadKey(s.t); if (s.lv <= 2) l2k = k; var key = s.lv <= 2 ? k : l2k + '>' + k; if (!TRSEC[key]) TRSEC[key] = s; else if (!TRSEC[k]) TRSEC[k] = s; });
  var USED = new Set();
  function headTr(t) { var x = CHEAD[t] || gl(t) || tmx(t); if (x) return x; R.unresolved[t + ' (başlık)'] = 1; return t; }
  function tplFix(l) {
    return l.replace(/\{\{\s*Transclude\s*\|([^|}]+)\|([^|}]+)\}\}/g, function (x, pg, sec) { var tp = target(pg.trim()) || pg.trim(); var ts = CHEAD[sec.trim()] || sec.trim(); if (tp === pg.trim() && /\//.test(pg)) { var b = pg.split('/'); tp = (target(b[0]) || TRNAME) + '/' + (SUB[b[1]] || b[1]); } return '{{Transclude|' + tp + '|' + ts + '}}'; })
      .replace(/\{\{\s*Constellation Table\s*\}\}/g, '{{Constellations Table}}');
  }
  /* Talent Demo: başlık ve metinler oyundaki Türkçe metinle */
  function demo(lines) {
    var all = lines.join('\n'), td = findTpl(all, 'Talent Demo'); if (!td) return lines;
    var ps = params(td.t), chg = false;
    /* EN'deki {{Talent|…}} çağrıları oyun metnindeki {SPRITE#…} simgelerinin yerinde durur: eşleşmede atılır, TR metne aynı sırayla geri konur */
    ps.forEach(function (p) {
      if (!/^(title|text)\d+$/.test(p.k) || !p.v.trim() || onlyCmt(p.v)) return;
      var tal = p.v.match(/\{\{\s*Talent\s*\|[^{}]*\}\}/g) || [], brs = /<br\s*\/?><!--\s*\n\s*-->/.test(p.v) ? '<br><!--\n-->' : '<br>';
      var q = p.v.replace(/<!--[\s\S]*?-->/g, '').replace(/\{\{\s*Talent\s*\|[^{}]*\}\}/g, '').replace(/\{\{\s*(?:Color|w)\s*\|(?:[^|{}]*\|)?([^|{}]*)\}\}/gi, '$1')
        .replace(/\{\{(Anemo|Cryo|Electro|Dendro|Hydro|Geo|Pyro)\}\}/g, '$1').replace(/<br\s*\/?>/gi, ' ');
      var x = tmx(q, true);
      if (x) { var n = 0; p.v = x.replace(/^#/, '').replace(/<color=[^>]*>|<\/color>/gi, '').replace(/\{SPRITE#[^}]*\}/g, function () { return tal[n++] || ''; }).replace(/\\n/g, brs).replace(/ {2,}/g, ' ').trim(); R.game++; chg = true; }
      else if (isEng(p.v) || /^[A-Z][a-z ]+$/.test(p.v.trim())) R.unresolved[p.k + ': ' + plain(p.v).trim().slice(0, 40) + ' (Talent Demo)'] = 1;
    });
    if (!chg) return lines; /* değişmediyse şablonun biçimi korunur */
    var nt = tplOut('Talent Demo', ps, td.t); if (/\n\s*\n\|\s*title2/.test(td.t)) nt = nt.replace(/\n\|title([2-9]|\d\d)\b/g, '\n\n|title$1'); /* başlık grupları arasındaki boş satırlar */
    return (all.slice(0, td.s) + nt + all.slice(td.e)).split('\n');
  }
  function otherLang(enBody, trBody) {
    var ej = enBody.join('\n'), et = findTpl(ej, 'Other Languages'); if (!et) return trBody.length ? trBody : enBody;
    var tt = findTpl(trBody.join('\n'), 'Other Languages'), pe = params(et.t), pt = tt ? params(tt.t) : [];
    var first = (et.t.match(/^\{\{\s*Other Languages\s*\|([^\n|]*=[^\n|]*)\n/) || [])[1];
    if (first) { var fm = first.match(/^\s*([\w-]+)\s*=\s*(.*)$/); if (fm && !phas(pe, fm[1])) pe.unshift({ k: fm[1], v: fm[2] }); }
    var nEng = 0;
    var o = pe.map(function (p) {
      var v = p.v, tv = pget(pt, p.k);
      if (/^(\d+_)?tr_tl$/.test(p.k)) v = '';
      else if (tv != null && tv.trim() && tv.trim() !== p.v.trim() && (/_(tl|note)$/.test(p.k) || !p.v.trim() || (isEngish(p.v) && !isEngish(tv)))) v = tv;
      else if (/_(tl|note)$/.test(p.k) && v.trim() && isEngish(v)) nEng++;
      if (/^(\d+_)?tr$/.test(p.k) && v.trim() && v.trim() !== TRNAME && p.k === 'tr') R.flags.push('Diğer diller: tr "' + v.trim() + '", sayfa adı "' + TRNAME + '".');
      return { k: p.k, v: v };
    });
    pt.forEach(function (p, ti) { if (phas(o, p.k)) return; var at3 = -1; for (var q3 = ti - 1; q3 >= 0 && at3 < 0; q3--) { var ix = o.map(function (x) { return x.k; }).indexOf(pt[q3].k); if (ix >= 0) at3 = ix; } if (at3 >= 0) o.splice(at3 + 1, 0, p); else o.push(p); });
    if (nEng) R.engSec.push('Diğer diller (' + nEng + ' _tl/_note alanı)');
    return (ej.slice(0, et.s) + tplOut('Other Languages', o, tt ? tt.t : null) + ej.slice(et.e)).split('\n');
  }
  var inC = false;
  function cState(lines) { lines.forEach(function (l) { var a = l.lastIndexOf('<!--'), b = l.lastIndexOf('-->'); if (a > b) inC = true; else if (b > a) inC = false; }); }
  cState(enIntro.split('\n'));
  var l2th = '', blocks = [];
  ENP.secs.forEach(function (s) {
    var key = s.lv <= 2 ? s.t : s.l2 + '>' + s.t;
    var th = headTr(s.t); if (s.lv <= 2) l2th = th;
    var eq = new Array(s.lv + 1).join('=');
    var trS = TRSEC[key] || TRSEC[s.t] || null; if (trS && USED.has(trS)) trS = null; if (trS) USED.add(trS);
    var commented = inC;
    var eb = s.body.slice(), tb = trS ? trS.body : [];
    /* sondaki yorum işaretleri ve boşluklar yerinde kalsın */
    var tail = []; while (eb.length && (isMark(eb[eb.length - 1]) || !eb[eb.length - 1].trim())) tail.unshift(eb.pop());
    var res;
    if (s.t === 'Other Languages') res = otherLang(trimB(eb), trimB(tb));
    else {
      var enB = trimB(eb).map(function (l) { return fix(tplFix(l)); });
      var tj = trimB(tb).join('\n');
      /* TR'de Türkçe düzyazı varsa (şablon dışı) TR bölümü korunur */
      var trProse = hasBody(tb) && plain(tj).replace(/\s+/g, ' ').trim().length > 15 && !isEng(tj);
      if (trProse) res = trimB(tb).map(tplFix);
      else { if (/Talent Demo/.test(s.t) || enB.some(function (l) { return /\{\{\s*Talent Demo/.test(l); })) enB = demo(enB); res = enB; if (!commented && hasBody(res) && isEng(res.join('\n'))) R.engSec.push(th); }
    }
    var bl = [eq + th + eq].concat(res);
    cState(s.body);
    var tl0 = tail.filter(function (l) { return l.trim(); }); if (tl0.length) bl = bl.concat(tl0);
    if (res.length || tl0.length) bl.push('');
    blocks.push({ tr: trS, lines: bl, cEnd: inC, cStart: commented, ref: /^(References|Navigation)$/.test(s.t) });
  });
  /* TR'de olup EN'de olmayan bölümler silinmez: TR'deki yerine (önceki ya da sonraki ortak bölümün yanına, yorum dışında) konur */
  TRP.secs.forEach(function (s, si) {
    if (USED.has(s) || !hasBody(s.body) || (s.c && isEng(s.body.join('\n')))) return; /* yorum içindeki İngilizce yer tutucular taşınmaz */
    var b = trimB(s.body.filter(function (l) { return !isMark(l); })); if (!b.length) return;
    var nb = { tr: s, lines: [new Array(s.lv + 1).join('=') + s.t + new Array(s.lv + 1).join('=')].concat(b, ['']), orphan: 1 }, at = -1, j;
    for (j = si - 1; j >= 0 && at < 0; j--) { var bi = blocks.findIndex(function (x) { return x.tr === TRP.secs[j]; }); if (bi >= 0 && !blocks[bi].cEnd) { at = bi + 1; while (blocks[at] && blocks[at].orphan) at++; } }
    for (j = si + 1; j < TRP.secs.length && at < 0; j++) { var bj = blocks.findIndex(function (x) { return x.tr === TRP.secs[j]; }); if (bj >= 0 && !blocks[bj].cStart) at = bj; }
    if (at < 0) { at = blocks.findIndex(function (x) { return x.ref; }); if (at < 0) at = blocks.length; }
    blocks.splice(at, 0, nb);
    R.moved.push(s.t + ' (bölüm)');
  });
  blocks.forEach(function (x) { out.push.apply(out, x.lines); });
  /* kategoriler ve dil bağlantıları */
  while (out.length && !out[out.length - 1].trim()) out.pop();
  var cats = text.split('\n').filter(isCat); if (cats.length) { out.push(''); out.push.apply(out, cats); }
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  text.split('\n').concat(enText.split('\n')).filter(isLang).forEach(function (l) { var m = l.match(/^\[\[([a-z-]+):/); if (m && m[1] !== 'tr' && !langs.some(function (x) { return x.indexOf('[[' + m[1] + ':') === 0; })) langs.push(l.trim()); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  var res0 = out.join('\n').replace(/\n{3,}/g, '\n\n');

  /* ---------- {{Geridön}}: bulunamayan terimler ve İngilizce bölümler ---------- */
  function uniq(a) { return a.filter(function (x, i2) { return a.indexOf(x) === i2; }); }
  R.engSec = uniq(R.engSec); R.done = uniq(R.done); R.flags = uniq(R.flags);
  var un = Object.keys(R.unresolved);
  function clean(s) { return String(s).replace(/<[^>]*>/g, ' ').replace(/[|={}\[\];]/g, '').replace(/,/g, ' ').replace(/\s+/g, ' ').trim(); }
  var lists = { 'Eklenecekler': un.map(clean).filter(Boolean), 'İngilizce bölümler': R.engSec.map(clean).filter(Boolean) };
  function merge(note) {
    note = (note || '').trim();
    Object.keys(lists).forEach(function (lab) {
      var add = lists[lab]; if (!add.length) return;
      var re = new RegExp(lab + ':\\s*([^;' + (lab === 'Eklenecekler' ? '.' : '') + ']*)'), em = note.match(re);
      var have = em ? em[1].split(/\s*,\s*/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
      add.forEach(function (t) { if (have.indexOf(t) < 0) have.push(t); });
      var part = lab + ': ' + have.join(', ');
      if (em) note = note.replace(re, part); else note = note ? note.replace(/[.;]?\s*$/, '; ') + part : part;
    });
    return note;
  }
  var GD = /\{\{\s*[Gg]eridön\s*(?:\|([^{}]*))?\}\}/, gm = res0.match(GD), gdNote = '';
  if (lists['Eklenecekler'].length || lists['İngilizce bölümler'].length) {
    if (gm) res0 = res0.replace(GD, function () { return '{{Geridön|' + (gdNote = merge(gm[1])) + '}}'; });
    else if (/\{\{\s*[Gg]eridön/.test(res0)) R.flags.push('{{Geridön}} etiketinin içinde şablon var; listeyi elle ekle.');
    else res0 = '{{Geridön|' + (gdNote = merge('')) + '}}\n' + res0;
  }

  setText(res0);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Karakter onarıcı: EN sayfayla eşitleme, oyun içi adlar'; }

  /* ---------- rapor ---------- */
  log('<hr><b>Oyundaki Türkçe metinle doldurulan alan:</b> ' + R.game);
  if (R.done.length) log('<b>Yapılanlar</b><br>' + R.done.map(esc).join('<br>'));
  if (un.length) log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — İngilizce bırakıldı, Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>'));
  if (R.engSec.length) log('<b>İngilizce kalan bölümler (' + R.engSec.length + ')</b>: ' + R.engSec.map(esc).join(', '));
  if (gdNote) log('<b>{{Geridön}}</b> notu güncellendi: <i>' + esc(gdNote) + '</i>');
  if (R.moved.length) log('<b>TR\'de olup EN\'de olmayanlar</b> — silinmedi: ' + R.moved.map(esc).join(', '));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!un.length && !R.engSec.length) log('<b style="color:#2f8f6f">Sayfada İngilizce kalan bölüm ya da eksik terim yok.</b> Farkı denetledikten sonra {{Geridön}}\'ü kaldırabilirsin.');
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button> <button id="so-ref">Veriyi yenile</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
    P.querySelector('#so-ref').onclick = async function () { V = await dataVer(true); await idel('tmEN'); await idel('tmTR'); TMC = {}; await en2trMap(true); log('Veri yenilendi; aracı yeniden çalıştır.'); };
  }
  window.karakterOnariciRapor = R;
  if (TEST) TEST.R = R;
}
try { await main(); } catch (err) { log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err)); if (TEST) TEST.err = String(err && err.stack || err); }
})();
