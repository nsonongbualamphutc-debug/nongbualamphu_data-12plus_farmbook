/* บัญชีข้อมูลผู้ประกอบการ 12Plus+ · app.js — ใช้ร่วมกันทั้งหน้ามือถือ (index.html) และหน้าคอม (desktop.html) */

{
'use strict';
var F = window.FB, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = F.esc, fmt = F.fmt, money = F.money, num = F.num;
var app = $('#app'), DESK = document.documentElement.classList.contains('desk');
var ST = { tab: 'home', stack: [], year: F.THIS.y, hYear: F.THIS.y, wz: null, ob: null, mode: 'real', sim: { price: 0, vol: 0, raw: 0, labor: 0, tool: 0 } };
var SET = Object.assign({ fs: 1, autoRead: false }, F.readLS(F.LS.set, {}));
var CATS = [['all', 'ทั้งหมด'], ['plant', 'พืชและข้าว'], ['animal', 'ปศุสัตว์'], ['fish', 'ประมง'], ['craft', 'หัตถกรรม/ผ้า']];
var PAL = ['#E0598F', '#B8326C', '#D9A13A', '#2F6FD8', '#1A8F55', '#8E2152', '#C2386F', '#7A5A12'];

var I = {
  cal: '<svg class="i" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M3.5 10h17M3.5 15h17M9.5 10v10.5M15 10v10.5"/></svg>',
  coin: '<svg class="i" viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
  box: '<svg class="i" viewBox="0 0 24 24"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
  cart: '<svg class="i" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/></svg>',
  seed: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21v-9M12 12C12 7 8 4 3 4c0 5 4 8 9 8zM12 12c0-4 3-7 8-7 0 4-3 7-8 7z"/></svg>',
  pause: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>',
  pin: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  camera: '<svg class="i" viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24" style="width:18px;height:18px"><path d="m5 12 5 5 9-10"/></svg>',
  tool: '<svg class="i" viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>',
  tag: '<svg class="i" viewBox="0 0 24 24"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="8" cy="8" r="1.5"/></svg>',
  trend: '<svg class="i" viewBox="0 0 24 24"><path d="m3 17 6-6 4 4 8-8M15 7h6v6"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24"><path d="m3 7 6 6 4-4 8 8M15 17h6v-6"/></svg>',
  alert: '<svg class="i" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
  target: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
  edit: '<svg class="i" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  trash: '<svg class="i" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  copy: '<svg class="i" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  left: '<svg class="i" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg class="i" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  speak: '<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  mic: '<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  calc: '<svg class="i" viewBox="0 0 24 24" style="width:18px;height:18px"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M8 18h2M12 18h4"/></svg>',
  search: '<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  logout: '<svg class="i" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  swap: '<svg class="i" viewBox="0 0 24 24"><path d="M7 16V4M3 8l4-4 4 4M17 8v12M21 16l-4 4-4-4"/></svg>',
  user: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  sync: '<svg class="i" viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
  chart: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/></svg>',
  flask: '<svg class="i" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3M7 15h10"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  fire: '<svg class="i" viewBox="0 0 24 24"><path d="M12 22c4 0 7-3 7-7 0-5-4-6-4-11-3 2-5 5-5 8-1-1-2-2-2-4-2 2-3 4-3 7 0 4 3 7 7 7z"/></svg>',
  shield: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  shop: '<svg class="i" viewBox="0 0 24 24"><path d="M3 9h18l-1-5H4zM5 9v11h14V9M9 20v-6h6v6"/></svg>',
  rocket: '<svg class="i" viewBox="0 0 24 24"><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 5-9 13-9 0 8-5 12-9 13z"/><circle cx="15" cy="9" r="1.5"/></svg>',
  book: '<svg class="i" viewBox="0 0 24 24"><path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M18 20V8M8 8h6M8 12h6"/></svg>',
  map: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'
};

/* ---------- เครื่องมือ UI ---------- */
/* ช่องตัวเลขทุกช่อง (.field.num): รับเฉพาะตัวเลข จุด และจุลภาค · กันพิมพ์ติดลบหรือตัวอักษรแล้วระบบกลายเป็น 0 เงียบ ๆ */
document.addEventListener('input', function (e) {
  var el = e.target; if (!el || !el.classList || !el.classList.contains('num') || el.tagName !== 'INPUT') return;
  var v = el.value, c = v.replace(/[^0-9๐-๙.,]/g, ''), d = c.indexOf('.');
  if (d >= 0) c = c.slice(0, d + 1) + c.slice(d + 1).replace(/\./g, '');
  if (c !== v) { var p = Math.max(0, (el.selectionStart || c.length) - (v.length - c.length)); el.value = c; try { el.setSelectionRange(p, p); } catch (x) {} toast('ช่องนี้ใส่ได้เฉพาะตัวเลข'); }
}, true);
function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
function buzz() { try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} }
function saveSet() { F.writeLS(F.LS.set, SET); document.documentElement.style.setProperty('--fs', SET.fs); }
function speak(text) {
  try { if (!('speechSynthesis' in window)) { toast('เครื่องนี้อ่านออกเสียงไม่ได้'); return; } speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'th-TH'; u.rate = .92; var v = speechSynthesis.getVoices().filter(function (x) { return /th/i.test(x.lang); })[0]; if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
}
var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(input) {
  if (!SR) { toast('เครื่องนี้พูดใส่ตัวเลขไม่ได้ ให้พิมพ์แทน'); return; }
  try { var r = new SR(); r.lang = 'th-TH'; toast('พูดตัวเลขได้เลย…'); r.onresult = function (e) { var n = thaiNum(e.results[0][0].transcript); if (n != null) { input.value = fmt(n); input.dispatchEvent(new Event('input', { bubbles: true })); toast('ได้ยินว่า ' + fmt(n)); } else toast('ฟังไม่ชัด ลองอีกครั้ง'); }; r.onerror = function () { toast('ใช้ไมโครโฟนไม่ได้ ให้พิมพ์แทน'); }; r.start(); } catch (e) { toast('ใช้ไมโครโฟนไม่ได้ ให้พิมพ์แทน'); }
}
function thaiNum(t) {
  var d = String(t).replace(/[,\s]/g, '').match(/[\d.]+/); if (d) return +d[0];
  var D = { 'ศูนย์': 0, 'หนึ่ง': 1, 'เอ็ด': 1, 'สอง': 2, 'ยี่': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6, 'เจ็ด': 7, 'แปด': 8, 'เก้า': 9 }, U = { 'สิบ': 10, 'ร้อย': 100, 'พัน': 1e3, 'หมื่น': 1e4, 'แสน': 1e5, 'ล้าน': 1e6 };
  var keys = Object.keys(D).concat(Object.keys(U)).sort(function (a, b) { return b.length - a.length; }), s = String(t).replace(/\s/g, ''), total = 0, cur = 0, found = false, i = 0;
  while (i < s.length) { var m = null; keys.some(function (k) { if (s.substr(i, k.length) === k) { m = k; return true; } return false; }); if (!m) { i++; continue; } found = true; i += m.length; if (m in D) cur = D[m]; else { var u = U[m]; if (u === 1e6) { total = (total + (cur || 1)) * 1e6; cur = 0; } else { total += (cur || 1) * u; cur = 0; } } }
  return found ? total + cur : null;
}
function numIn(id, val, unit, opt) {
  opt = opt || {};
  return '<div class="bign"><input class="field num" id="' + id + '" inputmode="decimal" autocomplete="off" value="' + (val === '' || val == null ? '' : esc(fmt(val))) + '" placeholder="0"><span class="u">' + esc(unit || '') + '</span></div>'
    + '<div class="chips" style="margin-top:8px">' + (SR ? '<button type="button" class="mini" data-mic="' + id + '">' + I.mic + ' พูดตัวเลข</button>' : '') + (opt.extra || '') + '</div>';
}
function bindNum(root) {
  $$('input[inputmode=decimal]', root).forEach(function (el) {
    el.addEventListener('focus', function () { if (el.value) el.value = String(num(el.value)); setTimeout(function () { try { if (document.activeElement === el) el.select(); } catch (e) {} }, 30); });
    el.addEventListener('blur', function () { if (el.value !== '') el.value = fmt(num(el.value)); });
  });
  $$('[data-mic]', root).forEach(function (b) { b.onclick = function () { listen($('#' + b.dataset.mic)); }; });
}
function countUp(root) {
  $$('[data-count]', root).forEach(function (el) {
    var to = +el.dataset.count, dec = +(el.dataset.dec || 0), fmtf = el.dataset.short ? F.short : function (v) { return fmt(v, dec); }, t0 = performance.now(), dur = 900;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = fmtf(to); return; }
    (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtf(to * e); if (k < 1) requestAnimationFrame(step); })(t0);
  });
}
function confetti() {
  var c = document.createElement('div'); c.className = 'confetti'; var cols = ['#E0598F', '#F5B8CF', '#D9A13A', '#FFE29A', '#B8326C', '#5BD192'];
  for (var i = 0; i < 80; i++) { var b = document.createElement('i'); b.style.left = Math.random() * 100 + '%'; b.style.background = cols[i % cols.length]; b.style.animationDelay = Math.random() * .6 + 's'; b.style.animationDuration = 1.8 + Math.random() * 1.4 + 's'; c.appendChild(b); }
  document.body.appendChild(c); setTimeout(function () { c.remove(); }, 3600);
}
function confirmBox(title, text, okText, cb, danger, img) {
  var d = document.createElement('div'); d.className = 'cdlg';
  d.innerHTML = '<div class="card stack" style="padding-top:' + (img ? '10px' : '18px') + '">' + (img ? '<img src="' + img + '" alt="">' : '') + '<h2>' + esc(title) + '</h2><p class="muted" style="margin:6px 0 0">' + esc(text) + '</p><div class="grid2"><button class="btn" data-x>ยกเลิก</button><button class="btn ' + (danger ? 'danger' : 'pri') + '" data-ok>' + esc(okText) + '</button></div></div>';
  document.body.appendChild(d);
  d.onclick = function (e) { if (e.target === d) d.remove(); };
  d.querySelector('[data-x]').onclick = function () { d.remove(); };
  d.querySelector('[data-ok]').onclick = function () { d.remove(); cb(); };
}
var tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl);
function showTip(html, x, y) { tipEl.innerHTML = html; tipEl.classList.add('on'); var w = tipEl.offsetWidth, h = tipEl.offsetHeight; tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; tipEl.style.top = Math.max(8, y - h - 14) + 'px'; }
function hideTip() { tipEl.classList.remove('on'); }
document.addEventListener('scroll', hideTip, true);
function openSheet(html, bind) { $('#sheetBody').innerHTML = html; $('#sheet').classList.add('on'); $('#sheetBg').classList.add('on'); $('#sheet').scrollTop = 0; bindNum($('#sheetBody')); if (bind) bind($('#sheetBody')); }
function closeSheet() { $('#sheet').classList.remove('on'); $('#sheetBg').classList.remove('on'); }
function sheetOpen() { return $('#sheet').classList.contains('on'); }
$('#sheetBg').onclick = closeSheet;

/* ---------- ข้อมูลของฉัน ---------- */
function me() { return F.getMe(); }
function DBx() { return F.db(); }
function ent(id) { return DBx().enterprises.filter(function (e) { return e.id === id; })[0]; }
function farm() { return ent(me().farm_id); }
function profile() { var id = me().farm_id; return DBx().farm_profile.filter(function (f) { return f.farm_id === id; })[0] || { farm_id: id, standards: [], channels: [] }; }
function lines() { var id = me().farm_id; return DBx().product_lines.filter(function (l) { return l.farm_id === id; }); }
function assets() { var id = me().farm_id; return DBx().assets.filter(function (a) { return a.farm_id === id; }); }
function myRecs() { var id = me().farm_id; return DBx().monthly.filter(function (r) { return r.farm_id === id; }).sort(function (a, b) { return F.ym(b) - F.ym(a) || (a.line > b.line ? 1 : -1); }); }
function P() { return F.prod((farm() || {}).product_id); }
/* ตัวเลือกผลิตภัณฑ์ = ที่กลุ่มเพิ่มเอง + รายการมาตรฐานของสินค้า + ที่เคยกรอก (เพิ่ม "อื่น ๆ" แล้วตัวเลือกเดิมต้องไม่หาย) */
function lineNames() {
  var w = ST.wz && ST.wz.rec, all = lines().map(function (x) { return x.name; }).concat(P().lines, myRecs().map(function (r) { return r.line; }), w && w.farm_id === me().farm_id ? [w.line] : []);
  return all.map(function (n) { return String(n || '').trim(); }).filter(function (n, i, a) { return n && a.indexOf(n) === i; });
}
function lineUnit(name) { var l = lines().filter(function (x) { return x.name === name; })[0]; var last = myRecs().filter(function (r) { return r.line === name && r.unit; })[0]; return (l && l.unit) || (last && last.unit) || P().unit; }
function lastMonth() { return F.THIS.m === 1 ? { y: F.THIS.y - 1, m: 12 } : { y: F.THIS.y, m: F.THIS.m - 1 }; }
function monthName(y, m) { return F.MONTHS[m - 1] + ' ' + y; }
function recsOf(y, m) { return myRecs().filter(function (r) { return +r.year === y && +r.month === m; }); }
/* ---------- กลุ่มเดียว หลายคนกรอก: 1 ครั้งที่บันทึก = 1 รายการ ---------- */
function isMine(r) { return F.samePerson(r, { reporter: me().reporter, phone: me().phone }); }
function ownOf(y, m) { return recsOf(y, m).filter(isMine); }
function sameMonth(rec) { var l = String(rec.line || '').trim(); return recsOf(+rec.year, +rec.month).filter(function (r) { return r.id !== rec.id && String(r.line).trim() === l; }); }
function mineIn(rec) { return guest() ? [] : sameMonth(rec).filter(isMine); }
function people(rs) { var u = []; rs.forEach(function (r) { if (!u.some(function (x) { return F.samePerson(x, r); })) u.push(r); }); return u.length; }
function periodKey(rec) { return [rec.line, rec.year, rec.month, me().reporter, me().phone].join('|'); }
/* คนเดิมกรอกสินค้าเดิม เดือนเดิม: ต้องเลือกก่อนว่าจะเพิ่มรายการใหม่หรือแก้ของเดิม */
function mustAsk() { var W = ST.wz; return !W.edit && W.addKey !== periodKey(W.rec) && mineIn(W.rec).length > 0; }
function recSum(r) { var c = r._c || {}, t = [c.output ? 'ผลิต ' + fmt(c.output) + ' ' + r.unit : '', c.sold ? 'ขาย ' + fmt(c.sold) + ' ' + r.unit + ' ได้เงิน ' + money(c.revenue) + ' บาท' : '', c.cost_total ? 'จ่าย ' + money(c.cost_total) + ' บาท' : ''].filter(Boolean).join(' · '); return t || 'ไม่มีการผลิตและไม่ได้ขาย'; }
function existHTML() {
  var W = ST.wz, rec = W.rec, mine = mineIn(rec), n = people(sameMonth(rec).filter(function (r) { return !isMine(r); })), h = '';
  if (W.edit || guest()) return '';
  if (mustAsk()) h += '<div class="warn askdup">' + I.alert + '<div style="flex:1"><b>คุณเคยกรอก ' + esc(rec.line) + ' เดือน' + F.MONTHS[rec.month - 1] + ' แล้ว</b>'
    + mine.map(function (r) { return '<div class="dupr"><span>' + esc(recSum(r)) + '</span><button type="button" class="btn sm" data-editex="' + r.id + '">' + I.edit + ' แก้รายการเดิม</button></div>'; }).join('')
    + '<button type="button" class="btn sm pri" data-addnew>' + I.plus + ' เพิ่มเป็นรายการใหม่</button></div></div>';
  else if (mine.length) h += '<div class="warn note g">' + I.plus + '<span>เพิ่มเป็นรายการใหม่ ใส่เฉพาะยอดที่เพิ่ม ไม่ต้องรวมยอดที่กรอกไปแล้ว</span></div>';
  if (!mine.length || n) h += '<div class="warn note">' + I.user + '<span>' + (n ? 'คนอื่นในกลุ่มกรอกเดือนนี้แล้ว ' + n + ' คน · ' : '') + 'ใส่เฉพาะยอดของตัวเอง ระบบรวมยอดทุกคนในกลุ่มให้เอง</span></div>';
  return h;
}
function bindExist(root, again) {
  $$('[data-editex]', root).forEach(function (b) { b.onclick = function () { var r = myRecs().filter(function (x) { return x.id === b.dataset.editex; })[0]; if (!r) return again(); startWizard(r); saveDraft(); again(); scrollTo(0, 0); }; });
  var ad = $('[data-addnew]', root); if (ad) ad.onclick = function () {
    var W = ST.wz, old = mineIn(W.rec).filter(function (r) { return r.forecast_qty !== '' && r.forecast_qty != null; }).pop();
    W.addKey = periodKey(W.rec); if (old && (W.rec.forecast_qty === '' || W.rec.forecast_qty == null)) W.rec.forecast_qty = num(old.forecast_qty); // คาดการณ์นับครั้งล่าสุดครั้งเดียว ใส่ค่าเดิมไว้ให้
    saveDraft(); again();
  };
}
/* หน่วยนับ: เดือนเดียวกันสินค้าเดียวกันต้องใช้หน่วยเดียวกันทั้งกลุ่ม ไม่อย่างนั้นบวกยอดกันไม่ได้ */
function monthUnit(rec) { var o = sameMonth(rec).filter(function (r) { return num(r.output_qty) || num(r.sold_qty); })[0]; return o ? o.unit : ''; }
function fixUnit() { var W = ST.wz, rec = W.rec; if (W.edit) return; var u = monthUnit(rec); if (u) { rec.unit = u; W.uLock = 1; } else if (W.uLock) { rec.unit = lineUnit(rec.line); W.uLock = 0; } }
function unitChips(rec, unit, n) {
  var lock = !ST.wz.edit && monthUnit(rec), list = lock ? [unit] : Array.from(new Set([unit].concat(F.UNITS.slice(0, n))));
  return '<label class="lbl">หน่วยนับ' + (lock ? ' <small>(เดือนนี้กลุ่มของท่านใช้หน่วยนี้)</small>' : '') + '</label><div class="chips">' + list.map(function (u) { return '<button class="chip" data-unit="' + esc(u) + '" aria-pressed="' + (u === unit) + '">' + esc(u) + '</button>'; }).join('') + '</div>';
}
/* ค่าเสื่อมเครื่องมือ: ถ้ามีคนในกลุ่มใส่ของเดือนนี้ไปแล้ว ไม่ติ๊กให้อัตโนมัติ (กันคิดซ้ำ) */
function initFixed(rec) {
  if (rec._fixedInit) return; rec._fixedInit = 1;
  if ((rec.fixed_items || []).length || sameMonth(rec).some(function (r) { return (r.fixed_items || []).length; })) return;
  rec.fixed_items = assets().map(function (a) { return { asset_id: a.id, name: a.name, amount: F.deprPerRound(a) }; });
}
/* ---------- คนกรอก ---------- */
function phoneOk(p) { return String(p || '').replace(/\D/g, '').length >= 9; }
function whoMissing() { return !guest() && !(String(me().reporter || '').trim() && phoneOk(me().phone)); }
function whoRow() {
  var W = ST.wz; if (guest()) return '';
  if (W && W.edit) return '<div class="whorow">' + I.user + '<span>ผู้กรอกรายการนี้ <b>' + esc(W.rec.reporter || '-') + '</b></span></div>';
  return '<div class="whorow">' + I.user + '<span>กรอกในชื่อ <b>' + esc(me().reporter || 'ยังไม่ได้ใส่ชื่อ') + '</b></span><button type="button" class="mini" data-who>' + I.swap + ' เปลี่ยนคนกรอก</button></div>';
}
function bindWho(again) { $$('[data-who]', app).forEach(function (b) { b.onclick = function () { whoSheet(again); }; }); }
function whoSheet(done) {
  var missing = whoMissing();
  openSheet('<div class="sh-h"><h2 id="sheetTitle">' + (missing ? 'ใส่ชื่อผู้กรอกข้อมูล' : 'เปลี่ยนคนกรอก') + '</h2><button class="ib" data-close aria-label="ปิด">✕</button></div>'
    + '<p class="muted" style="margin:0 0 4px">กลุ่ม ' + esc((farm() || {}).name || '') + (missing ? '' : ' · ตอนนี้กรอกในชื่อ ' + esc(me().reporter)) + '</p>'
    + '<label class="lbl" for="whn">ชื่อ–นามสกุล<span class="req">*</span></label><input class="field" id="whn" autocomplete="off" value="' + (missing ? esc(me().reporter || '') : '') + '">'
    + '<label class="lbl" for="whp">เบอร์โทรศัพท์<span class="req">*</span></label><input class="field" id="whp" inputmode="tel" autocomplete="off" value="' + (missing ? esc(me().phone || '') : '') + '">'
    + '<p class="errmsg" id="wherr" role="alert"></p><button class="btn pri wide" data-sv style="margin-top:14px">' + I.check + ' กรอกในชื่อนี้</button>', function (r) {
      $('[data-close]', r).onclick = closeSheet; $('#whn').focus();
      $('[data-sv]', r).onclick = function () {
        var n = $('#whn').value.replace(/\s+/g, ' ').trim(), p = $('#whp').value.trim();
        if (!n) { $('#wherr').textContent = 'กรอกชื่อ–นามสกุล'; $('#whn').focus(); buzz(); return; }
        if (!phoneOk(p)) { $('#wherr').textContent = 'เบอร์โทรศัพท์ไม่ครบ (9–10 หลัก)'; $('#whp').focus(); buzz(); return; }
        F.setMe({ reporter: n, phone: p }); if (ST.wz && !ST.wz.edit) { ST.wz.rec.reporter = n; saveDraft(); }
        closeSheet(); paintTop(); toast('กรอกในชื่อ ' + n); done && done();
      };
    });
}
/* เปลี่ยนคนกรอกจากเมนู: ล้างที่กรอกค้างของคนก่อน แล้วเริ่มกรอกใหม่ */
function nextPerson(preset) { whoSheet(function () { clearDraft(); ST.wz = null; go('entry', { preset: preset || lastMonth() }); }); }
/* เตรียมรายการก่อนส่ง: ของใหม่ = ชื่อ/เบอร์ของเครื่องนี้ · แก้ไข = คงชื่อผู้กรอกเดิม ไม่ส่งเบอร์ (ชีตเก็บเบอร์เดิมไว้) */
function stampRec(out) {
  var W = ST.wz; trimLinks(out); delete out.none; delete out._fixedInit;
  if (W.edit) { delete out.phone; return out; }
  delete out.phone4; out.reporter = me().reporter || ''; out.phone = me().phone || '';
  if (!guest()) { W.newId = W.newId || F.newId('M'); out.id = W.newId; saveDraft(); } // รหัสเดิมทุกครั้งที่กดซ้ำ ชีตจะไม่เกิดรายการเบิ้ล
  return out;
}
function initials(n) { n = String(n || '').replace(/^(วิสาหกิจชุมชน|วิสาหกิจ|กลุ่ม|นางสาว|นาย|นาง)\s*/, ''); return n.charAt(0) || '?'; }
function colorOf(id) { var h = 0; String(id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 997; }); return PAL[h % PAL.length]; }
function guest() { return !!me().guest; }

/* ---------- ส่วนหัว / นำทาง ---------- */
function paintTop() {
  var f = farm(), p = P(), onb = !f;
  document.body.classList.toggle('ob', onb);
  $('#top').hidden = onb; $('#nav').hidden = onb;
  var rb = '';
  if (!onb && guest()) rb = '<div class="ribbon p">' + I.flask + '<span>โหมดทดลอง · กำลังดูตัวอย่างของกลุ่มอื่น ไม่บันทึกจริง</span><button data-reg>ลงทะเบียนของฉัน</button></div>';
  else if (!onb && F.DEMO) rb = '<div class="ribbon y">' + I.alert + '<span>โหมดสาธิต · ตัวเลขส่วนใหญ่เป็นข้อมูลตัวอย่าง</span></div>';
  $('#ribbons').innerHTML = rb;
  var rg = $('[data-reg]'); if (rg) rg.onclick = logout;
  if (onb) return;
  $('#topAv').src = p.icon;
  $('#topName').textContent = f.name;
  $('#topSub').textContent = p.name + ' · อ.' + (f.district || '-') + (me().reporter ? ' · ' + me().reporter : '');
  $('#syncDot').className = 'dot' + (F.queueSize() || (DBx() && DBx().offline) ? ' off' : '');
  var lm = lastMonth(), b = $('#navBadge'); b.hidden = !!ownOf(lm.y, lm.m).length || guest(); b.textContent = '1';
  $$('.nav button').forEach(function (x) { x.setAttribute('aria-current', x.dataset.tab === ST.tab ? 'page' : 'false'); });
  $('#btnBack').hidden = !canBack();
}
function canBack() { return (ST.tab === 'entry' && ST.wz && ST.wz.step > 0) || ST.stack.length > 0 || ST.tab !== 'home'; }
function goBack() {
  if (sheetOpen()) return closeSheet();
  if (ST.tab === 'entry' && ST.wz && ST.wz.step > 0) { ST.wz.step--; saveDraft(); render(); scrollTo(0, 0); return; }
  var prev = ST.stack.pop() || 'home'; if (prev === ST.tab) prev = 'home';
  ST.tab = prev; render(); scrollTo(0, 0);
}
$('#btnBack').onclick = goBack;
$$('.nav button').forEach(function (b) { b.onclick = function () { go(b.dataset.tab); }; });
$('#btnWho').onclick = $('#btnAcc').onclick = accountSheet;
$('#btnSpeak').onclick = function () { var h = $('h1', app) || $('h2', app); speak((h ? h.textContent : '') + ' ' + ($('.help span', app) ? $('.help span', app).textContent : '')); };
// ปุ่มย้อนกลับของมือถือ
history.replaceState({ k: 0 }, '');
window.addEventListener('popstate', function () { if (!farm()) { if (ST.ob && ST.ob.step > 0) { ST.ob.step--; renderOnboard(); } } else goBack(); history.pushState({ k: 1 }, ''); });
history.pushState({ k: 1 }, '');

function go(tab, opt) {
  if (tab === 'entry' && !(opt && opt.keep)) startWizard(opt && opt.rec, opt && opt.preset);
  if (tab !== ST.tab) { ST.stack.push(ST.tab); if (ST.stack.length > 12) ST.stack.shift(); }
  ST.tab = tab; closeSheet(); hideTip(); render(); scrollTo(0, 0);
}
function render() {
  document.body.classList.toggle('wz', !DESK && ST.tab === 'entry' && !!farm());
  paintTop();
  if (!farm()) return renderOnboard();
  ({ home: renderHome, history: renderHistory, entry: DESK ? renderEntryDesk : renderWizard, farm: renderFarm, more: renderMore, backfill: renderBackfill })[ST.tab]();
  paintTop(); countUp(app);
}

/* ---------- บัญชี / ออกจากระบบ ---------- */
function accountSheet() {
  var f = farm(), m0 = me(), q = F.queueSize();
  if (!f) { F.setMe({ farm_id: '', guest: false }); ST.stack = []; render(); return toast('ยังไม่ได้เลือกกลุ่ม หรือกลุ่มนี้ถูกลบแล้ว'); } // กลุ่มถูกลบจากเครื่องอื่น
  var p = P();
  openSheet('<div class="sh-h"><h2 id="sheetTitle">บัญชีของฉัน</h2><button class="ib" data-close aria-label="ปิด">✕</button></div>'
    + '<div class="acc"><img src="' + p.icon + '" alt=""><div style="flex:1;line-height:1.3"><b style="font-family:var(--fh);font-size:1.1rem">' + esc(f.name) + '</b><div style="opacity:.9;font-size:.86rem">' + esc(p.name) + ' · อ.' + esc(f.district || '-') + '</div><div style="opacity:.9;font-size:.86rem">' + I.user + ' ' + esc(m0.reporter || '-') + ' ' + esc(m0.phone || '') + '</div></div></div>'
    + '<div class="menu" style="margin-top:14px">'
    + (guest() ? '' : '<button class="li" data-a="who"><span class="ic">' + I.user + '</span><span><b>เปลี่ยนคนกรอก</b><small>ให้คนอื่นในกลุ่มใช้เครื่องนี้กรอกต่อ</small></span><span class="r">' + I.right + '</span></button>')
    + '<button class="li" data-a="farm"><span class="ic">' + I.shop + '</span><span><b>ข้อมูลผู้ประกอบการของฉัน</b><small>โปรไฟล์ ผลิตภัณฑ์ เครื่องมือ</small></span><span class="r">' + I.right + '</span></button>'
    + '<button class="li" data-a="sync"><span class="ic">' + I.sync + '</span><span><b>การส่งข้อมูล</b><small>' + (F.DEMO ? 'โหมดสาธิต เก็บในเครื่องนี้' : q ? 'รอส่ง ' + q + ' รายการ · แตะเพื่อส่งเลย' : 'ส่งครบแล้ว') + '</small></span><span class="r">' + I.right + '</span></button>'
    + '<button class="li" data-a="sum"><span class="ic">' + I.chart + '</span><span><b>ภาพรวมทั้งจังหวัด</b><small>แดชบอร์ดสรุปผล 14 สินค้า</small></span><span class="r">' + I.right + '</span></button>'
    + '<button class="li" data-a="switch"><span class="ic">' + I.swap + '</span><span><b>เปลี่ยนกลุ่ม/ผู้ประกอบการ</b><small>สำหรับผู้กรอกหลายกลุ่ม</small></span><span class="r">' + I.right + '</span></button>'
    + '</div><button class="btn danger wide" data-a="out" style="margin-top:8px">' + I.logout + ' ออกจากระบบ</button>'
    + (!guest() && /บัญชีฟาร์ม|บัญชีข้อมูลผู้ประกอบการ/.test(f.updated_by || '') ? '<button class="btn wide" data-a="del" style="margin-top:10px;background:var(--bad);border-color:var(--bad);color:#fff">' + I.trash + ' ลบบัญชี</button><p class="muted" style="font-size:.8rem;margin:6px 2px 0;text-align:center">ลบกลุ่มนี้และข้อมูลทั้งหมดของกลุ่ม กู้คืนไม่ได้</p>' : ''), function (r) {
      $('[data-close]', r).onclick = closeSheet;
      $$('[data-a]', r).forEach(function (b) {
        b.onclick = function () {
          var a = b.dataset.a;
          if (a === 'who') { closeSheet(); nextPerson(); }
          if (a === 'farm') go('farm');
          if (a === 'sync') { closeSheet(); if (F.DEMO) toast('โหมดสาธิต: ข้อมูลอยู่ในเครื่องนี้'); else F.flushQueue().then(function (n) { var rj = F.rejected(); toast((n ? 'ส่งแล้ว ' + n + ' รายการ' : 'ไม่มีรายการค้างส่ง') + (rj.length ? ' · ส่งไม่ผ่าน ' + rj.length + ' รายการ: ' + rj[rj.length - 1].error : '')); paintTop(); }); }
          if (a === 'sum') location.href = 'summary.html' + (F.DEMO ? '?demo=1' : '') + '#p' + P().n;
          if (a === 'switch') { closeSheet(); confirmBox('เปลี่ยนกลุ่ม?', 'ข้อมูลที่ส่งแล้วไม่หาย ชื่อผู้กรอกยังจำไว้', 'เปลี่ยนกลุ่ม', function () { F.setMe({ farm_id: '', guest: false }); ST.ob = { step: 1, cat: 'all', q: '' }; ST.tab = 'home'; ST.stack = []; render(); }, false, 'assets/img/mascot/kk-calc.webp'); }
          if (a === 'del') { closeSheet(); deleteGroup(f, function () { F.setMe({ farm_id: '', guest: false, pin: '' }); ST.ob = { step: 1, cat: 'all', q: '' }; ST.tab = 'home'; ST.stack = []; render(); }); }
          if (a === 'out') { closeSheet(); confirmBox('ออกจากระบบ?', 'เครื่องนี้จะลืมกลุ่มและชื่อผู้กรอก ข้อมูลที่บันทึกแล้วยังอยู่ครบ', 'ออกจากระบบ', logout, true, 'assets/img/mascot/kk-welcome.webp'); }
        };
      });
    });
}
function logout() {
  try { localStorage.removeItem(F.LS.me); localStorage.removeItem(F.LS.draft); } catch (e) {}
  ST = Object.assign(ST, { tab: 'home', stack: [], wz: null, ob: { step: 0 }, mode: 'real' });
  closeSheet(); render(); scrollTo(0, 0); toast('ออกจากระบบแล้ว');
}

/* =====================================================================
   เริ่มใช้งาน: ต้อนรับ → เลือกสินค้า → เลือกกลุ่ม/ลงทะเบียน → ผู้กรอก
   ===================================================================== */
function provinceStats() {
  var D = DBx(), rev = 0, farms = {};
  D.monthly.forEach(function (r) { rev += r._c.revenue; farms[r.farm_id] = 1; });
  return { rev: rev, groups: D.enterprises.length, active: Object.keys(farms).length };
}
function productStats(pid) {
  var rs = DBx().monthly.filter(function (r) { return r.product_id === pid; }), pw = 0, sw = 0, farms = {};
  rs.forEach(function (r) { if (r._c.sold && r._c.price) { pw += r._c.price * r._c.sold; sw += r._c.sold; } farms[r.farm_id] = 1; });
  return { groups: DBx().enterprises.filter(function (e) { return e.product_id === pid; }).length, price: sw ? pw / sw : null, active: Object.keys(farms).length };
}
/* ตัวเลือกตำบลของอำเภอ */
function tambonOpts(d, sel) { return '<option value="">' + (d ? 'เลือกตำบล' : 'เลือกอำเภอก่อน') + '</option>' + (F.TAMBONS[d] || []).map(function (t) { return '<option value="' + esc(t) + '"' + (t === sel ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); }
function renderOnboard() {
  var o = ST.ob = ST.ob || { step: 0 }; o.cat = o.cat || 'all'; o.q = o.q || '';
  var head = function (n) { return '<div class="obh"><button class="ib" data-back aria-label="ย้อนกลับ">' + I.left + '</button><div class="steps">' + [1, 2, 3].map(function (k) { return '<i class="' + (k <= n ? 'on' : '') + '"></i>'; }).join('') + '</div><span class="muted" style="font-size:.82rem;font-weight:600">ขั้น ' + n + '/3</span></div>'; };
  var h = '';
  if (o.step === 0) {
    var ps = provinceStats();
    h = '<section class="welcome"><img class="bg" src="assets/img/scenes/summary-hero.webp" alt=""><div class="in">'
      + '<span class="brandpill"><img src="assets/img/brand/seal-s.webp" alt="ตราจังหวัดหนองบัวลำภู"><span>จังหวัดหนองบัวลำภู<small>Nong Bua Lam Phu Province</small></span></span>'
      + '<img class="mas" src="assets/img/mascot/kk-welcome.webp" alt="น้องกาบแก้ว">'
      + '<div class="wbrand"><i>12 Plus</i><sup>+</sup><span>Enterprise Ledger · <span style="white-space:nowrap">บัญชีข้อมูลผู้ประกอบการ</span></span></div><h1>เปลี่ยนตัวเลขผู้ประกอบการ<br><em>ให้เป็นกำไรที่มองเห็น</em></h1>'
      + '<p class="lead">ระบบกรอกข้อมูลการผลิตรายเดือนของผู้ผลิตสินค้าอัตลักษณ์ 14 รายการ ระบบคิดต้นทุนต่อหน่วย จุดคุ้มทุน และกำไรให้ทันที พร้อมเทียบกับทั้งจังหวัด</p>'
      + '<div class="wstats"><div><b class="num" data-count="14">14</b><span>สินค้าอัตลักษณ์</span></div><div><b class="num" data-count="' + ps.groups + '">' + ps.groups + '</b><span>กลุ่ม/ผู้ประกอบการ</span></div><div><b class="num" data-count="' + ps.rev + '" data-short="1">' + F.short(ps.rev) + '</b><span>ยอดขายรวม (บาท)</span></div></div>'
      + '<div class="acts"><button class="btn gold wide" data-start>' + I.edit + ' เริ่มกรอกข้อมูล ' + I.right + '</button><a class="btn glass wide" href="summary.html' + (F.DEMO ? '?demo=1' : '') + '">' + I.chart + ' เข้าสู่แดชบอร์ด</a><button class="btn glass wide" data-try style="grid-column:1/-1;min-height:46px;font-size:.95rem">' + I.flask + ' ทดลองดูตัวอย่างก่อน</button></div>'
      + '<div class="feat"><div><b>' + I.edit + '</b>กรอกง่าย<br>ทีละข้อ</div><div><b>' + I.calc + '</b>คิดต้นทุน<br>ให้อัตโนมัติ</div><div><b>' + I.chart + '</b>เทียบกับ<br>ทั้งจังหวัด</div><div><b>' + I.flask + '</b>จำลอง<br>สถานการณ์</div></div>'
      + '</div></section>';
  } else if (o.step === 1) {
    var counts = {}; F.PRODUCTS.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var list = F.PRODUCTS.filter(function (p) { return (o.cat === 'all' || p.cat === o.cat) && (!o.q || p.name.indexOf(o.q) >= 0); });
    h = head(1) + '<div class="obwrap"><div class="speech"><img src="assets/img/mascot/kk-welcome.webp" alt=""><div class="bub"><h1>เลือกสินค้าของท่าน</h1><p>แตะภาพสินค้าที่กลุ่มของท่านผลิต</p></div></div>'
      + '<div class="search"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="field" id="pq" placeholder="ค้นหาสินค้า เช่น ข้าว กาแฟ ผ้า" value="' + esc(o.q || '') + '"></div>'
      + '<div class="hscroll" style="margin-top:12px">' + CATS.map(function (c) { return '<button class="chip" data-cat="' + c[0] + '" aria-pressed="' + (o.cat === c[0]) + '">' + c[1] + ' <span class="n">' + (c[0] === 'all' ? 14 : counts[c[0]] || 0) + '</span></button>'; }).join('') + '</div>'
      + '<div class="pgrid in">' + list.map(function (p, i) {
        var s = productStats(p.id);
        return '<button class="pcard" data-pid="' + p.id + '" style="--i:' + i + '"><img class="ph" src="assets/img/products/card-' + ('0' + p.n).slice(-2) + '.webp" data-kv="' + p.kv + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=this.dataset.kv;this.parentNode.classList.add(\'nocard\')"><img class="cut" src="' + p.cut + '" alt="" loading="lazy">' + (p.gi ? '<span class="tag gi">GI</span>' : '') + '<span class="no">' + ('0' + p.n).slice(-2) + '</span>'
          + '<span class="tx"><b>' + esc(p.short) + '</b><small><span>' + s.groups + ' กลุ่ม</span>' + (s.price ? '<span>฿' + fmt(s.price, 0) + '/' + esc(p.unit) + '</span>' : '') + '</small></span></button>';
      }).join('') + '</div>' + (list.length ? '' : '<p class="muted" style="text-align:center;margin-top:30px">ไม่พบสินค้าที่ค้นหา</p>') + '</div>';
  } else if (o.step === 2) {
    var p = F.prod(o.pid), all = DBx().enterprises.filter(function (e) { return e.product_id === o.pid; });
    var dists = {}; all.forEach(function (e) { dists[e.district] = (dists[e.district] || 0) + 1; });
    var shown = all.filter(function (e) { return (!o.d || e.district === o.d) && (!o.q2 || (e.name + e.district).indexOf(o.q2) >= 0); }).sort(function (a, b) { return (a.district || '').localeCompare(b.district || '', 'th') || a.name.localeCompare(b.name, 'th'); });
    h = head(2) + '<div class="obwrap"><div class="gban"><img class="ph" src="' + p.kv + '" alt=""><img class="cut" src="' + p.cut + '" alt=""><div><span class="pill" style="background:rgba(255,255,255,.22);color:#fff">' + esc(p.name) + '</span><h1 style="margin-top:6px">ท่านอยู่กลุ่มไหน</h1><div style="opacity:.9;font-size:.88rem">' + all.length + ' กลุ่ม/ผู้ประกอบการในระบบ</div></div></div>'
      + '<div class="search" style="margin-top:14px"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="field" id="gq" placeholder="พิมพ์ชื่อกลุ่ม หรือชื่อ-นามสกุล" value="' + esc(o.q2 || '') + '"></div>'
      + '<div class="hscroll" style="margin-top:12px"><button class="chip" data-d="" aria-pressed="' + !o.d + '">ทุกอำเภอ <span class="n">' + all.length + '</span></button>' + Object.keys(dists).sort().map(function (d) { return '<button class="chip" data-d="' + esc(d) + '" aria-pressed="' + (o.d === d) + '">' + esc(d) + ' <span class="n">' + dists[d] + '</span></button>'; }).join('') + '</div>'
      + '<button class="gitem gnew" data-new style="margin-top:10px"><span class="av" style="background:var(--g1)">' + I.plus + '</span><span><b>ไม่มีชื่อกลุ่มของฉัน</b><small>ลงทะเบียนกลุ่ม/ผู้ประกอบการใหม่ ใช้เวลา 1 นาที</small></span><span class="ch">' + I.right + '</span></button>'
      + '<div class="in" style="margin-top:4px">' + shown.map(function (e, i) {
        var last = DBx().monthly.filter(function (r) { return r.farm_id === e.id; }).sort(function (a, b) { return F.ym(b) - F.ym(a); })[0];
        return '<button class="gitem" data-gid="' + e.id + '" style="--i:' + Math.min(i, 12) + '"><span class="av" style="background:' + colorOf(e.id) + '">' + esc(initials(e.name)) + '</span><span><b>' + esc(e.name) + '</b><small>' + I.map.replace('class="i"', 'class="i" style="width:14px;height:14px;vertical-align:-2px"') + ' อ.' + esc(e.district || '-') + ' · ' + (last ? '<span style="color:var(--good)">รายงานล่าสุด ' + F.MON[last.month - 1] + ' ' + last.year + '</span>' : 'ยังไม่เคยรายงาน') + '</small></span><span class="ch">' + I.right + '</span></button>';
      }).join('') + '</div>' + (shown.length ? '' : '<p class="muted" style="text-align:center">ไม่พบชื่อที่ค้นหา</p>') + '</div>';
  } else if (o.step === 3) {
    var pp = F.prod(o.pid), ng = o.ng = o.ng || { type: '', d: '' };
    h = head(2) + '<div class="obwrap"><div class="speech"><img src="assets/img/mascot/kk-calc.webp" alt=""><div class="bub"><h1>ลงทะเบียนกลุ่ม/ผู้ประกอบการใหม่</h1><p>' + esc(pp.name) + ' · เจ้าหน้าที่จะตรวจสอบภายหลัง</p></div></div><div class="card">'
      + '<label class="lbl" for="ngn">ชื่อกลุ่ม / ชื่อกิจการ / ชื่อผู้ประกอบการ<span class="req">*</span></label><input class="field" id="ngn" autocomplete="organization" value="' + esc(ng.name || '') + '">'
      + '<label class="lbl">ประเภท<span class="req">*</span></label><div class="chips" id="ngt">' + F.ORG_TYPES.map(function (d) { return '<button class="chip" data-t="' + d + '" aria-pressed="' + (ng.type === d) + '">' + d + '</button>'; }).join('') + '</div>'
      + '<label class="lbl">อำเภอ<span class="req">*</span></label><div class="chips" id="ngd">' + F.DISTRICTS.map(function (d) { return '<button class="chip" data-dd="' + d + '" aria-pressed="' + (ng.d === d) + '">' + d + '</button>'; }).join('') + '</div>'
      + '<label class="lbl" for="ngtb">ตำบล</label><select class="field" id="ngtb">' + tambonOpts(ng.d, ng.tb) + '</select>'
      + '<label class="lbl" for="nga">ที่อยู่ <small>(บ้านเลขที่ หมู่)</small></label><input class="field" id="nga" value="' + esc(ng.addr || '') + '">'
      + '<div class="grid2"><div><label class="lbl" for="ngm">สมาชิก (คน)</label><input class="field num" id="ngm" inputmode="numeric" value="' + esc(ng.mem || '') + '"></div><div><label class="lbl" for="ngr">พื้นที่ผลิต (ไร่)</label><input class="field num" id="ngr" inputmode="decimal" value="' + esc(ng.rai || '') + '"></div></div>'
      + '<label class="lbl" for="ngs">แหล่งวัตถุดิบ</label><input class="field" id="ngs" placeholder="เช่น ปลูกเอง / รับซื้อจากสมาชิกในตำบล" value="' + esc(ng.src || '') + '">'
      + '<label class="lbl" for="ngc">กำลังการผลิตต่อเดือน <small>(' + esc(pp.unit) + ')</small></label><input class="field num" id="ngc" inputmode="decimal" value="' + esc(ng.cap || '') + '">'
      + '<p class="errmsg" id="ngerr"></p></div><button class="btn pri wide" data-addg style="margin-top:14px">บันทึกและไปต่อ ' + I.right + '</button></div>';
  } else {
    var e2 = ent(o.gid) || {}, p2 = F.prod(e2.product_id || o.pid), m0 = me();
    h = head(3) + '<div class="obwrap"><div class="gban" style="min-height:120px"><img class="ph" src="' + p2.kv + '" alt=""><img class="cut" src="' + p2.cut + '" alt=""><div><div style="opacity:.9;font-size:.84rem">กลุ่มที่เลือก</div><h1 style="font-size:1.2rem">' + esc(e2.name || '') + '</h1><div style="opacity:.9;font-size:.84rem">' + esc(p2.name) + ' · อ.' + esc(e2.district || '-') + '</div>' + (e2.has_pin ? '' : '<button class="btn sm glass" data-rn style="margin-top:8px">' + I.edit + ' แก้ชื่อ</button>') + '</div></div>'
      + '<div class="speech" style="margin-top:14px"><img src="assets/img/mascot/kk-calc.webp" alt=""><div class="bub"><h1>' + (o.viaQR ? 'สแกนสำเร็จ! ' : '') + 'ผู้กรอกข้อมูล</h1><p>' + (o.viaQR ? 'ระบบเลือกกลุ่มให้แล้ว กรอกชื่อและเบอร์ครั้งเดียว' : 'เครื่องจะจำไว้ ครั้งหน้าไม่ต้องกรอกอีก') + '</p></div></div><div class="card">'
      + '<label class="lbl" for="obn">ชื่อ–นามสกุล<span class="req">*</span></label><input class="field" id="obn" autocomplete="name" value="' + esc(m0.reporter || '') + '">'
      + '<label class="lbl" for="obp">เบอร์โทรศัพท์<span class="req">*</span> <small>ให้เจ้าหน้าที่ติดต่อกลับ</small></label><input class="field" id="obp" inputmode="tel" autocomplete="tel" value="' + esc(m0.phone || '') + '">'
      + (e2.has_pin ? '<label class="lbl" for="obk">รหัสกลุ่ม<span class="req">*</span> <small>ขอได้จากเจ้าหน้าที่</small></label><input class="field" id="obk" inputmode="numeric" maxlength="6" type="password" autocomplete="off">' : '')
      + '<p class="errmsg" id="oberr"></p></div><button class="btn pri wide" data-fin style="margin-top:14px">' + I.check + ' เริ่มกรอกข้อมูล</button></div>';
  }
  app.innerHTML = h; countUp(app);
  var bk = $('[data-back]', app); if (bk) bk.onclick = function () { o.step = o.step === 4 ? (o.fromNew ? 3 : 2) : o.step === 3 ? 2 : o.step - 1; renderOnboard(); scrollTo(0, 0); };
  if (o.step === 0) {
    $('[data-start]', app).onclick = function () { o.step = 1; renderOnboard(); scrollTo(0, 0); };
    $('[data-try]', app).onclick = function () { F.setMe({ farm_id: 'E0001', guest: true, reporter: '', phone: '' }); ST.tab = 'home'; ST.stack = []; render(); toast('โหมดทดลอง: ดูได้ทุกเมนู แต่ไม่บันทึกจริง'); };
  }
  if (o.step === 1) {
    $('#pq').oninput = function () { o.q = this.value.trim(); var pos = this.selectionStart; renderOnboard(); var q = $('#pq'); q.focus(); q.setSelectionRange(pos, pos); };
    $$('[data-cat]', app).forEach(function (b) { b.onclick = function () { o.cat = b.dataset.cat; renderOnboard(); }; });
    $$('[data-pid]', app).forEach(function (b) { b.onclick = function () { o.pid = b.dataset.pid; o.step = 2; o.d = ''; o.q2 = ''; renderOnboard(); scrollTo(0, 0); }; });
  }
  if (o.step === 2) {
    $('#gq').oninput = function () { o.q2 = this.value.trim(); var pos = this.selectionStart; renderOnboard(); var q = $('#gq'); q.focus(); q.setSelectionRange(pos, pos); };
    $$('[data-d]', app).forEach(function (b) { b.onclick = function () { o.d = b.dataset.d; renderOnboard(); }; });
    $$('[data-gid]', app).forEach(function (b) { b.onclick = function () { o.gid = b.dataset.gid; o.fromNew = false; o.step = 4; renderOnboard(); scrollTo(0, 0); }; });
    $('[data-new]', app).onclick = function () { o.step = 3; renderOnboard(); scrollTo(0, 0); };
  }
  if (o.step === 3) {
    var ng2 = o.ng;
    $$('#ngt .chip').forEach(function (c) { c.onclick = function () { ng2.type = c.dataset.t; $$('#ngt .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c); }); }; });
    $$('#ngd .chip').forEach(function (c) { c.onclick = function () { if (ng2.d !== c.dataset.dd) { ng2.d = c.dataset.dd; ng2.tb = ''; $('#ngtb').innerHTML = tambonOpts(ng2.d, ''); } $$('#ngd .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c); }); }; });
    $('[data-addg]', app).onclick = function () {
      ng2.name = $('#ngn').value.trim(); ng2.addr = $('#nga').value.trim(); ng2.tb = $('#ngtb').value; ng2.mem = $('#ngm').value; ng2.rai = $('#ngr').value; ng2.src = $('#ngs').value.trim(); ng2.cap = $('#ngc').value;
      if (!ng2.name) { $('#ngerr').textContent = 'กรอกชื่อกลุ่ม'; $('#ngn').classList.add('err'); buzz(); return; }
      if (!ng2.type || !ng2.d) { $('#ngerr').textContent = 'เลือกประเภทและอำเภอ'; buzz(); return; }
      var sim = F.findSimilar(ng2.name, o.pid);
      if (sim.length && !ng2.ok) {
        $('#ngerr').innerHTML = '<span style="display:block;color:var(--ink);font-weight:600;margin-bottom:6px">พบชื่อที่คล้ายกันในระบบแล้ว ใช่กลุ่มเดียวกันไหม?</span>' + sim.slice(0, 3).map(function (x) { return '<button class="btn sm pri" data-same="' + x.e.id + '" style="margin:0 6px 6px 0">' + I.check + ' ใช่ ' + esc(x.e.name) + ' (อ.' + esc(x.e.district || '-') + ')</button>'; }).join('') + '<button class="btn sm" data-notsame style="margin:0 6px 6px 0">ไม่ใช่ ลงทะเบียนใหม่</button>';
        $$('[data-same]', app).forEach(function (b2) { b2.onclick = function () { o.gid = b2.dataset.same; o.fromNew = false; o.step = 4; renderOnboard(); scrollTo(0, 0); }; });
        $('[data-notsame]', app).onclick = function () { ng2.ok = true; $('[data-addg]', app).click(); };
        buzz(); return;
      }
      var rec = { product_id: o.pid, district: ng2.d, name: ng2.name, address: ng2.addr, raw_source: ng2.src, monthly_capacity: num(ng2.cap) || '', updated_by: 'ผู้ประกอบการลงทะเบียนเอง (บัญชีข้อมูลผู้ประกอบการ)' };
      F.save('enterprises', rec).then(function () {
        F.save('farm_profile', { farm_id: rec.id, org_type: ng2.type, tambon: ng2.tb, address: ng2.addr, members: num(ng2.mem) || '', area_rai: num(ng2.rai) || '', raw_source: ng2.src, monthly_capacity: num(ng2.cap) || '', capacity_unit: F.prod(o.pid).unit, standards: [], channels: [] });
        o.gid = rec.id; o.fromNew = true; o.step = 4; renderOnboard(); scrollTo(0, 0); toast('ลงทะเบียนกลุ่มแล้ว');
      }).catch(function (e) { $('#ngerr').textContent = e.message; });
    };
  }
  if (o.step === 4) {
    var rn4 = $('[data-rn]', app); if (rn4) rn4.onclick = function () { var n0 = $('#obn').value, p0 = $('#obp').value; renameSheet(ent(o.gid), function () { renderOnboard(); $('#obn').value = n0; $('#obp').value = p0; }); };
    $('[data-fin]', app).onclick = function () {
      var n = $('#obn').value.trim(), ph = $('#obp').value.replace(/[^\d]/g, ''), k = $('#obk') ? $('#obk').value.trim() : '';
      $('#obn').classList.remove('err'); $('#obp').classList.remove('err');
      if (!n) { $('#oberr').textContent = 'กรุณากรอกชื่อ–นามสกุลผู้กรอกข้อมูล (ช่องแรก)'; $('#obn').classList.add('err'); $('#obn').focus(); buzz(); return; }
      if (ph.length < 9) { $('#oberr').textContent = 'เบอร์โทรศัพท์ไม่ครบ (9–10 หลัก)'; $('#obp').classList.add('err'); $('#obp').focus(); buzz(); return; }
      if ($('#obk') && !k && !F.adminPin()) { $('#oberr').textContent = 'กรอกรหัสกลุ่ม (ขอได้จากเจ้าหน้าที่)'; $('#obk').focus(); buzz(); return; }
      F.setMe({ farm_id: o.gid, guest: false, reporter: n, phone: $('#obp').value.trim(), pin: k });
      var p0 = profile(); if (!p0.contact || !p0.phone) F.save('farm_profile', Object.assign(p0, { farm_id: o.gid, contact: p0.contact || n, phone: p0.phone || $('#obp').value.trim(), standards: p0.standards || [], channels: p0.channels || [] }));
      ST.ob = null; ST.tab = 'entry'; ST.stack = []; ST.mode = 'real'; startWizard(); toast('สวัสดี ' + n + ' กรอกข้อมูลได้เลย'); render(); scrollTo(0, 0);
    };
  }
}

/* =====================================================================
   แดชบอร์ดธุรกิจ (ข้อมูลจริง / จำลองสถานการณ์)
   ===================================================================== */
function yearAgg(rs, y) {
  rs = rs.filter(function (r) { return +r.year === y; });
  var a = { rev: 0, cost: 0, cogs: 0, profit: 0, out: 0, sold: 0, months: {}, n: rs.length, costBy: {}, ch: {} };
  rs.forEach(function (r) {
    var c = r._c; a.rev += c.revenue; a.cost += c.cost_total; a.cogs += c.cogs; a.profit += c.profit; a.out += c.output; a.sold += c.sold;
    var mm = a.months[r.month] = a.months[r.month] || { rev: 0, cost: 0, profit: 0, out: 0, unit: [], price: [] };
    mm.rev += c.revenue; mm.cost += c.cost_total; mm.profit += c.profit; mm.out += c.output;
    if (c.output && c.unit_cost != null) mm.unit.push(c.unit_cost); if (c.price) mm.price.push(c.price);
    Object.keys(r.costs || {}).forEach(function (k) { a.costBy[k] = (a.costBy[k] || 0) + num(r.costs[k]); });
    (r.other_costs || []).forEach(function (o) { a.costBy['o:' + o.name] = (a.costBy['o:' + o.name] || 0) + num(o.amount); });
    a.costBy.fixed = (a.costBy.fixed || 0) + c.fixed;
    (r._parts || [r]).forEach(function (o) { (o.channels || []).forEach(function (x) { a.ch[x] = (a.ch[x] || 0) + o._c.revenue; }); });
  });
  a.margin = a.rev ? a.profit / a.rev : null;
  return a;
}
function costLabel(k) { if (k === 'fixed') return 'ค่าเสื่อมเครื่องมือ (คงที่)'; if (k.indexOf('o:') === 0) return k.slice(2); var it = F.costItems(P().id).filter(function (x) { return x.k === k; })[0]; return it ? it.t : k; }
function avg(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }
function benchmark(pid, exceptId) {
  var byF = {};
  DBx().monthly.filter(function (r) { return r.product_id === pid && r.farm_id !== exceptId && +r.year === ST.year; }).forEach(function (r) { (byF[r.farm_id] = byF[r.farm_id] || []).push(r); });
  var farms = Object.keys(byF).map(function (id) { var u = 0, o = 0, pw = 0, s = 0, rev = 0, pr = 0; byF[id].forEach(function (r) { var c = r._c; if (c.output && c.unit_cost != null) { u += c.unit_cost * c.output; o += c.output; } if (c.sold && c.price) { pw += c.price * c.sold; s += c.sold; } rev += c.revenue; pr += c.profit; }); return { unit: o ? u / o : null, price: s ? pw / s : null, margin: rev ? pr / rev : null }; });
  var mean = function (k) { var v = farms.map(function (f) { return f[k]; }).filter(function (x) { return x != null; }); return v.length ? { avg: avg(v), min: Math.min.apply(null, v), max: Math.max.apply(null, v), list: v } : null; };
  return { n: farms.length, unit: mean('unit'), price: mean('price'), margin: mean('margin') };
}
function myStats(rs) {
  var u = 0, o = 0, pw = 0, s = 0, rev = 0, pr = 0;
  rs.filter(function (r) { return +r.year === ST.year; }).forEach(function (r) { var c = r._c; if (c.output && c.unit_cost != null) { u += c.unit_cost * c.output; o += c.output; } if (c.sold && c.price) { pw += c.price * c.sold; s += c.sold; } rev += c.revenue; pr += c.profit; });
  return { unit: o ? u / o : null, price: s ? pw / s : null, margin: rev ? pr / rev : null };
}
function streak(rs) {
  var set = {}; rs.forEach(function (r) { set[r.year * 12 + r.month] = 1; });
  var lm = lastMonth(), k = lm.y * 12 + lm.m, n = 0; if (!set[k]) k = F.THIS.y * 12 + F.THIS.m;
  while (set[k]) { n++; k--; } return n;
}

function renderHome() {
  var real = F.mergeMonths(myRecs()), sample = !real.length, rs = sample ? F.makeSample(P().id, me().farm_id) : real;
  if (sample) ST.year = rs.length ? +rs[0].year : F.THIS.y;
  var h = '<div class="modes"><button data-mode="real" aria-pressed="' + (ST.mode === 'real') + '">' + I.chart + ' ข้อมูลจริง</button><button data-mode="sim" aria-pressed="' + (ST.mode === 'sim') + '">' + I.flask + ' จำลอง ถ้า…</button></div>';
  if (ST.mode === 'sim') { app.innerHTML = '<div class="stack in">' + h + simHTML(rs, sample) + '</div>'; bindModes(); bindSim(rs); return; }
  var lm = lastMonth();
  if (!sample && !ownOf(lm.y, lm.m).length && !guest()) h += '<div class="ghostcard" style="position:static;border-color:#F0D49A;background:linear-gradient(120deg,#fff,var(--goldS))"><img src="assets/img/mascot/kk-calc.webp" alt=""><div style="flex:1"><b>คุณยังไม่ได้กรอกเดือน' + F.MONTHS[lm.m - 1] + '</b><span class="muted" style="font-size:.86rem">ใช้เวลาไม่ถึง 3 นาที</span></div><button class="btn pri sm" data-fill>กรอกเลย</button></div>';
  if (sample) h += '<div class="ghostcard"><img src="assets/img/mascot/kk-empty.webp" alt=""><div style="flex:1"><b>นี่คือตัวอย่างแดชบอร์ดของท่าน</b><span class="muted" style="font-size:.86rem">เมื่อกรอกข้อมูลจริง ตัวเลขจางๆ ด้านล่างจะกลายเป็นของท่าน</span><div style="margin-top:8px"><button class="btn pri sm" data-fill>' + I.plus + ' กรอกเดือนแรก</button></div></div></div>';
  h += '<div class="dash' + (sample ? ' ghost' : '') + '">' + dashBody(rs, sample) + '</div>';
  h += '<div class="sec">ภาพรวมทั้งจังหวัด</div><a class="linkcard" href="summary.html' + (F.DEMO ? '?demo=1' : '') + '#p' + P().n + '"><img src="' + P().kv + '" alt=""><div style="flex:1"><b style="font-family:var(--fh)">แดชบอร์ดสรุปผล 12Plus+</b><div class="muted" style="font-size:.86rem">14 สินค้า · ทุกกลุ่มในจังหวัด</div></div>' + I.right + '</a>';
  app.innerHTML = '<div class="stack in">' + h + '</div>';
  groupBlocks($('.dash', app));
  bindModes();
  $$('[data-fill]', app).forEach(function (x) { x.onclick = function () { go('entry', { preset: lm }); }; });
  $$('[data-y]', app).forEach(function (x) { x.onclick = function () { ST.year = +x.dataset.y; renderHome(); countUp(app); }; });
  bindDash(rs, sample);
}
function bindModes() { $$('[data-mode]', app).forEach(function (b) { b.onclick = function () { ST.mode = b.dataset.mode; renderHome(); countUp(app); }; }); }

function dashBody(rs, sample) {
  var y = ST.year, a = yearAgg(rs, y), b = yearAgg(rs, y - 1), p = P(), u = p.unit;
  var years = Array.from(new Set(rs.map(function (r) { return +r.year; }).concat(sample ? [] : [F.THIS.y]))).sort();
  var latest = rs.filter(function (r) { return r._c.sold > 0 || r._c.output > 0; }).sort(function (x, z) { return F.ym(z) - F.ym(x); })[0];
  var ms = Object.keys(a.months).map(Number).sort(function (x, z) { return x - z; });
  var h = '';
  // hero
  var spark = ms.map(function (m) { return a.months[m].profit; }), smax = Math.max.apply(null, spark.concat([1])), smin = Math.min.apply(null, spark.concat([0]));
  var sp = spark.map(function (v, i) { return (spark.length > 1 ? i / (spark.length - 1) * 300 : 150) + ',' + (42 - (v - smin) / (smax - smin || 1) * 38); }).join(' ');
  h += '<div class="hero"><img class="cut cc" src="assets/img/products/card-' + ('0' + p.n).slice(-2) + '.webp" alt="" onerror="this.src=\'' + p.cut + '\';this.classList.remove(\'cc\')"><div class="k">' + (a.profit < 0 ? 'ขาดทุนสุทธิสะสม' : 'กำไรสุทธิสะสม') + ' ปี ' + y + (sample ? ' · ตัวอย่าง' : '') + '</div>'
    + '<div class="big num ' + plCls(a.profit) + '"><span data-count="' + Math.round(Math.abs(a.profit)) + '">' + money(Math.abs(a.profit)) + '</span> <small>บาท</small></div>' + (function () { var n = rs.filter(function (r) { return +r.year === y && r._c && r._c.sold && r._c.profit < 0; }).length; return n ? '<div class="k lossn">ขาดทุน ' + n + ' เดือน</div>' : ''; })()
    + '<div class="k">จากรายได้ ' + F.short(a.rev) + ' บาท · ' + Object.keys(a.months).length + ' เดือน</div>'
    + (spark.length > 1 ? '<svg class="spark" viewBox="0 0 300 46" preserveAspectRatio="none"><polyline points="' + sp + '" fill="none" stroke="#FFE29A" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' : '')
    + '<div class="row"><span>อัตรากำไร ' + (a.margin != null ? fmt(a.margin * 100, 1) + '%' : '–') + '</span>' + (latest && latest._c.unit_cost != null ? '<span>ทุน ' + fmt(latest._c.unit_cost, 2) + ' บ./' + esc(u) + '</span>' : '') + (latest && latest._c.price ? '<span>ขาย ' + fmt(latest._c.price, 2) + ' บ.</span>' : '') + '</div></div>';
  if (years.length > 1) h += '<div class="seg">' + years.slice(-3).map(function (x) { return '<button data-y="' + x + '" aria-pressed="' + (x === y) + '">ปี ' + x + '</button>'; }).join('') + '</div>';
  // KPI
  function delta(cur, prev) { if (!prev) return 'ยังไม่มีปีก่อนเทียบ'; var d = (cur - prev) / Math.abs(prev) * 100; return '<span class="' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲ ' : '▼ ') + fmt(Math.abs(d), 1) + '%</span> จากปีก่อน'; }
  var assetV = assets().reduce(function (s, x) { return s + num(x.price); }, 0), avgProfit = Object.keys(a.months).length ? a.profit / Object.keys(a.months).length : 0;
  var payback = assetV && avgProfit > 0 ? assetV / avgProfit : null;
  h += '<div class="kpis">'
    + kpi(I.cart, 'รายได้', '<span data-count="' + a.rev + '" data-short="1">' + F.short(a.rev) + '</span>', 'บาท', delta(a.rev, b.rev), 'var(--p1)', 'var(--p7)')
    + kpi(I.coin, 'ต้นทุนที่จ่าย', '<span data-count="' + a.cost + '" data-short="1">' + F.short(a.cost) + '</span>', 'บาท', delta(a.cost, b.cost), 'var(--goldS)', 'var(--gold)')
    + kpi(I.box, 'ผลผลิตรวม', '<span data-count="' + a.out + '" data-short="1">' + F.short(a.out) + '</span>', u, 'ขายไป ' + (a.out ? fmt(a.sold / a.out * 100, 0) : 0) + '%', 'var(--blueS)', 'var(--blue)')
    + kpi(I.rocket, 'เครื่องมือคืนทุน', payback ? fmt(payback, 1) : '–', payback ? 'เดือน' : '', assetV ? 'มูลค่าเครื่องมือ ' + F.short(assetV) + ' บ.' : 'ยังไม่ได้ลงเครื่องมือ', 'var(--goodS)', 'var(--good)')
    + '</div>';
  // goal
  if (latest) {
    var goal = num(me().goal) || Math.max(5000, Math.round(latest._c.profit * 1.2 / 1000) * 1000), got = latest._c.profit, pc = Math.max(0, Math.min(1, got / goal));
    h += '<div class="sec">เป้าหมายกำไรต่อเดือน<small><button class="mini" data-goal>' + I.edit + ' ตั้งเป้า</button></small></div><div class="card goal"><svg viewBox="0 0 120 120"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#F27AA8"/><stop offset="1" stop-color="#B8326C"/></linearGradient></defs><circle cx="60" cy="60" r="48" fill="none" stroke="var(--p1)" stroke-width="14"/><circle cx="60" cy="60" r="48" fill="none" stroke="url(#gg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (301.6 * pc) + ' 302" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="22" fill="#2B1622">' + fmt(pc * 100, 0) + '%</text><text x="60" y="76" text-anchor="middle" font-size="10" fill="#7C6371">ของเป้า</text></svg>'
      + '<div><b style="font-family:var(--fh);font-size:1.1rem">' + (pc >= 1 ? 'ทะลุเป้าแล้ว!' : 'อีก ' + money(goal - got) + ' บาท ถึงเป้า') + '</b><p class="muted" style="margin:4px 0 0;font-size:.88rem">' + F.MONTHS[latest.month - 1] + ' กำไร ' + money(got) + ' จากเป้า ' + money(goal) + ' บาท</p>'
      + (pc < 1 && latest._c.price && latest._c.unit_cost != null && latest._c.price > latest._c.unit_cost ? '<p style="margin:6px 0 0;font-size:.88rem;color:var(--p7);font-weight:600">ขายเพิ่มอีก ' + fmt(Math.ceil((goal - got) / (latest._c.price - latest._c.unit_cost)), 0) + ' ' + esc(latest.unit) + ' ก็ถึงเป้า</p>' : '') + '</div></div>';
  }
  // benchmark
  var bm = benchmark(p.id, me().farm_id), my = myStats(rs);
  if (bm.n && (my.unit != null || my.price != null)) {
    var all = []; if (bm.margin) all = bm.margin.list.concat(my.margin != null ? [my.margin] : []);
    var better = my.margin != null && bm.margin ? bm.margin.list.filter(function (x) { return x < my.margin; }).length : 0, pct = bm.margin ? Math.round(better / bm.margin.list.length * 100) : null;
    h += '<div class="sec">เทียบกับกลุ่มอื่นในจังหวัด<small>' + esc(p.name) + ' · ' + bm.n + ' กลุ่ม</small></div><div class="card bench">'
      + (pct != null ? '<div class="rankbox"><img src="assets/img/mascot/kk-calc.webp" alt="" style="width:56px"><div><b class="big num">' + pct + '%</b><div style="font-weight:600;font-size:.9rem">' + (pct >= 50 ? 'อัตรากำไรของท่าน ดีกว่า ' + pct + '% ของกลุ่มที่ผลิต' + esc(p.short) : 'อัตรากำไรยังต่ำกว่าค่าเฉลี่ย ดูคำแนะนำด้านล่าง') + '</div></div></div>' : '')
      + benchRow('ต้นทุนต่อหน่วย (บ./' + u + ')', my.unit, bm.unit, true) + benchRow('ราคาขายต่อหน่วย (บ./' + u + ')', my.price, bm.price, false) + benchRow('อัตรากำไร (%)', my.margin != null ? my.margin * 100 : null, bm.margin ? { avg: bm.margin.avg * 100, min: bm.margin.min * 100, max: bm.margin.max * 100 } : null, false)
      + '<div class="lg"><span>● ท่าน</span><span>| ค่าเฉลี่ยจังหวัด</span></div></div>';
  }
  // trend
  h += '<div class="sec">รายได้ ต้นทุน กำไร รายเดือน<small>แตะแท่งเพื่อดูตัวเลข</small></div><div class="card"><div class="chart" id="chTrend"></div><div class="legend"><span><i style="background:#F5B8CF"></i>รายได้</span><span><i style="background:#EBD39C"></i>ต้นทุนที่จ่าย</span><span><i style="background:#1A8F55;height:4px"></i>กำไร</span></div></div>';
  h += '<div class="sec">ต้นทุนต่อหน่วย vs ราคาขาย<small>ระยะห่าง = กำไรต่อหน่วย</small></div><div class="card"><div class="chart" id="chUnit"></div><div class="legend"><span><i style="background:#E0598F;height:4px"></i>ราคาขาย</span><span><i style="background:#B8862B;height:4px"></i>ต้นทุนต่อหน่วย</span></div></div>';
  // cost donut
  var cb = Object.keys(a.costBy).map(function (k) { return [k, a.costBy[k]]; }).filter(function (x) { return x[1] > 0; }).sort(function (x, z) { return z[1] - x[1]; }), ct = cb.reduce(function (s, x) { return s + x[1]; }, 0);
  var top = cb.slice(0, 6); if (cb.length > 6) top.push(['อื่น ๆ (รวม)', cb.slice(6).reduce(function (s, x) { return s + x[1]; }, 0)]);
  var acc = 0, arcs = top.map(function (x, i) { var f = x[1] / ct, s = acc; acc += f; return '<circle cx="66" cy="66" r="50" fill="none" stroke="' + (x[0] === 'fixed' ? '#7A5A12' : PAL[i % PAL.length]) + '" stroke-width="22" stroke-dasharray="' + (314.16 * f) + ' 314.16" stroke-dashoffset="' + (-314.16 * s) + '" transform="rotate(-90 66 66)"/>'; }).join('');
  h += '<div class="sec">ต้นทุนไปอยู่ที่ไหน<small>ปี ' + y + '</small></div><div class="card donut"><svg viewBox="0 0 132 132">' + arcs + '<text x="66" y="64" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="17" fill="#2B1622">' + F.short(ct) + '</text><text x="66" y="80" text-anchor="middle" font-size="10" fill="#7C6371">บาท</text></svg><div class="dl">'
    + top.map(function (x, i) { return '<div class="r"><i style="background:' + (x[0] === 'fixed' ? '#7A5A12' : PAL[i % PAL.length]) + '"></i><span>' + esc(x[0].indexOf(' (รวม)') > 0 ? x[0] : costLabel(x[0])) + '</span><b class="num">' + fmt(x[1] / ct * 100, 0) + '%</b></div>'; }).join('') + '</div></div>';
  // BEP + target
  if (latest && latest._c.var_unit != null) {
    var lc = latest._c, pr = lc.price || num(latest.price);
    h += '<div class="sec">จุดคุ้มทุน · ' + esc(latest.line) + '<small>' + F.MON[latest.month - 1] + ' ' + latest.year + '</small></div><div class="card">'
      + '<div class="eq"><div class="b"><small>ต้นทุนคงที่</small><b class="num">' + money(lc.cycle_fixed) + '</b></div><span class="o">÷</span><div class="b"><small>กำไรต่อหน่วย*</small><b class="num">' + (pr ? fmt(pr - lc.var_unit, 2) : '–') + '</b></div><span class="o">=</span><div class="b res"><small>คุ้มทุนที่</small><b class="num">' + (lc.bep != null ? fmt(lc.bep, 1) : '–') + '</b></div></div>'
      + '<p class="muted" style="font-size:.8rem;margin:8px 2px 0">* ราคาขาย ' + fmt(pr, 2) + ' − ต้นทุนผันแปรต่อหน่วย ' + fmt(lc.var_unit, 2) + ' · ' + (lc.bep != null ? 'ขายแค่ ' + fmt(Math.ceil(lc.bep - 1e-9)) + ' ' + esc(latest.unit) + ' ก็คืนทุนเครื่องมือของรอบนี้' : 'ราคาต่ำกว่าต้นทุนผันแปร ขายเท่าไรก็ไม่คืนทุน') + '</p>'
      + '<label class="lbl" for="tgt">ถ้าอยากได้กำไร <span id="tgtv" class="num" style="color:var(--p7)"></span> บาท ต้องขายเท่าไร</label><input type="range" class="slider" id="tgt" min="0" max="' + Math.max(100000, Math.round(Math.abs(lc.profit) * 3 / 10000) * 10000) + '" step="1000" value="' + (num(me().goal) || 50000) + '"><div class="eq" style="margin-top:6px"><div class="b"><small>ต้องขาย</small><b id="tgq" class="num">–</b></div><span class="o">→</span><div class="b"><small>เป็นเงิน</small><b id="tgm" class="num">–</b></div><span class="o"></span><div class="b"><small>ราคา/' + esc(latest.unit) + '</small><b class="num">' + fmt(pr, 2) + '</b></div></div></div>';
  }
  // badges
  var B = badges(rs, sample);
  h += '<div class="sec">เหรียญความสำเร็จ<small>' + B.filter(function (x) { return x[3]; }).length + '/' + B.length + '</small></div><div class="hscroll badges">' + B.map(function (x) { return '<div class="bd' + (x[3] ? '' : ' off') + '"><span class="m">' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('') + '</div>';
  // insights
  h += '<div class="sec">คำแนะนำธุรกิจ</div><div class="card">' + insights(a, cb, ct, latest, bm, my) + '</div>';
  // forecast
  if (latest && num(latest.forecast_qty)) h += '<div class="card" style="margin-top:14px;display:flex;gap:12px;align-items:center;background:linear-gradient(120deg,#fff,var(--blueS))"><span class="ic" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:#fff;color:var(--blue)">' + I.trend + '</span><div><b style="font-family:var(--fh)">เดือนหน้าคาดว่าจะผลิตได้ ' + fmt(num(latest.forecast_qty)) + ' ' + esc(latest.unit) + '</b><div class="muted" style="font-size:.86rem">มูลค่าประมาณ ' + money(num(latest.forecast_qty) * (latest._c.price || 0)) + ' บาท · ส่งให้พาณิชย์จังหวัดช่วยหาตลาด</div></div></div>';
  return h;
}
function kpi(ic, t, v, unit, d, bg, fg) { return '<div class="kpi" style="--kc:' + bg + ';--kt:' + fg + '"><div class="t">' + ic + t + '</div><div class="v num">' + v + ' <small>' + esc(unit) + '</small></div><div class="d">' + d + '</div></div>'; }
function benchRow(label, mine, b, lowerBetter) {
  if (mine == null || !b) return '';
  var lo = Math.min(b.min, mine) * .92, hi = Math.max(b.max, mine) * 1.06, pos = function (v) { return Math.max(2, Math.min(98, (v - lo) / (hi - lo || 1) * 100)) + '%'; };
  var good = lowerBetter ? mine <= b.avg : mine >= b.avg;
  return '<div class="r"><div class="h"><span>' + esc(label) + '</span><span class="' + (good ? 'up' : 'down') + '">ท่าน ' + fmt(mine, 2) + ' · เฉลี่ย ' + fmt(b.avg, 2) + '</span></div><div class="tr' + (lowerBetter ? '' : ' inv') + '"><span class="mk" style="left:' + pos(b.avg) + '"></span><span class="me" style="left:' + pos(mine) + '">ท่าน</span></div></div>';
}
function badges(rs, sample) {
  var st = streak(rs), months = rs.filter(function (r) { return r._c.sold; }), prof = months.length >= 3 && months.every(function (r) { return r._c.profit > 0; });
  var own = rs.some(function (r) { return num((r.costs || {}).own) > 0; }), ch = {}; rs.forEach(function (r) { (r.channels || []).forEach(function (c) { ch[c] = 1; }); });
  var latest = rs.filter(function (r) { return r._c.sold; }).sort(function (a, b) { return F.ym(b) - F.ym(a); })[0];
  return [
    [I.star, 'เริ่มต้นแล้ว', 'กรอกเดือนแรก', rs.length > 0],
    [I.fire, 'ต่อเนื่อง ' + Math.max(3, st) + ' เดือน', st >= 3 ? 'ไฟลุก!' : 'ตอนนี้ ' + st + ' เดือน', st >= 3],
    [I.trend, 'กำไรทุกเดือน', '3 เดือนขึ้นไป', prof],
    [I.user, 'นักบัญชีตัวจริง', 'คิดค่าแรงตัวเอง', own],
    [I.tool, 'รู้ทุนเครื่องมือ', 'ลงเครื่องมือแล้ว', sample || assets().length > 0],
    [I.shop, 'ขายหลายทาง', '3 ช่องทางขึ้นไป', Object.keys(ch).length >= 3],
    [I.target, 'ทะลุเป้า', 'กำไรถึงเป้าที่ตั้ง', !!(latest && num(me().goal) && latest._c.profit >= num(me().goal))],
    [I.shield, 'ข้อมูลครบ 100%', 'ข้อมูลผู้ประกอบการครบ', completeness() >= 100]
  ];
}
function insights(a, cb, ct, latest, bm, my) {
  var out = [];
  if (cb[0]) out.push(['y', I.coin, 'ต้นทุนก้อนใหญ่สุดคือ "' + costLabel(cb[0][0]) + '" ' + fmt(cb[0][1] / ct * 100, 0) + '% ลดตรงนี้ได้ 10% กำไรเพิ่ม ' + money(cb[0][1] * .1) + ' บาท/ปี']);
  if (a.rev) out.push([a.profit >= 0 ? 'g' : 'r', a.profit >= 0 ? I.trend : I.down, 'ทุก 100 บาทที่ขายได้ เหลือเป็นกำไร ' + fmt(a.profit / a.rev * 100, 0) + ' บาท']);
  if (bm && bm.price && my.price != null && my.price < bm.price.avg * .95) out.push(['y', I.tag, 'ราคาขายของท่านต่ำกว่าค่าเฉลี่ยจังหวัด ' + fmt(bm.price.avg - my.price, 2) + ' บาท/หน่วย ลองปรับบรรจุภัณฑ์หรือขายตรงเพิ่ม']);
  if (bm && bm.unit && my.unit != null && my.unit > bm.unit.avg * 1.05) out.push(['r', I.alert, 'ต้นทุนต่อหน่วยสูงกว่าค่าเฉลี่ยจังหวัด ' + fmt(my.unit - bm.unit.avg, 2) + ' บาท ลองเทียบแหล่งซื้อวัตถุดิบ']);
  if (!(a.costBy.own > 0)) out.push(['y', I.user, 'ยังไม่ได้คิดค่าแรงตัวเอง กำไรที่เห็นอาจสูงกว่าความจริง']);
  if (latest && latest._c.stock_left > 0) out.push(['y', I.box, 'มีของเหลือ ' + fmt(latest._c.stock_left) + ' ' + latest.unit + ' (ทุน ' + money(latest._c.stock_value) + ' บาท) ยังไม่ได้ขาย']);
  var chs = Object.keys(a.ch).sort(function (x, z) { return a.ch[z] - a.ch[x]; }); if (chs[0]) out.push(['g', I.shop, 'ช่องทางที่ทำเงินมากสุด: ' + chs[0]]);
  return out.slice(0, 6).map(function (x) { return '<div class="ins ' + x[0] + '"><span class="ic">' + x[1] + '</span><p style="margin:0">' + esc(x[2]) + '</p></div>'; }).join('');
}
function bindDash(rs, sample) {
  var a = yearAgg(rs, ST.year);
  drawTrend($('#chTrend'), a); drawUnit($('#chUnit'), a);
  var g = $('[data-goal]', app); if (g) g.onclick = function () {
    openSheet('<div class="sh-h"><h2 id="sheetTitle">ตั้งเป้ากำไรต่อเดือน</h2><button class="ib" data-close>✕</button></div><div class="help"><img src="assets/img/mascot/kk-calc.webp" alt=""><span>ตั้งเป้าที่ท้าทายแต่ทำได้ ระบบจะบอกว่าต้องขายเพิ่มเท่าไร</span></div>' + numIn('goalin', num(me().goal) || '', 'บาท/เดือน') + '<div class="chips" style="margin-top:10px">' + [10000, 30000, 50000, 100000].map(function (v) { return '<button class="chip" data-gv="' + v + '">' + F.short(v) + '</button>'; }).join('') + '</div><button class="btn pri wide" data-sv style="margin-top:16px">บันทึกเป้าหมาย</button>', function (r) {
      $('[data-close]', r).onclick = closeSheet; $$('[data-gv]', r).forEach(function (b) { b.onclick = function () { $('#goalin').value = fmt(+b.dataset.gv); }; });
      $('[data-sv]', r).onclick = function () { F.setMe({ goal: num($('#goalin').value) }); closeSheet(); toast('ตั้งเป้าแล้ว สู้ๆ!'); renderHome(); countUp(app); };
    });
  };
  var latest = rs.filter(function (r) { return r._c.sold > 0 || r._c.output > 0; }).sort(function (x, z) { return F.ym(z) - F.ym(x); })[0];
  if ($('#tgt') && latest) {
    var lc = latest._c, pr = lc.price || num(latest.price);
    var upd = function () { var t = +$('#tgt').value; $('#tgtv').textContent = fmt(t); var q = F.bepTarget(lc.cycle_fixed, t, pr, lc.var_unit); $('#tgq').textContent = q == null ? 'ไม่ได้' : fmt(Math.ceil(q)) + ' ' + latest.unit; $('#tgm').textContent = q == null ? '–' : F.short(Math.ceil(q) * pr) + ' บ.'; };
    $('#tgt').oninput = upd; upd();
  }
}

/* จำลองสถานการณ์ (what-if) */
function simBase(rs) {
  var l = rs.filter(function (r) { return r._c.output > 0 && r._c.sold > 0; }).sort(function (a, b) { return F.ym(b) - F.ym(a); })[0];
  if (!l) return null;
  var c = l._c, costs = l.costs || {}, raw = 0, lab = 0, oth = 0, f = c.cycle_var ? c.var_month / c.cycle_var : 1;
  Object.keys(costs).forEach(function (k) { var v = num(costs[k]); if (k === 's1' || k === 's2' || k === 's3') raw += v; else if (k === 'labor' || k === 'own') lab += v; else oth += v; });
  (l.other_costs || []).forEach(function (o) { oth += num(o.amount); });
  var tot = raw + lab + oth || 1, cv = c.cycle_var; // แบ่งต้นทุนผันแปรทั้งรอบตามสัดส่วน
  return { rec: l, q: c.output, sold: c.sold, price: c.price, raw: cv * raw / tot, lab: cv * lab / tot, oth: cv * oth / tot, fixed: c.cycle_fixed, unit: l.unit };
}
function simCalc(b, s) {
  var k = 1 + s.vol / 100, q = b.q * k, sold = b.sold * k, price = b.price * (1 + s.price / 100);
  var raw = b.raw * k * (1 + s.raw / 100), lab = b.lab * k * (1 + s.labor / 100), oth = b.oth * k, toolPer = s.tool ? Math.round(s.tool / 5 / 12) : 0, fixed = b.fixed + toolPer;
  var v = raw + lab + oth, total = v + fixed, unit = total / q, vu = v / q, rev = sold * price, profit = rev - unit * sold;
  return { q: q, sold: sold, price: price, unit: unit, vu: vu, rev: rev, profit: profit, margin: rev ? profit / rev : 0, bep: price > vu ? fixed / (price - vu) : null, fixed: fixed, total: total };
}
var PRESETS = [['ราคาดีขึ้น 10%', { price: 10, vol: 0, raw: 0, labor: 0, tool: 0 }], ['วัตถุดิบแพงขึ้น 20%', { price: 0, vol: 0, raw: 20, labor: 0, tool: 0 }], ['ขยายการผลิต 2 เท่า', { price: 0, vol: 100, raw: 0, labor: 0, tool: 0 }], ['ขายออนไลน์ (+15% ราคา)', { price: 15, vol: 10, raw: 0, labor: 5, tool: 0 }], ['ซื้อเครื่องจักรใหม่', { price: 5, vol: 30, raw: 0, labor: -20, tool: 60000 }], ['แล้งหนัก ผลผลิตลด 30%', { price: 10, vol: -30, raw: 10, labor: 0, tool: 0 }]];
function simHTML(rs, sample) {
  var b = simBase(rs);
  if (!b) return '<div class="card" style="text-align:center"><img src="assets/img/mascot/kk-empty.webp" alt="" style="width:140px"><h2>ยังไม่มีเดือนที่ทั้งผลิตและขาย</h2><p class="muted">กรอกข้อมูลเดือนที่มีผลผลิตและยอดขายก่อน แล้วค่อยมาจำลองสถานการณ์</p></div>';
  var s = ST.sim, sl = function (k, label, min, max, step, sub) { return '<div class="sl"><div class="h"><label for="s_' + k + '">' + label + '</label><output id="o_' + k + '"></output></div><input type="range" class="slider" id="s_' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + s[k] + '"><small>' + sub + '</small></div>'; };
  return '<div class="help" style="margin-top:0"><img src="assets/img/mascot/kk-calc.webp" alt=""><span><b>ถ้า…แล้วจะเป็นยังไง?</b> ลองขยับตัวเลข ดูว่ากำไรเปลี่ยนแค่ไหน ก่อนตัดสินใจจริง · ตั้งต้นจาก ' + esc(b.rec.line) + ' เดือน' + F.MONTHS[b.rec.month - 1] + (sample ? ' (ตัวอย่าง)' : '') + '</span></div>'
    + '<div class="hscroll">' + PRESETS.map(function (p, i) { return '<button class="chip" data-pre="' + i + '">' + p[0] + '</button>'; }).join('') + '<button class="chip" data-pre="-1">↺ ค่าเดิม</button></div>'
    + '<div class="simgrid"><div class="simr stack"><div class="vs" id="vs"></div>'
    + '<div class="card"><h3 style="font-size:1rem;margin-bottom:6px">อะไรทำให้กำไรเปลี่ยน</h3><div class="wf" id="wf"></div></div>' + '<div class="card" id="simsay" style="display:flex;gap:12px;align-items:center;background:linear-gradient(120deg,#fff,var(--p1))"></div></div><div class="siml">'
    + '<div class="card sim">' + sl('price', 'ราคาขาย', -30, 50, 1, 'ปัจจุบัน ' + fmt(b.price, 2) + ' บาท/' + esc(b.unit)) + sl('vol', 'ปริมาณผลิตและขาย', -50, 150, 5, 'ปัจจุบัน ' + fmt(b.q) + ' ' + esc(b.unit) + ' · ต้นทุนผันแปรขยับตามปริมาณ') + sl('raw', 'ราคาวัตถุดิบ', -30, 60, 1, 'วัตถุดิบหลักตอนนี้ ' + money(b.raw) + ' บาท') + sl('labor', 'ค่าแรงงาน', -50, 60, 5, 'ค่าแรงรวมตอนนี้ ' + money(b.lab) + ' บาท')
    + '<div class="sl"><div class="h"><label for="s_tool">ลงทุนเครื่องมือใหม่</label><output id="o_tool"></output></div><input type="range" class="slider" id="s_tool" min="0" max="300000" step="5000" value="' + s.tool + '"><small>คิดค่าเสื่อม 5 ปี 12 รอบต่อปี</small></div></div>'
    + '</div></div>';
}
function bindSim(rs) {
  var b = simBase(rs); if (!b) return;
  var keys = ['price', 'vol', 'raw', 'labor', 'tool'];
  var paint = function () {
    var s = ST.sim, o = simCalc(b, { price: 0, vol: 0, raw: 0, labor: 0, tool: 0 }), n = simCalc(b, s), u = esc(b.unit);
    keys.forEach(function (k) { $('#s_' + k).value = s[k]; $('#o_' + k).textContent = k === 'tool' ? (s.tool ? money(s.tool) + ' บ.' : 'ไม่ลงทุน') : (s[k] > 0 ? '+' : '') + s[k] + '%'; $('#o_' + k).style.color = s[k] === 0 ? '' : 'var(--p7)'; });
    var d = n.profit - o.profit, row = function (l, v) { return '<div class="r"><span>' + l + '</span><b class="num">' + v + '</b></div>'; };
    $('#vs').innerHTML = '<div><h3>ตอนนี้</h3><div class="bigp num">' + money(o.profit) + '</div>' + row('รายได้', F.short(o.rev)) + row('ทุน/' + u, fmt(o.unit, 2)) + row('อัตรากำไร', fmt(o.margin * 100, 1) + '%') + row('คุ้มทุน', o.bep != null ? fmt(o.bep, 1) : '–') + '</div>'
      + '<div class="after"><h3>ถ้าเป็นแบบนี้</h3><div class="bigp num">' + money(n.profit) + '</div><div style="font-weight:700;font-size:.86rem;margin:-6px 0 6px;color:' + (d >= 0 ? '#C9FFE0' : '#FFD0CA') + '">' + (d >= 0 ? '▲ +' : '▼ ') + money(d) + ' บาท/รอบ</div>' + row('รายได้', F.short(n.rev)) + row('ทุน/' + u, fmt(n.unit, 2)) + row('อัตรากำไร', fmt(n.margin * 100, 1) + '%') + row('คุ้มทุน', n.bep != null ? fmt(n.bep, 1) : 'ไม่ได้') + '</div>';
    // แยกผลกระทบทีละปัจจัย
    var cur = { price: 0, vol: 0, raw: 0, labor: 0, tool: 0 }, prev = o.profit, parts = [];
    [['vol', 'ปริมาณ'], ['price', 'ราคาขาย'], ['raw', 'วัตถุดิบ'], ['labor', 'ค่าแรง'], ['tool', 'เครื่องมือใหม่']].forEach(function (x) { cur[x[0]] = s[x[0]]; var p2 = simCalc(b, cur).profit; parts.push([x[1], p2 - prev]); prev = p2; });
    var mx = Math.max.apply(null, parts.map(function (x) { return Math.abs(x[1]); }).concat([1]));
    $('#wf').innerHTML = parts.map(function (x) { var w = Math.abs(x[1]) / mx * 50; return '<div class="r"><span>' + x[0] + '</span><span class="t"><i style="' + (x[1] >= 0 ? 'left:50%;background:linear-gradient(90deg,#9FE3BC,#1A8F55)' : 'right:50%;background:linear-gradient(90deg,#D03A2C,#F7B2A9)') + ';width:' + w + '%"></i></span><b class="num ' + (x[1] > 0 ? 'up' : x[1] < 0 ? 'down' : 'muted') + '">' + (x[1] > 0 ? '+' : '') + F.short(x[1]) + '</b></div>'; }).join('');
    var say = d > 0 ? 'กำไรเพิ่มขึ้น ' + money(d) + ' บาทต่อรอบ ถ้าทำได้ทั้งปีจะได้เพิ่มราว ' + F.short(d * 12) + ' บาท' : d < 0 ? 'ระวัง! กำไรลดลง ' + money(-d) + ' บาทต่อรอบ ควรเตรียมแผนรับมือ เช่น ปรับราคา หรือหาวัตถุดิบที่ถูกลง' : 'ขยับแถบด้านล่าง หรือแตะสถานการณ์สำเร็จรูปด้านบน';
    $('#simsay').innerHTML = '<img src="' + (d >= 0 ? 'assets/img/mascot/ok-celebrate.webp' : 'assets/img/mascot/kk-calc.webp') + '" alt="" style="width:70px;flex:none"><p style="margin:0;font-weight:600">' + esc(say) + (n.bep == null ? ' · ราคาต่ำกว่าต้นทุนผันแปร จะไม่มีจุดคุ้มทุน' : '') + '</p>';
  };
  keys.forEach(function (k) { $('#s_' + k).oninput = function () { ST.sim[k] = +this.value; paint(); }; });
  $$('[data-pre]', app).forEach(function (c) { c.onclick = function () { var i = +c.dataset.pre; ST.sim = Object.assign({}, i < 0 ? { price: 0, vol: 0, raw: 0, labor: 0, tool: 0 } : PRESETS[i][1]); $$('[data-pre]', app).forEach(function (x) { x.setAttribute('aria-pressed', x === c && i >= 0); }); paint(); buzz(); }; });
  paint();
}

/* กราฟ SVG */
function drawTrend(box, a) {
  if (!box) return;
  var draw = function () {
    var W = box.clientWidth || 320, H = 230, pl = 44, pb = 26, pt = 18, cw = (W - pl - 4) / 12, mx = 1, mn = 0, m;
    for (m = 1; m <= 12; m++) { var d = a.months[m]; if (d) { mx = Math.max(mx, d.rev, d.cost, d.profit); mn = Math.min(mn, d.profit); } }
    var sc = function (v) { return pt + (H - pt - pb) * (mx - v) / (mx - mn); }, s = '', pts = [];
    [0, .5, 1].forEach(function (t) { var v = mn + (mx - mn) * t, yy = sc(v); s += '<line x1="' + pl + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" stroke="#F3DCE6"/><text x="' + (pl - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="11" fill="#7C6371">' + F.short(v) + '</text>'; });
    for (m = 1; m <= 12; m++) {
      var x = pl + cw * (m - 1), dd = a.months[m], bw = Math.max(4, cw * .3);
      s += '<text x="' + (x + cw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#7C6371">' + F.MON[m - 1] + '</text>';
      if (!dd) continue;
      s += '<rect x="' + (x + cw / 2 - bw - 1) + '" y="' + sc(dd.rev) + '" width="' + bw + '" height="' + Math.max(0, sc(0) - sc(dd.rev)) + '" rx="3" fill="#F5B8CF"/><rect x="' + (x + cw / 2 + 1) + '" y="' + sc(dd.cost) + '" width="' + bw + '" height="' + Math.max(0, sc(0) - sc(dd.cost)) + '" rx="3" fill="#EBD39C"/><rect data-m="' + m + '" x="' + x + '" y="' + pt + '" width="' + cw + '" height="' + (H - pt - pb) + '" fill="transparent"/>';
      pts.push([x + cw / 2, sc(dd.profit)]);
    }
    if (pts.length) s += '<polyline points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="#1A8F55" stroke-width="2.5" stroke-linejoin="round"/>' + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#1A8F55" stroke="#fff" stroke-width="2" pointer-events="none"/>'; }).join('');
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '">' + s + '</svg>';
    $$('[data-m]', box).forEach(function (r) { var f = function () { var d = a.months[r.dataset.m], bb = r.getBoundingClientRect(); showTip('<b>' + F.MONTHS[r.dataset.m - 1] + '</b><div><span>รายได้</span><b>' + money(d.rev) + '</b></div><div><span>ต้นทุนที่จ่าย</span><b>' + money(d.cost) + '</b></div><div><span>' + plLabel(d.profit) + '</span><b class="' + (d.profit < 0 ? 'down' : 'up') + '">' + money(Math.abs(d.profit)) + '</b></div><div><span>ผลผลิต</span><b>' + fmt(d.out) + '</b></div>', bb.left + bb.width / 2, bb.top + 20); }; r.addEventListener('pointerenter', f); r.addEventListener('click', f); r.addEventListener('pointerleave', hideTip); });
  };
  draw(); var ro = new ResizeObserver(draw); ro.observe(box);
}
function drawUnit(box, a) {
  if (!box) return;
  var draw = function () {
    var W = box.clientWidth || 320, H = 190, pl = 44, pb = 26, pt = 18, cw = (W - pl - 4) / 12, P1 = [], P2 = [], mx = 0, mn = Infinity, m;
    for (m = 1; m <= 12; m++) { var d = a.months[m]; if (!d) continue; var u = avg(d.unit), p = avg(d.price); if (u != null) { P1.push([m, u]); mx = Math.max(mx, u); mn = Math.min(mn, u); } if (p != null) { P2.push([m, p]); mx = Math.max(mx, p); mn = Math.min(mn, p); } }
    if (!P1.length && !P2.length) { box.innerHTML = '<p class="muted">ยังไม่มีเดือนที่มีผลผลิตและการขาย</p>'; return; }
    mn = Math.max(0, mn * .85); mx = mx * 1.08;
    var sx = function (k) { return pl + cw * (k - .5); }, sy = function (v) { return pt + (H - pt - pb) * (mx - v) / (mx - mn || 1); }, s = '';
    [0, .5, 1].forEach(function (t) { var v = mn + (mx - mn) * t; s += '<line x1="' + pl + '" x2="' + W + '" y1="' + sy(v) + '" y2="' + sy(v) + '" stroke="#F3DCE6"/><text x="' + (pl - 6) + '" y="' + (sy(v) + 4) + '" text-anchor="end" font-size="11" fill="#7C6371">' + fmt(v, 0) + '</text>'; });
    for (m = 1; m <= 12; m++) s += '<text x="' + sx(m) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#7C6371">' + F.MON[m - 1] + '</text>';
    if (P1.length && P2.length) { var area = P2.map(function (p) { return sx(p[0]) + ',' + sy(p[1]); }).concat(P1.slice().reverse().map(function (p) { return sx(p[0]) + ',' + sy(p[1]); })).join(' '); s += '<polygon points="' + area + '" fill="rgba(26,143,85,.10)"/>'; }
    var line = function (pts, c) { return '<polyline points="' + pts.map(function (p) { return sx(p[0]) + ',' + sy(p[1]); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>' + pts.map(function (p) { return '<circle cx="' + sx(p[0]) + '" cy="' + sy(p[1]) + '" r="4.5" fill="' + c + '" stroke="#fff" stroke-width="2"/>'; }).join(''); };
    s += line(P2, '#E0598F') + line(P1, '#B8862B');
    if (P2.length) { var l = P2[P2.length - 1]; s += '<text x="' + Math.min(W - 4, sx(l[0]) + 4) + '" y="' + (sy(l[1]) - 10) + '" text-anchor="end" font-size="12" font-weight="700" fill="#E0598F">' + fmt(l[1], 2) + '</text>'; }
    if (P1.length) { var k = P1[P1.length - 1]; s += '<text x="' + Math.min(W - 4, sx(k[0]) + 4) + '" y="' + (sy(k[1]) + 20) + '" text-anchor="end" font-size="12" font-weight="700" fill="#B8862B">' + fmt(k[1], 2) + '</text>'; }
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '">' + s + '</svg>';
  };
  draw(); var ro2 = new ResizeObserver(draw); ro2.observe(box);
}

/* =====================================================================
   กรอกข้อมูล (ทีละข้อ)
   ===================================================================== */
/* ช่องต้นทุนแยกเป็นกลุ่ม: ต้นทุนการผลิต / ต้นทุนการแปรรูป / ใช้ร่วมกัน (ยอดย่อยอัปเดตใน tot) */
function costGroups(items, cell) {
  return F.STAGES.map(function (s) {
    var list = items.filter(function (it) { return it.st === s[0]; }); if (!list.length) return '';
    return '<div class="cstage"><div class="cst-h"><div><b>' + s[1] + '</b><small>' + s[2] + '</small></div><span class="num" data-cst="' + s[0] + '">0 บ.</span></div><div class="cgrid">' + list.map(cell).join('') + '</div></div>';
  }).join('');
}
function stageRows(r) { var t = F.stageTotals(r); return F.STAGES.map(function (s) { return t[s[0]] ? '<div class="rv"><span>' + s[1] + '</span><b>' + money(t[s[0]]) + '</b></div>' : ''; }).join(''); }
/* ประวัติการแก้ไขของรายการเดียว */
var HIST_LABEL = { line: 'ผลิตภัณฑ์', year: 'ปี', month: 'เดือน', activity: 'สิ่งที่เกิดขึ้น', rounds: 'จำนวนรอบ', output_qty: 'ผลผลิต', unit: 'หน่วย', area_rai: 'พื้นที่ (ไร่)',
  other_costs: 'ค่าใช้จ่ายอื่น', fixed_items: 'ค่าเสื่อมเครื่องมือ', sold_qty: 'จำนวนที่ขาย', price: 'ราคาขาย', revenue: 'รายได้', channels: 'ช่องทาง', channel_links: 'ลิงก์/QR ช่องทาง', forecast_qty: 'คาดการณ์ผลผลิตเดือนหน้า',
  problems: 'ปัญหา', note: 'หมายเหตุ', reporter: 'ผู้กรอก', product_id: 'สินค้า', farm_id: 'กลุ่ม' };
function histVal(v) {
  if (v === '' || v == null) return '–';
  if (/^[\[{]/.test(v)) { try { var o = JSON.parse(v); if (!Array.isArray(o)) return Object.keys(o).map(function (k) { return k + (o[k] && o[k].url ? ' ' + o[k].url : '') + (o[k] && o[k].img ? ' (มีรูป)' : ''); }).join(', ') || '–'; if (Array.isArray(o)) return o.map(function (x) { return typeof x === 'object' ? (x.name || '') + (x.amount != null ? ' ' + money(x.amount) : '') : x; }).join(', ') || '–'; } catch (e) {} }
  return isFinite(+v) && String(v).trim() !== '' ? fmt(+v) : String(v);
}
function histHTML(list, r) {
  var items = F.costItems(r.product_id), lab = function (k) { if (k.indexOf('costs.') === 0) { var c = k.slice(6), it = items.filter(function (x) { return x.k === c; })[0]; return 'ค่าใช้จ่าย: ' + (it ? it.t : c); } return HIST_LABEL[k] || k; };
  if (!list.length) return '<p class="muted" style="margin:0">ยังไม่มีประวัติการแก้ไข</p>';
  return list.slice().reverse().map(function (h) {
    var ch = (h.detail && h.detail.ch) || {}, keys = Object.keys(ch);
    var when = h.time ? new Date(h.time).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    var head = '<div class="hh"><b>' + (h.action === 'edit' ? 'แก้ไข' : h.action === 'delete' ? 'ลบ' : 'บันทึกครั้งแรก') + '</b><span>' + esc(h.who || 'ไม่ระบุชื่อ') + ' · ' + esc(when) + '</span></div>';
    var body = h.action === 'edit' ? (keys.length ? '<ul>' + keys.map(function (k) { return '<li><span>' + esc(lab(k)) + '</span> ' + esc(histVal(ch[k][0])) + ' → <b>' + esc(histVal(ch[k][1])) + '</b></li>'; }).join('') + '</ul>' : '<p class="muted" style="margin:0">บันทึกซ้ำ ไม่มีช่องไหนเปลี่ยน</p>') : '';
    return '<div class="hist">' + head + body + '</div>';
  }).join('');
}
/* กำไร/ขาดทุน: ติดลบให้เขียนว่า "ขาดทุน" สีแดง ไม่ใช้เครื่องหมายลบเฉย ๆ */
function plLabel(v, base) { return (+v < 0 ? 'ขาดทุน' : 'กำไร') + (base || ''); }
function plCls(v) { return +v < 0 ? 'loss' : ''; }
/* ---------- กรอกแบบง่าย: ขายได้เท่าไร ได้เงินเท่าไร ค่าใช้จ่ายรวมเท่าไร ---------- */
var EASY_COST = 'ค่าใช้จ่ายรวม (กรอกแบบง่าย)';
// รายการจากแบบง่าย: ไม่มีช่องทาง ต้นทุนแยกข้อ หรือค่าเสื่อม (แบบเต็มบังคับช่องทางเมื่อมีการขาย)
function isEasy(r) {
  var a = r.activity || [], o = r.other_costs || [];
  return !(r.channels || []).length && !Object.keys(r.costs || {}).length && !(r.fixed_items || []).length
    && o.every(function (x) { return x.name === EASY_COST; }) && (a.indexOf('sale') >= 0 || o.length > 0 || (a.indexOf('output') >= 0 && !!r.rev_manual));
}
function easyCost(rec) { var o = (rec.other_costs || []).filter(function (x) { return x.name === EASY_COST; })[0]; return o ? o.amount : ''; }
// แปลงคำตอบเป็นรูปแบบบันทึกเดิม: ผลผลิต = ที่ขาย เพื่อไม่ให้ต้นทุนเดือนนี้ถูกยกไปคิดซ้ำเดือนหน้า
// คนเดียวกันใส่ผลผลิตเดือนนี้ไว้ในรายการอื่นแล้ว: ขายเพิ่มโดยไม่ใส่ผลผลิต ต้องไม่นับผลผลิตเพิ่ม (แก้ไข = ดูจากเจ้าของรายการ ไม่ใช่คนที่ถือเครื่อง)
function calcBase() { return guest() ? [] : DBx().monthly; } // โหมดทดลอง: คิดจากตัวเลขที่ลองกรอกอย่างเดียว ไม่รวมกับกลุ่มตัวอย่าง
function hadOutput(rec) {
  var who = ST.wz && ST.wz.edit ? { reporter: rec.reporter, phone4: rec.phone4 } : { reporter: me().reporter, phone: me().phone };
  return !guest() && sameMonth(rec).some(function (r) { return num(r.output_qty) > 0 && F.samePerson(r, who); });
}
function easyRecord(rec, noSale) {
  var out = Object.assign({}, rec), sold = noSale ? 0 : num(rec.sold_qty), cost = num(easyCost(rec));
  var made = num(rec.output_qty) || (hadOutput(rec) ? 0 : sold); // ไม่ได้ใส่ผลผลิต = นับเท่ากับที่ขาย
  var a = made > 0 ? ['output'] : [];
  if (sold > 0) a.push('sale');
  if (cost > 0) a.push('cost');
  out.activity = a.length ? a : ['none'];
  out.output_qty = made; out.sold_qty = sold; out.rounds = made > 0 ? 1 : 0; out.rounds_detail = []; out.fixed_items = [];
  out.costs = {}; out.cost_notes = {}; out.other_costs = cost > 0 ? [{ name: EASY_COST, amount: cost }] : [];
  out.revenue = sold > 0 ? num(rec.revenue) : 0; out.rev_manual = true; out.price = sold > 0 ? Math.round(out.revenue / sold * 100) / 100 : 0;
  out.channels = [];
  return out;
}
function easyNumbers(rec, noSale) {
  var o = easyRecord(rec, noSale), c = F.previewCalc(o, calcBase());
  return { made: o.output_qty, sold: o.sold_qty, rev: o.revenue, cost: num(easyCost(rec)), profit: (c.m || c).profit, group: !!c.m, left: c.stock_left };
}
function easyReviewHTML(rec) {
  var W = ST.wz, n = easyNumbers(rec, W.noSale), sold = n.sold, u = ' ' + esc(rec.unit);
  function row(k, v, step) { return '<div class="rv"><span>' + k + ' <button class="mini" data-jump="' + step + '">แก้</button></span><b>' + v + '</b></div>'; }
  return '<div class="q"><h1>ตรวจทานก่อนบันทึก</h1><button type="button" class="ib" data-say aria-label="อ่านคำถาม">' + I.speak + '</button></div><div class="help"><img src="assets/img/mascot/kk-calc.webp" alt=""><span>ตรวจตัวเลขอีกครั้ง ถ้าผิดแตะ "แก้" ได้เลย</span></div>'
    + '<div class="card" style="margin-top:12px">' + row(esc(rec.line), 'เดือน' + monthName(+rec.year, +rec.month), 'period')
    + row('ผลิตได้', num(rec.output_qty) ? fmt(num(rec.output_qty)) + u + (n.left ? ' (เหลือ ' + fmt(n.left) + ')' : '') : 'ไม่ได้ใส่', 'eout')
    + row('ขายได้', sold ? fmt(sold) + u : 'ไม่ได้ขาย', 'esold')
    + (sold ? row('ได้เงิน', money(n.rev) + ' บาท', 'emoney') : '')
    + row('ค่าใช้จ่ายรวม', n.cost ? money(n.cost) + ' บาท' : 'ไม่ได้ใส่', 'ecost')
    + row('คาดการณ์ผลผลิตเดือนถัดไป', rec.forecast_qty === '' || rec.forecast_qty == null ? 'ไม่ได้ใส่' : fmt(num(rec.forecast_qty)) + u, 'efc')
    + (sold ? '<div class="rv tot"><span>' + plLabel(n.profit, n.group ? 'รวมทั้งกลุ่มเดือนนี้' : 'ประมาณ') + '</span><b>' + money(Math.abs(n.profit)) + ' บาท</b></div>' : '') + '</div>'
    + whoRow();
}
/* ---------- จำของเดิมให้: ผลิตภัณฑ์ ช่องทาง และแบบฟอร์มที่คนนี้ใช้ครั้งก่อน (ดูจากรายการที่เคยส่ง จึงจำได้แม้เปลี่ยนเครื่อง) ---------- */
function myOwn() { return guest() ? [] : myRecs().filter(isMine); }
function lastOwn() { return myOwn().slice().sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); })[0]; }
function myLines() { return myOwn().map(function (r) { return String(r.line).trim(); }).filter(function (n, i, a) { return n && a.indexOf(n) === i; }); }
/* ช่องเลือกผลิตภัณฑ์: เคยกรอกแล้ว = ล็อกไว้ที่ของตัวเอง ไม่ต้องหาใหม่ · กด "ผลิตภัณฑ์อื่น" ถึงจะเห็นทั้งหมด */
function linePicker(rec) {
  var mine = myLines(), W = ST.wz, lock = !W.allLines && mine.length && mine.indexOf(String(rec.line).trim()) >= 0, chip = function (l) { return '<button class="chip" data-line="' + esc(l) + '" aria-pressed="' + (rec.line === l) + '">' + esc(l) + '</button>'; };
  if (lock && !W.edit) return '<label class="lbl">ผลิตภัณฑ์ของฉัน</label><div class="linelock">' + (mine.length > 1 ? '<div class="chips">' + mine.map(chip).join('') + '</div>' : '<b>' + I.shield + esc(rec.line) + '</b>') + '<button type="button" class="mini" data-alllines>' + I.swap + ' ผลิตภัณฑ์อื่น</button></div>';
  return '<label class="lbl">ผลิตภัณฑ์/สินค้าแปรรูป<span class="req">*</span></label><div class="chips">' + lineNames().map(chip).join('') + '<button class="chip" data-addline>' + I.plus + ' อื่น ๆ</button></div>';
}
function bindLines(again) {
  var al = $('[data-alllines]', app); if (al) al.onclick = function () { ST.wz.allLines = 1; again(); };
  var ad = $('[data-addline]', app), rec = ST.wz.rec; if (ad) ad.onclick = function () { editLine(null, function (l) { rec.line = l.name; rec.unit = l.unit; again(); }); };
}
/* ---------- ช่องทาง + ลิงก์ร้าน / รูป QR (ไม่บังคับ) ---------- */
function chPicker(rec) {
  return '<div class="chips">' + F.CHANNELS.map(function (c) { return '<button type="button" class="chip" data-ch="' + esc(c) + '" aria-pressed="' + (rec.channels.indexOf(c) >= 0) + '">' + esc(c) + '</button>'; }).join('') + '</div><div id="chl"></div>';
}
function bindCh(rec, save) {
  var paint = function () {
    var L = rec.channel_links = rec.channel_links || {}, box = $('#chl'); if (!box) return;
    box.innerHTML = rec.channels.length ? '<p class="muted chlh">ใส่ลิงก์ร้านหรือรูป QR Code ของแต่ละช่องทาง <b>(ไม่บังคับ)</b> ใส่ครั้งเดียว เดือนหน้าระบบจำให้</p>' + rec.channels.map(function (c, i) {
      var v = L[c] || {}, im = F.safeImg(v.img);
      return '<div class="chl"><b>' + esc(c) + '</b><div class="chlr"><input class="field" data-cu="' + i + '" maxlength="500" inputmode="url" autocapitalize="off" placeholder="วางลิงก์ หรือ LINE ID" aria-label="ลิงก์ ' + esc(c) + '" value="' + esc(v.url || '') + '">'
        + (im ? '<img src="' + esc(im) + '" alt="รูปที่แนบ"><button type="button" class="mini" data-cx="' + i + '" aria-label="ลบรูป">' + I.trash + '</button>' : '<label class="btn sm soft">' + I.camera + ' รูป/QR<input type="file" accept="image/*" data-cf="' + i + '" hidden></label>') + '</div><small class="muted" data-cm="' + i + '"></small></div>';
    }).join('') : '';
    var set = function (c, k, v) { L[c] = L[c] || {}; if (v) L[c][k] = v; else delete L[c][k]; if (!L[c].url && !L[c].img) delete L[c]; save(); };
    $$('[data-cu]', box).forEach(function (x) { x.oninput = function () { set(rec.channels[+x.dataset.cu], 'url', x.value.trim()); }; });
    $$('[data-cx]', box).forEach(function (x) { x.onclick = function () { set(rec.channels[+x.dataset.cx], 'img', ''); paint(); }; });
    $$('[data-cf]', box).forEach(function (x) { x.onchange = function () {
      var file = x.files && x.files[0], c = rec.channels[+x.dataset.cf], msg = $('[data-cm="' + x.dataset.cf + '"]', box); if (!file) return;
      if (guest()) { msg.textContent = 'โหมดทดลอง: แนบรูปไม่ได้'; return; }
      msg.textContent = 'กำลังอัปโหลดรูป…'; ST.up = (ST.up || 0) + 1;
      F.uploadPhoto(file, 'ช่องทาง ' + c + ' ' + (farm() || {}).name).then(function (u) { set(c, 'img', u); if (document.contains(box)) paint(); }, function (e) { msg.textContent = e.message; }).then(function () { ST.up--; });
    }; });
  };
  $$('[data-ch]', app).forEach(function (x) { x.onclick = function () { var c = x.dataset.ch, i = rec.channels.indexOf(c); if (i >= 0) rec.channels.splice(i, 1); else rec.channels.push(c); x.setAttribute('aria-pressed', i < 0); paint(); save(); }; });
  paint();
}
/* เก็บเฉพาะลิงก์ของช่องทางที่เลือก */
function trimLinks(out) { var L = out.channel_links || {}, o = {}; (out.channels || []).forEach(function (c) { if (L[c]) o[c] = L[c]; }); out.channel_links = Object.keys(o).length ? o : ''; }
function chHTML(r) {
  var L = r.channel_links || {};
  return (r.channels || []).map(function (c) { var v = L[c] || {}, u = F.safeUrl(v.url), im = F.safeImg(v.img); return '<div class="chv">' + esc(c) + (v.url ? '<br>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(v.url) + '</a>' : esc(v.url)) : '') + (im ? '<br><a href="' + esc(im) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(im) + '" alt="รูปหรือ QR ของ ' + esc(c) + '" loading="lazy"></a>' : '') + '</div>'; }).join('');
}
function blankRec(y, m) {
  var ln = myLines().indexOf(String((lastOwn() || {}).line || '').trim()) >= 0 ? String(lastOwn().line).trim() : lineNames()[0];
  return { farm_id: me().farm_id, product_id: P().id, line: ln, year: y, month: m, activity: [], rounds: 1, output_qty: '', unit: lineUnit(ln), area_rai: profile().area_rai || '',
    costs: {}, cost_notes: {}, none: {}, other_costs: [], fixed_items: [], sold_qty: '', price: '', revenue: '', rev_manual: false, channels: [], forecast_qty: '', problems: [], note: '', reporter: me().reporter || '' };
}
function startWizard(rec, preset) {
  var draft = F.readLS(F.LS.draft, null);
  if (rec) ST.wz = { rec: JSON.parse(JSON.stringify(rec, function (k, v) { return k === '_c' ? undefined : v; })), step: 0, edit: true };
  else if (draft && draft.rec && draft.rec.farm_id === me().farm_id && !preset) ST.wz = { rec: draft.rec, step: draft.step || 0, edit: !!draft.edit, restored: true, addKey: draft.addKey, newId: draft.newId, quick: draft.quick };
  else { var lm = preset || lastMonth(); if (!preset && ownOf(lm.y, lm.m).length) lm = F.THIS; ST.wz = { rec: blankRec(lm.y, lm.m), step: 0 }; }
  if (!rec && !ST.wz.restored) { // เริ่มรายการใหม่: ยกช่องทาง ลิงก์ และแบบฟอร์มที่คนนี้ใช้ครั้งก่อนมาให้
    var lo = lastOwn(), nr = ST.wz.rec;
    if (lo) {
      var sold = myOwn().filter(function (r) { return (r.channels || []).length; }).sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); })[0];
      if (isEasy(lo)) ST.wz.quick = true; else nr.activity = (lo.activity || []).filter(function (x) { return x !== 'none'; });
      if (sold) { nr.channels = sold.channels.slice(); nr.channel_links = JSON.parse(JSON.stringify(sold.channel_links || {})); }
    }
  }
  ST.wz.rec.none = ST.wz.rec.none || {}; ST.wz.rec.cost_notes = ST.wz.rec.cost_notes || {};
  var fromDraft = !rec && ST.wz.restored; if (!ST.wz.edit) ST.wz.rec.reporter = me().reporter || '';
  ST.wz.easy = rec ? isEasy(rec) : fromDraft ? !!draft.easy : !!ST.wz.quick;
  ST.wz.noSale = rec ? !(num(rec.sold_qty) > 0) : fromDraft && !!draft.noSale;
  // ผลผลิตที่เท่ากับยอดขาย คือไม่ได้กรอกเอง: เว้นว่างไว้ แก้ยอดขายแล้วผลผลิตจะตามไป
  if (rec && ST.wz.easy && num(ST.wz.rec.output_qty) === num(ST.wz.rec.sold_qty) && !hadOutput(ST.wz.rec)) ST.wz.rec.output_qty = '';
}
function steps() {
  var a = ST.wz.rec.activity || [], s = ['period', 'activity'];
  if (ST.wz.easy && ST.wz.quick) s = ['period']; // ครั้งก่อนใช้แบบง่าย: ข้ามหน้าเลือกแบบ
  if (ST.wz.easy) return s.concat(ST.wz.noSale ? ['eout', 'esold', 'ecost', 'efc', 'review'] : ['eout', 'esold', 'emoney', 'ecost', 'efc', 'review']);
  if (a.indexOf('output') >= 0) s.push('output');
  if (a.indexOf('cost') >= 0) s.push('cost');
  if (a.indexOf('output') >= 0) s.push('fixed');
  if (a.indexOf('sale') >= 0) s.push('sale');
  s.push('next', 'review'); return s;
}
function saveDraft() { if (ST.wz) F.writeLS(F.LS.draft, { rec: ST.wz.rec, step: ST.wz.step, edit: ST.wz.edit, easy: ST.wz.easy, noSale: ST.wz.noSale, addKey: ST.wz.addKey, newId: ST.wz.newId, quick: ST.wz.quick }); }
function clearDraft() { try { localStorage.removeItem(F.LS.draft); } catch (e) {} }

function renderWizard() {
  if (!ST.wz) startWizard();
  fixUnit();
  var W = ST.wz, rec = W.rec, S = steps(); if (W.step >= S.length) W.step = S.length - 1;
  var key = S[W.step], unit = rec.unit || lineUnit(rec.line);
  var head = '<div class="wz-head"><div class="dots">' + S.map(function (_, i) { return '<i class="' + (i <= W.step ? 'on' : '') + (i === W.step ? ' cur' : '') + '"></i>'; }).join('') + '</div><span class="stepno">ข้อ ' + (W.step + 1) + '/' + S.length + '</span></div>'
    + (W.edit ? '<div class="pill y" style="margin-bottom:10px">' + I.edit + ' กำลังแก้ไขข้อมูลเดือน' + F.MONTHS[rec.month - 1] + ' ' + rec.year + '</div>' : '')
    + (W.restored && W.step === 0 ? '<div class="pill" style="margin-bottom:10px">กรอกค้างไว้ครั้งก่อน ทำต่อได้เลย · <button class="mini" data-discard style="min-height:30px">เริ่มใหม่</button></div>' : '');
  function Q(title, help) { return '<div class="q"><h1>' + title + '</h1><button type="button" class="ib" data-say aria-label="อ่านคำถาม">' + I.speak + '</button></div>' + (help ? '<div class="help"><img src="assets/img/mascot/kk-calc.webp" alt=""><span>' + help + '</span></div>' : ''); }
  var b = '';
  if (key === 'period') {
    var yrs = [F.THIS.y - 4, F.THIS.y - 3, F.THIS.y - 2, F.THIS.y - 1, F.THIS.y];
    b = whoRow() + Q('ข้อมูลของเดือนไหน และสินค้าตัวไหน', 'ใส่เฉพาะยอดของตัวเอง ระบบรวมยอดทั้งกลุ่มให้ · ช่องสีเขียว = คุณกรอกแล้ว กรอกเพิ่มได้')
      + '<div class="seg" style="margin:12px 0">' + yrs.map(function (y) { return '<button data-yr="' + y + '" aria-pressed="' + (+rec.year === y) + '">ปี ' + y + '</button>'; }).join('') + '</div>'
      + '<div class="months">' + F.MON.map(function (mn, i) { var m = i + 1, fut = +rec.year * 100 + m > F.THIS.y * 100 + F.THIS.m, all = recsOf(+rec.year, m), done = guest() ? all.length : all.filter(isMine).length; return '<button type="button" class="mo' + (done ? ' done' : '') + (fut ? ' fut' : '') + '" data-mo="' + m + '"' + (fut ? ' disabled' : '') + ' aria-pressed="' + (+rec.month === m) + '">' + mn + '<small>' + (done ? '✓ กรอกแล้ว' : fut ? '' : all.length ? 'คนอื่น ' + people(all) + ' คน' : 'ยังไม่กรอก') + '</small></button>'; }).join('') + '</div>'
      + linePicker(rec) + '<div id="exist"></div>' + (W.easy && W.quick ? '<p class="muted quickn">ใช้แบบง่ายเหมือนครั้งก่อน <button type="button" class="mini" data-fullform>เปลี่ยนเป็นแบบละเอียด</button></p>' : '');
  } else if (key === 'activity') {
    var A = [['cost', I.seed, 'มีค่าใช้จ่ายในการผลิต', 'ซื้อวัตถุดิบ จ้างแรงงาน ค่าน้ำ ค่าไฟ'], ['output', I.box, 'ได้ผลผลิต/ผลิตเสร็จ', 'เก็บเกี่ยว แปรรูปเสร็จ พร้อมขาย'], ['sale', I.cart, 'ขายสินค้าได้', 'มีรายได้จากการขาย'], ['none', I.pause, 'ไม่มีการผลิตและไม่ได้ขาย', 'พักแปลง รอฤดูกาล']];
    b = Q('เดือน' + F.MONTHS[rec.month - 1] + ' มีอะไรเกิดขึ้นบ้าง', 'เลือกได้มากกว่า 1 ข้อ · สินค้าที่ผลิตหลายเดือน เดือนที่ยังไม่ได้ผลผลิต เลือกแค่ "มีค่าใช้จ่าย" ระบบจะยกต้นทุนไปรวมเดือนที่ได้ผลผลิตให้เอง')
      + '<div class="acts2 in" style="margin-top:12px">' + A.map(function (x, i) { return '<button type="button" class="act" style="--i:' + i + '" data-act="' + x[0] + '" aria-pressed="' + (!W.easy && rec.activity.indexOf(x[0]) >= 0) + '"><span class="em">' + x[1] + '<img src="assets/img/scenes/act-' + x[0] + '.webp" alt="" onerror="this.remove()"></span><span style="flex:1"><b>' + x[2] + '</b><span class="s">' + x[3] + '</span></span><span class="ck">' + I.check + '</span></button>'; }).join('') + '</div>'
      + (W.edit && !W.easy ? '' : '<button type="button" class="btn gold wide" data-easy style="margin-top:14px;min-height:84px;flex-direction:column;gap:2px"><span style="font-size:1.2rem">' + I.edit + ' กรอกแบบง่าย</span><small style="font-weight:500">ถามแค่ ขายได้ ได้เงิน และค่าใช้จ่าย</small></button>')
      + '<p class="muted" style="font-size:.85rem;margin-top:12px">' + esc(P().name) + ': ' + esc(P().cycle) + '</p>';
  } else if (key === 'eout') {
    b = Q('เดือน' + F.MONTHS[rec.month - 1] + ' ผลิต' + esc(rec.line) + 'ได้เท่าไร', 'ใส่ยอดที่ผลิตได้ แล้วเลือกหน่วย ถ้าไม่ทราบ ไม่ต้องใส่ กด "ถัดไป" ได้เลย')
      + numIn('eout', rec.output_qty || '', unit)
      + unitChips(rec, unit, 8);
  } else if (key === 'efc') {
    b = Q('เดือนถัดไป (' + F.MONTHS[rec.month % 12] + ') คาดว่าจะผลิตได้เท่าไร', 'เป็นการคาดการณ์ของเดือนถัดจากเดือนที่กำลังกรอก ประมาณได้ ถ้าไม่ทราบ ไม่ต้องใส่ กด "ถัดไป" ได้เลย')
      + numIn('efc', rec.forecast_qty, unit);
  } else if (key === 'esold') {
    b = Q('เดือน' + F.MONTHS[rec.month - 1] + ' ขาย' + esc(rec.line) + 'ได้เท่าไร', 'ใส่จำนวนที่ขายได้ทั้งเดือน แล้วเลือกหน่วย ถ้าไม่ได้ขาย กดปุ่มด้านล่าง')
      + numIn('esold', W.noSale ? '' : rec.sold_qty, unit)
      + unitChips(rec, unit, 8)
      + '<button type="button" class="btn soft wide" data-nosale style="margin-top:16px">เดือนนี้ไม่ได้ขาย</button>';
  } else if (key === 'emoney') {
    b = Q('ได้เงินจากการขายรวมกี่บาท', 'ใส่เงินที่ได้ทั้งเดือน') + numIn('emoney', rec.revenue || '', 'บาท');
  } else if (key === 'ecost') {
    b = Q('ค่าใช้จ่ายในการผลิตรวมกี่บาท', 'รวมทุกอย่าง เช่น วัตถุดิบ ค่าจ้าง ค่าน้ำ ค่าไฟ ถ้าไม่ทราบ ไม่ต้องใส่ กด "ถัดไป" ได้เลย') + numIn('ecost', easyCost(rec), 'บาท');
  } else if (key === 'output') {
    b = Q('ผลผลิตที่ได้ในเดือนนี้', 'รอบการผลิต = ผลิตตั้งแต่เริ่มจนได้สินค้าพร้อมขาย 1 ครั้ง เดือนไหนผลิตหลายครั้งให้กด + เพิ่ม')
      + '<label class="lbl">จำนวนรอบที่ผลิตเสร็จเดือนนี้<span class="req">*</span></label><div class="stepper"><button type="button" data-rd="-1" aria-label="ลด">−</button><output id="rounds" class="num">' + (rec.rounds || 1) + '</output><button type="button" data-rd="1" aria-label="เพิ่ม">+</button></div>'
      + '<label class="lbl" for="out">ผลผลิตรวมทุกรอบ<span class="req">*</span></label>' + numIn('out', rec.output_qty, unit)
      + unitChips(rec, unit, 8)
      + '<details class="card" style="margin-top:14px"' + ((rec.rounds_detail || []).length ? ' open' : '') + '><summary>แยกผลผลิตรายรอบ (ไม่บังคับ)</summary><div id="rdet"></div></details>'
      + '<label class="lbl" for="area">พื้นที่ผลิต <small>(ไร่ · ไม่บังคับ)</small></label><input class="field num" id="area" inputmode="decimal" value="' + esc(rec.area_rai || '') + '">';
  } else if (key === 'cost') {
    var items = F.costItems(P().id), prev = myRecs().filter(function (r) { return isMine(r) && r.line === rec.line && r.id !== rec.id && F.ym(r) < F.ym(rec) && Object.keys(r.costs || {}).length; })[0];
    b = Q('ต้นทุนผันแปร (ค่าใช้จ่ายเดือนนี้)', 'ใส่เฉพาะเงินที่จ่ายเพื่อผลิตสินค้านี้ ข้อไหนไม่มีปล่อยว่างได้ · <b>ข้อแรกต้องตอบ</b> · กด "คิดให้" เพื่อคูณ จำนวน × ราคา')
      + '<div class="sticky-sum"><span>รวมต้นทุนผันแปร</span><b class="num" id="ctot">0</b></div>'
      + (prev ? '<button class="btn soft wide sm" data-copyprev style="margin-bottom:12px">' + I.copy + ' ใช้ตัวเลขเหมือนเดือน' + F.MONTHS[prev.month - 1] + '</button>' : '')
      + costGroups(items, function (it) { var v = rec.costs[it.k], none = rec.none[it.k];
        return '<div class="citem' + (it.main ? ' main' : '') + '" data-ci="' + it.k + '"><div class="h"><div><b>' + esc(it.t) + (it.main ? '<span class="req">*</span>' : '') + '</b><small>' + esc(it.h || '') + '</small></div>' + (it.main ? '<button class="mini" data-none="' + it.k + '" style="' + (none ? 'background:var(--p7);color:#fff' : '') + '">ไม่มี</button>' : '') + '</div>'
          + '<div class="in2"><input class="field num" id="c_' + it.k + '" inputmode="decimal" placeholder="0" value="' + (v ? esc(fmt(v)) : '') + '"' + (none ? ' disabled' : '') + '><span>บาท</span>' + (it.calc ? '<button class="mini" data-calc="' + it.k + '" data-kind="' + it.calc + '">' + I.calc + ' คิดให้</button>' : '') + '</div>'
          + (rec.cost_notes[it.k] ? '<small class="muted">คิดจาก ' + esc(rec.cost_notes[it.k]) + '</small>' : '') + '<div data-cbox="' + it.k + '"></div></div>'; })
      + '<div class="sec" style="margin-top:10px">ค่าใช้จ่ายอื่น ๆ<small>ระบุเอง</small></div><div id="others"></div><button class="btn soft wide sm" data-addother>' + I.plus + ' เพิ่มค่าใช้จ่ายอื่น</button>';
  } else if (key === 'fixed') {
    var as = assets(), sel = {};
    initFixed(rec);
    (rec.fixed_items || []).forEach(function (f) { sel[f.asset_id] = f; });
    b = Q('ต้นทุนคงที่ (ค่าเสื่อมราคาเครื่องมือ)', 'เครื่องมือที่ซื้อครั้งเดียวใช้หลายปี ระบบเฉลี่ยให้ต่อรอบ = ราคา ÷ อายุใช้งาน ÷ รอบต่อปี · ติ๊กเฉพาะที่ใช้เดือนนี้')
      + (as.length ? as.map(function (a) { var on = !!sel[a.id]; return '<button type="button" class="act" data-fx="' + a.id + '" aria-pressed="' + on + '" style="margin-bottom:10px;min-height:80px"><span class="em" style="width:56px;height:56px">' + I.tool + '</span><span style="flex:1"><b>' + esc(a.name) + '</b><span class="s">' + money(a.price) + ' ÷ ' + fmt(a.life_years) + ' ปี ÷ ' + fmt(a.rounds_per_year) + ' รอบ = ' + money(F.deprPerRound(a)) + ' บ./รอบ</span></span><span class="ck">' + I.check + '</span></button>'; }).join('')
        : '<div class="card" style="text-align:center"><p class="muted" style="margin:0">ยังไม่มีรายการเครื่องมือ ถ้าไม่มีเครื่องมือราคาสูงกด "ถัดไป" ได้เลย</p></div>')
      + '<button class="btn soft wide sm" data-addasset style="margin-top:6px">' + I.plus + ' เพิ่มเครื่องมือ/สิ่งปลูกสร้าง</button>'
      + '<div class="card" style="margin-top:14px"><div class="rv"><span>ค่าเสื่อมต่อรอบรวม</span><b id="fxr">0</b></div><div class="rv"><span>× จำนวนรอบเดือนนี้</span><b>' + (rec.rounds || 1) + ' รอบ</b></div><div class="rv tot"><span>ต้นทุนคงที่เดือนนี้</span><b id="fxt">0</b></div></div>';
  } else if (key === 'sale') {
    var lp = myRecs().filter(function (r) { return r.line === rec.line && num(r.price) && r.id !== rec.id; })[0];
    b = Q('การขายสินค้าในเดือนนี้', 'ใส่จำนวนที่ขายได้และราคาต่อหน่วย ระบบคูณเป็นรายได้ให้ ถ้าขายหลายราคา ใส่รายได้จริงเองได้')
      + '<label class="lbl" for="sold">จำนวนที่ขายได้<span class="req">*</span></label>' + numIn('sold', rec.sold_qty, unit, { extra: num(rec.output_qty) ? '<button type="button" class="mini" data-soldall>ขายหมด ' + fmt(rec.output_qty) + '</button>' : '' })
      + '<label class="lbl" for="price">ราคาขายต่อ' + esc(unit) + '<span class="req">*</span></label>' + numIn('price', rec.price, 'บาท/' + unit, { extra: lp ? '<button type="button" class="mini" data-lastp="' + num(lp.price) + '">ราคาเดิม ' + fmt(num(lp.price), 2) + '</button>' : '' })
      + '<div class="card" style="margin-top:14px;background:linear-gradient(120deg,#fff,var(--p1))"><div class="rv tot"><span>รายได้จากการขาย</span><b id="rev" class="num">0</b></div><label style="display:flex;gap:10px;align-items:center;margin-top:8px;font-size:.9rem"><input type="checkbox" id="revm" style="width:22px;height:22px;accent-color:var(--p5)"' + (rec.rev_manual ? ' checked' : '') + '> รายได้จริงไม่เท่าตัวเลขนี้ (ขายหลายราคา)</label><div id="revbox"' + (rec.rev_manual ? '' : ' hidden') + '>' + numIn('revin', rec.revenue, 'บาท') + '</div></div>'
      + '<label class="lbl">ขายผ่านช่องทางไหน<span class="req">*</span> <small>เลือกได้หลายข้อ</small></label>' + chPicker(rec);
  } else if (key === 'next') {
    var base = num(rec.output_qty) || num(rec.sold_qty);
    b = Q('คาดการณ์ผลผลิตเดือนถัดไป และปัญหาที่พบ', 'ตัวเลขคาดการณ์ช่วยให้พาณิชย์จังหวัดหาตลาดรองรับล่วงหน้า ประมาณได้ ไม่ต้องแม่น')
      + '<label class="lbl" for="fc">คาดว่าเดือนถัดไป (' + F.MONTHS[rec.month % 12] + ') จะผลิตได้<span class="req">*</span></label>' + numIn('fc', rec.forecast_qty, unit, { extra: (base ? ['เท่าเดือนนี้:1', 'เพิ่ม 10%:1.1', 'ลด 10%:0.9'].map(function (x) { var p = x.split(':'); return '<button type="button" class="mini" data-fcq="' + Math.round(base * p[1]) + '">' + p[0] + '</button>'; }).join('') : '') + '<button type="button" class="mini" data-fcq="0">ไม่มี/หยุดผลิต</button>' })
      + '<label class="lbl">ปัญหา/ความต้องการ <small>(ไม่บังคับ)</small></label><div class="chips">' + F.PROBLEMS.map(function (c) { return '<button class="chip" data-pb="' + esc(c) + '" aria-pressed="' + (rec.problems.indexOf(c) >= 0) + '">' + esc(c) + '</button>'; }).join('') + '</div>'
      + '<label class="lbl" for="note">หมายเหตุ <small>(ไม่บังคับ)</small></label><textarea class="field" id="note" placeholder="เช่น ฝนตกหนัก ผลผลิตเสียหายบางส่วน">' + esc(rec.note || '') + '</textarea>';
  } else b = W.easy ? easyReviewHTML(rec) : reviewHTML(rec);
  var last = W.step === S.length - 1;
  app.innerHTML = head + '<div class="in" id="wzb"><div>' + b + '</div></div><p class="errmsg" id="wzerr" role="alert"></p><div class="wz-bar"><div class="in2">' + (W.step > 0 ? '<button class="btn" data-back aria-label="ย้อนกลับ">' + I.left + '</button>' : '') + '<button class="btn pri" data-next>' + (last ? I.check + (guest() ? ' ดูผล (โหมดทดลอง)' : W.edit ? ' บันทึกการแก้ไข' : ' บันทึกข้อมูล') : 'ถัดไป ' + I.right) + '</button></div></div>';
  bindNum(app); bindWizard(key);
  if (SET.autoRead) setTimeout(function () { var s = $('[data-say]', app); if (s) s.click(); }, 300);
}
function reviewHTML(rec) {
  var c = F.previewCalc(rec, calcBase()), g = c.m || c, u = rec.unit, warns = reviewWarnings(rec, c), none = (rec.activity || []).indexOf('none') >= 0;
  var h = '<div class="q"><h1>ตรวจทานก่อนบันทึก</h1><button type="button" class="ib" data-say>' + I.speak + '</button></div><div class="help"><img src="assets/img/mascot/kk-calc.webp" alt=""><span>ตรวจตัวเลขอีกครั้ง ถ้าผิดแตะ "แก้" ที่หัวข้อนั้นได้เลย</span></div>';
  h += '<div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><img src="' + P().icon + '" alt="" style="width:58px;height:58px;border-radius:16px"><div style="flex:1"><b style="font-family:var(--fh);font-size:1.15rem">' + esc(rec.line) + '</b><div class="muted">เดือน' + monthName(+rec.year, +rec.month) + '</div></div><button class="mini" data-jump="period">แก้</button></div>';
  if (none) h += '<div class="card" style="margin-top:12px">เดือนนี้ไม่มีการผลิตและการขาย</div>';
  else {
    if (c.output || c.sold) h += '<div class="hero" style="margin-top:12px"><div class="k">' + plLabel(g.profit, c.m ? 'รวมทั้งกลุ่มเดือนนี้ (' + c.n + ' รายการ)' : 'เดือนนี้') + '</div><div class="big num ' + plCls(g.profit) + '" style="font-size:2.4rem">' + money(Math.abs(g.profit)) + ' <small>บาท</small></div><div class="k">รายได้ ' + money(g.revenue) + ' − ต้นทุนของที่ขาย ' + money(g.cogs) + (g.margin != null ? ' · อัตรากำไร ' + fmt(g.margin * 100, 1) + '%' : '') + '</div></div>';
    h += '<div class="card" style="margin-top:12px">';
    if (rec.activity.indexOf('output') >= 0) h += '<div class="rv"><span>ผลผลิต (' + rec.rounds + ' รอบ) <button class="mini" data-jump="output">แก้</button></span><b>' + fmt(num(rec.output_qty)) + ' ' + esc(u) + '</b></div>';
    if (rec.activity.indexOf('cost') >= 0) h += '<div class="rv"><span>ต้นทุนผันแปรเดือนนี้ <button class="mini" data-jump="cost">แก้</button></span><b>' + money(c.var_month) + ' บ.</b></div>' + stageRows(rec).replace(/class="rv"/g, 'class="rv sub"');
    if (c.m) h += '<div class="rv"><span class="muted">ต้นทุนต่อหน่วยด้านล่างเฉลี่ยจากทุกคนในกลุ่ม</span><b></b></div>';
    if (!c.m && c.carry_in && c.output) h += '<div class="rv"><span>ต้นทุนยกมาจากเดือนก่อน</span><b>' + money(c.carry_in) + ' บ.</b></div>';
    if (rec.activity.indexOf('output') >= 0) h += '<div class="rv"><span>ต้นทุนคงที่ (ค่าเสื่อม) <button class="mini" data-jump="fixed">แก้</button></span><b>' + money(c.fixed) + ' บ.</b></div>';
    if (c.output) h += (c.m ? '' : '<div class="rv tot"><span>ต้นทุนรวมของรอบ</span><b>' + money(c.cycle_total) + ' บ.</b></div>') + '<div class="rv"><span>ต้นทุนต่อหน่วย</span><b>' + fmt(c.unit_cost, 2) + ' บ./' + esc(u) + '</b></div><div class="rv"><span>ต้นทุนผันแปรต่อหน่วย</span><b>' + fmt(c.var_unit, 2) + ' บ./' + esc(u) + '</b></div>';
    if (rec.activity.indexOf('sale') >= 0) h += '<div class="rv"><span>ขายได้ <button class="mini" data-jump="sale">แก้</button></span><b>' + fmt(c.sold) + ' ' + esc(u) + ' × ' + fmt(c.price, 2) + '</b></div><div class="rv tot"><span>รายได้</span><b>' + money(c.revenue) + ' บ.</b></div>';
    if (c.bep != null && c.output) h += '<div class="rv"><span>จุดคุ้มทุน</span><b>' + fmt(Math.max(0, Math.ceil(c.bep - 1e-9))) + ' ' + esc(u) + '</b></div>';
    if (!c.output && c.pending) h += '<div class="rv"><span>ต้นทุนสะสม รอรวมกับเดือนที่ได้ผลผลิต</span><b>' + money(c.pending) + ' บ.</b></div>';
    h += '</div>';
  }
  h += '<div class="card" style="margin-top:12px"><div class="rv"><span>คาดการณ์ผลผลิตเดือนหน้า <button class="mini" data-jump="next">แก้</button></span><b>' + fmt(num(rec.forecast_qty)) + ' ' + esc(u) + '</b></div>' + (rec.problems.length ? '<div class="rv"><span>ปัญหา</span><b>' + esc(rec.problems.join(', ')) + '</b></div>' : '') + '</div>';
  h += warns.map(function (w) { return '<div class="warn' + (w[0] ? ' r' : '') + '">' + I.alert + '<span>' + esc(w[1]) + '</span></div>'; }).join('');
  return h + whoRow();
}
function reviewWarnings(rec, c) {
  var w = [], prev = myRecs().filter(function (r) { return r.line === rec.line && r.id !== rec.id && num(r.price); })[0];
  if (prev && c.price && Math.abs(c.price - num(prev.price)) / num(prev.price) > .5) w.push([0, 'ราคาขาย ' + fmt(c.price, 2) + ' ต่างจากครั้งก่อน (' + fmt(num(prev.price), 2) + ') เกิน 50% ตรวจหน่วยนับอีกครั้ง']);
  if (c.output && c.sold > c.output * 1.5) w.push([0, 'ขายได้มากกว่าผลผลิตเดือนนี้มาก (ขายของเก่าในสต็อกใช่ไหม?)']);
  if (c.output && (c.m || c).profit < 0) w.push([1, 'เดือนนี้ขาดทุน ต้นทุนต่อหน่วยสูงกว่าราคาขาย']);
  if (c.bep_none) w.push([1, 'ราคาขายต่ำกว่าต้นทุนผันแปรต่อหน่วย ขายเท่าไรก็ไม่คืนทุน']);
  if (rec.activity.indexOf('output') >= 0 && rec.activity.indexOf('cost') >= 0 && !(rec.costs && rec.costs.own)) w.push([0, 'ยังไม่ได้ใส่ค่าแรงงานตนเอง กำไรอาจสูงกว่าความจริง']);
  return w;
}
function bindWizard(key) {
  var W = ST.wz, rec = W.rec;
  var err = function (t, el) { $('#wzerr').textContent = t; buzz(); toast(t); if (el) { el.classList.add('err'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  var sy = $('[data-say]', app); if (sy) sy.onclick = function () { speak($('h1', app).textContent + ' ' + ($('.help span', app) ? $('.help span', app).textContent : '')); };
  var dc = $('[data-discard]', app); if (dc) dc.onclick = function () { clearDraft(); startWizard(null, lastMonth()); renderWizard(); };
  $$('[data-jump]', app).forEach(function (x) { x.onclick = function () { W.step = steps().indexOf(x.dataset.jump); renderWizard(); paintTop(); scrollTo(0, 0); }; });
  if (key === 'period') {
    var showExist = function () { $('#exist').innerHTML = existHTML(); bindExist($('#exist'), function () { renderWizard(); if ($('#exist')) $('#exist').scrollIntoView({ block: 'center' }); }); };
    $$('[data-yr]', app).forEach(function (x) { x.onclick = function () { rec.year = +x.dataset.yr; if (rec.year * 100 + rec.month > F.THIS.y * 100 + F.THIS.m) rec.month = F.THIS.m; saveDraft(); renderWizard(); }; });
    $$('[data-mo]', app).forEach(function (x) { x.onclick = function () { rec.month = +x.dataset.mo; $$('[data-mo]', app).forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); showExist(); saveDraft(); }; });
    $$('[data-line]', app).forEach(function (x) { x.onclick = function () { rec.line = x.dataset.line; rec.unit = lineUnit(rec.line); $$('[data-line]', app).forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); showExist(); saveDraft(); }; });
    bindLines(renderWizard);
    var ff = $('[data-fullform]', app); if (ff) ff.onclick = function () { W.quick = false; W.easy = false; saveDraft(); renderWizard(); };
    showExist();
  }
  if (key === 'eout' || key === 'esold') $$('[data-unit]', app).forEach(function (x) { x.onclick = function () { rec.unit = x.dataset.unit; $$('[data-unit]', app).forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); $('.bign .u', app).textContent = rec.unit; saveDraft(); }; });
  if (key === 'eout') $('#eout').oninput = function () { rec.output_qty = this.value === '' ? '' : num(this.value); saveDraft(); };
  if (key === 'efc') $('#efc').oninput = function () { rec.forecast_qty = this.value === '' ? '' : num(this.value); saveDraft(); };
  if (key === 'esold') {
    $('#esold').oninput = function () { rec.sold_qty = num(this.value); W.noSale = false; this.classList.remove('err'); saveDraft(); };
    $('[data-nosale]', app).onclick = function () { W.noSale = true; rec.sold_qty = ''; rec.revenue = ''; W.step = steps().indexOf('ecost'); saveDraft(); renderWizard(); paintTop(); scrollTo(0, 0); };
  }
  if (key === 'emoney') $('#emoney').oninput = function () { rec.revenue = num(this.value); this.classList.remove('err'); saveDraft(); };
  if (key === 'ecost') $('#ecost').oninput = function () { rec.other_costs = num(this.value) > 0 ? [{ name: EASY_COST, amount: num(this.value) }] : []; saveDraft(); };
  var ez = $('[data-easy]', app); if (ez) ez.onclick = function () { W.easy = true; W.noSale = false; rec.activity = []; W.step++; saveDraft(); renderWizard(); paintTop(); scrollTo(0, 0); };
  if (key === 'activity') $$('[data-act]', app).forEach(function (x) { x.onclick = function () {
    if (W.easy) { W.easy = false; rec.activity = []; rec.other_costs = (rec.other_costs || []).filter(function (o) { return o.name !== EASY_COST; }); rec.rev_manual = false; rec.revenue = ''; rec.output_qty = ''; }
    var k = x.dataset.act, a = rec.activity; if (k === 'none') rec.activity = a.indexOf('none') >= 0 ? [] : ['none']; else { a = a.filter(function (z) { return z !== 'none'; }); var i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); rec.activity = a; } $$('[data-act]', app).forEach(function (y) { y.setAttribute('aria-pressed', rec.activity.indexOf(y.dataset.act) >= 0); }); buzz(); saveDraft(); }; });
  if (key === 'output') {
    var paintRd = function () {
      rec.rounds_detail = rec.rounds_detail || [];
      $('#rdet').innerHTML = Array.from({ length: rec.rounds }, function (_, i) { return '<label class="lbl" for="rd' + i + '">รอบที่ ' + (i + 1) + '</label><input class="field num" id="rd' + i + '" inputmode="decimal" value="' + (rec.rounds_detail[i] ? esc(fmt(rec.rounds_detail[i])) : '') + '" placeholder="' + esc(rec.unit) + '">'; }).join('') + '<p class="muted" style="font-size:.84rem">ใส่ครบทุกรอบ ระบบรวมเป็นผลผลิตให้</p>';
      $$('#rdet input').forEach(function (inp, i) { inp.oninput = function () { rec.rounds_detail[i] = num(inp.value); var t = rec.rounds_detail.slice(0, rec.rounds).reduce(function (s, x) { return s + num(x); }, 0); if (t) { rec.output_qty = t; $('#out').value = fmt(t); } saveDraft(); }; });
    };
    $$('[data-rd]', app).forEach(function (x) { x.onclick = function () { rec.rounds = Math.max(1, Math.min(31, (+rec.rounds || 1) + +x.dataset.rd)); $('#rounds').textContent = rec.rounds; paintRd(); saveDraft(); }; });
    $$('[data-unit]', app).forEach(function (x) { x.onclick = function () { rec.unit = x.dataset.unit; $$('[data-unit]', app).forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); $('.bign .u', app).textContent = rec.unit; saveDraft(); }; });
    paintRd();
    $('#out').oninput = function () { rec.output_qty = num(this.value); this.classList.remove('err'); saveDraft(); };
    $('#area').oninput = function () { rec.area_rai = num(this.value); };
  }
  if (key === 'cost') {
    var tot = function () { $('#ctot').textContent = money(F.varTotal(rec)) + ' บาท'; var st = F.stageTotals(rec); $$('[data-cst]', app).forEach(function (e) { e.textContent = money(st[e.dataset.cst]) + ' บ.'; }); };
    F.costItems(P().id).forEach(function (it) { var inp = $('#c_' + it.k); inp.oninput = function () { var v = num(inp.value); if (v) rec.costs[it.k] = v; else delete rec.costs[it.k]; delete rec.cost_notes[it.k]; inp.classList.remove('err'); tot(); saveDraft(); }; });
    $$('[data-none]', app).forEach(function (x) { x.onclick = function () { var k = x.dataset.none; rec.none[k] = !rec.none[k]; if (rec.none[k]) delete rec.costs[k]; renderWizard(); }; });
    $$('[data-calc]', app).forEach(function (x) {
      x.onclick = function () {
        var k = x.dataset.calc, day = x.dataset.kind === 'day', box = $('[data-cbox="' + k + '"]', app);
        if (box.innerHTML) { box.innerHTML = ''; return; }
        box.innerHTML = '<div class="calcrow"><input class="field num" inputmode="decimal" id="ca_' + k + '" placeholder="' + (day ? 'จำนวนวัน' : 'จำนวน') + '"><span>×</span><input class="field num" inputmode="decimal" id="cb_' + k + '" placeholder="' + (day ? 'ค่าแรง/วัน' : 'ราคา/หน่วย') + '"><button class="mini" id="cc_' + k + '">=</button></div>';
        bindNum(box); $('#ca_' + k).focus();
        $('#cc_' + k).onclick = function () { var A = num($('#ca_' + k).value), B = num($('#cb_' + k).value); if (!A || !B) return toast('ใส่ตัวเลขให้ครบทั้ง 2 ช่อง'); rec.costs[k] = Math.round(A * B * 100) / 100; rec.cost_notes[k] = fmt(A) + ' × ' + fmt(B); rec.none[k] = false; saveDraft(); renderWizard(); setTimeout(function () { $('[data-ci="' + k + '"]', app).scrollIntoView({ block: 'center' }); }, 30); };
      };
    });
    var cp = $('[data-copyprev]', app); if (cp) cp.onclick = function () { var prev = myRecs().filter(function (r) { return isMine(r) && r.line === rec.line && r.id !== rec.id && F.ym(r) < F.ym(rec) && Object.keys(r.costs || {}).length; })[0]; rec.costs = Object.assign({}, prev.costs); rec.cost_notes = Object.assign({}, prev.cost_notes || {}); rec.other_costs = JSON.parse(JSON.stringify(prev.other_costs || [])); saveDraft(); renderWizard(); toast('คัดลอกแล้ว แก้ตัวเลขที่ต่างได้เลย'); };
    var paintO = function () {
      $('#others').innerHTML = rec.other_costs.map(function (o, i) { return '<div class="citem"><div class="in2" style="margin:0"><input class="field" data-on="' + i + '" placeholder="ชื่อรายการ เช่น ค่าเช่าที่" value="' + esc(o.name) + '" style="text-align:left;font-family:var(--fb);font-size:1rem;font-weight:500"><button class="mini" data-od="' + i + '" aria-label="ลบ">' + I.trash + '</button></div><div class="in2"><input class="field num" inputmode="decimal" data-oa="' + i + '" placeholder="0" value="' + (o.amount ? esc(fmt(o.amount)) : '') + '"><span>บาท</span></div></div>'; }).join('');
      bindNum($('#others'));
      $$('[data-on]', app).forEach(function (x) { x.oninput = function () { rec.other_costs[+x.dataset.on].name = x.value; saveDraft(); }; });
      $$('[data-oa]', app).forEach(function (x) { x.oninput = function () { rec.other_costs[+x.dataset.oa].amount = num(x.value); tot(); saveDraft(); }; });
      $$('[data-od]', app).forEach(function (x) { x.onclick = function () { rec.other_costs.splice(+x.dataset.od, 1); paintO(); tot(); saveDraft(); }; });
    };
    $('[data-addother]', app).onclick = function () { rec.other_costs.push({ name: '', amount: '' }); paintO(); var l = $$('[data-on]', app); l[l.length - 1].focus(); };
    paintO(); tot();
  }
  if (key === 'fixed') {
    var paintF = function () { var t = (rec.fixed_items || []).reduce(function (s, f) { return s + num(f.amount); }, 0); $('#fxr').textContent = money(t) + ' บ.'; $('#fxt').textContent = money(t * (rec.rounds || 1)) + ' บ.'; };
    $$('[data-fx]', app).forEach(function (x) { x.onclick = function () { var id = x.dataset.fx, a = assets().filter(function (z) { return z.id === id; })[0], i = rec.fixed_items.findIndex(function (f) { return f.asset_id === id; }); if (i >= 0) rec.fixed_items.splice(i, 1); else rec.fixed_items.push({ asset_id: id, name: a.name, amount: F.deprPerRound(a) }); x.setAttribute('aria-pressed', i < 0); paintF(); saveDraft(); }; });
    $('[data-addasset]', app).onclick = function () { editAsset(null, function (a) { rec.fixed_items.push({ asset_id: a.id, name: a.name, amount: F.deprPerRound(a) }); renderWizard(); }); };
    paintF();
  }
  if (key === 'sale') {
    var paintRev = function () { var r = rec.rev_manual ? num(rec.revenue) : num(rec.sold_qty) * num(rec.price); if (!rec.rev_manual) rec.revenue = r; $('#rev').textContent = money(r) + ' บาท'; };
    $('#sold').oninput = function () { rec.sold_qty = num(this.value); this.classList.remove('err'); paintRev(); saveDraft(); };
    $('#price').oninput = function () { rec.price = num(this.value); this.classList.remove('err'); paintRev(); saveDraft(); };
    $('#revm').onchange = function () { rec.rev_manual = this.checked; $('#revbox').hidden = !this.checked; if (this.checked) { $('#revin').value = fmt(num(rec.sold_qty) * num(rec.price)); rec.revenue = num($('#revin').value); } paintRev(); saveDraft(); };
    $('#revin').oninput = function () { rec.revenue = num(this.value); paintRev(); saveDraft(); };
    var sa = $('[data-soldall]', app); if (sa) sa.onclick = function () { rec.sold_qty = num(rec.output_qty); $('#sold').value = fmt(rec.sold_qty); paintRev(); saveDraft(); };
    var lp = $('[data-lastp]', app); if (lp) lp.onclick = function () { rec.price = +lp.dataset.lastp; $('#price').value = fmt(rec.price); paintRev(); saveDraft(); };
    bindCh(rec, saveDraft);
    paintRev();
  }
  if (key === 'next') {
    $('#fc').oninput = function () { rec.forecast_qty = this.value === '' ? '' : num(this.value); this.classList.remove('err'); saveDraft(); };
    $$('[data-fcq]', app).forEach(function (x) { x.onclick = function () { rec.forecast_qty = +x.dataset.fcq; $('#fc').value = fmt(rec.forecast_qty); saveDraft(); }; });
    $$('[data-pb]', app).forEach(function (x) { x.onclick = function () { var c = x.dataset.pb, i = rec.problems.indexOf(c); if (i >= 0) rec.problems.splice(i, 1); else rec.problems.push(c); x.setAttribute('aria-pressed', i < 0); saveDraft(); }; });
    $('#note').oninput = function () { rec.note = this.value; saveDraft(); };
  }
  bindWho(function () { if (mustAsk()) W.step = 0; renderWizard(); paintTop(); });
  var bk = $('[data-back]', app); if (bk) bk.onclick = function () { W.step--; saveDraft(); renderWizard(); paintTop(); scrollTo(0, 0); };
  $('[data-next]', app).onclick = function () {
    if (key === 'period') { if (!rec.line) return err('เลือกผลิตภัณฑ์ก่อน'); if (mustAsk()) { err('เลือกก่อนว่าจะเพิ่มรายการใหม่ หรือแก้รายการเดิม'); $('#exist').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } }
    if (key === 'activity' && !W.easy && !rec.activity.length) return err('เลือกอย่างน้อย 1 ข้อ');
    if (key === 'esold') { if (!(num(rec.sold_qty) > 0)) return err('กรอกจำนวนที่ขายได้ หรือกด "เดือนนี้ไม่ได้ขาย"', $('#esold')); W.noSale = false; }
    if (key === 'emoney' && !(num(rec.revenue) > 0)) return err('กรอกเงินที่ได้จากการขาย', $('#emoney'));
    if (key === 'output' && !(num(rec.output_qty) > 0)) return err('กรอกผลผลิตที่ได้ (มากกว่า 0)', $('#out'));
    if (key === 'cost') {
      var main = P().costs.filter(function (c) { return c.main; })[0];
      if (main && !num(rec.costs[main.k]) && !rec.none[main.k]) return err('ข้อ "' + main.t + '" ต้องใส่ตัวเลข หรือกด "ไม่มี"', $('#c_' + main.k));
      if (!F.varTotal(rec)) return err('ยังไม่มีค่าใช้จ่ายเลย ถ้าไม่มี ให้ย้อนกลับไปเอา "มีค่าใช้จ่าย" ออก');
      if (rec.other_costs.some(function (o) { return num(o.amount) && !String(o.name).trim(); })) return err('ค่าใช้จ่ายอื่น ๆ ต้องใส่ชื่อรายการ');
    }
    if (key === 'sale') { if (!(num(rec.sold_qty) > 0)) return err('กรอกจำนวนที่ขายได้', $('#sold')); if (!(num(rec.price) > 0)) return err('กรอกราคาขายต่อหน่วย', $('#price')); if (!rec.channels.length) return err('เลือกช่องทางอย่างน้อย 1 ช่องทาง'); }
    if (key === 'next' && (rec.forecast_qty === '' || rec.forecast_qty == null)) return err('กรอกคาดการณ์ผลผลิตเดือนหน้า (ถ้าไม่มี กด "ไม่มี/หยุดผลิต")', $('#fc'));
    if (key === 'review') return submit();
    W.step++; W.restored = false; saveDraft(); renderWizard(); paintTop(); scrollTo(0, 0);
  };
  function submit() {
    if (!W.edit && whoMissing()) return whoSheet(function () { renderWizard(); });
    if (ST.up > 0) return err('รอให้อัปโหลดรูปเสร็จก่อน');
    if (mustAsk()) { W.step = 0; renderWizard(); paintTop(); return toast('เลือกก่อนว่าจะเพิ่มรายการใหม่ หรือแก้รายการเดิม'); }
    var out = W.easy ? easyRecord(rec, W.noSale) : Object.assign({}, rec), a = out.activity;
    if (a.indexOf('output') < 0) { out.output_qty = 0; out.rounds = 0; out.fixed_items = []; }
    if (a.indexOf('cost') < 0) { out.costs = {}; out.other_costs = []; }
    if (a.indexOf('sale') < 0) { out.sold_qty = 0; out.price = 0; out.revenue = 0; out.channels = []; }
    if (!out.rev_manual) out.revenue = num(out.sold_qty) * num(out.price);
    out.other_costs = (out.other_costs || []).filter(function (o) { return num(o.amount); });
    out.fixed_items = (out.fixed_items || []).map(function (f) { return { asset_id: f.asset_id, name: f.name, amount: num(f.amount) }; });
    stampRec(out); out.via = W.edit ? out.via || 'farmbook' : 'farmbook';
    if (guest()) { var c = F.previewCalc(out, calcBase()); clearDraft(); ST.wz = null; out._c = c; successScreen(out, false, true); return; }
    var btn = $('[data-next]', app); btn.disabled = true; btn.textContent = 'กำลังบันทึก…';
    F.save('monthly', out, { isEdit: W.edit }).then(function (res) { clearDraft(); ST.wz = null; ST.lastSaved = res.record.id; confetti(); successScreen(res.record, res.queued, false, res.mirror); })
      .catch(function (e) { btn.disabled = false; btn.innerHTML = I.check + (W.edit ? ' บันทึกการแก้ไข' : ' บันทึกข้อมูล'); err(/PIN|รหัส/.test(e.message) ? 'รหัสกลุ่มไม่ถูกต้อง แก้ได้ที่เมนูตั้งค่า' : e.message); });
  }
}
/* ยอดรวมของกลุ่มในเดือน+ผลิตภัณฑ์เดียวกัน (แสดงเมื่อมีมากกว่า 1 รายการ) */
function groupTotal(r) {
  var rs = recsOf(+r.year, +r.month).filter(function (x) { return String(x.line).trim() === String(r.line).trim(); }); if (rs.length < 2) return '';
  var c = F.mergeMonths(rs)[0]._c, u = ' ' + esc(r.unit);
  return '<div class="card" style="text-align:left"><b style="font-family:var(--fh)">ยอดรวมของกลุ่ม เดือน' + F.MONTHS[r.month - 1] + '</b><div class="muted" style="font-size:.86rem">' + people(rs) + ' คน ' + rs.length + ' รายการ</div>'
    + (c.output ? '<div class="rv"><span>ผลิตได้</span><b>' + fmt(c.output) + u + '</b></div>' : '') + (c.sold ? '<div class="rv"><span>ขายได้</span><b>' + fmt(c.sold) + u + '</b></div><div class="rv"><span>รายได้</span><b>' + money(c.revenue) + ' บาท</b></div><div class="rv tot"><span>' + plLabel(c.profit) + '</span><b>' + money(Math.abs(c.profit)) + ' บาท</b></div>' : '') + '</div>';
}
function successScreen(r, queued, trial, mirror) {
  var c = r._c || {};
  $('#toast').classList.remove('on'); // ป้ายเตือนจากตอนกรอกไม่ต้องค้างมาหน้านี้
  document.body.classList.remove('wz');
  app.innerHTML = '<div class="okscreen stack in"><img src="assets/img/mascot/ok-celebrate.webp" alt=""><h1 style="color:var(--p7);font-size:1.9rem">' + (trial ? 'นี่คือผลถ้าบันทึกจริง' : 'บันทึกเรียบร้อย!') + '</h1><p class="muted">' + esc(r.line) + ' · เดือน' + monthName(+r.year, +r.month) + (queued ? '<br><b style="color:var(--gold)">ตอนนี้ไม่มีอินเทอร์เน็ต เก็บไว้ในเครื่องแล้ว จะส่งให้อัตโนมัติ</b>' : '') + (trial ? '<br>โหมดทดลอง ข้อมูลนี้ไม่ได้บันทึก' : '') + (mirror === 'staff' ? '<br><b style="color:var(--p7)">เดือนนี้เจ้าหน้าที่บันทึกยอดขายในระบบ 12Plus+ ไว้แล้ว ยอดในบัญชีข้อมูลผู้ประกอบการเก็บไว้ แต่ไม่ส่งไปทับของเจ้าหน้าที่</b>' : '') + '</p>'
    + (c.m ? '<p style="margin:0"><b>ที่คุณกรอก:</b> ' + esc(recSum(r)) + '</p>' : c.sold ? '<div class="eq"><div class="b"><small>รายได้</small><b class="num">' + F.short(c.revenue) + '</b></div><span class="o">−</span><div class="b"><small>ต้นทุน</small><b class="num">' + F.short(c.cogs) + '</b></div><span class="o">=</span><div class="b res ' + plCls(c.profit) + '"><small>' + plLabel(c.profit) + '</small><b class="num">' + F.short(Math.abs(c.profit)) + '</b></div></div>' : '')
    + (trial ? '<button class="btn gold wide" data-reg2>' + I.star + ' ลงทะเบียนกลุ่มของฉัน</button>' : '<div class="grid2 okact"><button class="btn pri" data-again>' + I.plus + ' กรอกเพิ่ม</button><button class="btn pri" data-nextp>' + I.swap + ' เปลี่ยนคนกรอก</button></div><div id="gtot">' + groupTotal(r) + '</div>')
    + '<div class="grid2">' + (trial ? '<button class="btn" data-again>' + I.plus + ' ลองกรอกอีกครั้ง</button>' : '<button class="btn" data-h>' + I.chart + ' ดูแดชบอร์ด</button>') + '<button class="btn" data-his>' + I.cal + ' ดูประวัติ</button></div></div>';
  var nx = $('[data-nextp]', app); if (nx) nx.onclick = function () { nextPerson({ y: +r.year, m: +r.month }); };
  if (!trial && !queued) F.refresh().then(function () { var g = $('#gtot'); if (g) g.innerHTML = groupTotal(r); }); // ดึงยอดที่คนอื่นเพิ่งกรอกจากเครื่องอื่น
  var h = $('[data-h]', app); if (h) h.onclick = function () { ST.year = +r.year; ST.mode = 'real'; go('home'); };
  var rg = $('[data-reg2]', app); if (rg) rg.onclick = logout;
  $('[data-his]', app).onclick = function () { ST.hYear = +r.year; go('history'); };
  $('[data-again]', app).onclick = function () { go('entry', { preset: { y: +r.year, m: +r.month } }); };
  paintTop();
}

/* =====================================================================
   ประวัติ + แก้ไข
   ===================================================================== */
function renderHistory() {
  var y = ST.hYear, own = ST.hMine && !guest(), src = own ? myRecs().filter(isMine) : myRecs(), rs = src.filter(function (r) { return +r.year === y; }), a = yearAgg(src, y);
  var h = '<div class="card"><div class="yr"><button class="ib" data-hy="-1" aria-label="ปีก่อน">' + I.left + '</button><b>ปี ' + y + '</b><button class="ib" data-hy="1" aria-label="ปีถัดไป"' + (y >= F.THIS.y ? ' disabled style="opacity:.4"' : '') + '>' + I.right + '</button></div>'
    + '<div class="ystrip"><div><span>รายได้</span><b class="num">' + F.short(a.rev) + '</b></div><div><span>' + plLabel(a.profit) + '</span><b class="num ' + (a.profit < 0 ? 'down' : 'up') + '">' + F.short(Math.abs(a.profit)) + '</b></div><div><span>กรอกแล้ว</span><b class="num">' + Object.keys(a.months).length + '/12 เดือน</b></div></div><div class="cal">'
    + F.MON.map(function (mn, i) { var m = i + 1, r = rs.filter(function (x) { return +x.month === m; }), fut = y * 100 + m > F.THIS.y * 100 + F.THIS.m, zero = r.length && r.every(function (x) { return (x.activity || []).indexOf('none') >= 0; }); return '<button class="' + (fut ? 'fut' : r.length ? (zero ? 'zero' : 'ok') : 'miss') + '" data-cm="' + m + '"' + (fut ? ' disabled' : '') + '>' + mn + '<i>' + (r.length ? (zero ? 'พักผลิต' : '✓ ' + r.length + ' รายการ') : fut ? '' : '+ กรอก') + '</i></button>'; }).join('')
    + '</div><button class="btn soft wide" data-bf style="margin-top:12px">' + I.cal + ' กรอกข้อมูลย้อนหลังแบบตาราง (ทั้งปี)</button></div><div class="sec">รายการที่กรอกแล้ว<small>' + rs.length + ' รายการ · แตะเพื่อดู/แก้ไข</small></div>';
  if (!guest()) h += '<div class="seg" style="max-width:360px;margin-bottom:10px"><button data-hw="" aria-pressed="' + !own + '">ทั้งกลุ่ม</button><button data-hw="1" aria-pressed="' + own + '">ที่ฉันกรอก</button></div>';
  var lastM = 0;
  h += rs.length ? '<div class="in hist">' + rs.map(function (r, i) {
    var hd = ''; if (+r.month !== lastM) { lastM = +r.month; var g = rs.filter(function (x) { return +x.month === lastM; }), p = g.reduce(function (s, x) { return s + x._c.profit; }, 0), sl = g.some(function (x) { return x._c.sold; });
      if (g.length > 1) hd = '<div class="hmon"><b>' + F.MONTHS[lastM - 1] + '</b><span>' + (own ? '' : people(g) + ' คน ') + g.length + ' รายการ' + (sl ? ' · ' + plLabel(p) + 'รวม ' + money(Math.abs(p)) + ' บาท' : '') + '</span></div>'; }
    return hd + recCard(r, i); }).join('') + '</div>' : '<div class="card" style="text-align:center"><img src="assets/img/mascot/kk-empty.webp" alt="" style="width:150px"><h2>ปี ' + y + ' ยังไม่มีข้อมูล</h2><p class="muted">แตะเดือนในปฏิทินด้านบนเพื่อเริ่มกรอก</p></div>';
  app.innerHTML = '<div class="stack">' + h + '</div>';
  $$('[data-hw]', app).forEach(function (b) { b.onclick = function () { ST.hMine = !!b.dataset.hw; renderHistory(); }; });
  $$('[data-hy]', app).forEach(function (b) { b.onclick = function () { ST.hYear += +b.dataset.hy; renderHistory(); }; });
  $('[data-bf]', app).onclick = function () { BF.y = ST.hYear; go('backfill'); };
  $$('[data-cm]', app).forEach(function (b) { b.onclick = function () { var m = +b.dataset.cm, r = rs.filter(function (x) { return +x.month === m; }); if (r.length === 1) recDetail(r[0]); else if (r.length) $('[data-rid="' + r[0].id + '"]', app).scrollIntoView({ behavior: 'smooth', block: 'center' }); else if (guest()) toast('โหมดทดลอง ลองกรอกได้ที่ปุ่ม +'); else go('entry', { preset: { y: y, m: m } }); }; });
  $$('[data-rid]', app).forEach(function (b) { b.onclick = function () { recDetail(myRecs().filter(function (x) { return x.id === b.dataset.rid; })[0]); }; });
  if (ST.lastSaved) { var el = $('[data-rid="' + ST.lastSaved + '"]', app); if (el) el.style.outline = '3px solid var(--p5)'; ST.lastSaved = null; }
}
function recCard(r, i) {
  var c = r._c, none = (r.activity || []).indexOf('none') >= 0;
  var tag = none ? '<span class="pill">พักผลิต</span>' : c.m && c.sold ? '<span class="num">' + F.short(c.revenue) + '<small>รายได้ (บาท)</small></span>' : c.sold ? '<span class="num ' + (c.profit < 0 ? 'down' : 'up') + '">' + (c.profit < 0 ? '' : '+') + F.short(Math.abs(c.profit)) + '<small>' + (c.profit < 0 ? 'ขาดทุน (บาท)' : 'กำไร (บาท)') + '</small></span>' : c.pending ? '<span class="num" style="color:var(--gold)">' + F.short(c.pending) + '<small>ต้นทุนสะสม</small></span>' : '<span class="num">' + (c.output || !c.cost_total ? fmt(c.output) + '<small>' + esc(r.unit) : F.short(c.cost_total) + '<small>ค่าใช้จ่าย (บาท)') + '</small></span>';
  return '<button class="rec" style="--i:' + Math.min(i || 0, 10) + '" data-rid="' + r.id + '"><span class="m"><b>' + F.MON[r.month - 1] + '</b><small>' + r.year + '</small></span><span class="b"><b>' + esc(r.line) + (r.review === 'flag' ? ' <span class="pill r" style="font-size:.7rem">⚑ ขอให้แก้</span>' : r.review === 'ok' ? ' <span class="pill g" style="font-size:.7rem">✓ ตรวจแล้ว</span>' : '') + '</b>' + (r.review === 'flag' && r.review_note ? '<small style="color:var(--bad);display:block">เจ้าหน้าที่: ' + esc(r.review_note) + '</small>' : '') + '<small>' + (none ? 'ไม่มีการผลิต/ขาย' : [c.output ? 'ผลิต ' + fmt(c.output) + ' ' + r.unit : '', c.sold ? 'ขาย ' + fmt(c.sold) : '', c.var_month ? 'จ่าย ' + F.short(c.var_month + c.fixed) + ' บ.' : ''].filter(Boolean).join(' · ')) + '</small><br><small>' + (r.reporter ? '<span class="pill' + (!guest() && isMine(r) ? ' g' : '') + '">' + esc(r.reporter) + '</span> ' : '') + (r.edits ? '<span class="pill y">แก้ไขแล้ว ' + r.edits + ' ครั้ง</span> ' : '') + (r._pending ? '<span class="pill r">รอส่ง</span> ' : '') + (r.real ? '<span class="pill g">ข้อมูลจริง</span> ' : r.sample ? '<span class="pill">ตัวอย่าง</span> ' : '') + '</small></span><span class="p">' + tag + '</span></button>';
}
function recDetail(r) {
  var c = r._c, u = r.unit, items = F.costItems(r.product_id);
  var costRows = Object.keys(r.costs || {}).filter(function (k) { return num(r.costs[k]); }).map(function (k) { var it = items.filter(function (x) { return x.k === k; })[0]; return '<div class="rv"><span>' + esc(it ? it.t : k) + (r.cost_notes && r.cost_notes[k] ? '<br><small>(' + esc(r.cost_notes[k]) + ')</small>' : '') + '</span><b>' + money(r.costs[k]) + '</b></div>'; }).join('') + (r.other_costs || []).map(function (o) { return '<div class="rv"><span>' + esc(o.name) + '</span><b>' + money(o.amount) + '</b></div>'; }).join('');
  var fx = (r.fixed_items || []).map(function (f) { return '<div class="rv"><span>ค่าเสื่อม ' + esc(f.name) + ' × ' + r.rounds + ' รอบ</span><b>' + money(num(f.amount) * r.rounds) + '</b></div>'; }).join('');
  var h = '<div class="sh-h"><img src="' + F.prod(r.product_id).icon + '" style="width:54px;height:54px;border-radius:14px" alt=""><h2 id="sheetTitle">' + esc(r.line) + '<br><small class="muted" style="font-size:.85rem;font-weight:400">เดือน' + monthName(+r.year, +r.month) + '</small></h2><button class="ib" data-close aria-label="ปิด">✕</button></div>';
  if (c.m) h += '<p style="margin:6px 0 14px"><b>รายการนี้:</b> ' + esc(recSum(r)) + '</p>' + groupTotal(r) + '<div style="height:12px"></div>';
  else if (c.sold) h += '<div class="eq" style="margin:6px 0 14px"><div class="b"><small>รายได้</small><b class="num">' + money(c.revenue) + '</b></div><span class="o">−</span><div class="b"><small>ต้นทุนของที่ขาย</small><b class="num">' + money(c.cogs) + '</b></div><span class="o">=</span><div class="b res ' + plCls(c.profit) + '"><small>' + plLabel(c.profit) + '</small><b class="num">' + money(Math.abs(c.profit)) + '</b></div></div>';
  h += '<div class="card"><h3 style="font-size:1rem;margin-bottom:6px">ต้นทุนผันแปร</h3>' + (costRows ? stageRows(r) + '<div class="cst-div"></div>' + costRows : '<p class="muted">ไม่มี</p>') + (c.carry_in && c.output ? '<div class="rv"><span>ยกมาจากเดือนก่อน</span><b>' + money(c.carry_in) + '</b></div>' : '') + (c.m ? '<p class="muted" style="font-size:.84rem;margin:8px 0 0">เดือนนี้กลุ่มมี ' + c.n + ' รายการ ต้นทุนต่อหน่วยจึงเฉลี่ยจากทุกรายการรวมกัน</p>' : '') + '<h3 style="font-size:1rem;margin:12px 0 6px">ต้นทุนคงที่</h3>' + (fx || '<p class="muted">ไม่มี</p>') + '</div>';
  h += '<div class="card" style="margin-top:12px">' + (c.output ? '<div class="rv"><span>ผลผลิต (' + r.rounds + ' รอบ)</span><b>' + fmt(c.output) + ' ' + esc(u) + '</b></div><div class="rv tot"><span>ต้นทุนรวมของรอบ</span><b>' + money(c.cycle_total) + ' บ.</b></div><div class="rv"><span>ต้นทุนต่อหน่วย</span><b>' + fmt(c.unit_cost, 2) + ' บ./' + esc(u) + '</b></div><div class="rv"><span>ต้นทุนผันแปรต่อหน่วย</span><b>' + fmt(c.var_unit, 2) + '</b></div>' : '')
    + (c.sold ? '<div class="rv"><span>ขายได้</span><b>' + fmt(c.sold) + ' ' + esc(u) + ' × ' + fmt(c.price, 2) + ' บ.</b></div>' : '') + (c.bep != null && c.output ? '<div class="rv"><span>จุดคุ้มทุน</span><b>' + fmt(Math.max(0, Math.ceil(c.bep - 1e-9))) + ' ' + esc(u) + '</b></div>' : '') + (c.pending ? '<div class="rv"><span>ต้นทุนสะสม (รอผลผลิต)</span><b>' + money(c.pending) + ' บ.</b></div>' : '')
    + '<div class="rv"><span>คาดการณ์ผลผลิตเดือนหน้า</span><b>' + (r.forecast_qty === '' || r.forecast_qty == null ? '–' : fmt(num(r.forecast_qty)) + ' ' + esc(u)) + '</b></div>' + ((r.channels || []).length ? '<div class="rv"><span>ช่องทาง</span><b>' + chHTML(r) + '</b></div>' : '') + ((r.problems || []).length ? '<div class="rv"><span>ปัญหา</span><b>' + esc(r.problems.join(', ')) + '</b></div>' : '') + (r.note ? '<div class="rv"><span>หมายเหตุ</span><b>' + esc(r.note) + '</b></div>' : '') + '</div>';
  h += '<p class="muted" style="font-size:.8rem;margin:10px 4px">กรอกโดย ' + esc(r.reporter || '-') + ' · แก้ไขล่าสุด ' + (r.updated_at ? new Date(r.updated_at).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '-') + (r.edits ? ' · แก้ไขแล้ว ' + r.edits + ' ครั้ง' : '') + '</p>';
  h += guest() ? '<div class="ribbon p" style="margin:0">' + I.flask + '<span>โหมดทดลอง แก้ไข/ลบไม่ได้</span></div>' : '<button class="btn pri wide" data-ed>' + I.edit + ' แก้ไขรายการนี้</button><div class="grid2" style="margin-top:10px"><button class="btn" data-dup>' + I.copy + ' ใช้เป็นแบบเดือนถัดไป</button><button class="btn danger" data-del>' + I.trash + ' ลบ</button></div>';
  h += '<div class="card" style="margin-top:12px"><h3 style="font-size:1rem;margin-bottom:6px">ประวัติการแก้ไข</h3><div id="hist"><p class="muted" style="margin:0">กำลังโหลด…</p></div></div>';
  openSheet(h, function (root) {
    $('[data-close]', root).onclick = closeSheet;
    F.history(r.farm_id).then(function (all) { var box = $('#hist', root); if (box) box.innerHTML = histHTML(all.filter(function (x) { return x.id === r.id; }), r); })
      .catch(function (e) { var box = $('#hist', root); if (box) box.innerHTML = '<p class="muted" style="margin:0">' + esc(e.message) + '</p>'; });
    if (guest()) return;
    var other = !isMine(r) && r.reporter ? r.reporter : '', ed = function () { closeSheet(); go('entry', { rec: r }); };
    $('[data-ed]', root).onclick = function () { if (other) confirmBox('แก้รายการของ ' + other + '?', 'รายการนี้คุณไม่ได้เป็นคนกรอก ถ้าต้องการเพิ่มยอดของตัวเอง ให้กด "กรอกข้อมูล" แทน', 'แก้รายการนี้', ed); else ed(); };
    $('[data-dup]', root).onclick = function () {
      var n = JSON.parse(JSON.stringify(r, function (k, v) { return k === '_c' ? undefined : v; })); delete n.id; delete n.created_at; delete n.phone; delete n.phone4; delete n.updated_at; delete n.calc; delete n._pending; n.edits = 0; delete n.real; delete n.sample;
      n.month = +r.month === 12 ? 1 : +r.month + 1; n.year = +r.month === 12 ? +r.year + 1 : +r.year; n.output_qty = ''; n.sold_qty = ''; n.forecast_qty = ''; n.revenue = ''; n.note = ''; n.reporter = me().reporter;
      if (n.year * 100 + n.month > F.THIS.y * 100 + F.THIS.m) { n.year = F.THIS.y; n.month = F.THIS.m; }
      closeSheet(); ST.stack.push(ST.tab); ST.tab = 'entry'; ST.wz = { rec: n, step: 0 }; ST.wz.rec.none = {}; ST.wz.rec.cost_notes = n.cost_notes || {}; render(); toast('คัดลอกค่าใช้จ่ายแล้ว ใส่ผลผลิตและยอดขายใหม่');
    };
    $('[data-del]', root).onclick = function () { confirmBox('ลบข้อมูลเดือน' + F.MONTHS[r.month - 1] + '?', 'รายการ ' + r.line + ' ที่ ' + (other || 'คุณ') + ' กรอกไว้จะถูกลบถาวร', 'ลบเลย', function () { F.remove('monthly', r.id).then(function () { closeSheet(); toast('ลบแล้ว'); renderHistory(); paintTop(); }).catch(function (e) { toast(e.message); }); }, true); };
  });
}

/* =====================================================================
   ข้อมูลผู้ประกอบการ
   ===================================================================== */
function completeness() {
  var p = profile(), f = farm() || {}, fields = [p.org_type, p.contact, p.phone || me().phone, p.address || f.address, p.members, p.area_rai, p.method, (p.standards || []).length, (p.channels || []).length, p.highlights, p.raw_source, p.monthly_capacity];
  var s = fields.filter(Boolean).length + (lines().length ? 2 : 0) + (assets().length ? 2 : 0);
  return Math.round(s / (fields.length + 4) * 100);
}
function renderFarm() {
  var f = farm(), p = profile(), pr = P(), cp = completeness();
  var h = '<div class="fban"><img class="ph" src="' + pr.kv + '" alt=""><div><span class="pill" style="background:rgba(255,255,255,.22);color:#fff">' + esc(p.org_type || 'กลุ่ม/ผู้ประกอบการ') + '</span><h2 style="margin-top:6px">' + esc(f.name) + '</h2><button class="btn sm glass" data-rn style="margin:6px 0">' + I.edit + ' แก้ชื่อ</button><div style="opacity:.9;font-size:.88rem">' + esc(pr.name) + ' · อ.' + esc(f.district || '-') + '</div><div style="display:flex;justify-content:space-between;font-size:.84rem;font-weight:600;margin-top:10px"><span>ข้อมูลผู้ประกอบการครบ</span><span>' + cp + '%</span></div><div class="meter"><i style="width:' + cp + '%"></i></div></div></div>';
  h += '<div class="farmgrid"><div>';
  h += '<div class="sec">ข้อมูลกลุ่ม/ผู้ประกอบการ<small><button class="mini" data-ep>' + I.edit + ' แก้ไข</button></small></div><div class="card">'
    + [['ประเภท', p.org_type], ['ผู้ติดต่อ', p.contact], ['โทร', p.phone || me().phone], ['ตำบล', F.tambonOf(f, p)], ['ที่อยู่', p.address || f.address], ['พิกัด', p.map_link || f.map_link], ['รูปกลุ่ม', (p.photo_url || f.photo_url) ? 'มีแล้ว' : ''], ['สมาชิก', p.members ? p.members + ' คน' : ''], ['พื้นที่ผลิต', p.area_rai ? fmt(p.area_rai) + ' ไร่' : ''], ['แหล่งวัตถุดิบ', p.raw_source], ['กำลังการผลิต/เดือน', p.monthly_capacity ? fmt(p.monthly_capacity) + ' ' + (p.capacity_unit || pr.unit) : ''], ['ขายผลิตภัณฑ์อะไรบ้าง', p.method], ['มาตรฐานที่ได้รับ', (p.standards || []).join(', ')], ['ช่องทาง', (p.channels || []).join(', ')], ['จุดเด่นสินค้า', p.highlights], ['ลิงก์ออนไลน์', p.online_link]]
      .map(function (x) { return '<div class="rv"><span>' + x[0] + '</span><b' + (x[1] ? '' : ' class="muted" style="font-weight:400"') + '>' + esc(x[1] || 'ยังไม่ได้กรอก') + '</b></div>'; }).join('') + '</div>';
  h += '</div><div>';
  h += '<div class="sec">ผลิตภัณฑ์ & การแปรรูป<small>' + lines().length + ' รายการ</small></div>' + lines().map(function (l) { return '<button class="li" data-l="' + l.id + '"><span class="ic">' + I.tag + '</span><span><b>' + esc(l.name) + '</b><small>' + esc([l.processing, l.pack_size, (l.standards || []).join(', ')].filter(Boolean).join(' · ') || 'แตะเพื่อเพิ่มรายละเอียด') + '</small></span><span class="r">' + (l.price ? fmt(l.price, 2) + '<br><small class="muted" style="font-weight:400;font-family:var(--fb)">บ./' + esc(l.unit) + '</small>' : '') + '</span></button>'; }).join('') + '<button class="btn soft wide sm" data-al>' + I.plus + ' เพิ่มผลิตภัณฑ์</button>';
  var asum = assets().reduce(function (s, a) { return s + F.deprPerRound(a); }, 0);
  h += '<div class="sec">เครื่องมือ & สิ่งปลูกสร้าง<small>ใช้คิดค่าเสื่อม</small></div>' + assets().map(function (a) { return '<button class="li" data-a="' + a.id + '"><span class="ic">' + I.tool + '</span><span><b>' + esc(a.name) + '</b><small>' + money(a.price) + ' บ. · ใช้ได้ ' + fmt(a.life_years) + ' ปี · ' + fmt(a.rounds_per_year) + ' รอบ/ปี</small></span><span class="r">' + money(F.deprPerRound(a)) + '<br><small class="muted" style="font-weight:400;font-family:var(--fb)">บ./รอบ</small></span></button>'; }).join('') + (assets().length ? '<p class="muted" style="font-size:.86rem;margin:4px">ค่าเสื่อมรวม ' + money(asum) + ' บาท ต่อรอบการผลิต</p>' : '') + '<button class="btn soft wide sm" data-aa>' + I.plus + ' เพิ่มเครื่องมือ</button>';
  h += '</div></div>';
  var ownG = /บัญชีฟาร์ม|บัญชีข้อมูลผู้ประกอบการ/.test(f.updated_by || '');
  h += '<div class="sec">ลบกลุ่ม</div><div class="card">' + (ownG
    ? '<p class="muted" style="margin:0 0 12px">ลบกลุ่มนี้พร้อมข้อมูลทั้งหมด: ยอดรายเดือน ผลิตภัณฑ์ เครื่องมือ และข้อมูลผู้ประกอบการ รวมถึงยอดที่ส่งเข้าระบบ 12Plus+ ลบแล้วกู้คืนไม่ได้</p><button class="btn danger wide" data-delg>' + I.trash + ' ลบกลุ่มนี้</button>'
    : '<p class="muted" style="margin:0">กลุ่มนี้อยู่ในทำเนียบเดิมของระบบ 12Plus+ ลบได้ที่ระบบ 12Plus+ เท่านั้น</p>') + '</div>';
  app.innerHTML = '<div class="stack in">' + h + '</div>';
  var lock = function (fn) { return function () { if (guest()) return toast('โหมดทดลอง แก้ไขไม่ได้'); fn.apply(this, arguments); }; };
  if (ownG) $('[data-delg]', app).onclick = lock(function () { deleteGroup(f, function () { F.setMe({ farm_id: '', guest: false, pin: '' }); ST.ob = { step: 1, cat: 'all', q: '' }; ST.tab = 'home'; ST.stack = []; render(); }); });
  $('[data-rn]', app).onclick = lock(function () { renameSheet(f, renderFarm); });
  $('[data-ep]', app).onclick = lock(editProfile);
  $('[data-al]', app).onclick = lock(function () { editLine(null, renderFarm); });
  $('[data-aa]', app).onclick = lock(function () { editAsset(null, renderFarm); });
  $$('[data-l]', app).forEach(function (b) { b.onclick = lock(function () { editLine(lines().filter(function (x) { return x.id === b.dataset.l; })[0], renderFarm); }); });
  $$('[data-a]', app).forEach(function (b) { b.onclick = lock(function () { editAsset(assets().filter(function (x) { return x.id === b.dataset.a; })[0], renderFarm); }); });
}
function renameSheet(f, done) {
  openSheet('<div class="sh-h"><h2 id="sheetTitle">แก้ชื่อกลุ่ม/ผู้ประกอบการ</h2><button class="ib" data-close aria-label="ปิด">✕</button></div>'
    + '<label class="lbl" for="rnn">ชื่อกลุ่ม / ชื่อกิจการ / ชื่อผู้ประกอบการ<span class="req">*</span></label><input class="field" id="rnn" maxlength="150" autocomplete="off" value="' + esc(f.name) + '">'
    + '<p class="muted" style="font-size:.86rem;margin:8px 2px 0">ชื่อใหม่จะเปลี่ยนในระบบ 12Plus+ ด้วย ข้อมูลที่กรอกไว้แล้วยังอยู่ครบ</p>'
    + '<p class="errmsg" id="rnerr" role="alert"></p><button class="btn pri wide" data-sv style="margin-top:14px">' + I.check + ' บันทึกชื่อ</button>', function (r) {
      $('[data-close]', r).onclick = closeSheet;
      $('[data-sv]', r).onclick = function () {
        var n = $('#rnn').value.replace(/\s+/g, ' ').trim(), b = this;
        if (!n) { $('#rnerr').textContent = 'กรอกชื่อก่อน'; buzz(); return; }
        if (n === f.name) return closeSheet();
        b.disabled = true; $('#rnerr').textContent = '';
        F.renameGroup(f.id, n).then(function () { closeSheet(); toast('แก้ชื่อแล้ว'); paintTop(); done && done(); })
          .catch(function (e) { b.disabled = false; $('#rnerr').textContent = e.message; buzz(); });
      };
    });
}
function deleteGroup(f, done) {
  var n = F.db().monthly.filter(function (r) { return r.farm_id === f.id; }).length;
  confirmBox('ลบกลุ่ม "' + f.name + '"?', 'รหัส ' + f.id + (n ? ' · มียอดรายเดือน ' + n + ' รายการ' : '') + ' ข้อมูลทั้งหมดของกลุ่มจะถูกลบจากชีต ลบแล้วกู้คืนไม่ได้', 'ลบถาวร', function () {
    F.remove('enterprises', f.id).then(function (r) { toast(r && r.queued ? 'ยังไม่มีเน็ต จะลบเมื่อออนไลน์' : 'ลบกลุ่มแล้ว'); done && done(); })
      .catch(function (er) { toast('ลบไม่สำเร็จ: ' + (er.message || er)); F.load().then(function () { done && done(); }); });
  }, true);
}
function chipsSel(name, opts, sel, single) { return '<div class="chips" data-cs="' + name + '"' + (single ? ' data-single="1"' : '') + '>' + opts.map(function (o) { return '<button type="button" class="chip" data-v="' + esc(o) + '" aria-pressed="' + ((sel || []).indexOf(o) >= 0) + '">' + esc(o) + '</button>'; }).join('') + '</div>'; }
function bindChipsSel(root) { $$('[data-cs]', root).forEach(function (g) { $$('.chip', g).forEach(function (c) { c.onclick = function () { if (g.dataset.single) $$('.chip', g).forEach(function (x) { x.setAttribute('aria-pressed', x === c); }); else c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); }; }); }); }
function readChips(root, name) { return $$('[data-cs="' + name + '"] .chip[aria-pressed=true]', root).map(function (c) { return c.dataset.v; }); }
function editProfile() {
  var p = Object.assign({}, profile()), f = farm();
  openSheet('<div class="sh-h"><h2 id="sheetTitle">ข้อมูลกลุ่ม/ผู้ประกอบการ</h2><button class="ib" data-close>✕</button></div>'
    + '<label class="lbl">ประเภท</label>' + chipsSel('typ', F.ORG_TYPES, [p.org_type], true)
    + '<label class="lbl" for="pc">ชื่อผู้ติดต่อ<span class="req">*</span></label><input class="field" id="pc" value="' + esc(p.contact || me().reporter || '') + '">'
    + '<label class="lbl" for="pp">เบอร์โทร<span class="req">*</span></label><input class="field" id="pp" inputmode="tel" value="' + esc(p.phone || me().phone || '') + '">'
    + '<label class="lbl" for="ptb">ตำบล <small>(อ.' + esc(f.district || '-') + ')</small></label><select class="field" id="ptb">' + tambonOpts(f.district, F.tambonOf(f, p)) + '</select>'
    + '<label class="lbl" for="pa">ที่อยู่</label><input class="field" id="pa" value="' + esc(p.address || f.address || '') + '">'
    + '<div class="grid2"><div><label class="lbl" for="pm">สมาชิก (คน)</label><input class="field num" id="pm" inputmode="numeric" value="' + esc(p.members || '') + '"></div><div><label class="lbl" for="pr">พื้นที่ (ไร่)</label><input class="field num" id="pr" inputmode="decimal" value="' + esc(p.area_rai || '') + '"></div></div>'
    + '<label class="lbl" for="ps">แหล่งวัตถุดิบ</label><input class="field" id="ps" value="' + esc(p.raw_source || '') + '">'
    + '<label class="lbl" for="pk">กำลังการผลิตต่อเดือน <small>(' + esc(P().unit) + ')</small></label><input class="field num" id="pk" inputmode="decimal" value="' + esc(p.monthly_capacity || '') + '">'
    + '<label class="lbl" for="pmd">ขายผลิตภัณฑ์อะไรบ้าง</label><input class="field" id="pmd" placeholder="เช่น ข้าวกล้อง ข้าวฮาง แป้งข้าว" value="' + esc(p.method || '') + '">'
    + '<label class="lbl">มาตรฐานที่ได้รับ</label>' + chipsSel('std', F.STANDARDS, p.standards)
    + '<label class="lbl">ช่องทางหลัก</label>' + chipsSel('chn', F.CHANNELS, p.channels)
    + '<label class="lbl" for="ph">จุดเด่นสินค้า</label><textarea class="field" id="ph">' + esc(p.highlights || '') + '</textarea>'
    + '<label class="lbl" for="pl">ลิงก์ Facebook/ร้านออนไลน์</label><input class="field" id="pl" inputmode="url" value="' + esc(p.online_link || '') + '">'
    + '<label class="lbl" for="pg">พิกัด / ลิงก์แผนที่ <small>(ไม่บังคับ)</small></label><input class="field" id="pg" placeholder="เช่น 17.204321, 102.440512 หรือลิงก์ Google Maps" value="' + esc(p.map_link || '') + '">'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn sm soft" data-gps>' + I.pin + ' ใช้ตำแหน่งตอนนี้</button><a class="btn sm soft" id="pgo" target="_blank" rel="noopener"' + (p.map_link ? ' href="' + esc(F.mapHref(p.map_link)) + '"' : ' hidden') + '>เปิดแผนที่</a></div>'
    + '<p class="muted" id="pgs" style="font-size:.8rem;margin:6px 2px 0">กดใช้ตำแหน่งตอนอยู่ที่กลุ่ม หรือเปิด Google Maps กดค้างที่ตั้งกลุ่มแล้วคัดลอกพิกัดมาวาง</p>'
    + '<label class="lbl">ภาพกลุ่ม/ผู้ประกอบการ <small>(ไม่บังคับ · 1 รูป)</small></label><div class="gphoto"><img id="pgi" alt=""' + (p.photo_url ? ' src="' + esc(p.photo_url) + '"' : ' hidden') + '><label class="btn sm soft" for="pgf">' + I.camera + ' เลือกรูป / ถ่ายรูป</label><input type="file" id="pgf" accept="image/*" hidden><button type="button" class="btn sm soft" data-pgx' + (p.photo_url ? '' : ' hidden') + '>ลบรูป</button></div><p class="muted" id="pgm" style="font-size:.8rem;margin:6px 2px 0"></p>'
    + '<p class="errmsg" id="perr"></p><button class="btn pri wide" data-sv style="margin-top:14px">บันทึก</button>', function (root) {
      bindChipsSel(root); $('[data-close]', root).onclick = closeSheet;
      var photo = p.photo_url || '', busy = false;
      var paintMap = function () { var v = $('#pg').value.trim(), a = $('#pgo'); a.hidden = !v; if (v) a.href = F.mapHref(v); };
      $('#pg').oninput = paintMap;
      $('[data-gps]', root).onclick = function () {
        if (!navigator.geolocation) { $('#pgs').textContent = 'เครื่องนี้หาตำแหน่งไม่ได้ ให้วางพิกัดจาก Google Maps แทน'; return; }
        $('#pgs').textContent = 'กำลังหาตำแหน่ง…';
        navigator.geolocation.getCurrentPosition(function (q) { $('#pg').value = q.coords.latitude.toFixed(6) + ', ' + q.coords.longitude.toFixed(6); paintMap(); $('#pgs').textContent = 'ได้ตำแหน่งแล้ว กดเปิดแผนที่เพื่อตรวจว่าตรงกับที่ตั้งกลุ่ม'; },
          function () { $('#pgs').textContent = 'หาตำแหน่งไม่ได้ (อาจยังไม่อนุญาตให้เว็บใช้ตำแหน่ง) ให้วางพิกัดจาก Google Maps แทน'; }, { enableHighAccuracy: true, timeout: 15000 });
      };
      $('#pgf').onchange = function () {
        var file = this.files && this.files[0]; this.value = ''; if (!file) return;
        busy = true; $('#pgm').textContent = 'กำลังอัปโหลดรูป…';
        F.uploadPhoto(file, f.name).then(function (url) { photo = url; $('#pgi').src = url; $('#pgi').hidden = false; $('[data-pgx]', root).hidden = false; $('#pgm').textContent = 'อัปโหลดรูปแล้ว กดบันทึกเพื่อเก็บ'; })
          .catch(function (e) { $('#pgm').textContent = e.message; }).then(function () { busy = false; });
      };
      $('[data-pgx]', root).onclick = function () { photo = ''; $('#pgi').hidden = true; this.hidden = true; $('#pgm').textContent = 'นำรูปออกแล้ว (รูปในระบบ 12Plus+ ยังอยู่ ถ้าเจ้าหน้าที่ใส่ไว้)'; };
      $('[data-sv]', root).onclick = function () {
        if (busy) { $('#perr').textContent = 'รอให้อัปโหลดรูปเสร็จก่อน'; return; }
        var o = Object.assign(p, { tambon: $('#ptb').value, map_link: $('#pg').value.trim(), photo_url: photo, farm_id: f.id, org_type: readChips(root, 'typ')[0] || '', contact: $('#pc').value.trim(), phone: $('#pp').value.trim(), address: $('#pa').value.trim(), members: num($('#pm').value) || '', area_rai: num($('#pr').value) || '', raw_source: $('#ps').value.trim(), monthly_capacity: num($('#pk').value) || '', capacity_unit: P().unit, method: $('#pmd').value.trim(), standards: readChips(root, 'std'), channels: readChips(root, 'chn'), highlights: $('#ph').value.trim(), online_link: $('#pl').value.trim(), updated_by: me().reporter });
        if (!o.contact || !o.phone) { $('#perr').textContent = 'กรอกชื่อผู้ติดต่อและเบอร์โทร'; buzz(); return; }
        F.save('farm_profile', o).then(function () { closeSheet(); toast('บันทึกแล้ว'); renderFarm(); }).catch(function (e) { $('#perr').textContent = e.message; });
      };
    });
}
function editLine(l, after) {
  var isNew = !l; l = Object.assign({ farm_id: me().farm_id, name: '', processing: '', unit: P().unit, pack_size: '', price: '', standards: [] }, l || {});
  var sug = P().lines.filter(function (n) { return lines().map(function (x) { return x.name; }).indexOf(n) < 0; });
  openSheet('<div class="sh-h"><h2 id="sheetTitle">' + (isNew ? 'เพิ่มผลิตภัณฑ์' : 'แก้ไขผลิตภัณฑ์') + '</h2><button class="ib" data-close>✕</button></div>'
    + (isNew && sug.length ? '<p class="muted" style="margin:0 0 6px">แตะเลือก หรือพิมพ์ชื่อเอง</p><div class="chips">' + sug.map(function (s) { return '<button class="chip" data-sg="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' : '')
    + '<label class="lbl" for="ln">ชื่อผลิตภัณฑ์<span class="req">*</span></label><input class="field" id="ln" value="' + esc(l.name) + '">'
    + '<label class="lbl" for="lp">วิธีแปรรูป</label><input class="field" id="lp" placeholder="เช่น นึ่ง ตากแห้ง สี บรรจุถุงสุญญากาศ" value="' + esc(l.processing) + '">'
    + '<label class="lbl">หน่วยนับ<span class="req">*</span></label>' + chipsSel('unit', F.UNITS, [l.unit], true)
    + '<div class="grid2"><div><label class="lbl" for="lk">ขนาดบรรจุ</label><input class="field" id="lk" placeholder="ถุงละ 1 กก." value="' + esc(l.pack_size) + '"></div><div><label class="lbl" for="lr">ราคาขายปกติ (บาท)</label><input class="field num" id="lr" inputmode="decimal" value="' + esc(l.price) + '"></div></div>'
    + '<label class="lbl">มาตรฐานของผลิตภัณฑ์</label>' + chipsSel('lstd', F.STANDARDS, l.standards)
    + '<p class="errmsg" id="lerr"></p><button class="btn pri wide" data-sv style="margin-top:14px">บันทึก</button>' + (isNew ? '' : '<button class="btn danger wide" data-del style="margin-top:10px">' + I.trash + ' ลบผลิตภัณฑ์นี้</button>'), function (root) {
      bindChipsSel(root); $('[data-close]', root).onclick = closeSheet;
      $$('[data-sg]', root).forEach(function (c) { c.onclick = function () { $('#ln').value = c.dataset.sg; }; });
      $('[data-sv]', root).onclick = function () {
        var o = Object.assign(l, { name: $('#ln').value.trim(), processing: $('#lp').value.trim(), unit: readChips(root, 'unit')[0] || P().unit, pack_size: $('#lk').value.trim(), price: num($('#lr').value) || '', standards: readChips(root, 'lstd') });
        if (!o.name) { $('#lerr').textContent = 'กรอกชื่อผลิตภัณฑ์'; buzz(); return; }
        var same = lines().filter(function (x) { return x.id !== o.id && String(x.name).trim() === o.name; })[0];
        if (same) { if (isNew && after) { closeSheet(); after(same); } else { $('#lerr').textContent = 'มีผลิตภัณฑ์ชื่อนี้แล้ว'; buzz(); } return; }
        if (guest()) { closeSheet(); toast('โหมดทดลอง: ไม่บันทึกจริง'); if (after) after(o); return; }
        F.save('product_lines', o).then(function () { closeSheet(); toast('บันทึกแล้ว'); if (after) after(o); })
          .catch(function (e) { $('#lerr').textContent = 'บันทึกไม่สำเร็จ: ' + e.message; F.load(); });
      };
      var d = $('[data-del]', root); if (d) d.onclick = function () { confirmBox('ลบผลิตภัณฑ์?', 'ข้อมูลรายเดือนที่กรอกไว้ยังอยู่', 'ลบ', function () { F.remove('product_lines', l.id).then(function () { closeSheet(); renderFarm(); }); }, true); };
    });
}
function editAsset(a, after) {
  var isNew = !a; a = Object.assign({ farm_id: me().farm_id, name: '', price: '', life_years: '', rounds_per_year: '' }, a || {});
  openSheet('<div class="sh-h"><h2 id="sheetTitle">' + (isNew ? 'เพิ่มเครื่องมือ/สิ่งปลูกสร้าง' : 'แก้ไขเครื่องมือ') + '</h2><button class="ib" data-close>✕</button></div>'
    + '<div class="help"><img src="assets/img/mascot/kk-calc.webp" alt=""><span>ของที่ซื้อครั้งเดียวใช้ได้หลายปี เช่น โรงสี เครื่องชั่ง กี่ทอผ้า โรงเรือน ระบบน้ำ</span></div>'
    + '<div class="chips" style="margin-top:8px">' + ['โรงสีข้าว', 'เครื่องชั่ง', 'เครื่องซีลถุง', 'โรงเรือน', 'กี่ทอผ้า', 'เครื่องคั่ว', 'ระบบน้ำ/ปั๊ม', 'ตู้แช่'].map(function (s) { return '<button class="chip" data-sg="' + s + '">' + s + '</button>'; }).join('') + '</div>'
    + '<label class="lbl" for="an">ชื่อเครื่องมือ<span class="req">*</span></label><input class="field" id="an" value="' + esc(a.name) + '">'
    + '<label class="lbl" for="ap">ราคาที่ซื้อ (บาท)<span class="req">*</span></label><input class="field num" id="ap" inputmode="decimal" value="' + (a.price ? esc(fmt(a.price)) : '') + '">'
    + '<div class="grid2"><div><label class="lbl" for="al">ใช้งานได้กี่ปี<span class="req">*</span></label><input class="field num" id="al" inputmode="decimal" value="' + esc(a.life_years) + '"></div><div><label class="lbl" for="ar">ใช้ผลิตปีละกี่รอบ<span class="req">*</span></label><input class="field num" id="ar" inputmode="decimal" value="' + esc(a.rounds_per_year) + '"></div></div>'
    + '<div class="formula" id="aform"></div><p class="errmsg" id="aerr"></p><button class="btn pri wide" data-sv style="margin-top:10px">บันทึก</button>' + (isNew ? '' : '<button class="btn danger wide" data-del style="margin-top:10px">' + I.trash + ' ลบเครื่องมือนี้</button>'), function (root) {
      $('[data-close]', root).onclick = closeSheet;
      $$('[data-sg]', root).forEach(function (c) { c.onclick = function () { $('#an').value = c.dataset.sg; }; });
      var calc = function () { var o = { price: num($('#ap').value), life_years: num($('#al').value), rounds_per_year: num($('#ar').value) }; $('#aform').innerHTML = 'ค่าเสื่อมต่อรอบ = ' + money(o.price) + ' ÷ ' + fmt(o.life_years) + ' ปี ÷ ' + fmt(o.rounds_per_year) + ' รอบ = <b style="color:var(--p7)">' + money(F.deprPerRound(o)) + ' บาท/รอบ</b>'; };
      ['#ap', '#al', '#ar'].forEach(function (s) { $(s).addEventListener('input', calc); }); calc();
      $('[data-sv]', root).onclick = function () {
        var o = Object.assign(a, { name: $('#an').value.trim(), price: num($('#ap').value), life_years: num($('#al').value), rounds_per_year: num($('#ar').value) });
        if (!o.name || !o.price || !o.life_years || !o.rounds_per_year) { $('#aerr').textContent = 'กรอกให้ครบทุกช่องที่มีเครื่องหมาย *'; buzz(); return; }
        F.save('assets', o).then(function () { closeSheet(); toast('บันทึกแล้ว'); if (after) after(o); });
      };
      var d = $('[data-del]', root); if (d) d.onclick = function () { confirmBox('ลบเครื่องมือ?', 'เดือนที่บันทึกไปแล้วจะไม่เปลี่ยน', 'ลบ', function () { F.remove('assets', a.id).then(function () { closeSheet(); renderFarm(); }); }, true); };
    });
}

/* =====================================================================
   ตั้งค่า
   ===================================================================== */
function renderMore() {
  var h = '<div class="sec" style="margin-top:4px">ขนาดตัวหนังสือ</div><div class="seg">' + [[.9, 'ก เล็ก'], [1, 'ก ปกติ'], [1.15, 'ก ใหญ่'], [1.3, 'ก ใหญ่มาก']].map(function (x) { return '<button data-fs="' + x[0] + '" aria-pressed="' + (+SET.fs === x[0]) + '" style="font-size:' + (x[0] * 15) + 'px">' + x[1] + '</button>'; }).join('') + '</div>'
    + '<div class="card" style="margin-top:14px"><label style="display:flex;gap:12px;align-items:center;font-weight:600"><input type="checkbox" id="ar" style="width:26px;height:26px;accent-color:var(--p5)"' + (SET.autoRead ? ' checked' : '') + '> อ่านคำถามออกเสียงอัตโนมัติ</label></div>'
    + '<div class="sec">การส่งข้อมูล</div><div class="card"><div class="rv"><span>สถานะ</span><b>' + (F.DEMO ? 'โหมดสาธิต (เก็บในเครื่อง)' : DBx().offline ? 'ออฟไลน์' : 'เชื่อมต่อแล้ว') + '</b></div><div class="rv"><span>รอส่ง</span><b>' + F.queueSize() + ' รายการ</b></div>'
    + '<label class="lbl" for="pin">รหัสกลุ่ม <small>(ถ้าเจ้าหน้าที่ให้ไว้)</small></label><div style="display:flex;gap:8px"><input class="field" id="pin" type="password" inputmode="numeric" maxlength="6" value="' + esc(me().pin || '') + '"><button class="btn sm" data-pin>บันทึก</button></div></div>'
    + '<div class="sec">วิธีคิดต้นทุนและกำไร</div><div class="card" style="font-size:.95rem">'
    + '<p style="margin-top:0"><b>ต้นทุนผันแปร</b> จ่ายมากหรือน้อยตามปริมาณ เช่น วัตถุดิบ ค่าจ้าง บรรจุภัณฑ์ ค่าน้ำ ค่าไฟ ค่าแรงตนเอง · <b>ต้นทุนคงที่</b> ค่าเสื่อมราคาเครื่องมือ</p>'
    + '<div class="formula">ค่าเสื่อมต่อรอบ = ราคาซื้อ ÷ อายุใช้งาน ÷ รอบต่อปี<br>โรงสี 100,000 ÷ 10 ÷ 6 = 1,667 บาท/รอบ</div>'
    + '<div class="formula">ต้นทุนต่อหน่วย = (ผันแปร + คงที่) ÷ ผลผลิต<br>(32,550 + 1,859) ÷ 685 = 50.23 บาท/กก.</div>'
    + '<div class="formula">ต้นทุนผันแปรต่อหน่วย = ผันแปร ÷ ผลผลิต<br>32,550 ÷ 685 = 47.52 บาท/กก.</div>'
    + '<div class="formula">จุดคุ้มทุน = คงที่ ÷ (ราคาขาย − ผันแปรต่อหน่วย)<br>1,859 ÷ (150 − 47.52) = 18.14 กก.</div>'
    + '<div class="formula">กำไร = รายได้ − (ต้นทุนต่อหน่วย × จำนวนที่ขาย)<br>102,750 − 34,409 = 68,341 บาท</div>'
    + '<p class="muted" style="margin:0;font-size:.85rem">ตัวอย่างจากการถอดบทเรียน สนง.ตรวจบัญชีสหกรณ์หนองบัวลำภู (ข้าวหอมมรกต 685 กก.)</p></div>'
    + '<div class="sec">หน้าจอ</div><button class="btn wide" data-view>' + I.chart + (DESK ? ' เปิดแบบมือถือ' : ' เปิดแบบคอมพิวเตอร์ (จอกว้าง)') + '</button>'
    + '<div class="sec">คนกรอกและกลุ่ม</div>' + (guest() ? '' : '<button class="btn wide" data-np style="margin-bottom:10px">' + I.user + ' เปลี่ยนคนกรอก</button>') + '<button class="btn wide" data-sw>' + I.swap + ' เปลี่ยนกลุ่ม/ผู้ประกอบการ</button>'
    + (F.DEMO ? '<button class="btn wide soft" data-rs style="margin-top:10px">ล้างข้อมูลสาธิตกลับค่าเริ่มต้น</button>' : '')
    + '<button class="btn danger wide" data-out style="margin-top:10px">' + I.logout + ' ออกจากระบบ</button>'
    + '<p class="muted" style="text-align:center;font-size:.8rem;margin-top:22px"><img src="assets/img/mascot/kk-welcome.webp" alt="" style="width:70px;display:block;margin:0 auto 4px">จัดทำโดย สำนักงานสถิติจังหวัดหนองบัวลำภู<br>ร่วมกับหน่วยงานเจ้าของข้อมูล 14 สินค้า</p>';
  app.innerHTML = '<div class="stack in">' + h + '</div>';
  $$('[data-fs]', app).forEach(function (b) { b.onclick = function () { SET.fs = +b.dataset.fs; saveSet(); renderMore(); }; });
  $('[data-view]', app).onclick = function () { try { localStorage.setItem('fb12-view', DESK ? 'm' : 'd'); } catch (e) {} location.href = (DESK ? 'app.html' : 'desktop.html') + location.search; };
  $('#ar').onchange = function () { SET.autoRead = this.checked; saveSet(); if (this.checked) speak('เปิดการอ่านออกเสียงแล้ว'); };
  $('[data-pin]', app).onclick = function () { F.setMe({ pin: $('#pin').value.trim() }); toast('บันทึกรหัสแล้ว'); };
  var np = $('[data-np]', app); if (np) np.onclick = function () { nextPerson(); };
  $('[data-sw]', app).onclick = function () { confirmBox('เปลี่ยนกลุ่ม?', 'ข้อมูลที่ส่งแล้วไม่หาย', 'เปลี่ยนกลุ่ม', function () { F.setMe({ farm_id: '', guest: false }); ST.ob = { step: 1, cat: 'all', q: '' }; ST.stack = []; render(); }, false, 'assets/img/mascot/kk-calc.webp'); };
  $('[data-out]', app).onclick = function () { confirmBox('ออกจากระบบ?', 'เครื่องนี้จะลืมกลุ่มและชื่อผู้กรอก ข้อมูลที่บันทึกแล้วยังอยู่ครบ', 'ออกจากระบบ', logout, true, 'assets/img/mascot/kk-welcome.webp'); };
  var rs = $('[data-rs]', app); if (rs) rs.onclick = function () { confirmBox('ล้างข้อมูลสาธิต?', 'ทุกอย่างที่ทดลองกรอกจะหายไป', 'ล้าง', function () { F.resetDemo(); clearDraft(); F.load().then(function () { toast('ล้างแล้ว'); ST.stack = []; go('home'); }); }, true); };
}

/* =====================================================================
   หน้าคอมพิวเตอร์: จัดบล็อกแดชบอร์ด + ฟอร์มกรอกหน้าเดียว
   ===================================================================== */
function groupBlocks(box) {
  if (!box) return;
  var kids = Array.prototype.slice.call(box.children), cur = null;
  kids.forEach(function (el) {
    if (el.classList.contains('sec')) {
      cur = document.createElement('div'); cur.className = 'blk';
      var t = el.textContent;
      if (/เหรียญ|คำแนะนำ|รายได้ ต้นทุน กำไร/.test(t)) cur.classList.add('w12');
      if (/ต้นทุนต่อหน่วย vs/.test(t)) cur.classList.add('w12');
      box.insertBefore(cur, el); cur.appendChild(el); return;
    }
    if (cur && !cur.dataset.full) { cur.appendChild(el); cur.dataset.full = 1; cur = null; }
  });
}
function validateRec(rec) {
  var a = rec.activity || [];
  if (!rec.line) return ['เลือกผลิตภัณฑ์ก่อน'];
  if (mustAsk()) return ['คุณเคยกรอกเดือนนี้แล้ว เลือกก่อนว่าจะเพิ่มรายการใหม่ หรือแก้รายการเดิม', 'exist'];
  if (isEasy(rec)) return null;
  if (!a.length) return ['เลือกว่าเดือนนี้มีอะไรเกิดขึ้น อย่างน้อย 1 ข้อ'];
  if (a.indexOf('output') >= 0 && !(num(rec.output_qty) > 0)) return ['กรอกผลผลิตที่ได้', 'out'];
  if (a.indexOf('cost') >= 0) {
    var main = P().costs.filter(function (c) { return c.main; })[0];
    if (main && !num(rec.costs[main.k]) && !rec.none[main.k]) return ['ข้อ "' + main.t + '" ต้องใส่ตัวเลข หรือกด "ไม่มี"', 'c_' + main.k];
    if (!F.varTotal(rec)) return ['ยังไม่มีค่าใช้จ่ายเลย ถ้าไม่มีให้เอา "มีค่าใช้จ่าย" ออก'];
    if (rec.other_costs.some(function (o) { return num(o.amount) && !String(o.name).trim(); })) return ['ค่าใช้จ่ายอื่น ๆ ต้องใส่ชื่อรายการ'];
  }
  if (a.indexOf('sale') >= 0) { if (!(num(rec.sold_qty) > 0)) return ['กรอกจำนวนที่ขายได้', 'sold']; if (!(num(rec.price) > 0)) return ['กรอกราคาขายต่อหน่วย', 'price']; if (!rec.channels.length) return ['เลือกช่องทางอย่างน้อย 1 ช่องทาง']; }
  if (rec.forecast_qty === '' || rec.forecast_qty == null) return ['กรอกคาดการณ์ผลผลิตเดือนหน้า', 'fc'];
  return null;
}
function renderEntryDesk() {
  if (!ST.wz) startWizard();
  fixUnit();
  var W = ST.wz, rec = W.rec, a = rec.activity || [], unit = rec.unit || lineUnit(rec.line), has = function (k) { return a.indexOf(k) >= 0; };
  var n = 0, sec = function (title, sub, body, off) { n++; return '<section class="card' + (off ? ' off' : '') + '"><h2 class="sh"><i>' + n + '</i>' + title + '<small>' + (sub || '') + '</small></h2>' + body + '</section>'; };
  var yrs = [F.THIS.y - 4, F.THIS.y - 3, F.THIS.y - 2, F.THIS.y - 1, F.THIS.y], items = F.costItems(P().id), as = assets(), sel = {};
  if (!W.easy && has('output') && !isEasy(rec)) initFixed(rec);
  (rec.fixed_items || []).forEach(function (f) { sel[f.asset_id] = 1; });
  var prev = myRecs().filter(function (r) { return isMine(r) && r.line === rec.line && r.id !== rec.id && F.ym(r) < F.ym(rec) && Object.keys(r.costs || {}).length; })[0];
  var lp = myRecs().filter(function (r) { return r.line === rec.line && num(r.price) && r.id !== rec.id; })[0];
  var h = '<div class="q" style="margin-bottom:14px"><h1 style="font-size:1.7rem">' + (W.edit ? 'แก้ไขข้อมูลเดือน' + F.MONTHS[rec.month - 1] + ' ' + rec.year : 'กรอกข้อมูลรายเดือน') + '</h1><button type="button" class="btn sm" data-clear>' + I.trash + ' ล้างฟอร์ม</button></div>' + whoRow();
  var m = sec('เดือนและผลิตภัณฑ์', 'ช่องเขียว = คุณกรอกแล้ว',
    '<div class="seg" style="max-width:360px;margin-bottom:10px">' + yrs.map(function (y) { return '<button data-yr="' + y + '" aria-pressed="' + (+rec.year === y) + '">ปี ' + y + '</button>'; }).join('') + '</div>'
    + '<div class="months">' + F.MON.map(function (mn, i) { var mm = i + 1, fut = +rec.year * 100 + mm > F.THIS.y * 100 + F.THIS.m, all = recsOf(+rec.year, mm), done = guest() ? all.length : all.filter(isMine).length; return '<button type="button" class="mo' + (done ? ' done' : '') + (fut ? ' fut' : '') + '" data-mo="' + mm + '"' + (fut ? ' disabled' : '') + ' aria-pressed="' + (+rec.month === mm) + '">' + mn + '<small>' + (done ? '✓' : all.length ? 'คนอื่น ' + people(all) : '') + '</small></button>'; }).join('') + '</div>'
    + linePicker(rec)
    + '<div id="exist">' + existHTML() + '</div>');
  var A = [['cost', I.seed, 'มีค่าใช้จ่าย'], ['output', I.box, 'ได้ผลผลิต'], ['sale', I.cart, 'ขายได้'], ['none', I.pause, 'ไม่มีการผลิต']];
  m += sec('เดือนนี้มีอะไรเกิดขึ้น', 'เลือกได้หลายข้อ', '<div class="acts2">' + A.map(function (x) { return '<button type="button" class="act" data-act="' + x[0] + '" aria-pressed="' + (!W.easy && has(x[0])) + '"><span class="em">' + x[1] + '<img src="assets/img/scenes/act-' + x[0] + '.webp" alt="" onerror="this.remove()"></span><b>' + x[2] + '</b><span class="ck">' + I.check + '</span></button>'; }).join('') + '</div><p class="muted" style="font-size:.85rem;margin:10px 0 0">' + esc(P().cycle) + ' · เดือนที่ยังไม่ได้ผลผลิต เลือกแค่ "มีค่าใช้จ่าย" ระบบยกต้นทุนไปรวมให้</p>' + (W.edit && !W.easy ? '' : '<button type="button" class="btn gold wide" data-easy aria-pressed="' + !!W.easy + '" style="margin-top:14px;min-height:64px">' + I.edit + ' กรอกแบบง่าย · ถามแค่ ขายได้ ได้เงิน ค่าใช้จ่าย' + (W.easy ? ' ✓' : '') + '</button>'));
  if (W.easy) m += sec('กรอกแบบง่าย', 'ช่องที่ไม่ทราบหรือไม่มีให้เว้นว่าง',
    '<div class="row2"><div><label class="lbl" for="eout">ผลิตได้เท่าไร</label>' + numIn('eout', rec.output_qty || '', unit) + '</div><div><label class="lbl" for="efc">คาดว่าเดือนถัดไป (' + F.MONTHS[rec.month % 12] + ') จะผลิตได้</label>' + numIn('efc', rec.forecast_qty, unit) + '</div></div>'
    + '<div class="row2"><div><label class="lbl" for="esold">ขายได้เท่าไร</label>' + numIn('esold', rec.sold_qty || '', unit) + '</div><div><label class="lbl" for="emoney">ได้เงินรวมกี่บาท</label>' + numIn('emoney', rec.revenue || '', 'บาท') + '</div></div>'
    + unitChips(rec, unit, 8)
    + '<div class="row2"><div><label class="lbl" for="ecost">ค่าใช้จ่ายในการผลิตรวม (ไม่บังคับ)</label>' + numIn('ecost', easyCost(rec), 'บาท') + '</div></div>');
  else {
  if (has('output')) m += sec('ผลผลิต', '', '<div class="row3"><div><label class="lbl">จำนวนรอบที่ผลิตเสร็จ<span class="req">*</span></label><div class="stepper"><button type="button" data-rd="-1">−</button><output id="rounds" class="num">' + (rec.rounds || 1) + '</output><button type="button" data-rd="1">+</button></div></div><div><label class="lbl" for="out">ผลผลิตรวม<span class="req">*</span></label>' + numIn('out', rec.output_qty, unit) + '</div><div><label class="lbl" for="area">พื้นที่ (ไร่)</label><input class="field num" id="area" inputmode="decimal" value="' + esc(rec.area_rai || '') + '"></div></div>' + unitChips(rec, unit, 10));
  if (has('cost')) m += sec('ต้นทุนผันแปร', 'รวม <b id="ctot" class="num">0</b> บาท', (prev ? '<button class="btn soft sm" data-copyprev style="margin-bottom:12px">' + I.copy + ' ใช้ตัวเลขเหมือนเดือน' + F.MONTHS[prev.month - 1] + '</button>' : '') + costGroups(items, function (it) { var v = rec.costs[it.k], none = rec.none[it.k]; return '<div class="citem' + (it.main ? ' main' : '') + '" data-ci="' + it.k + '"><div class="h"><div><b>' + esc(it.t) + (it.main ? '<span class="req">*</span>' : '') + '</b><small>' + esc(it.h || '') + '</small></div>' + (it.main ? '<button class="mini" data-none="' + it.k + '" style="' + (none ? 'background:var(--p7);color:#fff' : '') + '">ไม่มี</button>' : '') + '</div><div class="in2"><input class="field num" id="c_' + it.k + '" inputmode="decimal" placeholder="0" value="' + (v ? esc(fmt(v)) : '') + '"' + (none ? ' disabled' : '') + '><span>บาท</span>' + (it.calc ? '<button class="mini" data-calc="' + it.k + '" data-kind="' + it.calc + '">' + I.calc + '</button>' : '') + '</div>' + (rec.cost_notes[it.k] ? '<small class="muted">คิดจาก ' + esc(rec.cost_notes[it.k]) + '</small>' : '') + '<div data-cbox="' + it.k + '"></div></div>'; }) + '<div id="others"></div><button class="btn soft sm" data-addother>' + I.plus + ' เพิ่มค่าใช้จ่ายอื่น</button>');
  if (has('output')) m += sec('ต้นทุนคงที่ (ค่าเสื่อมเครื่องมือ)', 'ติ๊กที่ใช้เดือนนี้', (as.length ? '<div class="cgrid">' + as.map(function (x) { return '<button type="button" class="act" data-fx="' + x.id + '" aria-pressed="' + !!sel[x.id] + '" style="flex-direction:row;text-align:left;margin-bottom:10px"><span class="em" style="width:52px;height:52px">' + I.tool + '</span><span style="flex:1"><b>' + esc(x.name) + '</b><span class="s">' + money(F.deprPerRound(x)) + ' บ./รอบ</span></span><span class="ck" style="position:static">' + I.check + '</span></button>'; }).join('') + '</div>' : '<p class="muted">ยังไม่มีเครื่องมือในระบบ</p>') + '<button class="btn soft sm" data-addasset>' + I.plus + ' เพิ่มเครื่องมือ</button>');
  if (has('sale')) m += sec('การขาย', '', '<div class="row2"><div><label class="lbl" for="sold">จำนวนที่ขายได้<span class="req">*</span></label>' + numIn('sold', rec.sold_qty, unit, { extra: num(rec.output_qty) ? '<button type="button" class="mini" data-soldall>ขายหมด ' + fmt(rec.output_qty) + '</button>' : '' }) + '</div><div><label class="lbl" for="price">ราคาขายต่อ' + esc(unit) + '<span class="req">*</span></label>' + numIn('price', rec.price, 'บาท/' + unit, { extra: lp ? '<button type="button" class="mini" data-lastp="' + num(lp.price) + '">ราคาเดิม ' + fmt(num(lp.price), 2) + '</button>' : '' }) + '</div></div>'
    + '<label style="display:flex;gap:10px;align-items:center;margin-top:12px;font-size:.92rem"><input type="checkbox" id="revm" style="width:22px;height:22px;accent-color:var(--p5)"' + (rec.rev_manual ? ' checked' : '') + '> รายได้จริงไม่เท่าจำนวน × ราคา (ขายหลายราคา)</label><div id="revbox"' + (rec.rev_manual ? '' : ' hidden') + '>' + numIn('revin', rec.revenue, 'บาท') + '</div>'
    + '<label class="lbl">ช่องทาง<span class="req">*</span></label>' + chPicker(rec));
  var base = num(rec.output_qty) || num(rec.sold_qty);
  m += sec('คาดการณ์ผลผลิตเดือนถัดไป และปัญหา', '', '<div class="row2"><div><label class="lbl" for="fc">คาดว่าเดือนถัดไป (' + F.MONTHS[rec.month % 12] + ') จะผลิตได้<span class="req">*</span></label>' + numIn('fc', rec.forecast_qty, unit, { extra: (base ? '<button type="button" class="mini" data-fcq="' + base + '">เท่าเดือนนี้</button>' : '') + '<button type="button" class="mini" data-fcq="0">ไม่มี</button>' }) + '</div><div><label class="lbl" for="note">หมายเหตุ</label><input class="field" id="note" value="' + esc(rec.note || '') + '"></div></div>'
    + '<label class="lbl">ปัญหา/ความต้องการ</label><div class="chips">' + F.PROBLEMS.map(function (c) { return '<button class="chip" data-pb="' + esc(c) + '" aria-pressed="' + (rec.problems.indexOf(c) >= 0) + '">' + esc(c) + '</button>'; }).join('') + '</div>');
  }
  h += '<div class="dform"><div class="dmain">' + m + '</div><aside class="dside" id="dside"></aside></div>';
  app.innerHTML = h; bindNum(app);
  var save = function () { saveDraft(); paintSide(); };
  var rer = function () { saveDraft(); renderEntryDesk(); };
  function easyProblem() {
    if (!rec.line) return ['เลือกผลิตภัณฑ์ก่อน'];
    if (mustAsk()) return ['คุณเคยกรอกเดือนนี้แล้ว เลือกก่อนว่าจะเพิ่มรายการใหม่ หรือแก้รายการเดิม', 'exist'];
    var sold = num(rec.sold_qty), rev = num(rec.revenue), cost = num(easyCost(rec));
    if (sold > 0 && !(rev > 0)) return ['กรอกเงินที่ได้จากการขาย', 'emoney'];
    if (!(sold > 0) && rev > 0) return ['กรอกจำนวนที่ขายได้', 'esold'];
    if (!(sold > 0) && !(cost > 0) && !(num(rec.output_qty) > 0)) return ['กรอกยอดผลิต ยอดขาย หรือค่าใช้จ่าย', 'esold'];
    return null;
  }
  function paintEasySide() {
    var n = easyNumbers(rec, !(num(rec.sold_qty) > 0)), v = easyProblem();
    $('#dside').innerHTML = '<div class="card"><b style="font-family:var(--fh)">' + esc(rec.line || '-') + ' · ' + monthName(+rec.year, +rec.month) + '</b><div class="rv"><span>ได้เงิน</span><b>' + money(n.rev) + '</b></div><div class="rv"><span>ค่าใช้จ่าย</span><b>' + money(n.cost) + '</b></div>' + (n.left ? '<div class="rv"><span>ของเหลือ</span><b>' + fmt(n.left) + ' ' + esc(rec.unit) + '</b></div>' : '') + (n.sold ? '<div class="rv tot"><span>' + plLabel(n.profit, n.group ? 'รวมทั้งกลุ่มเดือนนี้' : 'ประมาณ') + '</span><b>' + money(Math.abs(n.profit)) + ' บาท</b></div>' : '') + '</div>'
      + '<button class="btn pri" data-save' + (v ? ' title="' + esc(v[0]) + '"' : '') + '>' + I.check + (guest() ? ' ดูผล (โหมดทดลอง)' : W.edit ? ' บันทึกการแก้ไข' : ' บันทึกข้อมูล') + '</button><p class="errmsg" id="wzerr"></p>';
    $('[data-save]', app).onclick = submit;
  }
  function paintSide() {
    if (W.easy) return paintEasySide();
    var stt = F.stageTotals(rec); $$('[data-cst]', app).forEach(function (e) { e.textContent = money(stt[e.dataset.cst]) + ' บ.'; });
    var c = F.previewCalc(rec, calcBase()), g = c.m || c, v = validateRec(rec), w = reviewWarnings(rec, c), u = rec.unit || unit;
    var need = [['เลือกเดือนและผลิตภัณฑ์', !!rec.line && !mustAsk()], ['เลือกสิ่งที่เกิดขึ้น', a.length > 0]];
    if (has('output')) need.push(['ผลผลิต', num(rec.output_qty) > 0]);
    if (has('cost')) need.push(['ต้นทุนวัตถุดิบหลัก', F.varTotal(rec) > 0]);
    if (has('sale')) need.push(['จำนวน ราคา ช่องทาง', num(rec.sold_qty) > 0 && num(rec.price) > 0 && rec.channels.length > 0]);
    need.push(['คาดการณ์ผลผลิตเดือนหน้า', rec.forecast_qty !== '' && rec.forecast_qty != null]);
    $('#dside').innerHTML = '<div class="hero"><div class="k">' + esc(rec.line || '-') + ' · ' + monthName(+rec.year, +rec.month) + '</div><div class="k" style="margin-top:6px">' + (g.sold ? plLabel(g.profit) : 'กำไร (ขาดทุน)') + (c.m ? 'รวมทั้งกลุ่ม (' + c.n + ' รายการ)' : '') + '</div><div class="big num ' + plCls(g.sold ? g.profit : 0) + '">' + (g.sold ? money(Math.abs(g.profit)) : '–') + ' <small>บาท</small></div><div class="k">รายได้ ' + money(g.revenue) + ' · ทุนของที่ขาย ' + money(g.cogs) + '</div></div>'
      + '<div class="card"><div class="rv"><span>ต้นทุนผันแปรเดือนนี้</span><b>' + money(c.var_month) + '</b></div>' + stageRows(rec).replace(/class="rv"/g, 'class="rv sub"') + (c.carry_in && c.output ? '<div class="rv"><span>ยกมาจากเดือนก่อน</span><b>' + money(c.carry_in) + '</b></div>' : '') + '<div class="rv"><span>ต้นทุนคงที่</span><b>' + money(c.fixed) + '</b></div>'
      + (c.output ? '<div class="rv tot"><span>ต้นทุนต่อหน่วย</span><b>' + fmt(c.unit_cost, 2) + ' บ./' + esc(u) + '</b></div><div class="rv"><span>ผันแปรต่อหน่วย</span><b>' + fmt(c.var_unit, 2) + '</b></div>' : '') + (c.bep != null && c.output ? '<div class="rv"><span>จุดคุ้มทุน</span><b>' + fmt(Math.max(0, Math.ceil(c.bep - 1e-9))) + ' ' + esc(u) + '</b></div>' : '') + (!c.output && c.pending ? '<div class="rv"><span>ต้นทุนสะสมรอผลผลิต</span><b>' + money(c.pending) + '</b></div>' : '') + '</div>'
      + '<div class="card"><b style="font-family:var(--fh)">ความครบถ้วน</b><ul class="need">' + need.map(function (x) { return '<li class="' + (x[1] ? 'ok' : '') + '">' + (x[1] ? '✓ ' : '○ ') + x[0] + '</li>'; }).join('') + '</ul></div>'
      + w.map(function (x) { return '<div class="warn' + (x[0] ? ' r' : '') + '">' + I.alert + '<span>' + esc(x[1]) + '</span></div>'; }).join('')
      + '<button class="btn pri" data-save' + (v ? ' title="' + esc(v[0]) + '"' : '') + '>' + I.check + (guest() ? ' ดูผล (โหมดทดลอง)' : W.edit ? ' บันทึกการแก้ไข' : ' บันทึกข้อมูล') + '</button><p class="errmsg" id="wzerr"></p>';
    $('[data-save]', app).onclick = submit;
    var ct = $('#ctot'); if (ct) ct.textContent = money(F.varTotal(rec));
  }
  function submit() {
    var v = W.easy ? easyProblem() : validateRec(rec);
    if (v) { $('#wzerr').textContent = v[0]; toast(v[0]); buzz(); if (v[1] && $('#' + v[1])) { $('#' + v[1]).classList.add('err'); $('#' + v[1]).scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
    if (!W.edit && whoMissing()) return whoSheet(function () { renderEntryDesk(); });
    if (ST.up > 0) { $('#wzerr').textContent = 'รอให้อัปโหลดรูปเสร็จก่อน'; return; }
    var out = W.easy ? easyRecord(rec, !(num(rec.sold_qty) > 0)) : Object.assign({}, rec);
    if (W.easy) { /* easyRecord จัดรูปแบบครบแล้ว */ }
    else {
    if (!has('output')) { out.output_qty = 0; out.rounds = 0; out.fixed_items = []; }
    if (!has('cost')) { out.costs = {}; out.other_costs = []; }
    if (!has('sale')) { out.sold_qty = 0; out.price = 0; out.revenue = 0; out.channels = []; }
    if (!out.rev_manual) out.revenue = num(out.sold_qty) * num(out.price);
    out.other_costs = (out.other_costs || []).filter(function (o) { return num(o.amount); });
    }
    stampRec(out); out.via = W.edit ? out.via || 'farmbook-desktop' : 'farmbook-desktop';
    if (guest()) { out._c = F.previewCalc(out, calcBase()); clearDraft(); ST.wz = null; successScreen(out, false, true); return; }
    var b = $('[data-save]', app); b.disabled = true; b.textContent = 'กำลังบันทึก…';
    F.save('monthly', out, { isEdit: W.edit }).then(function (res) { clearDraft(); ST.wz = null; ST.lastSaved = res.record.id; confetti(); successScreen(res.record, res.queued, false, res.mirror); })
      .catch(function (e) { b.disabled = false; b.innerHTML = I.check + (W.edit ? ' บันทึกการแก้ไข' : ' บันทึกข้อมูล'); $('#wzerr').textContent = e.message; });
  }
  // ผูกเหตุการณ์
  $('[data-clear]', app).onclick = function () { confirmBox('ล้างฟอร์ม?', 'ตัวเลขที่กรอกในหน้านี้จะหายไป', 'ล้าง', function () { clearDraft(); startWizard(null, { y: +rec.year, m: +rec.month }); renderEntryDesk(); }, true); };
  $$('[data-yr]', app).forEach(function (x) { x.onclick = function () { rec.year = +x.dataset.yr; if (rec.year * 100 + rec.month > F.THIS.y * 100 + F.THIS.m) rec.month = F.THIS.m; rer(); }; });
  $$('[data-mo]', app).forEach(function (x) { x.onclick = function () { rec.month = +x.dataset.mo; rer(); }; });
  $$('[data-line]', app).forEach(function (x) { x.onclick = function () { rec.line = x.dataset.line; rec.unit = lineUnit(rec.line); rer(); }; });
  bindLines(rer);
  bindExist($('#exist'), renderEntryDesk); bindWho(renderEntryDesk);
  var ez = $('[data-easy]', app); if (ez) ez.onclick = function () { if (W.easy) return; W.easy = true; W.noSale = false; rec.activity = []; rer(); };
  $$('[data-act]', app).forEach(function (x) { x.onclick = function () {
    if (W.easy) { W.easy = false; rec.activity = []; rec.other_costs = (rec.other_costs || []).filter(function (o) { return o.name !== EASY_COST; }); rec.rev_manual = false; rec.revenue = ''; rec.output_qty = ''; }
    var k = x.dataset.act, aa = rec.activity; if (k === 'none') rec.activity = aa.indexOf('none') >= 0 ? [] : ['none']; else { aa = aa.filter(function (z) { return z !== 'none'; }); var i = aa.indexOf(k); if (i >= 0) aa.splice(i, 1); else aa.push(k); rec.activity = aa; } rer(); }; });
  $$('[data-rd]', app).forEach(function (x) { x.onclick = function () { rec.rounds = Math.max(1, Math.min(31, (+rec.rounds || 1) + +x.dataset.rd)); $('#rounds').textContent = rec.rounds; save(); }; });
  $$('[data-unit]', app).forEach(function (x) { x.onclick = function () { rec.unit = x.dataset.unit; rer(); }; });
  var bindIn = function (id, fn) { var e = $('#' + id); if (e) e.addEventListener('input', function () { e.classList.remove('err'); fn(e.value); save(); }); };
  bindIn('out', function (v) { rec.output_qty = num(v); }); bindIn('area', function (v) { rec.area_rai = num(v); });
  bindIn('eout', function (v) { rec.output_qty = v === '' ? '' : num(v); });
  bindIn('efc', function (v) { rec.forecast_qty = v === '' ? '' : num(v); });
  bindIn('esold', function (v) { rec.sold_qty = num(v); W.noSale = false; });
  bindIn('emoney', function (v) { rec.revenue = num(v); });
  bindIn('ecost', function (v) { rec.other_costs = num(v) > 0 ? [{ name: EASY_COST, amount: num(v) }] : []; });
  bindIn('sold', function (v) { rec.sold_qty = num(v); }); bindIn('price', function (v) { rec.price = num(v); }); bindIn('revin', function (v) { rec.revenue = num(v); });
  bindIn('fc', function (v) { rec.forecast_qty = v === '' ? '' : num(v); }); bindIn('note', function (v) { rec.note = v; });
  items.forEach(function (it) { bindIn('c_' + it.k, function (v) { v = num(v); if (v) rec.costs[it.k] = v; else delete rec.costs[it.k]; delete rec.cost_notes[it.k]; }); });
  $$('[data-none]', app).forEach(function (x) { x.onclick = function () { var k = x.dataset.none; rec.none[k] = !rec.none[k]; if (rec.none[k]) delete rec.costs[k]; rer(); }; });
  $$('[data-calc]', app).forEach(function (x) { x.onclick = function () { var k = x.dataset.calc, day = x.dataset.kind === 'day', box = $('[data-cbox="' + k + '"]', app); if (box.innerHTML) { box.innerHTML = ''; return; } box.innerHTML = '<div class="calcrow"><input class="field num" inputmode="decimal" id="ca_' + k + '" placeholder="' + (day ? 'วัน' : 'จำนวน') + '"><span>×</span><input class="field num" inputmode="decimal" id="cb_' + k + '" placeholder="' + (day ? 'ค่าแรง/วัน' : 'ราคา') + '"><button class="mini" id="cc_' + k + '">=</button></div>'; bindNum(box); $('#ca_' + k).focus(); $('#cc_' + k).onclick = function () { var A2 = num($('#ca_' + k).value), B2 = num($('#cb_' + k).value); if (!A2 || !B2) return toast('ใส่ตัวเลขให้ครบ'); rec.costs[k] = Math.round(A2 * B2 * 100) / 100; rec.cost_notes[k] = fmt(A2) + ' × ' + fmt(B2); rec.none[k] = false; rer(); }; }; });
  var cp = $('[data-copyprev]', app); if (cp) cp.onclick = function () { rec.costs = Object.assign({}, prev.costs); rec.cost_notes = Object.assign({}, prev.cost_notes || {}); rec.other_costs = JSON.parse(JSON.stringify(prev.other_costs || [])); rer(); toast('คัดลอกแล้ว'); };
  var paintO = function () {
    var box = $('#others'); if (!box) return;
    box.innerHTML = '<div class="cgrid">' + rec.other_costs.map(function (o, i) { return '<div class="citem"><div class="in2" style="margin:0"><input class="field" data-on="' + i + '" placeholder="ชื่อรายการ" value="' + esc(o.name) + '" style="text-align:left;font-family:var(--fb);font-size:1rem"><button class="mini" data-od="' + i + '">' + I.trash + '</button></div><div class="in2"><input class="field num" inputmode="decimal" data-oa="' + i + '" placeholder="0" value="' + (o.amount ? esc(fmt(o.amount)) : '') + '"><span>บาท</span></div></div>'; }).join('') + '</div>';
    bindNum(box);
    $$('[data-on]', box).forEach(function (x) { x.oninput = function () { rec.other_costs[+x.dataset.on].name = x.value; save(); }; });
    $$('[data-oa]', box).forEach(function (x) { x.oninput = function () { rec.other_costs[+x.dataset.oa].amount = num(x.value); save(); }; });
    $$('[data-od]', box).forEach(function (x) { x.onclick = function () { rec.other_costs.splice(+x.dataset.od, 1); paintO(); save(); }; });
  };
  var ao = $('[data-addother]', app); if (ao) ao.onclick = function () { rec.other_costs.push({ name: '', amount: '' }); paintO(); };
  paintO();
  $$('[data-fx]', app).forEach(function (x) { x.onclick = function () { var id = x.dataset.fx, as2 = assets().filter(function (z) { return z.id === id; })[0], i = rec.fixed_items.findIndex(function (f) { return f.asset_id === id; }); if (i >= 0) rec.fixed_items.splice(i, 1); else rec.fixed_items.push({ asset_id: id, name: as2.name, amount: F.deprPerRound(as2) }); x.setAttribute('aria-pressed', i < 0); save(); }; });
  var aa = $('[data-addasset]', app); if (aa) aa.onclick = function () { editAsset(null, function (x) { rec.fixed_items.push({ asset_id: x.id, name: x.name, amount: F.deprPerRound(x) }); rer(); }); };
  var rm = $('#revm'); if (rm) rm.onchange = function () { rec.rev_manual = this.checked; $('#revbox').hidden = !this.checked; if (this.checked) { rec.revenue = num(rec.sold_qty) * num(rec.price); $('#revin').value = fmt(rec.revenue); } save(); };
  var sa = $('[data-soldall]', app); if (sa) sa.onclick = function () { rec.sold_qty = num(rec.output_qty); $('#sold').value = fmt(rec.sold_qty); save(); };
  var lpb = $('[data-lastp]', app); if (lpb) lpb.onclick = function () { rec.price = +lpb.dataset.lastp; $('#price').value = fmt(rec.price); save(); };
  if (!W.easy && has('sale')) bindCh(rec, save);
  $$('[data-fcq]', app).forEach(function (x) { x.onclick = function () { rec.forecast_qty = +x.dataset.fcq; $('#fc').value = fmt(rec.forecast_qty); save(); }; });
  $$('[data-pb]', app).forEach(function (x) { x.onclick = function () { var c = x.dataset.pb, i = rec.problems.indexOf(c); if (i >= 0) rec.problems.splice(i, 1); else rec.problems.push(c); x.setAttribute('aria-pressed', i < 0); save(); }; });
  paintSide();
}
var tm = document.getElementById('toMobile'); if (tm) tm.onclick = function () { try { localStorage.setItem('fb12-view', 'm'); } catch (e) {} location.href = 'app.html' + location.search + location.hash; };


/* =====================================================================
   กรอกย้อนหลังแบบตาราง (ทั้งปี ทีละผลิตภัณฑ์)
   · ใส่เฉพาะตัวเลขสรุปของแต่ละเดือน: ผลผลิต ขายได้ ราคา ต้นทุนรวม
   · เดือนที่กรอกแล้วจะล็อกไว้ (แตะเพื่อแก้แบบละเอียด) กันข้อมูลซ้ำ
   ===================================================================== */
var BF = { y: F.THIS.y - 1, line: '' };
function renderBackfill() {
  if (!BF.line || lineNames().indexOf(BF.line) < 0) BF.line = lineNames()[0];
  var y = BF.y, ln = BF.line, u = lineUnit(ln), have = {};
  var oth = {}; // ล็อกเฉพาะเดือนที่ตัวเองกรอกแล้ว · ของคนอื่นแสดงให้ทราบ ยังกรอกของตัวเองได้
  myRecs().forEach(function (r) { if (+r.year === y && String(r.line).trim() === ln) { var o = guest() || isMine(r) ? have : oth; (o[r.month] = o[r.month] || []).push(r); } });
  var yrs = []; for (var k = F.THIS.y - 4; k <= F.THIS.y; k++) yrs.push(k);
  var rows = F.MON.map(function (mn, i) {
    var m = i + 1, r = have[m], fut = y * 100 + m > F.THIS.y * 100 + F.THIS.m;
    if (fut) return '<div class="bfr fut"><b class="bfm">' + mn + '</b><span class="muted">ยังไม่ถึง</span></div>';
    if (r) { var c = { output: 0, revenue: 0 }; r.forEach(function (x) { c.output += x._c.output; c.revenue += x._c.revenue; }); return '<div class="bfr done"><b class="bfm">' + mn + '</b><span class="pill g">' + I.check + ' กรอกแล้ว</span><span class="muted" style="flex:1">ผลผลิต ' + fmt(c.output) + ' · ขาย ' + money(c.revenue) + ' บ.' + (r.length > 1 ? ' (' + r.length + ' รายการ)' : '') + '</span><button class="mini" data-bfedit="' + r[0].id + '" data-n="' + r.length + '">' + I.edit + ' แก้ไข</button></div>'; }
    return '<div class="bfr" data-m="' + m + '"><b class="bfm">' + mn + '</b>'
      + '<label><small>ผลผลิต (' + esc(u) + ')</small><input class="field num" data-k="out" inputmode="decimal" placeholder="0"></label>'
      + '<label><small>ขายได้ (' + esc(u) + ')</small><input class="field num" data-k="sold" inputmode="decimal" placeholder="0"></label>'
      + '<label><small>ราคาขาย/' + esc(u) + '</small><input class="field num" data-k="price" inputmode="decimal" placeholder="0"></label>'
      + '<label><small>ต้นทุนรวม (บาท)</small><input class="field num" data-k="cost" inputmode="decimal" placeholder="0"></label>'
      + '<label class="none"><input type="checkbox" data-k="none"> พักผลิต</label>' + (oth[m] ? '<small class="bfo muted">คนอื่นในกลุ่มกรอกแล้ว ' + people(oth[m]) + ' คน ใส่เฉพาะยอดของตัวเอง</small>' : '') + '</div>';
  }).join('');
  var nDone = Object.keys(have).length;
  app.innerHTML = '<div class="stack"><div class="card"><div class="q" style="margin:0"><h1 style="font-size:1.4rem">กรอกข้อมูลย้อนหลัง</h1></div>'
    + '<p class="muted" style="margin:4px 0 12px">สำหรับเดือนที่ผ่านมาแล้วยังไม่ได้บันทึก ใส่เฉพาะตัวเลขสรุปของแต่ละเดือน เว้นว่างเดือนที่ไม่มีข้อมูล และใส่เฉพาะยอดของตัวเอง · ถ้าจำต้นทุนแยกรายการได้ ใช้ "กรอกข้อมูล" แบบทีละข้อจะได้ผลวิเคราะห์ละเอียดกว่า</p>'
    + '<label class="lbl">ปี พ.ศ.</label><div class="seg" style="overflow-x:auto;max-width:100%">' + yrs.map(function (k) { return '<button data-bfy="' + k + '" aria-pressed="' + (k === y) + '">' + k + '</button>'; }).join('') + '</div>'
    + '<label class="lbl" style="margin-top:12px">ผลิตภัณฑ์</label><div class="chips">' + lineNames().map(function (l) { return '<button class="chip" data-bfl="' + esc(l) + '" aria-pressed="' + (l === ln) + '">' + esc(l) + '</button>'; }).join('') + '</div>'
    + '<div class="pill" style="margin-top:12px">ปี ' + y + ' · ' + esc(ln) + ' · กรอกแล้ว ' + nDone + ' เดือน</div></div>'
    + '<div class="card bfgrid">' + rows + '</div>'
    + '<div class="card bfbar"><div id="bfsum" class="muted" style="margin-bottom:10px">ยังไม่ได้กรอกเดือนไหน</div><p class="err" id="bferr" style="margin:0 0 8px"></p><button class="btn pri wide" data-bfsave>' + I.check + ' บันทึกข้อมูลย้อนหลัง</button></div></div>';
  $$('[data-bfy]', app).forEach(function (b) { b.onclick = function () { BF.y = +b.dataset.bfy; renderBackfill(); }; });
  $$('[data-bfl]', app).forEach(function (b) { b.onclick = function () { BF.line = b.dataset.bfl; renderBackfill(); }; });
  $$('[data-bfedit]', app).forEach(function (b) { b.onclick = function () { var r = myRecs().filter(function (x) { return x.id === b.dataset.bfedit; })[0]; if (+b.dataset.n > 1) { ST.hYear = y; ST.hMine = true; return go('history'); } if (r) go('entry', { rec: r }); }; });
  var read = function () {
    return $$('.bfr[data-m]', app).map(function (row) {
      var g = function (k) { var e = $('[data-k="' + k + '"]', row); return e.type === 'checkbox' ? e.checked : num(e.value); };
      return { m: +row.dataset.m, out: g('out'), sold: g('sold'), price: g('price'), cost: g('cost'), none: g('none'), row: row };
    }).filter(function (x) { return x.none || x.out || x.sold || x.price || x.cost; });
  };
  var paint = function () {
    var L = read(), rev = 0, cost = 0; L.forEach(function (x) { rev += x.sold * x.price; cost += x.cost; });
    $('#bfsum').innerHTML = L.length ? 'จะบันทึก <b>' + L.length + ' เดือน</b> · รายได้รวม <b>' + money(rev) + '</b> บาท · ต้นทุนรวม <b>' + money(cost) + '</b> บาท' : 'ยังไม่ได้กรอกเดือนไหน';
    $$('.bfr[data-m]', app).forEach(function (row) { var off = $('[data-k="none"]', row).checked; $$('input.field', row).forEach(function (i) { i.disabled = off; }); });
  };
  $$('.bfr input', app).forEach(function (i) { i.oninput = i.onchange = paint; });
  $('[data-bfsave]', app).onclick = function () {
    var L = read(), bad = L.filter(function (x) { return !x.none && ((x.sold && !x.price) || (x.price && !x.sold) || (x.sold > x.out && x.out && false)); });
    $$('.bfr', app).forEach(function (r) { r.classList.remove('bad'); });
    if (!L.length) { $('#bferr').textContent = 'กรอกอย่างน้อย 1 เดือน'; buzz(); return; }
    if (bad.length) { bad.forEach(function (x) { x.row.classList.add('bad'); }); $('#bferr').textContent = 'เดือนที่มีการขาย ต้องใส่ทั้ง "ขายได้" และ "ราคาขาย"'; buzz(); return; }
    if (guest()) { toast('โหมดทดลอง: ไม่บันทึกจริง'); return; }
    if (whoMissing()) return whoSheet();
    var btn = this; btn.disabled = true; btn.textContent = 'กำลังบันทึก…';
    var recs = L.map(function (x) {
      var r = blankRec(y, x.m); r.line = ln; r.unit = u; r.unit = monthUnit(r) || u; r.via = 'backfill'; r.phone = me().phone || ''; r.note = 'กรอกย้อนหลังแบบสรุปรายเดือน';
      if (x.none) { r.activity = ['none']; r.rounds = 0; r.output_qty = 0; r.sold_qty = 0; r.price = 0; r.revenue = 0; return r; }
      r.activity = []; if (x.cost) r.activity.push('cost'); if (x.out) r.activity.push('output'); if (x.sold) r.activity.push('sale');
      r.output_qty = x.out || 0; r.rounds = x.out ? 1 : 0; r.sold_qty = x.sold || 0; r.price = x.price || 0; r.revenue = (x.sold || 0) * (x.price || 0);
      r.other_costs = x.cost ? [{ name: 'ต้นทุนรวมทั้งเดือน (กรอกย้อนหลัง)', amount: x.cost }] : []; r.costs = {};
      delete r.none; return r;
    });
    var ok = 0, q = 0;
    recs.reduce(function (p, r) { return p.then(function () { return F.save('monthly', r).then(function (res) { ok++; if (res.queued) q++; }); }); }, Promise.resolve())
      .then(function () { confetti(); toast('บันทึกย้อนหลังแล้ว ' + ok + ' เดือน' + (q ? ' (รอส่ง ' + q + ')' : '')); ST.hYear = y; renderBackfill(); })
      .catch(function (e) { btn.disabled = false; btn.innerHTML = I.check + ' บันทึกข้อมูลย้อนหลัง'; $('#bferr').textContent = (ok ? 'บันทึกได้ ' + ok + ' เดือน แล้วติดปัญหา: ' : '') + e.message; renderBackfill(); });
  };
}

/* ---------- ลิงก์จาก QR Code: ?g=E0001 (กลุ่ม) หรือ ?p=P01 (สินค้า) ---------- */
function deepLink() {
  var q = new URLSearchParams(location.search), g = q.get('g'), pp = q.get('p');
  if (!g && !pp) return;
  q.delete('g'); q.delete('p'); try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) {}
  var e = g && ent(g);
  if (e) {
    if (me().farm_id === e.id && !me().guest) { toast('ยินดีต้อนรับกลับ ' + (me().reporter || '')); return; }
    F.setMe({ farm_id: '', guest: false });
    ST.ob = { step: 4, pid: e.product_id, gid: e.id, fromNew: false, viaQR: true }; ST.tab = 'home'; ST.stack = [];
    return;
  }
  if (g) toast('ไม่พบกลุ่มจาก QR Code นี้ กรุณาเลือกกลุ่มเอง');
  var pr = F.PRODUCTS.filter(function (x) { return x.id === pp || (g && g.indexOf(x.id) === 0); })[0];
  // QR แยกสินค้า (?p=): ถ้าเครื่องนี้เลือกกลุ่มของสินค้าอื่นไว้ ให้กลับมาเลือกกลุ่มของสินค้าที่สแกน
  if (pr && !g && farm() && farm().product_id !== pr.id) F.setMe({ farm_id: '', guest: false });
  if (pr && !farm()) ST.ob = { step: 2, pid: pr.id, d: '', q2: '' };
}

/* ---------- เริ่ม ---------- */
saveSet();
F.load().then(function () {
  deepLink();
  var t = (location.hash || '').replace('#', '');
  if (['home', 'history', 'entry', 'farm', 'more'].indexOf(t) >= 0) ST.tab = t;
  if (ST.tab === 'entry') startWizard();
  render();
}).catch(function (e) { app.innerHTML = '<div class="card" style="text-align:center;margin:30px 16px"><img src="assets/img/mascot/kk-empty.webp" alt="" style="width:150px"><h2>เชื่อมต่อไม่ได้</h2><p class="muted">' + esc(e.message) + '</p><button class="btn pri" onclick="location.reload()">ลองใหม่</button></div>'; });
}
