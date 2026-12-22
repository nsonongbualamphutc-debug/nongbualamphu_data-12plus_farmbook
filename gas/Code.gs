/**
 * บัญชีข้อมูลผู้ประกอบการ 12Plus+ — Google Apps Script backend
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
 * กันซ้ำ: ชื่อกลุ่มซ้ำในสินค้าเดียวกัน · โปรไฟล์ผู้ประกอบการ 1 แถวต่อกลุ่ม
 * กันเดารหัส: ผิด 5 ครั้ง ล็อก 15 นาที
 */

var DEFAULT_SHEET_ID = '1uaAq9XjyxwgLZvltwfbiY9nZUbbtwiUAjnYrAQPnbjk';

var TABLES = {
  enterprises: ['id', 'product_id', 'district', 'name', 'address', 'phone', 'processed_products', 'processing_type', 'price', 'price_unit', 'raw_source', 'highlights', 'method', 'monthly_capacity', 'certified_products', 'standards', 'sales_place', 'online_channel', 'online_link', 'problems', 'updated_by', 'updated_at'],
  farm_profile: ['id', 'farm_id', 'org_type', 'contact', 'phone', 'address', 'members', 'area_rai', 'raw_source', 'monthly_capacity', 'capacity_unit', 'method', 'standards', 'channels', 'highlights', 'online_link', 'updated_by', 'created_at', 'updated_at',
    // v1.6: พิกัด รูปกลุ่ม และค่าที่ส่งเข้าชีต enterprises ล่าสุด (JSON) ใช้ดูว่าเจ้าหน้าที่แก้ช่องไหนไปแล้ว
    'map_link', 'photo_url', 'synced', 'tambon'],
  product_lines: ['id', 'farm_id', 'name', 'processing', 'unit', 'pack_size', 'price', 'standards', 'created_at', 'updated_at',
    'item_id', 'synced'], // v1.6: แถวที่ผูกในชีต items ของระบบ 12Plus+
  assets: ['id', 'farm_id', 'name', 'price', 'life_years', 'rounds_per_year', 'created_at', 'updated_at'],
  monthly: ['id', 'farm_id', 'product_id', 'line', 'year', 'month', 'activity', 'rounds', 'rounds_detail', 'output_qty', 'unit', 'area_rai',
    'costs', 'cost_notes', 'other_costs', 'fixed_items', 'sold_qty', 'price', 'revenue', 'rev_manual', 'channels', 'forecast_qty', 'problems', 'note',
    'calc', 'reporter', 'phone', 'via', 'edits', 'created_at', 'updated_at', 'review', 'review_by', 'review_at', 'review_note', 'channel_links'],
  farm_pins: ['farm_id', 'pin_hash', 'updated_at'],
  audit_log: ['time', 'action', 'table', 'id', 'farm_id', 'reporter', 'detail']
};
var REPORTS_COLS = ['id', 'enterprise_id', 'product_id', 'period', 'year', 'month', 'item', 'quantity', 'unit', 'revenue', 'forecast_next', 'note', 'reporter', 'updated_at', 'source', 'edited_by'];
/** ช่วงทดลอง/นำเสนอ: ลบกลุ่ม (ที่ลงทะเบียนผ่านบัญชีข้อมูลผู้ประกอบการ) ได้โดยไม่ต้องใส่รหัสใด ๆ · ใช้งานจริงให้เปลี่ยนเป็น false (ต้องเป็นผู้ดูแลระบบจึงลบได้) */
var OPEN_GROUP_DELETE = true;
var SHARED = ['enterprises', 'reports', 'items']; // ชีตของระบบ 12Plus+ เดิม: ห้ามจัดรูปแบบหรือเรียงคอลัมน์ใหม่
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
    // ประวัติการแก้ไขของกลุ่มเดียว (แยกจาก bootstrap เพราะ audit_log โตไม่หยุด)
    if (e && e.parameter && e.parameter.action === 'history') return json_({ ok: true, history: history_(String(e.parameter.farm || '')) });
    var data = { products: read_('products') };
    PUBLIC.forEach(function (t) { data[t] = read_(t); });
    var pinned = {}; read_('farm_pins').forEach(function (p) { if (p.pin_hash) pinned[p.farm_id] = 1; });
    data.enterprises.forEach(function (x) { x.has_pin = !!pinned[x.id]; });
    data.monthly.forEach(function (x) { x.phone4 = phone4_(x.phone); delete x.phone; }); // ลิงก์นี้เปิดได้ทุกคน: ไม่ส่งเบอร์เต็มของผู้กรอก (ดูได้ในชีต)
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
    try { lock.waitLock(30000); } catch (busy) { throw new Error('มีคนบันทึกพร้อมกันหลายคน รอสักครู่แล้วกดบันทึกอีกครั้ง'); }
    var b = JSON.parse(e.postData.contents), t = b.table;
    if (b.action === 'admin_login') { requireAdmin_(b.admin); return json_({ ok: true, pins: pinMap_() }); }
    if (b.action === 'setpin') return json_(setPin_(b));
    if (b.action === 'merge') { requireAdmin_(b.admin); ownGroup_(b.from); return json_(merge_(b.from, b.to, b.admin_name)); }
    if (b.action === 'rename') return json_(renameGroup_(b));
    if (WRITABLE.indexOf(t) < 0) throw new Error('ไม่รู้จักตาราง ' + t);
    if (b.action === 'save') {
      var rec = b.record || {};
      var farmId = t === 'enterprises' ? rec.id : rec.farm_id;
      // กลุ่มเดิมในชีต enterprises เป็นของระบบ 12Plus+ (แก้ด้วย PIN ที่นั่น) · บัญชีข้อมูลผู้ประกอบการเพิ่มกลุ่มใหม่ได้อย่างเดียว
      if (t === 'enterprises' && exists_('enterprises', rec.id)) throw new Error('แก้ข้อมูลกลุ่มเดิมได้ที่ระบบ 12Plus+ เท่านั้น');
      if (t !== 'enterprises') checkPin_(farmId, b.pin, b.admin);
      if (t !== 'enterprises' && !exists_('enterprises', farmId)) throw new Error('ไม่พบกลุ่มนี้ในระบบ 12Plus+ (อาจถูกรวมหรือลบไปแล้ว)');
      validate_(t, rec);
      if (t === 'enterprises' && !rec.id) rec.id = nextEnterpriseId_();
      if (t === 'monthly') { // สถานะตรวจสอบ: แอดมินเท่านั้นที่ตั้งได้ · กลุ่มแก้ข้อมูลเมื่อไร กลับเป็น "รอตรวจ"
        if (!adminOk_(b.admin)) { rec.review = ''; rec.review_by = ''; rec.review_at = ''; }
        else if (rec.review) { rec.review_at = new Date().toISOString(); rec.review_by = rec.review_by || 'admin'; }
      }
      if (t === 'farm_profile') { var fp = read_('farm_profile').filter(function (x) { return x.farm_id === rec.farm_id; })[0]; if (fp) rec.id = fp.id; } // 1 กลุ่ม = 1 โปรไฟล์
      if (t === 'farm_profile') syncEnterprise_(rec);
      if (t === 'product_lines') syncItem_(rec);
      var before = t === 'monthly' && rec.id ? find_('monthly', rec.id) : null;
      var saved = upsert_(t, rec);
      var mirror = '';
      if (t === 'monthly') { // แถวใน monthly บันทึกแล้ว: ส่งยอดเข้า reports ไม่สำเร็จต้องไม่ตอบว่าบันทึกพลาด (ผู้กรอกจะกดซ้ำ)
        try { if (before && monthKey_(before) !== monthKey_(saved)) syncReport_(before); mirror = syncReport_(saved); } catch (er) { mirror = 'error'; log_('mirror_error', t, saved.id, farmId, '', String(er.message || er)); }
      }
      var who = adminOk_(b.admin) ? 'ผู้ดูแลระบบ' : (String(b.by || '') || rec.reporter || rec.updated_by || '');
      log_(before ? 'edit' : 'save', t, saved.id, farmId, who, t === 'monthly' ? JSON.stringify({ sum: rec.year + '-' + rec.month + ' ' + rec.line, ch: before ? diff_(before, saved) : null }) : '');
      return json_({ ok: true, record: saved, mirror: mirror });
    }
    if (b.action === 'delete') {
      var row = find_(t, b.id); if (!row) return json_({ ok: true });
      if (t === 'enterprises') { if (!OPEN_GROUP_DELETE) requireAdmin_(b.admin); ownGroup_(b.id); } // ลบกลุ่มได้เฉพาะแอดมิน และเฉพาะกลุ่มที่ลงทะเบียนผ่านบัญชีข้อมูลผู้ประกอบการ
      else checkPin_(row.farm_id, b.pin, b.admin);
      remove_(t, b.id);
      var purged = '';
      if (t === 'enterprises') { purged = purgeGroup_(b.id); writePin_(b.id, ''); hide_(b.id, '-'); }
      if (t === 'monthly') syncReport_(row); // คิดยอดรวมจากรายการที่เหลือ · แถวที่เจ้าหน้าที่แก้แล้ว (staff) เก็บไว้
      log_('delete', t, b.id, row.farm_id || b.id, adminOk_(b.admin) ? 'ผู้ดูแลระบบ' : String(b.by || ''), purged);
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
    // เดือนเดียวกันมีได้หลายรายการ (กลุ่มเดียวกรอกได้หลายคน) หน้าเว็บจะถามก่อนถ้าคนเดิมกรอกซ้ำ
    ['output_qty', 'sold_qty', 'price', 'revenue', 'forecast_qty'].forEach(function (k) { if (r[k] !== '' && r[k] != null && (isNaN(+r[k]) || +r[k] < 0)) throw new Error('ตัวเลขไม่ถูกต้อง: ' + k); });
    if (JSON.stringify(r.channel_links || '').length > 8000) throw new Error('ลิงก์ช่องทางยาวเกินไป');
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
/* ---------- ส่งข้อมูลกลุ่ม/ผลิตภัณฑ์เข้าชีตของระบบ 12Plus+ ----------
 * เขียนช่องหนึ่งเมื่อ (ก) ช่องนั้นว่าง หรือ (ข) ยังเป็นค่าที่บัญชีข้อมูลผู้ประกอบการเคยเขียนไว้ครั้งก่อน (เก็บใน synced)
 * ถ้าค่าในชีตไม่ใช่ทั้งสองแบบ แปลว่าเจ้าหน้าที่แก้ในระบบ 12Plus+ แล้ว → ไม่ทับ
 * ไม่แตะ: ช่องสรุป (processed_products, standards, certified_products), ผู้กรอก/ผู้แก้ (reporter_*, edited_by),
 *         ต้นทุน items.cost_* (ระบบ 12Plus+ คิดต่อรอบการผลิต บัญชีข้อมูลผู้ประกอบการคิดรายเดือน คนละแบบกัน), ช่องทาง/มาตรฐาน (รายการตัวเลือกไม่ตรงกัน) */
var ENT_SYNC = ['address', 'phone', 'raw_source', 'highlights', 'monthly_capacity', 'online_link', 'map_link', 'photo_url']; // ไม่ส่ง method: ช่องนี้ในบัญชีเปลี่ยนเป็น "ขายผลิตภัณฑ์อะไรบ้าง" แล้ว ไม่ตรงกับ "วิธีการผลิต" ของ 12Plus+
function parseJSON_(v, d) { if (v && typeof v === 'object') return v; try { return v ? JSON.parse(v) : d; } catch (e) { return d; } }
/** วาง vals ลงแถว row ของชีต table ตามกติกาด้านบน · คืน synced ใหม่ */
function syncRow_(table, row, vals, synced) {
  var sh = ss_().getSheetByName(table), head = head_(sh), cur = sh.getRange(row, 1, 1, head.length).getValues()[0], obj = {}, n = 0, out = Object.assign({}, synced);
  Object.keys(vals).forEach(function (c) {
    var i = head.indexOf(c), v = String(vals[c] == null ? '' : vals[c]).trim();
    if (i < 0 || v === '') return; // ไม่ลบค่าในชีต
    var now = String(cur[i] == null ? '' : cur[i]).trim();
    if (now === '' || (c in synced && now === String(synced[c]))) { if (now !== v) { obj[c] = v; n++; } out[c] = v; }
  });
  if (n) { if (head.indexOf('updated_at') >= 0) obj.updated_at = new Date().toISOString(); writeObj_(sh, head, obj, row); }
  return out;
}
function syncEnterprise_(rec) {
  var sh = ss_().getSheetByName('enterprises'); if (!sh) return;
  var row = rowOf_(sh, rec.farm_id); if (!row) return;
  var old = read_('farm_profile').filter(function (x) { return x.farm_id === rec.farm_id; })[0] || {};
  var vals = {}; ENT_SYNC.forEach(function (c) { if (c in rec) vals[c] = rec[c]; });
  rec.synced = JSON.stringify(syncRow_('enterprises', row, vals, parseJSON_(old.synced, {})));
}
function syncItem_(rec) {
  var sh = ss_().getSheetByName('items'); if (!sh) return;
  var old = find_('product_lines', rec.id) || {};
  if (!rec.item_id) rec.item_id = old.item_id || '';
  var synced = parseJSON_(rec.synced || old.synced, {});
  var vals = { name: rec.name, price: rec.price, price_unit: rec.unit ? 'บาท/' + rec.unit : '' };
  var row = rec.item_id ? rowOf_(sh, rec.item_id) : 0;
  if (!row) { // ยังไม่ผูก: ใช้แถวชื่อเดียวกันของกลุ่มนี้ถ้ามี ไม่อย่างนั้นสร้างแถวใหม่
    var mine = read_('items').filter(function (x) { return x.enterprise_id === rec.farm_id; });
    var same = mine.filter(function (x) { return String(x.name).trim() === String(rec.name).trim(); })[0];
    if (same) { rec.item_id = same.id; row = rowOf_(sh, same.id); }
    else {
      rec.item_id = 'I' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
      var head = head_(sh), o = { id: rec.item_id, enterprise_id: rec.farm_id, sort: String(mine.length + 1), updated_at: new Date().toISOString() };
      Object.keys(vals).forEach(function (c) { if (String(vals[c] || '') !== '') o[c] = vals[c]; });
      writeObj_(sh, head, o, 0);
      rec.synced = JSON.stringify(vals); return;
    }
  }
  rec.synced = JSON.stringify(syncRow_('items', row, vals, synced));
}
function exists_(table, id) { return !!id && !!find_(table, id); }
function remove_(table, id) {
  var sh = ss_().getSheetByName(table); if (!sh) return;
  var ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(function (r) { return String(r[0]); });
  var row = ids.indexOf(String(id)) + 1; if (row > 1) sh.deleteRow(row);
}
/** แก้ชื่อกลุ่ม/ผู้ประกอบการ (รวมกลุ่มเดิมในทำเนียบ 12Plus+) · แก้เฉพาะช่องชื่อ รหัสกลุ่มเดิม ข้อมูลเดิมจึงไม่หลุด */
function renameGroup_(b) {
  var id = String(b.farm_id || ''), name = String(b.name || '').replace(/\s+/g, ' ').trim(), e = find_('enterprises', id);
  if (!e) throw new Error('ไม่พบกลุ่มนี้ในระบบ');
  checkPin_(id, b.pin, b.admin);
  if (name.length > 150) throw new Error('ชื่อยาวเกินไป');
  validate_('enterprises', { id: id, product_id: e.product_id, name: name });
  var old = String(e.name || '');
  if (old !== name) {
    var sh = ss_().getSheetByName('enterprises');
    writeObj_(sh, head_(sh), { name: name, updated_at: new Date().toISOString() }, rowOf_(sh, id));
    log_('rename', 'enterprises', id, id, adminOk_(b.admin) ? 'ผู้ดูแลระบบ' : String(b.by || ''), old + ' → ' + name);
  }
  return { ok: true, name: name };
}
/** ลบ/รวมได้เฉพาะกลุ่มที่ลงทะเบียนผ่านบัญชีข้อมูลผู้ประกอบการ · กลุ่มของระบบ 12Plus+ มีผลิตภัณฑ์/การรับรองผูกอยู่ ต้องจัดการที่ระบบนั้น */
function ownGroup_(id) {
  var e = find_('enterprises', id);
  if (e && !/บัญชีฟาร์ม|บัญชีข้อมูลผู้ประกอบการ/.test(String(e.updated_by || ''))) throw new Error('กลุ่ม ' + id + ' เป็นกลุ่มของระบบ 12Plus+ ลบหรือรวมได้ที่ระบบนั้นเท่านั้น');
}
/** ลบกลุ่มแล้วล้างข้อมูลทั้งหมดของกลุ่มนั้น ไม่ให้แถวค้างในชีต · คืนค่าสรุปจำนวนแถวที่ลบ */
function purgeGroup_(id) {
  id = String(id); var out = [];
  [['monthly', 'farm_id'], ['farm_profile', 'farm_id'], ['product_lines', 'farm_id'], ['assets', 'farm_id'],
   ['reports', 'enterprise_id'], ['items', 'enterprise_id'], ['certs', 'enterprise_id']].forEach(function (p) {
    var n = deleteWhere_(p[0], p[1], id); if (n) out.push(p[0] + ' ' + n);
  });
  return out.join(', ');
}
function deleteWhere_(table, col, val) {
  var sh = ss_().getSheetByName(table); if (!sh || sh.getLastRow() < 2) return 0;
  var v = sh.getDataRange().getValues(), ci = v[0].indexOf(col), n = 0; if (ci < 0) return 0;
  for (var i = v.length - 1; i >= 1; i--) if (String(v[i][ci]) === val) { sh.deleteRow(i + 1); n++; } // ลบจากล่างขึ้นบน แถวจะไม่เลื่อนทับกัน
  return n;
}
function nextEnterpriseId_() {
  var n = read_('enterprises').map(function (e) { return e.id; }).concat(Object.keys(hidden_())) // ไม่ใช้รหัสของกลุ่มที่ลบ/รวมไปแล้วซ้ำ
    .filter(function (id) { return /^E\d{4}$/.test(id); }).map(function (id) { return +String(id).slice(1); }).reduce(function (a, b) { return Math.max(a, b); }, 40) + 1; // E0001–E0040 = ทำเนียบเดิม
  return 'E' + ('000' + n).slice(-4);
}

/* ส่งยอดเข้าตาราง reports ของระบบ 12Plus+ เดิม (ระบบติดตามผล/Dashboard NBLP เห็นอัตโนมัติ)
 * กลุ่มเดียวกรอกได้หลายคนต่อเดือน (หลายแถวใน monthly) แต่ใน reports มีแถวเดียวต่อ กลุ่ม + ผลิตภัณฑ์ + ปี + เดือน = ยอดรวมของทุกคน
 *  - แถวของบัญชีข้อมูลผู้ประกอบการ (id = R-<monthly id>, source = farmbook) → คำนวณยอดรวมใหม่ทุกครั้งที่เพิ่ม/แก้/ลบ
 *  - แถวที่เจ้าหน้าที่บันทึก (source = staff หรือว่าง = ข้อมูลเก่าก่อนมีระบบ PIN) → ไม่ทับ ไม่เพิ่มแถว (คืน 'staff')
 *  - แถวจากเว็บแจ้งยอดขาย / เพิ่มแบบไม่ล็อกอิน (easy, open) → ลบแถวนั้น แล้วเขียนของบัญชีข้อมูลผู้ประกอบการแทน
 * คืน 'ok' | 'staff' */
function repKey_(farm, pid, y, m, item) { return [farm, pid, +y, +m, canonItem_(pid, item)].join('|'); }
function monthKey_(r) { return repKey_(r.farm_id, r.product_id, r.year, r.month, r.line); }
function syncReport_(r) {
  var sh = ss_().getSheetByName('reports'); if (!sh) return 'ok';
  var k = monthKey_(r), rows = read_('monthly').filter(function (x) { return monthKey_(x) === k; }), ids = {};
  rows.forEach(function (x) { ids['R-' + x.id] = 1; });
  var all = read_('reports'), same = all.filter(function (x) { return x.period === 'monthly' && repKey_(x.enterprise_id, x.product_id, x.year, x.month, x.item) === k; });
  var ours = same.filter(function (x) { return x.source === 'farmbook'; }), drop = function (x) { remove_('reports', x.id); };
  var staff = same.some(function (x) { return !x.source || x.source === 'staff'; }) || all.some(function (x) { return ids[x.id] && x.source !== 'farmbook'; }); // รวมกรณีเจ้าหน้าที่เปิดแก้แถวของเราในระบบ 12Plus+ แล้ว
  if (staff || !rows.length) { ours.forEach(drop); return staff ? 'staff' : 'ok'; }
  var keep = ours.filter(function (x) { return ids[x.id]; })[0], id = keep ? keep.id : 'R-' + rows[0].id;
  same.filter(function (x) { return x.id !== id; }).forEach(drop);
  var head = head_(sh), o = sumMonth_(rows), obj = {};
  o.id = id; o.enterprise_id = r.farm_id; o.product_id = r.product_id; o.period = 'monthly'; o.year = String(r.year); o.month = String(r.month); o.item = canonItem_(r.product_id, r.line);
  o.updated_at = new Date().toISOString(); o.source = 'farmbook'; o.edited_by = '';
  REPORTS_COLS.forEach(function (c) { if (head.indexOf(c) >= 0) obj[c] = o[c]; });
  writeObj_(sh, head, obj, rowOf_(sh, id));
  return 'ok';
}
/** รวมยอดของทุกคนในเดือนเดียวกัน · จำนวนบวกเฉพาะหน่วยเดียวกัน (หน่วยที่ใช้มากสุด) · คาดการณ์นับรายการล่าสุดของแต่ละคน */
function sumMonth_(rows) {
  var units = {}, unit = '', best = 0;
  rows.forEach(function (x) { if (+x.sold_qty || +x.output_qty) units[x.unit] = (units[x.unit] || 0) + 1; });
  Object.keys(units).forEach(function (u) { if (units[u] > best) { best = units[u]; unit = u; } });
  if (!best) unit = rows[0].unit;
  var sum = function (list, c) { return list.reduce(function (s, x) { return s + (+x[c] || 0); }, 0); }, qr = rows.filter(function (x) { return x.unit === unit; });
  var uniq = function (list) { return list.map(function (s) { return String(s || '').trim(); }).filter(function (s, i, a) { return s && a.indexOf(s) === i; }); };
  var fc = {}; rows.forEach(function (x) { if (x.forecast_qty === '' || x.forecast_qty == null || x.unit !== unit) return; var p = person_(x); if (!fc[p] || String(x.created_at) >= String(fc[p].created_at)) fc[p] = x; });
  var fk = Object.keys(fc), who = uniq(rows.map(function (x) { return x.reporter; }));
  var pb = []; rows.forEach(function (x) { pb = pb.concat(parseJSON_(x.problems, [])); });
  return { quantity: sum(qr, 'sold_qty') || sum(qr, 'output_qty') || 0, unit: unit, revenue: sum(rows, 'revenue'), // ยอดที่ขาย ถ้าไม่มีการขายใช้ผลผลิต
    forecast_next: fk.length ? fk.reduce(function (s, p) { return s + (+fc[p].forecast_qty || 0); }, 0) : '',
    note: uniq(rows.map(function (x) { return x.note; })).concat(uniq(pb).join(', ')).filter(String).join(' · ').slice(0, 1000),
    reporter: who.length > 3 ? who.slice(0, 3).join(', ') + ' และอีก ' + (who.length - 3) + ' คน' : who.join(', ') };
}
function phone4_(v) { return String(v || '').replace(/\D/g, '').slice(-4); }
function person_(x) { return String(x.reporter || '').toLowerCase().replace(/^\s*(นางสาว|นาง|นาย|น\.\s*ส\.)/, '').replace(/[\s.]+/g, '') + '|' + phone4_(x.phone); }

/* ---------- ชื่อผลิตภัณฑ์ย่อย ----------
 * บัญชีข้อมูลผู้ประกอบการกับระบบ 12Plus+ สะกดชื่อผลิตภัณฑ์ย่อยต่างกัน (เช่น "กล้วยผลสด" กับ "ผลสด", "ผ้าพันคอ/ผ้าคลุมไหล่" กับ "ผ้าพันคอ/ ผ้าคลุมไหล่")
 * ถ้าไม่จับคู่ ยอดเดือนเดียวกันจากเว็บแจ้งยอดขายกับบัญชีข้อมูลผู้ประกอบการจะไม่ถูกมองว่าเป็นรายการเดียวกัน แล้วแดชบอร์ดนับยอด/ประมาณการซ้ำ
 * canonItem_ คืนชื่อตามคอลัมน์ items ของชีต products ที่ใกล้ที่สุด ถ้าไม่ใกล้พอ คืนชื่อเดิม */
var ITEM_CACHE_ = null;
function squash_(s) { return String(s || '').toLowerCase().replace(/[\s\u200b.,\-–_/()"'“”]+/g, ''); }
function splitItems_(v) { // แยกด้วยจุลภาค ยกเว้นที่อยู่ในวงเล็บ
  var out = [], cur = '', d = 0; String(v || '').split('').forEach(function (ch) { if (ch === '(') d++; if (ch === ')') d = Math.max(0, d - 1); if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; });
  out.push(cur); return out.map(function (x) { return x.trim(); }).filter(String);
}
function itemList_(pid) {
  if (!ITEM_CACHE_) { ITEM_CACHE_ = {}; read_('products').forEach(function (p) { ITEM_CACHE_[p.id] = splitItems_(p.items); }); }
  return ITEM_CACHE_[pid] || [];
}
// ชื่อที่ต่างกันมากเกินกว่าจะเดาได้: ชี้ไปที่ต้นชื่อในชีต products
var ITEM_ALIAS_ = { P07: { 'เห็ดแปรรูป': 'แปรรูป' }, P10: { 'เสื้อผ้าสำเร็จรูป': 'เสื้อผ้าและเครื่องแต่งกาย' }, P14: { 'เสื้อผ้าสำเร็จรูป': 'เสื้อผ้าและเครื่องแต่งกาย' },
  P11: { 'ต้นว่าน (ไม้กระถาง)': 'ต้นว่านอุษาลำภู', 'ดอกว่าน (ตัดดอก)': 'ดอกว่านอุษาลำภู' }, P12: { 'เครื่องสำอางจากกาแฟ': 'ผลิตภัณฑ์เครื่องสำอาง' } };
function canonItem_(pid, name) {
  var n = String(name || '').trim(), a = squash_(n); if (!a) return n;
  var al = (ITEM_ALIAS_[pid] || {})[n]; if (al) { var hit = itemList_(pid).filter(function (it) { return squash_(it).indexOf(squash_(al)) === 0; })[0]; if (hit) return hit; }
  var best = '', score = 0;
  itemList_(pid).forEach(function (it) {
    var b = squash_(it), sc;
    if (a === b) sc = 2;
    else if (Math.min(a.length, b.length) >= 4 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) sc = 1.5 - Math.abs(a.length - b.length) / 100;
    else { var g = function (s) { var o = {}; for (var i = 0; i < s.length - 1; i++) o[s.substr(i, 2)] = 1; return o; }, x = g(a), y = g(b), m = 0, t = 0;
      Object.keys(x).forEach(function (k) { t++; if (y[k]) m++; }); Object.keys(y).forEach(function (k) { if (!x[k]) t++; }); sc = t ? m / t : 0; }
    if (sc > score) { score = sc; best = it; }
  });
  return score >= 0.5 ? best : n;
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
/* ตรวจรหัสแอดมินครั้งเดียวต่อคำขอ (กันนับรหัสผิดซ้ำหลายครั้งในคำขอเดียว) */
var ADMIN_OK_ = {};
function adminOk_(pin) { if (!pin) return false; if (!(pin in ADMIN_OK_)) ADMIN_OK_[pin] = isAdmin_(pin); return ADMIN_OK_[pin]; }
function requireAdmin_(pin) { if (!isAdmin_(pin)) throw new Error('รหัสผู้ดูแลระบบไม่ถูกต้อง'); }
function checkPin_(farmId, pin, admin) {
  if (!farmId) return;
  if (adminOk_(admin)) return;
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
/* รวมกลุ่มที่ซ้ำ: ย้ายข้อมูลทุกตารางจาก from → to แล้วลบ from · เดือนเดียวกันเก็บไว้ทุกรายการ ยกเว้นคนเดิมกรอกตัวเลขเดิม (รายการเบิ้ล) */
function merge_(from, to, who) {
  from = String(from || ''); to = String(to || '');
  if (!from || !to || from === to) throw new Error('เลือกกลุ่มต้นทาง/ปลายทางให้ถูกต้อง');
  var ss = ss_(), keepKeys = {}, moved = 0, skipped = 0;
  var same_ = function (r) { return [String(r.line).trim(), +r.year, +r.month, person_(r), +r.output_qty || 0, +r.sold_qty || 0, +r.revenue || 0].join('|'); }, touched = {};
  read_('monthly').forEach(function (r) { if (r.farm_id === to) keepKeys[same_(r)] = 1; });
  var hasProfile = read_('farm_profile').some(function (r) { return r.farm_id === to; });
  ['monthly', 'product_lines', 'assets', 'farm_profile'].forEach(function (t) {
    var sh = ss.getSheetByName(t); if (!sh || sh.getLastRow() < 2) return;
    var v = sh.getDataRange().getValues(), head = v[0], fi = head.indexOf('farm_id');
    for (var i = v.length - 1; i >= 1; i--) {
      if (String(v[i][fi]) !== from) continue;
      var drop = false;
      if (t === 'monthly') { var o = {}; head.forEach(function (h, j) { o[h] = v[i][j]; }); drop = !!keepKeys[same_(o)]; if (!drop) { o.farm_id = to; touched[monthKey_(o)] = o; } }
      if (t === 'farm_profile') drop = hasProfile;
      if (drop) { sh.deleteRow(i + 1); skipped++; }
      else { sh.getRange(i + 1, fi + 1).setValue(to); moved++; }
    }
  });
  var rp = ss.getSheetByName('reports');
  if (rp && rp.getLastRow() > 1) { // แถวที่ระบบนี้ส่งไป: ลบแล้วคิดยอดรวมใหม่ · แถวของเจ้าหน้าที่/เว็บอื่น: ย้ายกลุ่ม
    var rv = rp.getDataRange().getValues(), ei = rv[0].indexOf('enterprise_id'), si = rv[0].indexOf('source');
    for (var k = rv.length - 1; k >= 1; k--) if (String(rv[k][ei]) === from) { if (si >= 0 && rv[k][si] === 'farmbook') rp.deleteRow(k + 1); else rp.getRange(k + 1, ei + 1).setValue(to); }
  }
  Object.keys(touched).forEach(function (x) { syncReport_(touched[x]); });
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
/* ช่องที่เปลี่ยน: { field: [เดิม, ใหม่] } · costs แยกรายช่องเป็น "costs.s1" · ไม่เก็บเบอร์โทรและช่องที่ระบบคำนวณเอง */
var DIFF_SKIP = ['id', 'phone', 'calc', 'edits', 'created_at', 'updated_at', 'review', 'review_by', 'review_at', 'review_note', 'via', 'rev_manual', 'cost_notes', 'rounds_detail'];
function diff_(a, b) {
  var out = {}, norm = function (v) { if (v == null) return ''; if (typeof v === 'object') return JSON.stringify(v); return String(v).trim(); };
  Object.keys(b).forEach(function (k) {
    if (DIFF_SKIP.indexOf(k) >= 0) return;
    if (k === 'costs') {
      var x = parseJSON_(a[k], {}), y = parseJSON_(b[k], {});
      Object.keys(Object.assign({}, x, y)).forEach(function (c) { if (norm(x[c]) !== norm(y[c])) out['costs.' + c] = [norm(x[c]), norm(y[c])]; });
      return;
    }
    if (norm(a[k]) !== norm(b[k])) out[k] = [norm(a[k]), norm(b[k])];
  });
  return out;
}
function history_(farm) {
  if (!farm) return [];
  return read_('audit_log').filter(function (r) { return String(r.farm_id) === farm && r.table === 'monthly'; })
    .slice(-300).map(function (r) { return { time: r.time, action: r.action, id: r.id, who: r.reporter, detail: parseJSON_(r.detail, { sum: r.detail }) }; });
}
function log_(action, table, id, farm, who, detail) {
  var sh = ss_().getSheetByName('audit_log'); if (sh) sh.appendRow([new Date().toISOString(), action, table, id, farm || '', who || '', detail || '']);
}
