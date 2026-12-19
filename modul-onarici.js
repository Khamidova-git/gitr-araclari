/* GITR Onarıcı — Modül onarıcı (modul-onarici.js, sürüm 1.1, 2026-12-19)
 *  1.1: TR modüldeki değer oyundaki (TextMap) addan farklıysa oyundaki yazılır (Vaha Bahçesi Hatırası → Zarafeti); iki EN
 *       değere aynı Türkçe öğrenilmişse raporlanır; TR'de çevrilmemiş kalmış değer modüldeki Türkçesiyle yazılır (Brilliant
 *       Diamond → Elmas). TextMap düzeltmesi yalnız çok sözcüklü adlarda (Glory, Charity gibi seri adları karışır).
 *       TR'de aynı karakterin EN adlı eski kopyası (Raiden Shogun, Wanderer) TR adlı kaydı varsa silinir.
 *  S.S.S'deki "ilgili modülden Türkçe olarak eklenir" adımlarını yapar: TR veri modülünü EN vikideki karşılığına göre
 *  günceller. Sayfa onarıcı bu modül sayfalarında dosyayı vikiden yükler (Kullanıcı:Khamidova/modul-onarici.js);
 *  ayrı yer imi gerekmez.
 *
 * SAYFALAR
 *  - Modül:Weapon Ascensions and Stats/data, Modül:Character Ascensions and Stats/data, Modül:Talent Upgrade/data:
 *    EN tablo esas alınır (sıra, sayılar, yeni kayıtlar). Anahtarlar TR sayfa adlarıyla (Şogun Raiden, Avare, Gezgin;
 *    silahlarda Türkçe ad), malzeme ve diğer metin değerleri Türkçe.
 *  - Modül:Model Type/data: anahtarlar TR adla, değerler Türkçe (Orta Erkek…).
 *  - Modül:Character Roles/data, Modül:Card/characters: değerler TR'de de İngilizce; yalnız anahtarlar çevrilir.
 *  - Modül:Card/items, Modül:Card/weapons: Şablon:Card/testcases/Items ve …/Weapons sayfalarının ürettiği tablo
 *    düzenleme kutusuna konur (S.S.S'deki kopyala-yapıştır adımı).
 *
 * ÇEVİRİ
 *  - Önce TR modülün kendisinden öğrenilir: EN ve TR'de aynı kaydın değerleri sırayla eşlenir (Slime Condensate →
 *    Bodurlop Özü). Yeni değerler: Modül:Card/items (engname) > TR sayfa > Sözlük > TextMap. Bulunamayan İngilizce kalır.
 *    Aynı EN değerin modülde birden çok Türkçesi varsa kayıttaki kendi biçimi korunur; oyundaki (TextMap) biçimle
 *    çelişiyorsa oyundaki yazılır ve raporlanır (Toprak Hasar Bonusu → Toprak Hasarı Bonusu).
 *  - Anahtar: TR modülde aynı kayıt (TR sayfa adı, aynı ad ya da sayıları ve değerleri aynı tek kayıt) > TR sayfa >
 *    Sözlük > EN sayfanın Diğer diller tr alanı > TextMap. Silah modülünde anahtar her zaman TR sayfa adıdır (Weapon
 *    Infobox kaydı sayfa adıyla arar); TR'de başka adla duran kayıt sayfa adına çevrilir ve raporlanır.
 *  - TR'de olup EN'de olmayan kayıtlar silinmez; tablonun sonunda korunur (aynı karakterin EN adlı eski kopyası hariç:
 *    TR adlı kaydı varsa silinir). Card/characters'ta TR metni hiç değişmez (TR'ye özgü name/engname alanları var);
 *    yalnız eksik kayıtlar sona eklenir.
 *  - Malzeme alanlarındaki Türkçe ad Modül:Card/items'ta yoksa raporlanır (görseli çıkmaz; eşya sayfası açılıp
 *    Card/items yenilenmeli).
 *  - Düzenleme kutusuna yazar, kaydetmez.
 */
(async function () {
'use strict';
var TEST = window.MODUL_TEST || null;
var USER = mw.config.get('wgUserName') || 'Khamidova';
var SOZLUK = 'Kullanıcı:' + USER + '/Sözlük';
var TA = TEST ? null : document.getElementById('wpTextbox1');
var PAGE = TEST ? TEST.title : (mw.config.get('wgPageName') || '').replace(/_/g, ' ');
if (!TEST && !TA) { alert('Modül onarıcı: modülün düzenleme ekranında çalıştır.'); return; }
/* sayfa → çeviri biçimi. tr: değerler çevrilir; keep: yalnız anahtarlar; gen: testcases tablosu;
   pg: anahtar TR sayfa adı olmalı (Weapon Infobox kaydı sayfa adıyla arar); merge: TR metni korunur, yalnız eksik kayıtlar eklenir
   (Card/characters'ta TR'ye özgü name/engname alanları var) */
var KINDS = {
  'Weapon Ascensions and Stats/data': { v: 'tr', mat: /^(ascension|elite|common)$/, pg: true },
  'Character Ascensions and Stats/data': { v: 'tr', mat: /^(gem|boss|local|common)$/ },
  'Talent Upgrade/data': { v: 'tr', mat: /^(boss|common)$/ },
  'Model Type/data': { v: 'tr' },
  'Character Roles/data': { v: 'keep' },
  'Card/characters': { v: 'keep', merge: true },
  'Card/items': { gen: 'Şablon:Card/testcases/Items' },
  'Card/weapons': { gen: 'Şablon:Card/testcases/Weapons' }
};
var KEY = PAGE.replace(/^Modül:/, ''), KD = KINDS[KEY];
if (!KD) { alert('Modül onarıcı bu sayfayı tanımıyor: ' + PAGE); return; }

/* ---------- panel ---------- */
var old = document.getElementById('so-panel'); if (old) old.remove();
var P = document.createElement('div'); P.id = 'so-panel';
P.style.cssText = 'position:fixed;right:16px;bottom:16px;width:460px;max-height:72vh;overflow:auto;z-index:99999;background:#fff;color:#222;border:2px solid #6b4fd8;border-radius:8px;padding:10px 12px;font:13px/1.45 sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
P.innerHTML = '<b>Sayfa onarıcı · modül</b> <a href="#" id="so-x" style="float:right">kapat</a><div id="so-log"></div>';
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
async function wikitext(base, title) {
  var r = await api(base, { action: 'query', prop: 'revisions', rvprop: 'content|timestamp', rvslots: 'main', titles: title });
  var p = r.query && r.query.pages && r.query.pages[0];
  return p && p.revisions ? { c: p.revisions[0].slots.main.content, t: p.revisions[0].timestamp } : null;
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
    var r = await fetch(mw.util.getUrl(SOZLUK, { action: 'raw' })); if (!r.ok) return {};
    var g = {}; (await r.text()).split('\n').forEach(function (l) { if (/^\s*#/.test(l)) return; var m = l.match(/^(.+?) = (.+)$/); if (m) g[m[1].trim().toLowerCase()] = m[2].trim(); });
    return g;
  } catch (e) { return {}; }
}

/* ---------- Lua tablosu ---------- */
/* dizgeler (konum, tırnak, çözülmüş değer, süslü parantez derinliği, anahtar mı); yorumlar atlanır */
function lex(src) {
  var toks = [], i = 0, n = src.length, d = 0;
  while (i < n) {
    var c = src[i];
    if (c === '-' && src[i + 1] === '-') {
      var e = src.substr(i + 2, 2) === '[[' ? src.indexOf(']]', i + 4) : src.indexOf('\n', i);
      i = e < 0 ? n : e + (src.substr(i + 2, 2) === '[[' ? 2 : 0); continue;
    }
    if (c === '"' || c === "'") {
      var j = i + 1, v = '';
      while (j < n && src[j] !== c) { if (src[j] === '\\') { v += src[j + 1]; j += 2; continue; } v += src[j]; j++; }
      toks.push({ s: i, e: j + 1, q: c, v: v, d: d }); i = j + 1; continue;
    }
    if (c === '[' && src[i + 1] === '[') { var e2 = src.indexOf(']]', i + 2); i = e2 < 0 ? n : e2 + 2; continue; }
    if (c === '{') d++; else if (c === '}') d--;
    i++;
  }
  toks.forEach(function (t) {
    var a = t.s - 1; while (a >= 0 && /\s/.test(src[a])) a--;
    var b = t.e; while (b < n && /\s/.test(src[b])) b++;
    var b2 = b + 1; while (b2 < n && /\s/.test(src[b2])) b2++;
    t.key = src[a] === '[' && src[b] === ']' && src[b2] === '=';
  });
  return toks;
}
function enc(v, q) { return q + String(v).replace(/\\/g, '\\\\').split(q).join('\\' + q) + q; }
/* alan adı: değerden önceki en yakın  ['ad'] =  ya da  ad =  */
function fieldOf(src, t) {
  var w = src.slice(Math.max(0, t.s - 400), t.s), re = /(?:\[\s*['"]([^'"\]]+)['"]\s*\]|\b([A-Za-z_]\w*))\s*=/g, m, f = null;
  while ((m = re.exec(w))) f = m[1] || m[2];
  return f;
}
/* üst düzey kayıtlar: anahtar dizgesi, kayıt metni, değer dizgeleri */
function entries(src, toks) {
  var keys = toks.filter(function (t) { return t.key && t.d === 1; }), close = src.lastIndexOf('}');
  return keys.map(function (k, i) {
    var end = i + 1 < keys.length ? keys[i + 1].s - 1 : close;
    var raw = src.slice(k.s - 1, end).replace(/\s*(--[^\n]*\s*)*$/, '');
    var vals = toks.filter(function (t) { return t.s > k.e && t.s < end && !t.key; });
    return { k: k, key: k.v, s: k.s - 1, end: end, raw: raw, vals: vals };
  });
}
function norm(s) { return String(s).replace(/--[^\n]*/g, '').replace(/\s+/g, '').replace(/,$/, ''); }
function nums(s) { return (String(s).replace(/(['"])(?:\\.|(?!\1).)*\1/g, '').match(/\d+(?:\.\d+)?/g) || []).join(' '); }
function plainVal(v) { return !/[A-Za-zÀ-ɏ]/.test(v) || /^[\d.,%\s+b-]+$/.test(v); }

try {
  var text = getText(), ORIG = text;
  var R = { done: [], add: [], chg: [], eng: [], mat: [], trOnly: [], src: [], flags: [], fix: [], vars: [] };
  log('Tür: <b>modül</b> (' + esc(KEY) + ')');

  /* ---------- Card/items, Card/weapons: testcases tablosu ---------- */
  if (KD.gen) {
    var pr = await api(TRB, { action: 'parse', page: KD.gen, prop: 'text', disablelimitreport: '1' });
    var html = pr.parse && pr.parse.text;
    var dv = document.createElement('div'); dv.innerHTML = html || '';
    var cand = [].slice.call(dv.querySelectorAll('pre, textarea, code')).map(function (x) { return x.textContent; }).filter(function (x) { return /^\s*return\s*\{/.test(x); });
    if (!cand.length) { var all = dv.textContent, a = all.indexOf('return {'), b = all.lastIndexOf('}'); if (a >= 0 && b > a) cand = [all.slice(a, b + 1)]; }
    if (!cand.length) { log('<b style="color:#c00">' + esc(KD.gen) + ' sayfasının çıktısında tablo bulunamadı.</b> Değişiklik yapılmadı.'); finish(); return; }
    var nt = cand[0].replace(/\r/g, '').replace(/\s+$/, '') + '\n';
    var ka = entries(text, lex(text)).map(function (e) { return e.key; }), kb = entries(nt, lex(nt)).map(function (e) { return e.key; });
    var plus = kb.filter(function (x) { return ka.indexOf(x) < 0; }), minus = ka.filter(function (x) { return kb.indexOf(x) < 0; });
    setText(nt);
    log('<hr><b>' + esc(KD.gen) + '</b> tablosu kondu: ' + kb.length + ' kayıt (önce ' + ka.length + ').');
    if (plus.length) log('<b>Yeni (' + plus.length + ')</b>: ' + plus.map(esc).join(', '));
    if (minus.length) log('<b>Tablodan çıkan (' + minus.length + ')</b> — TR sayfası silinmiş, taşınmış ya da engname\'i kalkmış olabilir: ' + minus.map(esc).join(', '));
    if (nt === ORIG) log('<b style="color:#2f8f6f">Modül zaten güncel.</b>');
    log('<span style="color:#777">Tablo DPL önbelleğinden gelebilir; yeni açılan sayfalar görünmüyorsa testcases sayfasını boş düzenlemeyle yenileyip yeniden çalıştır.</span>');
    if (!TEST) { var sm = document.getElementById('wpSummary'); if (sm && !sm.value) sm.value = 'Sayfa onarıcı (modül): ' + KD.gen + ' tablosu'; }
    finish(); return;
  }

  /* ---------- veri modülleri ---------- */
  var EN = await wikitext(ENB, 'Module:' + KEY);
  if (!EN) { log('<b style="color:#c00">EN modül bulunamadı:</b> Module:' + esc(KEY)); finish(); return; }
  log('EN modül: <i>Module:' + esc(KEY) + '</i> · son değişiklik ' + esc(EN.t.slice(0, 10)));
  var M = await en2trMap(), GL = await glossary(), G = await iget('game');
  var CI = await wikitext(TRB, 'Modül:Card/items'), ITEMS = {}, ITEMK = {};
  if (CI) entries(CI.c, lex(CI.c)).forEach(function (e) { var m = e.raw.match(/engname\s*=\s*(['"])((?:\\.|(?!\1).)*)\1/); ITEMK[e.key] = 1; if (m) ITEMS[m[2].replace(/\\(.)/g, '$1')] = e.key; });
  function tmn(s) { var v = G && G.names && s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }
  var OL = {};
  function nameOf(s) { return M[s] || GL[s.toLowerCase()] || OL[s] || tmn(s) || null; }
  function srcOf(s) { return M[s] ? 'TR sayfası' : GL[s.toLowerCase()] ? 'Sözlük' : OL[s] ? 'EN sayfanın Diğer diller bölümü' : 'TextMap'; }

  var et = EN.c, etk = lex(et), EE = entries(et, etk);
  var ttk = lex(text), TE = entries(text, ttk), TK = {};
  TE.forEach(function (e) { if (!(e.key in TK)) TK[e.key] = e; });
  if (!EE.length || !TE.length) { log('<b style="color:#c00">Tablo okunamadı</b> (EN ' + EE.length + ', TR ' + TE.length + ' kayıt). Değişiklik yapılmadı.'); finish(); return; }

  /* 1) anahtar eşlemesi: TR sayfa adı ya da aynı ad TR modülde varsa o kayıt */
  var KM = {}, usedT = {};
  EE.forEach(function (e) {
    var c = [nameOf(e.key), e.key].filter(Boolean);
    for (var i = 0; i < c.length; i++) if (TK[c[i]] && !usedT[c[i]]) { KM[e.key] = c[i]; usedT[c[i]] = 1; return; }
  });
  /* 2) değer sözlüğü: eşleşen kayıtların değerleri sırayla */
  var VC = {};
  function learn() {
    EE.forEach(function (e) {
      var t = KM[e.key] && TK[KM[e.key]]; if (!t || t.vals.length !== e.vals.length) return;
      e.vals.forEach(function (v, i) { var a = v.v, b = t.vals[i].v; if (plainVal(a)) return; var o = VC[a] || (VC[a] = {}); o[b] = (o[b] || 0) + 1; });
    });
  }
  learn();
  /* modülde aynı EN değerin birden çok Türkçesi varsa: TextMap'teki (oyundaki) biçim aralarındaysa o, yoksa en sık olanı */
  var VFIX = {};
  function vlearn(a) {
    var o = VC[a]; if (!o) return null; var ks = Object.keys(o).sort(function (x, y) { return (x === a) - (y === a) || o[y] - o[x]; }), g = tmn(a);
    if (g && o[g]) return g;
    /* TR modüldeki karşılık oyundakinden farklıysa (ör. iki ayrı EN malzemeye aynı Türkçe yazılmış) oyundaki yazılır */
    /* yalnız çok sözcüklü adlarda: tek sözcüklü seri adları (Glory, Charity) TextMap'te başka metinlerle karışır */
    if (g && g !== a && a !== 'None' && /\S\s+\S/.test(a)) { if (!VFIX[a]) { VFIX[a] = 1; R.fix.push(ks.join(' / ') + ' → ' + g + ' (' + a + ', oyundaki ad)'); } return g; }
    return ks[0];
  }
  /* farklı EN değerlere aynı Türkçe öğrenilmişse raporla (TextMap'te yoksa elle düzeltilmeli) */
  (function () {
    var rev = {};
    Object.keys(VC).forEach(function (a) { var b = vlearn(a); if (b == null || plainVal(a)) return; (rev[b] = rev[b] || []).push(a); });
    Object.keys(rev).forEach(function (b) { if (rev[b].length > 1) R.flags.push('Aynı Türkçe ad birden çok EN değere yazılmış: ' + b + ' ← ' + rev[b].join(', ') + ' — oyundaki adlar denetlenmeli'); });
  })();
  var VAR = {};
  /* var olan kayıtta: TR'deki kendi değeri bu EN değerin bilinen bir Türkçesiyse korunur; oyundaki biçimle çelişiyorsa oyundaki yazılır */
  function vown(v, own) {
    var o = VC[v], best = vlearn(v); if (!o || own == null || own === best || !o[own]) return best;
    /* kayıt hâlâ İngilizceyse (çevrilmemiş kalmış) modüldeki Türkçe karşılık yazılır */
    if (own === v && best !== v) { R.fix.push(own + ' → ' + best + ' (çevrilmemiş kalmıştı)'); return best; }
    var g = tmn(v); if (g && g === best) { if (!VFIX[v]) R.fix.push(own + ' → ' + best + ' (' + v + ', oyundaki biçim)'); return best; }
    return own;
  }
  var SRC = {};
  function vtr(v) {
    if (plainVal(v) || KD.v === 'keep') return v;
    var l = vlearn(v); if (l != null) return l;
    var r = ITEMS[v] || nameOf(v);
    if (r) { if (!SRC[v]) { SRC[v] = 1; R.src.push(v + ' → ' + r + ' (' + (ITEMS[v] ? 'Card/items' : srcOf(v)) + ')'); } return r; }
    if (R.eng.indexOf(v) < 0) R.eng.push(v);
    return v;
  }
  /* 3) eşleşmeyen kayıtlar: sayıları ya da çevrilmiş değerleri aynı olan tek TR kaydı (TR'de adı farklı yazılmış olanlar) */
  var freeT = TE.filter(function (t) { return !usedT[t.key]; });
  EE.forEach(function (e) {
    if (KM[e.key]) return;
    var tv = e.vals.map(function (v) { return vtr(v.v); }).join('|'), ns = nums(e.raw);
    /* yalnız sayı içeren kayıtlarda: yalnız metin değerli kayıtlar (Model Type: 'Orta Erkek') çok kişide aynıdır */
    var hit = !ns ? [] : freeT.filter(function (t) { return !usedT[t.key] && nums(t.raw) === ns && t.vals.map(function (v) { return v.v; }).join('|') === tv; });
    if (hit.length === 1) { KM[e.key] = hit[0].key; usedT[hit[0].key] = 1; }
  });
  /* TR adı hiçbir yerde olmayanlar: EN sayfanın {{Other Languages}} tr alanı (silahlarda 1_tr) */
  var need = [];
  EE.forEach(function (e) { if (!KM[e.key] && !nameOf(e.key)) need.push(e.key); e.vals.forEach(function (v) { if (KD.v === 'tr' && !plainVal(v.v) && vlearn(v.v) == null && !ITEMS[v.v] && !nameOf(v.v) && need.indexOf(v.v) < 0) need.push(v.v); }); });
  if (need.length) {
    var s1 = log('Diğer diller okunuyor (' + need.length + ' EN sayfa)…');
    for (var ni = 0; ni < need.length; ni += 50) {
      var rq = await api(ENB, { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: need.slice(ni, ni + 50).join('|'), redirects: '1' });
      var rd = {}; ((rq.query && rq.query.redirects) || []).forEach(function (x) { rd[x.to] = x.from; });
      var nn = {}; ((rq.query && rq.query.normalized) || []).forEach(function (x) { nn[x.to] = x.from; });
      ((rq.query && rq.query.pages) || []).forEach(function (p) {
        if (!p.revisions) return; var k0 = rd[p.title] || p.title; k0 = nn[k0] || k0;
        var m = p.revisions[0].slots.main.content.match(/^[ \t]*\|[ \t]*(?:1_)?tr[ \t]*=[ \t]*(.*)$/m);
        var v0 = m ? m[1].replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '').replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/\{\{[^{}]*\}\}/g, '').replace(/'''?/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\s+/g, ' ').trim() : '';
        if (v0) OL[k0] = v0;
      });
    }
    s1.innerHTML += ' ' + Object.keys(OL).length + ' Türkçe ad.';
  }
  R.eng = []; SRC = {}; R.src = []; VC = {}; learn();
  /* yazılacak anahtar: TR sayfa adı (şablonlar sayfa adıyla arar) > TR modüldeki anahtar > Sözlük / Diğer diller / TextMap > EN */
  var OK = {};
  EE.forEach(function (e) {
    var tk = KM[e.key], pg = M[e.key];
    if (tk && pg && tk !== pg && KD.pg) { OK[e.key] = pg; R.flags.push('"' + e.key + '": TR modüldeki anahtar "' + tk + '", TR sayfa adı "' + pg + '"; sayfa adı yazıldı (şablon kaydı sayfa adıyla arar).'); }
    else if (tk) OK[e.key] = tk;
  });

  /* 4) EN metni çevrilerek kurulur */
  Object.keys(VC).forEach(function (a) { var ks = Object.keys(VC[a]); if (ks.length > 1) VAR[a] = ks.map(function (k) { return k + ' (' + VC[a][k] + ')'; }).join(', '); });
  var OWN = new Map();
  EE.forEach(function (e) { var t = KM[e.key] && TK[KM[e.key]]; if (t && t.vals.length === e.vals.length) e.vals.forEach(function (v, i) { OWN.set(v, t.vals[i].v); }); });
  var parts = [], pos = 0, ki = {}, OUTK = {};
  EE.forEach(function (e) { if (OK[e.key]) OUTK[OK[e.key]] = 1; });
  EE.forEach(function (e) { ki[e.k.s] = e; });
  etk.forEach(function (t) {
    var nv = null;
    if (t.key && t.d === 1) {
      var e = ki[t.s], tk = OK[e.key];
      if (!tk) {
        tk = nameOf(e.key) || e.key;
        /* TR modülde bu ailenin EN biçimi kullanılıyorsa (Traveler (Anemo)…) yeni kayıt da öyle yazılır */
        var pre = e.key.replace(/\s*\(.*$/, '');
        if (tk !== e.key && /\(/.test(e.key) && Object.keys(TK).some(function (x) { return x.indexOf(pre + ' (') === 0; })) tk = e.key;
        /* çevrilen ad başka bir kayıtta zaten varsa (Mizuki → Yumemizuki Mizuki) EN ad kalır */
        if (tk !== e.key && (TK[tk] || OUTK[tk])) { R.flags.push('"' + e.key + '" için bulunan TR ad "' + tk + '" modülde başka bir kayıtta var; EN adla eklendi.'); tk = e.key; }
        R.add.push(e.key === tk ? e.key + (nameOf(e.key) ? ' (TR modüldeki yazımla, EN adla)' : ' (TR adı bulunamadı, EN adla)') : e.key + ' → ' + tk + (M[e.key] ? '' : ' (' + srcOf(e.key) + ')')); }
      OUTK[tk] = 1; nv = tk;
    } else if (!t.key) nv = OWN.has(t) && KD.v === 'tr' && !plainVal(t.v) ? vown(t.v, OWN.get(t)) : vtr(t.v);
    if (nv == null || nv === t.v) return;
    parts.push(et.slice(pos, t.s), enc(nv, t.q)); pos = t.e;
  });
  parts.push(et.slice(pos));
  var out = parts.join('');

  /* 5) değişen kayıtlar, malzeme denetimi, TR'ye özgü kayıtlar */
  var OE = entries(out, lex(out));
  OE.forEach(function (o, i) {
    var e = EE[i], tk = KM[e.key], t = tk && TK[tk];
    if (t && norm(t.raw) !== norm(o.raw)) {
      var ns0 = nums(t.raw), ns1 = nums(o.raw), why = [];
      if (ns0 !== ns1) why.push('sayılar');
      if (t.vals.map(function (v) { return v.v; }).join('|') !== o.vals.map(function (v) { return v.v; }).join('|')) why.push('değerler');
      R.chg.push(o.key + (why.length ? ' (' + why.join(', ') + ')' : ' (biçim)'));
    }
    if (KD.mat) o.vals.forEach(function (v) { var f = fieldOf(out, v); if (f && KD.mat.test(f) && !plainVal(v.v) && v.v !== 'None' && !ITEMK[v.v] && R.mat.indexOf(v.v) < 0) R.mat.push(v.v); });
  });
  var extra = TE.filter(function (t) { return !usedT[t.key]; });
  /* TR'de hem EN hem TR adla duran karakterin EN adlı eski kopyası (Raiden Shogun / Şogun Raiden, Wanderer / Avare):
     şablonlar TR sayfa adıyla aradığından kullanılmaz; TR adlı kayıt çıktıda varsa silinir */
  R.dup = [];
  extra = extra.filter(function (t) {
    var tr = M[t.key];
    if (!KD.merge && tr && tr !== t.key && OUTK[tr]) { R.dup.push(t.key + ' (' + tr + ' kaydı var)'); return false; }
    return true;
  });
  if (extra.length) {
    var cl = out.lastIndexOf('}'), before = out.slice(0, cl).replace(/\s*$/, ''), ind = (out.match(/\n([ \t]+)\[/) || [, '\t'])[1];
    if (!/,$/.test(before)) before += ',';
    out = before + '\n' + ind + "-- TR'ye özgü kayıtlar (EN modülde yok)\n" + extra.map(function (t) { return ind + t.raw.trim().replace(/,?$/, ','); }).join('\n') + '\n' + out.slice(cl);
    R.trOnly = extra.map(function (t) { return t.key; });
  }
  if (KD.merge) {
    /* TR metni olduğu gibi kalır; EN'de olup TR'de olmayan kayıtlar sona eklenir */
    var add = OE.filter(function (o, i) { return !KM[EE[i].key]; });
    out = ORIG;
    if (add.length) {
      var cl2 = out.lastIndexOf('}'), bf = out.slice(0, cl2).replace(/\s*$/, ''), ind2 = (out.match(/\n([ \t]+)\[/) || [, '\t'])[1];
      if (!/,$/.test(bf)) bf += ',';
      out = bf + '\n' + ind2 + '-- EN modülden eklenenler\n' + add.map(function (o) { return ind2 + o.raw.trim().replace(/,?$/, ','); }).join('\n') + '\n' + out.slice(cl2);
    }
    R.chg = []; R.trOnly = [];
  }
  if (!/\n$/.test(out)) out += '\n';
  setText(out);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (modül): EN modülle eşitleme'; }

  /* ---------- rapor ---------- */
  var nChg = R.chg.filter(function (x) { return !/\(biçim\)$/.test(x); });
  if (norm(out) === norm(ORIG)) log('<hr><b style="color:#2f8f6f">Modül EN ile zaten güncel' + (out === ORIG ? '' : '; yalnız biçim farkı var') + '.</b>');
  log('<hr><b>Kayıtlar:</b> EN ' + EE.length + ' · TR ' + TE.length + ' · eklenen ' + R.add.length + ' · içeriği değişen ' + nChg.length + (R.chg.length > nChg.length ? ' · yalnız biçimi değişen ' + (R.chg.length - nChg.length) : ''));
  if (R.add.length) log('<b>Eklenen kayıtlar (' + R.add.length + ')</b>:<br>' + R.add.map(esc).join('<br>'));
  if (nChg.length) log('<b>İçeriği değişen kayıtlar (' + nChg.length + ')</b> — EN\'ye göre:<br>' + nChg.map(esc).join('<br>'));
  if (R.src.length) log('<b>Modülde örneği olmayan yeni değerler (' + R.src.length + ')</b> — kaynağıyla, denetle:<br>' + R.src.map(esc).join('<br>'));
  if (R.eng.length) log('<b>Türkçesi bulunamayan değerler (' + R.eng.length + ')</b> — İngilizce kaldı, Sözlük\'e eklenmeli:<br>' + R.eng.map(esc).join('<br>'));
  if (R.mat.length) log('<details><summary><b>Modül:Card/items\'ta olmayan malzemeler (' + R.mat.length + ')</b> — görseli çıkmaz; eşya sayfası engname ile açılıp Card/items yenilenmeli</summary>' + R.mat.map(esc).join('<br>') + '</details>');
  if (R.dup && R.dup.length) log('<b>Silinen eski kopyalar (' + R.dup.length + ')</b> — EN adla duran yinelenen kayıtlar; şablonlar TR sayfa adıyla arar: ' + R.dup.map(esc).join(', '));
  if (R.trOnly.length) log('<b>TR\'ye özgü kayıtlar korundu (' + R.trOnly.length + ')</b> — EN\'de karşılığı bulunamadı, tablonun sonunda: ' + R.trOnly.map(esc).join(', '));
  R.fix = R.fix.filter(function (x, i) { return R.fix.indexOf(x) === i; });
  if (R.fix.length) log('<b>Oyundaki biçime göre düzeltilen değerler (' + R.fix.length + ')</b>:<br>' + R.fix.map(esc).join('<br>'));
  R.vars = Object.keys(VAR).map(function (a) { return a + ': ' + VAR[a]; });
  if (R.vars.length) log('<details><summary><b>Modülde birden çok Türkçesi olan değerler (' + R.vars.length + ')</b> — kayıtlardaki kendi biçimleri korundu, yeni kayıtlara ilki (oyundaki ya da en sık) yazıldı</summary>' + R.vars.map(esc).join('<br>') + '</details>');
  if (R.flags.length) log('<b>Notlar</b>:<br>' + R.flags.map(esc).join('<br>'));
  if (!G || !G.names) log('<span style="color:#a60">TextMap ad önbelleği yok; bir kez silah ya da konaklama sayfasında sayfa onarıcıyı çalıştırırsan yeni adlar TextMap\'ten de çözülür.</span>');
  finish();
} catch (err) {
  log('<b style="color:#c00">Hata:</b> ' + esc(err && err.stack || err));
  if (TEST) TEST.err = String(err && err.stack || err);
}
function finish() {
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
  }
  window.modulOnariciRapor = R;
  if (TEST) { TEST.R = R; TEST.log = LOG.innerText; }
}
})();
