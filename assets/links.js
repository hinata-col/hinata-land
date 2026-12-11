// 相關連結：日向坂46 官方帳號＋每位成員的社群帳號（成員資料讀共用的成員名單試算表）
import { esc } from './app.js';
import { loadMemberSheet } from './members-sheet.js';

const GROUP = {
  name: '日向坂46 官方',
  links: [
    ['official', 'https://www.hinatazaka46.com/', '官方網站'],
    ['x', 'https://x.com/hinatazaka46', 'X'],
    ['instagram', 'https://www.instagram.com/hinatazaka46/', 'Instagram'],
    ['youtube', 'https://www.youtube.com/@46officialyoutubechannel99', 'YouTube（音樂頻道）'],
    ['youtube', 'https://www.youtube.com/@hinatazakachannel', 'YouTube（綜藝頻道）'],
    ['tiktok', 'https://www.tiktok.com/@hinatazakanews', 'TikTok']
  ]
};
const ORDER = [['official', '官方網站'], ['fc', 'FC'], ['x', 'X'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok']];

// 圖示：白色線條畫在彩色圓底上
const G = {
  official: '<circle cx="12" cy="12" r="7.5"/><path d="M4.5 12h15M12 4.5c-2.6 3-2.6 12 0 15M12 4.5c2.6 3 2.6 12 0 15"/>',
  fc: '<path d="M12 18.5s-6.5-4-6.5-8.3A3.4 3.4 0 0 1 12 8.6a3.4 3.4 0 0 1 6.5 1.6c0 4.3-6.5 8.3-6.5 8.3z" fill="#fff"/>',
  x: '<path d="M6.5 6l11 12M17.5 6l-11 12"/>',
  instagram: '<rect x="5" y="5" width="14" height="14" rx="4.2"/><circle cx="12" cy="12" r="3.3"/><circle cx="16.3" cy="7.8" r=".6" fill="#fff"/>',
  youtube: '<path d="M10 8.6v6.8l5.8-3.4z" fill="#fff"/>',
  tiktok: '<path d="M13.5 5.5v9.2a2.9 2.9 0 1 1-2.6-2.9M13.5 5.5c.4 2 1.8 3.4 3.8 3.6"/>'
};
const BG = { official: '#1F2A5A', fc: '#F28FB0', x: '#111111', instagram: 'linear-gradient(45deg,#7024C4,#C21975,#F58529)', youtube: '#FF0000', tiktok: '#111111' };
const icon = (k, url, label) => '<a class="lk-i" href="' + esc(url) + '" target="_blank" rel="noopener" title="' + esc(label) + '" aria-label="' + esc(label) + '" style="background:' + BG[k] + '">'
  + '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + G[k] + '</svg></a>';

let tab = 'active';
let members = null; // null＝讀取中、[]＝讀不到

function grid(o) {
  const g = o.querySelector('.lk-grid');
  if (members === null) { g.innerHTML = '<p class="lk-msg">成員名單讀取中…</p>'; return; }
  if (!members.length) { g.innerHTML = '<p class="lk-msg">暫時讀不到成員名單，請稍後再試一次。</p>'; return; }
  const q = o.querySelector('.lk-q').value.trim();
  const list = members.filter((m) => (tab === 'og') === m.graduated && (!q || m.name.indexOf(q) >= 0 || m.yomi.indexOf(q) >= 0));
  g.innerHTML = list.length ? list.map((m) => {
    const links = ORDER.filter(([k]) => m[k]).map(([k, label]) => icon(k, m[k], m.name + ' ' + label)).join('');
    return '<div class="lk-m"><span class="lk-av" data-i="' + esc(m.name.slice(0, 1)) + '">'
      + (m.dirPhoto ? '<img src="' + esc(m.dirPhoto) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '')
      + '</span><div class="lk-nm">' + esc(m.name) + '</div><div class="lk-ic">' + links + '</div></div>';
  }).join('') : '<p class="lk-msg">找不到符合的成員</p>';
}

export function openLinks() {
  if (document.querySelector('.lk-ovl')) { return; }
  const o = document.createElement('div');
  o.className = 'ovl lk-ovl';
  o.innerHTML = '<div class="lk card" role="dialog" aria-modal="true" aria-labelledby="lkt">'
    + '<div class="lk-hd"><h2 class="hd" id="lkt">相關連結</h2><button type="button" class="lk-x" data-close aria-label="關閉">✕</button></div>'
    + '<div class="lk-grp"><span class="lk-sun" aria-hidden="true"></span><div><b class="hd">' + GROUP.name + '</b><div class="lk-ic">' + GROUP.links.map(([k, u, l]) => icon(k, u, '日向坂46 ' + l)).join('') + '</div></div></div>'
    + '<div class="lk-tabs" role="group" aria-label="成員分類"><button type="button" class="hd" data-tab="active">現役成員</button><button type="button" class="hd" data-tab="og">畢業生 OG</button></div>'
    + '<input class="lk-q" type="search" placeholder="搜尋成員姓名…" aria-label="搜尋成員姓名">'
    + '<div class="lk-grid"></div></div>';
  document.body.appendChild(o);
  const close = () => { o.remove(); document.removeEventListener('keydown', onKey); if (location.hash === '#links') { history.replaceState(null, '', location.pathname + location.search); } };
  const onKey = (ev) => { if (ev.key === 'Escape') { close(); } };
  document.addEventListener('keydown', onKey);
  const setTab = (t) => { tab = t; o.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === t))); grid(o); };
  o.addEventListener('click', (ev) => {
    if (ev.target === o || ev.target.closest('[data-close]')) { ev.preventDefault(); close(); return; }
    const b = ev.target.closest('[data-tab]'); if (b) { setTab(b.dataset.tab); }
  });
  o.querySelector('.lk-q').addEventListener('input', () => grid(o));
  setTab(tab);
  o.querySelector('.lk-x').focus();
  if (members === null) { loadMemberSheet().then((l) => { members = (l || []).filter((m) => m.dirShow); grid(o); }); }
}
