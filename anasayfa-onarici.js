/* GITR Onarıcı — Ana sayfa modülü (anasayfa-onarici.js, sürüm 1.0, 2026-12-10)
 *  Şablon:Hoş geldin, Şablon:Etkinlikler ve Şablon:CurrentVersion'u EN vikideki karşılıklarına (Template:Welcome,
 *  Template:CurrentVersion) göre günceller. Sayfa onarıcı bu üç sayfada modülü vikiden yükler
 *  (Kullanıcı:Khamidova/anasayfa-onarici.js); ayrı yer imi gerekmez.
 *
 * NE DEĞİŞİR, NE DEĞİŞMEZ
 *  - Yalnız şu bloklar yeniden kurulur: Öne Çıkan İçerikler galerisi ve Mevcut Dilekler (Hoş geldin); oyun içi,
 *    Bin Yıldız Diyarı ve İnternet etkinlikleri ile Süresiz etkinlikler (Etkinlikler); sürüm numarası (CurrentVersion).
 *    Başlıklar, açıklama satırları, noresult metinleri ve Oyun Sonu İçeriği (DPL ile kendiliğinden doluyor) korunur.
 *  - Tarihler TR'deki Modül:Gallery Displayer'ın tanıdığı biçimde yazılır: "başlangıç - bitiş". EN'nin
 *    time_start=…|time_end=… biçimi TR modülünde hata verir (10 Ara 2026'da denendi).
 *  - Süresiz satırlar: "4 Aralık 2026'dan beri<br />&nbsp;" (dileklerde "… itibaren<br />süresiz"). TR'de aynı görselle
 *    duran satır varsa olduğu gibi korunur.
 *  - Bağlantılar: TR sayfası (dil bağlantısıyla) > Sözlük > EN sayfanın Other Languages bölümündeki tr > TextMap.
 *    Alt sayfalarda kök çevrilir (Stygian Onslaught/2026-11-11 → Kasvetli Taarruz/2026-11-11); (Event) → (etkinlik),
 *    (Character Card) → (karakter kartı). Türkçesi bulunamayan bağlantı İngilizce kalır ve raporlanır.
 *  - TR'de aynı görsel ve aynı başlangıç tarihiyle duran satırın bağlantısı (elle Türkçeleştirilmişse) korunur.
 *  - Düzenleme kutusuna yazar, kaydetmez. "Önizlemeyi göster" ile denetle, sonra kendin kaydet.
 */
(async function () {
'use strict';
var TEST = window.ANASAYFA_TEST || null;
var USER = mw.config.get('wgUserName') || 'Khamidova';
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var TA = TEST ? null : document.getElementById('wpTextbox1');
var PAGE = TEST ? TEST.title : (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TEST && !TA) { alert('Ana sayfa onarıcı: şablonun düzenleme ekranında çalıştır.'); return; }
var KIND = PAGE.replace(/^Şablon:/, '');
if (['Hoş geldin', 'Etkinlikler', 'CurrentVersion'].indexOf(KIND) < 0) { alert('Ana sayfa onarıcı yalnız Şablon:Hoş geldin, Şablon:Etkinlikler ve Şablon:CurrentVersion sayfalarında çalışır.'); return; }

/* ---------- panel ---------- */
var old = document.getElementById('so-panel'); if (old) old.remove();
var P = document.createElement('div'); P.id = 'so-panel';
P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:460px;max-height:72vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #6b4fd8;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
P.innerHTML = '<b>Sayfa onarıcı · ana sayfa</b> <a href="#" id="so-x" style="float:right">kapat</a><div id="so-log"></div>';
if (!TEST) document.body.appendChild(P);
P.querySelector('#so-x').onclick = function (e) { e.preventDefault(); P.remove(); };
var LOG = P.querySelector('#so-log');
try { await mw.loader.using(['jquery.textSelection', 'mediawiki.util']); } catch (e) {}
function getText() { if (TEST) return TEST.text; try { return $(TA).textSelection('getContents'); } catch (e) { return TA.value; } }
function setText(t) { if (TEST) { TEST.out = t; return; } try { $(TA).textSelection('setContents', t); } catch (e) { TA.value = t; } }
function log(h) { var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); return d; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- ortak önbellek ve viki yardımcıları (sayfa onarıcı ile aynı) ---------- */
function db() { return new Promise(function (ok, no) { var r = indexedDB.open('replikOnarici', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
async function iget(k) { var d = await db(); return new Promise(function (ok) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }
async function iset(k, v) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
async function api(base, p) { var b = new URLSearchParams(Object.assign({ format: 'json', formatversion: '2' }, p)); var r = await fetch(base + '/api.php', { method: 'POST', body: b }); return r.json(); }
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
  try {
    var r = await fetch(mw.util.getUrl(SOZLUK, { action: 'raw' })); if (!r.ok) return null;
    var g = {}; (await r.text()).split('\n').forEach(function (l) { if (/^\s*#/.test(l)) return; var m = l.match(/^(.+?) = (.+)$/); if (m) g[m[1].trim().toLowerCase()] = m[2].trim(); });
    return g;
  } catch (e) { return null; }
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
  /* tr; silah sayfalarında 1_tr (ad) ve 2_tr (pasif) — ad 1_tr'dedir */
  var m = tpl.match(/^[ \t]*\|[ \t]*tr[ \t]*=[ \t]*(.*)$/m) || tpl.match(/^[ \t]*\|[ \t]*1_tr[ \t]*=[ \t]*(.*)$/m); if (!m) return '';
  return m[1].replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '').replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/<br\s*\/?>/gi, ' ')
    .replace(/\{\{[^{}]*\}\}/g, '').replace(/'''?/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
}
function ucf(s) { return s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s; }
/* sayının okunuşuna göre bulunma eki (sayfa onarıcıdaki numLoc); ayrılma eki = bulunma + n */
function numLoc(n) { var d = String(n).slice(-1), s2 = String(n).slice(-2); if (s2 === '10' || s2 === '30' || s2 === '90') return "'da"; if (s2 === '20' || s2 === '50' || s2 === '70' || s2 === '80') return "'de"; if (s2 === '40' || s2 === '60') return "'ta"; return { '0': "'da", '1': "'de", '2': "'de", '3': "'te", '4': "'te", '5': "'te", '6': "'da", '7': "'de", '8': "'de", '9': "'da" }[d]; }
var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/* 2026-12-04 → 4 Aralık 2026'dan */
function trFrom(d) { var m = String(d || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? +m[3] + ' ' + AYLAR[+m[2] - 1] + ' ' + m[1] + numLoc(m[1]) + 'n' : null; }

/* öne çıkanlar galerisindeki kalın etiketler */
var ASLAB = { '5{{Star}} Character': '5{{Star}} Karakter', '4{{Star}} Character': '4{{Star}} Karakter', '5{{Star}} Weapon': '5{{Star}} Silah',
  '4{{Star}} Weapon': '4{{Star}} Silah', 'Archon Quest': 'Hükümdar Görevi', 'TCG Character': 'Dehanın Yakarışı Karakteri' };
/* EN sayfa adlarındaki ayırt edici ekler (TR'deki yerleşik biçim) */
var ASSUF = { 'Event': 'etkinlik', 'Character Card': 'karakter kartı' };

/* {{Gallery Displayer|…<nowiki>…</nowiki>}} çağrılarının nowiki içi (mutlak konumlarla) */
function gdList(text, from, to) {
  var out = [], re = /\{\{\s*Gallery[ _]Displayer\s*\|/gi, m;
  re.lastIndex = from || 0;
  while ((m = re.exec(text)) && (to == null || m.index < to)) {
    var dep = 0, end = -1;
    for (var j = m.index; j < text.length - 1; j++) {
      if (text[j] === '{' && text[j + 1] === '{') { dep++; j++; }
      else if (text[j] === '}' && text[j + 1] === '}') { dep--; j++; if (!dep) { end = j + 1; break; } }
    }
    if (end < 0) break;
    var t = text.slice(m.index, end), a = t.indexOf('<nowiki>'), b = t.lastIndexOf('</nowiki>');
    if (a >= 0 && b > a) out.push({ s: m.index + a + 8, e: m.index + b, body: t.slice(a + 8, b) });
    re.lastIndex = end;
  }
  return out;
}
/* EN Template:Welcome'daki bir <center> bloğunun sınırları */
function center(text, marker) { var i = text.indexOf(marker); if (i < 0) return null; var e = text.indexOf('</center>', i); return { s: i, e: e < 0 ? text.length : e }; }
/* galeri satırı: görsel|link=…|time_start=…|time_end=…(||altyazı)  ya da  görsel|link=…|başlangıç - bitiş  ya da  görsel|link=…|altyazı */
function lineInfo(l) {
  var m = l.match(/^([^|]+)\|link=([^|]*)\|?(.*)$/); if (!m) return null;
  var rest = m[3], st = null, en = null, cap = '', a = rest.match(/time_start=([^|]*)/), b = rest.match(/time_end=([^|]*)/), o;
  if (a) { st = a[1].trim(); en = b ? b[1].trim() : ''; var c = rest.match(/\|\|(.*)$/); cap = c ? c[1] : ''; }
  else if ((o = rest.match(/^(\d{4}-\d\d-\d\d[^-]*?)\s+-\s+(.+)$/))) { st = o[1].trim(); en = o[2].trim(); }
  else cap = rest;
  return { f: m[1].trim(), link: m[2].trim(), st: st, en: en, cap: cap, raw: l };
}

try {
  var text = getText(), ORIG = text, edits = [];
  var R = { done: [], eng: [], flags: [], src: [], drop: [], kept: 0, page: 0 };
  log('Tür: <b>ana sayfa şablonu</b> (' + esc(KIND) + ')');
  var EW = await wikitexts(ENB, ['Template:Welcome', 'Template:CurrentVersion']);
  var enW = EW['Template:Welcome'] || '', enVer = ((EW['Template:CurrentVersion'] || '').match(/<includeonly>[\s\S]*?(\d+\.\d+(?:\.\d+)?)/) || [])[1];

  /* ---------- Şablon:CurrentVersion ---------- */
  if (KIND === 'CurrentVersion') {
    var cm = text.match(/(<includeonly>[\s\S]*?)(\d+\.\d+(?:\.\d+)?)/);
    if (!enVer || !cm) { log('<b style="color:#c00">Sürüm numarası okunamadı.</b>'); return; }
    if (cm[2] === enVer) log('<b style="color:#2f8f6f">Sürüm zaten ' + esc(enVer) + '.</b>');
    else { setText(text.replace(cm[0], cm[1] + enVer)); log('<b>Sürüm:</b> ' + esc(cm[2]) + ' → ' + esc(enVer)); }
    finish(); return;
  }

  var M = await en2trMap(), GL = await glossary(), G = await iget('game');
  if (!GL) log('<span style="color:#a60">Sözlük sayfası bulunamadı; TR sayfalar, Other Languages ve TextMap kullanılıyor.</span>');
  if (!G || !G.names) log('<span style="color:#a60">TextMap ad önbelleği yok; bir kez herhangi bir silah ya da konaklama sayfasında sayfa onarıcıyı çalıştırırsan dilek afişi adları da TextMap\'ten çözülür.</span>');
  function gl(s) { return GL && s ? GL[s.toLowerCase()] : null; }
  function tmn(s) { var v = G && G.names && s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }

  /* ---------- EN ve TR blokları ---------- */
  var EB = {}, TB = {};
  var cW = center(enW, 'id="Wishes"'), cE = center(enW, 'id="Events"'), cH = center(enW, 'id="Highlights"');
  var iI = enW.indexOf('Indefinite Events'), cI = iI < 0 ? null : { s: enW.lastIndexOf('<center', iI), e: enW.indexOf('</center>', iI) };
  if (KIND === 'Hoş geldin') {
    EB.wish = cW ? gdList(enW, cW.s, cW.e) : [];
    var hs = cH ? enW.slice(cH.s, cH.e) : '', hg = hs.match(/<gallery[^>]*>([\s\S]*?)<\/gallery>/);
    EB.hl = hg ? hg[1] : null;
    TB.wish = gdList(text);
    var ti = text.indexOf('Öne Çıkan İçerikler'), ga = ti < 0 ? -1 : text.indexOf('<gallery', ti), gb = ga < 0 ? -1 : text.indexOf('>', ga) + 1, gc = gb > 0 ? text.indexOf('</gallery>', gb) : -1;
    TB.hl = gc > 0 ? { s: gb, e: gc, body: text.slice(gb, gc) } : null;
    if (EB.wish.length !== 1 || TB.wish.length !== 1 || !EB.hl || !TB.hl) { log('<b style="color:#c00">Şablonların yapısı beklenenden farklı</b> (EN dilek bloğu: ' + EB.wish.length + ', TR: ' + TB.wish.length + ', öne çıkanlar: ' + (EB.hl ? 'EN var' : 'EN yok') + '/' + (TB.hl ? 'TR var' : 'TR yok') + '). Değişiklik yapılmadı.'); return; }
  } else {
    EB.ev = cE ? gdList(enW, cE.s, cE.e) : []; EB.ind = cI ? gdList(enW, cI.s, cI.e) : [];
    TB.all = gdList(text);
    if (EB.ev.length !== 3 || EB.ind.length !== 1 || TB.all.length !== 4) { log('<b style="color:#c00">Şablonların yapısı beklenenden farklı</b> (EN etkinlik blokları: ' + EB.ev.length + ', süresiz: ' + EB.ind.length + ', TR blokları: ' + TB.all.length + '; beklenen 3 + 1 ve 4). Değişiklik yapılmadı.'); return; }
  }

  /* ---------- Other Languages: TR sayfası olmayan hedeflerin EN sayfalarından ---------- */
  var OL = {}, cand = new Set();
  function addCand(t) {
    t = ucf(String(t || '').replace(/_/g, ' ').trim()); if (!t || M[t]) return;
    var i = t.indexOf('/');
    if (i > 0) { addCand(t.slice(0, i)); t.slice(i + 1).split('/').forEach(function (p) { if (!/^\d{4}-\d\d-\d\d$/.test(p)) addCand(p); }); return; }
    cand.add(t); var m = t.match(/^(.+?) \(([^)]+)\)$/); if (m) addCand(m[1]);
  }
  var enBodies = KIND === 'Hoş geldin' ? [EB.wish[0].body, EB.hl] : EB.ev.concat(EB.ind).map(function (x) { return x.body; });
  enBodies.forEach(function (b) {
    b.split('\n').forEach(function (l) { var x = lineInfo(l.trim()); if (x) addCand(x.link); });
    (b.match(/\[\[[^\]|]+/g) || []).forEach(function (x) { addCand(x.slice(2)); });
  });
  if (cand.size) {
    var s0 = log('Other Languages okunuyor (' + cand.size + ' EN sayfa)…'), wt = await wikitexts(ENB, Array.from(cand));
    cand.forEach(function (t) { var o = wt[t] && findTpl(wt[t], 'Other Languages'), v = o ? olTr(o.t) : ''; if (v) OL[t] = v; });
    s0.innerHTML += ' ' + Object.keys(OL).length + ' Türkçe ad.';
  }

  /* ---------- hedef çözümü ---------- */
  function res(T) {
    T = ucf(String(T || '').replace(/_/g, ' ').trim()); if (!T) return null;
    if (M[T]) return { v: M[T], s: 'TR sayfası' };
    var i = T.indexOf('/');
    if (i > 0) {
      var r = res(T.slice(0, i)); if (!r) return null; var part = false;
      var rest = T.slice(i + 1).split('/').map(function (p) { if (/^\d{4}-\d\d-\d\d$/.test(p)) return p; var q = res(p); if (!q) { part = true; return p; } return q.v; });
      return { v: r.v + '/' + rest.join('/'), s: r.s + (part ? '; alt sayfa adı İngilizce kaldı' : '') };
    }
    var g = gl(T); if (g) return { v: g, s: 'Sözlük' };
    var m = T.match(/^(.+?) \(([^)]+)\)$/);
    if (m && ASSUF[m[2]]) { var b = OL[T] ? { v: OL[T], s: 'Other Languages' } : res(m[1]); return b ? { v: b.v + ' (' + ASSUF[m[2]] + ')', s: b.s } : null; }
    var t = tmn(T);
    if (OL[T]) return { v: OL[T], s: 'Other Languages' + (OL[T] === T ? ', yazılışı aynı' : '') + (t && t !== OL[T] ? ' — TextMap başka diyor: ' + t : '') };
    if (t) return { v: t, s: 'TextMap' };
    return null;
  }
  var SEEN = {};
  function link(enLink) {
    var r = res(enLink);
    if (!r) { if (!SEEN['e' + enLink]) { SEEN['e' + enLink] = 1; R.eng.push(enLink); } return enLink; }
    if (r.s === 'TR sayfası') R.page++;
    else if (!SEEN['s' + enLink]) { SEEN['s' + enLink] = 1; R.src.push(enLink + ' → ' + r.v + ' (' + r.s + ')'); }
    return r.v;
  }
  function byDate(a, b) { return (b.st || '').localeCompare(a.st || '') || a.f.localeCompare(b.f); }

  /* bir Gallery Displayer bloğu: EN satırları, TR biçimiyle. mode: 'wish' | 'event' | 'indef' */
  function gdBlock(enBody, trBody, mode, name) {
    var trL = {}, trF = {}, used = {};
    trBody.split('\n').forEach(function (l) { var x = lineInfo(l.trim()); if (!x) return; trL[x.f + '|' + (x.st || '').slice(0, 10)] = x; if (!trF[x.f]) trF[x.f] = x; });
    var ens = enBody.split('\n').map(function (l) { return lineInfo(l.trim()); }).filter(Boolean);
    if (mode !== 'wish') ens.sort(byDate);
    var out = ens.map(function (x) {
      var none = !x.en || /^none$/i.test(x.en), t0 = none ? trF[x.f] : trL[x.f + '|' + (x.st || '').slice(0, 10)];
      if (t0) used[t0.raw] = 1;
      /* TR'de aynı satırın bağlantısı elle Türkçeleştirilmişse korunur */
      var L = t0 && t0.link !== x.link ? t0.link : link(x.link);
      if (t0 && t0.link !== x.link) R.kept++;
      if (none) {
        if (t0) return t0.f + '|link=' + L + '|' + t0.cap;
        var d = trFrom(x.st); if (!d) { R.flags.push(name + ': ' + x.f + ' için başlangıç tarihi okunamadı.'); d = '?'; }
        R.done.push(name + ': yeni süresiz satır — ' + L);
        return x.f + '|link=' + L + '|' + d + (mode === 'wish' ? ' itibaren<br />süresiz<br />&nbsp;' : ' beri<br />&nbsp;');
      }
      return x.f + '|link=' + L + '|' + x.st + ' - ' + x.en;
    });
    trBody.split('\n').forEach(function (l) { var x = lineInfo(l.trim()); if (x && !used[x.raw]) R.drop.push(name + ': ' + x.link); });
    return '\n' + out.join('\n') + '\n\n';
  }
  /* öne çıkanlar galerisi: altyazıdaki etiketler ve bağlantılar */
  function hlCap(c) {
    return c.replace(/'''([^']+?)'''/g, function (x, lab) {
      var t = ASLAB[lab], a;
      if (!t && (a = lab.match(/^(.+) Areas$/))) { var r = res(a[1]); t = (r ? r.v : a[1]) + ' Bölgeleri'; R.flags.push('Etiket önerisi: ' + lab + ' → ' + t + ' (yerleşik bir karşılık yok)'); }
      if (!t) { R.eng.push('Etiket: ' + lab); return x; }
      return "'''" + t + "'''";
    }).replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, function (x, a, d) {
      var tg = link(a), dd = null, act;
      if (d != null && d !== a) {
        if ((act = d.match(/^Act ([IVXLC]+)$/))) dd = 'Sahne ' + act[1];
        else { var rd = res(d); dd = rd ? rd.v : d; if (!rd && tg.indexOf(d) !== 0) R.eng.push(d + ' (görünen metin)'); }
      }
      return '[[' + tg + (dd && dd !== tg ? '|' + dd : '') + ']]';
    }).replace(/\]\] & \[\[/g, ']] ve [[');
  }
  /* öne çıkanlar her sürümde yeniden kurulur: aynı görsel (Snezhnaya Chapter.png) yeni sürümde başka altyazıyla gelir */
  function hlBlock(enBody, trBody) {
    var enF = {}, out = enBody.split('\n').map(function (l) {
      var x = lineInfo(l.trim()); if (!x) return null; enF[x.f] = 1;
      return x.f + '|link=' + link(x.link) + '|' + hlCap(x.cap);
    }).filter(Boolean);
    trBody.split('\n').forEach(function (l) { var x = lineInfo(l.trim()); if (x && !enF[x.f]) R.drop.push('Öne çıkanlar: ' + x.link); });
    return '\n' + out.join('\n') + '\n';
  }

  if (KIND === 'Hoş geldin') {
    edits.push({ s: TB.hl.s, e: TB.hl.e, t: hlBlock(EB.hl, TB.hl.body) });
    edits.push({ s: TB.wish[0].s, e: TB.wish[0].e, t: gdBlock(EB.wish[0].body, TB.wish[0].body, 'wish', 'Dilekler') });
    var trV = await wikitexts(TRB, ['Şablon:CurrentVersion']), tv = ((trV['Şablon:CurrentVersion'] || '').match(/<includeonly>[\s\S]*?(\d+\.\d+(?:\.\d+)?)/) || [])[1];
    if (enVer && tv && enVer !== tv) R.flags.push('Başlıktaki sürüm Şablon:CurrentVersion\'dan geliyor: TR ' + tv + ', EN ' + enVer + '. O şablonu da onarıcıyla güncelle.');
  } else {
    var NM = ['Oyun içi etkinlikler', 'Bin Yıldız Diyarı etkinlikleri', 'İnternet etkinlikleri'];
    for (var k = 0; k < 3; k++) edits.push({ s: TB.all[k].s, e: TB.all[k].e, t: gdBlock(EB.ev[k].body, TB.all[k].body, 'event', NM[k]) });
    edits.push({ s: TB.all[3].s, e: TB.all[3].e, t: gdBlock(EB.ind[0].body, TB.all[3].body, 'indef', 'Süresiz etkinlikler') });
  }
  edits.sort(function (a, b) { return b.s - a.s; }).forEach(function (x) { text = text.slice(0, x.s) + x.t + text.slice(x.e); });
  setText(text);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (ana sayfa): EN vikiyle güncelleme'; }

  /* ---------- rapor ---------- */
  if (text === ORIG) log('<hr><b style="color:#2f8f6f">Şablon EN ile zaten güncel; değişiklik yok.</b>');
  log('<hr><b>Bağlantılar:</b> ' + R.page + ' TR sayfasıyla' + (R.kept ? ' · TR\'de elle konmuş ' + R.kept + ' satır korundu' : ''));
  if (R.done.length) log(R.done.map(esc).join('<br>'));
  if (R.src.length) log('<b>TR sayfası olmadan çözülenler (' + R.src.length + ')</b> — kaynağıyla, denetle:<br>' + R.src.map(esc).join('<br>'));
  if (R.eng.length) log('<b>İngilizce kalanlar (' + R.eng.length + ')</b> — Türkçesi bulunamadı, elle bakılacak:<br>' + R.eng.map(esc).join('<br>'));
  if (R.drop.length) log('<b>Süresi biten ya da EN\'den kalkan satırlar kaldırıldı (' + R.drop.length + ')</b>:<br>' + R.drop.map(esc).join('<br>'));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  finish();
} catch (err) {
  log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err));
  if (TEST) TEST.err = String(err && err.stack || err);
}
function finish() {
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-prev">Önizlemeyi göster</button> <button id="so-diff">Değişiklikleri göster</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-prev').onclick = function () { var d = document.getElementById('wpPreview'); if (d) d.click(); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
  }
  window.anasayfaOnariciRapor = R;
  if (TEST) { TEST.R = R; TEST.log = LOG.innerText; }
}
})();
