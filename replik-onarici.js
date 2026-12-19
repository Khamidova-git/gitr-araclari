/* Replik onarıcı — TR Genshin Viki /Replikler sayfaları için (sürüm 2.1, 2026-11-09 — Saccharose metni)
 *
 * KURULUM
 *  1. Bu dosyanın tamamını vikide  Kullanıcı:Khamidova/replik-onarici.js  sayfasına yapıştır.
 *  2. Sözlük'ü (Glossary.txt) olduğu gibi  Kullanıcı:Khamidova/Sözlük  sayfasına yapıştır
 *     ("EN = TR" satırları; # ile başlayanlar yok sayılır). Sözlük'ü güncelledikçe bu sayfayı da güncelle.
 *  3. Tarayıcıya şu yer imini ekle (adı: Replik onarıcı):
 *     javascript:fetch('/tr/index.php?title=Kullan%C4%B1c%C4%B1:Khamidova/replik-onarici.js&action=raw&_='+Date.now()).then(r=>r.text()).then(t=>(0,eval)(t));void 0
 *
 * KULLANIM
 *  Bir X/Replikler sayfasında "Kaynağı değiştir"i aç, yer imine tıkla. Araç EN /Voice-Overs sayfasıyla
 *  karşılaştırır; düzenleme kutusuna koyar, kaydetmez. Panelden "Değişiklikleri göster" ile farkı denetle,
 *  sonra kendin kaydet. "Geri al" kutuyu eski hâline döndürür.
 *  Henüz açılmamış bir sayfada (boş düzenleme kutusu) sayfanın tamamını kurar.
 *  İlk çalıştırmada (ve sürüm 2.0'a geçişte bir kez) oyun verisi (~140 MB) GitHub'dan indirilip tarayıcıda saklanır; iki haftada bir yenilenir.
 *
 * NE YAPAR
 *  - Satırları EN başlığına göre eşler; EN numaraları kaymışsa TR satırlarını yeniden numaralar.
 *  - Eksik _mention parametrelerini EN'den kopyalar.
 *  - EN metinde bağlantılı terimleri TR metinde bulup bağlar. Hedef: mevcut TR sayfa > Sözlük > TextMap.
 *    Kırmızı bağlantılar da Türkçe adla açılır.
 *  - Eksik replik satırlarını TextMap'teki Türkçe başlık ve metinle doldurur ({NICKNAME} → (Gezgin)).
 *  - Savaş bölümü yoksa EN'den kurar; İngilizce kalan savaş repliklerini TextMap'teki Türkçeleriyle değiştirir.
 *  - Saccharose metni (2.1): depodaki oyun verisinde henüz olmayan karakterler için paneldeki kutuya Saccharose'un
 *    Character VO Tool çıktısı (Interface Language: Turkish, Wikitext Editor) yapıştırılır. Satırlar ses dosyasıyla
 *    (_file), yoksa replik kimliğiyle (vo_01_01) eşlenir; metin karakter başına saklanır. TextMap'te bulunmayan
 *    hikâye ve savaş replikleri bu metinden doldurulur.
 *  - Bulamadıklarını panelde listeler (Sözlük'e eklenecek terimler, elle bağlanacaklar).
 */
(async function () {
'use strict';
var GH = 'https://raw.githubusercontent.com/DimbreathBot/AnimeGameData/master/';
var USER = mw.config.get('wgUserName') || 'Khamidova';
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var TA = document.getElementById('wpTextbox1');
var PAGE = (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TA || !/Replikler/.test(PAGE)) { alert('Replik onarıcı: bir /Replikler sayfasının düzenleme ekranında çalıştır.'); return; }

/* ---------- panel ---------- */
var old = document.getElementById('ro-panel'); if (old) old.remove();
var P = document.createElement('div'); P.id = 'ro-panel';
P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:440px;max-height:70vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #7a5cff;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
P.innerHTML = '<b>Replik onarıcı</b> <a href="#" id="ro-x" style="float:right">kapat</a><div id="ro-log"></div>';
document.body.appendChild(P);
document.getElementById('ro-x').onclick = function (e) { e.preventDefault(); P.remove(); };
var LOG = document.getElementById('ro-log');
try { await mw.loader.using('jquery.textSelection'); } catch (e) {}
/* CodeMirror vb. düzenleyicilerle uyum: içerik textSelection üzerinden okunup yazılır */
function getText() { try { return $(TA).textSelection('getContents'); } catch (e) { return TA.value; } }
function setText(t) { try { $(TA).textSelection('setContents', t); } catch (e) { TA.value = t; } }
function log(h) { var d = document.createElement('div'); d.innerHTML = h; LOG.appendChild(d); return d; }
function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
/* aracı vikideki güncel hâliyle yeniden çalıştırır (Saccharose metni kaydedildikten sonra) */
function rerun() {
  var u = (mw.config.get('wgScript') || '/tr/index.php') + '?title=' + encodeURIComponent('Kullanıcı:' + USER + '/replik-onarici.js') + '&action=raw&_=' + Date.now();
  fetch(u).then(function (r) { return r.text(); }).then(function (t) { (0, eval)(t); });
}

/* ---------- IndexedDB önbellek ---------- */
function db() { return new Promise(function (ok, no) { var r = indexedDB.open('replikOnarici', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
async function iget(k) { var d = await db(); return new Promise(function (ok) { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }
async function iset(k, v) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
async function idel(k) { var d = await db(); return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = ok; t.onerror = ok; }); }

function isName(e) { return e.length > 0 && e.length <= 60 && !/[\n{<]|\\n/.test(e) && /^["'A-ZÀ-ɏ]/.test(e) && !/[.!?…:]$/.test(e); }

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
  /* kısa replik dizini (savaş replikleri vb.): EN metin → { TR metin: kaç kez } */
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
    var r = await fetch(mw.util.getUrl(SOZLUK, { action: 'raw' }) );
    if (!r.ok) return null;
    var g = {}; (await r.text()).split('\n').forEach(function (l) { if (/^\s*#/.test(l)) return; var m = l.match(/^(.+?) = (.+)$/); if (m) g[m[1].trim().toLowerCase()] = m[2].trim(); });
    return g;
  } catch (e) { return null; }
}

/* ---------- wikitext yardımcıları ---------- */
var KEYW = 21;
function pline(k, v) { var s = '|' + k; while (s.length < KEYW) s += ' '; return s + (s.length > KEYW ? ' ' : '') + '= ' + v; }
function parseBlock(lines, startRe) {
  var s = -1; for (var i = 0; i < lines.length; i++) if (startRe.test(lines[i])) { s = i; break; }
  if (s < 0) return null;
  var e = s + 1; while (e < lines.length && !/^\}\}\s*$/.test(lines[e])) e++;
  var params = {}, order = [];
  for (i = s + 1; i < e; i++) { var m = lines[i].match(/^\|\s*([\w-]+?)\s*=\s?(.*)$/); if (m) { params[m[1]] = { v: m[2].replace(/\s+$/, ''), i: i }; order.push(m[1]); } }
  return { s: s, e: e, p: params, order: order };
}
function idOf(k) { var m = k.match(/^(vo_\d+_\d+)_/); return m ? m[1] : null; }
function stripLinks(s) { return s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1'); }
function linksOf(s) { var a = [], re = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, m; while ((m = re.exec(s))) a.push({ t: m[1].trim(), d: (m[2] || m[1]).trim() }); return a; }
function ucf(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function lowTR(s) { return s.toLocaleLowerCase('tr'); }
function norm(s) { return (s || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase(); }
function gameText(s, flags, ver) {
  /* Gezgin cinsiyetine göre değişen metin: {M#…}{F#…} — Aether = M, Lumine = F */
  var MF = /\{M#((?:[^{}]|\{[A-Z_]+\})*)\}\{F#((?:[^{}]|\{[A-Z_]+\})*)\}/g;
  if (ver) s = s.replace(MF, function (x, m, f) { return /lumine/i.test(ver) ? f : m; });
  s = s.replace(/^#/, '').replace(/<color=[^>]*>|<\/color>/g, '').replace(/\\n/g, '<br>').replace(/\{NICKNAME\}/g, '(Gezgin)');
  if (/\{[A-Z]/.test(s)) flags.push(s.match(/\{[^}]*\}/)[0]);
  return s;
}

/* ---------- Saccharose metni (2.1) ---------- */
/* Character VO Tool'un vikimetni: {{VO/Story …}} ve {{Combat VO …}} şablonları, |anahtar = değer satırları.
   Ses dosyası (_file) varsa satır onunla, yoksa aynı anahtarla eşlenir. */
function normF(s) { return String(s || '').toLowerCase().replace(/_/g, ' ').replace(/\.(ogg|wem|mp3)$/, '').replace(/\s+/g, ' ').trim(); }
function parseSaccV(t) {
  var p = {}, f = {};
  String(t || '').replace(/\r/g, '').split('\n').forEach(function (l) { var m = l.match(/^\|\s*([\w-]+?)\s*=\s?(.*)$/); if (m && m[2].trim()) p[m[1]] = m[2].replace(/\s+$/, ''); });
  Object.keys(p).forEach(function (k) { var m = k.match(/^(.*)_file$/); if (m) f[normF(p[k])] = m[1]; });
  return { p: p, f: f };
}

/* ---------- ana akış ---------- */
try {
  var text = getText(), ORIG = text;
  var lines = text.split('\n');
  var enTitle = (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1];
  var base = PAGE.replace(/\/Replikler.*$/, '');
  var charParam = (text.match(/\|\s*character\s*=\s*([^\n|]+)/) || [])[1];
  if (!enTitle) enTitle = (charParam ? charParam.trim() : base) + '/Voice-Overs';
  log('EN sayfa: <i>' + esc(enTitle) + '</i>');
  var er = await api(ENB, { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) { log('<b style="color:#c00">EN sayfa bulunamadı.</b>'); return; }
  var enText = ep.revisions[0].slots.main.content, enLines = enText.split('\n');
  var avatar = ((enText.match(/\|\s*character\s*=\s*([^\n|]+)/) || [])[1] || base).trim();

  var G = await gameData(false), M = await en2trMap(false), GL = await glossary();
  if (!GL) log('<span style="color:#a60">Sözlük sayfası (' + esc(SOZLUK) + ') bulunamadı; yalnızca TR sayfalar ve TextMap kullanılıyor.</span>');
  var SVKEY = 'saccV:' + avatar, SV = await iget(SVKEY);

  var R = { links: 0, mentions: 0, lines: 0, unresolved: {}, unmatched: [], guessed: [], other: [], amb: [], filled: 0, flags: [], noTitle: [], sacc: 0, missTx: 0 };
  var PAGES = new Set(Object.keys(M).map(function (k) { return lowTR(M[k]); }));

  /* boş sayfa iskeleti */
  if (!text.trim()) {
    lines = ['{{Geridön}}', '{{KarakterBaşlığı}}', '__TOC__', '==Hikaye==', '{{VO/Story', pline('character', avatar), '}}', '', '==Savaş==', '', '==Gezinti==', '{{Character Navbox|link type = vo}}', '<!--Lang-->', '[[en:' + enTitle + ']]'];
  }

  /* EN bağlantı hedeflerinin yönlendirmelerini çöz */
  var EB = parseBlock(enLines, /^\{\{VO\/Story/);
  if (!EB) { log('EN sayfada VO/Story yok.'); return; }
  var allT = new Set();
  EB.order.forEach(function (k) { if (/_tx$/.test(k)) linksOf(EB.p[k].v).forEach(function (l) { allT.add(ucf(l.t)); }); });
  var canon = {}, arr = Array.from(allT);
  for (var i = 0; i < arr.length; i += 50) {
    var rr = await api(ENB, { action: 'query', titles: arr.slice(i, i + 50).join('|'), redirects: '1' });
    var nm = {}; (rr.query.normalized || []).forEach(function (x) { nm[x.to] = x.from; });
    (rr.query.redirects || []).forEach(function (x) { canon[nm[x.from] || x.from] = x.to; });
  }
  function tm(s) { var v = s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }
  function gl(s) { return GL && s ? GL[s.toLowerCase()] : null; }
  function target(t) {
    t = ucf(t); var c = canon[t] ? canon[t].split('#')[0] : t;
    return M[t] || M[c] || gl(t) || gl(c) || tm(t) || tm(c) || null;
  }
  function mask(s) { return s.replace(/\[\[[^\]]*\]\]|\{\{[^}]*\}\}|<[^>]*>/g, function (x) { return '\u0000'.repeat(x.length); }); }
  /* tahmini eşleşme: hedefin ayırt edici sözcüğü ya da kökü (Kilisesi → kilise) cümlede aranır, sözcüğün tamamı bağlanır */
  function stemOf(w) { var lw = lowTR(w), m = lw.match(/^(.{4,}?)(ları|leri|sı|si|su|sü|ı|i|u|ü)$/); return m ? m[1] : lw; }
  function guess(tg, L, trTx, ml) {
    var words = tg.split(/\s+/);
    if (words.length < 2) return null;
    /* yalnızca iki tür sözcük: EN görünen metinde de geçen özel ad (Gunnhildr) ya da çevrilmiş baş ad (Kilisesi) */
    var dW = lowTR(L.d).split(/[\s,]+/), tW = lowTR(L.t).split(/[\s,]+/);
    for (var w = 0; w < words.length; w++) {
      var lw = lowTR(words[w]);
      if (words[w].length < 4 || PAGES.has(lw)) continue;
      if (dW.indexOf(lw) < 0 && !(w === words.length - 1 && tW.indexOf(lw) < 0)) continue;
      var st0 = stemOf(words[w]), sts = [st0, st0.replace(/ğ$/, 'k').replace(/b$/, 'p').replace(/c$/, 'ç').replace(/d$/, 't')].filter(function (x, i, a) { return x.length >= 4 && a.indexOf(x) === i; });
      for (var si = 0; si < sts.length; si++) { var st = sts[si], from = 0, pos;
      while ((pos = ml.indexOf(st, from)) >= 0) {
        if (!/[\p{L}\p{N}]/u.test(pos ? trTx.charAt(pos - 1) : ' ')) {
          var end = pos + (trTx.slice(pos).match(/^[\p{L}]+/u) || [''])[0].length;
          if (w === 0 && L.d.split(/\s+/).length > 1) { var nx = trTx.slice(end).match(/^ [\p{L}]+/u); if (nx) end += nx[0].length; }
          /* adın önceki sözcükleri de cümlede hemen önce geçiyorsa bağlantıya kat (İpek + Çiçeklerinden) */
          var start = pos;
          for (var j = w - 1; j >= 0; j--) { var pm = trTx.slice(0, start).match(/([\p{L}']+)\s+$/u); if (pm && lowTR(pm[1]) === lowTR(words[j])) start -= pm[0].length; else break; }
          return { p: start, n: end - start, g: 1 };
        }
        from = pos + 1;
      }
      }
    }
    return null;
  }
  function linkify(enTx, trTx, key) {
    var have = new Set(linksOf(trTx).map(function (l) { return lowTR(l.t); }));
    linksOf(enTx).forEach(function (L) {
      var tg = target(L.t);
      if (!tg) { R.unresolved[L.t] = 1; return; }
      if (have.has(lowTR(tg))) return;
      var cands = [tg, gl(L.d), tm(L.d), tm(L.t), gl(L.t), L.d, L.t].filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return b.length - a.length; });
      var ml = lowTR(mask(trTx)), hit = null;
      for (var c = 0; c < cands.length && !hit; c++) {
        var cl = lowTR(cands[c]), from = 0, pos;
        while ((pos = ml.indexOf(cl, from)) >= 0) {
          var pre = pos ? trTx.charAt(pos - 1) : ' ';
          if (!/[\p{L}\p{N}]/u.test(pre)) { hit = { p: pos, n: cands[c].length }; break; }
          from = pos + 1;
        }
      }
      if (!hit) hit = guess(tg, L, trTx, ml);
      if (!hit) {
        /* ifade zaten başka bir hedefe bağlıysa (ör. [[Morax|Toprak Hükümdarı]]) ayrıca raporla */
        var lc = cands.map(lowTR), ex = null, re2 = /\[\[([^\]|#]+)(?:\|([^\]]*))?\]\]/g, mm;
        while ((mm = re2.exec(trTx))) { var dsp = lowTR(mm[2] || mm[1]); if (lc.some(function (c) { return dsp.indexOf(c) === 0; })) { ex = { full: mm[0], old: mm[1], disp: mm[2] || mm[1] }; break; } }
        if (ex) R.other.push({ tg: tg, d: L.d, k: key, full: ex.full, old: ex.old, disp: ex.disp });
        else R.unmatched.push({ t: L.t, d: L.d, tg: tg, k: key });
        return;
      }
      /* kesme işaretsiz ekler (Muhafızını, Çocuklarının) bağlantı metnine dahil edilir; kesmeli ekler ('de) dışarıda kalır */
      var ext = hit.g ? '' : (trTx.slice(hit.p + hit.n).match(/^[\p{L}]+/u) || [''])[0];
      var anchor = trTx.substr(hit.p, hit.n + ext.length);
      var same = !ext && (anchor === tg || (anchor.slice(1) === tg.slice(1) && lowTR(anchor[0]) === lowTR(tg[0])));
      trTx = trTx.slice(0, hit.p) + (same ? '[[' + anchor + ']]' : '[[' + tg + '|' + anchor + ']]') + trTx.slice(hit.p + anchor.length);
      if (hit.g) R.guessed.push({ tg: tg, a: anchor, d: L.d, k: key });
      have.add(lowTR(tg)); R.links++;
    });
    return trTx;
  }

  /* TR VO/Story */
  var TB = parseBlock(lines, /^\{\{VO\/Story/);
  if (!TB) { log('TR sayfada VO/Story yok.'); return; }
  /* TR bloğunu satır gruplarına ayır */
  var header = [], chunks = [], cur = null, pend = [];
  for (i = TB.s + 1; i < TB.e; i++) {
    var L0 = lines[i], km = L0.match(/^\|\s*([\w-]+?)\s*=/), id0 = km ? idOf(km[1]) : null;
    if (id0) {
      if (!cur || cur.id !== id0) { cur = { id: id0, lines: pend.filter(function (x) { return x.trim(); }) }; chunks.push(cur); } else cur.lines.push.apply(cur.lines, pend.filter(function (x) { return x.trim(); }));
      pend = [];
      cur.lines.push(L0);
    } else if (km && !cur) header.push(L0);
    else if (/^\s*(<!--.*-->)?\s*$/.test(L0)) pend.push(L0);
    else if (cur) cur.lines.push(L0); else header.push(L0);
  }
  function val(ch, f) { for (var q = 0; q < ch.lines.length; q++) { var m = ch.lines[q].match(new RegExp('^\\|\\s*' + ch.id + '_' + f + '\\s*=\\s?(.*)$')); if (m) return { v: m[1].replace(/\s+$/, ''), q: q }; } return null; }
  function tkey(t) { return norm(stripLinks(t || '').replace(/\{(?:character|name)\}/g, avatar).replace(/\s*\((?:Aether|Lumine) Version\)\s*$/i, '')); }
  /* yer tutucuları at */
  chunks = chunks.filter(function (ch) { var t = val(ch, 'title'), x = val(ch, 'tx'); return (t && t.v) || (x && x.v && !/^Türkçe$/.test(x.v)); });
  var enIds = []; EB.order.forEach(function (k) { var id = idOf(k); if (id && enIds.indexOf(id) < 0) enIds.push(id); });
  var g = function (id, f) { return EB.p[id + '_' + f] ? EB.p[id + '_' + f].v : null; };
  var byKey = {}; enIds.forEach(function (id) { var k = tkey(g(id, 'title')); if (k && !byKey[k]) byKey[k] = id; });
  var claimed = {}, map = new Map();
  chunks.forEach(function (ch) { var sv = val(ch, 'subtitle'), tv = val(ch, 'title'); var id = (sv && byKey[tkey(sv.v)]) || (tv && byKey[tkey(tv.v)]); if (id && !claimed[id]) { claimed[id] = 1; map.set(ch, id); } });
  chunks.forEach(function (ch) { if (!map.has(ch) && enIds.indexOf(ch.id) >= 0 && !claimed[ch.id]) { claimed[ch.id] = 1; map.set(ch, ch.id); } });
  var renum = 0;
  function rename(ch, nid) { if (ch.id === nid) return; var re = new RegExp('^\\|(\\s*)' + ch.id + '_'); ch.lines = ch.lines.map(function (l) { return l.replace(re, '|$1' + nid + '_'); }); ch.id = nid; renum++; }
  var headAdd = [];
  EB.order.forEach(function (k) { if (!idOf(k) && !header.some(function (h) { return new RegExp('^\\|\\s*' + k + '\\s*=').test(h); })) headAdd.push(pline(k, EB.p[k].v)); });
  var vo = (G.vo[avatar] || []), body = [], byEn = new Map();
  map.forEach(function (id, ch) { byEn.set(id, ch); });
  /* çevrilmemiş mi: EN ile aynı ya da belirgin biçimde İngilizce */
  var FW = /\b(the|and|you|is|are|of|to|that|this|with|for|it|my|your|have|be|not|what|was|will|can|me|in|i|a)\b/gi;
  function isEnglish(x, en) {
    var c = norm(stripLinks(x || '')); if (!c) return false;
    if (en && c === norm(stripLinks(en))) return true;
    var w = c.split(/\s+/).length, n = (c.match(FW) || []).length;
    return w >= 4 && n >= 2 && n / w >= 0.15;
  }
  /* Saccharose metninden satır (2.1): önce ses dosyasıyla, sonra aynı kimlikle; İngilizce görünen metin kullanılmaz */
  function saccFor(id) {
    if (!SV) return null;
    var ef = g(id, 'file'), sid = ef && SV.f[normF(ef)] ? SV.f[normF(ef)] : (SV.p[id + '_title'] || SV.p[id + '_tx'] ? id : null);
    if (!sid) return null;
    var t = SV.p[sid + '_title'] || '', x = SV.p[sid + '_tx'] || '';
    if (x && isEnglish(x, g(id, 'tx'))) x = '';
    if (t && norm(t) === norm(stripLinks(g(id, 'title') || ''))) t = '';
    return t || x ? { t: t, x: x } : null;
  }
  /* oyun verisinden başlık/metin */
  function gameLine(id) {
    var enT = g(id, 'title') || '', enTk = tkey(enT), o = { enT: enT, ver: (enT.match(/\((Aether|Lumine) Version\)/i) || [])[1], ph: (enT.match(/\{(?:character|name)\}/) || [])[0], hit: null };
    for (var v = 0; v < vo.length; v++) if (norm(vo[v][0]) === enTk) { o.hit = vo[v]; break; }
    if (!o.hit) { var sc = saccFor(id); if (sc) { o.hit = [enT, sc.t, sc.x]; o.sacc = 1; R.sacc++; } }
    return o;
  }
  function trTitle(o, id) {
    var t = o.hit && o.hit[1] ? o.hit[1] : null, vv = o.enT;
    if (!t) return null;
    if (o.ph) t = t.split(avatar).join(o.ph);            /* "Ningguang Hakkında" → "{name} Hakkında" */
    if (o.ver && !(o.sacc && /\(/.test(t))) { t += ' (' + o.ver + ' Versiyonu)'; R.flags.push(id + ': başlık "' + t + '" olarak yazıldı, gözden geçir'); }
    return /\[\[/.test(vv) ? linkify(vv, t, id + '_title') : t;
  }
  function trBody(o, id, fl) {
    var t = o.hit && o.hit[2] ? gameText(o.hit[2], fl, o.ver) : '', vv = g(id, 'tx') || '';
    return t && /\[\[/.test(vv) ? linkify(vv, t, id + '_tx') : t;
  }
  enIds.forEach(function (id) {
    var ch = byEn.get(id);
    if (ch) {
      rename(ch, id);
      var et = g(id, 'tx'), tt = val(ch, 'tx'), tl0 = val(ch, 'title'), sb0 = val(ch, 'subtitle'), tl1 = val(ch, 'tl');
      /* var olan ama İngilizce kalmış satırları oyun verisinden doldur */
      var enTitle0 = g(id, 'title') || '', titleEng = tl0 && (norm(stripLinks(tl0.v)) === norm(stripLinks(enTitle0)) || (sb0 && norm(tl0.v) === norm(sb0.v)));
      var txEng = tt && (isEnglish(tt.v, et) || (tl1 && norm(tt.v) === norm(tl1.v)));
      if (titleEng || txEng) {
        var o = gameLine(id), fl0 = [], did = 0;
        if (titleEng) { var nt = trTitle(o, id); if (nt) { ch.lines[tl0.q] = pline(id + '_title', nt); if (!sb0) ch.lines.splice(tl0.q + 1, 0, pline(id + '_subtitle', enTitle0)); did = 1; } }
        tt = val(ch, 'tx'); tl1 = val(ch, 'tl');
        if (txEng && tt) { var nb = trBody(o, id, fl0); if (nb) { var oldTx = tt.v; ch.lines[tt.q] = pline(id + '_tx', nb); if (!tl1) ch.lines.splice(tt.q + 1, 0, pline(id + '_tl', stripLinks(et || oldTx))); did = 1; } }
        fl0.forEach(function (x) { R.flags.push(id + ': ' + x + ' etiketi elle düzenlenmeli'); });
        if (did) R.filled++; else if (!o.hit) R.flags.push(id + ': İngilizce kalmış, oyun verisinde eşleşme yok');
        tt = val(ch, 'tx');
      }
      if (et && tt && /\[\[/.test(et) && !(txEng && did)) { var nv = linkify(et, tt.v, id + '_tx'); if (nv !== tt.v) ch.lines[tt.q] = pline(id + '_tx', nv); }
      if (g(id, 'mention') !== null && !val(ch, 'mention')) { var lp = ch.lines.length - 1; while (lp > 0 && !/^\|/.test(ch.lines[lp])) lp--; ch.lines.splice(lp + 1, 0, pline(id + '_mention', g(id, 'mention'))); R.mentions++; }
      body.push(''); body.push.apply(body, ch.lines); return;
    }
    var o = gameLine(id), hit = o.hit;
    if (!hit) R.noTitle.push(o.enT || id);
    var blk = [''], fl = [];
    var c0 = EB.p[id + '_title'] ? EB.p[id + '_title'].i : -1;
    if (c0 > 0 && /^\s*<!--.*-->\s*$/.test(enLines[c0 - 1])) blk.push(enLines[c0 - 1]);
    EB.order.forEach(function (k) {
      if (idOf(k) !== id) return;
      var f = k.slice(id.length + 1), vv = EB.p[k].v;
      if (f === 'title') { var tt2 = trTitle(o, id); blk.push(pline(k, tt2 || vv)); blk.push(pline(id + '_subtitle', vv)); }
      else if (f === 'tx') {
        var trx = trBody(o, id, fl);
        blk.push(pline(k, trx || stripLinks(vv)));
        blk.push(pline(id + '_tl', stripLinks(vv)));
        if (!trx) { R.flags.push(id + ': TR metin bulunamadı, İngilizce bırakıldı'); R.missTx++; }
      } else blk.push(pline(k, vv));
      if (f === 'mention') R.mentions++;
    });
    fl.forEach(function (x) { R.flags.push(id + ': ' + x + ' etiketi elle düzenlenmeli'); });
    R.lines++; body.push.apply(body, blk);
  });
  /* EN'de karşılığı olmayan TR satırları: sona, çakışırsa vo_99_NN */
  var extra = 0;
  chunks.forEach(function (ch) {
    if (map.has(ch)) return;
    var tv = val(ch, 'subtitle') || val(ch, 'title');
    if (enIds.indexOf(ch.id) >= 0) { extra++; rename(ch, 'vo_99_' + (extra < 10 ? '0' : '') + extra); }
    R.flags.push('EN\'de karşılığı yok, sona taşındı: ' + ch.id + (tv ? ' (' + tv.v + ')' : ''));
    body.push(''); body.push.apply(body, ch.lines);
  });
  if (renum) R.flags.push(renum + ' satır EN numaralarına göre yeniden numaralandı (EN sayfası sonradan değişmiş).');
  var block = [lines[TB.s]].concat(header, headAdd, body, [lines[TB.e]]);
  text = lines.slice(0, TB.s).concat(block, lines.slice(TB.e + 1)).join('\n');

  var CB = parseBlock(enLines, /^\{\{Combat VO/), combatAdded = 0, combatTr = 0, combatMiss = 0;
  if (CB && !/\{\{Combat VO/.test(text)) {
    var cl = enLines.slice(CB.s, CB.e + 1).map(function (l) {
      var m = l.match(/^\|\s*([\w-]+_tx)\s*=\s?(.*)$/);
      if (m) { combatAdded++; return pline(m[1], stripLinks(m[2])) + '\n' + pline(m[1].replace(/_tx$/, '_tl'), stripLinks(m[2])); }
      return l;
    }).join('\n');
    if (/^==\s*Savaş\s*==\s*$/m.test(text)) text = text.replace(/^(==\s*Savaş\s*==\s*)$/m, '$1\n' + cl);
    else text = text.replace(/^(==\s*Gezinti\s*==)/m, '==Savaş==\n' + cl + '\n\n$1');
  }
  /* savaş replikleri: İngilizce kalanları kısa replik dizininden, o da yoksa Saccharose metninden Türkçeleştir */
  var tl2 = text.split('\n'), CT = parseBlock(tl2, /^\{\{Combat VO/);
  if (CT) {
    var SH = (await iget('short')) || {};
    var enC = CB ? CB.p : {};
    var ins = {};
    CT.order.forEach(function (k) {
      if (!/_tx$/.test(k)) return;
      var v0 = CT.p[k].v, tlk = k.replace(/_tx$/, '_tl'), tlv = CT.p[tlk] ? CT.p[tlk].v : null, env = enC[k] ? stripLinks(enC[k].v) : null;
      var eng = (tlv && norm(v0) === norm(tlv)) || (env && norm(v0) === norm(env)) || (!tlv && SH[norm(stripLinks(v0))]);
      if (!eng) return;
      var src = tlv || env || stripLinks(v0), cand = SH[norm(src)];
      if (!cand && SV) {
        var fk = k.replace(/_tx$/, '_file'), ef = enC[fk] ? enC[fk].v : (CT.p[fk] ? CT.p[fk].v : null);
        var sk = ef && SV.f[normF(ef)] ? SV.p[SV.f[normF(ef)] + '_tx'] : SV.p[k];
        if (sk && !isEnglish(sk, src) && norm(sk) !== norm(src)) {
          tl2[CT.p[k].i] = pline(k, stripLinks(sk));
          if (!tlv) ins[CT.p[k].i] = pline(tlk, stripLinks(v0));
          combatTr++; R.sacc++; return;
        }
      }
      if (!cand) { R.flags.push(k + ': savaş repliği oyun verisinde bulunamadı, İngilizce kaldı'); combatMiss++; return; }
      var keys = Object.keys(cand).sort(function (x, y) { return cand[y] - cand[x]; });
      if (keys.length > 1) R.amb.push({ k: k, en: src, c: keys.slice(0, 5) });
      tl2[CT.p[k].i] = pline(k, keys[0]);
      if (!tlv) ins[CT.p[k].i] = pline(tlk, stripLinks(v0));
      combatTr++;
    });
    var out2 = []; tl2.forEach(function (l, i) { out2.push(l); if (ins[i]) out2.push(ins[i]); });
    text = out2.join('\n');
  }

  setText(text);
  var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Replik onarıcı: EN ile eşitleme (bağlantı, mention, eksik satır)';

  /* rapor */
  var un = Object.keys(R.unresolved);
  function dedupe(a) { var seen = {}; return a.filter(function (x) { var k = (x.k || '') + '|' + x.tg; if (seen[k]) return false; seen[k] = 1; return true; }); }
  R.unmatched = dedupe(R.unmatched); R.guessed = dedupe(R.guessed); R.other = dedupe(R.other);
  log('<hr><b>Yapılanlar</b><br>Bağlantı eklendi: <b>' + R.links + '</b> · Mention eklendi: <b>' + R.mentions + '</b> · Eksik satır eklendi: <b>' + R.lines + '</b> · İngilizce satır Türkçeleştirildi: <b>' + R.filled + '</b>' + (combatAdded ? ' · Savaş bölümü eklendi: <b>' + combatAdded + '</b> satır' : '') + (combatTr ? ' · Savaş repliği Türkçeleştirildi: <b>' + combatTr + '</b>' : '') + (R.sacc ? ' · Saccharose metninden: <b>' + R.sacc + '</b>' : ''));
  /* satıra git: parametrenin değerini düzenleyicide seçip görünür kılar */
  function locate(k) { var txt = getText(), m = new RegExp('^\\|\\s*' + k + '\\s*=\\s?', 'm').exec(txt); if (!m) return null; var st = m.index + m[0].length, en = txt.indexOf('\n', st); return { st: st, en: en < 0 ? txt.length : en, line: txt.slice(0, m.index).split('\n').length }; }
  function goTo(k) { var p = locate(k); if (!p) { alert(k + ' bulunamadı.'); return; } try { $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('scrollToCaretPosition'); } catch (e) {} var ed = document.querySelector('.cm-editor') || TA; ed.scrollIntoView({ block: 'nearest' }); }
  function where(k) { var p = k && locate(k); return k ? ' <a href="#" class="ro-go" data-k="' + esc(k) + '" title="Satıra git">' + esc(k) + (p ? ' · satır ' + p.line : '') + '</a>' : ''; }
  P.addEventListener('mousedown', function (e) { if (e.target.closest('.ro-go, button')) e.preventDefault(); });
  P.addEventListener('click', function (e) { var a = e.target.closest('.ro-go'); if (a) { e.preventDefault(); goTo(a.getAttribute('data-k')); } });
  if (R.guessed.length) log('<b>Tahmini bağlantılar (' + R.guessed.length + ')</b> — gözden geçir:<br>' + R.guessed.map(function (x) { return esc(x.tg) + ' ← ' + esc(x.a) + ' <span style="color:#777">(EN: ' + esc(x.d) + ')</span>' + where(x.k); }).join('<br>'));
  if (R.amb.length) {
    var ab = log('<b>Birden fazla karşılığı olan savaş replikleri (' + R.amb.length + ')</b> — en sık kullanılan yazıldı; oyundakiyle karşılaştır, gerekirse seç:');
    R.amb.forEach(function (a) {
      var row = document.createElement('div'); row.style.margin = '2px 0';
      row.innerHTML = esc(a.en) + where(a.k) + '<br>' + a.c.map(function (c, i) { return '<button type="button" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + esc(c) + '</button>'; }).join(' ');
      row.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () {
          var p = locate(a.k); if (!p) return;
          $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('replaceSelection', a.c[+b.getAttribute('data-i')]);
          row.querySelectorAll('button').forEach(function (x) { x.disabled = x === b; });
        };
      });
      ab.appendChild(row);
    });
  }
  if (R.other.length) {
    var ob = log('<b>Zaten başka bir hedefe bağlı (' + R.other.length + ')</b> — EN\'ye göre hedef farklı; uygunsa değiştir:');
    R.other.forEach(function (o) {
      var row = document.createElement('div'); row.style.margin = '2px 0';
      row.innerHTML = '<button type="button">Hedefi değiştir</button> ' + esc(o.full) + ' → <b>' + esc(o.tg) + '</b> <span style="color:#777">(EN: ' + esc(o.d) + ')</span>' + where(o.k);
      row.querySelector('button').onclick = function () {
        var p = locate(o.k); if (!p) { alert(o.k + ' bulunamadı.'); return; }
        var lineTxt = getText().slice(p.st, p.en); if (lineTxt.indexOf(o.full) < 0) { alert('Bağlantı satırda artık yok.'); return; }
        var same = o.disp === o.tg || (o.disp.slice(1) === o.tg.slice(1) && lowTR(o.disp[0]) === lowTR(o.tg[0]));
        var nl = lineTxt.replace(o.full, same ? '[[' + o.disp + ']]' : '[[' + o.tg + '|' + o.disp + ']]');
        $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('replaceSelection', nl);
        row.style.opacity = '.5'; row.querySelector('button').textContent = 'Değiştirildi'; row.querySelector('button').disabled = true;
      };
      ob.appendChild(row);
    });
  }
  if (R.unmatched.length) {
    var ub = log('<b>Hedefi belli ama metinde bulunamadı (' + R.unmatched.length + ')</b> — satır adına tıkla, karşılığını seç, düğmeye bas:');
    R.unmatched.forEach(function (u) {
      var row = document.createElement('div'); row.style.margin = '2px 0';
      row.innerHTML = '<button type="button">Seçimi bağla</button> ' + esc(u.tg) + ' <span style="color:#777">(EN: ' + esc(u.d) + ')</span>' + where(u.k);
      row.querySelector('button').onclick = function () {
        var sel = ''; try { sel = $(TA).textSelection('getSelection'); } catch (e) {}
        if (!sel || /[\[\]\n|]/.test(sel)) { alert('Önce düzenleme kutusunda bağlanacak ifadeyi seç (tek satır, köşeli parantezsiz).'); return; }
        var same = sel === u.tg || (sel.slice(1) === u.tg.slice(1) && lowTR(sel[0]) === lowTR(u.tg[0]));
        $(TA).textSelection('replaceSelection', same ? '[[' + sel + ']]' : '[[' + u.tg + '|' + sel + ']]');
        row.style.opacity = '.5'; row.querySelector('button').textContent = 'Bağlandı';
      };
      ub.appendChild(row);
    });
  }
  if (un.length) {
    var ul = log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>') + '<br><button type="button" id="ro-ekle">{{Geridön}} etiketine yaz</button>');
    document.getElementById('ro-ekle').onclick = function () {
      var btn = this, txt = getText(), RE = /\{\{\s*Geridön\s*(?:\|([^{}]*))?\}\}/, m = txt.match(RE), nt;
      function merge(note) {
        /* var olan "Eklenecekler:" listesiyle birleştir, tekrarları at */
        var em = note.match(/Eklenecekler:\s*([^.]*)/), have = em ? em[1].split(/\s*,\s*/).filter(Boolean) : [];
        un.forEach(function (t) { if (have.indexOf(t) < 0) have.push(t); });
        var part = 'Eklenecekler: ' + have.join(', ');
        if (em) return note.replace(/Eklenecekler:\s*[^.]*/, part);
        note = note.replace(/\s+$/, '');
        return note ? note.replace(/[.]?$/, '. ') + part : part;
      }
      if (m) nt = txt.replace(RE, '{{Geridön|' + merge(m[1] || '') + '}}');
      else if (/\{\{\s*Geridön/.test(txt)) { alert('{{Geridön}} etiketinin içinde şablon var; listeyi elle ekle:\n' + un.join(', ')); return; }
      else nt = '{{Geridön|' + merge('') + '}}\n' + txt;
      setText(nt);
      btn.textContent = 'Yazıldı'; btn.disabled = true;
    };
  }
  if (R.noTitle.length) log('<b>Oyun verisinde eşleşmeyen başlıklar</b>:<br>' + R.noTitle.map(esc).join('<br>'));
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));

  /* --- Saccharose kutusu (2.1): depoda olmayan karakterin replikleri --- */
  if (R.noTitle.length || R.missTx || combatMiss || R.flags.some(function (f) { return /oyun verisinde eşleşme yok/.test(f); }) || SV) {
    var sName = avatar.replace(/ /g, '_');
    log('<hr><b>Saccharose metni</b> — <a href="https://saccharose.wiki/genshin/character/VO/' + encodeURIComponent(sName) + '" target="_blank" rel="noopener">karakterin Saccharose VO sayfasını aç</a> (Interface Language: Turkish). '
      + '<i>Load → Load from story voice-overs</i> ile yükle, <i>Wikitext Editor</i>\'deki metnin tamamını kopyala; savaş replikleri için <i>Load from combat voice-overs</i> ile aynısını yap. İkisini art arda buraya yapıştırabilirsin; daha önce kaydedilenle birleştirilir.'
      + '<br><textarea id="ro-sacc" style="width:100%;height:90px;font:12px monospace;box-sizing:border-box"></textarea>'
      + '<br><button type="button" id="ro-sacc-go">Kaydet ve yeniden çalıştır</button>'
      + (SV ? ' <button type="button" id="ro-sacc-del">Kayıtlı metni sil</button> <span style="color:#777">Kayıtlı: ' + Object.keys(SV.p).filter(function (k) { return /_tx$/.test(k); }).length + ' satır</span>' : ''));
    document.getElementById('ro-sacc-go').onclick = async function () {
      var nv = parseSaccV(document.getElementById('ro-sacc').value);
      if (!Object.keys(nv.p).some(function (k) { return /_tx$/.test(k); })) { alert('Metinde "|… _tx = …" satırı bulunamadı. Saccharose\'un Wikitext Editor\'deki metnini kopyaladığından emin ol.'); return; }
      if (SV) { nv.p = Object.assign({}, SV.p, nv.p); nv.f = Object.assign({}, SV.f, nv.f); }
      await iset(SVKEY, { t: Date.now(), p: nv.p, f: nv.f }); setText(ORIG); P.remove(); rerun();
    };
    var sd = document.getElementById('ro-sacc-del'); if (sd) sd.onclick = async function () { await idel(SVKEY); setText(ORIG); P.remove(); rerun(); };
  }
  var b = log('<br><button id="ro-undo">Geri al</button> <button id="ro-diff">Değişiklikleri göster</button> <button id="ro-ref">Veriyi yenile</button>');
  document.getElementById('ro-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
  document.getElementById('ro-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
  document.getElementById('ro-ref').onclick = async function () { await gameData(true); await en2trMap(true); log('Veri yenilendi; aracı yeniden çalıştır.'); };
  window.replikOnariciRapor = R;
} catch (err) {
  log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err));
}
})();
