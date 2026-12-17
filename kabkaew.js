/* =====================================================================
   12 Plus+ บัญชีฟาร์ม · kabkaew.js — น้องกาบแก้ว ผู้ช่วยข้อมูล (แชทลอยมุมขวาล่าง)
   ตอบจากข้อมูลในระบบ: ภาพรวม · รายสินค้า · รายกลุ่ม · รายอำเภอ · อันดับ · ขาดทุน · การส่งรายงาน · คาดการณ์ · วิธีคิด
   ประมวลผลในเบราว์เซอร์ทั้งหมด ไม่ส่งข้อมูลออกนอกเครื่อง
   ===================================================================== */
(function () {
  'use strict';
  if (document.getElementById('kk') || !window.FB) return;
  var F = window.FB, esc = F.esc, fmt = F.fmt, short = F.short;
  var IMG = 'img/mascot/', UA = navigator.userAgent, SAF = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(UA) || /iPad|iPhone|iPod/.test(UA);
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, STS = ['hello', 'think', 'talk'];

  /* ---------- สไตล์ ---------- */
  var css = document.createElement('style');
  css.textContent = '#kk{position:fixed;right:16px;bottom:16px;z-index:90;font-family:"IBM Plex Sans Thai Looped",Sarabun,sans-serif}'
    + '#kk .fab{position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;border:0;background:none;padding:0}'
    + '#kk .fab .kk-m{width:132px;height:132px;filter:drop-shadow(0 14px 18px rgba(110,26,63,.35));transition:transform .3s}'
    + '#kk .fab:hover .kk-m{transform:translateY(-6px) rotate(-3deg)}'
    + '#kk .fab span.lb{margin-top:-14px;display:inline-flex;gap:8px;align-items:center;padding:9px 16px;border-radius:999px;background:linear-gradient(135deg,#E0598F,#8E2152);color:#fff;font-family:Prompt,Kanit,sans-serif;font-weight:600;font-size:.9rem;box-shadow:0 12px 24px -10px rgba(110,26,63,.8)}'
    + '#kk .fab span.lb::before{content:"";width:9px;height:9px;border-radius:50%;background:#5BD192;box-shadow:0 0 0 3px rgba(91,209,146,.3)}'
    + '.kk-m{position:relative}.kk-m>*{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .25s}.kk-m[data-st=hello]>[data-s=hello],.kk-m[data-st=think]>[data-s=think],.kk-m[data-st=talk]>[data-s=talk]{opacity:1}'
    + '#kk .bub{position:absolute;right:130px;bottom:96px;width:250px;padding:12px 32px 12px 14px;border-radius:18px 18px 4px 18px;background:#fff;border:1px solid #F3DCE6;box-shadow:0 18px 40px -18px rgba(110,26,63,.6);font-size:.88rem;color:#2B1622;animation:kkin .4s both}'
    + '#kk .bub b{display:block;font-family:Prompt,Kanit,sans-serif;color:#B8326C}#kk .bub button{position:absolute;top:6px;right:8px;border:0;background:none;font-size:1.1rem;color:#7C6371;cursor:pointer}'
    + '#kk .pan{position:fixed;right:16px;bottom:16px;width:min(420px,calc(100vw - 24px));height:min(640px,calc(100dvh - 32px));display:flex;flex-direction:column;border-radius:28px;overflow:hidden;background:#FFF7FA;border:1px solid #F3DCE6;box-shadow:0 40px 80px -30px rgba(60,15,35,.6);transform-origin:bottom right;animation:kkop .35s cubic-bezier(.2,1.2,.4,1) both}'
    + '#kk .hd{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(120deg,#6E1A3F,#B8326C 60%,#E0598F);color:#fff}'
    + '#kk .hd .kk-m{width:56px;height:56px;flex:none;background:rgba(255,255,255,.18);border-radius:18px}'
    + '#kk .hd b{display:block;font-family:Prompt,Kanit,sans-serif;font-size:1.05rem}#kk .hd small{opacity:.9;font-size:.78rem}'
    + '#kk .hd button{margin-left:auto;width:38px;height:38px;border-radius:12px;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:1.1rem;cursor:pointer}'
    + '#kk .log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}'
    + '#kk .msg{max-width:88%;padding:10px 14px;border-radius:18px;font-size:.92rem;line-height:1.55;animation:kkin .3s both}'
    + '#kk .msg.me{align-self:flex-end;background:linear-gradient(135deg,#E0598F,#B8326C);color:#fff;border-radius:18px 18px 4px 18px}'
    + '#kk .msg.bot{align-self:flex-start;background:#fff;border:1px solid #F3DCE6;border-radius:18px 18px 18px 4px;box-shadow:0 8px 18px -14px rgba(110,26,63,.5)}'
    + '#kk .msg.bot b{color:#B8326C;font-family:Prompt,Kanit,sans-serif;font-weight:600}'
    + '#kk .msg .kv{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}#kk .msg .kv span{background:#FFF2F7;border-radius:12px;padding:6px 9px;font-size:.76rem;color:#7C6371}#kk .msg .kv span b{display:block;font-size:.98rem;color:#2B1622}'
    + '#kk .msg ol{margin:6px 0;padding-left:20px}#kk .msg li{margin:2px 0}'
    + '#kk .msg .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#kk .msg .acts button,#kk .msg .acts a{border:1px solid #F5B8CF;background:#FFEAF2;color:#B8326C;border-radius:12px;padding:5px 10px;font-size:.8rem;font-weight:600;cursor:pointer;text-decoration:none}'
    + '#kk .dots span{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#E0598F;animation:kkd 1s infinite}#kk .dots span:nth-child(2){animation-delay:.15s}#kk .dots span:nth-child(3){animation-delay:.3s}'
    + '#kk .sug{display:flex;gap:6px;overflow-x:auto;padding:8px 14px;border-top:1px solid #F3DCE6;scrollbar-width:none}#kk .sug button{flex:none;border:1px solid #F3DCE6;background:#fff;border-radius:999px;padding:6px 12px;font-size:.8rem;cursor:pointer;white-space:nowrap}#kk .sug button:hover{border-color:#E0598F;color:#B8326C}'
    + '#kk form{display:flex;gap:8px;padding:10px 12px 12px;background:#fff;border-top:1px solid #F3DCE6}'
    + '#kk input{flex:1;min-height:46px;border-radius:14px;border:1.5px solid #F3DCE6;padding:0 14px;font-size:16px;font-family:inherit}#kk input:focus{outline:0;border-color:#E0598F;box-shadow:0 0 0 4px rgba(224,89,143,.15)}'
    + '#kk form button{width:46px;height:46px;border-radius:14px;border:0;cursor:pointer;display:grid;place-items:center}#kk form .snd{background:linear-gradient(135deg,#E0598F,#B8326C);color:#fff}#kk form .mic{background:#FFEAF2;color:#B8326C}'
    + '#kk form svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '#kk .ft{font-size:.68rem;color:#7C6371;text-align:center;padding:0 0 8px;background:#fff}'
    + '@keyframes kkin{from{opacity:0;transform:translateY(8px)}}@keyframes kkop{from{opacity:0;transform:scale(.6)}}@keyframes kkd{50%{transform:translateY(-5px);opacity:.5}}'
    + '@media(max-width:600px){#kk .fab .kk-m{width:92px;height:92px}#kk .fab span.lb{font-size:.8rem;padding:7px 12px}#kk .bub{right:90px;bottom:70px;width:210px}#kk .pan{right:8px;bottom:8px;width:calc(100vw - 16px);height:calc(100dvh - 16px)}}'
    + '@media print{#kk{display:none}}';
  document.head.appendChild(css);

  /* ---------- มาสคอต ---------- */
  function mascot() {
    return '<div class="kk-m" data-st="hello">' + STS.map(function (s) {
      if (RM) return '<img data-s="' + s + '" src="' + IMG + 'kk-' + s + '-still.webp" alt="">';
      if (SAF) return '<img data-s="' + s + '" ' + (s === 'hello' ? 'src' : 'data-src') + '="' + IMG + 'kk-' + s + '.webp" alt="">';
      return '<video data-s="' + s + '" muted playsinline loop preload="' + (s === 'hello' ? 'auto' : 'none') + '" poster="' + IMG + 'kk-' + s + '-still.webp"' + (s === 'hello' ? ' autoplay' : '') + '><source src="' + IMG + 'kk-' + s + '.webm" type="video/webm"></video>';
    }).join('') + '</div>';
  }
  function mood(s) {
    root.querySelectorAll('.kk-m').forEach(function (m) {
      if (m.dataset.st === s) return; m.dataset.st = s;
      m.querySelectorAll('[data-s]').forEach(function (el) { var on = el.dataset.s === s; if (el.tagName === 'VIDEO') { if (on) { el.preload = 'auto'; var p = el.play(); if (p && p.catch) p.catch(function () {}); } else el.pause(); } else if (on && el.dataset.src && !el.src) el.src = el.dataset.src; });
    });
  }

  /* ---------- ดัชนีคำ ---------- */
  var norm = function (s) { return String(s || '').toLowerCase().replace(/[\s​·\-_/(),.“”"'?!]+/g, '').replace(/ํา/g, 'ำ'); };
  var ALIAS = { P01: ['ข้าวหอมมรกต', 'หอมมรกต', 'ข้าวฮาง', 'ข้าว'], P02: ['อ้อย', 'น้ำอ้อย', 'น้ำตาล'], P03: ['ควายงาม', 'ควาย', 'กระบือ'], P04: ['โคเนื้อ', 'โค', 'วัว', 'เนื้อ'], P05: ['ไก่พื้นเมือง', 'ไก่ประดู่', 'ไก่', 'ไข่'], P06: ['ปลาน้ำจืด', 'ปลาส้ม', 'ปลา'], P07: ['เห็ด'], P08: ['ผักหวานป่า', 'ผักหวาน'], P09: ['กล้วย'], P10: ['ผ้าฉนวนลุ่มภู', 'ผ้าฉนวน', 'ฉนวน'], P11: ['ว่านอุษาลำภู', 'ว่าน', 'อุษา'], P12: ['กาแฟภูซาง', 'กาแฟ', 'ภูซาง'], P13: ['คล้าศรีบุญเรือง', 'คล้า', 'จักสาน', 'กระติบ'], P14: ['ผ้าขิดสลับหมี่', 'ผ้าขิด', 'ขิด', 'มัดหมี่'] };
  var AL = []; Object.keys(ALIAS).forEach(function (id) { ALIAS[id].forEach(function (w) { AL.push([norm(w), id]); }); }); AL.sort(function (a, b) { return b[0].length - a[0].length; });
  function prodOf(q) { var n = norm(q).replace(/อำเภอศรีบุญเรือง|อศรีบุญเรือง/g, ''); for (var i = 0; i < AL.length; i++) { if (AL[i][0] === 'เนื้อ' && /โคเนื้อ/.test(n) === false && /เนื้อหา/.test(n)) continue; if (n.indexOf(AL[i][0]) >= 0) return F.prod(AL[i][1]); } return null; }
  function distOf(q) { var n = norm(q); return F.DISTRICTS.filter(function (d) { var k = norm(d); return n.indexOf(k) >= 0 || (d === 'เมืองหนองบัวลำภู' && /อำเภอเมือง|อเมือง/.test(n)); })[0]; }
  function groupOf(q) {
    var n = norm(q).replace(/วิสาหกิจชุมชน|กลุ่ม/g, ''); if (n.length < 3) return null;
    var best = null, bs = 0;
    F.db().enterprises.forEach(function (e) { var en = norm(e.name).replace(/วิสาหกิจชุมชน|กลุ่ม/g, ''), s = 0; for (var L = Math.min(en.length, n.length); L >= 3 && !s; L--) for (var i = 0; i + L <= en.length; i++) if (n.indexOf(en.substr(i, L)) >= 0) { s = L; break; } if (s > bs) { bs = s; best = e; } });
    return bs >= 4 ? best : null;
  }

  /* ---------- ตัวช่วยคำนวณ ---------- */
  function D() { return window.FBDASH; }
  function A(pid, gid) { return D().agg(D().recs(pid, gid)); }
  function per() { var s = D().state; return (s.per === 'all' ? 'ปี ' : 'ช่วงที่เลือก ปี ') + s.y; }
  function kv(a, u) { return '<div class="kv"><span>รายได้<b>' + short(a.rev) + ' บ.</b></span><span>กำไร<b>' + short(a.profit) + ' บ.</b></span><span>อัตรากำไร<b>' + (a.margin != null ? fmt(a.margin * 100, 1) + '%' : '–') + '</b></span><span>ทุน/ราคา ต่อ' + esc(u || 'หน่วย') + '<b>' + fmt(a.unit, 2) + ' / ' + fmt(a.price, 2) + '</b></span></div>'; }

  function ansOverview() {
    var a = A(), ps = F.PRODUCTS.map(function (p) { var x = A(p.id); x.p = p; return x; }).filter(function (x) { return x.rev; }).sort(function (x, y) { return y.rev - x.rev; });
    return { h: '<b>ภาพรวม 14 สินค้า · ' + per() + '</b>' + kv(a) + 'ส่งรายงาน ' + a.n + ' กลุ่ม · สินค้ารายได้สูงสุดคือ <b>' + (ps[0] ? esc(ps[0].p.name) : '-') + '</b> (' + (ps[0] ? short(ps[0].rev) : 0) + ' บาท)', acts: [['ดูภาพรวม', 'go:overview'], ['อันดับสินค้า', 'q:อันดับสินค้าที่ทำเงิน']] };
  }
  function ansProduct(p) {
    var a = A(p.id); if (!a.rev && !a.out) return { h: '<b>' + esc(p.name) + '</b> ยังไม่มีรายงานใน' + per() + ' ค่ะ ชวนผู้ผลิตกรอกข้อมูลผ่านระบบกรอกข้อมูลได้เลย', acts: [['เปิดหน้าสินค้า', 'go:p' + p.n]] };
    var rs = D().recs(p.id), byF = {}; rs.forEach(function (r) { byF[r.farm_id] = (byF[r.farm_id] || 0) + r._c.profit; });
    var top = Object.keys(byF).sort(function (x, y) { return byF[y] - byF[x]; })[0], te = D().ENT[top];
    return { h: '<b>' + esc(p.name) + '</b> · ' + per() + kv(a, p.unit) + 'มี ' + a.n + ' กลุ่มส่งรายงาน ผลผลิตรวม ' + fmt(a.out) + ' ' + esc(p.unit) + (te ? '<br>กลุ่มกำไรสูงสุด: <b>' + esc(te.name) + '</b>' : ''), acts: [['เปิดหน้าสินค้า', 'go:p' + p.n], ['ดูรายกลุ่ม', 'go:p' + p.n]] };
  }
  function ansGroup(e) {
    var p = F.prod(e.product_id), a = A(p.id, e.id);
    return { h: '<b>' + esc(e.name) + '</b><br>' + esc(p.name) + ' · อ.' + esc(e.district || '-') + (a.rev || a.out ? kv(a, p.unit) + 'ส่งรายงานแล้ว ' + Object.keys(a.months).length + ' เดือนใน' + per() : '<br>ยังไม่มีรายงานใน' + per()), acts: [['เปิดดูกลุ่มนี้', 'grp:' + p.n + ':' + e.id]] };
  }
  function ansDistrict(d) {
    var rs = D().recs().filter(function (r) { var e = D().ENT[r.farm_id]; return e && e.district === d; }), by = {};
    rs.forEach(function (r) { by[r.product_id] = (by[r.product_id] || 0) + r._c.revenue; });
    var a = D().agg(rs), list = Object.keys(by).sort(function (x, y) { return by[y] - by[x]; });
    return { h: '<b>อำเภอ' + esc(d) + '</b> · ' + per() + kv(a) + (list.length ? 'สินค้าที่ทำรายได้: <ol>' + list.slice(0, 5).map(function (id) { return '<li>' + esc(F.prod(id).name) + ' ' + short(by[id]) + ' บ.</li>'; }).join('') + '</ol>' : 'ยังไม่มีรายงานจากอำเภอนี้') };
  }
  function ansRank(byProfit) {
    var ps = F.PRODUCTS.map(function (p) { var x = A(p.id); x.p = p; return x; }).filter(function (x) { return x.rev; }).sort(function (x, y) { return byProfit ? y.profit - x.profit : y.rev - x.rev; });
    return { h: '<b>อันดับสินค้าตาม' + (byProfit ? 'กำไร' : 'รายได้') + '</b> · ' + per() + '<ol>' + ps.slice(0, 7).map(function (x) { return '<li>' + esc(x.p.name) + ' — ' + short(byProfit ? x.profit : x.rev) + ' บ. (กำไร ' + fmt(x.margin * 100, 0) + '%)</li>'; }).join('') + '</ol>', acts: ps[0] ? [['เปิด ' + ps[0].p.short, 'go:p' + ps[0].p.n]] : [] };
  }
  function ansGroupRank() {
    var rs = D().recs(), by = {}; rs.forEach(function (r) { by[r.farm_id] = (by[r.farm_id] || 0) + r._c.profit; });
    var ids = Object.keys(by).sort(function (x, y) { return by[y] - by[x]; });
    return { h: '<b>กลุ่มที่กำไรสูงสุด</b> · ' + per() + '<ol>' + ids.slice(0, 5).map(function (id) { var e = D().ENT[id] || { name: id, product_id: 'P01' }; return '<li>' + esc(e.name) + ' <small>(' + esc(F.prod(e.product_id).name) + ')</small> ' + short(by[id]) + ' บ.</li>'; }).join('') + '</ol>' };
  }
  function ansLoss() {
    var rs = D().recs(), by = {}; rs.forEach(function (r) { by[r.farm_id] = (by[r.farm_id] || 0) + r._c.profit; });
    var ids = Object.keys(by).filter(function (id) { return by[id] < 0; });
    return { h: ids.length ? '<b>กลุ่มที่ขาดทุน ' + ids.length + ' กลุ่ม</b><ol>' + ids.map(function (id) { var e = D().ENT[id] || { name: id }; return '<li>' + esc(e.name) + ' ' + short(by[id]) + ' บ.</li>'; }).join('') + '</ol>ควรติดตามดูต้นทุนวัตถุดิบและราคาขายค่ะ' : 'ดีมากค่ะ ใน' + per() + ' ยังไม่มีกลุ่มไหนขาดทุนเลย' };
  }
  function ansReport() {
    var s = D().state, lm = F.THIS.m === 1 ? 12 : F.THIS.m - 1, ly = F.THIS.m === 1 ? F.THIS.y - 1 : F.THIS.y, sent = {};
    F.db().monthly.forEach(function (r) { if (+r.year === ly && +r.month === lm) sent[r.farm_id] = 1; });
    var all = F.db().enterprises, miss = all.filter(function (e) { return !sent[e.id]; });
    return { h: '<b>การส่งรายงานเดือน' + F.MONTHS[lm - 1] + ' ' + ly + '</b><br>ส่งแล้ว ' + (all.length - miss.length) + ' จาก ' + all.length + ' กลุ่ม (' + fmt((all.length - miss.length) / all.length * 100, 0) + '%)' + (miss.length ? '<br>ยังไม่ส่ง เช่น: <ol>' + miss.slice(0, 5).map(function (e) { return '<li>' + esc(e.name) + '</li>'; }).join('') + '</ol>' : ''), acts: [['ตารางติดตามทั้งหมด', 'go:report']] };
  }
  function ansForecast() {
    var lm = Math.max.apply(null, F.db().monthly.map(function (r) { return +r.year === F.THIS.y ? +r.month : 0; }).concat([0])), by = {};
    F.db().monthly.forEach(function (r) { if (+r.year === F.THIS.y && +r.month === lm) { var b = by[r.product_id] = by[r.product_id] || { q: 0, v: 0, u: r.unit }; b.q += num(r.forecast_qty); b.v += num(r.forecast_qty) * (r._c.price || 0); } });
    var ids = Object.keys(by).sort(function (x, y) { return by[y].v - by[x].v; });
    return { h: '<b>สินค้าที่คาดว่าพร้อมขายเดือนหน้า</b> (จากรายงานเดือน' + (lm ? F.MONTHS[lm - 1] : '-') + ')<ol>' + ids.slice(0, 7).map(function (id) { return '<li>' + esc(F.prod(id).name) + ' ' + fmt(by[id].q) + ' ' + esc(by[id].u) + ' ≈ ' + short(by[id].v) + ' บ.</li>'; }).join('') + '</ol>ข้อมูลนี้ช่วยพาณิชย์จังหวัดหาตลาดรองรับล่วงหน้าค่ะ' };
  }
  var num = F.num;
  function ansFormula(q) {
    if (/คุ้มทุน/.test(q)) return { h: '<b>จุดคุ้มทุน</b> = ต้นทุนคงที่ ÷ (ราคาขาย − ต้นทุนผันแปรต่อหน่วย)<br>เช่น ข้าวหอมมรกต 1,859 ÷ (150 − 47.52) = <b>18.14 กก.</b> ขายเกินนี้คือเริ่มมีกำไรค่ะ' };
    if (/ค่าเสื่อม|คงที่/.test(q)) return { h: '<b>ค่าเสื่อมต่อรอบ</b> = ราคาเครื่องมือ ÷ อายุใช้งาน(ปี) ÷ รอบที่ใช้ต่อปี<br>เช่น โรงสี 100,000 ÷ 10 ÷ 6 = <b>1,667 บาท/รอบ</b>' };
    if (/กำไร/.test(q)) return { h: '<b>กำไร</b> = รายได้ − (ต้นทุนต่อหน่วย × จำนวนที่ขาย)<br>เช่น 102,750 − (50.23 × 685) = <b>68,341 บาท</b>' };
    return { h: '<b>ต้นทุนต่อหน่วย</b> = (ต้นทุนผันแปร + ต้นทุนคงที่) ÷ ผลผลิต<br>เช่น (32,550 + 1,859) ÷ 685 = <b>50.23 บาท/กก.</b><br>สินค้าที่ผลิตหลายเดือน ระบบยกต้นทุนเดือนที่ยังไม่ได้ผลผลิตไปรวมให้เองค่ะ' };
  }
  function ansEntry() { return { h: 'ผู้ผลิตกรอกข้อมูลเดือนละครั้งผ่าน <b>ระบบกรอกข้อมูล</b> ใช้ได้ทั้งมือถือและคอม ระบบเลือกหน้าจอให้เองอัตโนมัติ ใช้เวลาไม่ถึง 3 นาทีค่ะ', acts: [['เปิดระบบกรอกข้อมูล', 'url:app.html']] }; }
  function help() { return { h: 'หนูตอบได้หลายเรื่องเลยค่ะ ลองถามแบบนี้ดูนะคะ<ol><li>"ภาพรวมทั้งจังหวัด"</li><li>"กาแฟภูซาง กำไรเท่าไร"</li><li>"อำเภอนากลาง ขายอะไรได้บ้าง"</li><li>"กลุ่มไหนขาดทุน"</li><li>"ใครยังไม่ส่งรายงาน"</li><li>"จุดคุ้มทุนคิดยังไง"</li></ol>' }; }

  function answer(q) {
    var n = norm(q), ctx = D() && D().state;
    if (!D()) return { h: 'ข้อมูลยังโหลดไม่เสร็จ รอสักครู่นะคะ' };
    if (/สวัสดี|หวัดดี|hello|hi/.test(n)) return { h: 'สวัสดีค่ะ หนูน้องกาบแก้ว ผู้ช่วยข้อมูลบัญชีฟาร์ม 12 Plus+ ถามเรื่องต้นทุน กำไร รายสินค้า รายกลุ่ม หรือรายอำเภอได้เลยค่ะ' };
    if (/สูตร|คิดยังไง|คิดอย่างไร|วิธีคิด|คำนวณ/.test(q) || (/คุ้มทุน|ค่าเสื่อม/.test(q) && !prodOf(q))) return ansFormula(q);
    if (/กรอก|ลงทะเบียน|บันทึก/.test(q)) return ansEntry();
    if (/ส่งรายงาน|ยังไม่ส่ง|ใครยัง|ครบไหม|ความครบ/.test(q)) return ansReport();
    if (/ขาดทุน/.test(q)) return ansLoss();
    if (/เดือนหน้า|คาดการณ์|พยากรณ์/.test(q)) return ansForecast();
    var g = groupOf(q); if (g && /กลุ่ม|วิสาหกิจ|นาย|นาง|สวน/.test(q)) return ansGroup(g);
    if (/อันดับ|ขายดี|มากที่สุด|สูงสุด|ท็อป|top/.test(n)) { if (/กลุ่ม/.test(q) && !prodOf(q)) return ansGroupRank(); if (!prodOf(q)) return ansRank(/กำไร/.test(q)); }
    var d = distOf(q); if (d && !prodOf(q)) return ansDistrict(d);
    var p = prodOf(q); if (p) return ansProduct(p);
    if (g) return ansGroup(g);
    if (/ภาพรวม|สรุป|ทั้งหมด|จังหวัด|รายได้|กำไร/.test(q)) { if (ctx && ctx.view === 'product') return ansProduct(F.prod(ctx.pid)); return ansOverview(); }
    return help();
  }

  /* ---------- หน้าต่าง ---------- */
  var root = document.createElement('div'); root.id = 'kk';
  root.innerHTML = '<div class="bub" id="kkBub"><button aria-label="ปิด">×</button><b>สวัสดีค่ะ หนูน้องกาบแก้ว 🪷</b>อยากรู้ต้นทุน กำไร หรือกลุ่มไหนเด่น ถามหนูได้เลยนะคะ</div><button class="fab" id="kkFab" aria-label="ถามน้องกาบแก้ว ผู้ช่วยข้อมูล">' + mascot() + '<span class="lb">ถามน้องกาบแก้ว</span></button>';
  document.body.appendChild(root);
  var pan = null, open = false, log, speakOn = false;
  root.querySelector('.bub button').onclick = function (e) { e.stopPropagation(); root.querySelector('#kkBub').remove(); };
  setTimeout(function () { var b = document.getElementById('kkBub'); if (b) b.remove(); }, innerWidth < 600 ? 5000 : 12000);
  root.querySelector('#kkFab').onclick = toggle;
  function toggle() {
    open = !open;
    if (!open) { pan.remove(); pan = null; root.querySelector('#kkFab').hidden = false; return; }
    var bub = document.getElementById('kkBub'); if (bub) bub.remove();
    root.querySelector('#kkFab').hidden = true;
    pan = document.createElement('div'); pan.className = 'pan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'น้องกาบแก้ว ผู้ช่วยข้อมูล');
    pan.innerHTML = '<div class="hd">' + mascot() + '<div><b>น้องกาบแก้ว</b><small>ผู้ช่วยข้อมูล 12 Plus+ · ตอบจากข้อมูลในระบบ</small></div><button data-sp aria-label="อ่านคำตอบออกเสียง" title="อ่านออกเสียง">🔈</button><button data-x aria-label="ปิด">×</button></div><div class="log" aria-live="polite"></div><div class="sug"></div><form><input placeholder="พิมพ์คำถาม เช่น กำไรกาแฟ…" aria-label="คำถาม"><button type="button" class="mic" aria-label="พูดคำถาม"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button class="snd" aria-label="ส่ง"><svg viewBox="0 0 24 24"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form><div class="ft">ประมวลผลในเครื่อง ไม่ส่งข้อมูลออกนอกเครื่อง · สำนักงานสถิติจังหวัดหนองบัวลำภู</div>';
    root.appendChild(pan); log = pan.querySelector('.log');
    pan.querySelector('[data-x]').onclick = toggle;
    pan.querySelector('[data-sp]').onclick = function () { speakOn = !speakOn; this.textContent = speakOn ? '🔊' : '🔈'; if (!speakOn) try { speechSynthesis.cancel(); } catch (e) {} };
    pan.querySelector('form').onsubmit = function (e) { e.preventDefault(); var i = pan.querySelector('input'); if (i.value.trim()) { ask(i.value.trim()); i.value = ''; } };
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = pan.querySelector('.mic');
    if (!SR) mic.hidden = true; else mic.onclick = function () { try { var r = new SR(); r.lang = 'th-TH'; r.onresult = function (e) { ask(e.results[0][0].transcript); }; r.start(); mood('think'); } catch (e) {} };
    var ctx = D() && D().state;
    add('bot', ctx && ctx.view === 'product' ? 'กำลังดู <b>' + esc(F.prod(ctx.pid).name) + '</b> อยู่ใช่ไหมคะ ถามเกี่ยวกับสินค้านี้ หรือเรื่องอื่นได้เลยค่ะ' : 'สวัสดีค่ะ หนูน้องกาบแก้ว 🪷 ถามเรื่องต้นทุน กำไร รายสินค้า รายกลุ่ม หรือรายอำเภอได้เลยนะคะ');
    chips(); mood('hello'); setTimeout(function () { pan.querySelector('input').focus(); }, 300);
  }
  function chips() {
    var ctx = D() && D().state, p = ctx && ctx.view === 'product' ? F.prod(ctx.pid) : null;
    var list = (p ? [p.short + ' กำไรเท่าไร', 'กลุ่มไหนกำไรสูงสุด'] : ['ภาพรวมทั้งจังหวัด', 'อันดับสินค้าที่ทำเงิน']).concat(['กลุ่มไหนขาดทุน', 'ใครยังไม่ส่งรายงาน', 'เดือนหน้ามีสินค้าอะไร', 'จุดคุ้มทุนคิดยังไง']);
    pan.querySelector('.sug').innerHTML = list.map(function (t) { return '<button type="button">' + esc(t) + '</button>'; }).join('');
    pan.querySelectorAll('.sug button').forEach(function (b) { b.onclick = function () { ask(b.textContent); }; });
  }
  function add(who, html, acts) {
    var m = document.createElement('div'); m.className = 'msg ' + who; m.innerHTML = html + (acts && acts.length ? '<div class="acts">' + acts.map(function (a) { return '<button type="button" data-a="' + esc(a[1]) + '">' + esc(a[0]) + '</button>'; }).join('') + '</div>' : '');
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    m.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { act(b.dataset.a); }; });
    return m;
  }
  function act(a) {
    var p = a.split(':');
    if (p[0] === 'go') D().go(p[1]);
    if (p[0] === 'grp') { D().go('p' + p[1]); setTimeout(function () { D().setGroup(p[2]); }, 120); }
    if (p[0] === 'url') location.href = p[1] + (F.DEMO ? '?demo=1' : '');
    if (p[0] === 'q') ask(p.slice(1).join(':'));
    if (innerWidth < 600) toggle();
  }
  function ask(q) {
    add('me', esc(q)); mood('think');
    var t = add('bot', '<span class="dots"><span></span><span></span><span></span></span>');
    setTimeout(function () {
      var r; try { r = answer(q); } catch (e) { r = { h: 'ขอโทษค่ะ หนูหาคำตอบไม่เจอ ลองถามใหม่อีกครั้งนะคะ' }; }
      t.remove(); add('bot', r.h, r.acts); mood('talk'); chips();
      if (speakOn) try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(r.h.replace(/<[^>]+>/g, ' ')); u.lang = 'th-TH'; u.rate = .95; speechSynthesis.speak(u); } catch (e) {}
      setTimeout(function () { mood('hello'); }, 2600);
    }, 550);
  }
})();
