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
const HAIR = 'rgba(31,42,90,.22)';
const av = (m, cls, style) => '<span class="' + cls + '" data-i="' + esc(m.name.slice(0, 1)) + '"' + (style ? ' style="' + style + '"' : '') + '>' + (m.photo ? '<img src="' + esc(m.photo) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</span>';
const SUN = '<svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><g stroke="#FFEC6A" stroke-width="2.2" stroke-linecap="round"><path d="M10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2 2M14.4 14.4l2 2M3.6 16.4l2-2M14.4 5.6l2-2"/></g><circle cx="10" cy="10" r="4.6" fill="#FFEC6A" stroke="#FFFFFF" stroke-width="1.2"/></svg>';

export function renderPassCard() {
  const box = $('#idpass'); if (!box) { return; }
  if (!S.ready || members === null) { box.innerHTML = '<div class="idp idp-load"><p>護照準備中…</p></div>'; return; }
  if (!S.isAnon && !S.pno) { claimPassport(); }
  const os = oshiList(), ws = watchList(), top = byId[os[0]];
  const [m1, m2] = mrz();
  const empty = !os.length && !ws.length;
  box.innerHTML = '<div class="idp"><div class="idp-bg"></div>'
    + '<div class="idp-hd">' + SUN + '<div><b class="hd">日向坂樂園 PASSPORT</b><br><small>HINATA LAND · パスポート</small></div>'
    + '<div class="idp-no"><small>護照號碼 No.</small>' + (S.pno ? '<b>' + noText() + '</b>' : (S.isAnon ? '<button type="button" class="idp-get" data-pp="login">登入後發號</button>' : '<b class="idp-wait">發號中…</b>')) + '</div></div>'
    + '<div class="idp-body"><div class="idp-ph"' + (pens(top) ? ' style="border-color:' + pens(top)[0] + ';box-shadow:0 0 0 1px ' + HAIR + ',4px 4px 0 ' + pens(top)[1] + ',4px 4px 0 1px ' + HAIR + '"' : '') + '>' + (top ? av(top, 'idp-img') + '<i>本命</i>' : '<span class="idp-none">選一位<br>本命吧</span>') + '</div>'
    + '<div class="idp-f"><div><small>姓名 / NAME</small><b class="hd">' + esc(S.nick) + '</b></div>'
    + '<div><small>發照日 / DATE OF ISSUE</small><b>' + (S.pAt ? dot(S.pAt) : (S.isAnon ? '登入後發照' : '—')) + '</b></div>'
    + '<div><small>入園身分 / TYPE</small><b>おひさま</b></div></div>'
    + (S.pAt ? '<div class="idp-stamp" aria-hidden="true"><small>WELCOME</small><b>入園</b><span>' + dot(S.pAt) + '</span></div>' : '') + '</div>'
    + (empty ? '<p class="idp-empty">還沒有選本命和在意成員，按下面的「編輯本命」開始吧！</p>' : '')
    + (os.length ? '<div class="idp-sec"><h4 class="hd">♥ 本命</h4>' + os.map((id) => { const m = byId[id], d = S.oshi.map[id]; const pc = pens(m); return '<div class="idp-osh">' + av(m, 'av', pc ? 'border-color:transparent;background:linear-gradient(#E6F9FF,#E6F9FF) padding-box,linear-gradient(90deg,' + pc[0] + ' 50%,' + pc[1] + ' 50%) border-box;box-shadow:0 0 0 1px ' + HAIR : '') + '<div><div class="nm hd">' + esc(m.name) + '</div><div class="sn">' + dot(d) + ' 起</div></div><div class="dy"><b class="hd">' + days(d).toLocaleString() + '</b><small>陪伴天數</small></div></div>'; }).join('') + '</div>' : '')
    + (ws.length ? '<div class="idp-sec"><h4 class="hd">☀ 在意成員</h4><div class="idp-w">' + ws.map((id) => { const m = byId[id]; return '<span>' + av(m, 'wi') + esc(m.name) + '</span>'; }).join('') + '</div></div>' : '')
    + '<div class="idp-mrz" aria-hidden="true">' + esc(m1) + '<br>' + esc(m2) + '</div></div>'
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
  const wRows = Math.ceil(ws.length / 6);
  const H = 300 + 330 + (os.length ? 90 + os.length * 130 : 0) + (ws.length ? 90 + wRows * 170 : 0) + 170 + P;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const imgs = {}; await Promise.all([...os, ...ws].map(async (id) => { imgs[id] = await loadImg(byId[id].photo); }));
  c.fillStyle = '#E6F9FF'; c.fillRect(0, 0, W, H);
  const cx = P, cy = P, cw = W - P * 2, ch = H - P * 2;
  rr(c, cx + 14, cy + 14, cw, ch, 44); c.fillStyle = '#9FE9FF'; c.fill();
  rr(c, cx, cy, cw, ch, 44); { const g = c.createLinearGradient(0, cy, 0, cy + ch); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#F3FCFF'); c.fillStyle = g; } c.fill();
  c.save(); rr(c, cx, cy, cw, ch, 44); c.clip();
  c.strokeStyle = 'rgba(23,209,255,.10)'; c.lineWidth = 2; for (let r = 24; r < 1400; r += 26) { c.beginPath(); c.arc(cx + cw * 0.86, cy + 300, r, 0, Math.PI * 2); c.stroke(); }
  { const g = c.createLinearGradient(cx, 0, cx + cw, 0); g.addColorStop(0, '#17D1FF'); g.addColorStop(1, '#5FE0FF'); c.fillStyle = g; } c.fillRect(cx, cy, cw, 170); c.fillStyle = '#FFEC6A'; c.fillRect(cx, cy + 166, cw, 8);
  c.fillStyle = '#FFEC6A'; c.beginPath(); c.arc(cx + 70, cy + 85, 20, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#FFEC6A'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(cx + 70 + Math.cos(a) * 30, cy + 85 + Math.sin(a) * 30); c.lineTo(cx + 70 + Math.cos(a) * 40, cy + 85 + Math.sin(a) * 40); c.stroke(); }
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = N; c.font = '900 46px ' + HD; c.fillText('日向坂樂園 PASSPORT', cx + 128, cy + 86);
  c.font = '500 24px ' + F; c.globalAlpha = 0.75; c.fillText('HINATA LAND · パスポート', cx + 128, cy + 128); c.globalAlpha = 1;
  c.textAlign = 'right'; c.font = '500 24px ' + F; c.fillText('護照號碼 No.', cx + cw - 40, cy + 70);
  c.font = '700 50px "Courier New",monospace'; { const t = noText() || '------', tw = c.measureText(t).width; rr(c, cx + cw - 40 - tw - 16, cy + 88, tw + 32, 54, 12); c.fillStyle = '#FFEC6A'; c.fill(); c.fillStyle = N; c.fillText(t, cx + cw - 40, cy + 131); }
  let y = cy + 220;
  const top = byId[os[0]];
  if (top) { const pc = pens(top) || ['#17D1FF', '#FFEC6A']; rr(c, cx + 62, y + 12, 270, 340, 28); c.fillStyle = pc[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = HAIR; c.stroke(); photo(c, imgs[top.id], top, cx + 50, y, 270, 340, 28, pc[0]); rr(c, cx + 47, y - 3, 276, 346, 31); c.lineWidth = 2; c.strokeStyle = HAIR; c.stroke(); rr(c, cx + 115, y + 314, 140, 50, 25); c.fillStyle = '#FFEC6A'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#17D1FF'; c.stroke(); c.fillStyle = N; c.textAlign = 'center'; c.font = '900 28px ' + HD; c.fillText('本命', cx + 185, y + 349); }
  c.textAlign = 'left';
  const field = (lab, val, fy) => { c.fillStyle = '#3E9CC0'; c.font = '500 24px ' + F; c.fillText(lab, cx + 360, fy); c.fillStyle = N; c.font = '900 42px ' + HD; c.fillText(val, cx + 360, fy + 50); };
  field('姓名 / NAME', S.nick, y + 30); field('發照日 / DATE OF ISSUE', S.pAt ? dot(S.pAt) : '—', y + 140); field('入園身分 / TYPE', 'おひさま', y + 250);
  if (S.pAt) { c.save(); c.translate(cx + cw - 130, y + 180); c.rotate(-0.24); c.strokeStyle = '#E2574C'; c.fillStyle = '#E2574C'; c.globalAlpha = 0.85; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 96, 0, Math.PI * 2); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 84, 0, Math.PI * 2); c.stroke(); c.textAlign = 'center'; c.font = '900 24px ' + F; c.fillText('WELCOME', 0, -34); c.font = '900 46px ' + HD; c.fillText('入園', 0, 18); c.font = '700 22px ' + F; c.fillText(dot(S.pAt), 0, 52); c.restore(); }
  y += 400;
  const sec = (t) => { c.fillStyle = '#3E9CC0'; c.font = '900 28px ' + HD; c.textAlign = 'left'; c.fillText(t, cx + 50, y + 40); c.strokeStyle = '#BDEFFF'; c.lineWidth = 4; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(cx + 230, y + 30); c.lineTo(cx + cw - 50, y + 30); c.stroke(); c.setLineDash([]); y += 70; };
  if (os.length) {
    sec('♥ 本命');
    os.forEach((id) => { const m = byId[id], d = S.oshi.map[id]; { const pc = pens(m); photo(c, imgs[id], m, cx + 50, y + 4, 104, 104, 52, pc ? pc[0] : '#FFD83A'); if (pc) { c.save(); c.beginPath(); c.rect(cx + 102, y - 10, 70, 130); c.clip(); rr(c, cx + 50, y + 4, 104, 104, 52); c.lineWidth = 6; c.strokeStyle = pc[1]; c.stroke(); c.restore(); } rr(c, cx + 46, y, 112, 112, 56); c.lineWidth = 2; c.strokeStyle = HAIR; c.stroke(); } c.fillStyle = N; c.textAlign = 'left'; c.font = '900 40px ' + HD; c.fillText(m.name, cx + 180, y + 52); c.fillStyle = '#5E7EA0'; c.font = '500 26px ' + F; c.fillText(dot(d) + ' 起', cx + 180, y + 92); c.textAlign = 'right'; c.fillStyle = '#0BA8DA'; c.font = '900 64px ' + HD; c.fillText(days(d).toLocaleString(), cx + cw - 50, y + 66); c.fillStyle = '#5E7EA0'; c.font = '500 24px ' + F; c.fillText('陪伴天數', cx + cw - 50, y + 100); y += 130; });
    y += 20;
  }
  if (ws.length) {
    sec('☀ 在意成員');
    ws.forEach((id, i) => { const m = byId[id], col = i % 6, row = Math.floor(i / 6), x = cx + 50 + col * 150; photo(c, imgs[id], m, x + 12, y + row * 170, 110, 110, 55, '#17D1FF'); c.fillStyle = N; c.textAlign = 'center'; c.font = '700 24px ' + F; c.fillText(m.name.length > 5 ? m.name.slice(0, 5) : m.name, x + 67, y + row * 170 + 146); });
    y += wRows * 170 + 20;
  }
  c.fillStyle = '#EAFAFF'; c.fillRect(cx, cy + ch - 150, cw, 150); c.fillStyle = '#17D1FF'; c.fillRect(cx, cy + ch - 150, cw, 5);
  const [m1, m2] = mrz(); c.fillStyle = '#2B3566'; c.textAlign = 'left'; c.font = '500 34px "Courier New",monospace'; c.fillText(m1, cx + 44, cy + ch - 88); c.fillText(m2, cx + 44, cy + ch - 36);
  c.restore();
  rr(c, cx, cy, cw, ch, 44); c.lineWidth = 8; c.strokeStyle = '#17D1FF'; c.stroke();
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
