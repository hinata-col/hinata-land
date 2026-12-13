// 我的護照：護照照片頁（本命、在意成員、陪伴天數、流水號）＋編輯本命＋存成圖片
// 成員資料讀共用的成員名單試算表（members-sheet.js）
import { S, onChange, esc, $, toast, saveOshi, claimPassport, todayStr, openLogin } from './app.js';
import { loadMemberSheet, genLabel } from './members-sheet.js';

let members = null; // null＝讀取中、[]＝讀不到
let byId = {};
const sheetP = loadMemberSheet().then((l) => { members = l || []; byId = Object.fromEntries(members.map((m) => [m.id, m])); });

const days = (d) => Math.max(1, Math.floor((Date.parse(todayStr()) - Date.parse(d)) / 864e5) + 1);
const dot = (d) => String(d || '').replace(/-/g, '.');
const noText = () => (S.pno ? String(S.pno).padStart(6, '0') : '');
const oshiList = () => Object.keys(S.oshi.map).filter((id) => byId[id]).sort((a, b) => S.oshi.map[a].localeCompare(S.oshi.map[b]));
const watchList = () => Object.keys(S.oshi.watch).filter((id) => byId[id]);
const romaji = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function mrz() {
  const nick = romaji(S.nick) || 'OHISAMA';
  const top = byId[oshiList()[0]];
  const name = top ? top.id.toUpperCase().replace(/_/g, '<') : 'HINATAZAKA';
  const l1 = ('P<HINATALAND<<' + nick + '<'.repeat(40)).slice(0, 36);
  const l2 = ((noText() || '000000') + '<JPN<' + (S.pAt || todayStr()).replace(/-/g, '') + '<<' + name + '<'.repeat(40)).slice(0, 36);
  return [l1, l2];
}
// 本命的應援色：[第一色, 第二色]；沒填就回傳 null（用網站原本的藍黃）
const pens = (m) => (m && m.pen && m.pen.length ? [m.pen[0], m.pen[1] || m.pen[0]] : null);
const HAIR = 'rgba(31,42,90,.32)';
const av = (m, cls, style) => '<span class="' + cls + '" data-i="' + esc(m.name.slice(0, 1)) + '"' + (style ? ' style="' + style + '"' : '') + '>' + (m.photo ? '<img src="' + esc(m.photo) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</span>';
const ring2 = (pc) => 'border-color:' + pc[0] + ';box-shadow:0 0 0 1px ' + HAIR + ',0 0 0 5px ' + pc[1] + ',0 0 0 6px ' + HAIR;
const WAVE = '<svg class="idp-wave" viewBox="0 0 400 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 C40 0 80 12 120 6 C160 0 200 12 240 6 C280 0 320 12 360 6 C380 3 392 4 400 6 V12 H0 Z" fill="#FFFFFF"/></svg>';
const SUN = '<svg class="idp-sun" width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><g stroke="#F5A623" stroke-width="3.4" stroke-linecap="round"><path d="M20 2.5v5M20 32.5v5M2.5 20h5M32.5 20h5M7.6 7.6l3.5 3.5M28.9 28.9l3.5 3.5M7.6 32.4l3.5-3.5M28.9 11.1l3.5-3.5"/></g><circle cx="20" cy="20" r="8.8" fill="#FFD23F" stroke="#F5A623" stroke-width="2.4"/><circle cx="17.2" cy="17.2" r="2.4" fill="#FFF4C2"/></svg>';

export function renderPassCard() {
  const box = $('#idpass'); if (!box) { return; }
  if (!S.ready || members === null) { box.innerHTML = '<div class="idp idp-load"><p>護照準備中…</p></div>'; return; }
  if (!S.isAnon && !S.pno) { claimPassport(); }
  const os = oshiList(), ws = watchList(), top = byId[os[0]];
  const [m1, m2] = mrz();
  const empty = !os.length && !ws.length;
  box.innerHTML = '<div class="idp-o"><div class="idp"><div class="idp-bg"></div><div class="idp-gold"></div>'
    + '<div class="idp-hd">' + SUN + '<div><b class="hd">日向坂樂園 PASSPORT</b><br><small>HINATA LAND · パスポート</small></div>'
    + '<div class="idp-no"><small>護照號碼 No.</small>' + (S.pno ? '<b>' + noText() + '</b>' : (S.isAnon ? '<button type="button" class="idp-get" data-pp="login">登入後發號</button>' : '<b class="idp-wait">發號中…</b>')) + '</div>' + WAVE + '</div>'
    + '<div class="idp-body"><div class="idp-ph"' + (pens(top) ? ' style="border-color:' + pens(top)[0] + ';box-shadow:0 0 0 1px ' + HAIR + ',4px 4px 0 ' + pens(top)[1] + ',4px 4px 0 1px ' + HAIR + '"' : '') + '>' + (top ? av(top, 'idp-img') + '<i class="idp-rb">本命</i>' : '<span class="idp-none">選一位<br>本命吧</span>') + '</div>'
    + '<div class="idp-f"><div><small>姓名 / NAME</small><b class="hd">' + esc(S.nick) + '</b></div>'
    + '<div><small>發照日 / DATE OF ISSUE</small><b>' + (S.pAt ? dot(S.pAt) : (S.isAnon ? '登入後發照' : '—')) + '</b></div>'
    + '<div><small>入園身分 / TYPE</small><b>おひさま</b></div></div>'
    + (S.pAt ? '<div class="idp-stamp" aria-hidden="true"><em>★ ★ ★</em><small>WELCOME</small><b>入園</b><span>' + dot(S.pAt) + '</span><em>★ ★ ★</em></div>' : '') + '</div>'
    + (empty ? '<p class="idp-empty">還沒有選本命和在意成員，按下面的「編輯本命」開始吧！</p>' : '')
    + (os.length ? '<div class="idp-sec"><h4 class="hd">♥ 本命</h4>' + os.map((id) => { const m = byId[id], d = S.oshi.map[id]; const pc = pens(m); return '<div class="idp-osh">' + av(m, 'av', pc ? ring2(pc) : '') + '<div><div class="nm hd">' + esc(m.name) + '</div><div class="sn">' + dot(d) + ' 起</div></div><div class="dy"><b class="hd">' + days(d).toLocaleString() + '</b><small>陪伴天數</small></div></div>'; }).join('') + '</div>' : '')
    + (ws.length ? '<div class="idp-sec"><h4 class="hd">☀ 在意成員</h4><div class="idp-w">' + ws.map((id) => { const m = byId[id]; return '<span>' + av(m, 'wi') + '<b>' + esc(m.name) + '</b></span>'; }).join('') + '</div></div>' : '')
    + '<div class="idp-mrz" aria-hidden="true">' + esc(m1) + '<br>' + esc(m2) + '</div></div></div>'
    + '<div class="idp-btns"><button type="button" class="btn" data-pp="edit">♥ 編輯本命</button><button type="button" class="btn ghost" data-pp="save"' + (empty ? ' disabled' : '') + '>📷 存成圖片</button></div>'
    + (members && !members.length ? '<p class="note">暫時讀不到成員名單，請稍後重新整理。</p>' : '');
}

// ── 編輯本命 ──────────────────────────────────────
let draft = null, mode = 'oshi';
function editorGrid(o) {
  const gens = [...new Set(members.map((m) => m.gen))].sort((a, b) => a - b);
  const map = draft.map, watch = draft.watch;
  const picked = Object.keys(map).filter((id) => byId[id]);
  o.querySelector('.oe-picked').innerHTML = mode === 'oshi'
    ? (picked.length ? picked.map((id) => '<div class="oe-row">' + av(byId[id], 'av') + '<b>' + esc(byId[id].name) + '</b><label>開始推的日子<input type="date" data-date="' + id + '" value="' + map[id] + '" max="' + todayStr() + '"></label></div>').join('') : '<p class="oe-tip">點下面的成員加入本命，可以選好幾位，每位都能設定開始推的日子。</p>')
    : '<p class="oe-tip">點下面的成員加入在意成員，可以選好幾位。</p>';
  o.querySelector('.oe-gens').innerHTML = gens.map((g) => {
    const ms = members.filter((m) => m.gen === g);
    const n = ms.filter((m) => map[m.id] || watch[m.id]).length;
    return '<details class="oe-gen"' + (n || g === gens[gens.length - 1] ? ' open' : '') + '><summary class="hd">' + genLabel(g) + (n ? '<span>' + n + '</span>' : '') + '</summary><div class="oe-grid">'
      + ms.map((m) => { const st = map[m.id] ? 'is-oshi' : (watch[m.id] ? 'is-watch' : ''); return '<button type="button" class="oe-m ' + st + '" data-m="' + m.id + '" aria-pressed="' + (mode === 'oshi' ? !!map[m.id] : !!watch[m.id]) + '">' + av(m, 'av') + '<span>' + esc(m.name) + '</span>' + (st ? '<em>' + (st === 'is-oshi' ? '♥' : '☀') + '</em>' : '') + (m.graduated ? '<small>OG</small>' : '') + '</button>'; }).join('')
      + '</div></details>';
  }).join('');
  o.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
}
function openEditor() {
  if (!S.ready) { toast('還在連線中，請稍等一下'); return; }
  if (!members || !members.length) { toast('成員名單還沒讀到，請稍後再試'); return; }
  draft = { map: Object.assign({}, S.oshi.map), watch: Object.assign({}, S.oshi.watch) };
  mode = 'oshi';
  const o = document.createElement('div');
  o.className = 'ovl lk-ovl';
  o.innerHTML = '<div class="lk card oe" role="dialog" aria-modal="true" aria-labelledby="oet">'
    + '<div class="lk-hd"><h2 class="hd" id="oet">編輯本命</h2><button type="button" class="lk-x" data-close aria-label="關閉">✕</button></div>'
    + '<div class="lk-tabs" role="group" aria-label="選擇類別"><button type="button" class="hd" data-mode="oshi">♥ 本命</button><button type="button" class="hd" data-mode="watch">☀ 在意成員</button></div>'
    + '<div class="oe-scroll"><div class="oe-picked"></div><div class="oe-gens"></div></div>'
    + '<div class="oe-foot"><button type="button" class="btn ghost" data-close>取消</button><button type="button" class="btn" data-save>儲存</button></div></div>';
  document.body.appendChild(o);
  const close = () => { o.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (ev) => { if (ev.key === 'Escape') { close(); } };
  document.addEventListener('keydown', onKey);
  o.addEventListener('click', async (ev) => {
    if (ev.target === o || ev.target.closest('[data-close]')) { close(); return; }
    const md = ev.target.closest('[data-mode]'); if (md) { mode = md.dataset.mode; editorGrid(o); return; }
    const mb = ev.target.closest('[data-m]');
    if (mb) {
      const id = mb.dataset.m;
      if (mode === 'oshi') {
        if (draft.map[id]) { delete draft.map[id]; } else {
          if (Object.keys(draft.map).length >= 12) { toast('本命最多 12 位'); return; }
          draft.map[id] = todayStr(); delete draft.watch[id];
        }
      } else if (draft.watch[id]) { delete draft.watch[id]; } else {
        if (Object.keys(draft.watch).length >= 30) { toast('在意成員最多 30 位'); return; }
        draft.watch[id] = true; delete draft.map[id];
      }
      const sc = o.querySelector('.oe-scroll'), y = sc.scrollTop; editorGrid(o); sc.scrollTop = y; return;
    }
    if (ev.target.closest('[data-save]')) { if (await saveOshi(draft)) { close(); toast('本命已更新'); } }
  });
  o.addEventListener('change', (ev) => { const d = ev.target.closest('[data-date]'); if (d && /^\d{4}-\d{2}-\d{2}$/.test(d.value)) { draft.map[d.dataset.date] = d.value > todayStr() ? todayStr() : d.value; } });
  editorGrid(o);
  o.querySelector('.lk-x').focus();
}

// ── 存成圖片（自己畫，不用截圖，照片跨網站也存得下來） ──────────
function loadImg(src) {
  return new Promise((res) => {
    if (!src) { res(null); return; }
    const tryLoad = (u, next) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => res(i); i.onerror = next; i.src = u; };
    tryLoad(src, () => tryLoad('https://images.weserv.nl/?url=' + encodeURIComponent(src.replace(/^https?:\/\//, '')) + '&w=300&h=300&fit=cover&a=top', () => res(null)));
  });
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function photo(c, img, m, x, y, w, h, r, ring) {
  c.save(); rr(c, x, y, w, h, r); c.fillStyle = '#BFE8FF'; c.fill(); c.clip();
  if (img) { const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; c.drawImage(img, x + (w - iw) / 2, y + (h - ih) * 0.2, iw, ih); }
  else { c.fillStyle = '#1F2A5A'; c.font = '900 ' + Math.round(w * 0.4) + 'px "Noto Sans TC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m.name.slice(0, 1), x + w / 2, y + h / 2); }
  c.restore(); rr(c, x, y, w, h, r); c.lineWidth = 6; c.strokeStyle = ring; c.stroke();
}
async function saveImage() {
  if (members === null) { return; }
  const os = oshiList(), ws = watchList();
  if (!os.length && !ws.length) { return; }
  toast('圖片製作中…');
  try { await document.fonts.ready; } catch (e) {}
  const N = '#1F2A5A', W = 1080, P = 54, F = '"Noto Sans TC",sans-serif', HD = '"Huninn","Zen Maru Gothic","Noto Sans TC",sans-serif';
  const LB = '#7CC8EC', SOFT = '#B9E2F5', LAB = '#3D86B4', SUB = '#58789A', GOLD = '#F2CF5B', YEL = '#FFE27A';
  const wRows = Math.ceil(ws.length / 6);
  const H = 320 + 330 + (os.length ? 90 + os.length * 144 : 0) + (ws.length ? 90 + wRows * 190 : 0) + 180 + P;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const imgs = {}; await Promise.all([...os, ...ws].map(async (id) => { imgs[id] = await loadImg(byId[id].photo); }));
  c.fillStyle = '#EEF8FD'; c.fillRect(0, 0, W, H);
  const cx = P, cy = P, cw = W - P * 2, ch = H - P * 2, NR = 34;
  // 四角內凹的外框
  const notch = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w, y, r, Math.PI, Math.PI / 2, true); c.lineTo(x + w, y + h - r); c.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true); c.lineTo(x + r, y + h); c.arc(x, y + h, r, 0, -Math.PI / 2, true); c.lineTo(x, y + r); c.arc(x, y, r, Math.PI / 2, 0, true); c.closePath(); };
  notch(cx + 10, cy + 12, cw, ch, NR); c.fillStyle = '#D6EFFB'; c.fill();
  notch(cx, cy, cw, ch, NR); { const g = c.createLinearGradient(0, cy, 0, cy + ch); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#F4FBFF'); c.fillStyle = g; } c.fill();
  c.save(); notch(cx, cy, cw, ch, NR); c.clip();
  c.strokeStyle = 'rgba(124,200,236,.16)'; c.lineWidth = 2; for (let r = 26; r < 1500; r += 28) { c.beginPath(); c.arc(cx + cw * 0.88, cy + 330, r, 0, Math.PI * 2); c.stroke(); }
  // 標題列＋波浪
  { const g = c.createLinearGradient(cx, 0, cx + cw, 0); g.addColorStop(0, '#BDE7F9'); g.addColorStop(1, '#DDF4FD'); c.fillStyle = g; } c.fillRect(cx, cy, cw, 200);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(cx, cy + 190); for (let i = 0; i <= 8; i++) { const x0 = cx + cw * i / 8, x1 = cx + cw * (i + 0.5) / 8, x2 = cx + cw * (i + 1) / 8; if (i < 8) { c.quadraticCurveTo(x1, cy + (i % 2 ? 204 : 176), x2, cy + 190); } } c.lineTo(cx + cw, cy + 230); c.lineTo(cx, cy + 230); c.closePath(); c.fill();
  c.strokeStyle = '#F5A623'; c.lineWidth = 8; c.lineCap = 'round'; for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; c.beginPath(); c.moveTo(cx + 80 + Math.cos(an) * 36, cy + 98 + Math.sin(an) * 36); c.lineTo(cx + 80 + Math.cos(an) * 50, cy + 98 + Math.sin(an) * 50); c.stroke(); }
  c.beginPath(); c.arc(cx + 80, cy + 98, 24, 0, Math.PI * 2); c.fillStyle = '#FFD23F'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#F5A623'; c.stroke();
  c.beginPath(); c.arc(cx + 72, cy + 90, 6.5, 0, Math.PI * 2); c.fillStyle = '#FFF4C2'; c.fill();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = N; c.font = '900 46px ' + HD; c.fillText('日向坂樂園 PASSPORT', cx + 150, cy + 96);
  c.fillStyle = '#3D6E93'; c.font = '500 24px ' + F; c.fillText('HINATA LAND · パスポート', cx + 150, cy + 138);
  c.textAlign = 'right'; c.font = '500 24px ' + F; c.fillText('護照號碼 No.', cx + cw - 50, cy + 74);
  c.font = '700 48px "Courier New",monospace'; { const t = noText() || '------', tw = c.measureText(t).width; rr(c, cx + cw - 50 - tw - 56, cy + 92, tw + 56, 60, 30); c.fillStyle = YEL; c.fill(); c.fillStyle = N; c.fillText(t, cx + cw - 78, cy + 137); }
  let y = cy + 250;
  const top = byId[os[0]];
  if (top) {
    const pc = pens(top) || ['#8FD3F2', YEL];
    rr(c, cx + 64, y + 12, 270, 340, 28); c.fillStyle = pc[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = HAIR; c.stroke();
    photo(c, imgs[top.id], top, cx + 52, y, 270, 340, 28, pc[0]); rr(c, cx + 49, y - 3, 276, 346, 31); c.lineWidth = 2; c.strokeStyle = HAIR; c.stroke();
    // 擺正的緞帶標籤
    const rx = cx + 117, ry = y + 314, rw = 140, rh = 50; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + rw, ry); c.lineTo(rx + rw - 16, ry + rh / 2); c.lineTo(rx + rw, ry + rh); c.lineTo(rx, ry + rh); c.lineTo(rx + 16, ry + rh / 2); c.closePath(); c.fillStyle = YEL; c.fill(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = N; c.stroke();
    c.fillStyle = N; c.textAlign = 'center'; c.font = '900 28px ' + HD; c.fillText('本命', rx + rw / 2, ry + 35);
  }
  c.textAlign = 'left';
  const field = (lab, val, fy) => { c.fillStyle = LAB; c.font = '500 24px ' + F; c.fillText(lab, cx + 362, fy); c.fillStyle = N; c.font = '900 42px ' + HD; c.fillText(val, cx + 362, fy + 50); };
  field('姓名 / NAME', S.nick, y + 30); field('發照日 / DATE OF ISSUE', S.pAt ? dot(S.pAt) : '—', y + 140); field('入園身分 / TYPE', 'おひさま', y + 250);
  if (S.pAt) {
    c.save(); c.translate(cx + cw - 140, y + 200); c.rotate(-0.21); c.strokeStyle = '#D9534A'; c.fillStyle = '#D9534A'; c.globalAlpha = 0.82;
    c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 100, 0, Math.PI * 2); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 88, 0, Math.PI * 2); c.stroke();
    c.textAlign = 'center'; c.font = '700 16px ' + F; c.fillText('★  ★  ★', 0, -50); c.fillText('★  ★  ★', 0, 68);
    c.font = '900 24px ' + F; c.fillText('WELCOME', 0, -20); c.font = '900 46px ' + HD; c.fillText('入園', 0, 28); c.font = '700 21px ' + F; c.fillText(dot(S.pAt), 0, 52); c.restore();
  }
  y += 410;
  const sec = (t) => { c.fillStyle = LAB; c.font = '900 28px ' + HD; c.textAlign = 'left'; c.fillText(t, cx + 52, y + 40); const tw = c.measureText(t).width; c.strokeStyle = SOFT; c.lineWidth = 4; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(cx + 72 + tw, y + 30); c.lineTo(cx + cw - 52, y + 30); c.stroke(); c.setLineDash([]); y += 70; };
  if (os.length) {
    sec('♥ 本命');
    os.forEach((id) => {
      const m = byId[id], d = S.oshi.map[id], pc = pens(m);
      const ocx = cx + 104, ocy = y + 56, ring = (r, w, col) => { c.beginPath(); c.arc(ocx, ocy, r, 0, Math.PI * 2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
      photo(c, imgs[id], m, cx + 52, y + 4, 104, 104, 52, pc ? pc[0] : YEL);
      if (pc) { ring(62, 10, pc[1]); ring(56.5, 2, HAIR); ring(67.5, 2, HAIR); } else { ring(56, 2, HAIR); }
      c.fillStyle = N; c.textAlign = 'left'; c.font = '900 40px ' + HD; c.fillText(m.name, cx + 182, y + 52); c.fillStyle = SUB; c.font = '500 26px ' + F; c.fillText(dot(d) + ' 起', cx + 182, y + 92);
      c.textAlign = 'right'; c.fillStyle = '#1FA4DB'; c.font = '900 64px ' + HD; c.fillText(days(d).toLocaleString(), cx + cw - 52, y + 66); c.fillStyle = SUB; c.font = '500 24px ' + F; c.fillText('陪伴天數', cx + cw - 52, y + 100);
      y += 144;
    });
    y += 20;
  }
  if (ws.length) {
    sec('☀ 在意成員');
    ws.forEach((id, i) => {
      const m = byId[id], col = i % 6, row = Math.floor(i / 6), x = cx + 52 + col * 150, yy = y + row * 190;
      c.save(); c.beginPath(); c.arc(x + 67, yy + 55, 61, 0, Math.PI * 2); c.fillStyle = '#E2F4FC'; c.fill(); c.restore();
      photo(c, imgs[id], m, x + 12, yy, 110, 110, 55, '#8FD3F2');
      const nm = m.name.length > 5 ? m.name.slice(0, 5) : m.name; c.font = '700 24px ' + F;
      c.fillStyle = N; c.textAlign = 'center'; c.fillText(nm, x + 67, yy + 153);
    });
    y += wRows * 190 + 20;
  }
  c.fillStyle = '#FFFFFF'; c.fillRect(cx, cy + ch - 160, cw, 160); c.fillStyle = SOFT; c.fillRect(cx, cy + ch - 160, cw, 5);
  const [m1, m2] = mrz(); c.fillStyle = N; c.textAlign = 'left'; c.font = '700 34px "Courier New",monospace'; c.fillText(m1, cx + 52, cy + ch - 96); c.fillText(m2, cx + 52, cy + ch - 44);
  c.restore();
  // 內側細金線＋外框線
  c.save(); notch(cx, cy, cw, ch, NR + 6); c.clip(); rr(c, cx + 18, cy + 18, cw - 36, ch - 36, 8); c.lineWidth = 3; c.strokeStyle = GOLD; c.stroke(); c.restore();
  notch(cx, cy, cw, ch, NR); c.lineWidth = 6; c.strokeStyle = LB; c.stroke();
  cv.toBlob(async (blob) => {
    if (!blob) { toast('圖片製作失敗，請再試一次'); return; }
    const name = 'hinata-land-passport.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: '我的日向坂樂園護照' }); return; } catch (e) { if (e && e.name === 'AbortError') { return; } }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('圖片已下載');
  }, 'image/png');
}

export function initPassCard() {
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-pp]'); if (!b) { return; }
    if (b.dataset.pp === 'edit') { openEditor(); } else if (b.dataset.pp === 'save') { saveImage(); } else if (b.dataset.pp === 'login') { openLogin(); }
  });
  onChange(renderPassCard);
  sheetP.then(renderPassCard);
  renderPassCard();
}
