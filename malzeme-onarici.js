/* GITR Onarıcı — gelişim malzemesi modülü (sürüm 1.13.1, 2026-12-25)
 *  1.13.1: İngilizce kalmış TR açıklamadaki [[Volkodlak|us]] bağlantısı yeni metne taşınırken "us" sözcük ortasında aranıyordu
 *          (kon[[Volkodlak|us]]unda). İngilizce değerden artık bağlantı taşınmaz, yalnız sözcük başında aranır, ek bağlantıya katılır;
 *          sayfaya bu hatayla kaydedilmiş bağlantılar onarılır. EN "us/our" bağlantısı "biz" adılına konur (raporda denetlenir).
 *  1.13: Yöresel ürünler (EN: type = Local Specialty (Bölge), group = Local Specialties, invCategory = Materials) de onarılır:
 *        infobox değerleri (Mondstadt Yöresel Ürünleri, Yöresel Ürünler, Malzemeler), giriş cümlesi ve kaynak kalıpları (Found in …,
 *        [[Gardening]] with …), {{Material Navbox}}, Bahçıvanlık/Galeri/Açıklamalar başlıkları.
 *  1.12.3: "Hedefi belli ama metinde bulunamadı" listesi sayfa onarıcıdaki gibi: konum (alan · satır) bağlantısı + "Seçimi bağla".
 *          1.12'de modül ayrılırken bu liste düz metin kalmıştı.
 *  Sayfa onarıcı (Kullanıcı:Khamidova/sayfa-onarici.js) {{Item Infobox}} sayfalarında ve boş sayfalarda bu dosyayı vikiden
 *  okuyup çalıştırır; tek başına çalışmaz. Ortak yardımcılar ve önbellek ana dosyadan window.GITR_SO ile gelir.
 *  Ana dosya 1.12'de 205 KB'a çıkınca Fandom kaydı zaman aşımına düşürdü (500/504); bu bölüm bu yüzden ayrı sayfada.
 *
 * KURULUM: Bu dosyanın tamamını vikide  Kullanıcı:Khamidova/malzeme-onarici.js  sayfasına yapıştır.
 * Ne yaptığı: claude/sayfa-onarici-notu.md, "1.12 — gelişim malzemeleri".
 */
(function (S) {
'use strict';
if (!S) { alert('GITR Onarıcı: malzeme-onarici.js yalnız Sayfa onarıcı üzerinden çalışır.'); return; }
  var TEST = S.TEST, PAGE = S.PAGE, P = S.P, getText = S.getText, setText = S.setText, log = S.log, esc = S.esc, rerun = S.rerun, iget = S.iget,
    iset = S.iset, idel = S.idel, norm = S.norm, gameData = S.gameData, itemData = S.itemData, api = S.api, TRB = S.TRB, ENB = S.ENB,
    wikitexts = S.wikitexts, embedded = S.embedded, en2trMap = S.en2trMap, ucf = S.ucf, lowTR = S.lowTR, sameFirst = S.sameFirst, genSuf = S.genSuf,
    copula = S.copula, gclean = S.gclean, plain = S.plain, isEng = S.isEng, engLine = S.engLine, isMark = S.isMark, findTpl = S.findTpl,
    params = S.params, pget = S.pget, phas = S.phas, tplOut = S.tplOut, parse = S.parse, HEAD = S.HEAD, sozlukCase = S.sozlukCase;

/* ---------- Gelişim malzemeleri (1.12) ---------- */
/* {{Item Infobox}} + EN envanter kategorisi "Character Development Items" (EN'de 487 sayfa; TR'de 277'si var, 19 Ara).
   Başlıklar Sayfa Kılavuzları'ndaki "Malzeme sayfaları kılavuzu"na göre. Infobox tür/grup değerleri, kaynak metinleri ve video
   altyazıları vikideki TR malzeme sayfalarından öğrenilir (sayfaMat, 1 gün); ad ve açıklama oyun verisinden (MaterialExcelConfigData). */
var MHEAD = { 'How to Obtain': 'Nasıl elde edilir', 'Drops': 'Düşenler', 'Dropped By': 'Nelerden düşer', 'Alchemy': 'Simya', 'Crafting': 'Üretim',
  'Usage': 'Kullanım', 'Craft': 'Üretim', 'Ascension': 'Yükseltme', 'Talent Leveling': 'Yetenek seviyesi yükseltme',
  'Craft Usage': 'Üretim kullanımı', 'Ascension Usage': 'Yükseltme kullanımı', 'Talent Leveling Usage': 'Yetenek seviyesi kullanımı',
  'Shop Availability': 'Dükkân', 'Shop': 'Dükkân', 'Shop Usage': 'Dükkân kullanımı', 'Mail': 'Postalar', 'Description': 'Açıklama',
  'Currently Obtainable': 'Mevcut elde edilebilirler', 'Upcoming': 'Gelecek', 'Previously Obtainable': 'Önceki elde edilebilirler',
  'Video Guides': 'Video rehberler', 'Trivia': 'Eğlenceli bilgiler', 'Etymology': 'Etimoloji', 'Notes': 'Notlar', 'Gameplay Notes': 'Oynanış notları',
  'References': 'Kaynakça', 'Other Languages': 'Diğer diller', 'Change History': 'Güncelleme geçmişi', 'Navigation': 'Gezinti',
  /* 1.13: yöresel ürünler */
  'Gardening': 'Bahçıvanlık', 'Gallery': 'Galeri', 'Descriptions': 'Açıklamalar', 'Other Usages': 'Diğer kullanımlar' };
/* TR sayfalarda görülen başlıklar → EN anahtar (eski düzen: Nasıl elde edilir > Düşenler, Kullanım > Üretim …) */
var MALIAS = { 'Nasıl elde edilir': 'How to Obtain', 'Düşenler': 'Drops', 'Kimlerden düşer': 'Dropped By', 'Nelerden düşer': 'Dropped By', 'Simya': 'Alchemy',
  'Üretim': 'Craft', 'Kullanım': 'Usage', 'Kullanımlar': 'Usage', 'Yükseltme': 'Ascension', 'Yetenek seviyesi yükseltme': 'Talent Leveling',
  'Yetenek seviye atlatma': 'Talent Leveling', 'Yetenek Seviye Atlatma': 'Talent Leveling', 'Yetenek seviye yükseltme': 'Talent Leveling',
  'Üretim kullanımı': 'Craft Usage', 'Yapım kullanımı': 'Craft Usage', 'Yükseltme kullanımı': 'Ascension Usage', 'Yetenek seviyesi kullanımı': 'Talent Leveling Usage',
  'Mağaza uygunluğu': 'Shop Availability', 'Dükkân': 'Shop Availability', 'Dükkan': 'Shop Availability', 'Postalar': 'Mail', 'Açıklama': 'Description',
  'Mevcut elde edilebilirler': 'Currently Obtainable', 'Gelecek': 'Upcoming', 'Önceki elde edilebilirler': 'Previously Obtainable',
  'Video rehberler': 'Video Guides', 'Video anlatımlar': 'Video Guides', 'Eğlenceli bilgiler': 'Trivia', 'Etimoloji': 'Etymology', 'Notlar': 'Notes',
  'Oynanış notları': 'Gameplay Notes', 'Kaynakça': 'References', 'Kaynaklar': 'References', 'Diğer diller': 'Other Languages',
  'Güncelleme geçmişi': 'Change History', 'Gezinti': 'Navigation',
  'Mağaza': 'Shop Availability', 'Bahçıvanlık': 'Gardening', 'Galeri': 'Gallery', 'Mağaza kullanımı': 'Shop Usage', 'Dükkân kullanımı': 'Shop Usage',
  'Dükkan kullanımı': 'Shop Usage', 'Açıklamalar': 'Descriptions', 'Diğer kullanımlar': 'Other Usages' };
/* EN'nin eski ve yeni düzeni aynı bölüme çıkar (Usage > Craft = Craft Usage) */
var MCANON = { 'Usage>Craft': 'Craft Usage', 'Usage>Ascension': 'Ascension Usage', 'Usage>Talent Leveling': 'Talent Leveling Usage',
  'How to Obtain>Drops': 'Dropped By', 'How to Obtain>Dropped By': 'Dropped By', 'How to Obtain>Alchemy': 'Alchemy', 'How to Obtain>Crafting': 'Alchemy',
  'How to Obtain>Mail': 'Mail', 'How to Obtain>Shop Availability': 'Shop Availability', 'How to Obtain>Shop': 'Shop Availability',
  /* TR'de ikinci düzeyde açılmış alt başlıklar (==Düşenler==, ==Üretim==, ==Yükseltme==) */
  'Drops': 'Dropped By', 'Craft': 'Craft Usage', 'Ascension': 'Ascension Usage', 'Talent Leveling': 'Talent Leveling Usage' };
/* Item Infobox değerleri (kategori adları; Development Item Navbox'ın DPL kategorileriyle aynı) — vikiden öğrenilenler önce gelir */
var MVAL = { 'Character Development Items': 'Karakter Gelişimi Eşyaları', 'Character and Weapon Enhancement Materials': 'Karakter ve Silah Geliştirme Malzemeleri',
  'Character Level-Up Materials': 'Karakter Seviyesi Yükseltme Malzemeleri', 'Character Ascension Materials': 'Karakter Yükseltme Malzemeleri',
  'Character Talent Materials': 'Karakter Yeteneği Malzemeleri', 'Weapon Ascension Materials': 'Silah Yükseltme Malzemeleri', 'Refinement Materials': 'Saflaştırma Malzemeleri',
  'Character EXP Materials': 'Karakter TP Malzemeleri', 'Normal Boss Drops': 'Sıradan Boss Ödülleri', 'Weekly Boss Drops': 'Haftalık Boss Ödülleri',
  'General Enemy Drops': 'Sıradan Düşman Ödülleri', 'Elite Enemy Drops': 'Seçkin Düşman Ödülleri', 'Ascension Gems': 'Yükseltme Mücevherleri', 'Talent Books': 'Yetenek Kitapları',
  /* 1.13: yöresel ürünler (Şablon:Material Navbox'ın DPL kategorileri "<Bölge> Yöresel Ürünleri") */
  'Materials': 'Malzemeler', 'Local Specialties': 'Yöresel Ürünler' };
/* Şablon:Material Navbox'ın TR anahtarları */
var MNAV2 = { 'Local Specialties': 'Yöresel Ürünler' };
/* yöresel ürünlerde "X, Bölge" yer adı kalıbı için */
var REG = ['Mondstadt', 'Liyue', 'Inazuma', 'Sumeru', 'Fontaine', 'Natlan', 'Nod-Krai', 'Snezhnaya'];
/* Şablon:Development Item Navbox'ın TR anahtarları */
var MNAV = { 'Character and Weapon Enhancement Materials': 'Karakter ve Silah Geliştirme Malzemeleri', 'Character Level-Up Materials': 'Karakter Seviyesi Yükseltme Malzemeleri',
  'Character Ascension Materials': 'Karakter Yükseltme Malzemeleri', 'Character Talent Materials': 'Karakter Yeteneği Malzemeleri', 'Weapon Materials': 'Silah Malzemeleri' };
/* giriş cümlesindeki tür bağlantıları (TR sayfa eşlemesinde yoksa) */
var MTP = { 'Character and Weapon Enhancement Material': 'Karakter ve Silah Geliştirme Malzemesi', 'Character Level-Up Material': 'Karakter Seviyesi Yükseltme Malzemesi',
  'Character Ascension Material': 'Karakter Yükseltme Malzemesi', 'Character Talent Material': 'Karakter Yeteneği Malzemesi', 'Talent Level-Up Material': 'Karakter Yeteneği Malzemesi',
  'Weapon Ascension Material': 'Silah Yükseltme Malzemesi', 'Refinement Material': 'Saflaştırma Malzemesi', 'Character EXP Material': 'Karakter TP Malzemesi',
  'Weapon Enhancement Material': 'Silah Geliştirme Malzemesi', 'Local Specialty': 'Yöresel Ürün' };
var DAY = { Monday: 'Pazartesi', Tuesday: 'Salı', Wednesday: 'Çarşamba', Thursday: 'Perşembe', Friday: 'Cuma', Saturday: 'Cumartesi', Sunday: 'Pazar' };
/* ayrılma eki: Kanyon → dan, Kulesi → nden, Bodurloplar → dan, Boss → tan (kesme işareti ayrıca) */
function ablSuf(w) {
  var lw = lowTR(String(w).trim()), v = (lw.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0], back = /[aıou]/.test(v), vEnd = /[aeıioöuü]$/.test(lw);
  var n = vEnd && /\s/.test(lw) && /[ıiuü]$/.test(lw) ? 'n' : '';
  return n + (!vEnd && /[çfhkpsşt]$/.test(lw) ? 't' : 'd') + (back ? 'an' : 'en');
}
/* bulunma eki: Mondstadt → ta, Liyue → de, Nod-Krai → da ("kray"), Yıldızkapan Uçurumu → nda (kesme işareti ayrıca) */
function locSuf(w) {
  var lw = lowTR(String(w).trim()), v = /ai$/.test(lw) ? 'a' : (lw.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0], back = /[aıou]/.test(v), vEnd = /[aeıioöuü]$/.test(lw);
  var n = vEnd && /\s/.test(lw) && /[ıiuü]$/.test(lw) ? 'n' : '';
  return n + (!vEnd && /[çfhkpsşt]$/.test(lw) ? 't' : 'd') + (back ? 'a' : 'e');
}
/* iyelik eki (3. tekil): Ürün → Ürünü, Kapı → Kapısı */
function poss3(w) { var lw = lowTR(w), v = (lw.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0], h = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[v]; return w + (/[aeıioöuü]$/.test(lw) ? 's' : '') + h; }
/* ilgi eki, cins ad (kesmesiz): karakter → in, silah → ın */
function genC(w) { var lw = lowTR(w), v = (lw.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0]; return (/[aeıioöuü]$/.test(lw) ? 'n' : '') + { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v]; }
async function learnMat(force) {
  var d = await iget('sayfaMat');
  if (d && d.v === 2 && !force && Date.now() - d.t < 864e5) return d;
  var s = log('Vikideki malzeme sayfalarından karşılıklar toplanıyor…');
  var titles = await embedded(TRB, 'Şablon:Item Infobox'), trT = await wikitexts(TRB, titles), pairs = [];
  for (var k in trT) { var t = trT[k]; if (!/\|\s*invCategory\s*=\s*Karakter Geli/.test(t) && !/\|\s*type\s*=\s*[^\n|]*Yöresel Ürün/.test(t)) continue; var m = t.match(/\[\[en:([^\]]+)\]\]/) || t.match(/\|\s*engname\s*=\s*([^\n|]+)/); if (m) pairs.push([t, m[1].trim()]); }
  var enT = await wikitexts(ENB, pairs.map(function (p) { return p[1]; }));
  var prm = {}, src = {}, cap = {};
  function add(o, a, b) { if (a == null || b == null) return; a = a.trim(); b = b.trim(); if (!a || !b || a === b) return; var x = o[a] || (o[a] = {}); x[b] = (x[b] || 0) + 1; }
  function evt(t) { var o = {}, re = /\|\s*video(\d+)\s*=\s*(\S+)[\s\S]*?\|\s*caption\1\s*=\s*([^\n]*)/g, m; while ((m = re.exec(t))) o[m[2]] = m[3].trim(); return o; }
  pairs.forEach(function (p) {
    var et = enT[p[1]]; if (!et) return;
    var ia = findTpl(et, 'Item Infobox'), ib = findTpl(p[0], 'Item Infobox');
    if (ia && ib) {
      var pb = params(ib.t);
      params(ia.t).forEach(function (x) {
        var tv = pget(pb, x.k);
        if (/^(type|group\d?|invCategory)$/.test(x.k)) add(prm, x.v, tv);
        else if (/^source[\d.]+$/.test(x.k) && tv && tv.trim() !== x.v.trim() && !/^\s*\[\[[^\]]*\]\]\s*$/.test(x.v)) add(src, x.v, tv);
      });
    }
    var ea = evt(et), eb = evt(p[0]); for (var u in ea) if (eb[u] && /[çğıöşüÇĞİÖŞÜ]/.test(eb[u])) add(cap, ea[u], eb[u]);
  });
  function best(o) { var r = {}; for (var a in o) { var e = Object.keys(o[a]).sort(function (x, y) { return o[a][y] - o[a][x]; }); if (e[0]) r[a] = e[0]; } return r; }
  d = { t: Date.now(), v: 2, prm: best(prm), src: best(src), cap: best(cap) };
  await iset('sayfaMat', d); s.innerHTML += ' ' + pairs.length + ' sayfa.';
  return d;
}
/* boş sayfada EN'si malzeme değilse false döner (sonra dilek onarıcı denenir) */
async function malzeme() {
  var text = getText(), ORIG = text, EMPTY = !text.trim();
  var R = { done: [], eng: [], unresolved: {}, flags: [], moved: [], nolink: [] };
  var M = await en2trMap(false), ID = await itemData(false);
  var MI = {}, TI = {}, id0;
  for (id0 in ID.mat) { MI[ID.mat[id0].en.toLowerCase()] = id0; if (ID.mat[id0].tr) TI[lowTR(ID.mat[id0].tr)] = id0; }
  /* --- EN sayfa: engname > [[en:]] > dil bağlantısı > TR sayfa eşlemesi > oyundaki TR ad > aynı ad --- */
  var enTitle = ((text.match(/\|\s*engname\s*=\s*([^\n|]+)/) || [])[1] || (text.match(/\[\[en:([^\]]+)\]\]/) || [])[1] || '').trim();
  if (!enTitle && !EMPTY) { var ll = await api(TRB, { action: 'query', prop: 'langlinks', lllang: 'en', titles: PAGE }); var lp = ll.query && ll.query.pages && ll.query.pages[0]; enTitle = lp && lp.langlinks ? lp.langlinks[0].title : ''; }
  if (!enTitle) { for (var k0 in M) if (M[k0] === PAGE) { enTitle = k0; break; } }
  if (!enTitle && TI[lowTR(PAGE)]) enTitle = ID.mat[TI[lowTR(PAGE)]].en;
  /* 1.13: depoda olmayan yeni eşyalar (7.x yöresel ürünleri) için Sözlük'teki karşılık */
  if (!enTitle) { var SZ0 = await sozlukCase(); for (var k2 in SZ0) if (SZ0[k2] === PAGE) { enTitle = k2; break; } }
  if (!enTitle) enTitle = PAGE;
  var er = await api(ENB, { action: 'query', prop: 'revisions|langlinks', lllimit: '50', rvprop: 'content', rvslots: 'main', titles: enTitle, redirects: '1' });
  var ep = er.query.pages[0];
  if (ep.missing) { if (EMPTY) return false; log('<b style="color:#c00">EN sayfa bulunamadı:</b> ' + esc(enTitle) + '. Sayfaya <code>|engname = …</code> ya da <code>[[en:…]]</code> ekleyip yeniden çalıştır.'); return true; }
  enTitle = ep.title;
  var enText = ep.revisions[0].slots.main.content, IBE = findTpl(enText, 'Item Infobox');
  if (!IBE) { if (EMPTY) return false; log('<b style="color:#a60">EN sayfada {{Item Infobox}} yok:</b> ' + esc(enTitle)); return true; }
  var PE = params(IBE.t), inv = (pget(PE, 'invCategory') || '').trim();
  /* 1.13: yöresel ürünler (bazı EN sayfalarında invCategory yok; type/group yeter) */
  var LS = /^Local Specialty\b/.test((pget(PE, 'type') || '').trim()) || (pget(PE, 'group') || '').trim() === 'Local Specialties';
  var KIND = LS ? 'yöresel ürün' : 'gelişim malzemesi';
  log('EN sayfa: <i>' + esc(enTitle) + '</i> · tür: <b>' + KIND + '</b>');
  if (inv !== 'Character Development Items' && !LS) { log('<b style="color:#a60">Bu eşya bir gelişim malzemesi ya da yöresel ürün değil</b> (EN envanter kategorisi: ' + esc(inv || 'yok') + '). Araç şimdilik yalnız Karakter Gelişimi Eşyaları\'nı ve yöresel ürünleri onarır.'); return true; }

  var G = await gameData(false), SZ = await sozlukCase(), SZL = {}, MM = await learnMat(false), k1;
  S.clearTM();
  for (k1 in SZ) SZL[k1.toLowerCase()] = SZ[k1];
  /* EN bağlantı hedeflerinin yönlendirmeleri (Slimes → Slime …) */
  var canon = {}, allT = [];
  (enText.match(/\[\[:?([^\]|#]+)/g) || []).forEach(function (x) { var t = ucf(x.replace(/^\[\[:?/, '').trim()); if (!/^(File|Category|Image|[a-z-]{2,5}):/i.test(t) && allT.indexOf(t) < 0) allT.push(t); });
  for (var ci = 0; ci < allT.length; ci += 50) {
    var rr = await api(ENB, { action: 'query', titles: allT.slice(ci, ci + 50).join('|'), redirects: '1' });
    var nm0 = {}; ((rr.query && rr.query.normalized) || []).forEach(function (x) { nm0[x.to] = x.from; });
    ((rr.query && rr.query.redirects) || []).forEach(function (x) { canon[nm0[x.from] || x.from] = x.to.split('#')[0]; });
  }
  function tmn(s) { var v = s ? G.names[s.toLowerCase()] : null; return v && !/[{<]|^#/.test(v) ? v : null; }
  function one(t) { if (!t) return null; var l = t.toLowerCase(); return M[t] || SZ[t] || SZL[l] || (MI[l] && ID.mat[MI[l]].tr) || tmn(t) || null; }
  function target(t) {
    t = ucf(String(t || '').replace(/_/g, ' ').trim()); if (!t) return null;
    var c = canon[t] || t, r = one(t) || one(c); if (r) return r;
    var q = c.match(/^(.+?)\s*\([^)]*\)$/); return q ? one(q[1]) : null;
  }
  function isEngish(v) { return /[a-z]/i.test(v) && !/[çğıöşüİ]/.test(v); }
  function noTpl(s) { var p; do { p = s; s = s.replace(/\{\{[^{}]*\}\}/g, ' '); } while (s !== p); return s; }
  function inLink(s, i) { return s.lastIndexOf('[[', i) > s.lastIndexOf(']]', i); }

  /* --- oyun kaydı --- */
  var IBT = findTpl(text, 'Item Infobox'), PT = IBT ? params(IBT.t) : [];
  var MID = (pget(PE, 'id') || pget(PT, 'id') || '').trim();
  var GR = ID.mat[MID] || (MI[enTitle.toLowerCase()] ? ID.mat[MI[enTitle.toLowerCase()]] : null), SKEY = 'saccM:' + (MID || enTitle), SM = null;
  if (!GR) { SM = await iget(SKEY); if (SM) GR = { tr: SM.tr || '', descTr: SM.descTr || '', sacc: 1 }; }
  var OLTR = ((enText.match(/^\|\s*tr\s*=\s*(.+)$/m) || [])[1] || '').trim(); if (/[{<]/.test(OLTR)) OLTR = '';
  var TRNAME = (GR && GR.tr) || OLTR || PAGE;
  if (!GR || GR.sacc) R.flags.push('Bu malzeme depodaki oyun verisinde yok (yeni sürüm' + (MID ? ', id ' + MID : '') + '). '
    + (GR ? 'Ad ve açıklama kaydettiğin Saccharose metninden.' : (OLTR ? 'Ad, EN sayfanın Diğer diller bölümünden (' + OLTR + '). ' : '') + 'Açıklama için aşağıdaki Saccharose kutusunu kullan.'));
  if (TRNAME !== PAGE) R.flags.push('Oyundaki ad "' + TRNAME + '", sayfa adı "' + PAGE + '". Sayfa taşınmalı mı?');

  /* --- yardımcılar: bağlantılar, adlar, kalıplar --- */
  function unl(x) { return norm(String(x || '').replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<br\s*\/?>/gi, ' ')).replace(/[.\s]+$/, ''); }
  /* TR değer, bağlantıları atılınca oyundaki metinle aynıysa korunur; değilse TR'de elle konmuş bağlantılar yeni metne taşınır */
  function keep(tv, nv) {
    if (tv == null || !tv.trim()) return nv;
    /* sözcük ortasına düşmüş bağlantı (kon[[Volkodlak|us]]unda; 1.13.1 öncesinin hatası) çözülür */
    var fx = tv.replace(/([\p{L}\p{N}])\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/gu, '$1$2');
    if (fx !== tv) R.done.push('Sözcük ortasındaki hatalı bağlantı kaldırıldı');
    else if (unl(tv) === unl(nv)) return tv;
    if (isEng(fx)) return nv; /* İngilizce değerin bağlantı metinleri (us, him) Türkçe metinde aranmaz */
    var re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, m;
    while ((m = re.exec(fx))) {
      var tg = m[1], dd = m[2] || m[1], i = -1, sx = ''; if (nv.indexOf('[[' + tg) >= 0) continue;
      while ((i = nv.indexOf(dd, i + 1)) >= 0) {
        if ((i > 0 && /[\p{L}\p{N}]/u.test(nv.charAt(i - 1))) || inLink(nv, i)) continue;
        sx = nv.slice(i + dd.length).match(/^\p{L}*/u)[0];
        if (sx && dd.length < 4) continue; /* çok kısa ifade yalnız tam sözcükse */
        break;
      }
      if (i < 0) continue;
      var sh = dd + sx;
      nv = nv.slice(0, i) + (sh === tg ? '[[' + tg + ']]' : '[[' + tg + '|' + sh + ']]') + nv.slice(i + sh.length);
    }
    return nv;
  }
  /* EN metindeki bağlantıları Türkçe metne yerleştirir: hedefin ya da karşılığının geçtiği sözcük, ekiyle birlikte bağlanır */
  function lnkPut(s, enS, where) {
    var re = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, m;
    while ((m = re.exec(enS))) {
      var t = m[1].trim(), d = (m[2] || m[1]).trim(); if (/^(File|Category|Image|[a-z-]{2,5}):/i.test(t)) continue;
      var tg = target(t); if (!tg) { R.unresolved[t] = 1; continue; }
      if (s.indexOf('[[' + tg) >= 0) continue;
      var cands = [tg, tg.replace(/\s*\([^)]*\)$/, ''), SZL[d.toLowerCase()], tmn(d)].filter(Boolean), hit = null, low = lowTR(s);
      cands.some(function (c) { var lc = lowTR(c), i = -1; while ((i = low.indexOf(lc, i + 1)) >= 0) { if (i > 0 && /[\p{L}\p{N}]/u.test(s.charAt(i - 1))) continue; if (inLink(s, i)) continue; hit = { i: i, n: lc.length }; return true; } return false; });
      /* 1.13.1: [[Volkodlak|us]] → "biz" adılının ilk geçtiği yer (bizimle, bize…) */
      if (!hit && /^(us|our|ours)$/i.test(d)) {
        var pr = /(^|[^\p{L}\p{N}])(biz(?:i|e|de|den|im|imle|ler\p{L}*)?)(?!\p{L})/giu, pm;
        while ((pm = pr.exec(s))) { var pi = pm.index + pm[1].length; if (inLink(s, pi)) continue; hit = { i: pi, n: pm[2].length }; R.flags.push('Tahmini bağlantı: [[' + tg + '|' + pm[2] + ']] (EN: ' + d + ')' + (where ? ' — ' + where : '') + '; denetle.'); break; }
      }
      if (!hit) { R.nolink.push({ tg: tg, d: d, w: where || '' }); continue; }
      var end = hit.i + hit.n + (s.slice(hit.i + hit.n).match(/^[\p{L}]*/u) || [''])[0].length, w = s.slice(hit.i, end);
      s = s.slice(0, hit.i) + (sameFirst(w, tg) ? '[[' + w + ']]' : '[[' + tg + '|' + w + ']]') + s.slice(end);
    }
    return s;
  }
  function linkTr(v) {
    return v.replace(/\[\[(:?)([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, function (x, col, t, h, d) {
      if (/^(File|Dosya|Category|Kategori|Image|[a-z-]{2,5}):/i.test(t)) return x;
      var tg = target(t); if (!tg) { R.unresolved[t.trim()] = 1; return x; }
      return '[[' + col + tg + (h || '') + (d != null && d !== t && !isEngish(d) && d !== tg ? '|' + d : '') + ']]';
    });
  }
  /* düşman listesi: [[A]], [[B]] and [[C]]s → [[A]], [[B]] ve [[C|Cden]] (ek son bağlantının içinde) */
  function enemies(s) {
    var parts = [], rest = s.replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\](?:e?s|i)?/g, function (x, t) { parts.push(t); return '\u0001'; }).trim();
    if (!parts.length || !/^\u0001(?:(?:,? and |, |,? or )\u0001)*$/.test(rest)) return null;
    var tg = parts.map(target), bad = parts.filter(function (p, i) { return !tg[i]; });
    if (bad.length) { bad.forEach(function (p) { R.unresolved[p] = 1; }); return null; }
    var o = tg.map(function (x, i) { return i < tg.length - 1 ? '[[' + x + ']]' : '[[' + x + '|' + x + ablSuf(x) + ']]'; });
    return o.length > 1 ? o.slice(0, -1).join(', ') + (/ or /.test(rest) ? ' veya ' : ' ve ') + o[o.length - 1] : o[0];
  }
  function lk1(t) { var tg = target(t); if (!tg) R.unresolved[t] = 1; return tg; }
  /* 1.13: yer listesi → Türkçe, ek son öğede: [[A]], [[B]] ve [[C]]'de; "[[X]], [[Bölge]]" → [[Bölge]]'deki [[X]]'de.
     post verilirse ek yerine o eklenir (" yakınlarında"). */
  function places(s, post) {
    s = s.trim().replace(/^the /, ''); var parts = [], seps = [], m;
    for (;;) {
      m = s.match(/^\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/); if (!m) return null;
      parts.push(m[1].trim()); s = s.slice(m[0].length); if (!s) break;
      m = s.match(/^(, and |, | and )(?:the )?/); if (!m) return null;
      seps.push(m[1]); s = s.slice(m[0].length);
    }
    var tg = parts.map(lk1); if (tg.some(function (x) { return !x; })) return null;
    function sf(x) { return post != null ? post : "'" + locSuf(x); }
    if (tg.length === 2 && seps[0] === ', ' && REG.indexOf(parts[1]) >= 0) return '[[' + tg[1] + "]]'" + locSuf(tg[1]) + 'ki [[' + tg[0] + ']]' + sf(tg[0]);
    var o = tg.map(function (x) { return '[[' + x + ']]'; }), last = o.pop();
    return (o.length ? o.join(', ') + ' ve ' : '') + last + sf(tg[tg.length - 1]);
  }
  /* 1.13: yöresel ürün infobox değerleri öğrenilmiş karşılıklardan önce gelir (eski TR sayfalarda group = Yemek Malzemeleri gibi
     EN'nin eski değerleri var; öğrenme bunları Local Specialties'e eşleyebilir) */
  function lsVal(x) {
    var m = x.match(/^Local Specialty \((.+)\)$/);
    if (m) return (target(m[1]) || m[1]) + ' Yöresel Ürünleri';
    /* group2 = Cooking Ingredients: TR sayfalarda "Yemek Malzemeleri" kullanılmış */
    return x === 'Local Specialties' || x === 'Materials' ? MVAL[x] : x === 'Cooking Ingredients' ? 'Yemek Malzemeleri' : null;
  }
  /* infobox kaynak alanları: öğrenilmiş karşılık > kalıp */
  function srcTr(v, day) {
    var m, a;
    if (MM.src[v]) return MM.src[v];
    /* 1.13: yöresel ürünler — [[Gardening]] with [[A Path of Value: X|X]] → [[Değer Yolu: X|X]]'ta [[Bahçıvanlık]] */
    if ((m = v.match(/^\[\[Gardening(?:\|[^\]]*)?\]\] with \[\[([^\]|]+)(?:\|([^\]]*))?\]\]\.?$/))) {
      a = lk1(m[1]); if (!a) return null;
      a = a.replace(/["“”]/g, ''); var gd = target('Gardening') || 'Bahçıvanlık', dp = m[2] ? ((target(m[2]) || '').replace(/["“”]/g, '') || a.replace(/^[^:]+:\s*/, '')) : a;
      return '[[' + a + (dp !== a ? '|' + dp : '') + "]]'" + locSuf(dp) + ' [[' + gd + ']]';
    }
    if ((m = v.match(/^Found (in the wild )?(in|on|near) (.+?)\.?$/))) {
      a = places(m[3], m[2] === 'near' ? ' yakınlarında' : null); if (!a) return null;
      return (m[1] ? 'Doğada ' : '') + a + ' bulunur';
    }
    if (day && !/[\[\]{}]/.test(v)) { a = target(v); if (!a) R.unresolved[v + ' (alan)'] = 1; return a || v; }
    if ((m = v.match(/^Dropped by (?:an? )?(?:(?:Lv\.|Level) ?(\d+)\+ )?(.+?)(?: \((?:Lv\.|Level) ?(\d+)\+\))?\.?$/))) { a = enemies(m[2]); return a ? ((m[1] || m[3]) ? 'Sv. ' + (m[1] || m[3]) + ' ve üzeri ' : '') + a + ' düşer' : null; }
    if ((m = v.match(/^(?:Lv\.|Level) ?(\d+)\+ \[\[([^\]|]+)(?:\|[^\]]*)?\]\] Rewards?$/))) { a = lk1(m[2]); return a ? 'Sv. ' + m[1] + ' ve üzeri [[' + a + ']] ödülü' : null; }
    if ((m = v.match(/^Adventure Rank (\d+) Reward( \(×\d+\))?$/))) return 'Macera Rütbesi ' + m[1] + ' Ödülü' + (m[2] || '');
    if ((m = v.match(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\] \(AR (\d+)\+\)$/))) { a = lk1(m[1]); return a ? '[[' + a + ']] (MR ' + m[2] + '+)' : null; }
    if ((m = v.match(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\] Bonus Rewards$/))) { a = lk1(m[1]); return a ? '[[' + a + ']] Bonusu Ödülleri' : null; }
    if ((m = v.match(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\] Event$/))) { a = lk1(m[1]); return a ? '[[' + a + ']] etkinliği' : null; }
    if ((m = v.match(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/))) { a = lk1(m[1]); return a ? '[[' + a + ']]' : null; }
    if ((m = v.match(/^Purchased? (?:from|at) (?:the )?\[\[([^\]|]+)(?:\|[^\]]*)?\]\](?: in \[\[([^\]|]+)(?:\|[^\]]*)?\]\])?\.?$/))) {
      a = lk1(m[1]); var c = m[2] ? lk1(m[2]) : ''; if (!a || (m[2] && !c)) return null;
      return (c ? '[[' + c + "]]'" + (/[çfhkpsşt]$/i.test(c) ? 't' : 'd') + (/[aıou]/.test((lowTR(c).match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0]) ? 'a' : 'e') + 'ki ' : '') + '[[' + a + "]]'" + ablSuf(a) + ' satın alınabilir';
    }
    return null;
  }
  /* tür ve grup değerleri: öğrenilmiş > yerleşik > kalıp (X Books → kitabın TR kökü + Kitapları, X Materials → düşmanın TR adı + Malzemeleri) */
  function grpTr(x) {
    var m, t;
    if ((m = x.match(/^(.+) Books$/))) {
      t = ['Teachings of ', 'Guide to ', 'Philosophies of '].map(function (p) { var i = MI[(p + m[1]).toLowerCase()]; return i && ID.mat[i].tr; }).filter(Boolean)[0];
      if (t && /\s(Öğretisi|Rehberi|Felsefesi)$/.test(t)) return t.replace(/\s+\S+$/, '') + ' Kitapları';
    }
    if ((m = x.match(/^(?:The )?(.+?) Materials?$/))) { t = target(m[1]) || target(x.replace(/ Materials?$/, '')); if (t) return t + ' Malzemeleri'; }
    return null;
  }
  /* giriş cümlesinin yerleşik kalıpları; ekler bağlantının içinde, özel adlarda (zindan, silah) kesmeyle */
  function introM(l) {
    var m = l.match(/^(?:\{\{Lang\|)?'''.+?'''(?:\|[^{}]*)?(?:\}\})?\s+(?:is|are)\s+(?:an?\s+)?(.*)$/); if (!m) return null;
    var r = m[1].trim(), nm = "'''" + TRNAME.replace(/'/g, "{{'}}") + "'''", mm, a;
    if ((mm = r.match(/^special refinement material for the (event-exclusive )?weapon (?:\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\.|\{\{LL\|([^|{}]+)\|\.\}\})$/))) {
      a = lk1(mm[2] || mm[3]); if (!a) return null;
      return nm + ', ' + (mm[1] ? 'bir etkinlik silahı olan ' : '') + '[[' + a + ']]' + genSuf(a) + ' özel saflaştırma malzemesidir.';
    }
    var t0 = r.match(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]s?/); if (!t0) return null;
    var tg = target(t0[1]) || MTP[t0[1]] || MTP[t0[1].replace(/s$/, '')]; if (!tg) { R.unresolved[t0[1]] = 1; return null; }
    var T = '[[' + tg + '|' + tg + copula(tg.split(' ').pop()) + ']]';
    r = r.slice(t0[0].length).trim();
    /* 1.13: yöresel ürünler — "a [[Local Specialty]] (of [[Bölge]])? found (in the wild)? in/on [[X]]." */
    if (t0[1].trim() === 'Local Specialty') {
      mm = r.match(/^(?:of \[\[([^\]|]+)(?:\|[^\]]*)?\]\],?\s*)?(.*)$/); var rg = mm[1] ? lk1(mm[1]) : null, tl = mm[2].trim(); if (mm[1] && !rg) return null;
      var pw = poss3(tg.split(' ').pop()), X = rg ? '[[' + rg + ']] [[' + tg + '|' + tg.replace(/\S+$/, pw) + copula(pw) + ']]' : T;
      if (!tl || tl === '.') return nm + ' bir ' + X + '.';
      var fm = tl.match(/^(?:that can be )?found (in the wild )?(?:(all over|in some areas of|in various areas of|in residential areas of) \[\[([^\]|]+)(?:\|[^\]]*)?\]\]|(in|on|near) (.+?))\.$/); if (!fm) return null;
      var where;
      if (fm[2]) { a = lk1(fm[3]); if (!a) return null; where = '[[' + a + ']]' + genSuf(a) + ' ' + { 'all over': 'her yerinde', 'in some areas of': 'bazı bölgelerinde', 'in various areas of': 'çeşitli bölgelerinde', 'in residential areas of': 'yerleşim bölgelerinde' }[fm[2]]; }
      else { where = places(fm[5], fm[4] === 'near' ? ' yakınlarında' : null); if (!where) return null; }
      return nm + ', ' + (fm[1] ? 'doğada ' : '') + where + ' bulunan bir ' + X + '.';
    }
    if (r === '.') return nm + ' bir ' + T + '.';
    if ((mm = r.match(/^(?:that is )?dropped by (?:an? )?(?:(?:Lv\.|Level) ?(\d+)\+ )?(.+?)\.$/))) { a = enemies(mm[2]); return a ? nm + ', ' + (mm[1] ? 'Sv. ' + mm[1] + ' ve üzeri ' : '') + a + ' düşen bir ' + T + '.' : null; }
    var DR = '(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)';
    if ((mm = r.match(new RegExp('^(?:that can be )?obtained from \\[\\[([^\\]|]+)(?:\\|[^\\]]*)?\\]\\] on (' + DR + '(?:(?:,| and|, and) ' + DR + ')*)\\.$')))) {
      a = lk1(mm[1]); if (!a) return null;
      var ds = mm[2].match(new RegExp(DR, 'g')).map(function (x) { return lowTR(DAY[x]); });
      return nm + ', ' + (ds.length > 1 ? ds.slice(0, -1).join(', ') + ' ve ' + ds[ds.length - 1] : ds[0]) + ' günleri [[' + a + "]]'" + ablSuf(a) + ' elde edilen bir ' + T + '.';
    }
    if ((mm = r.match(/^(?:that can be )?obtained from \[\[([^\]|]+)(?:\|[^\]]*)?\]\]\.$/))) { a = lk1(mm[1]); return a ? nm + ', [[' + a + "]]'" + ablSuf(a) + ' elde edilen bir ' + T + '.' : null; }
    if ((mm = r.match(/^used when leveling certain \[\[Combat Talents?(?:\|[^\]]*)?\]\] beyond base Level (\d+)\.$/))) {
      a = target('Combat Talent') || 'Savaş Yeteneği';
      return nm + ', ' + mm[1] + '. seviyenin üzerindeki bazı [[' + a + '|savaş yeteneklerini]] yükseltirken kullanılan bir ' + T + '.';
    }
    if ((mm = r.match(/^used by \[\[(\w+)(?:\|[^\]]*)?\]\] \[\[[Cc]haracters?(?:\|[^\]]*)?\]\]\.$/))) {
      a = lk1(mm[1]); if (!a) return null;
      return nm + ', [[' + a + '|' + lowTR(a) + ']] [[' + (target('Character') || 'Karakter') + '|karakterleri]] tarafından kullanılan bir ' + T + '.';
    }
    if (/^used by the \[\[Traveler(?:\|[^\]]*)?\]\]\.$/.test(r)) return nm + ', [[' + (target('Traveler') || 'Gezgin') + ']] tarafından kullanılan bir ' + T + '.';
    if ((mm = r.match(/^that provides ([\d,]+) \[\[(Character|Weapon) EXP(?:\|[^\]]*)?\]\] to increase an? \[\[(\w+)(?:\|[^\]]*)?\]\]'s level\.$/))) {
      var xp = target(mm[2] + ' EXP') || (mm[2] === 'Character' ? 'Karakter TP' : 'Silah TP'), ob = target(ucf(mm[3])) || (mm[2] === 'Character' ? 'Karakter' : 'Silah'), ol = lowTR(ob);
      return nm + ', bir [[' + ob + '|' + ol + genC(ol) + ']] seviyesini artırmak için ' + mm[1].replace(/,/g, '.') + ' [[' + xp + ']] veren bir ' + T + '.';
    }
    return null;
  }
  /* Recipe: malzeme adları (parametre adları ve sort) TR sayfa adlarıyla */
  function nameTr(n) { n = n.trim(); if (!n || n === 'Mora') return n; var t = target(n); if (!t) { R.unresolved[n + ' (tarif)'] = 1; return n; } return t; }
  function recipe(lines) {
    var inR = false, dep = 0;
    return lines.map(function (l) {
      if (/\{\{\s*Recipe\b/.test(l)) { inR = true; dep = 0; }
      if (inR) {
        var m = l.match(/^(\|\s*)([^=|]+?)(\s*=\s*)(.*)$/);
        if (m && dep === 1) {
          if (m[2] === 'sort') l = m[1] + m[2] + m[3] + m[4].split(';').map(nameTr).join(';');
          /* type (Cooking, Luxuriant Glebe…) EN kalır: Şablon:Recipe simge dosyasını bu addan kurar (Icon Luxuriant Glebe Small.png) */
          else if (/^[A-Z"']/.test(m[2])) l = m[1] + nameTr(m[2]) + m[3] + m[4];
        }
        dep += (l.match(/\{\{/g) || []).length - (l.match(/\}\}/g) || []).length;
        if (dep <= 0) inR = false;
      }
      return l;
    });
  }
  /* {{EVT}} altyazıları: aynı video TR sayfadaysa oradaki, değilse öğrenilmiş karşılık */
  function evtCaps(lines, tb) {
    var trc = {}, re = /\|\s*video(\d+)\s*=\s*(\S+)[\s\S]*?\|\s*caption\1\s*=\s*([^\n]*)/g, m, tj = tb.join('\n'), ej = lines.join('\n'), vid = {};
    while ((m = re.exec(tj))) trc[m[2]] = m[3].trim();
    re.lastIndex = 0; while ((m = re.exec(ej))) vid[m[1]] = m[2];
    return lines.map(function (l) {
      var c = l.match(/^(\|\s*caption(\d+)\s*=\s*)(.*)$/); if (!c) return l;
      var u = vid[c[2]], t = (u && trc[u] && !isEngish(trc[u]) ? trc[u] : null) || MM.cap[c[3].trim()];
      if (t) return c[1] + t;
      if (c[3].trim() && isEngish(c[3])) R.eng.push('Video altyazısı: ' + c[3].trim().slice(0, 50));
      return l;
    });
  }

  /* --- infobox --- */
  var ps = [];
  PE.forEach(function (p) {
    var k = p.k, v = p.v, tv = pget(PT, k), t0 = tv == null ? '' : tv.trim();
    if (k === 'engname') return;
    if (k === 'title') { if (t0) ps.push({ k: k, v: tv }); else if (v.trim()) R.done.push('title (EN görünen ad) alınmadı'); return; }
    if (/^(id|displayid)$/.test(k)) { if (t0) v = tv; }
    else if (/^(type|group\d?|invCategory)$/.test(k)) {
      var x = v.trim(), w = (LS && lsVal(x)) || MM.prm[x] || MVAL[x] || null, made = false;
      if (!w && x) { w = grpTr(x); made = !!w; }
      if (w) { if (t0 && t0 !== w) R.done.push(k + ': ' + t0 + ' → ' + w); else if (made && t0 !== w) R.flags.push(k + ' kalıpla kuruldu: ' + w + ' (kategori adı; denetle)'); v = w; }
      else if (t0 && !isEngish(t0)) v = tv;
      else if (x) R.unresolved[x + ' (' + k + ')'] = 1;
    }
    else if (k === 'description') {
      if (GR && GR.descTr) {
        var dl = gclean(GR.descTr).trim().split(/\n+/), el = gclean(GR.descEn || '').trim().split(/\n+/);
        /* oyundaki açıklamanın ilk satırı tür etiketiyse (Yetenek Seviyesi Yükseltme Malzemesi.) ve EN vikide yoksa atılır */
        if (dl.length > 1 && el.length === dl.length && unl(v).indexOf(unl(el[0])) < 0) dl.shift();
        /* satırlar EN vikideki gibi: <br> varsa TR sayfadaki biçimiyle, yoksa boşlukla */
        var br = /<br\s*\/?>/i.test(v) ? (t0.match(/<br\s*\/?>/i) || v.match(/<br\s*\/?>/i))[0] : ' ';
        var nd = lnkPut(dl.join(br), v, 'description'), kd = keep(tv, nd);
        if (t0 && t0 !== kd.trim()) R.done.push('description oyundaki metne eşitlendi'); v = kd;
      }
      else if (t0 && !isEng(t0)) v = tv;
      else if (v.trim()) R.eng.push('Infobox description');
    }
    else if (k === 'effect') {
      /* saflaştırma malzemelerinin etki metni ('"…" için özel saflaştırma malzemesi.') */
      var dl0 = GR && GR.descTr ? gclean(GR.descTr).trim().split(/\n+/) : [], el0 = GR && GR.descEn ? gclean(GR.descEn).trim().split(/\n+/) : [];
      /* oyunda bu metin açıklamanın ilk satırıdır; EN vikideki effect ile aynıysa Türkçesi alınır */
      if (dl0.length > 1 && el0.length === dl0.length && unl(v.replace(/\{\{LL\|([^|{}]+)\|([^{}]*)\}\}/gi, '$1$2')).replace(/[."'“”]/g, '') === unl(el0[0]).replace(/[."'“”]/g, '')) { var ne = keep(tv, lnkPut(dl0[0], v, 'effect')); if (t0 && t0 !== ne.trim()) R.done.push('effect oyundaki metne eşitlendi'); v = ne; }
      else if (t0 && !isEng(t0)) v = tv; else if (v.trim() && isEngish(plain(v))) R.eng.push('Infobox effect');
    }
    else if (k === 'weapon') { if (t0 && t0 !== v.trim()) v = tv; else if (v.trim()) { var wt = target(v.trim()); if (wt) v = wt; else R.unresolved[v.trim() + ' (silah)'] = 1; } }
    else if (/^day\d$/.test(k)) v = DAY[v.trim()] || (t0 || v);
    else if (/^source[\d.]+$/.test(k)) {
      if (!v.trim()) { if (t0) v = tv; }
      else if (t0 && t0 !== v.trim()) v = tv; /* elle düzenlenmiş TR değeri ([[Etkinlikler]] gibi Türkçe harfsiz olanlar da) */
      else {
        var sv = /^(?:<!--)?\s*\{\{[^{}]*\}\}\s*(?:-->)?$/.test(v.trim()) ? tplArg([v])[0] : srcTr(v.trim(), pget(PE, 'day1'));
        if (sv) v = sv;
        else if (t0 && !isEngish(t0)) v = tv;
        else { v = linkTr(v); if (/\b(from|the|in|by|of|and|with|purchased?|obtained|dropped|crafted|reward|event)\b/i.test(plain(v)) || isEngish(plain(v).replace(/\[\[[^\]]*\]\]/g, ''))) R.eng.push('Infobox ' + k); }
      }
    }
    else if (t0 && t0 !== v.trim() && isEngish(v) && !isEngish(t0)) v = tv;
    ps.push({ k: k, v: v });
  });
  PT.forEach(function (p) { if (p.k !== 'engname' && !phas(ps, p.k)) { ps.push(p); R.done.push('TR infobox\'taki ek alan korundu: ' + p.k); } });
  var ia = ps.map(function (p) { return p.k; }).indexOf('id') + 1;
  ps.splice(ia, 0, { k: 'engname', v: enTitle });
  if (IBT && !pget(PT, 'engname')) R.done.push('engname eklendi');

  /* --- ön kısım: {{Geridön}}, infobox, giriş cümlesi --- */
  var ENP = parse(enText), TRP = parse(text), out = [];
  TRP.pre.forEach(function (l) { if (/\{\{\s*Geridön/.test(l)) out.push(l); });
  out.push(tplOut('Item Infobox', ps, IBT ? IBT.t : null));
  var nPre = out.length, enPre = ENP.pre.join('\n'), trPre = TRP.pre.join('\n');
  var enRest = (enPre.slice(0, IBE.s) + enPre.slice(IBE.e)).split('\n');
  var trRest = (IBT ? trPre.slice(0, IBT.s) + trPre.slice(IBT.e) : trPre).split('\n').filter(function (l) { return l.trim() && !/\{\{\s*Geridön/.test(l); }), used = {};
  function isLead(x) { return /^(\{\{Lang\|)?'''/.test(x) || (!/^\s*[{<|*=:;]/.test(x) && x.indexOf("'''") >= 0); }
  enRest.forEach(function (l) {
    if (!l.trim()) { if (out.length > nPre && out[out.length - 1] !== '') out.push(''); return; }
    if (isLead(l)) {
      var ti = trRest.filter(function (x) { return !used[x] && isLead(x); })[0]; if (ti) used[ti] = 1;
      if (ti && !isEng(ti)) { out.push(ti); return; }
      var it = introM(l.trim());
      if (it) { out.push(it); R.done.push((ti ? 'Giriş cümlesi Türkçeleştirildi' : 'Giriş cümlesi kuruldu') + ' (ekleri denetle)'); }
      else { out.push(l); R.eng.push('Giriş cümlesi'); }
      return;
    }
    var same = trRest.filter(function (x) { return !used[x] && /^\{\{/.test(x) && x.split(/[|}]/)[0] === l.split(/[|}]/)[0]; })[0];
    if (same) { used[same] = 1; out.push(same); return; }
    out.push(l); if (isEng(l)) R.eng.push('Giriş');
  });
  /* tek başına duran yorum işaretleri (<!-- / -->) taşınmaz: yeni sayfada bölümleri yoruma alır */
  trRest.forEach(function (x) { if (used[x]) return; if (isMark(x)) { R.flags.push('TR girişteki tek başına "' + x.trim() + '" satırı alınmadı (eski sayfada bölümleri yoruma alıyordu); denetle.'); return; } out.push(x); R.done.push('TR girişteki satır korundu: ' + x.slice(0, 40)); });
  while (out.length > nPre && !out[out.length - 1].trim()) out.pop();
  out.push('');

  /* --- bölümler --- */
  function mk(t) { t = t.trim().replace(/\s*\?$/, ''); return MALIAS[t] || t; }
  var TRK = {}, USED = new Set(), l2 = '';
  TRP.secs.forEach(function (s) { var k = mk(s.t); if (s.lv <= 2) l2 = k; var key = s.lv <= 2 ? k : l2 + '>' + k; key = MCANON[key] || key; if (!TRK[key]) TRK[key] = s; });
  function bodyOf(ls) { var b = ls.slice(); while (b.length && !b[b.length - 1].trim()) b.pop(); while (b.length && !b[0].trim()) b.shift(); return b; }
  function tplOnly(ls) { return ls.every(function (x) { return !x.trim() || /^\s*(\{\{|\||\}\}|<!--|-->|\*\s*\{\{[^{}]*\}\}\s*$|<\/?(gallery|noinclude)|\{\||!|\|-)/.test(x); }); }
  function olang(eb, tb) {
    var et = findTpl(eb.join('\n'), 'Other Languages'); if (!et) return tb.length ? tb : eb;
    var tt = findTpl(tb.join('\n'), 'Other Languages'), pe = params(et.t), pt = tt ? params(tt.t) : [], nEng = 0;
    var o = pe.map(function (p) {
      var v = p.v, tv = pget(pt, p.k);
      if (/^(\d+_)?tr_tl$/.test(p.k)) v = '';
      else if (/_note$/.test(p.k)) { if (tv != null && tv.trim() && tv.trim() !== p.v.trim()) v = tv; else if (v.trim() && isEngish(v)) nEng++; }
      if (p.k === 'tr' && v.trim() && v.trim() !== TRNAME) R.flags.push('Diğer diller: tr "' + v.trim() + '", oyunda/sayfada "' + TRNAME + '".');
      return { k: p.k, v: v };
    });
    /* TR'ye özgü alanlar (ör. ru_note) aynı dilin son alanının ardına */
    pt.forEach(function (p) { if (phas(o, p.k)) return; var lg = p.k.split('_')[0], at = -1; o.forEach(function (x, i) { if (x.k.split('_')[0] === lg) at = i; }); if (at < 0) o.push(p); else o.splice(at + 1, 0, p); });
    if (nEng) R.eng.push('Diğer diller (' + nEng + ' _note alanı)');
    var all = eb.join('\n');
    return (all.slice(0, et.s) + tplOut('Other Languages', o, tt ? tt.t : null) + all.slice(et.e)).split('\n');
  }
  /* sayfa adını parametre olarak alan DPL şablonları (Sells X, Mail Attachments with X kategorileri TR adla) */
  function tplArg(ls) {
    return ls.map(function (l) {
      return l.replace(/(\{\{\s*(?:Mail Attachments by Category List|Sold By|Shop Availability|Dropped By|Craft Usage|Ascension Usage|Talent Leveling Usage)\s*\|\s*)([^|{}=]+?)(\s*(?:\||\}\}))/g, function (x, a, n, b) {
        return a + n.split(';').map(function (y) { return y.trim() === enTitle ? TRNAME : nameTr(y); }).join(';') + b;
      });
    });
  }
  function navTr(ls) {
    return ls.map(function (l) {
      return l.replace(/(\{\{\s*Development[ _]Item[ _]Navbox\s*\|\s*(?:type\s*=\s*)?)([^|{}=]+?)(\s*(?:\||\}\}))/g, function (x, a, n, b) {
        var t = MNAV[n.trim()]; if (!t) { if (isEngish(n) && !/^(state|collapsed)$/.test(n.trim())) R.unresolved[n.trim() + ' (Navbox)'] = 1; return x; }
        return a + t + b;
      }).replace(/(\{\{\s*Material[ _]Navbox\s*\|\s*(?:type\s*=\s*)?)([^|{}=]+?)(\s*(?:\||\}\}))/g, function (x, a, n, b) {
        var t = MNAV2[n.trim()]; if (!t) { if (isEngish(n)) R.unresolved[n.trim() + ' (Material Navbox)'] = 1; return x; }
        return a + t + b;
      });
    });
  }
  l2 = '';
  ENP.secs.forEach(function (s) {
    if (s.lv <= 2) l2 = s.t;
    var key = s.lv <= 2 ? s.t : l2 + '>' + s.t; key = MCANON[key] || key;
    var th = MHEAD[s.t] || (HEAD[s.t] ? HEAD[s.t].replace(/\*$/, '') : null) || target(s.t);
    if (s.t === 'Shop Availability' || s.t === 'Shop') R.flags.push('Başlık önerisi: ' + s.t + ' → ' + th + ' (TR\'de \"Mağaza uygunluğu\" da kullanılmış; Şablon:Shop Availability \"Dükkân\" diyor)');
    if (!th) { th = s.t; R.unresolved[s.t + ' (başlık)'] = 1; }
    var trS = TRK[key] && !USED.has(TRK[key]) ? TRK[key] : null; if (trS) USED.add(trS);
    var eb = bodyOf(s.body), tb = trS ? bodyOf(trS.body) : [], res;
    if (s.t === 'Other Languages') res = olang(eb, tb);
    else if (s.t === 'Change History') res = tb.length ? tb : eb;
    else if (s.t === 'Video Guides') res = evtCaps(eb, tb);
    else if (tplOnly(eb)) {
      /* şablonla dolan bölüm: EN'deki güncel hâli; TR'de Türkçe düzyazı eklenmişse TR korunur */
      res = tb.length && !tplOnly(tb) && !isEng(tb.join('\n')) ? tb : eb;
      if (res === eb && tb.length && eb.join('\n') !== tb.join('\n') && s.t === 'Trivia' && !tplOnly(tb)) R.flags.push('Eğlenceli bilgiler: TR\'deki metin İngilizce sayıldı, EN\'deki şablonlar alındı; denetle.');
    }
    else {
      res = tb.length && !isEng(noTpl(tb.join('\n'))) ? tb : eb;
      if (res === eb && tb.length) R.done.push(th + ': TR\'deki bölüm İngilizce olduğu için EN\'deki güncel hâli alındı');
    }
    res = tplArg(navTr(recipe(res)));
    /* 1.13: yöresel ürün galerisi: sık altyazılar (Sesilya'daki karşılıklar); {{Description}} arşiv metni İngilizceyse raporlanır */
    if (s.t === 'Gallery') res = res.map(function (l) { var g = l.match(/^([^|<>]+\.(?:png|jpe?g|gif|webp))\|\s*In the wild\s*$/i); return g ? g[1] + '|Doğada' : l; });
    if (res.some(function (l) { var d = l.match(/\{\{\s*Description\s*\|([^|}]*)/); return d && isEngish(plain(d[1])); })) R.eng.push(th + ' ({{Description}} arşiv metni)');
    if (s.t === 'Gallery' && res.some(function (l) { var g = l.match(/^[^|<>]+\.(?:png|jpe?g|gif|webp)\|(.+)$/i); return g && isEngish(plain(g[1])); })) R.eng.push('Galeri altyazıları');
    if (res.length && engLine(noTpl(res.join('\n'))) && !/^(Other Languages|Change History|Navigation|References)$/.test(s.t)) R.eng.push(th);
    var eq = new Array(s.lv + 1).join('=');
    out.push(eq + th + eq); out.push.apply(out, res); if (res.length) out.push('');
  });
  /* TR'de olup EN'de olmayan bölümler: Gezinti'nin önüne; içeriği zaten sayfada duranlar (eski düzenin boş üst başlıkları, Postalar) atlanır */
  var orphan = [], have = new Set(out.map(function (l) { return l.trim(); }));
  TRP.secs.forEach(function (s) {
    var b = bodyOf(s.body); if (USED.has(s) || !b.some(function (x) { return x.trim(); })) return;
    if (b.every(function (x) { return !x.trim() || have.has(x.trim()) || have.has('* ' + x.trim()) || have.has(x.trim().replace(/^\*\s*/, '')); })) { R.done.push('Eski düzendeki bölüm, içeriği yeni düzende olduğu için kaldırıldı: ' + s.t); return; }
    orphan.push(new Array(s.lv + 1).join('=') + s.t + new Array(s.lv + 1).join('=')); orphan.push.apply(orphan, b); orphan.push('');
    R.moved.push(s.t);
  });
  if (orphan.length) { var at = out.findIndex(function (x) { return /^==\s*(Kaynakça|Gezinti)\s*==\s*$/.test(x); }); if (at < 0) out = out.concat(orphan); else out.splice.apply(out, [at, 0].concat(orphan)); }
  while (out.length && !out[out.length - 1].trim()) out.pop();
  if (TRP.cats.length) { out.push(''); out.push.apply(out, TRP.cats); }
  var langs = ['[[en:' + enTitle + ']]'];
  (ep.langlinks || []).forEach(function (x) { if (x.lang !== 'tr' && x.lang !== 'en') langs.push('[[' + x.lang + ':' + x.title + ']]'); });
  out.push('', '<!--Lang-->'); out.push.apply(out, langs);
  var res0 = out.join('\n').replace(/\n{3,}/g, '\n\n');
  setText(res0);
  if (!TEST) { var sum = document.getElementById('wpSummary'); if (sum && !sum.value) sum.value = 'Sayfa onarıcı (' + KIND + '): EN sayfayla eşitleme, oyun içi metinler'; }

  /* --- rapor --- */
  var un = Object.keys(R.unresolved);
  function uq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  R.done = uq(R.done); R.eng = uq(R.eng); R.flags = uq(R.flags); R.nolink = R.nolink.filter(function (x, i, a) { return a.findIndex(function (y) { return y.tg === x.tg && y.w === x.w; }) === i; });
  if (res0 === ORIG) log('<hr><b style="color:#2f8f6f">Sayfa EN ile zaten uyumlu; değişiklik yok.</b>');
  else if (EMPTY) log('<hr><b>Sayfa EN düzenine göre kuruldu.</b>');
  if (R.done.length) log('<hr><b>Yapılanlar</b><br>' + R.done.map(esc).join('<br>'));
  if (R.eng.length) log('<b>İngilizce kalanlar (' + R.eng.length + ')</b> — elle çevrilecek: ' + R.eng.map(esc).join(', '));
  if (un.length) log('<b>TR adı bulunamayan terimler (' + un.length + ')</b> — Sözlük\'e eklenmeli:<br>' + un.map(esc).join('<br>'));
  if (R.nolink.length) {
    /* 1.12.3: sayfa onarıcıdaki gibi: alan adı ve satır numarası bağlantıdır, tıklayınca o alanın değeri seçilir ve editör oraya
       kayar; bağlanacak ifadeyi seçip "Seçimi bağla"ya basılır. Konum yalnız infobox alanı (description, effect) olabilir. */
    var TA = document.getElementById('wpTextbox1');
    var reEsc = function (x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var locate = function (w) {
      var txt = getText(), m = new RegExp('^\\|\\s*' + reEsc(w) + '\\s*=[ \\t]?', 'm').exec(txt); if (!m) return null;
      var st = m.index + m[0].length, en = txt.indexOf('\n', st); if (en < 0) en = txt.length;
      return { st: st, en: en, line: txt.slice(0, st).split('\n').length };
    };
    var goTo = function (w) {
      var p = locate(w); if (!p) { alert(w + ' alanı bulunamadı.'); return; }
      try { $(TA).textSelection('setSelection', { start: p.st, end: p.en }); $(TA).textSelection('scrollToCaretPosition'); }
      catch (e) { if (TA) { TA.focus(); TA.setSelectionRange(p.st, p.en); } }
      var ed = document.querySelector('.cm-editor') || TA; if (ed) ed.scrollIntoView({ block: 'nearest' });
    };
    var whereA = function (w) { if (!w) return ''; var p = locate(w); return ' — <a href="#" class="so-go" data-w="' + esc(w) + '" title="Konuma git">' + esc(w) + (p ? ' · satır ' + p.line : '') + '</a>'; };
    var ub = log('<b>Hedefi belli ama metinde bulunamadı (' + R.nolink.length + ')</b> — konuma tıkla, karşılığını seç, düğmeye bas:');
    if (!TEST) {
      ub.addEventListener('mousedown', function (e) { if (e.target.closest('.so-go, .so-lk')) e.preventDefault(); });
      ub.addEventListener('click', function (e) { var g = e.target.closest('.so-go'); if (g) { e.preventDefault(); goTo(g.getAttribute('data-w')); } });
    }
    R.nolink.forEach(function (u) {
      var row = document.createElement('div'); row.style.margin = '2px 0';
      row.innerHTML = '<button type="button" class="so-lk">Seçimi bağla</button> ' + esc(u.tg) + ' <span style="color:#777">(EN: ' + esc(u.d) + ')</span>' + whereA(u.w);
      row.querySelector('button').onclick = function () {
        var sel = ''; try { sel = $(TA).textSelection('getSelection'); } catch (e) { sel = TA.value.slice(TA.selectionStart, TA.selectionEnd); }
        if (!sel || /[\[\]\n|]/.test(sel)) { alert('Önce düzenleme kutusunda bağlanacak ifadeyi seç (tek satır, köşeli parantezsiz).'); return; }
        var lk = sameFirst(sel, u.tg) ? '[[' + sel + ']]' : '[[' + u.tg + '|' + sel + ']]';
        try { $(TA).textSelection('replaceSelection', lk); }
        catch (e) { var a = TA.selectionStart, b = TA.selectionEnd; setText(TA.value.slice(0, a) + lk + TA.value.slice(b)); }
        row.style.opacity = '.5'; this.textContent = 'Bağlandı';
      };
      ub.appendChild(row);
    });
  }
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
          var hv = em ? em[1].split(/\s*,\s*/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
          add.forEach(function (t) { if (hv.indexOf(t) < 0) hv.push(t); });
          var part = lab + ': ' + hv.join(', ');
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
  /* --- Saccharose kutusu: depoda olmayan yeni malzemeler --- */
  if (!TEST && (!GR || GR.sacc)) {
    log('<hr><b>Saccharose metni</b> — ' + (MID ? '<a href="https://saccharose.wiki/genshin/items/' + esc(MID) + '" target="_blank" rel="noopener">malzemenin Saccharose sayfasını aç</a>' : 'malzemenin Saccharose sayfasını aç') + ' (Output Language: Turkish); Türkçe adı ve açıklamayı yapıştır:'
      + '<br><input id="so-msad" style="width:100%;box-sizing:border-box" placeholder="Ad" value="' + esc((SM && SM.tr) || '') + '">'
      + '<br><textarea id="so-msac" style="width:100%;height:70px;font:12px monospace;box-sizing:border-box" placeholder="Açıklama">' + esc((SM && SM.descTr) || '') + '</textarea>'
      + '<br><button type="button" id="so-ms-go">Kaydet ve yeniden çalıştır</button>' + (SM ? ' <button type="button" id="so-ms-del">Kayıtlı metni sil</button>' : ''));
    P.querySelector('#so-ms-go').onclick = async function () {
      var o = { tr: P.querySelector('#so-msad').value.trim(), descTr: P.querySelector('#so-msac').value.trim().replace(/\r/g, '') };
      if (!o.tr && !o.descTr) { alert('Ad ya da açıklama gir.'); return; }
      await iset(SKEY, o); setText(ORIG); P.remove(); rerun();
    };
    var md = P.querySelector('#so-ms-del'); if (md) md.onclick = async function () { await idel(SKEY); setText(ORIG); P.remove(); rerun(); };
  }
  if (!TEST) {
    log('<br><button id="so-undo">Geri al</button> <button id="so-diff">Değişiklikleri göster</button> <button id="so-ref">Veriyi yenile</button>');
    P.querySelector('#so-undo').onclick = function () { setText(ORIG); log('Geri alındı.'); };
    P.querySelector('#so-diff').onclick = function () { var d = document.getElementById('wpDiff'); if (d) d.click(); };
    P.querySelector('#so-ref').onclick = async function () { await S.refreshVer(); await idel('tmEN'); await idel('tmTR'); S.clearTM(); await gameData(true); await itemData(true); await en2trMap(true); await learnMat(true); log('Veri yenilendi; aracı yeniden çalıştır.'); };
  }
  window.sayfaOnariciRapor = R;
  if (TEST) TEST.R = R;
  return true;
}

S.malzeme = malzeme;
})(window.GITR_SO);
