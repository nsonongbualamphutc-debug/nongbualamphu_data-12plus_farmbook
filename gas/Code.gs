/**
 * บัญชีฟาร์ม 12Plus+ — Google Apps Script backend
 * ใช้ Google Sheet ตัวเดียวกับระบบ 12Plus+ เดิม (อ่าน products / enterprises, เขียน reports ให้ระบบติดตามผลเห็นยอดด้วย)
 *
 * ติดตั้ง (ดูรายละเอียดใน README.md หัวข้อ "เชื่อมกับ Google Sheet 12Plus+")
 * 1. script.google.com → โปรเจกต์ใหม่ (แบบแยก ไม่ต้องผูกกับชีต) ด้วยบัญชีเจ้าของชีต 12Plus+ → วางไฟล์นี้
 *    โปรเจกต์แยกจะใช้ DEFAULT_SHEET_ID ด้านล่างเอง (หรือตั้ง Script property SHEET_ID)
 * 2. ตั้งค่าโปรเจกต์ → พร็อพเพอร์ตี้ของสคริปต์ → ADMIN_PIN = รหัสผู้ดูแล (ตัวเลข 6 หลัก ห้ามใส่ในโค้ด)
 *    ถ้าไม่ตั้ง หน้า admin.html จะใช้ไม่ได้ (ปิดไว้ก่อนเพื่อความปลอดภัย)
 * 3. Run ฟังก์ชัน setup ครั้งเดียว (สร้างชีต farm_profile, product_lines, assets, monthly, farm_pins, audit_log
 *    ไม่แตะคอลัมน์ของชีต enterprises / reports ของระบบเดิม)
 * 4. Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone → คัดลอก URL (/exec)
 *    ไปใส่ GAS_URL บนสุดของ assets/js/core.js
 * 5. แอดมินเข้าหน้า admin.html: พิมพ์ QR Code แจกกลุ่ม · ตั้ง/รีเซ็ตรหัสกลุ่ม · ตรวจและรวมกลุ่มที่ซ้ำ
 *
 * อยู่ร่วมกับระบบ 12Plus+ เดิม (v1.5)
 * - เขียนทุกชีตโดยจับคอลัมน์ "ตามชื่อหัวคอลัมน์" ไม่ใช่ตามลำดับ (ชีต enterprises/reports ของระบบเดิมมีคอลัมน์มากกว่า)
 * - เพิ่มกลุ่มใหม่ได้ แต่แก้ข้อมูลกลุ่มเดิมในชีต enterprises ไม่ได้ (ต้องแก้ในระบบ 12Plus+ ที่มี PIN)
 * - ยอดรายเดือนส่งเข้า reports พร้อม source = farmbook · ถ้าเดือนนั้นเจ้าหน้าที่บันทึกไว้แล้ว (source = staff) จะไม่ทับ
 *   ถ้าเป็นยอดจากเว็บแจ้งยอดขาย/เพิ่มแบบไม่ล็อกอิน (easy/open) ของกลุ่ม+สินค้า+เดือนเดียวกัน จะแทนที่ เพื่อไม่ให้นับซ้ำ
 *
 * กันซ้ำ: ชื่อกลุ่มซ้ำในสินค้าเดียวกัน · รายงานเดือนซ้ำ (กลุ่ม+ผลิตภัณฑ์+ปี+เดือน) · โปรไฟล์ฟาร์ม 1 แถวต่อกลุ่ม
 * กันเดารหัส: ผิด 5 ครั้ง ล็อก 15 นาที
 */

var DEFAULT_SHEET_ID = '1uaAq9XjyxwgLZvltwfbiY9nZUbbtwiUAjnYrAQPnbjk';

var TABLES = {
  enterprises: ['id', 'product_id', 'district', 'name', 'address', 'phone', 'processed_products', 'processing_type', 'price', 'price_unit', 'raw_source', 'highlights', 'method', 'monthly_capacity', 'certified_products', 'standards', 'sales_place', 'online_channel', 'online_link', 'problems', 'updated_by', 'updated_at'],
  farm_profile: ['id', 'farm_id', 'org_type', 'contact', 'phone', 'address', 'members', 'area_rai', 'raw_source', 'monthly_capacity', 'capacity_unit', 'method', 'standards', 'channels', 'highlights', 'online_link', 'updated_by', 'created_at', 'updated_at'],
  product_lines: ['id', 'farm_id', 'name', 'processing', 'unit', 'pack_size', 'price', 'standards', 'created_at', 'updated_at'],
  assets: ['id', 'farm_id', 'name', 'price', 'life_years', 'rounds_per_year', 'created_at', 'updated_at'],
  monthly: ['id', 'farm_id', 'product_id', 'line', 'year', 'month', 'activity', 'rounds', 'rounds_detail', 'output_qty', 'unit', 'area_rai',
    'costs', 'cost_notes', 'other_costs', 'fixed_items', 'sold_qty', 'price', 'revenue', 'rev_manual', 'channels', 'forecast_qty', 'problems', 'note',
    'calc', 'reporter', 'phone', 'via', 'edits', 'created_at', 'updated_at', 'review', 'review_by', 'review_at', 'review_note'],
  farm_pins: ['farm_id', 'pin_hash', 'updated_at'],
  audit_log: ['time', 'action', 'table', 'id', 'farm_id', 'reporter', 'detail']
};
var REPORTS_COLS = ['id', 'enterprise_id', 'product_id', 'period', 'year', 'month', 'item', 'quantity', 'unit', 'revenue', 'forecast_next', 'note', 'reporter', 'updated_at', 'source', 'edited_by'];
var SHARED = ['enterprises', 'reports']; // ชีตของระบบ 12Plus+ เดิม: ห้ามจัดรูปแบบหรือเรียงคอลัมน์ใหม่
var PUBLIC = ['enterprises', 'farm_profile', 'product_lines', 'assets', 'monthly'];
var WRITABLE = ['enterprises', 'farm_profile', 'product_lines', 'assets', 'monthly'];

function ss_() { var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID'); return id ? SpreadsheetApp.openById(id) : (SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(DEFAULT_SHEET_ID)); }

function setup() {
  var ss = ss_();
  Object.keys(TABLES).forEach(function (name) {
    if (SHARED.indexOf(name) >= 0) return; // ชีตของระบบเดิม: ไม่สร้าง ไม่เติมคอลัมน์ ไม่จัดรูปแบบ
    var sh = ss.getSheetByName(name), fresh = !sh;
    if (!sh) sh = ss.insertSheet(name);
    if (fresh || sh.getLastRow() === 0) { sh.getRange('A:AZ').setNumberFormat('@'); sh.setFrozenRows(1); } // เก็บเป็นข้อความ กันชีตแปลงวันที่/ตัวเลขเอง
    ensureCols_(sh, TABLES[name]);
  });
  var pins = ss.getSheetByName('farm_pins'); if (pins) pins.hideSheet();
  var pr = PropertiesService.getScriptProperties();
  if (!pr.getProperty('PEPPER')) pr.setProperty('PEPPER', Utilities.getUuid() + Utilities.getUuid());
}

/* ---------- เขียนชีตแบบจับคอลัมน์ตามชื่อ ---------- */
function head_(sh) { return sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : []; }
/** เติมหัวคอลัมน์ที่ยังไม่มีต่อท้าย คืนหัวคอลัมน์ทั้งหมด */
function ensureCols_(sh, cols) {
  var head = head_(sh), missing = cols.filter(function (c) { return head.indexOf(c) < 0; });
  if (missing.length) {
    var start = head.length + 1;
    if (sh.getMaxColumns() < start + missing.length - 1) sh.insertColumnsAfter(sh.getMaxColumns(), start + missing.length - 1 - sh.getMaxColumns());
    sh.getRange(1, start, 1, missing.length).setValues([missing]).setFontWeight('bold');
    head = head.concat(missing);
  }
  return head;
}
/** หาแถวของ id (เลขแถวในชีต) หรือ 0 */
function rowOf_(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  var ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
/** เขียน obj ลงแถว row (0 = แถวใหม่) · คอลัมน์ที่ obj ไม่มี เก็บค่าเดิมไว้ */
function writeObj_(sh, head, obj, row) {
  var old = row ? sh.getRange(row, 1, 1, head.length).getValues()[0] : [];
  var line = head.map(function (c, i) {
    if (!(c in obj) || obj[c] === undefined) return row ? old[i] : '';
    var v = obj[c]; if (v == null) return ''; if (typeof v === 'object') return JSON.stringify(v); return String(v);
  });
  if (!row) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, head.length).setNumberFormat('@').setValues([line]);
  var out = {}; head.forEach(function (c, i) { out[c] = line[i]; }); return out;
}

function read_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var v = sh.getDataRange().getValues(), head = v.shift();
  return v.filter(function (r) { return r[0] !== ''; }).map(function (r) { var o = {}; head.forEach(function (h, i) { o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; }); return o; });
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  try {
    var data = { products: read_('products') };
    PUBLIC.forEach(function (t) { data[t] = read_(t); });
    var pinned = {}; read_('farm_pins').forEach(function (p) { if (p.pin_hash) pinned[p.farm_id] = 1; });
    data.enterprises.forEach(function (x) { x.has_pin = !!pinned[x.id]; });
    data.hidden = hidden_(); // กลุ่มที่ถูกรวม/ลบ (ให้หน้าเว็บไม่เติมจากทำเนียบเดิมซ้ำ)
    data.pins = pinned;
    var out = { ok: true, data: data };
    var cb = e && e.parameter && e.parameter.callback;
    if (cb && /^[\w.$]+$/.test(cb)) return ContentService.createTextOutput(cb + '(' + JSON.stringify(out) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
    return json_(out);
  } catch (err) { return json_({ ok: false, error: String(err.message || err) }); }
}

/** POST (text/plain JSON): {action, table, record|id, pin, admin}
 *  save | delete · admin_login · setpin {farm_id,new_pin} · merge {from,to} */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var b = JSON.parse(e.postData.contents), t = b.table;
    if (b.action === 'admin_login') { requireAdmin_(b.admin); return json_({ ok: true, pins: pinMap_() }); }
    if (b.action === 'setpin') return json_(setPin_(b));
    if (b.action === 'merge') { requireAdmin_(b.admin); ownGroup_(b.from); return json_(merge_(b.from, b.to, b.admin_name)); }
    if (WRITABLE.indexOf(t) < 0) throw new Error('ไม่รู้จักตาราง ' + t);
    if (b.action === 'save') {
      var rec = b.record || {};
      var farmId = t === 'enterprises' ? rec.id : rec.farm_id;
      // กลุ่มเดิมในชีต enterprises เป็นของระบบ 12Plus+ (แก้ด้วย PIN ที่นั่น) · บัญชีฟาร์มเพิ่มกลุ่มใหม่ได้อย่างเดียว
      if (t === 'enterprises' && exists_('enterprises', rec.id)) throw new Error('แก้ข้อมูลกลุ่มเดิมได้ที่ระบบ 12Plus+ เท่านั้น');
      if (t !== 'enterprises') checkPin_(farmId, b.pin, b.admin);
      if (t !== 'enterprises' && !exists_('enterprises', farmId)) throw new Error('ไม่พบกลุ่มนี้ในระบบ 12Plus+ (อาจถูกรวมหรือลบไปแล้ว)');
      validate_(t, rec);
      if (t === 'enterprises' && !rec.id) rec.id = nextEnterpriseId_();
      if (t === 'monthly') { // สถานะตรวจสอบ: แอดมินเท่านั้นที่ตั้งได้ · กลุ่มแก้ข้อมูลเมื่อไร กลับเป็น "รอตรวจ"
        if (!(b.admin && isAdmin_(b.admin))) { rec.review = ''; rec.review_by = ''; rec.review_at = ''; }
        else if (rec.review) { rec.review_at = new Date().toISOString(); rec.review_by = rec.review_by || 'admin'; }
      }
      if (t === 'farm_profile') { var fp = read_('farm_profile').filter(function (x) { return x.farm_id === rec.farm_id; })[0]; if (fp) rec.id = fp.id; } // 1 กลุ่ม = 1 โปรไฟล์
      var saved = upsert_(t, rec);
      var mirror = t === 'monthly' ? mirrorReport_(rec) : '';
      log_('save', t, saved.id, farmId, rec.reporter || rec.updated_by || '', t === 'monthly' ? rec.year + '-' + rec.month + ' ' + rec.line : '');
      return json_({ ok: true, record: saved, mirror: mirror });
    }
    if (b.action === 'delete') {
      var row = find_(t, b.id); if (!row) return json_({ ok: true });
      if (t === 'enterprises') { requireAdmin_(b.admin); ownGroup_(b.id); } // ลบกลุ่มได้เฉพาะแอดมิน และเฉพาะกลุ่มที่ลงทะเบียนผ่านบัญชีฟาร์ม
      else checkPin_(row.farm_id, b.pin, b.admin);
      remove_(t, b.id);
      if (t === 'enterprises') { writePin_(b.id, ''); hide_(b.id, '-'); }
      if (t === 'monthly') { var own = find_('reports', 'R-' + b.id); if (own && own.source === 'farmbook') remove_('reports', own.id); } // เจ้าหน้าที่แก้แล้ว (staff) เก็บไว้
      log_('delete', t, b.id, row.farm_id || b.id, '', '');
      return json_({ ok: true });
    }
    throw new Error('ไม่รู้จักคำสั่ง ' + b.action);
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally { lock.releaseLock(); }
}

function validate_(t, r) {
  if (t === 'monthly') {
    if (!r.farm_id || !r.line || !r.year || !r.month) throw new Error('ข้อมูลไม่ครบ (กลุ่ม สินค้า ปี เดือน)');
    if (+r.month < 1 || +r.month > 12) throw new Error('เดือนไม่ถูกต้อง');
    var dup = read_('monthly').filter(function (x) { return x.id !== r.id && x.farm_id === r.farm_id && String(x.line).trim() === String(r.line).trim() && +x.year === +r.year && +x.month === +r.month; })[0];
    if (dup) throw new Error('เดือนนี้กรอกไว้แล้ว ให้แก้ไขรายการเดิมแทน');
    ['output_qty', 'sold_qty', 'price', 'revenue', 'forecast_qty'].forEach(function (k) { if (r[k] !== '' && r[k] != null && (isNaN(+r[k]) || +r[k] < 0)) throw new Error('ตัวเลขไม่ถูกต้อง: ' + k); });
    // ต้นทุนติดลบทำให้กำไรเพี้ยน: ไม่รับ
    var costs = r.costs || {}; if (typeof costs === 'string') { try { costs = JSON.parse(costs || '{}'); } catch (e) { costs = {}; } }
    var others = r.other_costs || []; if (typeof others === 'string') { try { others = JSON.parse(others || '[]'); } catch (e) { others = []; } }
    var amounts = Object.keys(costs).map(function (k) { return costs[k]; }).concat(others.map(function (o) { return o && o.amount; }));
    if (amounts.some(function (v) { return v !== '' && v != null && (isNaN(+v) || +v < 0); })) throw new Error('ค่าใช้จ่ายต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป');
  }
  if (t === 'enterprises') {
    if (!String(r.name || '').trim()) throw new Error('ต้องมีชื่อกลุ่ม');
    var k = nameKey_(r.name), same = read_('enterprises').filter(function (x) { return String(x.id) !== String(r.id) && x.product_id === r.product_id && nameKey_(x.name) === k; })[0];
    if (same) throw new Error('มีกลุ่มชื่อนี้ในระบบแล้ว (' + same.id + ') กรุณาเลือกจากรายชื่อ');
  }
  if (t === 'assets' && !(+r.price > 0 && +r.life_years > 0 && +r.rounds_per_year > 0)) throw new Error('ข้อมูลเครื่องมือไม่ครบ');
}

function upsert_(table, rec) {
  var ss = ss_(), sh = ss.getSheetByName(table), cols = TABLES[table];
  if (!sh) { sh = ss.insertSheet(table); sh.getRange('A:AZ').setNumberFormat('@'); sh.setFrozenRows(1); }
  var head = SHARED.indexOf(table) >= 0 ? head_(sh) : ensureCols_(sh, cols); // ชีตของระบบเดิม: ใช้หัวคอลัมน์ที่มีอยู่ ไม่เติมเพิ่ม
  rec.updated_at = new Date().toISOString(); if (!rec.created_at && cols.indexOf('created_at') >= 0) rec.created_at = rec.updated_at;
  if (!rec.id) rec.id = table.charAt(0).toUpperCase() + Utilities.getUuid().slice(0, 8);
  var obj = {}; cols.forEach(function (c) { if (c in rec) obj[c] = rec[c]; }); // เขียนเฉพาะคอลัมน์ของตารางนี้
  return writeObj_(sh, head, obj, rowOf_(sh, rec.id));
}
function find_(table, id) { return read_(table).filter(function (r) { return String(r.id) === String(id); })[0]; }
function exists_(table, id) { return !!id && !!find_(table, id); }
function remove_(table, id) {
  var sh = ss_().getSheetByName(table); if (!sh) return;
  var ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(function (r) { return String(r[0]); });
  var row = ids.indexOf(String(id)) + 1; if (row > 1) sh.deleteRow(row);
}
/** ลบ/รวมได้เฉพาะกลุ่มที่ลงทะเบียนผ่านบัญชีฟาร์ม · กลุ่มของระบบ 12Plus+ มีผลิตภัณฑ์/การรับรองผูกอยู่ ต้องจัดการที่ระบบนั้น */
function ownGroup_(id) {
  var e = find_('enterprises', id);
  if (e && String(e.updated_by || '').indexOf('บัญชีฟาร์ม') < 0) throw new Error('กลุ่ม ' + id + ' เป็นกลุ่มของระบบ 12Plus+ ลบหรือรวมได้ที่ระบบนั้นเท่านั้น');
}
function nextEnterpriseId_() {
  var n = read_('enterprises').filter(function (e) { return /^E\d{4}$/.test(e.id); }).map(function (e) { return +String(e.id).slice(1); }).reduce(function (a, b) { return Math.max(a, b); }, 40) + 1; // E0001–E0040 = ทำเนียบเดิม
  return 'E' + ('000' + n).slice(-4);
}

/* ส่งยอดเข้าตาราง reports ของระบบ 12Plus+ เดิม (ระบบติดตามผล/Dashboard NBLP เห็นอัตโนมัติ) */
/* กติกากันนับซ้ำ (กลุ่ม + ผลิตภัณฑ์ + ปี + เดือน เดียวกัน):
 *  - แถวของบัญชีฟาร์มเอง (id = R-<monthly id>) → อัปเดต
 *  - แถวที่เจ้าหน้าที่บันทึก (source = staff หรือว่าง = ข้อมูลเก่าก่อนมีระบบ PIN) → ไม่ทับ ไม่เพิ่มแถว (คืน 'staff')
 *  - แถวจากเว็บแจ้งยอดขาย / เพิ่มแบบไม่ล็อกอิน / บัญชีฟาร์มรายการอื่น (easy, open, farmbook) → ลบแถวนั้น แล้วเขียนของบัญชีฟาร์มแทน
 * คืน 'ok' | 'staff' */
function mirrorReport_(r) {
  var sh = ss_().getSheetByName('reports'); if (!sh) return 'ok';
  var head = head_(sh), id = 'R-' + r.id;
  var qty = +r.sold_qty || +r.output_qty || 0; // ยอดที่ขาย ถ้าไม่มีการขายใช้ผลผลิต
  var o = { id: id, enterprise_id: r.farm_id, product_id: r.product_id, period: 'monthly', year: String(r.year), month: String(r.month), item: r.line, quantity: qty, unit: r.unit,
    revenue: +r.revenue || 0, forecast_next: r.forecast_qty, note: [r.note, (r.problems || []).join(', ')].filter(String).join(' · '), reporter: r.reporter,
    updated_at: new Date().toISOString(), source: 'farmbook', edited_by: '' };
  var key = function (x) { return [x.enterprise_id, x.product_id, +x.year, +x.month, String(x.item || '').trim()].join('|'); }, k = key(o);
  var all = read_('reports'), mine = all.filter(function (x) { return x.id === id; })[0];
  if (mine && mine.source && mine.source !== 'farmbook') return 'staff'; // เจ้าหน้าที่เปิดแก้แถวนี้ในระบบ 12Plus+ แล้ว: ไม่ทับ
  var same = all.filter(function (x) { return x.period === 'monthly' && x.id !== id && key(x) === k; });
  if (same.some(function (x) { return !x.source || x.source === 'staff'; })) { remove_('reports', id); return 'staff'; }
  same.forEach(function (x) { remove_('reports', x.id); });
  var obj = {}; REPORTS_COLS.forEach(function (c) { if (head.indexOf(c) >= 0) obj[c] = o[c]; });
  writeObj_(sh, head, obj, rowOf_(sh, id));
  return 'ok';
}

/* รหัสกลุ่ม: เก็บเฉพาะค่า SHA-256 (มี pepper ใน Script properties) */
function hash_(pin) {
  var pep = PropertiesService.getScriptProperties().getProperty('PEPPER') || '';
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, pep + ':' + String(pin)).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
/* กันเดารหัส: ผิดเกิน 5 ครั้งใน 15 นาที → ล็อก */
function guard_(key) { var c = CacheService.getScriptCache(), n = +(c.get('f:' + key) || 0); if (n >= 5) throw new Error('ใส่รหัสผิดหลายครั้ง ระบบล็อกชั่วคราว 15 นาที'); return c; }
function fail_(key) { var c = CacheService.getScriptCache(), n = +(c.get('f:' + key) || 0) + 1; c.put('f:' + key, String(n), 900); }
function isAdmin_(pin) {
  if (!pin) return false;
  guard_('admin');
  // รหัสแอดมินอยู่ใน Script properties ชื่อ ADMIN_PIN เท่านั้น (ไม่มีค่าตั้งต้นในโค้ด เพราะ repo เป็นสาธารณะ) · ไม่ได้ตั้ง = ไม่มีใครเป็นแอดมินได้
  var a = String(PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '').trim();
  if (a.length >= 4 && String(pin).trim() === a) return true;
  fail_('admin'); return false;
}
function requireAdmin_(pin) { if (!isAdmin_(pin)) throw new Error('รหัสผู้ดูแลระบบไม่ถูกต้อง'); }
function checkPin_(farmId, pin, admin) {
  if (!farmId) return;
  if (admin && isAdmin_(admin)) return;
  var p = read_('farm_pins').filter(function (x) { return x.farm_id === farmId; })[0];
  if (!p || !p.pin_hash) return;
  guard_('pin:' + farmId);
  if (hash_(pin || '') !== p.pin_hash) { fail_('pin:' + farmId); throw new Error('รหัสกลุ่ม (PIN) ไม่ถูกต้อง'); }
}
function pinMap_() { var o = {}; read_('farm_pins').forEach(function (p) { if (p.pin_hash) o[p.farm_id] = true; }); return o; }
/* ตั้ง/เปลี่ยน/ล้างรหัสกลุ่ม: แอดมิน หรือกลุ่มเอง (ต้องใส่รหัสเดิมถ้ามี) */
function setPin_(b) {
  var id = String(b.farm_id || ''), np = String(b.new_pin == null ? '' : b.new_pin).trim();
  if (!id) throw new Error('ไม่ระบุกลุ่ม');
  if (np && !/^\d{4,6}$/.test(np)) throw new Error('รหัสกลุ่มต้องเป็นตัวเลข 4–6 หลัก');
  checkPin_(id, b.pin, b.admin);
  if (!np && !isAdmin_(b.admin)) throw new Error('การยกเลิกรหัสต้องทำโดยผู้ดูแลระบบ');
  writePin_(id, np);
  log_('setpin', 'farm_pins', id, id, b.admin ? 'admin' : (b.reporter || ''), np ? 'set' : 'clear');
  return { ok: true, has_pin: !!np };
}
function writePin_(id, pin) {
  var sh = ss_().getSheetByName('farm_pins');
  var ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(function (r) { return String(r[0]); });
  var row = ids.indexOf(id) + 1, line = [id, pin ? hash_(pin) : '', new Date().toISOString()];
  if (row > 1) sh.getRange(row, 1, 1, 3).setValues([line]); else sh.appendRow(line);
}
/* รวมกลุ่มที่ซ้ำ: ย้ายข้อมูลทุกตารางจาก from → to แล้วลบ from (เดือนที่ชนกัน เก็บของ to ไว้) */
function merge_(from, to, who) {
  from = String(from || ''); to = String(to || '');
  if (!from || !to || from === to) throw new Error('เลือกกลุ่มต้นทาง/ปลายทางให้ถูกต้อง');
  var ss = ss_(), keepKeys = {}, moved = 0, skipped = 0;
  read_('monthly').forEach(function (r) { if (r.farm_id === to) keepKeys[String(r.line).trim() + '|' + r.year + '|' + r.month] = 1; });
  var hasProfile = read_('farm_profile').some(function (r) { return r.farm_id === to; });
  ['monthly', 'product_lines', 'assets', 'farm_profile'].forEach(function (t) {
    var sh = ss.getSheetByName(t); if (!sh || sh.getLastRow() < 2) return;
    var v = sh.getDataRange().getValues(), head = v[0], fi = head.indexOf('farm_id');
    for (var i = v.length - 1; i >= 1; i--) {
      if (String(v[i][fi]) !== from) continue;
      var drop = false;
      if (t === 'monthly') { var o = {}; head.forEach(function (h, j) { o[h] = v[i][j]; }); drop = !!keepKeys[String(o.line).trim() + '|' + o.year + '|' + o.month]; }
      if (t === 'farm_profile') drop = hasProfile;
      if (drop) { sh.deleteRow(i + 1); if (t === 'monthly') remove_('reports', 'R-' + v[i][0]); skipped++; }
      else { sh.getRange(i + 1, fi + 1).setValue(to); moved++; }
    }
  });
  var rp = ss.getSheetByName('reports');
  if (rp && rp.getLastRow() > 1) { var rv = rp.getDataRange().getValues(), ei = rv[0].indexOf('enterprise_id'); for (var k = 1; k < rv.length; k++) if (String(rv[k][ei]) === from) rp.getRange(k + 1, ei + 1).setValue(to); }
  remove_('enterprises', from); writePin_(from, ''); hide_(from, to);
  log_('merge', 'enterprises', from, to, who || 'admin', 'moved ' + moved + ', skipped ' + skipped);
  return { ok: true, moved: moved, skipped: skipped };
}
function hidden_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('HIDDEN_ENT') || '{}'); } catch (e) { return {}; } }
function hide_(id, to) { var h = hidden_(); h[id] = to || '-'; PropertiesService.getScriptProperties().setProperty('HIDDEN_ENT', JSON.stringify(h)); }
function nameKey_(s) { return String(s || '').toLowerCase().replace(/^(วิสาหกิจชุมชน|วิสาหกิจ|กลุ่ม|นางสาว|นาง|นาย|น\.ส\.)\s*/g, '').replace(/วิสาหกิจชุมชน|กลุ่ม|บ้าน|หมู่ที่|หมู่|ตำบล|ต\.|อ\.|[\s.,\-–()"'“”]/g, ''); }
function adminSetPin() {
  var FARM_ID = '', PIN = ''; // ← ใส่รหัสกลุ่ม (เช่น E0001) และ PIN 4–6 หลัก แล้วกด Run · ลบค่าออกหลังใช้ อย่า commit ค่าจริง (หรือใช้หน้า admin.html)
  if (!FARM_ID) throw new Error('ใส่ FARM_ID ก่อนกด Run');
  if (PIN && !/^\d{4,6}$/.test(PIN)) throw new Error('PIN ต้องเป็นตัวเลข 4–6 หลัก');
  writePin_(FARM_ID, PIN);
}
function log_(action, table, id, farm, who, detail) {
  var sh = ss_().getSheetByName('audit_log'); if (sh) sh.appendRow([new Date().toISOString(), action, table, id, farm || '', who || '', detail || '']);
}
