/* =====================================================================
   บัญชีข้อมูลผู้ประกอบการ 12Plus+ · core.js (ใช้ร่วมกันระหว่าง index.html และ summary.html)
   - รายการสินค้า 14 รายการ + แม่แบบต้นทุนของแต่ละสินค้า
   - สูตรคำนวณ ต้นทุนต่อหน่วย / จุดคุ้มทุน / กำไร (ตามแบบถอดบทเรียน สนง.ตรวจบัญชีสหกรณ์)
   - ชั้นเชื่อมข้อมูล Google Apps Script + โหมดสาธิต (เก็บในเครื่อง)
   ===================================================================== */
(function (W) {
  'use strict';

  /* ---------- ตั้งค่า ---------- */
  // ใส่ URL Web App (ลงท้าย /exec) ที่ได้จากการ Deploy gas/Code.gs · ว่างไว้ = โหมดสาธิต
  // ระบบ 12Plus+ เดิม: ใช้อัปโหลดรูปกลุ่มไปโฟลเดอร์ Google Drive เดียวกัน (ไม่ต้องใช้ PIN)
  var MAIN_GAS_URL = 'https://script.google.com/macros/s/AKfycbxjRr8tBoEA1FoNot--w6RJvjOyU5ZKQdW0nRDQP8EnX6He7s7EkZg2m90udo8ArDeO/exec';
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbzkZWdVylJm3Ff_sBhq90-Ufibb9D5bLwefptDi3xg6mHcXpmAC7jLQO4FTklwSCzrh/exec';
  var qs = new URLSearchParams(location.search);
  var DEMO = !GAS_URL || qs.get('demo') === '1';
  var LS = { db: 'fb12-demo-db-v1', queue: 'fb12-queue-v1', me: 'fb12-me-v1', set: 'fb12-set-v1', draft: 'fb12-draft-v1', cache: 'fb12-cache-v1', rejected: 'fb12-rejected-v1' };

  var MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var DISTRICTS = ['เมืองหนองบัวลำภู', 'นากลาง', 'นาวัง', 'โนนสัง', 'ศรีบุญเรือง', 'สุวรรณคูหา'];
  var ORG_TYPES = ['วิสาหกิจชุมชน', 'เกษตรกรรายบุคคล', 'สหกรณ์', 'กลุ่มแม่บ้าน/อาชีพ', 'ร้านค้า/SME'];
  var CHANNELS = ['ขายหน้าฟาร์ม/หน้าร้าน', 'ตลาดชุมชน', 'ส่งพ่อค้าคนกลาง', 'ออนไลน์ (Facebook/LINE)', 'แพลตฟอร์มออนไลน์ (Shopee/Lazada/TikTok)', 'งานแสดงสินค้า/ออกบูธ', 'ส่งหน่วยงาน/โรงแรม/ร้านอาหาร', 'ส่งนอกจังหวัด'];
  var PROBLEMS = ['ผลผลิตลดลง (ฝน แล้ง โรค)', 'ขายไม่ออก ต้องการตลาดเพิ่ม', 'ราคาขายตกต่ำ', 'ต้นทุนวัตถุดิบสูงขึ้น', 'ขาดแรงงาน', 'ขาดเงินทุนหมุนเวียน', 'ต้องการบรรจุภัณฑ์/ฉลากใหม่', 'ต้องการรับรองมาตรฐาน', 'ต้องการให้เจ้าหน้าที่ติดต่อกลับ'];
  var STANDARDS = ['GAP', 'เกษตรอินทรีย์', 'อย.', 'มผช.', 'OTOP', 'GI', 'ฮาลาล', 'PGS', 'GMP'];
  var UNITS = ['กิโลกรัม', 'ตัน', 'ถุง', 'ขวด', 'ลิตร', 'ตัว', 'ฟอง', 'แพ็ค', 'กล่อง', 'ก้อน', 'ต้น', 'กระถาง', 'ผืน', 'ชิ้น', 'ใบ', 'โด๊ส', 'หวี', 'แก้ว'];

  /* ต้นทุนผันแปรที่ทุกสินค้ามี (ตามแบบเก็บข้อมูลต้นทุนการผลิต) */
  var COMMON_COSTS = [
    { k: 'labor', t: 'ค่าจ้างแรงงาน', h: 'จ้างคนช่วยงาน คิดจาก จำนวนวัน × ค่าจ้างต่อวัน', calc: 'day' },
    { k: 'own', t: 'ค่าแรงงานตนเอง/ครอบครัว', h: 'คิดค่าแรงตัวเองด้วย จะรู้กำไรที่แท้จริง (วัน × ค่าแรง)', calc: 'day' },
    { k: 'pack', t: 'ค่าบรรจุภัณฑ์', h: 'ถุง กล่อง ขวด ฝา (จำนวน × ราคาต่อชิ้น)', calc: 'qty' },
    { k: 'label', t: 'ค่าฉลาก/สติกเกอร์', h: 'ฉลากสินค้า สติกเกอร์ (จำนวน × ราคาต่อชิ้น)', calc: 'qty' },
    { k: 'water', t: 'ค่าน้ำประปา', h: 'เฉพาะส่วนที่ใช้ผลิตสินค้า' },
    { k: 'elec', t: 'ค่าไฟฟ้า', h: 'เฉพาะส่วนที่ใช้ผลิตสินค้า' },
    { k: 'fuel', t: 'ค่าน้ำมัน/ขนส่ง', h: 'ขนวัตถุดิบ ส่งสินค้า' }
  ];

  /* สินค้า 14 รายการ: ลำดับตามรายการของหน่วยงาน (ห้ามเรียงใหม่) */
  var PRODUCTS = [
    { id: 'P01', name: 'ข้าวหอมมรกต', c: '#3E8E5A', unit: 'กิโลกรัม', lines: ['ข้าวหอมมรกต', 'ข้าวฮาง'], cycle: 'ปลูกถึงเก็บเกี่ยว 4–5 เดือน แปรรูป (นึ่ง สี บรรจุ) ได้หลายรอบต่อปี',
      costs: [{ k: 's1', t: 'ค่าข้าวเปลือก/เมล็ดพันธุ์ข้าว', h: 'เช่น 1,480 กก. × 16 บาท', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าจ้างนึ่ง สี และตากแห้ง', h: 'วัน × ค่าจ้าง', calc: 'day' }, { k: 's3', t: 'ค่าปุ๋ย ยา และเตรียมดิน', h: 'กรณีปลูกเอง' }] },
    { id: 'P02', name: 'อ้อย', c: '#7BA23F', unit: 'กิโลกรัม', lines: ['น้ำอ้อยสด', 'อ้อยก้อน', 'ไซรัปอ้อย', 'สุรากลั่น'], cycle: 'ปลูกถึงตัด 10–12 เดือน แปรรูปได้ทั้งปี',
      costs: [{ k: 's1', t: 'ค่าอ้อยสด/ท่อนพันธุ์', h: 'กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าเชื้อเพลิงเคี่ยว/แปรรูป', h: 'ฟืน แก๊ส' }, { k: 's3', t: 'ค่าปุ๋ย ยา ดูแลแปลง', h: 'กรณีปลูกเอง' }] },
    { id: 'P03', name: 'ควายงาม', c: '#5B4636', unit: 'ตัว', lines: ['ควายงามมีชีวิต', 'น้ำเชื้อ'], cycle: 'เลี้ยงหลายปี ขายรายตัว/น้ำเชื้อรายโด๊ส',
      costs: [{ k: 's1', t: 'ค่าอาหาร หญ้า ฟาง แร่ธาตุ', h: 'ต่อเดือน', main: 1 }, { k: 's2', t: 'ค่ายา วัคซีน สัตวแพทย์', h: '' }, { k: 's3', t: 'ค่าผสมเทียม/เก็บน้ำเชื้อ/ประกวด', h: '' }] },
    { id: 'P04', name: 'โคเนื้อ', c: '#A0522D', unit: 'กิโลกรัม', lines: ['เนื้อวากิว', 'เนื้อโคขุนตัดแต่ง', 'เนื้อแดดเดียว/เนื้อสวรรค์', 'ไส้กรอก/ลูกชิ้นเนื้อ', 'โคขุนมีชีวิต', 'น้ำเชื้อ'], cycle: 'ขุน 6–12 เดือน แปรรูปได้ทุกเดือน',
      costs: [{ k: 's1', t: 'ค่าลูกโค/โคต้นทุน/เนื้อวัตถุดิบ', h: '', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าอาหารข้น หญ้า', h: '' }, { k: 's3', t: 'ค่ายา วัคซีน ค่าเชือดชำแหละ', h: '' }] },
    { id: 'P05', name: 'ไก่พื้นเมือง', c: '#C8682B', unit: 'ตัว', lines: ['พ่อพันธุ์/แม่พันธุ์', 'ไก่มีชีวิต', 'ไข่ไก่', 'ไก่ย่าง', 'ไก่สวยงาม'], cycle: 'เลี้ยง 3–4 เดือนต่อรุ่น',
      costs: [{ k: 's1', t: 'ค่าพันธุ์ไก่/ลูกไก่', h: 'ตัว × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าอาหารไก่', h: 'กระสอบ × ราคา', calc: 'qty' }, { k: 's3', t: 'ค่ายา วัคซีน', h: '' }] },
    { id: 'P06', name: 'ปลาน้ำจืด', c: '#2C7DA0', unit: 'กิโลกรัม', lines: ['ปลาส้ม', 'ส้มไข่ปลา', 'อาหารแปรรูปจากปลา', 'ปลาแดดเดียว/ปลารมควัน', 'ปลาร้า', 'ลูกปลา/พันธุ์ปลา', 'ปลาแห้ง'], cycle: 'แปรรูปได้ทุกเดือน หมัก 3–7 วัน',
      costs: [{ k: 's1', t: 'ค่าปลาสด/วัตถุดิบปลา', h: 'กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าเกลือ ข้าว เครื่องปรุง', h: '' }, { k: 's3', t: 'ค่าแก๊ส/ฟืน', h: '' }] },
    { id: 'P07', name: 'เห็ด', c: '#8D6E63', unit: 'กิโลกรัม', lines: ['เห็ดสด', 'เห็ดแปรรูป', 'ก้อนเชื้อเห็ด'], cycle: 'เปิดดอก 1–3 เดือนต่อชุดก้อน',
      costs: [{ k: 's1', t: 'ค่าก้อนเชื้อ/วัสดุเพาะ', h: 'ก้อน × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าวัตถุดิบแปรรูป', h: 'แป้ง น้ำมัน เครื่องปรุง' }, { k: 's3', t: 'ค่าแก๊ส/เชื้อเพลิงนึ่งก้อน', h: '' }] },
    { id: 'P08', name: 'ผักหวานป่า', c: '#4E9F3D', unit: 'กิโลกรัม', lines: ['ผักหวานป่าสด', 'ชาผักหวานป่า', 'มัทฉะผักหวานป่า', 'อาหารแปรรูปผักหวาน', 'เมล็ด/ต้นพันธุ์'], cycle: 'ยอดออกมาก ก.พ.–เม.ย.',
      costs: [{ k: 's1', t: 'ค่ายอดผักหวาน/วัตถุดิบ', h: 'กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าปุ๋ย ดูแลแปลง', h: '' }, { k: 's3', t: 'ค่าวัตถุดิบแปรรูป', h: 'แป้ง น้ำตาล' }] },
    { id: 'P09', name: 'กล้วย', c: '#D4A017', unit: 'กิโลกรัม', lines: ['กล้วยผลสด', 'หน่อพันธุ์', 'กล้วยฉาบ', 'กล้วยตาก', 'กล้วยหนึบ', 'เบเกอรี่กล้วย'], cycle: 'ปลูกถึงตัดเครือ 10–12 เดือน แปรรูปทุกเดือน',
      costs: [{ k: 's1', t: 'ค่ากล้วยสด/หน่อพันธุ์', h: 'หวี/กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าน้ำมัน น้ำตาล เครื่องปรุง', h: '' }, { k: 's3', t: 'ค่าแก๊ส', h: '' }] },
    { id: 'P10', name: 'ผ้าฉนวนลุ่มภู', c: '#6A4C93', unit: 'ผืน', lines: ['ผ้าทอผืน', 'ผ้าพันคอ/ผ้าคลุมไหล่', 'เสื้อผ้าสำเร็จรูป', 'กระเป๋า'], cycle: 'ทอผ้า 1 ผืน 3–15 วัน',
      costs: [{ k: 's1', t: 'ค่าเส้นด้าย/เส้นไหม', h: 'กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าสีย้อม สารช่วยย้อม', h: '' }, { k: 's3', t: 'ค่าจ้างทอ/ตัดเย็บ', h: 'ผืน × ค่าจ้าง', calc: 'qty' }] },
    { id: 'P11', name: 'ว่านอุษาลำภู', c: '#C2386F', unit: 'ต้น', lines: ['ต้นว่าน (ไม้กระถาง)', 'หัวพันธุ์/เหง้าพันธุ์', 'ดอกว่าน (ตัดดอก)', 'ผลิตภัณฑ์สมุนไพร', 'เครื่องสำอางและสปา'], cycle: 'ปลูกถึงจำหน่าย 6–8 เดือน',
      costs: [{ k: 's1', t: 'ค่าหัวพันธุ์/ต้นพันธุ์', h: 'หัว × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าดิน กระถาง วัสดุปลูก', h: '' }, { k: 's3', t: 'ค่าปุ๋ย ยา', h: '' }] },
    { id: 'P12', name: 'กาแฟภูซาง', c: '#6F4E37', unit: 'กิโลกรัม', lines: ['ผลสด (เชอร์รี่)', 'กาแฟทั้งเปลือก', 'สารกาแฟ', 'กาแฟคั่วบด', 'กาแฟชง', 'เครื่องสำอางจากกาแฟ'], cycle: 'เก็บผล พ.ย.–ก.พ. แปรรูปทั้งปี',
      costs: [{ k: 's1', t: 'ค่าเชอร์รี่กาแฟ/ผลสด', h: 'กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าจ้างสี คั่ว บด', h: '' }, { k: 's3', t: 'ค่าปุ๋ย ดูแลสวน', h: '' }] },
    { id: 'P13', name: 'GI คล้าศรีบุญเรือง', c: '#2E8B57', unit: 'ชิ้น', lines: ['กระติบข้าว', 'ตะกร้า/กระเช้า', 'กระเป๋า', 'เสื่อ/ผืนสาน', 'ของที่ระลึก', 'บรรจุภัณฑ์รักษ์โลก'], cycle: 'จักสาน 1 ชิ้น 1–7 วัน',
      costs: [{ k: 's1', t: 'ค่าต้นคล้า/เส้นคล้า', h: 'มัด × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าสีย้อม วัสดุตกแต่ง', h: '' }, { k: 's3', t: 'ค่าจ้างจักสาน', h: 'ชิ้น × ค่าจ้าง', calc: 'qty' }] },
    { id: 'P14', name: 'GI ผ้าขิดสลับหมี่', c: '#9C2C5A', unit: 'ผืน', lines: ['ผ้าทอผืน', 'ผ้าพันคอ/ผ้าคลุมไหล่', 'เสื้อผ้าสำเร็จรูป', 'กระเป๋า'], cycle: 'ทอผ้า 1 ผืน 7–20 วัน',
      costs: [{ k: 's1', t: 'ค่าเส้นด้าย/เส้นไหม', h: 'กก. × ราคา', calc: 'qty', main: 1 }, { k: 's2', t: 'ค่าสีย้อม มัดหมี่', h: '' }, { k: 's3', t: 'ค่าจ้างทอ/ตัดเย็บ', h: 'ผืน × ค่าจ้าง', calc: 'qty' }] }
  ];
  /* v1.6 แยกต้นทุนเป็น 3 กลุ่ม (แสดงผลเท่านั้น สูตรคำนวณไม่เปลี่ยน)
     grow = ต้นทุนการผลิต (ปลูก เลี้ยง หรือซื้อวัตถุดิบ) · proc = ต้นทุนการแปรรูป · both = ใช้ร่วมกันทั้งสองขั้น
     ลำดับใน STG ตรงกับ costs[0..2] ของแต่ละสินค้าด้านบน */
  var STAGES = [['grow', 'ต้นทุนการผลิต', 'ปลูก เลี้ยง หรือซื้อวัตถุดิบ'], ['proc', 'ต้นทุนการแปรรูป', 'แปรรูป บรรจุ ทำให้เป็นสินค้าพร้อมขาย'], ['both', 'ค่าใช้จ่ายที่ใช้ร่วมกัน', 'แรงงาน น้ำ ไฟ ขนส่ง และรายการอื่น']];
  var STG = { P01: ['grow', 'proc', 'grow'], P02: ['grow', 'proc', 'grow'], P03: ['grow', 'grow', 'grow'], P04: ['grow', 'grow', 'proc'], P05: ['grow', 'grow', 'grow'], P06: ['grow', 'proc', 'proc'], P07: ['grow', 'proc', 'grow'],
    P08: ['grow', 'grow', 'proc'], P09: ['grow', 'proc', 'proc'], P10: ['grow', 'proc', 'proc'], P11: ['grow', 'grow', 'grow'], P12: ['grow', 'proc', 'grow'], P13: ['grow', 'proc', 'proc'], P14: ['grow', 'proc', 'proc'] };
  var COMMON_STG = { labor: 'both', own: 'both', pack: 'proc', label: 'proc', water: 'both', elec: 'both', fuel: 'both' };
  PRODUCTS.forEach(function (p) { p.costs.forEach(function (c, i) { c.st = (STG[p.id] || [])[i] || 'both'; }); });
  COMMON_COSTS.forEach(function (c) { c.st = COMMON_STG[c.k] || 'both'; });
  var CAT = { P01: 'plant', P02: 'plant', P03: 'animal', P04: 'animal', P05: 'animal', P06: 'fish', P07: 'plant', P08: 'plant', P09: 'plant', P10: 'craft', P11: 'plant', P12: 'plant', P13: 'craft', P14: 'craft' };
  PRODUCTS.forEach(function (p, i) { p.cat = CAT[p.id]; p.gi = /^GI /.test(p.name); p.short = p.name.replace(/^GI /, ''); p.cut = 'assets/img/products/cut-' + ('0' + (i + 1)).slice(-2) + '.webp'; p.n = i + 1; p.icon = 'assets/img/products/icon-' + ('0' + (i + 1)).slice(-2) + '.webp'; p.kv = 'assets/img/products/kv-' + ('0' + (i + 1)).slice(-2) + '.webp'; });

  /* ---------- เครื่องมือ ---------- */
  function num(v) { if (v === '' || v == null) return 0; var n = +String(v).replace(/[,\s]/g, '').replace(/[๐-๙]/g, function (d) { return '๐๑๒๓๔๕๖๗๘๙'.indexOf(d); }); return isFinite(n) ? n : 0; }
  function fmt(n, d) { if (n == null || n === '' || !isFinite(n)) return '–'; return (+n).toLocaleString('th-TH', { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d }); }
  function money(n) { return fmt(Math.round(n || 0), 0); }
  function short(n) { n = +n || 0; var a = Math.abs(n); if (a >= 1e6) return fmt(n / 1e6, 2) + ' ล้าน'; if (a >= 1e4) return fmt(n / 1e3, 1) + ' พัน'; return fmt(n, 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0] || PRODUCTS[0]; }
  function ym(r) { return (+r.year) * 100 + (+r.month); }
  function uid(p) { return p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6); }
  function costItems(pid) { return prod(pid).costs.concat(COMMON_COSTS); }
  /** ค่าใช้จ่ายผันแปรของรายการหนึ่ง แยกตามกลุ่ม { grow, proc, both } (รายการ "อื่น ๆ" นับเป็น both) */
  function stageTotals(r) {
    var t = { grow: 0, proc: 0, both: 0 }, items = costItems(r.product_id), c = r.costs || {};
    Object.keys(c).forEach(function (k) { var it = items.filter(function (x) { return x.k === k; })[0]; t[it ? it.st : 'both'] += num(c[k]); });
    (r.other_costs || []).forEach(function (o) { t.both += num(o.amount); });
    return t;
  }
  function readLS(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  var now = new Date();
  var THIS = { y: now.getFullYear() + 543, m: now.getMonth() + 1 };

  /* ---------- สูตรคำนวณ ----------
     ค่าเสื่อมราคาต่อรอบ = ราคาซื้อ ÷ อายุใช้งาน(ปี) ÷ จำนวนรอบที่ใช้ต่อปี  (ปัดเป็นบาทเต็มรายชิ้น ตามแบบถอดบทเรียน)
     ต้นทุนผันแปรรวมของรอบ = ค่าใช้จ่ายเดือนนี้ + ค่าใช้จ่ายที่ยกมาจากเดือนที่ยังไม่มีผลผลิต
     ต้นทุนคงที่ของเดือน   = ค่าเสื่อมต่อรอบ × จำนวนรอบที่ผลิตเสร็จเดือนนี้
     ต้นทุนต่อหน่วย        = (ต้นทุนผันแปร + ต้นทุนคงที่) ÷ ผลผลิต
     ต้นทุนผันแปรต่อหน่วย  = ต้นทุนผันแปร ÷ ผลผลิต
     จุดคุ้มทุน (หน่วย)     = ต้นทุนคงที่ ÷ (ราคาขายต่อหน่วย − ต้นทุนผันแปรต่อหน่วย)   ← ต้องใช้ "ผันแปรต่อหน่วย" ไม่ใช่ต้นทุนรวมต่อหน่วย
     กำไร (ขาดทุน)        = รายได้ − (ต้นทุนต่อหน่วย × จำนวนที่ขาย)  (ขายหมด = รายได้ − ต้นทุนรวม) */
  function deprPerRound(a) { var life = num(a.life_years), rnd = num(a.rounds_per_year); if (!life || !rnd) return 0; return Math.round(num(a.price) / life / rnd); }
  function varTotal(r) { var t = 0, c = r.costs || {}; Object.keys(c).forEach(function (k) { t += num(c[k]); }); (r.other_costs || []).forEach(function (o) { t += num(o.amount); }); return t; }
  function fixedTotal(r) { var t = 0; (r.fixed_items || []).forEach(function (f) { t += num(f.amount); }); return num(r.rounds) > 0 ? t * num(r.rounds) : 0; }

  /* ---------- ผู้กรอก ----------
     กลุ่มเดียวกรอกได้หลายคน แยกคนด้วย ชื่อ + เลขท้ายเบอร์โทร 4 ตัว (เบอร์เต็มไม่ส่งออกจากชีต) */
  function personName(s) { return String(s || '').toLowerCase().replace(/^\s*(นางสาว|นาง|นาย|น\.\s*ส\.)/, '').replace(/[\s.]+/g, ''); }
  function phone4(r) { return String(r.phone4 || r.phone || '').replace(/\D/g, '').slice(-4); }
  function samePerson(a, b) { var x = phone4(a), y = phone4(b), n = personName(a.reporter); return !!n && n === personName(b.reporter) && (!x || !y || x === y); }
  function sumOf(rs, f) { return rs.reduce(function (s, r) { return s + f(r); }, 0); }
  /* คาดการณ์เดือนหน้า: คนเดียวกันกรอกหลายรายการในเดือนเดียว นับเฉพาะรายการล่าสุดของคนนั้น (ไม่บวกซ้ำ) · คืนรายการที่นับ */
  function countedForecast(rs) {
    var by = {}; rs.forEach(function (r) {
      if (r.forecast_qty === '' || r.forecast_qty == null) return;
      var k = personName(r.reporter) + '|' + phone4(r), o = by[k], t = String(r.created_at || '');
      if (!o || t >= String(o.created_at || '')) by[k] = r;
    });
    return Object.keys(by).map(function (k) { return by[k]; });
  }

  /* คำนวณทั้งชุดของ ผู้ประกอบการ×สินค้าย่อย เรียงตามเดือน (ยกต้นทุนข้ามเดือน)
     เดือนเดียวมีได้หลายรายการ (หลายคนกรอก): รวมต้นทุน ผลผลิต ยอดขายทั้งเดือนก่อน แล้วใช้ต้นทุนต่อหน่วยเดียวกันทุกรายการ
     ตัวเลขในแต่ละรายการบวกกันแล้วเท่ากับยอดกลุ่มพอดี · c.m = ตัวเลขรวมทั้งเดือน (มีเมื่อเดือนนั้นมีมากกว่า 1 รายการ) */
  function computeSeries(list) {
    var rs = list.slice().sort(function (a, b) { return ym(a) - ym(b); });
    var carryV = 0, carryF = 0, lastUnit = null, lastVarUnit = null, lastPrice = null, months = [];
    rs.forEach(function (r) { var g = months[months.length - 1]; if (g && ym(g[0]) === ym(r)) g.push(r); else months.push([r]); });
    months.forEach(function (g) {
      var own = g.map(function (r) {
        var sold = num(r.sold_qty), price = num(r.price) || (sold ? num(r.revenue) / sold : 0);
        return { v: varTotal(r), f: fixedTotal(r), out: num(r.output_qty), sold: sold, price: price, revenue: num(r.revenue) || sold * price };
      });
      var tot = function (k) { return sumOf(own, function (o) { return o[k]; }); };
      var v = tot('v'), f = tot('f'), out = tot('out'), sold = tot('sold'), revenue = tot('revenue');
      var price = g.length === 1 ? own[0].price : sold ? revenue / sold : (own.filter(function (o) { return o.price; })[0] || {}).price || 0;
      var c = { var_month: v, fixed: f, carry_in: carryV + carryF, revenue: revenue, price: price || null, sold: sold, output: out };
      if (out > 0) {
        c.cycle_var = v + carryV; c.cycle_fixed = f + carryF; c.cycle_total = c.cycle_var + c.cycle_fixed;
        c.unit_cost = c.cycle_total / out; c.var_unit = c.cycle_var / out;
        lastUnit = c.unit_cost; lastVarUnit = c.var_unit; carryV = 0; carryF = 0;
      } else {
        carryV += v; carryF += f; c.cycle_var = 0; c.cycle_fixed = 0; c.cycle_total = 0;
        c.unit_cost = lastUnit; c.var_unit = lastVarUnit; c.pending = carryV + carryF;
      }
      if (price) lastPrice = price;
      var p = price || lastPrice;
      c.cost_total = v + f; // เงินที่จ่ายจริงเดือนนี้
      if (sold > 0 && c.unit_cost != null) { c.cogs = c.unit_cost * sold; c.profit = revenue - c.cogs; }
      else if (sold > 0) { c.cogs = c.cost_total; c.profit = revenue - c.cost_total; c.cogs_est = true; carryV -= v; carryF -= f; c.pending = carryV + carryF; } // หักต้นทุนเดือนนี้ไปแล้ว ไม่ยกไปคิดซ้ำเดือนหน้า
      else { c.cogs = 0; c.profit = 0; }
      c.margin = revenue ? c.profit / revenue : null;
      var fixedBase = out > 0 ? c.cycle_fixed : 0;
      if (p && c.var_unit != null && p > c.var_unit) c.bep = fixedBase / (p - c.var_unit);
      else if (p && c.var_unit != null) c.bep_none = true;
      c.stock_left = out > 0 ? Math.max(0, out - sold) : 0;
      c.stock_value = c.stock_left * (c.unit_cost || 0);
      var fcs = countedForecast(g); c.fc = sumOf(fcs, function (r) { return num(r.forecast_qty); });
      if (g.length === 1) { g[0]._c = c; return; }
      c.n = g.length;
      // แบ่งยอดของเดือนกลับลงแต่ละรายการ
      g.forEach(function (r, i) {
        var o = own[i], share = out ? o.out / out : 0;
        var x = Object.assign({}, c, { m: c, var_month: o.v, fixed: o.f, cost_total: o.v + o.f, revenue: o.revenue, price: o.price || null, sold: o.sold, output: o.out,
          carry_in: out ? c.carry_in * share : c.carry_in, cycle_var: c.cycle_var * share, cycle_fixed: c.cycle_fixed * share, cycle_total: c.cycle_total * share });
        x.cogs = !o.sold ? 0 : c.cogs_est ? c.cogs * o.sold / sold : c.unit_cost * o.sold;
        x.profit = o.sold ? o.revenue - x.cogs : 0; x.margin = o.revenue ? x.profit / o.revenue : null;
        x.stock_left = o.out > 0 ? Math.max(0, o.out - o.sold) : 0; x.stock_value = x.stock_left * (c.unit_cost || 0);
        x.fc = fcs.indexOf(r) >= 0 ? num(r.forecast_qty) : 0;
        r._c = x;
      });
    });
    return rs;
  }
  function seriesKey(r) { return r.farm_id + '|' + String(r.line).trim(); }
  /* คำนวณทุกบันทึกในฐานข้อมูล */
  function computeAll(monthly) {
    var g = {};
    monthly.forEach(function (r) { var k = seriesKey(r); (g[k] = g[k] || []).push(r); });
    Object.keys(g).forEach(function (k) { computeSeries(g[k]); });
    return monthly;
  }
  /* รวมรายการของหลายคนให้เหลือ กลุ่ม+ผลิตภัณฑ์+เดือน ละ 1 รายการ (ใช้กับกราฟและตัวเลข "เดือนล่าสุด") · ต้องคำนวณ _c แล้ว · ห้ามบันทึกรายการที่รวมแล้ว */
  function mergeMonths(rs) {
    var by = {}, order = [];
    rs.forEach(function (r) { var k = seriesKey(r) + '|' + ym(r); if (!by[k]) { by[k] = []; order.push(k); } by[k].push(r); });
    return order.map(function (k) {
      var g = by[k]; if (g.length === 1) return g[0];
      var uniq = function (f) { var o = []; g.forEach(function (r) { (f(r) || []).forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); }); return o; };
      var costs = {}; g.forEach(function (r) { Object.keys(r.costs || {}).forEach(function (c) { costs[c] = (costs[c] || 0) + num(r.costs[c]); }); });
      var act = uniq(function (r) { return r.activity; }), work = act.filter(function (a) { return a !== 'none'; }), c = g[0]._c.m || g[0]._c;
      return Object.assign({}, g[0], { _c: c, _parts: g, costs: costs, other_costs: [].concat.apply([], g.map(function (r) { return r.other_costs || []; })), activity: work.length ? work : act,
        output_qty: c.output, sold_qty: c.sold, revenue: c.revenue, price: c.price || 0, forecast_qty: c.fc, rounds: sumOf(g, function (r) { return num(r.rounds); }),
        channels: uniq(function (r) { return r.channels; }), problems: uniq(function (r) { return r.problems; }), reporter: uniq(function (r) { return [r.reporter]; }).join(', ') });
    });
  }
  /* คำนวณรายการเดียว (ใช้ตอนกรอก) โดยดูประวัติเดิมของผู้ประกอบการรายเดียวกัน */
  function previewCalc(rec, all) {
    var others = all.filter(function (r) { return seriesKey(r) === seriesKey(rec) && r.id !== rec.id; });
    var rs = computeSeries(others.concat([rec]));
    computeSeries(others); // คืนค่าของเดิม
    return rs.filter(function (r) { return r === rec; })[0]._c;
  }
  function bepTarget(fixed, target, price, varUnit) { if (!price || varUnit == null || price <= varUnit) return null; return (fixed + target) / (price - varUnit); }

  /* ---------- ฐานข้อมูล / API ---------- */
  var DB = null;
  function emptyDB() { return { products: PRODUCTS.map(function (p) { return { id: p.id, name: p.name }; }), enterprises: [], farm_profile: [], product_lines: [], assets: [], monthly: [] }; }

  function gasGet() { return fetch(GAS_URL + '?action=bootstrap&t=' + Date.now()).then(function (r) { return r.json(); }).then(function (b) { if (!b.ok) throw new Error(b.error || 'โหลดข้อมูลไม่สำเร็จ'); return b.data; }); }
  function gasPost(body) {
    return fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).then(function (b) { if (!b.ok) { var e = new Error(b.error || 'บันทึกไม่สำเร็จ'); e.server = true; throw e; } return b; });
  }
  function normalize(d) {
    d = d || {};
    ['enterprises', 'farm_profile', 'product_lines', 'assets', 'monthly'].forEach(function (k) { d[k] = d[k] || []; });
    // ชีตยังไม่มีรายชื่อกลุ่มเดิม → เติมทำเนียบ 40 กลุ่มจากแบบฟอร์มเดิมให้
    var have = {}, hid = d.hidden || {}, pins = d.pins || {}; d.enterprises.forEach(function (e) { have[e.id] = 1; });
    SEED_ENT.forEach(function (e) { if (!have[e[0]]) d.enterprises.push({ id: e[0], product_id: e[1], district: e[2], name: e[3] }); });
    d.enterprises = d.enterprises.filter(function (e) { return !hid[e.id]; }); // ถูกรวม/ลบโดยผู้ดูแลแล้ว
    d.enterprises.forEach(function (e) { if (typeof e.has_pin === 'string') e.has_pin = e.has_pin === 'true'; if (pins[e.id]) e.has_pin = true; });
    d.monthly.forEach(function (r) {
      ['costs', 'other_costs', 'fixed_items', 'channels', 'problems', 'activity', 'rounds_detail'].forEach(function (k) {
        if (typeof r[k] === 'string') { try { r[k] = r[k] ? JSON.parse(r[k]) : (k === 'costs' ? {} : []); } catch (e) { r[k] = k === 'costs' ? {} : []; } }
        if (r[k] == null) r[k] = k === 'costs' ? {} : [];
      });
    });
    d.monthly.forEach(function (r) {
      ['year', 'month', 'rounds', 'edits'].forEach(function (k) { r[k] = num(r[k]); });
      ['cost_notes', 'calc', 'channel_links'].forEach(function (k) { if (typeof r[k] === 'string') { try { r[k] = r[k] ? JSON.parse(r[k]) : {}; } catch (e) { r[k] = {}; } } });
      r.phone4 = phone4(r); delete r.phone; // หน้าเว็บใช้แค่เลขท้าย ไว้แยกคนชื่อซ้ำ
      if (typeof r.rev_manual === 'string') r.rev_manual = r.rev_manual === 'true';
    });
    function arr(v) { if (Array.isArray(v)) return v; if (!v) return []; v = String(v); if (v.charAt(0) === '[') { try { return JSON.parse(v); } catch (e) { return []; } } return v.split('|'); }
    d.farm_profile.forEach(function (f) { f.standards = arr(f.standards); f.channels = arr(f.channels); });
    d.product_lines.forEach(function (l) { l.standards = arr(l.standards); });
    computeAll(d.monthly);
    return d;
  }
  function load() {
    if (DEMO) { var db = readLS(LS.db, null); if (!db || db.v !== 3) { db = demoData(); db.v = 3; writeLS(LS.db, db); } DB = normalize(db); return Promise.resolve(DB); }
    return gasGet().then(function (d) { writeLS(LS.cache, d); DB = normalize(d); flushQueue(); return DB; })
      .catch(function (e) { var c = readLS(LS.cache, null); if (c) { DB = normalize(c); DB.offline = true; return DB; } throw e; });
  }
  function persistDemo() { var copy = JSON.parse(JSON.stringify(DB, function (k, v) { return k === '_c' ? undefined : v; })); copy.v = 3; writeLS(LS.db, copy); }
  function stripCalc(o) { return JSON.parse(JSON.stringify(o, function (k, v) { return k === '_c' ? undefined : v; })); }

  function upsertLocal(table, rec) {
    var arr = DB[table], i = arr.findIndex(function (x) { return x.id === rec.id; });
    if (i >= 0) arr[i] = rec; else arr.push(rec);
    if (table === 'monthly') computeAll(DB.monthly);
  }
  function removeLocal(table, id) {
    DB[table] = DB[table].filter(function (x) { return x.id !== id; });
    if (table === 'enterprises') { // ลบกลุ่ม → ข้อมูลทุกอย่างของกลุ่มหายไปด้วย และไม่เติมกลับจากทำเนียบเดิม
      ['monthly', 'farm_profile', 'product_lines', 'assets'].forEach(function (t) { DB[t] = DB[t].filter(function (x) { return x.farm_id !== id; }); });
      DB.hidden = DB.hidden || {}; DB.hidden[id] = '-';
    }
    if (table === 'monthly' || table === 'enterprises') computeAll(DB.monthly);
  }

  /* บันทึก: action = save|delete, table, record/id, pin */
  function save(table, rec, opt) {
    opt = opt || {};
    var t = new Date().toISOString();
    if (!rec.id && table === 'farm_profile') { var fp = DB.farm_profile.filter(function (x) { return x.farm_id === rec.farm_id; })[0]; rec.id = fp ? fp.id : 'F-' + rec.farm_id; } // 1 กลุ่ม = 1 โปรไฟล์
    var before = rec.id && DB[table].filter(function (x) { return x.id === rec.id; })[0];
    if (!rec.id) { rec.id = uid({ monthly: 'M', assets: 'A', product_lines: 'L', farm_profile: 'F', enterprises: 'E' }[table] || 'X'); rec.created_at = t; }
    if (table === 'monthly' && !rec.created_at) rec.created_at = t;
    rec.updated_at = t;
    if (table === 'monthly') { rec.edits = (num(rec.edits) || 0) + (opt.isEdit ? 1 : 0); var c = previewCalc(rec, DB.monthly); rec.calc = { total: c.cycle_total || c.cost_total, unit_cost: c.unit_cost, var_unit: c.var_unit, bep: c.bep, profit: c.profit, revenue: c.revenue }; }
    if (table === 'monthly' && rec.phone) rec.phone4 = phone4(rec);
    upsertLocal(table, rec);
    if (DEMO) { persistDemo(); return Promise.resolve({ ok: true, record: rec, demo: true }); }
    var body = { action: 'save', table: table, record: stripCalc(rec), by: getMe().reporter || '', pin: getMe().pin || '', admin: adminPin() };
    return gasPost(body).then(function (b) { return { ok: true, record: rec, mirror: b.mirror || '' }; })
      .catch(function (e) { if (e.server) { rollback(table, rec, before); throw e; } enqueue(body); rec._pending = true; return { ok: true, record: rec, queued: true }; });
  }
  /* เซิร์ฟเวอร์ไม่รับ: เอารายการออกจากเครื่อง (หรือคืนค่าเดิม) ไม่ให้ค้างเป็นรายการหลอก */
  function rollback(table, rec, before) {
    DB[table] = DB[table].filter(function (x) { return x !== rec; });
    if (before && before !== rec) DB[table].push(before);
    if (table === 'monthly') computeAll(DB.monthly);
  }
  /* ดึงข้อมูลล่าสุดของทั้งกลุ่ม (หลังบันทึก) · มีรายการค้างส่งหรือออฟไลน์ ใช้ของในเครื่องไปก่อน */
  function refresh() {
    if (DEMO || queueSize()) return Promise.resolve(DB);
    return gasGet().then(function (d) { writeLS(LS.cache, d); DB = normalize(d); return DB; }).catch(function () { return DB; });
  }
  function remove(table, id) {
    removeLocal(table, id);
    if (DEMO) { persistDemo(); return Promise.resolve({ ok: true }); }
    var body = { action: 'delete', table: table, id: id, by: getMe().reporter || '', pin: getMe().pin || '', admin: adminPin() };
    return gasPost(body).catch(function (e) { if (e.server) throw e; enqueue(body); return { ok: true, queued: true }; });
  }
  /* แก้ชื่อกลุ่ม: ต้องออนไลน์ (ไม่เข้าคิว) เพราะต้องตรวจชื่อซ้ำที่ชีตก่อน */
  function renameGroup(id, name) {
    var put = function (n) { var e = DB.enterprises.filter(function (x) { return x.id === id; })[0]; if (e) e.name = n; if (DEMO) persistDemo(); return n; };
    if (DEMO) return Promise.resolve(put(name));
    return gasPost({ action: 'rename', farm_id: id, name: name, by: getMe().reporter || '', pin: getMe().pin || '', admin: adminPin() }).then(function (b) { return put(b.name); })
      .catch(function (e) { throw e.server ? e : new Error('ต่อเน็ตไม่ได้ ยังไม่ได้แก้ชื่อ ลองอีกครั้ง'); });
  }
  function enqueue(b) { var q = readLS(LS.queue, []); q.push(b); writeLS(LS.queue, q); }
  function queueSize() { return readLS(LS.queue, []).length; }
  /* ส่งรายการค้าง: ส่งทีละรายการตามลำดับ · เน็ตหลุด → หยุดรอรอบหน้า · เซิร์ฟเวอร์ปฏิเสธ (เช่น เดือนซ้ำ รหัสผิด) → ย้ายไปรายการถูกปฏิเสธ ไม่วนส่งซ้ำ */
  var flushing = null;
  function flushQueue() {
    if (flushing) return flushing;
    var q = readLS(LS.queue, []); if (!q.length || DEMO) return Promise.resolve(0);
    var done = 0, sent = 0, rej = readLS(LS.rejected, []);
    flushing = q.reduce(function (p, b) { return p.then(function () {
        return gasPost(b).then(function () { sent++; done++; }, function (e) { if (!e.server) throw e; done++; b.error = e.message; b.at = new Date().toISOString(); rej.push(b); });
      }); }, Promise.resolve())
      .catch(function () { /* ออฟไลน์อีกครั้ง */ })
      .then(function () { writeLS(LS.queue, readLS(LS.queue, []).slice(done)); writeLS(LS.rejected, rej.slice(-50)); flushing = null; return sent; });
    return flushing;
  }
  function rejected() { return readLS(LS.rejected, []); }
  function clearRejected() { writeLS(LS.rejected, []); }
  /* ผู้ดูแลระบบ: เก็บรหัสในแท็บนี้เท่านั้น (ปิดแท็บ = ออก) */
  /* รูปกลุ่ม: ย่อด้านยาวไม่เกิน 1280px แล้วส่งไปเก็บใน Drive ผ่านระบบ 12Plus+ → คืน URL รูป */
  function shrinkPhoto(file) {
    return new Promise(function (ok, bad) {
      var r = new FileReader(); r.onerror = function () { bad(new Error('อ่านไฟล์รูปไม่ได้')); };
      r.onload = function () { var img = new Image(); img.onerror = function () { bad(new Error('ไฟล์นี้ไม่ใช่รูป')); };
        img.onload = function () { var k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.82).split(',')[1]); };
        img.src = r.result; };
      r.readAsDataURL(file);
    });
  }
  function uploadPhoto(file, name) {
    if (DEMO) return shrinkPhoto(file).then(function (b64) { return 'data:image/jpeg;base64,' + b64; });
    return shrinkPhoto(file).then(function (b64) {
      return fetch(MAIN_GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'uploadPhoto', data: b64, mime: 'image/jpeg', name: name || 'group' }) })
        .then(function (r) { return r.json(); }).then(function (b) { if (!b.ok) throw new Error(b.error || 'อัปโหลดรูปไม่สำเร็จ'); return b.url; });
    });
  }
  /* ตำบลของกลุ่ม: ที่เลือกไว้ในโปรไฟล์ → หาจากที่อยู่ → หาจากชื่อกลุ่ม (ต้องมีคำว่า ตำบล/ต. นำหน้า และเป็นตำบลในอำเภอนั้น) · ไม่พบ = '' */
  var TAMBONS = {"เมืองหนองบัวลำภู":["กุดจิก","นาคำไฮ","นามะเฟือง","โนนขมิ้น","โนนทัน","บ้านขาม","บ้านพร้าว","ป่าไม้งาม","โพธิ์ชัย","ลำภู","หนองบัว","หนองภัยศูนย์","หนองสวรรค์","หนองหว้า","หัวนา"],"นากลาง":["กุดดินจี่","กุดแห่","เก่ากลอย","ดงสวรรค์","ด่านช้าง","นากลาง","โนนเมือง","ฝั่งแดง","อุทัยสวรรค์"],"โนนสัง":["กุดดู่","โคกม่วง","โคกใหญ่","นิคมพัฒนา","โนนเมือง","โนนสัง","บ้านค้อ","บ้านถิ่น","ปางกู่","หนองเรือ"],"ศรีบุญเรือง":["กุดสะเทียน","ทรายทอง","นากอก","โนนม่วง","โนนสะอาด","เมืองใหม่","ยางหล่อ","ศรีบุญเรือง","หนองกุงแก้ว","หนองแก","หนองบัวใต้","หันนางาม"],"สุวรรณคูหา":["กุดผึ้ง","ดงมะไฟ","นาด่าน","นาดี","นาสี","บ้านโคก","บุญทัน","สุวรรณคูหา"],"นาวัง":["เทพคีรี","นาแก","นาเหล่า","วังทอง","วังปลาป้อม"]};
  function tambonOf(e, p) {
    var list = TAMBONS[e.district] || []; p = p || {};
    if (p.tambon && list.indexOf(p.tambon) >= 0) return p.tambon;
    var txt = [p.address, e.address, e.name].map(function (s) { return String(s || ''); }).join(' | ');
    return list.slice().sort(function (a, b) { return b.length - a.length; }).filter(function (t) { return new RegExp('(ตำบล|ต\\.)\\s*' + t).test(txt); })[0] || '';
  }
  /* ลิงก์ร้าน/รูป QR ที่คนพิมพ์มา: เปิดได้เฉพาะ http(s) · พิมพ์ facebook.com/... ไม่มี https ให้เติมให้ · อย่างอื่น (เช่น @lineid) คืนค่าว่าง = แสดงเป็นข้อความ */
  function safeUrl(v) {
    var s = String(v || '').trim(); if (/^[\w-]+(\.[\w-]+)+([\/?#]\S*)?$/.test(s)) s = 'https://' + s;
    return /^https?:\/\/[^\s"'<>]+$/i.test(s) ? s : '';
  }
  function safeImg(v) { return /^data:image\/(jpeg|png|webp);base64,[\w+\/=]+$/.test(String(v || '')) ? v : safeUrl(v); }
  /* พิกัด: "17.2, 102.4" หรือลิงก์ Google Maps → ลิงก์เปิดแผนที่ */
  function mapHref(v) {
    var s = String(v || '').trim(); if (!s) return '';
    if (/^https?:\/\//.test(s)) return s;
    var m = /(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/.exec(s);
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m ? m[1] + ',' + m[2] : s);
  }
  /* ประวัติการแก้ไขของกลุ่ม (ใคร แก้ช่องไหน จากอะไรเป็นอะไร เมื่อไร) */
  function history(farmId) {
    if (DEMO || !farmId) return Promise.resolve([]);
    return fetch(GAS_URL + '?action=history&farm=' + encodeURIComponent(farmId) + '&t=' + Date.now()).then(function (r) { return r.json(); })
      .then(function (b) { if (!b.ok) throw new Error(b.error || 'โหลดประวัติไม่สำเร็จ'); return b.history || []; });
  }
  function adminPin() { try { return sessionStorage.getItem('fb12-admin') || ''; } catch (e) { return ''; } }
  function setAdmin(pin) { try { if (pin) sessionStorage.setItem('fb12-admin', pin); else sessionStorage.removeItem('fb12-admin'); } catch (e) {} }
  function adminCall(action, payload) {
    var body = Object.assign({ action: action, admin: adminPin() }, payload || {});
    if (DEMO) return Promise.resolve({ ok: true, demo: true, pins: {} });
    return gasPost(body);
  }
  function adminLogin(pin) {
    if (DEMO) { setAdmin(pin || 'demo'); return Promise.resolve({ ok: true, demo: true, pins: {} }); }
    return gasPost({ action: 'admin_login', admin: pin }).then(function (b) { setAdmin(pin); return b; });
  }
  /* ชื่อกลุ่มแบบตัดคำนำหน้า ใช้ตรวจชื่อซ้ำ */
  function nameKey(s) { return String(s || '').toLowerCase().replace(/^(วิสาหกิจชุมชน|วิสาหกิจ|กลุ่ม|นางสาว|นาง|นาย|น\.ส\.)\s*/g, '').replace(/วิสาหกิจชุมชน|กลุ่ม|บ้าน|หมู่ที่|หมู่|ตำบล|ต\.|อ\.|[\s.,\-–()"'“”]/g, ''); }
  function similar(a, b) {
    a = nameKey(a); b = nameKey(b); if (!a || !b) return 0; if (a === b) return 1;
    var da = (a.match(/\d+/g) || []).join(','), db = (b.match(/\d+/g) || []).join(','); if (da !== db) return 0; // เลขหมู่/ลำดับต่างกัน = คนละกลุ่ม
    if (a.length > 4 && b.length > 4 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return .9;
    var bg = function (s) { var o = {}; for (var i = 0; i < s.length - 1; i++) o[s.substr(i, 2)] = 1; return o; }, x = bg(a), y = bg(b), n = 0, t = 0;
    Object.keys(x).forEach(function (k) { t++; if (y[k]) n++; }); Object.keys(y).forEach(function (k) { if (!x[k]) t++; });
    return t ? n / t : 0;
  }
  function findSimilar(name, pid, exceptId) {
    return (DB ? DB.enterprises : []).filter(function (e) { return e.id !== exceptId && (!pid || e.product_id === pid); })
      .map(function (e) { return { e: e, s: similar(name, e.name) }; }).filter(function (x) { return x.s >= .75; }).sort(function (a, b) { return b.s - a.s; });
  }
  W.addEventListener('online', function () { flushQueue(); });

  function getMe() { return readLS(LS.me, {}); }
  function setMe(o) { writeLS(LS.me, Object.assign(getMe(), o)); }
  function resetDemo() { localStorage.removeItem(LS.db); }

  /* ---------- ข้อมูลตัวอย่าง (โหมดสาธิต) ---------- */
  var SEED_ENT = [["E0001","P01","เมืองหนองบัวลำภู","วิสาหกิจชุมชนปลูกผักอินทรีย์โพธิ์ศรีสำราญ"],["E0002","P01","เมืองหนองบัวลำภู","วิสาหกิจชุมชนกลุ่มข้าวคุณภาพบ้านข่าใหญ่"],["E0003","P01","เมืองหนองบัวลำภู","วิสาหกิจชุมชนเกษตรอินทรีย์วิถีพอเพียงโนนม่วง"],["E0004","P01","เมืองหนองบัวลำภู","วิสาหกิจชุมชนแปรรูปข้าวเหนียวแม่ยศ"],["E0005","P01","โนนสัง","วิสาหกิจชุมชนกลุ่มเกษตรอินทรีย์บ้านหนองกุงจารย์ผาง"],["E0006","P01","ศรีบุญเรือง","วิสาหกิจชุมชนกลุ่มผลิตข้าวฮางงอกบ้านห้วยบง"],["E0007","P01","ศรีบุญเรือง","วิสาหกิจศูนย์ข้าวชุมชนตำบลนากอก"],["E0008","P01","ศรีบุญเรือง","วิสาหกิจชุมชนแปลงใหญ่ข้าวศรีบุญเรือง"],["E0009","P01","นากลาง","วิสาหกิจชุมชนกลุ่มข้าวฮางบ้านสุขสำราญ"],["E0010","P01","นากลาง","วิสาหกิจชุมชนกลุ่มแปลงใหญ่ข้าวตำบลอุทัยสวรรค์"],["E0011","P01","นาวัง","วิสาหกิจชุมชนข้าวฮางนาแก"],["E0012","P01","สุวรรณคูหา","วิสาหกิจชุมชนกลุ่มแปรรูปข้าวบ้านทุ่งน้อย"],["E0013","P01","สุวรรณคูหา","วิสาหกิจชุมชนกลุ่มเกษตรชาวบ้านใช้น้ำบาดาลพลังงานแสงอาทิตย์ หมู่ 1"],["E0014","P01","สุวรรณคูหา","วิสาหกิจชุมชนกลุ่มนาแปลงใหญ่ในเขตปฏิรูปที่ดินบ้านกุดฮู-ชมภูทอง"],["E0015","P01","สุวรรณคูหา","วิสาหกิจชุมชนกลุ่มปลูกผักพอเพียง บ่อบาดาลพลังงานแสงอาทิตย์ หมู่ 10"],["E0016","P01","สุวรรณคูหา","วิสาหกิจชุมชนกลุ่มปลูกผักสวนครัวบ่อบาดาลพลังงานแสงอาทิตย์ หมู่ 1"],["E0017","P01","สุวรรณคูหา","วิสาหกิจชุมชนกลุ่มปลูกข้าวหมู่ที่ 4 ต.นาสี"],["E0018","P12","สุวรรณคูหา","นางสาวจิราภรณ์ ศรีวิชา"],["E0019","P12","สุวรรณคูหา","นางสาวอุไรวรรณ มาแสง"],["E0020","P12","สุวรรณคูหา","นางคำปุ่น ผสมทรัพย์"],["E0021","P12","สุวรรณคูหา","นางสาวจิตร์ติลาภา แก้วขวา"],["E0022","P12","สุวรรณคูหา","นางสาวกาญจนา พิมสาลี"],["E0023","P12","สุวรรณคูหา","นางสาวพรรณี นาคลา"],["E0024","P12","สุวรรณคูหา","นายเปรมศักดิ์ ศรีวิชา"],["E0025","P12","สุวรรณคูหา","นายชายชัย มาแสง"],["E0026","P12","สุวรรณคูหา","นายทองจันทร์ ศรีหลง"],["E0027","P12","สุวรรณคูหา","นายวิรุฬห์ เข็มพันธุ์"],["E0028","P12","สุวรรณคูหา","นางสอน ศรีบุรินทร์"],["E0029","P12","สุวรรณคูหา","นางสำรอง กลั่นกระโทก"],["E0030","P12","สุวรรณคูหา","นางอุไรวรรณ์ พิมพ์สุทธิ์"],["E0031","P12","สุวรรณคูหา","นายจิรายุส กองแก้ว"],["E0032","P12","สุวรรณคูหา","นางสุภาพ อังคะคำมูล"],["E0033","P12","สุวรรณคูหา","นายอิสระพงษ์ คล้ายขำ"],["E0034","P12","สุวรรณคูหา","เสี่ยแอต"],["E0035","P12","สุวรรณคูหา","นางสวิง ศรีบุรินทร์"],["E0036","P12","สุวรรณคูหา","นาย เกยเกม ศรีวิชา"],["E0037","P12","สุวรรณคูหา","นายไท"],["E0038","P12","สุวรรณคูหา","นายศักดิ์ดา ปะทิตะตัง"],["E0039","P12","สุวรรณคูหา","สวนตายาย"],["E0040","P12","สุวรรณคูหา","นายสิทธิพล พลพุฒ"]];
  // ราคา/ปริมาณตัวอย่างต่อสินค้า: [ราคาขาย, ผลผลิตต่อเดือน, สัดส่วนวัตถุดิบหลัก, ทรัพย์สิน]
  var SAMPLE = { P01: [150, 600, .42], P02: [60, 900, .35], P03: [65000, 1, .3], P04: [420, 180, .55], P05: [180, 120, .45], P06: [160, 300, .45], P07: [90, 500, .35],
    P08: [250, 120, .4], P09: [120, 400, .35], P10: [1800, 18, .35], P11: [250, 150, .3], P12: [450, 160, .45], P13: [350, 70, .3], P14: [2500, 10, .35] };

  function demoData() {
    var db = emptyDB(), seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    SEED_ENT.forEach(function (e) { db.enterprises.push({ id: e[0], product_id: e[1], district: e[2], name: e[3] }); });
    // กลุ่มตัวอย่างของสินค้าที่ยังไม่มีรายชื่อในระบบ
    var n = 41;
    PRODUCTS.forEach(function (p) {
      if (p.id === 'P01' || p.id === 'P12') return;
      for (var i = 0; i < 2; i++) db.enterprises.push({ id: 'E' + ('000' + n++).slice(-4), product_id: p.id, district: DISTRICTS[(n + i) % 6], name: 'กลุ่มตัวอย่าง' + p.name.replace('GI ', '') + ' ' + (i + 1), sample: 1 });
    });
    // กรณีจริง: นางประดับ สมณะ · กลุ่มวิสาหกิจชุมชนปลูกผักอินทรีย์โพธิ์ศรีสำราญ (ถอดบทเรียน 1 เม.ย.–31 พ.ค. 2569)
    db.farm_profile.push({ id: 'F-E0001', farm_id: 'E0001', contact: 'นางประดับ สมณะ', phone: '091-056-8544', address: '314 หมู่ 13 ต.หัวนา', members: 15, area_rai: 5, method: 'ข้าวหอมมรกต ข้าวกล้อง', standards: ['เกษตรอินทรีย์', 'OTOP'], channels: ['ตลาดชุมชน', 'ออนไลน์ (Facebook/LINE)'], online_link: '', highlights: 'ข้าวหอมมรกต ข้าวกล้องสีเขียวอัตลักษณ์หนองบัวลำภู' });
    db.product_lines.push({ id: 'L-E0001-1', farm_id: 'E0001', name: 'ข้าวหอมมรกต', processing: 'นึ่ง ตากแห้ง สี บรรจุถุงสุญญากาศ', unit: 'กิโลกรัม', pack_size: 'ถุงละ 1 กก.', price: 150, standards: ['เกษตรอินทรีย์'] });
    db.assets.push({ id: 'A-E0001-1', farm_id: 'E0001', name: 'โรงสีข้าว', price: 100000, life_years: 10, rounds_per_year: 6 });
    db.assets.push({ id: 'A-E0001-2', farm_id: 'E0001', name: 'เครื่องชั่ง', price: 2300, life_years: 2, rounds_per_year: 6 });
    var fx = [{ asset_id: 'A-E0001-1', name: 'โรงสีข้าว', amount: 1667 }, { asset_id: 'A-E0001-2', name: 'เครื่องชั่ง', amount: 192 }];
    db.monthly.push({ id: 'M-real-04', farm_id: 'E0001', product_id: 'P01', line: 'ข้าวหอมมรกต', year: 2569, month: 4, activity: ['cost'], rounds: 0, output_qty: 0, unit: 'กิโลกรัม',
      costs: { s1: 23680, s2: 1500 }, cost_notes: { s1: '1,480 × 16', s2: '5 × 300' }, other_costs: [], fixed_items: [], sold_qty: 0, price: 0, revenue: 0, channels: [], forecast_qty: 685, problems: [], note: 'ซื้อข้าวเหนียว กข.6 มาแปรรูป', reporter: 'นางประดับ สมณะ', created_at: '2026-05-01T09:00:00Z', updated_at: '2026-05-01T09:00:00Z', edits: 0, real: 1 });
    db.monthly.push({ id: 'M-real-05', farm_id: 'E0001', product_id: 'P01', line: 'ข้าวหอมมรกต', year: 2569, month: 5, activity: ['cost', 'output', 'sale'], rounds: 1, output_qty: 685, unit: 'กิโลกรัม',
      costs: { label: 4000, pack: 1370, water: 250, elec: 250, own: 1500 }, cost_notes: { label: '685 × 5.84', pack: '685 × 2', own: '5 × 300' }, other_costs: [], fixed_items: fx, sold_qty: 685, price: 150, revenue: 102750,
      channels: ['ตลาดชุมชน', 'ออนไลน์ (Facebook/LINE)'], forecast_qty: 600, problems: ['ต้องการบรรจุภัณฑ์/ฉลากใหม่'], note: 'ข้อมูลจริงจากการถอดบทเรียน สนง.ตรวจบัญชีสหกรณ์หนองบัวลำภู', reporter: 'นางประดับ สมณะ', created_at: '2026-06-02T09:00:00Z', updated_at: '2026-06-02T09:00:00Z', edits: 0, real: 1 });
    // ข้อมูลตัวอย่าง ม.ค.–พ.ย. 2569
    db.enterprises.forEach(function (e, idx) {
      if (e.id === 'E0001') { for (var m0 = 6; m0 <= 11; m0++) pushSample(e, m0, 1); return; }
      if (e.product_id === 'P12' && idx % 3) return; if (e.product_id === 'P01' && idx % 2) return;
      var p = prod(e.product_id), sp = SAMPLE[p.id], line = p.lines[idx % Math.min(2, p.lines.length)];
      db.product_lines.push({ id: 'L-' + e.id, farm_id: e.id, name: line, processing: '', unit: p.unit, price: sp[0], standards: [] });
      db.assets.push({ id: 'A-' + e.id, farm_id: e.id, name: 'เครื่องมือหลัก', price: Math.round(sp[0] * sp[1] * (.6 + rnd())), life_years: 5, rounds_per_year: 12 });
      for (var m = 1; m <= 11; m++) { if (rnd() < .13) continue; pushSample(e, m, 0, line); }
    });
    function pushSample(e, m, realFarm, lineName) {
      var p = prod(e.product_id), sp = SAMPLE[p.id], season = 1 + .25 * Math.sin((m + p.n) / 1.9);
      var out = Math.max(1, Math.round(sp[1] * season * (.75 + rnd() * .5)));
      var price = Math.round(sp[0] * (.9 + rnd() * .22));
      if (realFarm) { out = Math.round(560 + rnd() * 260); price = 150; }
      var rev = out * price * (.8 + rnd() * .2), sold = Math.round(rev / price);
      var raw = Math.round(out * price * sp[2] * (.8 + rnd() * .4));
      var asset = realFarm ? fx : [{ asset_id: 'A-' + e.id, name: 'เครื่องมือหลัก', amount: Math.round(sp[0] * sp[1] * .9 / 60) }];
      db.monthly.push({ id: uid('MS'), farm_id: e.id, product_id: p.id, line: lineName || p.lines[0], year: 2569, month: m, activity: ['cost', 'output', 'sale'], rounds: realFarm ? 1 : 1 + (rnd() < .3 ? 1 : 0),
        output_qty: out, unit: p.unit, costs: { s1: raw, s2: Math.round(raw * .12), labor: Math.round(raw * (.08 + rnd() * .1)), own: Math.round(raw * .06), pack: Math.round(out * (p.unit === 'กิโลกรัม' ? 2 : 6)), elec: Math.round(150 + rnd() * 300), water: Math.round(60 + rnd() * 120), fuel: Math.round(200 + rnd() * 500) },
        other_costs: [], fixed_items: asset, sold_qty: sold, price: price, revenue: sold * price, channels: [CHANNELS[(m + p.n) % 5], CHANNELS[(m + 3) % 8]],
        forecast_qty: Math.round(out * (.9 + rnd() * .25)), problems: rnd() < .35 ? [PROBLEMS[Math.floor(rnd() * PROBLEMS.length)]] : [], note: '', reporter: 'ข้อมูลตัวอย่าง',
        created_at: new Date(2026, m, 3).toISOString(), updated_at: new Date(2026, m, 3).toISOString(), edits: 0, sample: 1 });
    }
    return db;
  }

  /* ชุดข้อมูลตัวอย่างของสินค้า 1 ตัว (ใช้แสดงแดชบอร์ดจาง ๆ เมื่อยังไม่มีข้อมูลจริง ไม่บันทึกลงฐานข้อมูล) */
  function makeSample(pid, farmId) {
    var p = prod(pid), sp = SAMPLE[pid], seed = p.n * 97 + 13 + String(farmId || '').split('').reduce(function (h, c) { return (h * 31 + c.charCodeAt(0)) % 99991; }, 0), out = [];
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var y = THIS.m === 1 ? THIS.y - 1 : THIS.y, last = THIS.m === 1 ? 12 : THIS.m - 1;
    for (var m = 1; m <= last; m++) {
      var season = 1 + .25 * Math.sin((m + p.n) / 1.9), q = Math.max(1, Math.round(sp[1] * season * (.8 + rnd() * .4))), pr = Math.round(sp[0] * (.92 + rnd() * .18));
      var sold = Math.round(q * (.85 + rnd() * .15)), raw = Math.round(q * pr * sp[2] * (.85 + rnd() * .3));
      out.push({ id: 'SAMPLE-' + m, farm_id: farmId || 'SAMPLE', product_id: pid, line: p.lines[0], year: y, month: m, activity: ['cost', 'output', 'sale'], rounds: 1, output_qty: q, unit: p.unit,
        costs: { s1: raw, s2: Math.round(raw * .12), labor: Math.round(raw * .1), own: Math.round(raw * .07), pack: Math.round(q * (p.unit === 'กิโลกรัม' ? 2 : 6)), elec: 250, water: 90, fuel: 350 },
        other_costs: [], fixed_items: [{ asset_id: 'x', name: 'เครื่องมือหลัก', amount: Math.round(sp[0] * sp[1] * .015) }], sold_qty: sold, price: pr, revenue: sold * pr,
        channels: [CHANNELS[m % 4], CHANNELS[(m + 2) % 8]], forecast_qty: Math.round(q * 1.05), problems: [], note: '', reporter: 'ตัวอย่าง', sample: 1 });
    }
    return computeSeries(out);
  }

  W.FB = {
    GAS_URL: GAS_URL, DEMO: DEMO, LS: LS, MONTHS: MONTHS, MON: MON, DISTRICTS: DISTRICTS, CHANNELS: CHANNELS, PROBLEMS: PROBLEMS, STANDARDS: STANDARDS, UNITS: UNITS,
    PRODUCTS: PRODUCTS, STAGES: STAGES, stageTotals: stageTotals, ORG_TYPES: ORG_TYPES, COMMON_COSTS: COMMON_COSTS, THIS: THIS,
    num: num, fmt: fmt, money: money, short: short, esc: esc, prod: prod, ym: ym, uid: uid, costItems: costItems, readLS: readLS, writeLS: writeLS,
    deprPerRound: deprPerRound, varTotal: varTotal, fixedTotal: fixedTotal, computeSeries: computeSeries, computeAll: computeAll, previewCalc: previewCalc, bepTarget: bepTarget,
    load: load, refresh: refresh, newId: uid, samePerson: samePerson, TAMBONS: TAMBONS, tambonOf: tambonOf, safeUrl: safeUrl, safeImg: safeImg, phone4: phone4, mergeMonths: mergeMonths, save: save, renameGroup: renameGroup, uploadPhoto: uploadPhoto, history: history, mapHref: mapHref, remove: remove, flushQueue: flushQueue, rejected: rejected, clearRejected: clearRejected, adminPin: adminPin, setAdmin: setAdmin, adminCall: adminCall, adminLogin: adminLogin, nameKey: nameKey, similar: similar, findSimilar: findSimilar, queueSize: queueSize, getMe: getMe, setMe: setMe, resetDemo: resetDemo,
    db: function () { return DB; }, makeSample: makeSample, SAMPLE: SAMPLE
  };
})(window);
