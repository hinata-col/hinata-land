// 成員名單：跟留友看等網站共用同一份 Google 試算表（「成員名單」分頁，發布成 CSV）
// 改表格 → 約 5 分鐘內跟著更新。讀不到表格時回傳 null。原始版本在 hinata-col/main 的 js/members-sheet.js，兩邊請保持一致。
export const MEMBERS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQSDvDKC2SKmMhdNgmBlIl3qMy8-P0-v2ROlHl1KvpsewJmkwVKlLcoTUFAHRIakLMqpIxYgBGiFUsj/pub?gid=1262546307&single=true&output=csv';
const CACHE_KEY = 'hinata_members_sheet_v1';

// 「一期生」「十二期生」「3期生」→ 數字
const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
export function genNum(s) {
  s = String(s ?? '').trim().replace(/期生?$/, '');
  if (/^\d+$/.test(s)) return +s;
  if (!s) return 0;
  const i = s.indexOf('十');
  if (i < 0) return CN[s] || 0;
  return (i === 0 ? 1 : CN[s[0]] || 0) * 10 + (CN[s[i + 1]] || 0);
}
// 數字 → 「一期生」
export function genLabel(n) {
  const d = '〇一二三四五六七八九';
  n = Number(n) || 0;
  const zh = n < 10 ? d[n] : (n >= 20 ? d[Math.floor(n / 10)] : '') + '十' + (n % 10 ? d[n % 10] : '');
  return zh + '期生';
}

// 畢業日（台灣時間）的隔天 00:00 起算 OG；狀態寫 OG 也算
export function isGraduated(status, gradDate, now = Date.now()) {
  if (String(status).trim().toUpperCase() === 'OG') return true;
  const m = String(gradDate ?? '').trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (!m) return false;
  return now >= Date.UTC(+m[1], +m[2] - 1, +m[3] + 1) - 8 * 3600e3;
}

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 應援色（ペンライトカラー）名稱 → 顏色；表格也可以直接填 #色碼
export const PENLIGHT = {
  'パステルブルー': '#8ED8F8', 'エメラルドグリーン': '#00BFA0', 'グリーン': '#3CC85A', 'パールグリーン': '#B8EBC0', 'ライトグリーン': '#A8E05A',
  'イエロー': '#FFE135', 'オレンジ': '#FF9A2E', 'レッド': '#F2404A', 'ホワイト': '#FFFFFF', 'サクラピンク': '#FFB8D2',
  'ピンク': '#FF5FA8', 'バイオレット': '#B266E8', 'パープル': '#7A45D6', 'ブルー': '#2F6BFF'
};
const penColor = (v) => { v = String(v || '').trim(); return PENLIGHT[v] || (/^#[0-9a-f]{6}$/i.test(v) ? v : ''); };
const httpsOnly = u => (/^https:\/\//i.test(String(u).trim()) ? String(u).trim() : '');

// 把 CSV 文字轉成成員資料；格式不對回傳 null
export function membersFromCSV(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) return null;
  const head = rows[0].map(h => h.trim());
  const col = name => head.indexOf(name);
  const need = ['id', '名字', '期別', '狀態'];
  if (need.some(n => col(n) < 0)) return null;
  const get = (r, name) => { const i = col(name); return i < 0 ? '' : String(r[i] ?? '').trim(); };
  const list = [];
  const seen = new Set();
  for (const r of rows.slice(1)) {
    const id = get(r, 'id'), name = get(r, '名字'), gen = genNum(get(r, '期別'));
    if (!/^[a-z0-9_]+$/.test(id) || !name || !gen || seen.has(id)) continue;
    seen.add(id);
    const photo = httpsOnly(get(r, '公式照'));
    list.push({
      id, name, gen,
      yomi: get(r, '讀音') || name,
      graduated: isGraduated(get(r, '狀態'), get(r, '畢業日')),
      gradDate: get(r, '畢業日'),
      photo,
      dirPhoto: httpsOnly(get(r, '名鑑照片')) || photo,
      dirShow: get(r, '名鑑顯示') === '是',
      official: httpsOnly(get(r, '官網')), fc: httpsOnly(get(r, 'FC')), x: httpsOnly(get(r, 'X')),
      instagram: httpsOnly(get(r, 'Instagram')), youtube: httpsOnly(get(r, 'YouTube')), tiktok: httpsOnly(get(r, 'TikTok')),
      pen: [penColor(get(r, '應援色1')), penColor(get(r, '應援色2'))].filter(Boolean)
    });
  }
  return list.length >= 10 ? list : null; // 少於 10 人多半是表格壞了，寧可用內建名單
}

let pending = null;
// 讀表格：先試網路（最多 timeout 毫秒），失敗就用這台裝置上次讀到的版本，再不行回傳 null
export function loadMemberSheet({ timeout = 5000 } = {}) {
  return pending ||= (async () => {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), timeout);
      const r = await fetch(MEMBERS_CSV_URL, { signal: ctl.signal, cache: 'no-cache' });
      clearTimeout(to);
      if (r.ok) {
        const text = await r.text(), list = membersFromCSV(text);
        if (list) { try { localStorage.setItem(CACHE_KEY, text); } catch {} return list; }
      }
    } catch {}
    try { const c = localStorage.getItem(CACHE_KEY); if (c) return membersFromCSV(c); } catch {}
    return null;
  })();
}
