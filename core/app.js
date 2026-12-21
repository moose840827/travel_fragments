
(() => {
  /* === Utilities & State === */
  const $ = s => document.querySelector(s);
  const root = $('#root');
  const panel = $('#panel');
  const esc = s => String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
  const clone = x => JSON.parse(JSON.stringify(x));

  const STORE_KEY = TFState.KEY;
  const {KYUSHU_ITEMS,KYUSHU_TASKS,HK_ITEMS,BKK_ITEMS}=window.TFSeeds;
  let me, T, b, day = 0, tab = '行程', archive = false, prev = null, drag = null, focusBook = null, tm = null;
  let hoverLockUntil = 0;
  let aiMode = 'audit', aiScope = 'all', aiExtra = '', aiPasteRaw = '', aiParsed = null;
  let seasonFilter = '全部', continentFilter = '全部', placeQuery = '';
  const ATLAS_HOME = { cx: 795, cy: 185, w: 470 };
  let atlasView = { ...ATLAS_HOME };
  let previewReadOnly = false;
  let quickMode = false;
  const canEdit = () => !previewReadOnly && (!T || T.role !== 'view');
  const CONTINENTS = ['亞洲', '歐洲', '美洲', '大洋洲', '非洲'];

  /* === Country Reference Directory (Name, Continent, Lat, Lon) === */
  const COUNTRY_DB = {
    '日本':     { continent: '亞洲', lat: 36.2,  lon: 138.2, match: /日本|九州|福岡|熊本|阿蘇|高千穗|京都|函館|瀨戶內|輕井澤|金澤|札幌|奈良|沖繩|東京|大阪|北海道/ },
    '韓國':     { continent: '亞洲', lat: 36.0,  lon: 127.8, match: /韓國|釜山|首爾|濟州/ },
    '香港':     { continent: '亞洲', lat: 22.3,  lon: 114.2, match: /香港/ },
    '台灣':     { continent: '亞洲', lat: 23.7,  lon: 121.0, match: /台灣|臺灣|台北|臺北|台南|花蓮|台東|台中|高雄/ },
    '泰國':     { continent: '亞洲', lat: 15.8,  lon: 100.9, match: /泰國|曼谷|清邁|普吉/ },
    '新加坡':   { continent: '亞洲', lat: 1.35,  lon: 103.8, match: /新加坡/ },
    '越南':     { continent: '亞洲', lat: 16.0,  lon: 106.5, match: /越南|河內|峴港|胡志明/ },
    '法國':     { continent: '歐洲', lat: 46.6,  lon: 2.2,   match: /法國|巴黎|里昂|普羅旺斯|尼斯/ },
    '英國':     { continent: '歐洲', lat: 54.0,  lon: -2.0,  match: /英國|倫敦|愛丁堡|牛津/ },
    '冰島':     { continent: '歐洲', lat: 64.9,  lon: -19.0, match: /冰島|雷克雅維克/ },
    '義大利':   { continent: '歐洲', lat: 42.5,  lon: 12.5,  match: /義大利|羅馬|佛羅倫斯|威尼斯|米蘭/ },
    '瑞士':     { continent: '歐洲', lat: 46.8,  lon: 8.2,   match: /瑞士|蘇黎世|策馬特|少女峰/ },
    '德國':     { continent: '歐洲', lat: 51.1,  lon: 10.4,  match: /德國|柏林|慕尼黑/ },
    '西班牙':   { continent: '歐洲', lat: 40.4,  lon: -3.7,  match: /西班牙|巴塞隆納|馬德里/ },
    '美國':     { continent: '美洲', lat: 39.5,  lon: -98.5, match: /美國|紐約|洛杉磯|舊金山|西雅圖|波士頓/ },
    '加拿大':   { continent: '美洲', lat: 56.1,  lon: -106.3,match: /加拿大|溫哥華|多倫多|班夫/ },
    '秘魯':     { continent: '美洲', lat: -9.2,  lon: -75.0, match: /秘魯|馬丘比丘|庫斯科/ },
    '墨西哥':   { continent: '美洲', lat: 23.6,  lon: -102.5,match: /墨西哥|坎昆/ },
    '澳洲':     { continent: '大洋洲', lat: -25.3, lon: 133.8, match: /澳洲|墨爾本|雪梨|布里斯本|塔斯馬尼亞/ },
    '紐西蘭':   { continent: '大洋洲', lat: -41.5, lon: 172.8, match: /紐西蘭|奧克蘭|皇后鎮/ },
    '摩洛哥':   { continent: '非洲', lat: 31.8,  lon: -7.1,  match: /摩洛哥|馬拉喀什|舍夫沙萬/ },
    '埃及':     { continent: '非洲', lat: 26.8,  lon: 30.8,  match: /埃及|開羅|路克索/ },
    '南非':     { continent: '非洲', lat: -30.5, lon: 22.9,  match: /南非|開普敦/ }
  };

  /* === User's Geometric Ridge / Open-Book Brand Mark === */
  const BRAND_SVG = TFBookCover.logoMarkup();

  /* === Lucide-style Inline SVG Icons === */
  const art = {
    Settings2: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17H5"/><path d="M19 7h-9"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg>`,
    Plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    BookOpen: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v16"/><path d="M20 19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2l-4 0a5 5 0 0 0-4 2 5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/></svg>`,
    CalendarDays: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg>`,
    MapPin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`,
    Archive: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>`,
    Map: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.1 5.6a2 2 0 0 0 1.8 0l3.7-1.8A1 1 0 0 1 21 4.6v12.8a1 1 0 0 1-.6.9l-4.5 2.3a2 2 0 0 1-1.8 0l-4.2-2.1a2 2 0 0 0-1.8 0l-3.7 1.8A1 1 0 0 1 3 19.4V6.6a1 1 0 0 1 .6-.9l4.5-2.3a2 2 0 0 1 1.8 0z"/><path d="M15 5.8v15M9 3.2v15"/></svg>`,
    Tickets: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3.2 8.2 11-5a2 2 0 0 1 2.6 1L18.6 8"/><rect x="2" y="8" width="20" height="13" rx="2"/><path d="M6 10V8M6 14v1M6 19v2"/></svg>`,
    ListChecks: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5h8M13 12h8M13 19h8"/><path d="m3 17 2 2 4-4M3 7l2 2 4-4"/></svg>`,
    Route: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>`,
    FileInput: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1"/><path d="M14 2v6h6M2 15h10m-3 3 3-3-3-3"/></svg>`,
    ArrowRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    Pencil: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2l-1.3 4.4 4.4-1.3z"/><path d="m15 5 4 4"/></svg>`,
    LockKeyhole: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>`,
    ChevronLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    ChevronRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    Ellipsis: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`,
    Palette: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".6" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".6" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".6" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z"/></svg>`,
    Search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    ArrowDownToLine: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V3"/><path d="m6 11 6 6 6-6"/><path d="M19 21H5"/></svg>`,
    RotateCcw: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
    TrainFront: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3m10-3 2 3"/></svg>`,
    Bed: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/></svg>`,
    Navigation: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`,
    Users: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    Sparkles: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2.8a1 1 0 0 1 2 0l1 5.6a2 2 0 0 0 1.6 1.6l5.6 1a1 1 0 0 1 0 2l-5.6 1a2 2 0 0 0-1.6 1.6l-1 5.6a1 1 0 0 1-2 0l-1-5.6a2 2 0 0 0-1.6-1.6l-5.6-1a1 1 0 0 1 0-2l5.6-1a2 2 0 0 0 1.6-1.6z"/><path d="M20 2v4M22 4h-4"/><circle cx="4" cy="20" r="1.8"/></svg>`,
    ExternalLink: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
    Wallet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    X: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`
  };

  /* === Helpers === */
  const btn = (t, c, k = '') => `<button type="button" class="${k}" onclick="${esc(c)}">${esc(t)}</button>`;
  const action = (title, cmd, icon, cls = '') =>
    `<button type="button" title="${esc(title)}" aria-label="${esc(title)}" class="action ${cls}" onclick="${esc(cmd)}">${art[icon]}<span>${esc(title)}</span></button>`;
  /* Published web edition per book: editing stays here, reading/travel use opens the book's own site.
     WEB_EDITIONS covers books saved before webUrl existed in local data. */
  const webEditionOf = trip => {
    if (!trip || !trip.body) return '';
    return 'reader/index.html?trip=' + encodeURIComponent(trip.id);
  };
  const themeNow = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  const webUrlWithTheme = trip => {
    const url = webEditionOf(trip);
    if (!url) return '';
    return url + (url.includes('?') ? '&' : '?') + 'theme=' + themeNow();
  };
  const webAction = (trip, label, cls = '') => {
    const url = webUrlWithTheme(trip);
    return url ? `<a class="action webBtn ${cls}" href="${esc(url)}" title="${esc(label)}" aria-label="${esc(label)}">${art.ExternalLink}<span>${esc(label)}</span></a>` : '';
  };
  // V122: demo shelf removed; IDs kept only so migrateShelf silently drops any old demo books from stored data.
  const DEMO_TRIP_IDS = new Set(['kyoto-autumn', 'hakodate-winter', 'setouchi-summer', 'paris-autumn', 'iceland-winter', 'melbourne-spring', 'newyork-summer', 'seoul-autumn', 'morocco-spring', 'taipei-winter']);
  const isDemoTrip = trip => !!(trip && trip.body && trip.body.demo) || DEMO_TRIP_IDS.has(trip && trip.id);
  const field = (l, n, v = '', type = 'text', extra = '') =>
    `<label>${l}<input name="${n}" type="${type}" value="${esc(v)}" ${extra}></label>`;
  const opts = (l, n, a, v) =>
    `<label>${l}<select name="${n}">${a.map((t, i) => `<option value="${i}" ${i == v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;

  function msg(t) {
    $('#toast').textContent = t;
    clearTimeout(tm);
    tm = setTimeout(() => { $('#toast').textContent = ''; }, 3800);
  }

  function copyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      msg('已複製到剪貼簿');
    } catch {
      msg('請手動選取文字複製');
    }
    ta.remove();
  }

  function pop(title, html, fn, label = '儲存') {
    panel.innerHTML = `<form><div class="row"><h2>${esc(title)}</h2>${action('關閉', 'TF.closePanel()', 'X', 'iconOnly')}</div>${html}${fn ? `<button class="primary full">${esc(label)}</button>` : ''}</form>`;
    panel.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      if (fn) {
        panel.close();
        fn(data);
      }
    };
    if (!panel.open) panel.showModal();
  }

  function confirmModal(title, message, onConfirm, confirmLabel = '確定') {
    pop(title, `<p style="margin:14px 0 6px;color:var(--ink-text)">${esc(message)}</p>`, () => onConfirm(), confirmLabel);
  }

  let persistWarned = false;
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(me)); }
    catch {
      if (!persistWarned) { persistWarned = true; msg('瀏覽器儲存空間不足，最新修改可能沒有存下來，請先下載備份'); }
    }
  }

  const BACKUP_KEY = 'travel_fragments_last_backup';
  function lastBackupAt() { try { return localStorage.getItem(BACKUP_KEY) || ''; } catch { return ''; } }
  function backupNoticeHTML() {
    const at = lastBackupAt();
    const ageDays = at ? (Date.now() - Date.parse(at)) / 86400000 : Infinity;
    if (ageDays < 14) return '';
    try { const d = +localStorage.getItem('tf_backup_dismiss') || 0; if (Date.now() - d < 7 * 86400000) return ''; } catch {}
    const when = at ? `上次備份 ${at.slice(0, 10)}` : '尚未備份';
    return `<div class="shareBanner backupLine" role="note"><span>${when}，資料只存在這台瀏覽器</span>${btn('立即備份', 'TF.backup()', 'primary')}<button type="button" aria-label="關閉提醒" onclick="TF.dismissBackup()">✕</button></div>`;
  }

  function download(name, data, type = 'application/json') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  /* === Dates, Seasons, Country & Five Continents Inference === */
  function days(x, i) {
    const d = new Date((x.start || '2026-12-26') + 'T12:00Z');
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  }
  const date = i => days(b, i);
  const span = x => (x.start || '').replaceAll('-', '.') + ' — ' + days(x, Math.max(0, (x.days || 1) - 1)).slice(5).replace('-', '.');
  const items = i => (b.items || []).filter(a => a.day === i);

  function seasonOf(x) { return TFBookCover.seasonOf(x?.start); }

  function countryOf(x) {
    if (x?.country && x.country.trim()) return x.country.trim();
    const text = (x?.name || '') + ' ' + (x?.items || []).map(a => a.place || '').join(' ');
    for (const [name, info] of Object.entries(COUNTRY_DB)) {
      if (info.match.test(text)) return name;
    }
    if (x?.zone === 'Asia/Tokyo') return '日本';
    if (x?.zone === 'Asia/Seoul') return '韓國';
    if (x?.zone === 'Asia/Taipei') return '台灣';
    if (x?.zone === 'Asia/Bangkok') return '泰國';
    if (x?.zone === 'Europe/Paris') return '法國';
    if (x?.zone === 'Europe/London') return '英國';
    if (/^America\//.test(x?.zone || '')) return '美國';
    if (/^Australia\//.test(x?.zone || '')) return '澳洲';
    return '其他';
  }

  function continentOf(x) {
    if (x?.continent && CONTINENTS.includes(x.continent)) return x.continent;
    const c = countryOf(x);
    if (COUNTRY_DB[c]) return COUNTRY_DB[c].continent;
    if (/^Europe\//.test(x?.zone || '')) return '歐洲';
    if (/^America\//.test(x?.zone || '')) return '美洲';
    if (/^(Australia|Pacific)\//.test(x?.zone || '')) return '大洋洲';
    if (/^Africa\//.test(x?.zone || '')) return '非洲';
    return '亞洲';
  }

  const inks = ['#0b44c9', '#206753', '#e52b32', '#e9a900', '#4285f4', '#34a853', '#fbbc05', '#ea4335', '#f04e98', '#00b4aa', '#f06414', '#8a4fff'];
  /* Custom swatches Moose adds by hex code, kept in prefs so revisiting a
     place reuses its colour without hunting the code again. Entries are
     {hex:'#rrggbb', name:''}; presets above are never deletable. */
  const normHex = s => {
    const m = String(s || '').trim().replace(/^#/, '');
    if (/^[a-f0-9]{6}$/i.test(m)) return '#' + m.toLowerCase();
    if (/^[a-f0-9]{3}$/i.test(m)) return '#' + [...m].map(c => c + c).join('').toLowerCase();
    return null;
  };
  const customInks = () => (Array.isArray(me.prefs?.customInks) ? me.prefs.customInks : [])
    .map(x => ({ hex: normHex(x?.hex), name: String(x?.name || '').slice(0, 24) }))
    .filter(x => x.hex && !inks.includes(x.hex));
  /* Preset swatches Moose hid to declutter; system colours are never
     deleted and can be restored from edit mode. */
  const hiddenInks = () => (Array.isArray(me.prefs?.hiddenInks) ? me.prefs.hiddenInks : [])
    .map(normHex).filter(x => x && inks.includes(x));
  const bindState = { i: 0, editing: false, editHex: null, ink: null };
  const captureBindInk = () => { const el = panel.querySelector('input[name="ink"]'); if (el) bindState.ink = el.value.toLowerCase(); };
  const ink = x => (/^#[a-f0-9]{6}$/i.test(x?.ink) ? x.ink : inks[x?.color || 0] || inks[0]);
  const cut = x => seasonOf(x).cut;
  const vol = x => String(Number(x?.vol) || 1).padStart(2, '0');
  const nextVol = () => Math.max(0, ...me.trips.map(t => +vol(t.body))) + 1;

  function spineWidth(x) {
    const d = Math.max(1, Number(x?.days) || 3);
    return Math.min(24, Math.max(17, 15.5 + d * 1.15)) + 'px';
  }

  function binding(x) {
    const c = cut(x);
    const col = ink(x);
    const luma = parseInt(col.slice(1, 3), 16) * 0.299 + parseInt(col.slice(3, 5), 16) * 0.587 + parseInt(col.slice(5, 7), 16) * 0.114;
    const textCol = luma > 156 ? '#162239' : '#ffffff';
    return `--ink:${col};--cut:${c}%;--text:${textCol};--w:${spineWidth(x)}`;
  }

  /* === Covers (Kyushu Vol. 03 Original Vector + Editorial Geometric Covers) === */
  const isKyushuOrig = x => x?.name === '九州冬旅' && vol(x) === '03' && !x.customCover;

  function kyushuCoverSVG(x) {
    const col = ink(x);
    return `<svg viewBox="0 0 420 592" xmlns="http://www.w3.org/2000/svg" aria-label="九州冬旅原版封面">
      <rect width="420" height="592" fill="#ffffff"/>
      <text x="18" y="182" font-family="'Noto Sans TC','PingFang TC',sans-serif" font-weight="900" font-size="140" letter-spacing="-8" fill="#1d1e20">九州</text>
      <line x1="346" y1="48" x2="346" y2="195" stroke="#1d1e20" stroke-width="2.4"/>
      <text x="376" y="76" font-family="'Noto Sans TC',sans-serif" font-weight="700" font-size="30" text-anchor="middle" fill="#1d1e20">九</text>
      <text x="376" y="114" font-family="'Noto Sans TC',sans-serif" font-weight="700" font-size="30" text-anchor="middle" fill="#1d1e20">州</text>
      <text x="376" y="146" font-family="'Noto Sans TC',sans-serif" font-weight="700" font-size="22" text-anchor="middle" fill="#1d1e20">•</text>
      <text x="376" y="182" font-family="'Noto Sans TC',sans-serif" font-weight="700" font-size="30" text-anchor="middle" fill="#1d1e20">冬</text>
      <polygon points="36,214 316,144 406,364 306,544 102,452 14,312" fill="${col}"/>
      <path d="M14,312 L130,264 L180,266 L244,212 L284,212 L360,256" fill="none" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/>
      <path d="M244,212 L226,252 M244,212 L252,258 M244,212 L276,244" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="226" cy="336" rx="112" ry="38" fill="none" stroke="#ffffff" stroke-width="9"/>
      <ellipse cx="242" cy="342" rx="48" ry="15" fill="#ffffff"/>
      <path d="M44,372 L182,394 L406,364" fill="none" stroke="#ffffff" stroke-width="6"/>
      <path d="M100,452 L254,406 L402,366" fill="none" stroke="#ffffff" stroke-width="6"/>
      <text x="350" y="476" transform="rotate(-53 350 476)" font-family="Arial,sans-serif" font-weight="800" font-size="31" letter-spacing="2" fill="#ffffff">KYUSHU</text>
      <rect x="22" y="492" width="272" height="72" fill="#ffffff"/>
      <rect x="24" y="500" width="58" height="60" fill="${col}"/>
      <text x="53" y="541" font-family="Arial,sans-serif" font-weight="800" font-size="32" text-anchor="middle" fill="#ffffff">03</text>
      <rect x="82" y="500" width="204" height="60" fill="#ffffff" stroke="#1d1e20" stroke-width="2"/>
      <text x="94" y="521" font-family="Arial,sans-serif" font-weight="700" font-size="16" fill="#1d1e20">2026.12.26–12.31</text>
      <line x1="94" y1="530" x2="274" y2="530" stroke="#1d1e20" stroke-width="1.2"/>
      <text x="94" y="549" font-family="'Noto Sans TC',sans-serif" font-weight="600" font-size="13.5" fill="#1d1e20">福岡・熊本・阿蘇・高千穗</text>
    </svg>`;
  }

  function coverArtSVG(x) {
    const col = ink(x);
    const s = seasonOf(x).name;
    if (s === '春') {
      return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" fill="${col}" fill-opacity=".1"/>
        <circle cx="176" cy="54" r="36" fill="${col}" fill-opacity=".22"/>
        <path d="M0,124 Q65,86 128,112 T240,94 L240,160 L0,160 Z" fill="${col}" fill-opacity=".86"/>
        <path d="M0,138 Q84,114 166,134 T240,124 L240,160 L0,160 Z" fill="${col}"/>
      </svg>`;
    }
    if (s === '夏') {
      return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" fill="${col}" fill-opacity=".09"/>
        <circle cx="62" cy="48" r="24" fill="${col}"/>
        <path d="M0,104 Q48,88 96,104 T192,104 T240,104 L240,160 L0,160 Z" fill="${col}" fill-opacity=".42"/>
        <path d="M0,122 Q60,108 120,122 T240,122 L240,160 L0,160 Z" fill="${col}"/>
      </svg>`;
    }
    if (s === '秋') {
      return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" fill="${col}" fill-opacity=".1"/>
        <polygon points="18,160 94,54 170,160" fill="${col}" fill-opacity=".68"/>
        <polygon points="104,160 168,72 232,160" fill="${col}"/>
        <circle cx="192" cy="44" r="16" fill="${col}" fill-opacity=".28"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
      <rect width="240" height="160" fill="${col}" fill-opacity=".1"/>
      <polygon points="0,160 76,68 148,130 198,84 240,160" fill="${col}"/>
      <polygon points="76,68 95,94 76,88 60,96" fill="#ffffff" fill-opacity=".85"/>
    </svg>`;
  }

  function coverKeyOf(x) {
    const explicit=x?.readerDetails?.cover;
    return Object.hasOwn(TFBookCover.designs,explicit)?explicit:(({1:'hongkong',2:'bangkok',3:'kyushu',4:'busan'})[Number(x?.vol)] || 'generic');
  }
  function sharedCover(x) {
    if (!window.TFBookCover) return '';
    return TFBookCover.markup({body:x, vol:vol(x), days:x.days||1, coverKey:coverKeyOf(x), palette:ink(x), date:i=>days(x,i)});
  }
  function face(x) {
    const cover = sharedCover(x);
    if (cover) {
      return `<div class="front original" style="${binding(x)}">${cover}<i></i></div>`;
    }
    if (isKyushuOrig(x)) {
      return `<div class="front original" style="${binding(x)}">${kyushuCoverSVG(x)}<i></i></div>`;
    }
    const artHTML = x.customCover
      ? `<img src="${x.customCover}" alt="${esc(x.name)} 封面">`
      : coverArtSVG(x);
    return `<div class="front" style="${binding(x)}">
      <div class="edition">
        <small>TRAVEL / FRAGMENTS</small>
        <b>${esc(x.name)}</b>
        <div class="artbox">${artHTML}</div>
        <div class="meta"><strong>${vol(x)}</strong><span>${span(x)}<br>${x.days} DAYS · ${seasonOf(x).name}</span></div>
      </div>
      <i></i>
    </div>`;
  }

  /* === Visited Countries World Atlas (Auto-tags every visited country) === */
  function project(lat, lon) {
    return [((lon + 180) / 360) * 1000, ((90 - lat) / 180) * 500];
  }
  /* World map paths: Natural Earth 110m countries, simplified, equirectangular 1000x500 */
  const WORLD_BASE = 'M1000.0,294.6L1000.0,296.0L996.5,297.3L996.1,296.2L1000.0,294.6ZM994.8,298.6L996.4,299.0L996.0,300.4L992.7,300.5L993.5,298.3L994.8,298.6ZM0.6,294.5L0.0,296.0L0.6,294.5ZM594.2,252.6L604.7,258.6L604.9,260.2L608.9,263.0L607.6,266.4L609.6,269.0L608.9,273.6L612.0,278.7L609.8,280.3L601.4,282.6L596.0,282.0L593.7,276.2L585.4,273.2L582.3,268.1L581.5,262.5L585.4,259.3L584.5,253.2L594.2,252.6ZM475.9,173.2L475.9,178.1L466.8,178.0L466.8,185.1L464.2,185.3L464.1,190.8L452.6,191.7L452.7,190.5L459.0,190.3L461.4,184.2L465.3,181.2L468.4,175.3L475.6,174.7L475.9,173.2ZM742.7,113.3L738.2,115.4L738.1,118.2L736.6,119.4L731.1,118.5L729.1,123.5L722.1,125.2L724.6,130.1L722.7,130.8L722.9,132.4L719.8,131.0L706.1,129.7L704.1,131.9L697.7,131.4L690.6,137.0L685.3,135.6L684.8,133.4L683.4,133.3L683.6,130.6L680.3,128.5L672.3,129.2L662.5,123.4L655.4,125.0L655.5,135.3L650.2,132.4L645.8,133.9L645.8,131.1L642.6,130.2L639.7,126.1L642.4,126.3L642.5,124.3L647.3,124.3L647.3,119.9L642.2,119.3L636.4,121.1L633.5,117.4L629.1,115.6L632.1,109.8L634.9,111.5L635.3,109.4L641.0,106.4L645.4,106.3L654.8,109.4L657.7,108.2L665.7,109.6L670.4,108.9L671.1,107.6L666.6,105.7L671.4,102.8L669.4,100.9L670.7,100.0L691.9,96.2L696.8,96.8L697.7,99.6L704.2,99.9L704.0,101.4L713.6,98.6L712.6,99.5L722.3,108.7L723.8,107.3L727.6,108.9L731.6,108.1L737.6,112.0L741.2,111.6L742.7,113.3ZM655.5,135.3L655.4,125.0L662.5,123.4L672.3,129.2L680.3,128.5L683.6,130.6L683.4,133.3L684.8,133.4L685.3,135.6L688.8,135.7L689.6,137.0L697.1,132.6L695.6,134.7L702.9,136.5L699.4,138.5L696.1,138.3L696.3,136.2L692.6,136.9L690.4,140.2L688.1,140.1L687.3,141.3L689.4,141.9L690.0,144.0L688.4,146.8L684.8,146.2L684.9,144.5L678.3,142.0L673.3,138.7L671.9,135.9L668.0,135.5L666.6,132.7L662.9,131.2L658.1,133.8L658.6,135.2L655.5,135.3ZM891.7,257.2L901.6,260.7L905.5,265.2L910.1,266.9L910.8,268.4L908.3,268.7L908.9,270.5L918.6,279.4L910.9,278.1L905.7,272.4L902.1,271.2L898.0,272.9L898.4,275.0L896.2,275.9L891.8,275.3L891.7,257.2ZM924.0,260.2L925.4,262.5L924.5,263.2L923.4,260.5L918.5,257.6L919.3,256.9L924.0,260.2ZM920.3,266.2L915.9,267.5L912.0,266.0L916.2,265.3L917.1,263.9L917.3,265.4L918.9,265.2L921.2,263.2L920.9,261.6L922.6,261.5L923.1,263.5L920.3,266.2ZM929.9,264.8L933.0,268.9L931.0,268.2L929.9,264.8ZM891.7,257.2L891.8,275.3L889.3,273.0L882.3,273.4L885.2,270.3L883.1,265.0L871.3,259.8L869.4,261.4L866.6,257.8L871.4,256.2L867.3,256.1L862.6,252.6L867.7,251.0L872.2,252.2L873.4,257.7L876.3,259.4L881.8,254.7L891.7,257.2ZM847.1,274.7L845.7,278.2L842.9,278.4L844.4,275.8L847.1,274.7ZM872.8,269.2L873.6,265.1L874.2,267.3L872.8,269.2ZM827.5,238.5L825.9,241.0L827.9,243.6L827.4,244.9L830.5,247.5L827.3,247.8L826.4,252.2L823.8,254.1L822.6,261.1L822.2,260.2L819.1,261.4L814.6,258.7L811.3,259.7L810.3,258.3L806.2,258.2L805.8,254.4L802.6,248.8L804.6,244.4L807.0,247.9L813.5,245.8L816.1,246.6L818.4,246.0L821.8,238.0L827.5,238.5ZM859.4,257.8L862.4,258.6L863.4,260.7L855.3,259.4L855.9,257.9L859.4,257.8ZM852.4,260.5L850.0,258.8L852.8,258.7L852.4,260.5ZM855.4,244.0L857.5,246.9L857.3,249.3L855.9,249.0L855.8,252.5L853.9,247.2L855.4,244.0ZM841.5,247.6L847.9,246.1L843.6,249.3L833.8,249.3L833.4,251.4L835.9,253.9L842.6,251.7L842.4,253.0L837.5,255.3L842.1,264.8L840.6,265.7L839.5,264.7L840.9,262.4L837.5,262.7L836.0,257.3L834.2,258.1L834.5,265.4L832.8,265.8L831.6,264.9L831.9,259.7L829.9,257.8L832.8,249.6L835.8,246.4L841.5,247.6ZM834.2,278.5L830.5,276.5L833.1,276.0L835.5,277.7L834.2,278.5ZM837.1,273.7L841.4,272.5L841.0,274.0L833.1,274.5L835.3,272.9L837.1,273.7ZM828.5,273.2L830.9,274.2L824.3,275.1L827.5,272.5L828.5,273.2ZM801.4,267.8L801.7,268.8L807.1,269.1L807.7,268.0L812.8,269.3L813.8,271.1L821.4,273.3L818.2,274.3L792.7,269.0L794.6,266.4L801.4,267.8ZM789.9,253.0L791.4,256.5L794.7,258.5L793.9,266.3L790.9,266.3L785.0,261.7L775.7,249.5L773.9,244.9L764.7,234.8L770.8,235.4L779.6,244.2L782.4,244.2L784.7,246.1L788.4,249.7L787.3,252.0L789.9,253.0ZM309.3,396.2L311.8,399.6L319.3,401.9L315.4,403.5L309.4,402.4L309.3,396.2ZM339.9,333.9L337.5,345.6L341.0,348.0L342.3,352.5L339.6,356.1L335.5,357.6L326.8,357.9L327.4,363.0L325.7,364.0L319.1,364.1L319.5,366.8L322.9,366.8L323.7,368.2L318.9,370.8L317.9,375.1L313.1,376.5L312.3,378.6L317.7,381.2L316.7,383.7L307.9,390.9L310.7,395.4L300.2,394.5L299.1,390.8L296.3,389.9L296.1,387.0L299.1,384.0L300.9,374.9L302.2,374.4L300.6,372.8L301.5,371.6L299.6,367.4L300.7,366.8L301.6,358.1L303.3,357.1L302.4,351.8L304.5,350.0L306.1,345.0L304.1,337.1L306.5,329.1L310.3,324.7L310.0,318.1L313.0,316.7L313.6,313.2L315.9,310.6L319.5,311.3L321.2,313.3L322.3,311.1L325.4,311.2L331.0,316.3L339.5,319.9L337.2,325.3L345.3,326.1L349.6,321.0L351.0,324.8L339.9,333.9ZM309.3,396.2L309.4,402.4L314.0,402.5L310.7,404.5L302.8,402.9L292.6,396.8L302.5,400.2L304.8,397.0L309.3,396.2ZM306.7,298.8L309.9,303.9L309.0,306.6L311.6,313.5L313.9,313.9L313.0,316.7L310.0,318.1L310.3,324.7L306.5,329.1L304.1,337.1L306.1,345.0L304.5,350.0L302.4,351.8L303.3,357.1L301.6,358.1L300.7,366.8L299.6,367.4L301.5,371.6L300.6,372.8L302.2,374.4L300.9,374.9L299.1,384.0L296.1,387.0L296.3,389.9L299.1,390.8L300.2,394.5L309.5,395.3L303.2,396.9L302.8,399.5L301.6,399.6L291.8,395.2L290.0,385.2L294.1,380.4L289.9,379.6L292.5,377.1L293.5,372.5L296.6,373.5L298.0,367.7L296.1,367.0L295.3,370.5L293.5,370.1L296.6,359.1L295.6,353.2L296.8,353.1L301.6,340.1L301.4,330.2L303.0,326.8L305.3,309.4L304.5,301.0L306.7,298.8ZM581.5,262.5L582.3,268.1L585.4,273.2L579.8,273.7L578.8,282.8L582.3,283.8L582.5,286.8L580.4,286.8L575.5,282.2L573.8,283.1L567.4,280.4L561.5,280.8L560.4,270.3L555.8,269.3L552.8,272.2L548.5,272.4L545.4,266.3L533.8,266.1L537.8,262.5L540.5,263.8L544.5,259.8L545.6,254.8L549.0,251.2L551.5,238.3L554.1,236.0L562.2,238.8L563.4,236.9L571.3,235.4L576.0,235.5L579.0,238.1L582.5,237.2L585.6,240.3L585.5,243.5L586.6,243.9L583.0,248.3L580.6,257.9L581.5,262.5ZM615.5,254.7L613.9,252.4L613.8,242.3L617.0,238.2L624.9,236.1L635.9,223.7L636.0,218.3L642.0,216.6L640.4,224.4L635.0,235.2L615.5,254.7ZM608.9,263.0L604.9,260.2L604.7,258.6L594.2,252.6L594.1,249.7L597.3,244.7L594.5,238.2L598.1,234.7L600.4,237.6L605.9,240.0L609.9,240.5L613.2,238.2L616.3,239.1L613.8,242.3L613.9,252.4L615.5,254.7L611.8,257.1L608.9,263.0ZM568.2,227.1L565.2,225.1L565.4,222.0L561.9,214.9L560.9,215.0L564.0,206.4L566.4,206.6L566.2,194.4L569.4,194.4L569.4,188.9L602.4,188.9L604.1,198.3L606.7,200.0L602.4,202.9L600.8,212.3L595.2,220.5L594.4,225.9L592.2,216.2L591.0,216.0L589.1,216.7L590.0,219.2L587.1,222.7L583.3,221.4L580.5,223.9L574.3,223.7L571.6,221.1L569.6,221.5L568.2,225.2L566.4,226.1L568.2,227.1ZM566.2,195.6L566.4,206.6L564.0,206.4L560.9,215.0L561.9,214.9L563.5,219.0L560.3,220.6L558.3,223.7L552.3,225.0L549.9,228.1L542.4,229.4L541.6,225.6L538.8,223.5L539.4,222.2L543.0,222.3L540.5,213.0L538.8,212.9L537.6,210.1L538.8,206.4L542.4,203.8L544.2,193.4L541.9,190.8L541.3,186.5L544.1,185.0L566.2,195.6ZM300.8,195.2L300.8,199.9L293.2,199.0L299.1,198.1L296.1,195.4L296.7,194.7L300.8,195.2ZM300.8,199.9L301.1,194.8L305.7,195.4L310.2,198.3L309.2,199.4L303.7,198.8L301.7,201.1L300.8,199.9ZM996.5,52.5L1000.0,51.3L1000.0,53.2L996.5,52.5ZM636.4,121.1L629.7,126.1L635.0,133.9L632.8,135.7L626.3,131.9L611.0,129.3L601.9,124.3L606.2,121.6L604.6,120.5L608.7,119.3L606.2,119.2L606.3,117.9L610.4,116.9L611.3,112.2L598.2,109.5L597.3,107.8L595.1,107.6L595.5,106.2L593.8,104.6L588.3,105.3L587.0,102.6L590.8,101.8L585.4,97.7L585.8,95.7L578.3,94.0L575.8,90.3L577.0,89.5L576.2,86.9L580.9,83.3L578.0,81.9L587.5,75.4L583.4,73.5L584.6,71.7L582.1,69.6L583.9,67.2L580.7,64.0L583.3,61.9L579.0,60.1L579.4,58.2L589.3,55.8L601.4,58.2L614.1,62.6L614.2,64.5L606.6,66.7L592.2,64.9L596.7,66.9L597.1,71.1L602.8,72.6L603.2,71.3L601.5,70.1L603.3,69.0L610.0,70.8L612.3,70.1L610.5,68.1L616.9,65.3L622.1,66.5L623.7,64.6L621.4,62.9L622.7,61.2L620.7,59.5L628.5,60.4L630.1,62.0L626.5,62.3L626.6,63.9L628.7,64.8L649.2,58.7L651.3,58.9L648.6,60.6L663.3,58.7L666.5,60.3L669.7,58.5L666.8,56.9L668.2,56.0L676.4,56.8L690.3,60.9L692.2,59.4L689.3,57.3L685.9,57.1L686.8,55.8L685.3,52.7L694.3,47.1L701.6,47.8L702.2,49.4L699.6,51.6L702.2,54.5L701.6,58.3L704.6,60.0L698.0,65.8L701.2,66.2L708.5,61.8L706.9,60.2L708.2,58.4L705.1,58.1L704.4,56.6L706.7,53.8L703.1,51.5L708.0,49.7L707.4,47.7L710.2,49.2L709.1,51.8L712.1,52.4L710.8,50.3L715.5,49.3L726.4,50.7L723.9,48.4L723.6,45.4L741.2,44.6L738.9,43.2L742.1,41.3L759.0,38.8L779.9,37.7L783.3,35.3L789.9,34.2L794.6,35.1L790.8,35.8L797.1,36.2L797.9,37.6L808.5,36.9L817.0,39.3L816.3,40.8L803.9,43.9L813.9,44.5L815.4,46.3L821.0,45.1L842.2,47.3L842.4,45.2L852.7,45.7L857.2,47.1L858.5,48.9L856.8,50.1L864.7,53.4L867.4,50.5L871.8,51.7L888.5,51.4L886.5,48.8L890.2,47.6L915.3,49.4L924.9,53.2L941.7,53.1L944.0,54.3L943.6,56.3L947.1,57.1L966.2,56.7L971.0,59.2L974.5,58.3L972.2,56.5L973.5,55.3L988.1,55.9L1000.0,58.4L1000.0,69.5L992.8,70.5L998.3,75.0L997.9,76.9L992.7,76.3L982.4,78.7L973.1,83.7L969.2,81.7L961.9,83.9L960.7,82.9L954.3,83.7L950.0,88.2L950.1,89.3L953.3,90.0L952.9,94.0L950.4,94.1L949.2,96.4L950.3,97.6L945.5,99.0L944.5,102.2L940.4,102.9L939.5,105.7L935.5,108.3L931.8,96.2L933.1,92.3L935.6,89.4L939.9,88.7L954.6,80.2L956.9,76.2L953.5,76.5L951.8,78.8L944.8,81.8L942.5,78.4L935.3,79.3L928.4,84.0L930.7,85.7L920.2,86.7L920.4,84.7L916.1,84.3L912.6,85.7L895.0,86.0L875.4,98.0L879.7,98.3L883.8,100.7L885.6,99.3L888.6,99.5L892.6,102.5L889.1,115.4L874.6,129.4L870.9,131.1L867.4,129.8L863.3,132.7L864.7,127.5L864.0,125.1L869.7,124.6L875.1,115.3L863.9,117.2L862.7,114.6L859.4,112.7L854.6,111.8L849.9,103.4L843.3,101.5L833.8,103.5L835.4,105.7L831.4,110.7L827.4,112.5L817.7,110.4L807.4,113.5L801.3,113.1L796.9,110.3L788.0,110.9L784.0,109.7L783.5,107.6L774.6,105.4L771.7,108.3L772.9,109.9L770.2,111.9L756.2,108.9L742.7,113.3L741.2,111.6L737.6,112.0L731.6,108.1L727.6,108.9L723.8,107.3L722.3,108.7L712.6,99.5L713.6,98.6L704.0,101.4L704.2,99.9L697.7,99.6L696.8,96.8L691.9,96.2L670.7,100.0L669.4,100.9L671.4,102.8L666.6,105.7L671.1,107.6L670.4,108.9L665.7,109.6L657.7,108.2L654.8,109.4L645.4,106.3L641.0,106.4L635.3,109.4L634.9,111.5L632.1,109.8L629.1,115.6L633.5,117.4L636.4,121.1ZM760.5,24.9L766.5,24.3L778.3,28.4L777.6,30.9L771.5,31.2L759.2,29.4L757.1,27.4L753.3,26.8L760.5,24.9ZM785.7,29.8L792.7,31.4L791.9,32.5L776.2,33.6L781.3,29.9L785.7,29.8ZM885.6,38.5L903.0,40.1L900.8,42.2L886.0,42.7L880.5,40.9L882.0,39.0L885.6,38.5ZM911.7,40.7L918.7,41.4L915.5,42.5L905.9,41.2L911.7,40.7ZM888.5,46.2L894.6,44.8L898.9,46.6L888.5,46.2ZM624.6,26.1L643.1,25.8L632.2,27.7L629.2,27.1L630.8,26.2L624.6,26.1ZM563.1,99.1L554.6,98.8L559.1,96.7L563.2,97.6L563.1,99.1ZM648.6,45.1L655.3,42.7L654.5,41.4L669.9,38.2L689.3,36.3L691.3,37.4L662.4,43.6L653.9,49.0L654.5,51.3L659.8,53.6L649.1,53.4L648.4,52.2L643.3,51.5L642.9,50.0L645.8,49.4L645.7,47.8L651.2,45.5L648.6,45.1ZM897.0,100.8L897.9,106.2L901.8,114.0L897.7,113.0L896.0,117.1L898.7,119.9L898.6,121.8L896.5,120.2L894.7,122.3L894.9,108.5L893.3,105.7L893.6,101.9L896.1,100.7L895.0,99.4L896.3,99.0L897.0,100.8ZM14.1,63.3L13.8,65.0L15.7,65.7L15.1,63.7L22.6,64.1L28.1,66.7L20.7,68.2L19.6,71.5L11.2,69.7L10.5,68.5L4.6,68.4L3.0,67.4L3.6,66.4L0.3,67.0L1.6,68.3L0.0,69.5L0.0,58.4L14.1,63.3ZM3.6,53.1L0.0,53.2L0.0,51.3L6.7,52.0L3.6,53.1ZM592.9,122.3L601.5,123.7L594.1,126.8L592.6,126.2L593.2,124.9L590.2,124.1L592.9,122.3ZM280.6,175.6L283.8,176.2L280.8,176.6L280.6,175.6ZM283.9,174.9L286.1,176.1L285.6,178.1L283.9,174.9ZM282.8,180.0L284.6,184.0L282.2,181.7L282.8,180.0ZM330.0,394.0L337.4,391.9L339.6,393.2L335.0,395.0L333.8,394.0L331.4,395.3L330.0,394.0ZM542.1,28.7L547.2,27.6L559.8,30.7L552.9,31.8L547.6,36.6L544.2,36.7L538.2,35.1L540.7,34.1L531.2,30.9L529.0,28.7L536.6,27.7L542.1,28.7ZM586.4,56.8L579.4,58.2L580.6,56.2L577.0,55.1L572.7,56.0L568.7,59.3L559.0,57.3L555.6,58.2L555.2,60.0L550.0,59.5L549.2,61.1L546.6,61.1L537.7,70.0L538.7,71.0L537.7,72.1L534.9,72.0L533.1,74.6L533.3,78.3L535.1,79.7L534.2,83.0L530.6,86.5L528.8,84.8L523.3,88.0L519.6,88.7L515.7,87.3L513.9,77.9L529.2,70.9L541.0,61.6L553.3,56.1L564.0,55.0L568.2,52.7L578.2,52.3L586.9,54.3L583.3,55.0L586.4,56.8ZM576.1,27.6L564.0,29.4L548.2,26.9L563.7,26.0L576.1,27.6ZM568.7,33.7L557.6,34.2L559.5,33.5L557.8,32.6L563.6,32.1L568.7,33.7ZM370.1,20.5L392.7,17.9L424.7,18.0L442.1,20.2L411.4,21.7L438.7,23.0L435.6,24.6L456.2,22.5L464.5,23.0L466.1,24.2L444.3,27.3L450.7,27.4L445.3,31.2L445.4,34.3L448.7,36.2L439.8,37.1L444.9,38.6L445.6,41.0L442.6,41.2L446.2,43.6L440.0,43.8L443.2,45.0L442.3,45.9L434.5,46.4L438.0,48.3L438.1,49.5L431.1,49.1L438.5,51.5L439.6,53.7L434.6,54.2L429.0,51.6L430.0,53.5L426.8,54.9L437.9,55.2L422.9,59.8L411.7,60.8L405.0,64.8L389.4,68.2L387.0,69.9L385.6,73.7L381.1,75.9L382.2,78.1L379.5,83.1L365.9,80.9L356.6,73.3L354.8,69.0L350.9,66.4L351.9,64.3L350.1,63.4L352.8,60.1L357.0,59.1L358.7,55.8L351.5,57.5L348.1,56.6L349.0,53.3L357.2,54.0L350.0,51.3L344.9,51.0L348.0,48.4L340.8,42.5L337.2,41.4L337.3,40.2L329.8,38.6L309.7,38.7L301.7,36.1L314.5,35.1L296.4,33.2L296.8,32.1L317.5,29.5L318.5,28.4L311.0,27.5L327.1,24.1L326.0,22.9L341.1,21.7L352.7,22.5L360.0,21.0L376.3,23.2L369.7,21.7L370.1,20.5ZM691.5,385.1L696.0,386.8L695.2,388.1L691.0,388.3L691.5,385.1ZM847.1,274.7L853.7,273.3L847.5,276.1L847.1,274.7ZM580.5,330.4L581.5,331.3L578.1,334.8L575.0,333.0L578.0,330.1L580.5,330.4ZM339.9,333.9L341.7,333.6L350.6,339.0L352.2,340.9L350.5,345.5L347.4,347.1L343.8,346.8L337.7,344.2L339.9,333.9ZM351.7,343.8L351.0,342.2L352.2,340.9L350.6,339.0L341.7,333.6L339.9,333.9L351.0,324.8L351.0,322.6L349.6,321.0L348.3,321.5L349.2,316.7L346.1,316.5L345.0,312.1L339.1,311.4L338.4,306.0L340.3,300.5L338.1,298.0L338.2,295.3L332.9,295.2L331.9,288.3L321.3,284.6L318.3,282.1L318.5,277.1L314.9,277.6L310.4,280.6L304.0,280.6L304.2,276.4L299.5,277.9L296.6,276.3L297.2,275.1L294.5,270.9L296.9,268.4L297.5,264.7L305.9,261.9L307.2,253.1L305.5,248.5L307.7,247.3L306.1,247.0L306.1,245.2L312.4,244.3L313.7,246.9L317.9,247.8L324.0,243.9L321.5,243.1L321.2,239.5L320.0,238.7L324.7,239.5L330.6,237.4L331.3,235.6L333.4,236.1L334.6,239.0L333.4,242.3L336.0,246.3L340.7,244.6L344.5,245.0L344.5,243.0L352.9,244.1L357.5,238.3L359.7,244.7L361.2,245.2L359.2,249.4L360.0,250.2L364.9,250.7L365.0,253.4L367.2,251.6L375.3,254.3L376.2,257.5L379.4,256.6L388.9,258.0L396.6,263.4L401.1,264.3L403.5,270.4L402.4,275.0L392.6,286.3L390.9,299.6L386.3,310.9L383.4,313.8L376.0,314.9L367.6,319.1L365.3,321.9L364.2,329.7L351.7,343.8ZM306.9,280.4L310.4,280.6L314.9,277.6L318.5,277.1L318.3,282.1L321.3,284.6L331.9,288.3L332.9,295.2L338.2,295.3L338.1,298.0L340.3,300.5L339.3,305.5L335.8,303.8L328.4,304.5L325.9,311.8L322.3,311.1L321.2,313.3L319.5,311.3L315.9,310.6L311.6,313.5L309.0,306.6L309.9,303.9L306.7,298.8L308.4,295.8L307.4,291.5L309.3,284.9L306.9,280.4ZM314.2,246.5L312.4,244.3L306.1,245.2L306.1,247.0L307.7,247.3L305.5,248.5L307.2,253.1L305.9,261.9L303.6,260.4L305.4,257.6L303.3,256.3L297.0,256.4L291.4,250.2L284.9,248.9L280.6,245.3L285.8,239.3L283.7,229.9L285.4,228.0L284.8,226.3L289.8,223.8L291.9,219.2L296.1,218.8L301.7,215.6L301.9,217.3L297.5,221.0L296.4,224.6L297.8,224.8L300.1,230.6L305.3,230.7L307.3,233.1L312.9,233.1L311.6,237.5L313.0,240.8L311.6,242.2L314.2,246.5ZM285.1,225.9L285.4,228.0L283.7,229.9L282.8,226.9L280.2,225.0L276.7,226.9L277.8,229.0L275.3,229.9L273.0,227.5L269.9,227.6L269.6,223.7L273.8,225.6L280.5,223.5L285.1,225.9ZM270.7,223.4L269.6,223.7L269.5,227.2L264.0,222.0L263.6,223.5L262.1,222.4L261.3,219.7L267.6,219.6L270.7,223.4ZM267.6,219.6L261.9,219.2L256.5,214.1L264.1,208.9L269.0,208.3L267.6,219.6ZM269.0,208.3L264.1,208.9L257.5,213.9L255.9,211.4L251.8,209.9L255.8,205.9L263.9,205.6L269.0,208.3ZM251.8,209.9L256.3,211.7L255.8,213.5L249.7,211.8L251.8,209.9ZM243.8,209.6L245.1,205.4L248.7,205.4L246.0,202.1L247.2,202.1L247.2,200.5L252.4,200.5L252.1,205.9L254.9,206.3L251.8,209.9L249.7,211.8L243.8,209.6ZM252.4,200.5L255.3,199.0L254.6,204.1L253.0,205.9L252.4,200.5ZM331.3,235.6L330.6,237.4L324.7,239.5L320.0,238.7L321.2,239.5L321.5,243.1L324.0,243.9L315.8,248.0L311.6,242.2L313.0,240.8L311.6,237.5L312.9,233.1L307.3,233.1L305.3,230.7L300.1,230.6L297.8,224.8L296.4,224.6L297.5,221.0L301.9,217.3L300.1,218.3L301.0,221.0L299.8,222.6L300.8,224.8L302.0,224.6L301.7,219.5L305.1,218.4L305.7,216.2L310.6,220.7L316.0,220.4L319.7,222.0L321.3,220.4L328.1,220.2L325.7,221.1L331.0,223.9L331.5,226.2L334.0,226.8L329.4,233.4L331.3,235.6ZM342.9,244.7L337.4,246.5L334.3,245.0L333.4,242.3L334.6,239.0L333.4,236.1L329.4,233.4L334.0,226.8L341.3,233.4L338.8,238.7L342.9,244.7ZM348.5,243.6L344.5,243.0L344.5,245.0L342.9,244.7L340.0,240.7L338.8,238.7L341.3,233.4L350.1,234.0L348.7,236.4L350.0,239.9L348.5,243.6ZM290.6,250.4L290.2,254.3L283.8,258.3L281.6,262.6L280.0,263.8L276.5,262.3L278.4,257.4L277.8,256.2L276.8,257.5L275.1,256.2L275.2,252.9L277.5,247.9L281.0,246.2L284.9,248.9L290.6,250.4ZM315.9,198.6L317.8,199.4L313.4,200.1L313.6,198.6L315.9,198.6ZM284.5,198.6L288.3,200.3L285.5,200.8L282.4,199.4L284.5,198.6ZM271.5,185.6L282.4,187.5L293.9,193.7L284.0,194.8L285.9,193.3L283.0,192.4L281.3,190.0L271.8,187.8L272.8,187.1L264.0,189.2L271.5,185.6ZM586.6,311.8L577.8,309.7L577.0,306.9L572.7,303.6L570.2,299.3L575.1,299.8L580.4,294.6L584.1,293.1L591.2,296.4L590.7,306.4L586.6,311.8ZM581.8,311.4L575.3,315.5L571.3,320.8L564.8,320.2L560.0,324.2L558.0,324.5L555.3,318.8L555.3,310.7L558.0,310.6L558.1,300.7L564.4,299.6L565.5,300.8L570.2,299.3L572.7,303.6L577.0,306.9L577.8,309.7L581.8,311.4ZM555.3,318.8L555.3,329.1L551.3,330.7L546.7,328.0L545.4,329.4L542.3,325.3L539.6,311.4L532.6,298.1L537.4,297.1L539.1,298.4L550.7,298.1L552.7,299.4L559.4,299.8L566.8,298.0L569.7,298.8L565.5,300.8L564.4,299.6L558.1,300.7L558.0,310.6L555.3,310.7L555.3,318.8ZM453.6,212.2L451.0,209.1L455.2,204.3L459.5,203.9L466.2,209.4L468.0,215.4L453.7,215.6L453.2,213.5L461.5,212.5L458.1,211.5L453.6,212.2ZM468.0,215.4L466.2,209.4L467.6,207.3L484.6,206.9L482.1,180.7L486.3,180.6L508.7,195.3L508.8,197.1L511.9,196.8L511.9,203.2L510.1,206.8L497.0,208.4L491.4,212.4L488.9,212.6L485.5,217.5L485.0,221.2L477.7,221.6L474.6,215.8L471.8,217.1L468.0,215.4ZM452.6,191.7L464.1,190.8L464.2,185.3L466.8,185.1L466.8,178.0L475.9,178.1L475.9,173.9L486.3,180.6L482.1,180.7L484.6,206.9L467.6,207.3L466.2,209.4L459.5,203.9L454.3,205.2L454.8,194.2L452.6,191.7ZM507.5,232.6L505.2,232.9L504.6,224.6L502.1,220.9L504.0,217.9L507.9,216.0L510.0,217.6L510.5,220.2L507.6,226.4L507.5,232.6ZM541.3,186.5L541.9,190.8L544.2,193.4L542.4,203.8L538.8,206.4L537.6,210.1L538.8,212.9L540.5,213.0L539.4,215.3L536.3,212.2L534.2,213.8L530.5,212.8L525.0,214.4L521.7,212.9L518.9,213.6L515.1,211.5L511.4,212.4L510.0,217.6L507.9,216.0L506.0,216.8L506.0,214.9L502.8,214.3L501.0,208.5L510.1,206.8L511.9,203.2L511.9,196.8L533.3,184.8L539.3,187.5L541.3,186.5ZM507.5,232.6L507.6,226.4L510.3,222.0L510.2,215.1L512.1,211.8L515.1,211.5L518.9,213.6L521.7,212.9L525.0,214.4L530.5,212.8L534.2,213.8L536.3,212.2L540.5,216.4L532.6,230.6L530.7,231.5L528.1,230.4L525.6,232.1L523.6,236.7L516.4,238.2L512.0,232.6L507.5,232.6ZM540.3,214.3L543.0,222.3L539.4,222.2L538.8,223.5L541.6,225.6L542.9,228.6L540.4,232.7L540.2,236.9L544.1,241.6L544.3,245.2L539.8,243.8L526.8,243.7L527.2,241.5L523.6,237.5L524.3,234.8L528.1,230.4L530.7,231.5L532.6,230.6L537.7,220.0L540.0,217.9L540.3,214.3ZM502.5,219.5L504.6,224.6L505.2,232.9L502.9,233.5L499.9,220.3L502.5,219.5ZM500.1,219.4L502.9,233.5L494.5,236.9L492.1,236.1L491.0,232.6L492.9,227.2L491.8,219.5L500.1,219.4ZM477.7,221.6L482.8,220.8L488.0,223.3L492.1,223.2L492.9,227.2L491.0,232.6L492.1,236.1L487.1,235.6L478.6,237.9L479.0,234.1L476.1,232.0L476.9,226.9L478.2,226.2L476.9,222.8L477.7,221.6ZM461.9,215.0L471.8,217.1L474.6,215.8L477.7,221.6L476.9,222.8L478.2,226.2L477.0,228.6L474.4,229.7L472.9,226.3L470.8,226.8L469.1,222.1L465.5,222.7L463.2,225.3L458.0,219.3L461.8,217.2L461.9,215.0ZM453.7,215.6L461.9,215.0L461.8,217.2L458.0,219.3L453.7,215.6ZM476.6,228.6L476.1,232.0L479.0,234.1L478.6,237.9L468.2,231.2L471.6,226.6L472.9,226.3L474.4,229.7L476.6,228.6ZM463.2,225.3L465.5,222.7L469.1,222.1L471.6,226.6L468.2,231.2L464.0,228.3L463.2,225.3ZM485.0,221.2L488.1,213.3L497.0,208.4L501.0,208.5L502.8,214.3L506.0,214.9L505.4,217.7L502.5,219.5L491.8,219.5L492.1,223.2L488.0,223.3L485.0,221.2ZM576.0,235.5L567.8,235.8L563.4,236.9L562.2,238.8L554.1,236.0L551.3,240.3L547.6,239.6L544.5,243.7L540.2,234.9L542.4,229.4L549.9,228.1L552.3,225.0L558.3,223.7L560.3,220.6L563.5,219.0L565.4,222.0L565.2,225.1L576.0,235.5ZM551.3,240.3L549.0,251.2L545.6,254.8L544.5,259.8L540.5,263.8L539.3,262.5L536.8,263.6L535.1,262.3L533.1,264.0L530.8,261.1L532.9,259.5L531.9,257.7L534.9,255.4L538.9,256.9L540.1,253.7L538.5,249.9L539.7,246.7L536.9,246.3L536.3,243.7L544.3,245.2L547.6,239.6L551.3,240.3ZM531.3,243.7L536.0,243.6L536.9,246.3L539.7,246.7L538.5,249.9L540.1,253.7L538.9,256.9L534.9,255.4L531.9,257.7L532.9,259.5L530.8,261.1L524.4,253.1L526.4,247.2L531.3,247.1L531.3,243.7ZM526.8,243.7L531.3,243.7L531.3,247.1L526.4,247.2L526.8,243.7ZM585.4,273.2L592.3,276.9L592.5,284.5L590.8,288.1L592.3,288.8L583.8,291.1L584.1,293.1L580.4,294.6L575.1,299.8L568.6,298.2L564.5,298.7L560.8,294.7L560.9,285.8L566.7,285.9L566.4,280.4L571.5,282.7L575.5,282.2L580.4,286.8L582.5,286.8L582.3,283.8L578.8,282.8L579.0,275.5L580.6,273.4L585.4,273.2ZM591.0,275.6L593.7,276.2L595.2,278.2L596.0,287.7L599.1,290.6L599.4,294.2L597.3,296.7L595.5,295.0L595.7,290.6L590.8,288.1L593.0,279.2L591.0,275.6ZM596.0,282.0L604.1,282.1L612.0,278.7L613.3,290.8L609.6,296.4L603.9,298.9L596.6,305.0L598.8,311.4L598.5,317.0L591.7,320.4L590.5,321.5L591.2,324.3L589.1,324.3L586.6,311.8L590.7,306.4L591.2,296.4L584.3,294.1L583.8,291.1L592.3,288.8L595.7,290.6L595.5,295.0L597.3,296.7L599.4,294.2L599.1,290.6L596.0,287.7L596.0,282.0ZM589.1,324.3L586.9,325.8L585.2,324.3L586.2,321.5L588.4,321.8L589.1,324.3ZM536.1,263.3L533.8,266.1L533.1,264.0L535.1,262.3L536.1,263.3ZM534.2,266.9L545.4,266.3L548.5,272.4L552.8,272.2L555.8,269.3L560.4,270.3L561.5,280.8L566.7,281.2L566.7,285.9L560.9,285.8L560.8,294.7L564.5,298.7L559.4,299.8L552.7,299.4L550.7,298.1L539.1,298.4L537.4,297.1L532.6,298.1L533.8,290.1L538.2,281.4L534.2,266.9ZM584.6,256.7L585.4,259.3L581.5,262.5L580.6,257.9L584.6,256.7ZM599.2,159.1L597.2,161.5L598.4,163.6L597.0,168.1L595.2,163.3L597.5,158.1L599.5,157.6L599.2,159.1ZM599.5,157.6L597.6,158.1L600.0,153.8L601.2,153.9L599.5,157.6ZM637.6,284.6L639.9,293.6L638.0,293.6L638.3,296.9L630.8,319.3L626.1,321.1L622.3,319.4L620.4,313.3L620.6,309.3L623.5,304.0L622.1,298.4L623.5,295.0L628.6,293.8L632.5,290.5L633.0,288.0L634.1,288.3L636.7,283.4L637.6,284.6ZM598.3,162.5L597.0,162.9L597.7,159.6L598.7,160.0L598.3,162.5ZM453.6,212.2L458.1,211.5L461.5,212.5L453.2,213.5L453.6,212.2ZM526.3,165.8L525.2,160.8L521.1,157.4L520.9,155.3L522.6,153.7L523.4,147.4L526.4,146.3L528.4,146.6L528.3,148.0L530.6,147.0L529.4,148.9L530.0,153.2L528.2,154.6L531.9,158.0L531.8,160.1L527.6,162.8L527.7,165.2L526.3,165.8ZM475.9,173.9L475.9,169.9L485.4,166.7L489.7,164.2L489.9,162.1L496.4,160.4L494.0,152.3L496.6,150.8L504.1,148.3L523.4,147.4L522.6,153.7L520.9,155.3L521.1,157.4L525.2,160.8L527.2,168.3L527.0,176.4L525.9,177.5L528.6,182.3L529.9,181.8L533.3,184.8L515.8,195.6L508.8,197.1L508.7,195.3L475.9,173.9ZM598.7,160.0L599.2,159.1L602.3,160.2L607.8,157.3L608.9,160.7L602.8,162.5L605.6,165.3L600.2,168.9L597.0,168.1L598.7,160.0ZM643.3,182.7L650.0,183.0L655.8,177.6L656.3,178.6L656.7,180.8L655.2,180.8L655.5,183.0L652.8,187.5L644.4,186.1L643.3,182.7ZM641.1,181.2L642.5,177.5L643.4,180.0L642.7,181.6L641.1,181.2ZM633.3,166.7L634.5,170.7L629.4,169.2L631.4,166.5L633.3,166.7ZM608.9,160.7L607.8,157.3L613.9,154.4L614.7,149.0L618.8,146.2L624.4,146.7L628.0,150.9L626.2,155.6L631.5,159.8L632.9,161.9L632.5,163.9L634.9,166.9L631.4,166.5L629.4,169.2L624.2,168.9L616.4,163.4L608.9,160.7ZM653.4,186.9L655.2,180.8L656.7,180.8L659.5,183.7L663.1,184.5L666.1,188.0L662.5,193.3L660.6,193.8L660.3,197.4L652.2,202.9L647.5,203.7L644.4,197.2L652.8,194.4L654.6,188.9L653.4,186.9ZM656.3,178.6L656.6,176.7L656.3,178.6ZM964.5,294.1L966.2,295.7L964.5,294.1ZM963.3,293.5L962.9,290.6L964.6,293.7L963.3,293.5ZM785.0,216.1L784.3,212.8L786.1,210.5L789.7,210.0L794.6,211.4L795.8,209.5L798.3,210.5L798.9,212.4L798.6,215.7L793.9,217.9L795.1,219.6L787.5,220.5L785.0,216.1ZM798.3,210.5L795.8,209.5L794.6,211.4L792.3,210.4L793.3,206.7L788.8,199.3L780.7,201.4L781.3,195.9L779.5,195.8L778.1,193.3L781.1,190.5L782.8,191.2L782.4,188.0L783.8,187.6L786.7,192.3L790.1,192.3L791.2,194.8L788.6,196.5L791.9,198.1L798.1,205.8L798.3,210.5ZM778.1,193.3L772.9,195.3L770.5,198.8L774.7,205.1L772.8,208.0L776.6,217.0L773.8,222.4L773.6,213.5L769.9,203.0L764.9,206.3L761.6,205.5L762.0,199.4L760.2,195.2L756.6,192.6L756.4,190.3L757.4,190.8L758.8,188.1L759.2,183.1L761.4,183.7L764.2,176.2L767.8,174.3L769.8,174.8L770.4,171.5L772.0,171.3L774.1,173.6L774.1,178.0L771.5,180.3L771.1,183.6L774.1,183.2L774.7,185.7L776.5,186.3L775.7,188.6L778.9,190.1L781.0,189.3L778.1,193.3ZM862.9,132.2L860.2,134.4L860.3,136.4L854.3,139.6L853.8,141.1L856.1,143.4L848.0,145.4L846.4,144.1L848.3,140.6L845.2,139.1L847.4,137.3L852.4,133.8L856.1,134.8L855.7,133.3L861.1,130.6L862.9,132.2ZM743.8,113.1L756.2,108.9L770.2,111.9L772.9,109.9L771.7,108.3L774.6,105.4L783.5,107.6L784.0,109.7L788.0,110.9L796.9,110.3L801.3,113.1L807.4,113.5L817.7,110.4L824.1,111.4L820.8,116.3L821.5,117.4L828.0,116.5L832.7,119.3L832.4,120.3L826.2,120.4L815.2,125.5L810.8,124.7L809.3,126.5L810.6,128.5L806.7,130.9L791.6,134.5L780.1,131.5L767.6,131.3L764.7,127.1L752.6,124.2L751.6,123.0L752.7,119.8L750.8,117.5L744.5,115.0L743.8,113.1ZM770.4,171.5L769.8,174.8L767.8,174.3L764.2,176.2L761.4,183.7L759.2,183.1L758.8,188.1L757.4,188.8L756.0,184.4L754.7,186.2L753.2,184.7L756.6,180.6L749.8,179.8L749.5,177.9L746.0,176.5L745.0,178.4L747.0,179.9L744.7,181.9L746.4,182.7L746.9,189.7L741.6,190.3L740.3,194.0L736.3,195.9L728.3,204.0L723.1,205.8L721.8,221.2L720.4,221.4L719.1,223.5L720.0,224.4L717.4,225.2L715.4,227.9L712.8,225.3L704.3,205.6L701.8,190.7L695.8,192.0L692.1,188.6L693.5,187.6L692.6,186.5L689.4,184.2L691.2,182.3L697.3,182.3L694.9,176.4L693.1,175.2L696.2,172.3L699.4,172.5L709.1,160.4L706.8,159.0L704.9,154.7L706.2,153.5L713.5,153.7L716.2,151.4L719.2,154.7L720.0,158.3L719.9,159.8L717.9,159.4L718.7,162.5L725.3,166.2L722.5,170.0L731.4,174.0L744.6,176.6L744.8,172.6L746.5,172.0L746.8,174.7L749.3,175.8L755.6,175.4L754.7,172.9L762.7,168.7L765.0,169.4L767.0,168.2L768.3,169.9L767.4,171.1L770.4,171.5ZM757.4,188.8L756.6,192.6L753.9,186.8L751.4,186.7L750.8,189.3L747.3,188.7L746.4,182.7L744.7,181.9L747.0,179.9L745.0,178.4L746.0,176.5L749.5,177.9L749.8,179.8L756.6,180.6L753.2,184.7L754.7,186.2L756.0,184.4L757.4,188.8ZM754.7,172.9L755.6,175.4L746.8,174.7L750.0,171.4L754.7,172.9ZM744.8,172.6L744.6,176.6L742.3,176.7L731.4,174.0L722.5,170.0L723.5,167.4L726.5,165.5L738.4,171.7L744.8,172.6ZM716.2,151.4L713.5,153.7L706.2,153.5L704.9,154.7L706.8,159.0L709.1,160.4L699.4,172.5L696.2,172.3L693.1,175.2L694.9,176.4L697.3,182.3L691.2,182.3L689.4,184.2L687.3,183.5L684.4,179.4L670.8,180.3L671.9,177.1L675.9,175.7L674.2,171.5L669.1,167.1L673.7,168.6L684.3,167.0L685.9,163.0L692.5,161.4L692.4,159.7L695.3,157.3L694.3,155.5L696.9,155.6L698.9,152.4L698.0,149.8L699.6,148.6L708.8,146.9L711.6,150.3L716.2,151.4ZM684.8,146.2L692.2,146.8L696.7,143.1L698.2,143.7L699.6,147.9L703.5,145.8L708.8,146.9L698.0,149.8L698.9,152.4L696.9,155.6L694.3,155.5L695.3,157.3L692.4,159.7L692.5,161.4L685.9,163.0L684.3,167.0L673.7,168.6L669.1,167.1L671.6,164.6L671.4,162.8L669.3,162.4L668.2,158.4L670.0,151.0L675.0,151.7L679.3,149.1L679.9,146.9L682.6,145.4L684.8,146.2ZM688.4,146.8L690.0,144.0L689.4,141.9L687.3,141.3L688.1,140.1L690.4,140.2L692.6,136.9L696.3,136.2L695.7,137.5L697.3,138.2L693.2,138.6L693.0,140.2L704.7,140.5L705.4,143.0L708.0,143.4L708.3,146.1L703.5,145.8L699.6,147.9L698.2,143.7L696.7,143.1L692.2,146.8L688.4,146.8ZM697.1,132.6L699.6,131.0L704.1,131.9L706.1,129.7L719.8,131.0L722.9,132.4L717.2,135.6L713.6,135.9L712.6,137.7L707.7,137.9L704.7,140.5L693.0,140.2L693.2,138.6L699.4,138.5L702.9,136.5L695.6,134.7L697.1,132.6ZM645.8,133.9L650.2,132.4L654.0,135.4L658.6,135.2L658.1,133.8L662.9,131.2L666.6,132.7L668.0,135.5L671.9,135.9L673.3,138.7L678.3,142.0L684.9,144.5L684.8,146.2L682.6,145.4L679.9,146.9L679.3,149.1L672.9,152.0L670.0,151.0L669.8,148.6L659.3,144.4L654.2,144.5L649.8,146.7L649.7,141.8L647.5,140.9L648.2,139.0L646.4,138.8L647.0,136.5L652.0,136.2L649.2,133.0L647.0,133.7L646.7,135.7L645.8,133.9ZM634.9,166.9L632.5,163.9L632.9,161.9L631.5,159.8L626.2,155.6L628.0,150.9L622.8,144.5L622.5,140.5L624.4,139.7L628.2,142.4L633.5,140.0L633.4,142.2L636.7,145.6L641.2,147.6L649.5,147.3L657.3,144.1L669.8,148.6L668.1,156.5L669.3,156.9L668.2,158.4L669.3,162.4L671.4,162.8L671.6,164.6L669.1,167.1L674.2,171.5L675.9,175.7L671.9,177.1L670.8,180.3L659.4,178.5L658.3,175.1L652.0,176.4L648.6,175.5L643.1,172.6L639.2,166.3L635.9,165.8L634.9,166.9ZM599.2,159.1L601.7,155.0L599.7,151.6L602.1,147.7L617.6,146.6L614.7,149.0L613.9,154.4L602.3,160.2L599.2,159.1ZM629.2,142.3L621.3,138.2L621.1,135.9L624.9,135.4L626.6,136.6L626.7,139.2L629.1,140.4L629.2,142.3ZM530.6,86.5L534.2,83.0L535.1,79.7L533.3,78.3L533.1,74.6L534.9,72.0L537.7,72.1L538.7,71.0L537.7,70.0L546.6,61.1L549.2,61.1L550.0,59.5L555.2,60.0L555.6,58.2L557.3,58.0L565.4,61.3L566.4,66.6L561.6,67.4L558.9,69.4L559.4,71.1L549.6,75.7L547.6,79.6L552.2,83.1L549.6,86.2L546.7,86.9L544.1,94.2L540.7,93.9L539.2,96.1L536.0,96.2L530.6,86.5ZM578.3,94.0L585.8,95.7L585.4,97.7L590.8,101.8L587.0,102.6L588.3,105.3L585.9,105.4L584.9,107.4L570.4,105.8L565.4,106.7L565.2,100.2L570.9,99.2L573.9,96.8L573.6,95.5L578.3,94.0ZM588.3,105.3L593.8,104.6L595.5,106.2L595.1,107.6L597.3,107.8L598.2,109.5L611.3,112.2L610.4,116.9L597.1,121.5L597.3,123.0L588.2,121.3L588.0,120.3L585.4,120.6L582.2,124.2L579.7,124.2L578.4,123.6L580.2,121.0L583.4,121.0L579.6,116.3L576.5,115.4L569.1,117.4L563.1,117.0L561.3,115.5L563.3,113.8L562.6,112.6L566.5,109.9L565.4,106.7L570.4,105.8L584.9,107.4L585.9,105.4L588.3,105.3ZM565.2,100.2L566.1,103.6L564.4,104.2L566.7,109.2L562.6,112.6L563.3,113.8L560.0,112.6L555.1,113.3L548.8,110.1L544.9,109.9L541.7,108.0L539.1,102.8L539.2,100.7L549.0,97.6L565.2,100.2ZM547.2,116.3L544.5,120.3L540.6,121.0L533.8,119.1L530.7,120.1L526.3,119.2L527.5,117.8L535.9,118.1L535.8,115.9L537.8,114.2L545.8,114.5L547.2,116.3ZM561.3,115.5L563.1,117.0L558.4,121.3L551.3,122.9L545.0,119.9L545.4,117.5L547.2,116.3L549.6,117.3L557.8,114.9L561.3,115.5ZM573.9,116.1L579.6,116.3L583.4,121.0L580.2,121.0L578.4,123.6L578.1,120.0L573.9,116.1ZM578.4,123.6L582.2,124.2L580.1,125.2L579.3,128.6L575.7,127.3L571.0,128.6L563.7,128.3L563.1,126.2L559.9,125.6L556.2,121.9L564.3,116.4L569.1,117.4L573.9,116.1L578.1,120.0L578.4,123.6ZM573.6,95.5L573.9,96.8L570.9,99.2L565.2,100.2L563.1,99.1L563.2,97.6L559.1,96.7L558.5,94.4L569.1,93.4L573.6,95.5ZM575.8,90.3L578.3,94.0L573.6,95.5L569.1,93.4L558.5,94.4L559.9,90.5L562.6,89.6L564.8,91.6L567.0,91.6L567.5,89.5L569.9,89.0L575.8,90.3ZM577.7,84.8L575.8,90.3L567.5,89.5L567.9,87.8L565.1,87.2L564.8,85.6L577.7,84.8ZM562.9,127.1L563.7,128.3L571.0,128.6L575.7,127.3L579.3,128.6L576.9,131.7L577.8,133.3L572.5,133.8L572.5,135.2L563.8,135.2L562.2,132.4L563.9,130.0L562.5,128.8L562.9,127.1ZM573.0,151.9L568.7,153.0L565.3,152.0L565.8,150.8L573.0,151.9ZM563.8,135.2L573.9,134.5L572.4,136.6L565.9,137.0L567.8,138.5L562.9,138.2L566.8,145.4L564.2,144.7L565.0,146.1L563.3,146.4L564.3,148.8L562.5,148.9L560.2,147.7L556.0,139.9L558.4,136.5L563.8,135.2ZM624.4,146.7L602.1,147.7L600.4,150.5L599.4,149.2L600.4,148.2L596.4,147.8L594.5,149.4L585.1,148.1L582.5,149.6L576.8,148.2L573.1,143.9L574.5,141.7L572.7,140.4L575.8,137.7L580.1,137.6L581.2,135.5L586.5,135.9L593.1,133.3L597.7,133.2L606.5,136.3L618.4,134.5L621.1,135.9L621.3,138.2L624.4,139.7L622.5,140.5L624.4,146.7ZM572.5,133.8L577.8,133.3L580.5,135.3L573.2,138.5L572.4,136.6L573.9,134.5L572.5,133.8ZM558.4,136.5L556.0,139.9L553.9,138.2L553.6,132.8L554.8,131.4L557.0,132.7L558.4,136.5ZM546.0,120.8L552.3,122.5L553.9,124.3L552.8,125.4L544.3,124.4L543.8,125.5L551.3,132.0L544.5,129.1L541.4,124.8L537.9,124.6L538.1,123.6L542.6,123.7L546.0,120.8ZM516.8,110.8L517.2,112.6L515.8,112.4L516.8,110.8ZM517.1,108.9L515.8,112.4L507.0,107.9L513.8,107.0L517.1,108.9ZM519.2,101.4L519.0,104.9L516.6,106.0L517.1,108.9L513.8,107.0L509.2,107.4L513.1,102.5L519.2,101.4ZM474.9,133.7L477.0,132.6L477.7,133.9L481.5,133.7L482.3,135.1L479.2,139.9L480.5,144.2L478.2,147.7L475.3,147.6L475.4,143.7L473.5,142.4L475.6,136.8L474.9,133.7ZM482.8,100.4L483.2,102.4L481.1,104.8L476.2,106.5L472.3,106.1L474.5,103.2L473.1,100.3L479.0,96.9L479.0,99.8L482.8,100.4ZM960.5,308.6L964.2,311.6L963.2,312.2L959.7,310.2L955.6,305.8L960.5,308.6ZM950.3,279.1L951.1,280.1L949.2,280.1L948.1,278.3L950.3,279.1ZM949.1,276.7L946.1,273.1L949.1,276.7ZM946.8,277.4L944.0,277.2L943.6,275.7L946.8,277.4ZM943.4,272.3L944.2,273.7L939.5,270.6L943.4,272.3ZM936.5,269.5L937.6,270.4L934.8,268.3L936.5,269.5ZM727.2,229.1L726.8,232.0L723.2,233.4L721.4,227.2L722.6,222.7L727.2,229.1ZM804.1,199.5L801.8,198.6L801.7,196.2L807.7,194.2L808.4,195.3L806.5,198.1L804.1,199.5ZM722.9,132.4L722.7,130.8L724.6,130.1L722.1,125.2L729.1,123.5L731.1,118.5L736.6,119.4L738.1,118.2L738.2,115.4L743.8,113.1L744.5,115.0L750.8,117.5L752.7,119.8L751.6,123.0L752.6,124.2L764.7,127.1L767.6,131.3L780.1,131.5L791.6,134.5L803.5,131.9L810.6,128.5L809.3,126.5L810.8,124.7L815.2,125.5L826.2,120.4L832.4,120.3L832.7,119.3L828.0,116.5L821.5,117.4L820.8,116.3L824.1,111.4L827.4,112.5L831.4,110.7L835.4,105.7L833.8,103.5L839.6,101.6L849.9,103.4L854.6,111.8L859.4,112.7L862.7,114.6L863.9,117.2L875.1,115.3L869.7,124.6L864.0,125.1L864.3,130.8L862.9,130.8L862.9,132.2L861.1,130.6L855.7,133.3L856.1,134.8L852.4,133.8L845.2,139.1L836.3,142.0L839.4,137.7L837.9,136.3L826.5,142.4L832.5,146.8L835.6,144.8L839.9,146.0L840.3,147.4L836.4,148.2L831.0,153.0L834.0,154.6L838.6,162.0L838.6,164.0L836.8,164.8L839.1,167.1L838.0,171.6L836.5,171.8L829.6,181.8L821.9,186.7L807.7,190.6L806.8,193.5L805.2,193.7L805.2,190.6L797.3,189.4L796.0,188.3L796.5,186.7L792.6,185.1L782.4,188.0L782.8,191.2L781.3,191.1L781.0,189.3L778.9,190.1L775.7,188.6L776.5,186.3L774.7,185.7L774.1,183.2L771.1,183.6L771.5,180.3L774.1,178.0L774.1,173.6L772.0,171.3L767.4,171.1L768.3,169.9L767.0,168.2L765.0,169.4L762.7,168.7L757.0,172.5L750.0,171.4L746.7,174.2L746.5,172.0L738.4,171.7L718.7,162.5L717.9,159.4L719.9,159.8L720.0,158.3L719.2,154.7L716.2,151.4L711.6,150.3L708.3,146.1L708.0,143.4L705.4,143.0L704.7,140.5L707.7,137.9L712.6,137.7L713.6,135.9L717.2,135.6L722.9,132.4ZM527.6,97.3L523.7,97.3L522.5,92.9L529.4,89.6L528.5,92.0L530.3,93.2L526.8,95.9L527.6,97.3ZM534.4,94.1L535.3,95.5L533.6,97.8L530.7,96.2L530.3,95.1L534.4,94.1ZM628.9,133.7L632.8,135.7L635.0,133.9L640.0,138.2L637.7,138.4L635.8,143.6L633.4,142.2L633.5,140.0L629.2,142.3L629.1,140.4L626.7,139.2L627.5,138.3L624.9,135.4L629.2,135.9L628.9,133.7ZM628.2,142.4L624.4,139.7L627.1,140.4L628.2,142.4ZM611.0,129.3L626.3,131.9L629.5,135.6L615.4,134.6L615.1,131.5L611.0,129.3ZM835.6,214.7L834.2,212.6L837.6,213.7L836.8,216.1L835.6,214.7ZM840.5,222.3L841.5,219.8L843.1,219.6L842.6,221.5L844.7,218.8L844.4,221.4L841.7,224.9L840.5,222.3ZM851.0,226.6L851.5,230.0L850.5,232.6L849.5,229.7L848.2,231.1L848.3,234.5L845.1,232.9L845.1,229.6L843.4,228.2L839.1,230.8L838.7,230.0L839.8,227.7L843.0,225.9L844.0,227.1L848.5,225.0L848.4,222.9L850.6,224.2L851.0,226.6ZM829.2,224.1L825.5,226.8L832.0,218.4L832.5,220.7L829.2,224.1ZM839.8,199.4L840.3,202.5L838.0,205.7L838.1,210.2L844.3,211.7L844.7,215.2L841.5,212.4L840.8,213.4L839.0,211.7L835.1,211.5L836.1,209.7L834.9,210.0L833.1,207.2L835.3,198.6L839.8,199.4ZM839.0,218.3L838.6,217.0L842.0,217.8L838.9,221.0L839.0,218.3ZM848.6,216.2L849.4,219.3L847.3,218.6L848.0,221.2L846.7,221.8L845.3,218.1L846.9,218.3L846.9,217.2L845.2,215.1L848.6,216.2ZM778.0,232.0L780.8,232.8L781.0,234.2L783.7,232.7L786.0,234.7L789.5,246.4L787.6,246.6L781.6,242.3L778.0,232.0ZM827.5,238.5L821.8,238.0L818.4,246.0L813.5,245.8L807.0,247.9L805.1,246.3L804.6,244.4L808.8,244.9L809.4,242.5L813.9,241.4L817.2,237.4L818.5,238.9L820.4,238.0L820.7,234.9L824.2,230.8L831.1,235.0L827.5,238.5ZM820.7,234.9L820.4,238.0L818.5,238.9L817.2,237.4L820.7,234.9ZM538.4,120.8L545.0,119.9L546.0,120.8L542.6,123.7L538.1,123.6L538.4,120.8ZM579.4,58.2L579.0,60.1L583.3,61.9L580.7,64.0L583.9,67.2L582.1,69.6L584.6,71.7L583.4,73.5L587.5,75.4L586.5,76.8L578.0,81.9L563.5,83.8L559.2,81.3L559.8,78.6L558.5,76.1L559.8,74.5L570.6,69.1L565.5,65.6L565.4,61.3L557.3,58.0L559.0,57.3L568.7,59.3L572.7,56.0L577.0,55.1L580.6,56.2L579.4,58.2ZM562.7,113.7L560.8,115.8L557.8,114.9L549.6,117.3L546.9,115.4L551.5,112.5L562.7,113.7ZM541.7,108.0L552.4,112.5L547.1,115.0L542.4,113.8L539.8,115.1L534.8,112.4L534.0,110.4L541.7,108.0ZM601.2,209.9L602.4,202.9L606.7,200.0L609.1,205.8L619.7,214.7L617.6,215.2L611.2,209.7L605.3,208.4L604.4,210.5L601.2,209.9ZM338.4,306.0L339.1,311.4L345.0,312.1L346.1,316.5L349.2,316.7L347.8,323.9L345.3,326.1L337.2,325.3L339.5,319.9L331.0,316.3L325.9,311.8L328.4,304.5L335.8,303.8L338.4,306.0ZM644.4,197.2L647.5,203.7L645.5,204.5L644.9,206.7L625.0,214.7L620.8,214.9L618.3,207.7L620.5,201.2L630.6,202.9L636.4,198.3L644.4,197.2ZM597.1,168.5L600.2,168.9L604.2,166.7L605.6,165.3L602.8,162.5L608.9,160.7L616.4,163.4L624.2,168.9L631.8,169.4L639.3,175.9L639.6,178.9L642.7,181.6L644.4,186.1L653.4,186.9L654.6,188.9L652.8,194.4L636.4,198.3L630.6,202.9L620.5,201.2L618.8,204.6L613.7,195.9L608.7,190.9L606.9,184.2L604.1,182.5L597.6,172.0L596.2,172.1L597.1,168.5ZM590.9,152.4L596.0,150.9L594.4,152.6L590.9,152.4ZM590.9,152.4L594.5,152.8L591.6,154.0L589.6,152.5L590.9,152.4ZM569.4,188.9L569.4,194.4L566.2,194.4L566.2,195.6L544.1,185.0L539.3,187.5L529.9,181.8L528.6,182.3L525.9,177.5L527.0,176.4L526.3,165.8L527.7,165.2L527.6,162.8L531.8,160.1L531.9,158.0L542.3,160.4L543.6,162.8L553.0,165.9L555.7,163.9L555.1,161.8L557.9,159.1L563.6,159.3L569.2,161.4L569.4,188.9ZM632.7,227.8L624.9,236.1L621.3,236.2L616.3,239.1L613.2,238.2L609.9,240.5L600.4,237.6L596.4,231.7L591.5,228.4L594.0,226.7L595.2,220.5L599.6,215.1L601.2,209.9L604.4,210.5L605.3,208.4L611.2,209.7L615.6,212.6L617.6,215.2L616.0,219.3L618.8,219.6L618.2,220.6L621.3,224.5L632.7,227.8ZM617.6,215.2L620.3,215.6L618.7,217.4L619.8,218.2L618.8,219.6L616.0,219.3L617.6,215.2ZM636.0,218.3L635.9,223.7L632.7,227.8L621.3,224.5L618.2,220.6L619.8,218.2L622.5,221.0L636.0,218.3ZM594.2,252.6L582.2,253.7L583.0,248.3L586.6,243.9L585.5,243.5L586.8,239.5L592.8,239.5L594.5,238.2L595.8,240.1L597.3,244.7L594.1,249.7L594.2,252.6ZM584.5,253.2L585.4,256.4L580.6,257.9L581.4,254.5L584.5,253.2ZM551.6,131.5L545.7,127.7L543.8,125.5L544.3,124.4L553.8,125.4L554.0,129.0L551.6,131.5ZM562.2,132.4L563.8,135.2L557.2,135.9L557.7,133.2L562.2,132.4ZM552.3,122.5L556.2,121.9L559.9,125.6L563.1,126.2L562.3,127.8L563.9,130.0L562.6,132.1L559.9,132.7L560.5,131.4L557.8,129.8L556.3,131.1L553.4,129.1L554.4,127.7L552.3,122.5ZM555.8,131.7L553.8,133.7L551.3,132.0L553.4,129.1L556.5,130.8L555.8,131.7ZM557.2,133.7L555.8,131.7L557.3,130.0L560.5,131.4L557.2,133.7ZM328.7,220.1L330.8,219.8L330.7,221.9L327.9,222.0L328.7,220.1ZM585.6,240.3L582.5,237.2L577.7,237.8L569.8,228.3L566.4,226.1L568.2,225.2L569.6,221.5L571.6,221.1L574.3,223.7L580.5,223.9L583.3,221.4L587.1,222.7L590.0,219.2L589.1,216.7L592.2,216.2L594.4,225.9L591.5,228.4L594.7,229.9L598.1,234.7L592.8,239.5L585.6,240.3Z';
  const WORLD_COUNTRIES = {"CAN": "M158.8,113.9L146.0,108.8L144.9,104.6L141.3,103.5L140.8,101.2L137.5,99.2L138.9,94.7L134.1,92.9L129.6,87.7L123.7,83.9L118.2,86.4L113.8,83.3L108.3,82.5L108.4,56.4L120.8,58.6L139.5,55.0L141.4,56.2L144.1,54.2L150.7,57.0L154.4,55.1L154.8,57.2L162.6,56.1L179.9,58.6L183.6,60.0L179.7,61.4L184.7,62.0L194.6,61.2L197.6,62.8L200.6,61.4L197.7,60.2L199.5,59.3L205.1,58.9L210.2,61.1L218.2,62.1L226.5,61.7L226.2,60.0L228.7,59.5L233.0,60.4L233.0,63.1L234.8,60.9L237.0,60.9L238.2,58.1L232.0,55.3L232.2,52.2L235.5,50.2L242.0,51.9L245.8,55.0L243.3,56.4L248.5,57.0L248.5,59.8L252.2,57.6L255.5,59.4L254.7,61.5L257.4,63.3L262.3,58.9L262.4,55.9L270.5,56.5L274.2,57.9L274.4,59.3L272.3,60.7L274.3,62.2L273.9,63.6L268.5,65.5L261.8,65.1L257.4,70.1L248.0,73.3L247.9,75.1L244.6,75.5L238.2,80.8L237.0,86.3L241.1,86.7L243.6,91.4L247.5,90.9L263.9,96.4L271.5,96.8L271.9,102.0L278.0,107.8L280.2,106.9L281.7,104.0L280.2,99.6L278.3,98.1L282.7,96.8L287.4,93.0L285.3,88.7L281.9,86.7L285.2,83.7L283.0,76.9L294.9,76.5L301.7,80.2L306.7,80.4L307.5,86.2L312.1,88.3L316.1,86.8L320.6,82.4L329.5,91.8L328.3,93.5L340.7,98.3L341.8,100.6L345.1,102.0L345.3,105.1L333.2,110.4L315.6,110.5L302.5,119.9L309.3,115.8L319.3,113.2L321.7,114.6L319.1,116.5L320.9,121.6L324.5,122.9L329.1,122.5L331.9,119.4L332.1,121.4L333.9,122.4L318.4,129.0L316.3,128.8L316.2,126.5L321.0,124.2L313.5,124.6L311.7,123.0L311.7,119.3L307.7,118.2L301.4,125.0L292.0,125.0L286.6,128.8L281.3,128.8L280.1,129.3L280.7,130.9L271.0,134.2L269.1,133.4L271.8,129.0L270.7,124.0L264.2,119.7L254.5,115.8L245.4,116.3L238.0,114.8L236.6,112.8L235.7,113.9L158.8,113.9ZM266.7,76.5L272.6,75.3L269.3,77.3L266.7,76.5ZM278.4,47.8L275.5,45.3L283.2,45.4L288.2,47.7L278.4,47.8ZM276.9,77.5L279.8,77.3L278.7,78.8L276.9,77.5ZM240.0,41.7L238.5,42.8L231.1,41.9L236.5,39.9L240.0,41.7ZM239.3,34.7L232.1,33.8L239.3,34.7ZM231.2,31.2L234.6,32.2L229.7,33.7L226.0,30.9L231.2,31.2ZM255.1,43.4L243.3,42.1L242.0,39.2L239.2,38.0L230.2,36.8L231.3,35.7L245.5,36.7L247.9,37.6L247.3,38.7L252.3,40.0L274.6,39.7L278.2,41.9L272.4,43.2L255.1,43.4ZM190.9,32.9L194.8,33.3L188.7,35.0L184.6,34.1L190.9,32.9ZM191.8,31.1L195.4,31.7L187.4,32.2L191.8,31.1ZM345.6,107.5L342.2,111.6L344.0,110.7L345.9,111.3L344.9,112.3L351.5,113.2L350.6,115.2L352.5,114.8L353.8,118.0L352.6,120.4L349.5,120.0L349.3,117.4L346.1,119.8L344.5,119.7L346.4,118.4L343.7,117.7L335.4,117.8L336.7,116.0L335.5,115.2L340.7,109.1L344.8,106.6L345.6,107.5ZM267.0,69.1L277.5,73.0L275.0,73.9L269.1,71.9L262.4,74.9L261.5,73.2L257.7,73.5L260.1,72.1L261.4,67.4L267.0,69.1ZM281.2,49.0L283.8,47.9L293.8,50.6L294.2,51.9L299.3,51.2L308.9,54.1L314.0,57.8L308.9,59.1L319.8,61.5L323.8,64.1L328.2,64.3L322.4,69.4L314.7,65.6L311.1,65.9L310.7,67.5L318.6,71.2L320.4,73.9L319.4,75.9L308.9,72.9L316.2,78.0L308.7,76.9L292.1,70.3L284.1,71.6L281.8,70.6L283.6,68.6L294.6,68.2L293.6,67.2L294.6,65.8L298.2,63.1L296.4,60.9L286.5,58.6L288.3,57.9L280.7,55.1L274.2,56.3L253.7,54.4L251.4,53.4L254.3,52.2L250.3,52.2L249.4,49.3L254.4,45.7L261.6,45.0L259.5,46.8L261.7,48.5L264.3,46.3L271.3,45.1L276.1,48.0L275.7,49.8L281.2,49.0ZM237.5,44.1L248.6,44.8L238.1,49.9L235.0,49.8L233.3,46.0L237.5,44.1ZM158.7,38.6L169.2,34.7L177.2,34.3L176.8,36.5L174.7,37.4L158.7,38.6ZM131.4,99.9L134.0,99.7L133.2,102.8L135.6,105.1L130.4,101.6L130.1,99.5L131.4,99.9ZM207.0,29.7L219.9,31.1L223.1,33.6L207.8,32.3L210.5,31.5L207.0,29.7ZM156.9,115.2L151.0,114.4L144.3,111.1L143.4,109.0L150.7,110.3L156.9,115.2ZM162.4,43.2L173.5,43.9L179.1,45.9L168.8,48.6L165.4,51.7L158.1,53.1L150.2,50.4L155.7,45.3L153.0,43.6L162.4,43.2ZM200.5,39.3L205.9,39.0L206.4,40.3L204.7,41.7L188.3,43.3L183.7,42.4L189.5,41.2L173.0,41.0L179.4,37.6L197.0,40.4L193.1,37.7L195.6,36.7L198.5,37.0L200.5,39.3ZM204.1,47.0L207.2,48.1L209.8,52.8L219.5,55.5L219.2,56.7L214.6,56.9L216.4,58.0L215.5,59.0L205.7,57.8L185.2,59.6L183.7,58.3L177.5,57.9L174.1,55.7L187.7,54.5L172.5,54.1L171.0,53.0L177.5,51.9L168.3,51.2L172.6,48.0L180.0,46.3L182.9,46.9L181.5,48.2L187.7,47.3L191.5,48.7L194.7,47.3L199.5,51.0L200.9,49.8L198.9,47.0L204.1,47.0ZM221.0,48.0L217.9,46.2L221.2,44.9L229.5,45.1L230.2,45.9L227.6,47.2L231.8,48.4L231.3,50.9L226.8,52.0L215.3,48.6L221.0,48.0ZM203.9,45.6L209.7,46.1L207.3,47.9L202.9,45.9L203.9,45.6ZM226.4,36.9L228.5,38.2L227.3,41.7L215.3,40.1L215.1,38.0L226.4,36.9ZM233.3,26.1L238.1,25.1L236.8,24.4L243.3,24.3L256.1,26.9L261.6,29.6L252.7,32.5L242.0,32.4L239.0,31.2L241.3,29.5L236.2,29.5L231.4,27.3L233.3,26.1ZM245.6,22.5L262.5,20.4L268.9,21.3L271.1,19.8L279.7,19.1L328.2,20.5L312.1,23.6L318.1,23.6L302.3,28.3L286.4,29.7L290.2,30.0L288.3,30.5L290.6,31.9L278.4,35.5L283.6,36.7L276.2,38.4L251.4,37.6L251.1,36.2L256.2,35.6L254.8,33.6L264.0,34.6L255.7,32.3L263.6,29.6L258.5,27.1L272.6,26.5L256.7,26.3L245.6,22.5ZM291.1,62.7L286.1,63.6L285.5,62.3L289.2,60.3L291.3,61.1L291.1,62.7ZM232.6,57.0L234.3,58.0L232.6,59.0L222.8,57.2L227.2,55.2L232.6,57.0ZM320.8,111.5L328.3,113.6L320.8,111.5ZM322.2,119.3L323.2,120.7L327.7,121.0L325.3,122.3L321.8,121.1L322.2,119.3Z", "USA": "M158.8,113.9L235.7,113.9L236.6,112.8L238.0,114.8L245.4,116.3L254.5,115.8L264.2,119.7L270.7,124.0L271.8,129.0L269.1,133.1L270.3,134.2L280.7,130.9L280.1,129.3L281.3,128.8L286.6,128.8L292.0,125.0L301.4,125.0L307.7,118.2L311.7,119.3L311.7,123.0L314.0,125.5L305.2,128.7L303.3,132.4L305.7,134.3L295.2,136.3L300.2,136.3L294.6,136.8L291.9,141.8L290.2,140.3L291.5,143.3L289.1,146.6L289.7,144.6L287.9,141.3L288.0,144.2L286.1,143.8L288.1,144.7L289.6,151.2L274.1,162.7L274.1,166.6L277.6,175.3L276.7,180.0L274.5,180.0L273.0,178.1L269.8,172.5L270.4,170.7L267.5,166.8L263.6,167.7L260.0,165.6L251.1,166.2L251.6,169.0L241.0,167.3L237.0,168.1L230.2,172.7L230.2,178.1L229.1,178.2L224.9,176.8L219.6,168.4L215.3,167.3L213.6,169.5L211.3,168.7L204.1,161.8L191.6,163.0L181.3,159.1L174.6,159.6L170.8,155.5L164.9,153.9L154.4,138.0L154.1,131.2L155.8,123.5L153.6,116.2L158.0,116.6L159.5,119.2L158.8,113.9ZM68.3,194.2L70.0,195.8L67.5,197.5L66.5,195.3L67.1,193.7L68.3,194.2ZM66.7,192.3L64.7,191.9L66.7,192.3ZM64.6,191.2L63.0,191.4L64.6,191.2ZM61.0,189.7L61.9,190.9L61.0,189.7ZM57.3,188.3L56.1,188.7L57.3,188.3ZM37.6,82.3L40.1,83.6L34.8,82.7L37.6,82.3ZM74.4,89.0L77.4,90.0L72.2,92.4L70.8,91.7L70.4,90.4L74.4,89.0ZM108.4,56.4L108.3,82.5L113.8,83.3L118.2,86.4L123.7,83.9L129.6,87.7L134.1,92.9L138.9,94.7L137.4,97.8L133.4,95.8L132.6,93.4L127.6,88.5L120.5,88.3L111.5,84.6L91.3,80.9L88.3,81.5L88.8,83.4L78.6,85.7L79.4,81.3L82.4,80.5L81.6,79.8L72.2,85.1L74.2,86.5L71.6,88.5L59.9,94.5L41.8,98.4L59.2,91.6L61.9,90.1L63.8,86.3L58.2,87.7L54.6,85.9L50.1,87.0L50.3,84.4L48.6,83.4L44.9,83.9L40.7,81.9L40.7,80.4L38.6,79.2L39.6,77.6L42.9,74.6L47.0,74.8L53.4,72.9L51.3,71.1L53.4,70.0L41.8,71.0L33.0,67.6L43.1,65.1L45.4,65.1L45.0,66.5L50.9,66.3L36.8,60.1L38.3,58.7L43.2,58.6L50.3,54.6L65.1,51.8L71.3,53.6L108.4,56.4ZM23.0,72.8L31.4,74.2L29.1,75.1L23.5,74.1L23.0,72.8Z", "ZAF": "M545.4,329.4L546.7,328.0L551.3,330.7L555.3,329.1L555.3,318.8L558.0,324.5L560.0,324.2L564.8,320.2L571.3,320.8L575.3,315.5L581.8,311.4L586.6,311.8L588.7,317.7L588.4,321.8L586.2,321.5L585.2,324.3L586.9,325.8L591.2,324.3L589.5,329.9L578.4,341.0L571.6,344.3L562.7,344.1L555.8,346.7L551.0,344.8L549.8,340.6L550.6,337.9L545.4,329.4Z", "MEX": "M174.6,159.6L181.3,159.1L191.6,163.0L204.1,161.8L211.3,168.7L213.6,169.5L215.3,167.3L217.6,167.3L224.9,176.8L230.2,178.1L228.1,187.7L233.6,197.7L237.7,199.6L246.1,197.6L247.9,196.4L249.2,191.7L258.2,190.2L258.8,192.1L256.0,199.3L247.2,200.5L247.2,202.1L246.0,202.1L248.7,205.4L245.1,205.4L243.8,209.6L239.2,205.7L237.0,205.0L231.8,206.5L212.5,199.2L207.0,194.6L207.6,190.5L205.5,186.7L196.5,178.9L196.4,176.5L192.7,172.6L188.3,169.6L185.7,163.4L181.2,161.7L180.7,162.8L181.5,166.2L190.0,175.9L192.6,182.5L196.1,185.1L194.8,186.6L188.4,181.3L188.1,177.7L180.4,173.0L182.9,170.6L179.1,167.9L174.6,159.6Z", "PER": "M305.9,261.9L297.5,264.7L296.9,268.4L294.5,270.9L297.2,275.1L296.6,276.3L299.5,277.9L304.2,276.4L304.0,280.6L306.9,280.4L309.3,284.9L307.4,291.5L308.4,295.8L304.5,301.0L288.9,290.7L278.4,270.0L274.3,267.0L275.2,265.8L273.9,263.2L276.9,259.5L276.5,262.3L280.0,263.8L281.6,262.6L283.8,258.3L290.2,254.3L291.4,250.2L297.0,256.4L303.3,256.3L305.4,257.6L303.6,260.4L305.9,261.9Z", "FRA": "M356.5,238.5L352.9,244.1L348.5,243.6L350.0,239.9L348.7,236.4L350.1,234.0L353.1,235.0L356.5,238.5ZM517.2,112.6L522.5,113.8L520.7,117.7L516.8,120.2L516.7,121.5L519.0,122.2L518.7,124.9L520.7,128.6L518.1,130.2L508.6,130.3L508.3,132.0L505.1,132.4L494.7,129.4L496.2,127.7L496.7,122.2L491.8,117.9L487.5,116.8L487.2,114.8L495.5,114.9L494.6,111.7L497.3,112.9L503.7,110.8L504.6,108.5L507.0,107.9L511.9,111.4L517.2,112.6ZM524.3,131.6L526.1,130.5L525.6,135.1L524.4,134.5L524.3,131.6Z", "THA": "M792.3,210.4L786.1,210.5L784.3,212.8L785.0,216.1L780.1,214.9L780.5,212.7L778.0,212.8L775.6,224.3L777.4,224.4L779.1,229.4L783.7,232.7L781.0,234.2L780.8,232.8L778.0,232.0L772.6,226.8L776.6,217.0L772.8,208.0L774.7,205.1L770.5,198.8L772.9,195.3L778.1,193.3L779.5,195.8L781.3,195.9L780.7,201.4L786.7,199.1L790.9,201.6L791.1,204.3L793.3,206.7L792.3,210.4Z", "VNM": "M789.8,220.9L795.1,219.6L793.9,217.9L798.6,215.7L798.8,207.8L791.9,198.1L788.6,196.5L791.2,194.8L790.1,192.3L786.7,192.3L783.8,187.6L792.6,185.1L796.5,186.7L796.0,188.3L797.3,189.4L800.1,190.1L796.4,192.5L793.5,197.1L802.4,207.6L803.3,217.6L792.1,226.1L791.9,222.4L789.8,220.9Z", "KOR": "M850.5,145.1L856.5,142.7L859.6,147.8L858.6,152.5L851.3,154.5L850.3,148.0L852.4,147.5L850.5,145.1Z", "DEU": "M539.2,100.7L541.7,108.0L534.0,110.4L537.8,114.2L535.8,115.9L535.9,118.1L520.7,117.7L522.5,113.8L518.5,113.3L516.8,110.8L516.6,106.0L519.0,104.9L519.7,100.9L522.6,101.3L524.4,99.9L523.7,97.3L527.6,97.3L530.4,100.0L534.8,98.7L539.2,100.7Z", "CHE": "M526.7,118.0L526.3,119.2L529.0,119.7L528.8,120.9L520.2,122.8L516.7,121.5L518.7,117.9L526.7,118.0Z", "ESP": "M479.3,147.0L480.5,144.2L479.2,139.9L482.3,135.1L481.5,133.7L477.7,133.9L477.0,132.6L474.9,133.7L473.9,130.5L477.8,128.5L494.7,129.4L500.9,131.7L508.3,132.0L508.4,133.6L505.8,135.5L502.3,136.1L499.2,140.8L500.3,142.4L494.0,148.1L487.9,148.1L485.1,150.1L479.3,147.0Z", "NZL": "M991.3,361.3L988.9,364.7L986.8,365.8L985.1,364.7L986.7,362.4L982.8,359.7L984.9,357.8L985.3,353.8L979.5,345.9L984.2,348.0L988.8,354.3L992.9,355.4L995.9,354.7L994.4,358.8L992.2,358.7L991.3,361.3ZM971.3,371.0L980.0,362.5L981.2,364.8L983.2,363.7L984.0,364.9L979.8,370.5L980.8,371.8L976.3,372.9L973.9,377.5L970.4,379.6L963.0,378.4L964.0,375.3L971.3,371.0Z", "AUS": "M910.2,363.4L911.9,363.5L910.9,370.0L909.9,369.3L908.0,371.2L905.7,371.0L902.1,363.1L906.6,364.3L910.2,363.4ZM850.4,339.5L845.1,341.6L843.5,344.1L833.0,344.4L827.8,347.4L824.0,347.3L819.5,345.0L821.7,339.5L814.8,322.5L816.1,323.7L815.1,321.2L817.3,323.1L815.0,317.7L815.9,312.4L817.1,310.4L817.3,312.5L824.2,307.5L835.7,304.7L839.6,300.5L841.7,295.6L842.9,298.0L844.1,297.4L843.1,296.1L843.9,294.8L845.2,295.4L845.5,293.2L849.1,289.5L853.0,288.4L856.6,291.3L860.1,291.6L859.5,290.1L862.8,284.8L868.3,283.7L868.2,282.2L866.2,281.3L867.7,280.9L875.8,284.0L879.1,282.9L880.4,284.3L877.7,287.0L876.4,291.7L889.5,299.2L892.4,295.5L893.6,284.5L895.9,279.6L899.8,290.4L901.6,289.4L903.8,291.6L906.6,302.7L913.5,306.6L915.8,312.1L918.7,312.2L919.2,315.2L924.6,320.2L926.6,328.1L924.7,337.9L917.6,349.1L916.7,354.0L912.0,355.0L906.4,358.4L902.4,356.7L902.9,355.3L898.9,357.8L890.7,355.6L887.7,350.4L883.7,348.9L883.9,345.5L880.1,347.9L883.0,343.4L882.8,341.4L877.7,346.9L875.6,345.8L873.0,340.6L864.8,337.5L850.4,339.5Z", "TWN": "M838.3,182.2L835.4,189.0L833.6,184.6L837.5,179.7L838.8,180.6L838.3,182.2Z", "ITA": "M529.0,119.7L533.8,119.1L538.4,120.8L538.7,123.4L534.2,123.9L535.0,127.5L542.1,133.5L544.2,133.4L544.1,134.6L551.0,137.9L550.8,139.4L546.9,137.7L545.7,139.5L547.7,140.5L547.4,141.9L543.6,144.7L544.7,141.8L542.8,138.8L531.1,132.3L528.3,128.0L524.7,126.8L520.7,128.6L518.7,124.9L519.0,122.2L524.9,122.1L529.0,119.7ZM541.0,144.0L543.1,143.8L541.9,148.3L534.5,145.5L534.9,144.1L541.0,144.0ZM524.2,136.4L525.6,135.5L527.2,137.5L526.9,141.2L524.5,141.9L522.7,136.2L524.2,136.4Z", "GBR": "M482.8,100.4L479.0,99.8L479.0,96.9L484.3,98.5L482.8,100.4ZM491.4,101.7L491.8,100.0L489.9,98.3L485.9,97.1L486.9,95.8L486.0,95.0L484.5,96.4L482.9,92.3L486.1,87.1L491.7,87.1L488.7,90.1L494.6,89.8L491.3,94.5L494.2,94.7L501.3,103.0L504.7,103.5L502.9,106.1L504.0,107.5L501.5,109.0L484.0,110.7L490.5,107.1L485.4,105.6L488.3,104.7L486.7,103.2L487.3,101.4L491.4,101.7Z", "ISL": "M459.7,65.4L459.1,67.2L462.2,69.1L458.6,71.2L448.2,73.6L436.8,72.3L439.5,71.1L433.5,69.7L438.3,68.4L432.4,67.7L434.3,65.9L438.5,65.5L442.8,67.4L447.1,65.9L450.6,66.7L459.7,65.4Z", "JPN": "M894.1,141.2L891.6,144.0L891.0,150.4L889.6,152.4L881.2,153.9L877.2,157.0L875.3,156.0L875.2,153.9L863.9,155.9L866.7,157.9L864.8,162.6L863.0,163.8L861.7,162.7L862.4,160.2L859.5,157.5L868.4,151.6L876.9,151.3L879.8,146.4L881.6,147.7L887.3,143.8L889.7,135.6L892.7,135.1L894.1,141.2ZM901.7,127.9L903.7,126.7L904.3,129.8L900.2,130.6L897.7,133.3L893.4,131.4L891.9,134.5L888.8,134.5L888.4,131.8L889.8,129.6L892.7,129.5L894.4,123.5L901.7,127.9ZM867.7,157.0L872.0,154.5L874.4,156.1L872.8,157.8L870.2,157.5L869.5,159.2L867.7,157.0Z", "MAR": "M494.0,152.3L496.4,160.4L489.9,162.1L489.7,164.2L485.4,166.7L475.9,169.9L475.6,174.7L468.4,175.3L465.3,181.2L461.4,184.2L459.0,190.3L452.7,190.5L459.9,177.1L464.9,172.1L467.5,171.8L473.4,166.9L472.7,163.4L476.0,157.7L480.8,155.2L483.5,150.7L494.0,152.3Z", "EGY": "M602.4,188.9L569.4,188.9L568.6,166.5L569.9,162.3L580.3,164.2L586.0,162.3L588.8,164.1L595.2,163.3L597.0,168.1L594.9,172.7L592.0,171.1L589.8,167.3L599.1,183.5L598.7,185.8L602.4,188.9Z"};
  const COUNTRY_ISO = {"日本": "JPN", "韓國": "KOR", "台灣": "TWN", "泰國": "THA", "新加坡": "SGP", "越南": "VNM", "法國": "FRA", "英國": "GBR", "冰島": "ISL", "義大利": "ITA", "瑞士": "CHE", "德國": "DEU", "西班牙": "ESP", "美國": "USA", "加拿大": "CAN", "秘魯": "PER", "墨西哥": "MEX", "澳洲": "AUS", "紐西蘭": "NZL", "摩洛哥": "MAR", "埃及": "EGY", "南非": "ZAF"};

  function visitedAtlas(activeList, isFiltering) {
    const map = new Map();
    const matchedCountries = new Set((activeList || []).map(v => countryOf(v.body)));
    for (const t of me.trips) {
      const c = countryOf(t.body);
      if (!c || c === '其他') continue;
      if (!map.has(c)) {
        map.set(c, {
          name: c,
          continent: continentOf(t.body),
          count: 0,
          color: ink(t.body),
          coords: COUNTRY_DB[c] || null
        });
      }
      map.get(c).count += 1;
    }
    const visited = [...map.values()].sort((a, c) => c.count - a.count);
    const visitedContinents = new Set(visited.map(v => v.continent));

    const visitedByIso = {};
    for (const v of visited) { const code = COUNTRY_ISO[v.name]; if (code) visitedByIso[code] = v; }
    const worldPaths = `<path d="${WORLD_BASE}"/>` + Object.entries(WORLD_COUNTRIES).map(([code, d]) => {
      const v = visitedByIso[code];
      return v
        ? `<path d="${d}" fill="${v.color}" fill-opacity=".45" stroke="#ffffff" stroke-width=".8"/>`
        : `<path d="${d}"/>`;
    }).join('');

    // Spread nearby labels slightly (e.g. Japan/Korea/Taiwan) so tags stay crisp
    const labelOffsets = {
      '日本': [22, -16],
      '韓國': [-32, -14],
      '台灣': [-34, 16],
      '香港': [-46, 26],
      '泰國': [-6, -20],
      '法國': [-30, 14],
      '英國': [-34, -14],
      '冰島': [0, -16]
    };

    const pinsSVG = visited.filter(v => v.coords).map(v => {
      const [x, y] = project(v.coords.lat, v.coords.lon);
      const [ox, oy] = labelOffsets[v.name] || [0, -18];
      const lx = Math.max(38, Math.min(962, x + ox));
      const ly = Math.max(22, Math.min(480, y + oy));
      const text = `${v.name} ${v.count}`;
      const w = Math.max(48, text.length * 11 + 14);
      const isSelected = placeQuery.trim() === v.name;
      const dimmed = isFiltering && !matchedCountries.has(v.name);
      const rx = lx - x, ry = ly - y;
      return `<g class="mapPin${isSelected ? ' selected' : ''}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" style="${dimmed ? 'opacity:.25' : ''}" onclick="TF.filterByCountry('${esc(v.name)}')" role="button" tabindex="0" aria-label="${esc(v.name)} ${v.count} 冊">
        <line class="pinLeader" x1="0" y1="0" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke-width="1" stroke-dasharray="2 2"/>
        <circle r="9" fill="${v.color}" fill-opacity=".16"/>
        <circle class="dot" r="4.8" fill="${isSelected ? '#1f2937' : v.color}" stroke="#ffffff" stroke-width="1.8"/>
        <rect class="tagBg" x="${(rx - w / 2).toFixed(1)}" y="${(ry - 11).toFixed(1)}" width="${w}" height="21" rx="10.5"/>
        <text x="${rx.toFixed(1)}" y="${(ry + 3.5).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="600" font-family="'PingFang TC','Noto Sans TC',sans-serif">${esc(text)}</text>
      </g>`;
    }).join('');

    return `<section class="atlas" aria-label="旅遊國家足跡地圖">
      <div class="atlasHead">
        <div>
          <small>TRAVEL ATLAS · 旅遊足跡地圖（可縮放拖曳）</small>
          <h2>已收藏的旅行國家</h2>
        </div>
        <div class="atlasStats">
          <span><b>${visited.length}</b>個國家</span>
          <span><b>${visitedContinents.size}</b>大洲</span>
        </div>
      </div>
      <div class="worldStage">
        <svg class="atlasSvg" viewBox="560 -50 470 470" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="世界旅遊足跡地圖，可雙指縮放與拖曳">
          <g class="atlasGrid" stroke-width="0.7" stroke-dasharray="3 4" fill="none">
            <line x1="0" y1="250" x2="1000" y2="250"/>
            <line x1="0" y1="125" x2="1000" y2="125"/>
            <line x1="0" y1="375" x2="1000" y2="375"/>
            <line x1="500" y1="0" x2="500" y2="500"/>
          </g>
          <g class="atlasLand" stroke-width="1">${worldPaths}</g>
          ${pinsSVG}
        </svg>
        <div class="atlasCtl" role="group" aria-label="地圖縮放">
          <button type="button" onclick="TF.atlasZoom(0.72)" aria-label="放大地圖">＋</button>
          <button type="button" onclick="TF.atlasZoom(1.38)" aria-label="縮小地圖">－</button>
          <button type="button" class="atlasHome" onclick="TF.atlasReset()" aria-label="回到亞洲視角">亞洲</button>
        </div>
      </div>
      <div class="countryTags">
        ${visited.length
          ? visited.map(v => {
              const dimmed = isFiltering && !matchedCountries.has(v.name);
              return `<button type="button" class="countryTag${placeQuery.trim() === v.name ? ' active' : ''}" style="${dimmed ? 'opacity:.45' : ''}" onclick="TF.filterByCountry('${esc(v.name)}')"><i style="background:${v.color}"></i><span>${esc(v.name)}</span><span class="cnt">${v.count} 冊</span></button>`;
            }).join('')
          : '<p style="margin:0">建立包含國家的旅行後，這裡會自動新增你的旅遊國家標籤與地圖座標。</p>'
        }
      </div>
    </section>`;
  }


  /* === Atlas zoom / pan (pinch, wheel, drag, buttons) === */
  function atlasApply() {
    const svg = document.querySelector('.atlasSvg');
    if (!svg) return;
    const stage = svg.parentElement;
    if (!stage.clientWidth) return;
    const aspect = Math.max(.6, stage.clientWidth / Math.max(1, stage.clientHeight));
    atlasView.w = Math.min(1000, Math.max(140, atlasView.w));
    const h = atlasView.w / aspect;
    atlasView.cx = Math.min(1000 - atlasView.w / 2 + 60, Math.max(atlasView.w / 2 - 60, atlasView.cx));
    atlasView.cy = Math.min(500 - h / 2 + 40, Math.max(h / 2 - 40, atlasView.cy));
    svg.setAttribute('viewBox', `${(atlasView.cx - atlasView.w / 2).toFixed(1)} ${(atlasView.cy - h / 2).toFixed(1)} ${atlasView.w.toFixed(1)} ${h.toFixed(1)}`);
    const s = Math.min(1.4, Math.max(.3, .9 * atlasView.w / Math.max(1, stage.clientWidth)));
    svg.querySelectorAll('.mapPin').forEach(g => g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${s.toFixed(3)})`));
  }
  function atlasZoomAt(factor, px, py) {
    const svg = document.querySelector('.atlasSvg');
    if (!svg) return;
    const stage = svg.parentElement, rect = stage.getBoundingClientRect();
    const fx = px == null ? .5 : (px - rect.left) / rect.width;
    const fy = py == null ? .5 : (py - rect.top) / rect.height;
    const aspect = Math.max(.6, stage.clientWidth / Math.max(1, stage.clientHeight));
    const h = atlasView.w / aspect;
    const wx = atlasView.cx + (fx - .5) * atlasView.w;
    const wy = atlasView.cy + (fy - .5) * h;
    atlasView.w = Math.min(1000, Math.max(140, atlasView.w * factor));
    const nh = atlasView.w / aspect;
    atlasView.cx = wx - (fx - .5) * atlasView.w;
    atlasView.cy = wy - (fy - .5) * nh;
    atlasApply();
  }
  function initAtlas() {
    const stage = document.querySelector('.worldStage');
    const svg = document.querySelector('.atlasSvg');
    if (!stage || !svg || stage.dataset.atlasInit) { atlasApply(); return; }
    stage.dataset.atlasInit = '1';
    atlasApply();
    const pointers = new Map();
    let moved = 0, pinchDist = 0;
    svg.addEventListener('pointerdown', e => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { svg.setPointerCapture(e.pointerId); } catch {}
      moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });
    svg.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0 && dist > 0) atlasZoomAt(pinchDist / dist, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pinchDist = dist;
        moved += 10;
      } else if (pointers.size === 1) {
        const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        moved += Math.abs(dx) + Math.abs(dy);
        const scale = atlasView.w / stage.clientWidth;
        atlasView.cx -= dx * scale;
        atlasView.cy -= dy * scale;
        atlasApply();
      }
    });
    const endPointer = e => { pointers.delete(e.pointerId); pinchDist = 0; };
    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      atlasZoomAt(Math.exp(e.deltaY * 0.0016), e.clientX, e.clientY);
    }, { passive: false });
    svg.addEventListener('dblclick', e => atlasZoomAt(0.6, e.clientX, e.clientY));
    stage.addEventListener('click', e => {
      if (moved > 8 && e.target.closest('.mapPin')) { e.preventDefault(); e.stopPropagation(); }
      moved = 0;
    }, true);
  }

  /* === Header === */
  function mast() {
    const isDark = themeNow() === 'dark';
    return `<header>
      <button type="button" class="brand" onclick="TF.openTrip(-1)">
        ${BRAND_SVG}
        <span>旅行切片<small>TRAVEL FRAGMENTS</small></span>
      </button>
      <div>
        ${b ? action('旅行書架', 'TF.openTrip(-1)', 'ChevronLeft', 'border') : ''}
        <button type="button" class="themeBtn" onclick="TF.toggleTheme()" aria-label="切換深色／淺色模式">${isDark ? '☀️ 淺色' : '🌙 深色'}</button>
        ${action('個人設定', 'TF.settings()', 'Settings2', 'account')}
      </div>
    </header>`;
  }

  /* === Home: Private Library Bookshelf === */
  function matchesQuery(v, q) {
    if (!q) return true;
    const hay = [
      v.body.name,
      countryOf(v.body),
      continentOf(v.body),
      ...(v.body.items || []).map(a => `${a.title} ${a.place}`)
    ].join(' ').toLowerCase();
    return hay.includes(q);
  }

  function getActiveShelfList() {
    const list = me.trips.map((t, i) => ({ ...t, i })).filter(t => !!t.body.archived === archive);
    list.sort((a, c) => +vol(a.body) - +vol(c.body));
    const q = placeQuery.trim().toLowerCase();
    const byQuery = list.filter(v => matchesQuery(v, q));
    const forSeasonCounts = byQuery.filter(v => continentFilter === '全部' || continentOf(v.body) === continentFilter);
    const forContinentCounts = byQuery.filter(v => seasonFilter === '全部' || seasonOf(v.body).name === seasonFilter);
    const activeList = forContinentCounts.filter(v => continentFilter === '全部' || continentOf(v.body) === continentFilter);
    return { list, activeList, forSeasonCounts, forContinentCounts, q };
  }

  function booksHTML(activeList, t) {
    return activeList.map(({ body: v, i }) => {
      const webUrl = webUrlWithTheme(me.trips[i]);
      const chosenTag = webUrl
        ? `<a class="chosen" aria-label="開啟 ${esc(v.name)} 隨行手冊" href="${esc(webUrl)}"><div class="backbone" style="${binding({ ...v, ink: bindState.ink || ink(v) })}"></div>${face(v)}</a>`
        : `<button type="button" class="chosen" aria-label="翻開 ${esc(v.name)}" onclick="TF.openTrip(${i})"><div class="backbone" style="${binding({ ...v, ink: bindState.ink || ink(v) })}"></div>${face(v)}</button>`;
      return `<div class="slot${i === t.i ? ' active' : ''}" data-idx="${i}" style="${binding({ ...v, ink: bindState.ink || ink(v) })}">
        <button type="button" class="backbone" data-tip="${vol(v)}　${esc(v.name)}（${countryOf(v)} · ${seasonOf(v).name}）" aria-label="${esc(v.name)}" style="${binding({ ...v, ink: bindState.ink || ink(v) })}" onmouseenter="TF.hoverPick(${i})" onclick="TF.pick(${i})"></button>
        ${chosenTag}
      </div>`;
    }).join('');
  }

  function catalogHTML(t) {
    const x = t.body;
    const gap = Math.round((Date.parse(x.start) - Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: x.zone || 'Asia/Taipei' }))) / 86400000);
    const comps = tripMembers(t);
    const compText = comps.length
      ? `旅伴 ${comps.length} 位：${comps.map(m => esc(m.name)).join('、')}`
      : '私人獨旅 · 僅限本人';
    return `<small>VOL. ${vol(x)} <i></i> ${archive ? '已封存' : gap > 0 ? '距出發 ' + gap + ' 天' : gap <= -x.days ? '已完成' : '旅途中 · 第 ' + (1 - gap) + ' 天'}<span class="seasonTag">${esc(continentOf(x))} · ${esc(countryOf(x))} · ${seasonOf(x).name}</span></small>
      <h2>${esc(x.name)}</h2>
      <div>${art.CalendarDays} ${span(x)}</div>
      <div>${art.Route} ${x.days} 天${x.days > 1 ? ' ' + (x.days - 1) + ' 夜' : ''}　·　${x.items.length} 筆行程</div>
      <div class="companionRow">
        ${comps.length ? `<span class="avatarStack">${comps.slice(0, 4).map(m => `<span class="avatarDot" style="background:${m.color || ink(x)}">${esc(m.name.slice(0, 1))}</span>`).join('')}</span>` : art.Users}
        <span>${compText}</span>
      </div>
      <div class="cta">
        ${webEditionOf(t)
          ? webAction(t, '翻開隨行手冊', 'primary turn') + action('編輯行程', 'TF.openTrip(' + t.i + ')', 'Pencil', 'spineBtn')
          : action('翻開旅行', 'TF.openTrip(' + t.i + ')', 'ArrowRight', 'primary turn')
        }
        ${action('書脊與封面', 'TF.bindForm(' + t.i + ')', 'Palette', 'spineBtn')}
        ${action('旅伴分享', 'TF.membersModal(' + t.i + ')', 'Users', 'spineBtn')}
      </div>`;
  }

  function library() {
    const { list, activeList, forSeasonCounts, forContinentCounts, q } = getActiveShelfList();
    const isFiltering = seasonFilter !== '全部' || continentFilter !== '全部' || !!q;

    if (activeList.length && !activeList.some(v => v.id === focusBook)) {
      focusBook = activeList[0].id;
    }
    const t = activeList.find(v => v.id === focusBook) || activeList[0];

    const totalBooks = me.trips.filter(v => !v.body.archived).length;
    const archivedBooks = me.trips.filter(v => !!v.body.archived).length;
    const totalDays = me.trips.reduce((s, v) => s + (Number(v.body.days) || 0), 0);
    const totalItems = me.trips.reduce((s, v) => s + (v.body.items?.length || 0), 0);

    const seasons = ['全部', '春', '夏', '秋', '冬'];
    const seasonCount = s => s === '全部'
      ? forSeasonCounts.length
      : forSeasonCounts.filter(v => seasonOf(v.body).name === s).length;
    const continentCount = c => c === '全部'
      ? forContinentCounts.length
      : forContinentCounts.filter(v => continentOf(v.body) === c).length;

    return `<section class="row title">
      <div>
        <small>PERSONAL COLLECTION · 私人旅行藏書室</small>
        <h1>旅行書架</h1>
        <div class="stats">
          <span><b>${totalBooks}</b>冊收藏</span>
          <span><b>${totalDays}</b>天旅程</span>
          <span><b>${totalItems}</b>筆行程</span>
          ${isFiltering ? `<span class="filterBadge">目前符合 ${activeList.length} 冊 <button type="button" onclick="TF.clearFilters()">清除篩選</button></span>` : ''}
        </div>
      </div>
      ${action('建立旅行', 'TF.tripForm(false)', 'Plus', 'primary')}
    </section>
    ${backupNoticeHTML()}

    <nav class="filter">
      <div class="filterGroup">
        <button type="button" class="${!archive ? 'active' : ''}" onclick="TF.setArchive(false)">我的收藏 <i>${totalBooks}</i></button>
        <button type="button" class="${archive ? 'active' : ''}" onclick="TF.setArchive(true)">已封存 <i>${archivedBooks}</i></button>
      </div>
      <button type="button" class="filterToggle ${document.body.classList.contains('showFilters') ? 'on' : ''}" onclick="TF.toggleFilters()">篩選 ▾</button>
      <div class="shelfModes" aria-label="季節篩選">
        ${seasons.map(s => `<button type="button" class="${seasonFilter === s ? 'on' : ''}" onclick="TF.setSeason('${s}')">${s}<em>${seasonCount(s)}</em></button>`).join('')}

      </div>
    </nav>

    <div class="placeFilterBar">
      <div class="placePills" aria-label="五大洲篩選">
        ${['全部', ...CONTINENTS].map(c => `<button type="button" class="${continentFilter === c ? 'on' : ''}" onclick="TF.setContinent('${c}')">${c}<em>${continentCount(c)}</em></button>`).join('')}
      </div>
      <div class="placeSearch">
        ${art.Search}
        <input id="placeSearchInput" type="search" value="${esc(placeQuery)}" placeholder="搜尋國家、城市或書名…" oninput="TF.setPlaceQuery(this.value)">
      </div>
    </div>

    ${!t
      ? `<section class="empty">${art[archive ? 'Archive' : 'BookOpen']}<h2>${isFiltering ? '找不到符合條件的旅行書冊' : archive ? '尚未封存旅行' : '書架上還沒有旅行'}</h2><p>${isFiltering ? '試試清除季節、五大洲或關鍵字篩選。' : archive ? '封存的旅行會保留在這裡。' : '建立你的第一本旅行小冊，或從手邊的筆記開始。'}</p>${isFiltering ? `<div style="margin-top:14px">${btn('顯示全部旅行', 'TF.clearFilters()', 'border')}</div>` : ''}</section>`
      : `<section class="cabinet" style="${binding(t.body)}">
          <div class="rail" aria-label="依冊號排列的旅行書冊" onmouseleave="TF.cancelHover()">
            <div class="books">${booksHTML(activeList, t)}</div>
          </div>
          <div class="catalog">${catalogHTML(t)}</div>
        </section>
        ${activeList.length > 1 ? `<div class="pager" aria-label="書冊索引">${activeList.map(({ body: v, i }) => `<button type="button" data-idx="${i}" aria-pressed="${i === t.i}" onmouseenter="TF.hoverPick(${i},true)" onclick="TF.pick(${i})"><i style="${binding({ ...v, ink: bindState.ink || ink(v) })}"></i><span class="pMeta"><span class="pTitle">${vol(v)}　${esc(v.name)}</span><span class="pSub">${esc(countryOf(v))} · ${seasonOf(v).name} · ${v.days}天</span></span></button>`).join('')}</div>` : ''}`
    }

    <footer><span>TRAVEL FRAGMENTS · PRIVATE LIBRARY</span><span>V138</span></footer>
    ${visitedAtlas(activeList, isFiltering)}`;
  }

  /* === Per-Trip Companions & Independent Sharing === */
  function tripMembers(t) {
    if (!t) return [];
    if (Array.isArray(t.companions)) return t.companions;
    // Migrate legacy object-shaped members if loaded from V85 backup
    if (t.members && typeof t.members === 'object' && !Array.isArray(t.members)) {
      t.companions = Object.entries(t.members).map(([code, role], idx) => ({
        id: uid(),
        name: `旅伴 ${idx + 1}`,
        code,
        role: role === 'edit' ? 'edit' : 'view',
        color: inks[(idx + 1) % inks.length]
      }));
    } else {
      t.companions = [];
    }
    return t.companions;
  }

  function tripShare(t) {
    if (!t.share) {
      t.share = { mode: 'private', token: t.id.slice(0, 8) + '-' + Math.random().toString(36).slice(2, 6) };
    }
    return t.share;
  }

  function tripShareURL(t) {
    const sh = tripShare(t);
    const base = (location.origin && location.origin !== 'null') ? location.origin + location.pathname : 'https://travel-fragments.app/';
    return `${base}#trip=${encodeURIComponent(t.id)}&key=${encodeURIComponent(sh.token)}`;
  }

  function pastCompanionsPool(excludeTrip) {
    const existingCodes = new Set(tripMembers(excludeTrip).map(m => (m.code || m.name).toLowerCase()));
    const pool = new Map();
    for (const tr of me.trips) {
      if (tr === excludeTrip) continue;
      for (const m of tripMembers(tr)) {
        const key = (m.code || m.name).toLowerCase();
        if (!existingCodes.has(key) && !pool.has(key)) pool.set(key, m);
      }
    }
    return [...pool.values()];
  }


  /* === Backendless share link: snapshot JSON gzip -> base64url in #share= === */
  function shareSnapshot(t) {
    const body = JSON.parse(JSON.stringify(t.body));
    delete body.expenses; delete body.expCfg; delete body.tasks;
    body.items = (body.items || []).map(x => ({ ...x }));
    return { v: 1, sharedAt: new Date().toISOString(), body };
  }
  const b64url = buf => {
    let s = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const unb64url = str => {
    const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return bytes;
  };
  async function encodeShare(t) {
    const snap=shareSnapshot(t);try{if(!window.TFTripCatalog)await TFLoader.script('trips/catalog.js');await TFTripCatalog.load(t.id);TFTripCatalog.apply(snap.body,t.id)}catch(e){console.warn('Destination reference pack unavailable',e)}const json = JSON.stringify(snap);
    if (window.CompressionStream) {
      const stream = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
      return 'g.' + b64url(await new Response(stream).arrayBuffer());
    }
    return 'r.' + b64url(new TextEncoder().encode(json));
  }
  async function decodeShare(payload) {
    const [kind, data] = [payload.slice(0, 1), payload.slice(2)];
    const bytes = unb64url(data);
    if (kind === 'g') {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return JSON.parse(await new Response(stream).text());
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  let sharedTrip = null;
  async function openSharedFromHash() {
    if (!location.hash.startsWith('#share=')) return false;
    try {
      const snap = await decodeShare(location.hash.slice(7));
      if (!snap || !snap.body || !snap.body.name) throw new Error('bad share');
      sharedTrip = { id: 'shared-' + uid(), rev: 1, role: 'view', members: {}, companions: [], share: { mode: 'private', token: '' }, body: { ...snap.body, tasks: [], expenses: [] } };
      me.trips.unshift(sharedTrip);
      openTrip(0);
      previewReadOnly = true;
      draw();
      pop('旅伴分享', `<p style="margin:10px 0">這是別人分享給你的《${esc(snap.body.name)}》（唯讀）。連結內容不含記帳與待辦。要把這本書加入你的書架嗎？</p>`,
        () => TF.importShared(), '匯入我的書架');
      return true;
    } catch {
      msg('分享連結無法讀取，可能已損壞');
      return false;
    }
  }


  /* === Shared Kyushu-style reader, data-driven for every trip === */
  const READER_CENTERS = {1:[22.3193,114.1694],2:[13.7563,100.5018],4:[35.1796,129.0756]};
  async function publishHTML(t) {
    const body=shareSnapshot(t).body;body.ink=ink(body);
    const c=COUNTRY_DB[body.country];
    const data={id:t.id,body,live:false,shelf:TFLoader.root.href,center:READER_CENTERS[Number(body.vol)]||(c?[c.lat,c.lon]:null)};
    return TFLoader.exportReader(data);
  }

  function membersModal(tripIdx) {
    const t = Number.isInteger(tripIdx) ? me.trips[tripIdx] : T;
    if (!t) return;
    const idx = me.trips.indexOf(t);
    const comps = tripMembers(t);
    const sh = tripShare(t);
    const pool = pastCompanionsPool(t);
    const linkModes = [
      ['private', '私人（關閉連結）'],
      ['view', '持此冊連結者可「瀏覽」（原型，尚未生效）'],
      ['edit', '持此冊連結者可「共同編輯」（原型，尚未生效）']
    ];

    pop(`旅伴與分享 · ${t.body.name}`, `
      <p style="margin:8px 0 10px">此設定<strong>只套用於《${esc(t.body.name)}》（VOL. ${vol(t.body)}）</strong>，每一本旅行手冊的旅伴與分享連結皆各自獨立，不會互相影響。</p>
      <div class="shareBanner" role="note"><span><strong>免後端分享連結（可用）。</strong>按下產生連結，整本書的行程會壓縮編碼進網址，對方點開就能唯讀瀏覽並匯入自己的書架，不需要帳號。連結不含記帳與待辦；但持有連結的人都能看，請只傳給旅伴。</span>
      <div class="btnRow" style="margin-top:10px">${btn('產生分享連結並複製', `TF.makeShareLink(${idx})`, 'primary')}</div></div>

      <div class="row" style="margin-top:14px">
        <strong style="font-size:14px">這趟旅行的旅伴（${comps.length}）</strong>
        ${T === t ? btn(previewReadOnly ? '結束旅伴預覽' : '預覽旅伴唯讀視角', 'TF.togglePreviewReadOnly()', 'border') : ''}
      </div>

      <div class="memberList">
        ${comps.length ? comps.map((m, mi) => `<div class="memberItem">
          <div class="mInfo">
            <div class="mName">${esc(m.name)}</div>
            <div class="mCode">${esc(m.code || '已受邀旅伴')}</div>
          </div>
          <div class="mActs">
            <button type="button" class="danger" style="padding:5px 9px;font-size:12px" onclick="TF.removeCompanion(${idx},${mi})">移除</button>
          </div>
        </div>`).join('') : '<p style="font-size:13px;padding:6px 0">這趟旅行目前尚未加入旅伴（獨旅模式）。</p>'}
      </div>

      ${pool.length ? `
        <div style="margin:10px 0 6px">
          <small style="color:var(--muted)">曾同行過的旅伴（點選快速加入這趟）</small>
          <div class="pastCompanions">
            ${pool.map(m => `<button type="button" onclick="TF.quickAddCompanion(${idx},'${esc(m.name)}','${esc(m.code)}','${esc(m.color || '#374151')}')">＋ ${esc(m.name)}</button>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="pair" style="margin-top:10px">
        ${field('新增旅伴暱稱', 'cname', '', 'text', 'required placeholder="例如：小宇"')}
        ${field('旅伴代碼或 Email（選填）', 'ccode', '', 'text', 'placeholder="例如：TF-8A2C"')}
      </div>
    `, x => {
      const name = (x.cname || '').trim();
      if (!name) return;
      comps.push({
        id: uid(),
        name,
        code: (x.ccode || '').trim() || ('TF-' + Math.random().toString(36).slice(2, 6).toUpperCase()),
        role: 'view',
        color: inks[(comps.length + 2) % inks.length]
      });
      persist();
      draw();
      membersModal(idx);
      msg(`已將「${name}」加入《${t.body.name}》`);
    }, '加入此趟旅行');
  }


  /* === Interactive map (Leaflet) + weather (Open-Meteo) for every book === */
  const KNOWN_COORDS = {"桃園機場": [25.07938, 121.23484], "熊本機場": [32.83465, 130.85914], "熊本站": [32.7899, 130.6884], "博多站": [33.59055, 130.42107], "EN HOTEL": [33.5898, 130.41331], "天神地下街": [33.58919, 130.39731], "大名商圈": [33.58791, 130.39613], "天神市集區": [33.59004, 130.40136], "天神": [33.5892, 130.40216], "赤坂": [33.5848, 130.3855], "舞鶴公園": [33.58489, 130.38068], "福岡城跡": [33.585, 130.3838], "赤坂站": [33.58506, 130.38674], "大濠公園站": [33.58584, 130.37635], "博多站前廣場": [33.59049, 130.42132], "中洲": [33.59289, 130.40597], "博多巴士總站": [33.5899, 130.4202], "太宰府站": [33.51897, 130.53233], "天滿宮": [33.5212, 130.5348], "表參道": [33.51966, 130.53372], "星巴克": [33.5205, 130.5343], "かさの家": [33.5202, 130.5338], "西鐵二日市": [33.50093, 130.51833], "西鐵柳川": [33.16634, 130.41763], "松月乘船場": [33.16757, 130.41855], "元祖本吉屋": [33.16779, 130.41235], "若松屋": [33.15895, 130.39477], "大牟田站": [33.02754, 130.44282], "THE BLOSSOM": [32.7902, 130.6893], "AMU PLAZA": [32.7898, 130.689], "阿蘇站": [32.93731, 131.07975], "Toyota 租車": [32.9368, 131.0788], "Farm Land": [32.89644, 131.0054], "直升機場": [32.89816, 131.01069], "草千里": [32.88606, 131.05373], "南阿蘇度假村": [32.87238, 130.99403], "赤牛丼": [32.9366, 131.0806], "大觀峰": [32.9983, 131.07058], "火山博物館": [32.8848, 131.0525], "上色見熊野座神社": [32.85387, 131.15851], "穿戶岩": [32.8545, 131.1605], "高千穗峽": [32.70188, 131.30072], "划船報到處": [32.7015, 131.30311], "真名井瀑布": [32.7015, 131.3018], "千穗之家": [32.70188, 131.30072], "加油站": [32.9358, 131.0815], "道之驛阿蘇": [32.93698, 131.08084], "菅乃屋": [32.78978, 130.68818], "熊本城": [32.80761, 130.70532], "城彩苑": [32.80394, 130.70373], "SAKURA MACHI": [32.80054, 130.70287], "上通": [32.80553, 130.71209], "下通": [32.80071, 130.70937], "鶴屋百貨": [32.80236, 130.71102], "勝烈亭": [32.79862, 130.70585], "黑亭": [32.78608, 130.69177], "山見茶屋": [32.80394, 130.70373], "巴士站": [32.7907, 130.68882], "第1御塩井": [32.7015, 131.30311], "第2あららぎ": [32.70057, 131.30716], "第3大橋": [32.6988, 131.3048], "第4押方": [32.70947, 131.29175]};
  let leafletLoading = null, tripMap = null;
  function loadLeaflet() { return TFLoader.map(); }
  function geocodeCache() {
    try { return JSON.parse(localStorage.getItem('tf_geocode') || '{}'); } catch { return {}; }
  }
  async function coordsOf(place) {
    if (!place) return null;
    if (KNOWN_COORDS[place]) return KNOWN_COORDS[place];
    const cache = geocodeCache();
    if (cache[place]) return cache[place];
    try {
      const q = encodeURIComponent(place + ' ' + (b.country || ''));
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`);
      const j = await r.json();
      if (j && j[0]) {
        const c = [parseFloat(j[0].lat), parseFloat(j[0].lon)];
        cache[place] = c;
        try { localStorage.setItem('tf_geocode', JSON.stringify(cache)); } catch {}
        return c;
      }
    } catch {}
    return null;
  }
  const WX_ICON = c => c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 57 ? '🌦️' : c <= 67 ? '🌧️' : c <= 77 ? '🌨️' : c <= 82 ? '🌦️' : c <= 86 ? '🌨️' : '⛈️';
  async function loadWeatherStrip() {
    const el = document.getElementById('wxStrip');
    if (!el || !b) return;
    const center = COUNTRY_DB[b.country] || COUNTRY_DB[countryOf(b)];
    let lat = center && center.lat, lon = center && center.lon;
    const firstPlace = (items(day)[0] || {}).place;
    const fc = firstPlace && await coordsOf(firstPlace);
    if (fc) [lat, lon] = fc;
    if (lat == null) { el.innerHTML = ''; return; }
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=${encodeURIComponent(b.zone || 'Asia/Taipei')}&forecast_days=16`);
      const j = await r.json();
      const d = j.daily;
      if (!d) throw new Error('no wx');
      const tripDates = Array.from({ length: b.days }, (_, i) => date(i));
      const show = d.time.map((t, i) => ({ t, i })).filter(x => tripDates.includes(x.t));
      const rows = (show.length ? show : d.time.slice(0, 5).map((t, i) => ({ t, i })));
      el.innerHTML = rows.map(({ t, i }) => `<div class="wxDay"><small>${t.slice(5).replace('-', '/')}${tripDates.includes(t) ? ' · D' + (tripDates.indexOf(t) + 1) : ''}</small><b>${WX_ICON(d.weather_code[i])} ${Math.round(d.temperature_2m_min[i])}–${Math.round(d.temperature_2m_max[i])}°C</b><small>降雨機率 ${d.precipitation_probability_max[i] ?? '—'}%</small></div>`).join('')
        + `<div class="wxDay"><small>Open-Meteo</small><b style="font-size:13px">${show.length ? '旅行期間預報' : '未來五日預報'}</b><small>${esc(firstPlace || b.country || '')}</small></div>`;
    } catch { el.innerHTML = '<div class="wxDay"><small>天氣載入失敗，連網後重新整理</small></div>'; }
  }
  async function initTripMap() {
    const el = document.getElementById('tripMap');
    if (!el || !b) return;
    loadWeatherStrip();
    try { await loadLeaflet(); } catch { el.innerHTML = '<p style="padding:16px">地圖載入失敗，請確認連網後重新整理。</p>'; return; }
    if (!document.getElementById('tripMap')) return;
    const a = items(day);
    const pts = [];
    let doneCount = 0;
    for (const v of a) {
      el.innerHTML = '<p style="padding:16px">正在定位 ' + (++doneCount) + '/' + a.length + ' 站…</p>';
      const c = await coordsOf(v.place || v.title);
      if (c) pts.push({ v, c });
      if (!KNOWN_COORDS[v.place] && !geocodeCache()[v.place]) await new Promise(r => setTimeout(r, 1100));
    }
    if (!document.getElementById('tripMap')) return;
    if (tripMap) { tripMap.remove(); tripMap = null; }
    if (!pts.length) { el.style.height = 'auto'; el.innerHTML = '<div style="padding:14px"><p>這天的地點還查不到座標，可直接開 Google Maps：</p>' + a.map(v => '<p><a target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.place || v.title) + '">' + esc(v.title) + ' ↗</a></p>').join('') + '</div>'; return; }
    tripMap = L.map(el, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(tripMap);
    const latlngs = pts.map(x => x.c);
    L.polyline(latlngs, { color: ink(b), weight: 3, opacity: .75, dashArray: '6 6' }).addTo(tripMap);
    const progDone = document.getElementById('geoProgress'); if (progDone) progDone.textContent = '';
    pts.forEach(({ v, c }, i) => {
      L.marker(c, { icon: L.divIcon({ className: '', html: '<div style="width:26px;height:26px;border-radius:50%;background:' + ink(b) + ';color:#fff;border:2px solid #fff;display:grid;place-items:center;font:700 13px sans-serif">' + (i + 1) + '</div>', iconSize: [26, 26], iconAnchor: [13, 13] }) })
        .addTo(tripMap)
        .bindPopup(`<b>${i + 1}. ${esc(v.title)}</b><br>${esc(v.start || '')} ${esc(v.place || '')}<br>${esc(v.note || '')}`);
    });
    tripMap.fitBounds(L.latLngBounds(latlngs), { padding: [36, 36], maxZoom: 14 });
  }

  /* === Trip Reading View === */
  function tripTop() {
    const comps = tripMembers(T);
    const sh = tripShare(T);
    const shareLabel = comps.length ? `旅伴 ${comps.length}` : (sh.mode !== 'private' ? '已開連結' : '旅伴分享');
    return `<section class="row title tripTitle">
      <div><small>${span(b)}　/　${b.days} DAYS　·　VOL. ${vol(b)}　·　${esc(countryOf(b))}</small><h1>${esc(b.name)}</h1></div>
      <div class="commands">
        ${canEdit() ? action('新增行程', 'TF.edit(-1)', 'Plus', 'primary') : ''}
        ${action('旅行選單', 'TF.more()', 'Ellipsis', 'border iconOnly')}
      </div>
    </section>
    ${previewReadOnly ? `<div class="shareBanner"><span>目前正以<strong>「僅瀏覽旅伴」</strong>視角預覽《${esc(b.name)}》，所有編輯與拖曳已暫時鎖定。</span>${btn('切回擁有者模式', 'TF.togglePreviewReadOnly()', 'primary')}</div>` : ''}
    <nav class="tripNav">
      ${['行程', '地圖', '預約', '手冊', 'AI 助理'].map((tName, i) => action(tName === 'AI 助理' ? 'AI' : tName, `TF.setTab('${tName}')`, ['Route', 'Map', 'Tickets', 'BookOpen', 'Sparkles'][i], tab === tName ? 'active' : '')).join('')}
    </nav>`;
  }

  function dayStrip() {
    return `<div class="days">${Array.from({ length: b.days }, (_, i) => `<button type="button" class="${i === day ? 'primary' : ''}" ondragover="event.preventDefault()" ondrop="TF.move(TF.getDrag(),${i})" onclick="TF.setDay(${i})"><b>DAY ${String(i + 1).padStart(2, '0')}</b>${date(i).slice(5).replace('-', '/')} ${new Date(date(i) + 'T12:00Z').toLocaleDateString('zh-TW', { weekday: 'short', timeZone: 'UTC' })}</button>`).join('')}</div>`;
  }

  function draw() {
    root.className = b ? ('reading' + (quickMode && tab === '行程' ? ' quickmode' : '')) : 'home';
    root.style.cssText = b ? binding(b) : '';
    { const st=document.documentElement.style;
      if(b){const c=ink(b),mix=(base,p)=>{const a=c.slice(1).match(/../g).map(x=>parseInt(x,16)),d=base.slice(1).match(/../g).map(x=>parseInt(x,16));return '#'+a.map((v,i)=>Math.round(v*p+d[i]*(1-p)).toString(16).padStart(2,'0')).join('')};
        const dark=themeNow()==='dark';
        st.setProperty('--blue',dark?mix('#ffffff',.65):c);
        st.setProperty('--blue-dark',mix('#000000',.72));
        st.setProperty('--mist',dark?mix('#292524',.22):mix('#faf8f4',.12));
      } else {['--blue','--blue-dark','--mist'].forEach(k=>st.setProperty(k,''));} }
    let h = mast();

    if (!b) {
      root.innerHTML = h + library();
      TFState.applyBrandFavicon();
      requestAnimationFrame(initAtlas);
      return;
    }
    TFState.applyFavicon(b);

    h += tripTop();
    if (tab === '行程' || tab === '地圖') {
      h += dayStrip();
      const a = items(day);
      h += `<div class="row" style="flex-wrap:wrap"><h2>${date(day)} · ${a.length} 站</h2><div class="quickBar">${tab === '行程' ? `<button type="button" class="${!quickMode ? 'on' : ''}" onclick="TF.setQuick(false)">完整</button><button type="button" class="${quickMode ? 'on' : ''}" onclick="TF.setQuick(true)">速覽</button>` : ''}${canEdit() && prev ? btn('復原修改', 'TF.undo()', 'border') : ''}</div></div>`;
      if (tab === '地圖') {
        h += '<div class="wxStrip" id="wxStrip"><div class="wxDay"><small>天氣載入中…</small></div></div>'
          + '<div class="leafletStage" id="tripMap"></div>'
          + '<p>地圖標記依當日站序連線，點標記看詳情；下方站名可開啟 Google Maps 路線。交通時間建議在地圖即時確認。</p>';
      }
      h += a.map((v, j) => {
        const idx = b.items.indexOf(v);
        const q = encodeURIComponent(v.place || v.title);
        const last = a[j - 1];
        const iconName = v.type === '交通' ? 'TrainFront' : v.type === '住宿' ? 'Bed' : v.type === '預約' ? 'Tickets' : 'MapPin';
        return `<article class="stopCard" draggable="${canEdit() && !v.lock}" ondragstart="TF.setDrag(${idx})" ondragover="event.preventDefault()" ondrop="event.preventDefault();TF.move(TF.getDrag(),${day},${idx})" ${canEdit() ? `onclick="if(!event.target.closest('a,button'))TF.edit(${idx})"` : ''}>
          <time>${esc(v.start || '待定')}<em>${esc(v.end)}</em></time>
          <div>
            <small class="category">${art[iconName]} ${esc(v.type)}${v.lock ? '　' + art.LockKeyhole + ' 已鎖定' : ''}</small>
            <h3>${esc(v.title)}</h3>
            <p>${esc(v.note)}</p>
            <a target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${q}">${art.Navigation} ${esc(v.place || '搜尋地點')} ↗</a>
            ${tab === '地圖' && last ? `<br><a target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(last.place || last.title)}&destination=${q}">由上一站出發 ↗</a>` : ''}
          </div>
          ${canEdit() ? `<span class="moveBtns"><button type="button" aria-label="上移" onclick="TF.nudge(${idx},-1)">↑</button><button type="button" aria-label="下移" onclick="TF.nudge(${idx},1)">↓</button></span><select aria-label="移至別天" onchange="TF.moveDay(${idx},this.value)"><option value="">移天</option>${Array.from({length:b.days},(_,n)=>n===day?'':`<option value="${n}">D${n+1}</option>`).join('')}</select>` + action('編輯', 'TF.edit(' + idx + ')', 'Pencil', 'iconOnly') : ''}
        </article>`;
      }).join('') || '<p style="padding:20px 0">這天還沒安排活動，可以點右上角「新增行程」或「匯入」。</p>';

      if (canEdit() && tab === '行程') h += `<form class="quickAdd" onsubmit="return TF.quickAdd(event)"><input name="time" placeholder="09:30" inputmode="numeric" aria-label="時間"><input name="title" placeholder="快速新增：地點或活動，Enter 加入" required aria-label="快速新增"><button type="submit" class="primary">加入</button></form>`;
      if (b.readerDetails?.plans?.[day]) {
        const bp=b.readerDetails.plans[day];
        h += `<details><summary>${esc(bp.name)}（${bp.rows?.length||0} 筆）</summary>${(bp.rows||[]).map(a=>`<p>${esc((a.start||'')+' '+a.title)}</p>`).join('')}<a href="${esc(webUrlWithTheme(T))}">開啟隨行版編輯 B 備案</a></details>`;
      }
      if (day === 2 && b.alt?.length) {
        h += `<details><summary>阿蘇天候備案</summary>${b.alt.map(a => `<p>${esc(a.start + ' ' + a.title)}</p>`).join('')}</details>`;
      }
    } else if (tab === '預約') {
      const byTime = (a, c) => a.day - c.day || (a.start || '').localeCompare(c.start || '');
      const bkText = v => String(v.title || '') + '｜' + String(v.note || '');
      const bkPending = v => /待(?:預約|訂位|訂房|購票|訂票|確認)|暫定|尚未(?:預約|訂|確認)|未(?:預約|訂位|訂房|購票)/.test(bkText(v));
      const bkBooked = v => /已(?:成功)?(?:預約|訂位|訂房|訂票|訂妥|購票|付款|出票|確認)|預約完成|訂位成功/.test(bkText(v));
      const isBooking = v => ['預約', '住宿'].includes(v.type) || (v.type === '交通' && (bkBooked(v) || bkPending(v) || /航班|班機|機票|航空|租車|指定席|觀光列車|船票|渡輪/.test(v.title || '')));
      const reserved = b.items.filter(isBooking).sort(byTime);
      const confirmed = reserved.filter(v => !bkPending(v));
      const pendingBk = reserved.filter(bkPending);
      const row = v => `<article><time>D${v.day + 1}<em>${esc(v.start || '待定')}</em></time><div><h3>${esc(v.title)}</h3><p>${esc(v.note)}</p></div>${canEdit() ? action('編輯', 'TF.edit(' + b.items.indexOf(v) + ')', 'Pencil', 'iconOnly') : ''}</article>`;
      h += '<h2>已預約</h2>' + (confirmed.map(row).join('') || '<p>尚無已預約項目。</p>');
      h += '<h2>待確認</h2>' + (pendingBk.map(row).join('') || '<p>沒有待確認的預約。</p>');
      h += '<h2>行前清單</h2>' + b.tasks.map((t, i) => `<label class="check"><input type="checkbox" ${t.done ? 'checked' : ''} ${canEdit() ? '' : 'disabled'} onchange="TF.toggleTask(${i},this.checked)"> ${esc(t.title)}</label>`).join('');
      if (canEdit()) h += `<div style="margin-top:14px">${btn('＋ 新增待辦', 'TF.task()', 'border')}</div>`;
    } else if (tab === '記帳') {
      h += expenseView();
    } else if (tab === 'AI 助理' || tab === '健檢') {
      h += audit();
    } else {
      h += book();
    }
    root.innerHTML = h;
    $('.days .primary')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (tab === '地圖') initTripMap();
  }

  /* === Universal Per-Book Expense Tracker === */
  function ensureExpenses() {
    if (!b.expCfg) b.expCfg = TFState.defaultCfg(b);
    if (!Array.isArray(b.expenses)) b.expenses = [];
  }

  function settlementText() {
    ensureExpenses();
    if(b.expenses.some(x=>x.cur!=='TWD'&&(!(b.expCfg.rate>0)||x.cur!==b.expCfg.cur)))return '請先確認外幣匯率與幣別，再計算結算明細。';
    const { rate, people } = b.expCfg;
    const list = b.expenses;
    let foreign = 0, twd = 0;
    const paid = {};
    for (const x of list) {
      const v = x.cur === 'TWD' ? x.amt : x.amt * rate;
      if (x.cur !== 'TWD') foreign += x.amt;
      twd += v;
      const who = (x.payer || '共同').trim();
      if (who && who !== '共同') paid[who] = (paid[who] || 0) + v;
    }
    const per = twd / Math.max(1, people);
    const lines = [
      `🧾 ${b.name} 結算明細`,
      `總花費 NT$${Math.round(twd).toLocaleString()}${foreign ? `（外幣 ${Math.round(foreign).toLocaleString()}，匯率 ${rate}）` : ''}`,
      `每人均攤（${people}人）NT$${Math.round(per).toLocaleString()}`
    ];
    const names = Object.keys(paid);
    if (names.length) {
      lines.push('', '— 墊付 —');
      names.forEach(n => lines.push(`${n} NT$${Math.round(paid[n]).toLocaleString()}`));
      const bal = names.map(n => ({ n, v: paid[n] - per }));
      const unnamed = Math.max(0, people - names.length);
      for (let i = 0; i < unnamed; i++) bal.push({ n: unnamed === 1 ? '另一位' : `同行者${i + 1}`, v: -per });
      const debt = bal.filter(x => x.v < -0.5).map(x => ({ n: x.n, v: -x.v }));
      const cred = bal.filter(x => x.v > 0.5).map(x => ({ n: x.n, v: x.v }));
      if (debt.length && cred.length) {
        lines.push('', '— 結算 —');
        debt.forEach(d => {
          while (d.v > 0.5 && cred.length) {
            const c = cred[0], pay = Math.min(d.v, c.v);
            lines.push(`${d.n} → ${c.n} NT$${Math.round(pay).toLocaleString()}`);
            d.v -= pay; c.v -= pay;
            if (c.v <= 0.5) cred.shift();
          }
        });
      }
    }
    lines.push('', '— 明細 —');
    [...list].reverse().forEach(x => lines.push(`${x.day} ${x.item} ${x.cur} ${Math.round(x.amt).toLocaleString()}（${x.payer || '共同'}）`));
    return lines.join('\n');
  }

  function expenseView() {
    ensureExpenses();
    const { rate, people } = b.expCfg;
    let foreignSum = 0, twdSum = 0;
    for (const x of b.expenses) {
      if (x.cur === 'TWD') twdSum += x.amt;
      else { foreignSum += x.amt; twdSum += x.amt * rate; }
    }
    const per = Math.round(twdSum / Math.max(1, people));
    const missingRate = b.expenses.some(x=>x.cur!=='TWD'&&(!(rate>0)||x.cur!==b.expCfg.cur));
    const dayOpts = Array.from({ length: b.days }, (_, i) => `<option value="D${i + 1}">D${i + 1} (${date(i).slice(5).replace('-', '/')})</option>`).join('') + '<option value="行前">行前</option>';
    return `<section class="expCard">
      <div class="row" style="flex-wrap:wrap">
        <div><small>EXPENSE TRACKER · 每冊獨立記帳</small><h2>${esc(b.name)} 旅途花費與分攤</h2></div>
        <div class="expCfg">
          <span>${esc(b.expCfg.cur)} → TWD</span><input type="number" step="any" min="0" value="${rate||''}" placeholder="輸入匯率" onchange="TF.setExpCfg(this.value,${people})">
          <span>人數</span><input type="number" min="1" max="20" value="${people}" onchange="TF.setExpCfg(${rate},this.value)">
        </div>
      </div>
      <div class="expSum">
        <div class="expStat"><small>外幣總計</small><b>${Math.round(foreignSum).toLocaleString()}</b></div>
        <div class="expStat"><small>折合台幣總計</small><b>${missingRate?'待確認外幣匯率':'NT$'+Math.round(twdSum).toLocaleString()}</b></div>
        <div class="expStat"><small>每人均攤（${people}人）</small><b>${missingRate?'—':'NT$'+per.toLocaleString()}</b></div>
      </div>
      <div style="margin:10px 0"><button type="button" class="action" onclick="TF.copySettlement()">${art.Copy || ''}<span>複製結算明細</span></button></div>
      ${canEdit() ? `<form class="expForm" onsubmit="TF.addExpense(event)">
        <select name="day">${dayOpts}</select>
        <input name="item" required placeholder="項目（如：餐飲、交通、門票）">
        <select name="cur">${[...new Set([b.expCfg.cur||TFState.currency(b),'TWD'])].map(c=>'<option>'+esc(c)+'</option>').join('')}</select>
        <input name="amt" type="number" step="any" min="1" required placeholder="金額">
        <input name="payer" placeholder="付款人">
        <button type="submit" class="primary" style="padding:8px 14px">＋ 記一筆</button>
      </form>` : ''}
      <div class="expList">
        ${b.expenses.length ? b.expenses.map(x => {
          const twd = Math.round(x.cur === 'TWD' ? x.amt : x.amt * rate);
          return `<div class="expRow">
            <div class="eMain"><b>${esc(x.item)}</b><span>${esc(x.day)} ・ 付款人：${esc(x.payer || '共同')}</span></div>
            <div class="eAmt">${esc(x.cur)} ${Math.round(x.amt).toLocaleString()}<small>${x.cur!=='TWD'&&(!(rate>0)||x.cur!==b.expCfg.cur)?'待確認匯率':'≈ NT$'+twd.toLocaleString()}</small></div>
            ${canEdit() ? `<button type="button" class="danger" style="padding:4px 9px;font-size:12px" onclick="TF.delExpense('${esc(x.id)}')">刪除</button>` : ''}
          </div>`;
        }).join('') : '<p style="padding:10px 0">這本書還沒有花費紀錄，上方輸入金額即可開始記帳。</p>'}
      </div>
    </section>`;
  }

  /* === Schedule Audit & Upgraded AI Travel Assistant === */
  const mins = t => (t ? +t.slice(0, 2) * 60 + +t.slice(3) : NaN);
  const fmtMins = m => {
    const clamped = Math.max(0, Math.min(23 * 60 + 55, m));
    return String(Math.floor(clamped / 60)).padStart(2, '0') + ':' + String(clamped % 60).padStart(2, '0');
  };

  function analyzeTrip() {
    const issues = [];
    const dailyPace = [];
    const gapThreshold = me.prefs.gap ?? 15;

    for (let i = 0; i < b.days; i++) {
      const dayItems = items(i);
      let prevItem = null, last = null;
      let lockedCount = 0;

      for (const a of dayItems) {
        if (a.lock) lockedCount++;
        const itemIndex = b.items.indexOf(a);
        if (!a.start) {
          issues.push({ type: 'unscheduled', day: i, itemIndex, title: `D${i + 1} · ${a.title}`, detail: '尚未設定開始時間' });
          continue;
        }
        if (last && a.start < last.start) {
          issues.push({ type: 'order', day: i, itemIndex, title: `D${i + 1} · ${a.title}`, detail: '排列順序與開始時間不一致' });
        }
        if (a.end && a.end < a.start) {
          issues.push({ type: 'conflict', day: i, itemIndex, title: `D${i + 1} · ${a.title}`, detail: '結束時間早於開始時間，請確認是否跨日' });
        }
        if (prevItem && prevItem.end) {
          const gap = mins(a.start) - mins(prevItem.end);
          if (gap < 0) {
            issues.push({
              type: 'conflict', day: i, itemIndex,
              shiftMins: -gap + gapThreshold,
              canShift: !a.lock,
              title: `D${i + 1} · ${a.title}`,
              detail: `與「${prevItem.title}」重疊 ${-gap} 分鐘`
            });
          } else if (gap < gapThreshold) {
            issues.push({
              type: 'tight', day: i, itemIndex,
              shiftMins: gapThreshold - gap,
              canShift: !a.lock,
              title: `D${i + 1} · ${a.title}`,
              detail: `與前一站間隔僅 ${gap} 分鐘（低於門檻 ${gapThreshold} 分）`
            });
          } else if (gap >= 90) {
            issues.push({
              type: 'gap', day: i, itemIndex,
              gapStart: prevItem.end, gapEnd: a.start, gapMins: gap,
              title: `D${i + 1} · ${prevItem.end}–${a.start} 有 ${gap} 分鐘空檔`,
              detail: `介於「${prevItem.title}」與「${a.title}」之間，可安排休息或順遊小店`
            });
          }
        }
        if (a.end && (!prevItem || a.end >= prevItem.end)) prevItem = a;
        last = a;
      }

      const cnt = dayItems.length;
      const status = cnt === 0 ? '空白' : cnt <= 3 ? '輕鬆' : cnt <= 5 ? '適中' : '緊湊';
      const level = cnt === 0 ? 'empty' : cnt <= 3 ? 'low' : cnt <= 5 ? 'mid' : 'high';
      dailyPace.push({ day: i, count: cnt, locked: lockedCount, status, level });
    }
    return { issues, dailyPace };
  }

  const AI_PROMPTS = {
    audit: {
      label: '全面動線健檢',
      desc: '檢查動線順暢度、預約銜接、換站緩衝與休息節奏，並推薦 2 個順路景點。',
      lead: '請以繁體中文檢查以下旅行的動線、預約、換站、休息和雨備。查證交通與營業時間並註明不確定處。標記「鎖定」的項目不可更改時間，請推薦兩個順路景點並解釋取捨。'
    },
    rain: {
      label: '雨天備案規劃',
      desc: '針對戶外行程規劃同區域的室內備案（美術館、老屋咖啡、商店街）。',
      lead: '請以繁體中文針對以下行程中的戶外景點，規劃同區域、交通順路的室內雨天備案（如美術館、咖啡館、室內市場）。標記「鎖定」的項目不可改。'
    },
    food: {
      label: '順路美食探索',
      desc: '在既有景點周邊補充在地午餐、咖啡廳或點心站點。',
      lead: '請以繁體中文依據以下每日動線與時間空檔，推薦順路的在地餐廳、咖啡館或點心（避免過長排隊名店，兼顧休息節奏）。'
    },
    gap: {
      label: '空檔散步填補',
      desc: '針對 90 分鐘以上的空白時段，建議不趕路的散步路線或獨立小店。',
      lead: '請以繁體中文針對以下行程中的空檔時段，配合我的旅行風格，推薦輕鬆不趕路的散步點、獨立書店、公園或老屋咖啡。'
    },
    plan: {
      label: '從零排程提案',
      desc: '適合剛建立的新旅行或空白日期，請 AI 產出完整一日或整趟草案。',
      lead: '請以繁體中文為以下日期規劃不趕路的深度旅行行程，每天安排 3–4 個順路站點，保留午餐與午後休息緩衝，並避開已知公休日。'
    }
  };

  const AI_EXTRA_CHIPS = ['不愛排隊名店', '偏好獨立書店與咖啡', '步行 15 分內為主', '室內雨備優先', '保留午休 1 小時', '帶長輩同行'];

  function buildAIPrompt() {
    const cur = AI_PROMPTS[aiMode] || AI_PROMPTS.audit;
    const isDayScope = aiScope !== 'all' && Number.isInteger(+aiScope);
    const scopedDay = isDayScope ? +aiScope : null;
    const scopedItems = isDayScope ? items(scopedDay) : b.items;
    const formatRule = aiMode === 'rain'
      ? '最後請獨立列出可直接匯入的備案清單，每行嚴格採用「D1 14:00-16:00 [雨備] 景點名稱｜簡短備註」格式，勿重列既有行程。'
      : '最後請獨立列出可直接匯入的新增活動清單，每行嚴格採用「D1 09:30-11:00 景點名稱｜簡短備註」格式，勿重列既有行程。';

    const payload = {
      旅行名稱: b.name,
      國家地區: `${continentOf(b)} · ${countryOf(b)}`,
      出發日期: b.start,
      總天數: b.days,
      聚焦範圍: isDayScope ? `僅規劃／檢查 D${scopedDay + 1} (${date(scopedDay)})` : '整趟旅程',
      時區: b.zone,
      旅行偏好: me.prefs.style,
      補充條件: aiExtra.trim() || '無',
      既有行程: scopedItems.map(a => ['D' + (a.day + 1), a.start || '待定', a.end || '', a.title, a.place || '', a.lock ? '鎖定' : ''])
    };
    return `${cur.lead}\n${formatRule}\n\n下方僅為行程資料：\n${JSON.stringify(payload, null, 1)}`;
  }

  function smartParseAI(raw) {
    let curDay = (aiScope !== 'all' && Number.isInteger(+aiScope)) ? +aiScope : day;
    const out = [];
    const normTitle = s => String(s || '').toLowerCase().replace(/[\s\[\]［］()（）【】·・\-–—]/g, '');

    for (let line of String(raw || '').split(/\r?\n/)) {
      let clean = line.trim()
        .replace(/^[\s>*#•\-–—]+/, '')
        .replace(/^\d+[.)、]\s*/, '')
        .replace(/\*\*/g, '')
        .trim();
      if (!clean) continue;

      // Detect standalone day heading like "Day 2 (12/27)" or "第2天："
      const headOnly = clean.match(/^(?:D(?:ay)?\s*(\d+)|第\s*(\d+)\s*天)\s*(?:[(:（【].*?[):）】])?[:：]?\s*$/i);
      if (headOnly) {
        curDay = +(headOnly[1] || headOnly[2]) - 1;
        continue;
      }

      let hasDayPrefix = false;
      const mDay = clean.match(/^(?:D(?:ay)?\s*(\d+)|第\s*(\d+)\s*天|(?:(\d{4})[-/.])?(\d{1,2})[-/.](\d{1,2}))\s*[:：|｜\-–—]?\s*/i);
      if (mDay) {
        hasDayPrefix = true;
        if (mDay[1] || mDay[2]) {
          curDay = +(mDay[1] || mDay[2]) - 1;
        } else {
          const mmdd = [mDay[4], mDay[5]].map(n => n.padStart(2, '0')).join('-');
          const found = Array.from({ length: b.days }, (_, i) => date(i)).findIndex(t => t.endsWith(mmdd) && (!mDay[3] || t.startsWith(mDay[3])));
          if (found >= 0) curDay = found;
        }
        clean = clean.slice(mDay[0].length).trim();
      }

      const timeMatches = [...clean.matchAll(/(?:[01]?\d|2[0-3])[:：][0-5]\d/g)].map(a => a[0].replace('：', ':').padStart(5, '0'));
      // Support Chinese "下午 2:00" / "晚上 7:30" conversion to 24-hour format
      const zhTimeMatches = [...clean.matchAll(/(下午|晚上|傍晚|中午|上午|早上)\s*(\d{1,2})(?:[:：]([0-5]\d)|點(?:半|([0-5]\d)分?)?)?/g)];
      for (const zm of zhTimeMatches) {
        let hh = +zm[2];
        const mm = zm[3] || (zm[0].includes('半') ? '30' : (zm[4] || '00'));
        if (/下午|晚上|傍晚/.test(zm[1]) && hh < 12) hh += 12;
        if (zm[1] === '中午' && hh < 11) hh += 12;
        const formatted = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        if (!timeMatches.includes(formatted)) timeMatches.push(formatted);
      }
      // Ignore chatter lines that have neither a day prefix nor any time range
      if (!hasDayPrefix && !timeMatches.length) continue;

      clean = clean.replace(/^(?:\d\d?[:：]\d\d\s*[-–~至～]?\s*){1,2}/, '').trim();
      if (!clean) continue;

      // Split optional note via ｜ or | or —
      let note = '';
      const splitNote = clean.split(/\s*[｜|]\s*/);
      let title = splitNote[0].trim();
      if (splitNote.length > 1) note = splitNote.slice(1).join(' · ').trim();

      const isRain = /雨備|室內備案|雨天/.test(title);
      const start = timeMatches[0] || '';
      const end = timeMatches[1] || '';
      const oob = curDay < 0 || curDay >= b.days;

      // Check duplicates & time overlaps against existing trip items on same day
      const sameDay = oob ? [] : items(curDay);
      const nt = normTitle(title.replace(/\[?雨備\]?/g, ''));
      const isDup = sameDay.some(ex => {
        const et = normTitle(ex.title);
        return nt && et && (nt === et || nt.includes(et) || et.includes(nt));
      });
      const conflictItem = (!oob && start && !isRain)
        ? sameDay.find(ex => {
            if (!ex.start) return false;
            const s1 = mins(start), e1 = end ? mins(end) : s1 + 45;
            const s2 = mins(ex.start), e2 = ex.end ? mins(ex.end) : s2 + 45;
            return s1 < e2 && s2 < e1;
          })
        : null;

      out.push({
        day: curDay,
        title,
        start,
        end,
        type: /飯店|住宿|入住/.test(title) ? '住宿' : /列車|機場|租車|巴士|新幹線/.test(title) ? '交通' : /預約|已訂/.test(title) ? '預約' : '景點',
        id: uid(),
        lock: /已預約|已訂/.test(title),
        place: title.replace(/^\[?雨備\]?\s*/, ''),
        note,
        isRain,
        isDup,
        oob,
        conflictWith: conflictItem ? conflictItem.title : '',
        checked: !oob && !isDup
      });
    }
    return out;
  }

  function audit() {
    const { issues, dailyPace } = analyzeTrip();
    const cur = AI_PROMPTS[aiMode] || AI_PROMPTS.audit;
    const isDayScope = aiScope !== 'all' && Number.isInteger(+aiScope);
    const filteredIssues = isDayScope ? issues.filter(it => it.day === +aiScope) : issues;
    const conflictCount = filteredIssues.filter(it => it.type === 'conflict' || it.type === 'tight').length;
    const gapCount = filteredIssues.filter(it => it.type === 'gap').length;
    const livePrompt = buildAIPrompt();

    return `<div class="aiGrid">
      <div>
        <details class="aiCard"><summary>節奏儀表板 · 每日行程密度</summary>
          <small>PACE &amp; DIAGNOSTICS</small>
          <h2>每日行程密度（點選可聚焦單日）</h2>
          <p>共 ${b.items.length} 站 · ${conflictCount} 項時間警示 · ${gapCount} 個可順遊空檔</p>
          <div class="rhythmBars">
            ${dailyPace.map(p => `<button type="button" class="rhythmDay${isDayScope && +aiScope === p.day ? ' selected' : ''}" onclick="TF.setAiScope(${isDayScope && +aiScope === p.day ? `'all'` : p.day})">
              <b>D${p.day + 1} · ${date(p.day).slice(5).replace('-', '/')}</b>
              <strong>${p.count} 站</strong>
              <span class="paceBadge pace-${p.level}">${p.status}</span>
            </button>`).join('')}
          </div>
        </details>

        <details class="aiCard"><summary>即時健檢清單</summary>
          <div class="row">
            <div>
              <small>SMART CHECK</small>
              <h2>${isDayScope ? `D${+aiScope + 1} 提醒` : '整趟時間提醒'}（${filteredIssues.length}）</h2>
            </div>
            ${prev ? btn('復原修改', 'TF.undo()', 'border') : ''}
          </div>
          <div class="issueList">
            ${filteredIssues.length ? filteredIssues.map(it => `<div class="issueCard ${it.type}">
              <div class="iBody">
                <div class="iTitle">${esc(it.title)}</div>
                <div class="iDesc">${esc(it.detail)}</div>
              </div>
              <div class="iActs">
                ${it.canShift ? `<button type="button" class="primary" style="padding:5px 10px" onclick="TF.quickShift(${it.itemIndex},${it.shiftMins})">順延 ${it.shiftMins} 分</button>` : ''}
                ${it.type === 'gap' ? `<button type="button" class="border" onclick="TF.focusGapAI(${it.day},'${it.gapStart}','${it.gapEnd}')">AI 填補空檔</button>` : `<button type="button" class="border" onclick="TF.edit(${it.itemIndex})">編輯</button>`}
              </div>
            </div>`).join('') : '<p style="padding:10px 0">目前範圍內的所有時間銜接都很順暢，沒有重疊或過短換站！</p>'}
          </div>
        </details>
      </div>

      <div>
        <section class="aiCard">
          <small>STEP 1 · AI 行程規劃指令</small>
          <h2>客製你的專屬提問</h2>
          <div class="aiModes" style="margin:10px 0 12px">
            ${Object.entries(AI_PROMPTS).map(([k, v]) => `<button type="button" class="${aiMode === k ? 'active' : ''}" onclick="TF.setAiMode('${k}')">${v.label}</button>`).join('')}
          </div>
          <p style="font-size:13px;margin-bottom:8px">${cur.desc}</p>

          <div class="scopeBar" aria-label="聚焦天數">
            <button type="button" class="${!isDayScope ? 'on' : ''}" onclick="TF.setAiScope('all')">整趟旅程</button>
            ${Array.from({ length: b.days }, (_, i) => `<button type="button" class="${isDayScope && +aiScope === i ? 'on' : ''}" onclick="TF.setAiScope(${i})">D${i + 1}</button>`).join('')}
          </div>

          <label style="margin:8px 0 4px">補充條件（選填）
            <input id="aiExtraInput" type="text" value="${esc(aiExtra)}" placeholder="例如：想找安靜的早午餐、不吃生食、控制步行距離…" oninput="TF.setAiExtra(this.value)">
          </label>
          <div class="aiChips">
            ${AI_EXTRA_CHIPS.map(c => `<button type="button" onclick="TF.toggleAiChip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}
          </div>

          <pre class="aiPromptBox" id="livePromptPreview">${esc(livePrompt)}</pre>
          <div class="btnRow" style="margin-top:0">
            ${btn('複製 AI 規劃指令', 'TF.copyLivePrompt()', 'primary')}
            <a class="border" style="display:inline-flex;align-items:center;padding:9px 14px;border-radius:9px;font-weight:600;text-decoration:none" href="https://gemini.google.com/" target="_blank" rel="noreferrer">開啟 Gemini ↗</a>
            <a class="border" style="display:inline-flex;align-items:center;padding:9px 14px;border-radius:9px;font-weight:600;text-decoration:none" href="https://chatgpt.com/" target="_blank" rel="noreferrer">開啟 ChatGPT ↗</a>
          </div>
        </section>

        <section class="aiCard">
          <div class="row">
            <div>
              <small>STEP 2 · 智慧解析與去重匯入</small>
              <h2>貼上 AI 回覆直接匯入</h2>
            </div>
            ${btn('試用範例回覆', 'TF.loadSampleAiReply()', 'border')}
          </div>
          <p style="font-size:13px">整段貼上 AI 回覆即可，系統會自動過濾閒聊文字，並比對既有行程標記「新增／重疊／重複」。</p>
          <textarea id="aiPasteBox" style="height:126px;font-size:13.5px" placeholder="直接貼上 Gemini 或 ChatGPT 的回覆內容…&#10;例如：&#10;D1 17:00-17:50 博多咖啡小憩｜避開晚餐人潮&#10;D3 13:00-14:15 [雨備] 阿蘇火山博物館｜天候不佳替代方案" oninput="TF.setAiPaste(this.value)">${esc(aiPasteRaw)}</textarea>
          <div class="btnRow">
            ${btn('智慧解析回覆', 'TF.parseAiReply()', 'primary')}
            ${aiParsed ? btn('清除預覽', 'TF.clearAiParsed()', 'border') : ''}
          </div>

          ${aiParsed ? (aiParsed.length ? `
            <div class="smartImportList">
              ${aiParsed.map((it, idx) => `<label class="importRow${it.isDup ? ' dup' : ''}">
                <input type="checkbox" ${it.checked ? 'checked' : ''} ${it.oob ? 'disabled' : ''} onchange="TF.toggleAiParsed(${idx},this.checked)">
                <div class="irMain">
                  <div class="irMeta">
                    <strong>${it.oob ? '超出天數' : `D${it.day + 1} · ${date(it.day).slice(5).replace('-', '/')}`}</strong>
                    <span>${esc(it.start ? it.start + (it.end ? '–' + it.end : '') : '時間待定')}</span>
                    ${it.oob ? '<span class="irBadge ir-oob">超出天數</span>' : it.isDup ? '<span class="irBadge ir-dup">疑似重複（預設不勾選）</span>' : it.isRain ? '<span class="irBadge ir-rain">雨備提案</span>' : it.conflictWith ? `<span class="irBadge ir-conflict">與「${esc(it.conflictWith)}」重疊</span>` : '<span class="irBadge ir-new">可新增</span>'}
                  </div>
                  <div style="font-weight:700;color:var(--ink-text)">${esc(it.title)}</div>
                  ${it.note ? `<div style="font-size:12.5px;color:var(--muted);margin-top:2px">${esc(it.note)}</div>` : ''}
                </div>
              </label>`).join('')}
            </div>
            <div class="btnRow">
              ${btn(`匯入已勾選（${aiParsed.filter(x => x.checked).length} 筆）`, 'TF.applyAiParsed()', 'primary')}
            </div>
          ` : '<p style="margin-top:12px;color:#b42318">沒有偵測到包含日期（D1 / 第1天）或時間（09:30）的行程項目，請確認回覆內容。</p>') : ''}
        </section>
      </div>
    </div>`;
  }

  function quickShift(itemIndex, shiftMins) {
    const v = b.items[itemIndex];
    if (!v || v.lock || !v.start) return msg('此項目已鎖定或未定時，無法自動順延');
    change(() => {
      const s = mins(v.start);
      v.start = fmtMins(s + shiftMins);
      if (v.end) v.end = fmtMins(mins(v.end) + shiftMins);
      b.items.sort((a, c) => a.day - c.day || (a.start || '99').localeCompare(c.start || '99'));
    });
    msg(`已將「${v.title}」順延 ${shiftMins} 分鐘（可復原）`);
  }

  function promptAI() {
    copyText(buildAIPrompt());
  }

  /* === Binding Studio (Fixed Seasonal Obi + Color + Custom Cover Upload) === */
  function bindForm(i) {
    if (!panel.open) { bindState.editing = false; bindState.editHex = null; bindState.ink = null; }
    bindState.i = i;
    const t = me.trips[i];
    const v = t.body;
    const sInfo = seasonOf(v);
    let tempCover = v.customCover || '';

    pop('書脊與封面裝幀', `
      <div class="bindingStudio">
        <div class="studioStage">
          <div class="chosen" id="studioBook">
            <div class="backbone" id="sampleSpine" style="${binding({ ...v, ink: bindState.ink || ink(v) })}"></div>
            <div id="sampleFace" style="height:100%">${face({ ...v, ink: bindState.ink || ink(v) })}</div>
          </div>
        </div>
        <div>
          ${field('冊號', 'vol', +vol(v), 'number', 'required min="1" max="9999"')}
          <label>書脊色票
            <input name="ink" type="color" value="${bindState.ink || ink(v)}">
            <div class="swatches${bindState.editing ? ' editing' : ''}" id="swatchRow">
              ${inks.map(c => { const hid = hiddenInks().includes(c); return `<span class="swatchWrap${hid ? ' isHidden' : ''}"><button type="button" class="swatch${(bindState.ink || ink(v)).toLowerCase() === c ? ' on' : ''}" style="background:${c}" title="${c}${hid ? '（已隱藏）' : ''}" aria-label="書脊色 ${c}" aria-pressed="${(bindState.ink || ink(v)).toLowerCase() === c}" onclick="TF.setColor('${c}')"></button><button type="button" class="swatchDel" aria-label="${hid ? '回復預設色' : '隱藏預設色'} ${c}" title="${hid ? '回復顯示' : '隱藏此預設色'}" onclick="TF.toggleHideInk('${c}')">${hid ? '↩' : '−'}</button></span>`; }).join('')}
              ${customInks().map(x => `<span class="swatchWrap"><button type="button" class="swatch custom${(bindState.ink || ink(v)).toLowerCase() === x.hex ? ' on' : ''}${bindState.editHex === x.hex ? ' editingOne' : ''}" style="background:${x.hex}" title="${esc(x.name ? x.name + ' ' : '')}${x.hex}" aria-label="自訂書脊色 ${esc(x.name)} ${x.hex}" aria-pressed="${(bindState.ink || ink(v)).toLowerCase() === x.hex}" onclick="TF.customTap('${x.hex}')"></button><button type="button" class="swatchDel" aria-label="刪除自訂色 ${x.hex}" title="刪除此自訂色" onclick="TF.delCustomInk('${x.hex}')">×</button></span>`).join('')}
            </div>
          </label>
          <div class="customInkRow">
            <span class="customInkPreview" id="customInkPreview" aria-hidden="true"></span>
            <input type="text" id="customInkHex" inputmode="text" autocomplete="off" spellcheck="false" placeholder="色碼 #RRGGBB" aria-label="自訂色碼" value="${bindState.editHex || ''}">
            <input type="text" id="customInkName" autocomplete="off" placeholder="地點名稱（選填）" aria-label="自訂色名稱" value="${esc(customInks().find(x => x.hex === bindState.editHex)?.name || '')}">
            <button type="button" class="border" id="customInkAdd">${bindState.editHex ? '儲存修改' : '加入色票'}</button>
            ${bindState.editHex ? '<button type="button" class="border" id="customInkCancel">取消</button>' : ''}
            <button type="button" class="border" id="customInkEdit">${bindState.editing ? '完成編輯' : '編輯色票'}</button>
          </div>
          <p class="customInkHint" id="customInkHint">${bindState.editHex ? '修改色碼或名稱後按「儲存修改」。' : bindState.editing ? '編輯中：點自訂色修改色碼、× 刪除自訂色、− 隱藏預設色（↩ 回復）。' : '輸入色碼加入色票，之後同地點重訪直接點選；加入後立即套用到這本書。'}</p>
          <p style="margin:10px 0;font-size:12.5px;background:#f4f3ee;padding:8px 11px;border-radius:8px">
            <strong>季節書腰已鎖定：${sInfo.name}季（距書頂 ${sInfo.cut}%）</strong><br>
            系統會依出發月份自動對應春夏秋冬高度，書架與手冊封面同步套用。
          </p>
          <label>自訂封面圖片（選填）
            <input type="file" accept="image/*" id="coverUpload">
          </label>
          ${tempCover ? `<button type="button" class="border" style="font-size:12px;padding:6px 10px" id="clearCoverBtn">還原預設幾何封面</button>` : ''}
        </div>
      </div>
    `, x => {
      v.vol = +x.vol;
      v.ink = x.ink;
      if (tempCover) v.customCover = tempCover;
      else delete v.customCover;
      focusBook = t.id;
      persist();
      draw();
      msg('已更新書脊與封面裝幀');
    }, '套用裝幀');

    const form = panel.querySelector('form');
    const updatePreview = () => {
      const f = Object.fromEntries(new FormData(form));
      const previewTrip = { ...v, vol: +f.vol || v.vol, ink: f.ink || ink(v), customCover: tempCover || undefined };
      $('#sampleSpine').style.cssText = binding(previewTrip);
      $('#sampleFace').innerHTML = face(previewTrip);
    };
    form.oninput = updatePreview;

    const hexEl = $('#customInkHex'), nameEl = $('#customInkName'), prevEl = $('#customInkPreview'), hintEl = $('#customInkHint');
    const hintDefault = hintEl.textContent;
    hexEl.oninput = () => {
      const hex = normHex(hexEl.value);
      prevEl.style.background = hex || 'transparent';
      prevEl.classList.toggle('valid', !!hex);
      hintEl.textContent = hexEl.value.trim() && !hex ? '色碼格式不對，請輸入 #RRGGBB（例如 #0B44C9）' : hintDefault;
      hintEl.classList.toggle('err', !!hexEl.value.trim() && !hex);
    };
    if (bindState.editHex) { prevEl.style.background = bindState.editHex; prevEl.classList.add('valid'); }
    const addCustom = () => {
      const hex = normHex(hexEl.value);
      if (!hex) { hintEl.textContent = '色碼格式不對，請輸入 #RRGGBB（例如 #0B44C9）'; hintEl.classList.add('err'); hexEl.focus(); return; }
      const name = nameEl.value.trim().slice(0, 24);
      if (bindState.editHex) {
        const old = bindState.editHex;
        if (inks.includes(hex)) { hintEl.textContent = '這是預設色碼，請換一個色碼，或刪除此自訂色後直接用預設色'; hintEl.classList.add('err'); return; }
        let list = customInks().filter(x => x.hex !== old && x.hex !== hex);
        list.push({ hex, name });
        me.prefs = { ...me.prefs, customInks: list };
        persist();
        captureBindInk();
        if (bindState.ink === old) bindState.ink = hex;
        bindState.editHex = null;
        bindForm(i);
        TF.setColor(bindState.ink);
        msg('已修改自訂色票');
        return;
      }
      if (inks.includes(hex)) { TF.setColor(hex); msg('這是預設色票，已套用到這本書'); return; }
      const list = customInks();
      if (!list.some(x => x.hex === hex)) {
        list.push({ hex, name });
        me.prefs = { ...me.prefs, customInks: list };
        persist();
      }
      bindState.ink = hex;
      bindForm(i);
      TF.setColor(hex);
      msg('已加入自訂色票並套用到這本書');
    };
    $('#customInkAdd').onclick = addCustom;
    hexEl.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } };
    const cancelBtn = $('#customInkCancel');
    if (cancelBtn) cancelBtn.onclick = () => { captureBindInk(); bindState.editHex = null; bindForm(i); };
    $('#customInkEdit').onclick = () => {
      captureBindInk();
      bindState.editing = !bindState.editing;
      if (!bindState.editing) bindState.editHex = null;
      bindForm(i);
    };

    const uploadEl = $('#coverUpload');
    if (uploadEl) {
      uploadEl.onchange = e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxW = 540;
            const scale = Math.min(1, maxW / img.width);
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            tempCover = canvas.toDataURL('image/jpeg', 0.82);
            updatePreview();
            msg('已載入封面預覽，按「套用裝幀」儲存');
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };
    }
    const clearBtn = $('#clearCoverBtn');
    if (clearBtn) {
      clearBtn.onclick = () => {
        tempCover = '';
        updatePreview();
        clearBtn.remove();
      };
    }
  }

  /* === Coordinate Library & SVG Route Diagram === */
  const points = [
    ["桃園機場", "臺灣桃園國際機場", 25.07938, 121.23484], ["熊本機場", "阿蘇くまもと空港", 32.83465, 130.85914],
    ["熊本站", "熊本駅", 32.7899, 130.6884], ["博多站", "博多駅", 33.59055, 130.42107],
    ["EN HOTEL", "EN HOTEL Hakata", 33.5898, 130.41331], ["天神地下街", "天神地下街 福岡", 33.58919, 130.39731],
    ["太宰府天滿宮", "太宰府天満宮", 33.5212, 130.5348], ["西鐵柳川", "西鉄柳川駅", 33.16634, 130.41763],
    ["阿蘇站", "阿蘇駅 熊本", 32.93731, 131.07975], ["草千里", "草千里ヶ浜", 32.88606, 131.05373],
    ["大觀峰", "大観峰展望所 阿蘇", 32.9983, 131.07058], ["火山博物館", "阿蘇火山博物館", 32.8848, 131.0525],
    ["上色見熊野座神社", "上色見熊野座神社", 32.85387, 131.15851], ["高千穗峽", "高千穂峡 宮崎", 32.70188, 131.30072],
    ["熊本城", "熊本城 天守閣", 32.80761, 130.70532], ["城彩苑", "桜の馬場 城彩苑", 32.80394, 130.70373],
    ["勝烈亭", "勝烈亭 新市街本店", 32.79862, 130.70585], ["黑亭", "黒亭 本店 熊本", 32.78608, 130.69177]
  ];

  function loc(v) {
    const q = (v.place || v.title || '').trim();
    const detail=b?.readerDetails, explicit=detail?.locations?.[v.id]?.[0], xyz=explicit?.name===q&&explicit.coords?explicit.coords:detail?.coordinates?.[q];
    if(Array.isArray(xyz)&&xyz.length===2&&xyz.every(Number.isFinite)&&Math.abs(xyz[0])<=90&&Math.abs(xyz[1])<=180)return [v.title,q,...xyz];
    const pair = q.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
    if (pair && Math.abs(+pair[1]) <= 90 && Math.abs(+pair[2]) <= 180) return [v.title, q, +pair[1], +pair[2]];
    return points.find(p => p[1] === q || p[0] === q || q.includes(p[0]));
  }

  function routeDiagram(a) {
    const p = a.map(loc).filter(Boolean).filter((v, i, r) => !i || v !== r[i - 1]);
    if (!p.length) return '<section class="box"><small>ROUTE</small><p style="margin-bottom:0">目前這天沒有已知座標。編輯地點時可填入「緯度,經度」開啟路線示意圖，或直接點選下方站名開啟 Google Maps。</p></section>';
    const xs = p.map(v => v[3] * Math.cos(p[0][2] * Math.PI / 180));
    const ys = p.map(v => -v[2]);
    const dst = Math.max(.001, (Math.max(...xs) - Math.min(...xs)) / 520, (Math.max(...ys) - Math.min(...ys)) / 190);
    const midX = (Math.max(...xs) + Math.min(...xs)) / 2;
    const midY = (Math.max(...ys) + Math.min(...ys)) / 2;
    const dots = p.map((v, i) => [300 + (xs[i] - midX) / dst, 130 + (ys[i] - midY) / dst]);
    return `<section class="box">
      <small>ROUTE · 已知座標直線示意</small>
      <svg viewBox="0 0 600 260" style="max-height:260px;width:100%;display:block;margin:10px 0">
        <polyline points="${dots.map(d => d.join(',')).join(' ')}" stroke="${ink(b)}" stroke-dasharray="6 4" fill="none" stroke-width="3"/>
        ${dots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="14" fill="${ink(b)}"/><text x="${x}" y="${y + 5}" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">${i + 1}</text>`).join('')}
      </svg>
      <p style="margin-bottom:0">${p.map((v, i) => `${i + 1}. ${esc(v[0])}`).join('　→　')}</p>
    </section>`;
  }

  /* === Print Booklet (A6 & A4 4-up Duplex Imposition) === */
  function book() {
    const url=webUrlWithTheme(T)+'&view=book';
    return `<div class="bookStudio noprint"><div class="tf-cover-entry"><div class="tf-print-cover">${sharedCover(b)}</div><div><h2>旅行手冊</h2><p>依目前行程動態編排，同一入口分「線上閱讀版」與「A4 拼版印刷版」兩種用途。</p></div></div><div class="btnRow"><a class="primary" href="${esc(url)}">開啟手冊（線上閱讀／A4 拼版）</a>${btn('發佈獨立手冊 HTML','TF.publishBook()','border')}</div><h3 style="margin:18px 0 4px">編輯每日主題</h3><p style="margin:0 0 10px">手冊每日頁的標題，例如「南阿蘇 → 高千穗」。點一天修改，留空回復自動標題。</p><div class="bookOpts">${Array.from({length:b.days},(_,i)=>btn('DAY '+String(i+1).padStart(2,'0')+' 主題','TF.dayTheme('+i+')','border')).join('')}</div></div>`;
  }
  function imposeConfirm(){window.open(webUrlWithTheme(T)+'&view=book','_blank')}
  function impose(){imposeConfirm()}

  /* === Forms & CRUD === */
  const zones = ['Asia/Taipei', 'Asia/Hong_Kong', 'Asia/Tokyo', 'Asia/Seoul', 'Asia/Bangkok', 'Europe/Paris', 'Europe/London', 'America/New_York', 'Australia/Melbourne', 'Africa/Casablanca'];
  const types = ['景點', '住宿', '交通', '預約'];

  function change(fn) {
    prev = clone(b);
    fn();
    persist();
    draw();
  }

  function tripForm(update, imp = false) {
    const v = update ? b : {};
    const curContinent = update ? continentOf(v) : '亞洲';
    const curCountry = update ? countryOf(v) : '';
    const countryToZone = {
      '日本': 'Asia/Tokyo', '韓國': 'Asia/Seoul', '台灣': 'Asia/Taipei', '泰國': 'Asia/Bangkok',
      '法國': 'Europe/Paris', '英國': 'Europe/London', '義大利': 'Europe/Paris', '瑞士': 'Europe/Paris',
      '德國': 'Europe/Paris', '西班牙': 'Europe/Paris', '冰島': 'Europe/London',
      '美國': 'America/New_York', '加拿大': 'America/New_York',
      '澳洲': 'Australia/Melbourne', '紐西蘭': 'Australia/Melbourne',
      '摩洛哥': 'Africa/Casablanca', '埃及': 'Africa/Casablanca', '南非': 'Africa/Casablanca'
    };
    pop(
      update ? '旅行設定' : '建立新旅行',
      field('旅行名稱', 'name', v.name || '', 'text', 'required maxlength="60" placeholder="例如：京都秋日散步"') +
      `<div class="pair">${field('出發日期', 'start', v.start || new Date().toLocaleDateString('sv-SE'), 'date', 'required')}${field('結束日期（天數自動計算）', 'end', v.start ? new Date(Date.parse(v.start) + ((v.days || 4) - 1) * 86400000).toISOString().slice(0, 10) : new Date(Date.now() + 3 * 86400000).toLocaleDateString('sv-SE'), 'date', 'required')}</div>` +
      `<div class="pair">${opts('五大洲', 'continent', CONTINENTS, Math.max(0, CONTINENTS.indexOf(curContinent)))}${field('國家（自動加入足跡地圖）', 'country', curCountry, 'text', 'list="countrySuggestions" placeholder="例如：日本、法國、澳洲"')}</div>` +
      `<datalist id="countrySuggestions">${Object.keys(COUNTRY_DB).map(c => `<option value="${esc(c)}">`).join('')}</datalist>` +
      opts('抵達地時區', 'zone', zones, Math.max(0, zones.indexOf(v.zone || me.prefs.zone || 'Asia/Taipei'))) +
      field('網頁版網址（選填）', 'webUrl', (v.webUrl && !String(v.webUrl).includes('moose840827.github.io/kyushu_winter/') ? v.webUrl : ''), 'url', 'placeholder="https://…（這本書的獨立網頁）"') +
      `<p style="font-size:12.5px">系統會依出發月份自動鎖定四季書腰高度，並將國家標記於足跡地圖。</p>`,
      x => {
        x.days = Math.round((Date.parse(x.end) - Date.parse(x.start)) / 86400000) + 1;
        if (!(x.days >= 1)) return msg('結束日期不能早於出發日期');
        delete x.end;
        x.zone = zones[x.zone];
        x.continent = CONTINENTS[x.continent];
        x.country = (x.country || '').trim();
        x.webUrl = (x.webUrl || '').trim();
        if (update) {
          if (b.items.some(it => it.day >= x.days)) return msg('請先移動超出天數的行程');
          change(() => { Object.assign(b, x); day = 0; });
          msg('已更新旅行設定');
        } else {
          const newBody = { ...x, vol: nextVol(), color: me.trips.length % 4, ink: inks[me.trips.length % inks.length], items: [], tasks: [] };
          me.trips.unshift({ id: uid(), rev: 1, role: 'owner', members: {}, companions: [yisaiCompanion()], body: newBody });
          persist();
          openTrip(0);
          if (imp) importUI();
          else msg('已建立新旅行並加入書架與地圖');
        }
      },
      update ? '更新旅行' : imp ? '下一步 · 匯入筆記' : '建立旅行'
    );
    const countryInput = panel.querySelector('input[name="country"]');
    const zoneSelect = panel.querySelector('select[name="zone"]');
    if (countryInput && zoneSelect) {
      countryInput.addEventListener('change', () => {
        const suggested = countryToZone[countryInput.value.trim()];
        const zIdx = suggested ? zones.indexOf(suggested) : -1;
        if (zIdx >= 0) zoneSelect.value = String(zIdx);
      });
    }
  }

  function hoverPick(i, fromPager = false) {
    const now = performance.now();
    // Prevent ping-pong jumping caused by horizontal layout shift right after a spine expands
    if (!fromPager && now < hoverLockUntil) return;
    if (!fromPager) hoverLockUntil = now + 260;
    pick(i);
  }

  function cancelHover() {
    hoverLockUntil = 0;
  }

  /* === Core Navigation, Book Selection & CRUD Functions === */
  function openTrip(i) {
    T = me.trips[i];
    b = T ? T.body : null;
    if (T) focusBook = T.id;
    prev = null;
    day = 0;
    tab = '行程';
    aiMode = 'audit';
    aiScope = 'all';
    aiExtra = '';
    aiPasteRaw = '';
    aiParsed = null;
    previewReadOnly = false;
    if (b) {
      const today = new Date().toLocaleDateString('sv-SE', { timeZone: b.zone || 'Asia/Taipei' });
      for (let j = 0; j < b.days; j++) {
        if (date(j) === today) { day = j; break; }
      }
    }
    draw();
    window.scrollTo(0, 0);
  }

  function pick(i) {
    const target = me.trips[i];
    if (!target || target.id === focusBook && $('.books .slot.active')) return;
    focusBook = target.id;
    TFState.applyBrandFavicon();
    const { activeList } = getActiveShelfList();
    const t = activeList.find(v => v.id === focusBook);
    const booksEl = $('.books'), catalogEl = $('.catalog');
    if (!t || !booksEl || !catalogEl || b) { draw(); return; }
    booksEl.querySelectorAll('.slot').forEach(s => s.classList.toggle('active', +s.dataset.idx === t.i));
    catalogEl.innerHTML = catalogHTML(t);
    const cab = $('.cabinet');
    if (cab) cab.style.cssText = binding(t.body);
    document.querySelectorAll('.pager button[data-idx]').forEach(el => {
      el.setAttribute('aria-pressed', String(+el.dataset.idx === t.i));
    });
    if (!dragState) { centerShelf(); setTimeout(centerShelf, 360); }
  }

  function edit(i) {
    const v = i >= 0 ? b.items[i] : { day, type: '景點', title: '', start: '', end: '', place: '', note: '', lock: false };
    const dayOpts = Array.from({ length: b.days }, (_, n) => `D${n + 1} · ${date(n).slice(5)}`);
    pop(
      i < 0 ? '新增一站' : '編輯行程',
      field('名稱', 'title', v.title, 'text', 'required') +
      `<div class="pair">
        ${opts('日期', 'day', dayOpts, v.day)}
        ${opts('分類', 'type', types, Math.max(0, types.indexOf(v.type)))}
        ${field('開始時間', 'start', v.start, 'time')}
        ${field('結束時間', 'end', v.end, 'time')}
      </div>` +
      field('地點或地址', 'place', v.place, 'text', 'placeholder="可輸入地點名稱或 緯度,經度"') +
      field('備註（旅伴可見）', 'note', v.note) +
      `<label class="check"><input type="checkbox" name="lock" ${v.lock ? 'checked' : ''}> 鎖定時間及日期</label>` +
      (i >= 0 ? `<div class="btnRow">${btn('刪除此站', `TF.deleteStop(${i})`, 'danger')}</div>` : ''),
      x => {
        x.type = types[x.type];
        x.day = +x.day;
        x.lock = !!x.lock;
        if (v.lock && x.lock && (v.start !== x.start || v.end !== x.end || v.day !== x.day)) {
          return msg('請先解除鎖定再修改時間或日期');
        }
        change(() => {
          if (i < 0) b.items.push({ ...x, id: uid() });
          else Object.assign(v, x);
          day = x.day;
          b.items.sort((a, c) => a.day - c.day || (a.start || '99').localeCompare(c.start || '99'));
        });
        msg(i < 0 ? '已新增行程' : '已更新行程');
      }
    );
  }

  function deleteStop(i) {
    const v = b.items[i];
    if (!v) return;
    if (v.lock) return msg('請先解除鎖定再刪除');
    confirmModal('刪除行程', `確定要刪除「${v.title}」嗎？刪除後仍可使用「復原修改」還原。`, () => {
      change(() => { b.items.splice(i, 1); });
      msg('已刪除此站');
    }, '確定刪除');
  }

  function more() {
    const idx = me.trips.indexOf(T);
    pop('旅行選單', `<div class="stack"><small>產出</small>
      ${webEditionOf(T) ? btn('開啟網頁版', `window.open('${webEditionOf(T)}','_blank')`) : ''}
      ${btn('發佈獨立手冊（下載 HTML）', 'TF.publishBook()')}
      ${canEdit() ? btn('匯入行程筆記', 'TF.importUI()') : ''}
      ${btn('記帳（次要功能）', "TF.setTab('記帳')")}<small>協作</small>
      ${canEdit() ? btn('旅行設定（名稱／日期／國家）', 'TF.tripForm(true)') : ''}
      ${btn('書脊與封面裝幀', `TF.bindForm(${idx})`) }
      ${btn('旅伴與獨立分享', `TF.membersModal(${idx})`) }
      <small>管理</small>${canEdit() ? btn('複製為新冊', 'TF.duplicateTrip()') : ''}
      ${canEdit() ? btn(b.archived ? '移回我的收藏' : '封存此冊旅行', 'TF.toggleArchiveTrip()') : ''}
      ${btn('匯出行事曆 .ics', 'TF.ics()')}
      ${btn('下載此旅行副本 JSON', 'TF.snapshot()')}
    </div>`);
  }

  function settings() {
    pop('個人設定',
      `<p>${esc(me.name)} · 我的旅伴代碼</p>` +
      field('旅伴代碼', 'uid', me.uid, 'text', 'readonly onclick="this.select()"') +
      field('旅行偏好（會自動帶入 AI 助理）', 'style', me.prefs.style || '', 'text', 'placeholder="例如：保留休息時間，喜歡建築與在地小店"') +
      opts('預設時區', 'zone', zones, Math.max(0, zones.indexOf(me.prefs.zone || 'Asia/Taipei'))) +
      field('換站提醒門檻（分鐘）', 'gap', me.prefs.gap ?? 15, 'number', 'min="0" max="300"') +
      `<p style="margin:18px 0 8px;font-weight:700">工具</p><div class="btnRow">${btn('匯入行程筆記', 'TF.tripForm(false,true)', 'border')}${btn('備份我的旅行', 'TF.backup()', 'border')}${btn('從備份還原', 'TF.restore()', 'border')}</div><p style="margin:18px 0 8px;font-weight:700">封存</p><p style="margin:0 0 10px">九州原版 48 頁精裝手冊（固定版，與目前行程獨立保存）。</p><div class="btnRow"><a class="border" target="_blank" rel="noopener noreferrer" href="assets/pdf/${encodeURIComponent('九州冬旅_A6小冊子_閱讀版.pdf')}">原版 A6 閱讀 PDF</a><a class="border" target="_blank" rel="noopener noreferrer" href="assets/pdf/${encodeURIComponent('九州冬旅_A6小冊子_自己印拼版_A4含出血裁切線.pdf')}">原版 A4 拼版 PDF</a></div>`,
      x => {
        me.prefs = { ...me.prefs, zone: zones[x.zone], style: x.style, gap: +x.gap };
        persist();
        draw();
        msg('已儲存個人偏好');
      }
    );
  }

  function importUI() {
    pop('匯入行程筆記',
      `<p>每行一站，支援 D1、月/日、中文「下午 2:00」或完整日期。可貼上 AI 整理結果，或選取 TXT、Markdown、CSV 檔案。</p>
      <input type="file" accept=".txt,.md,.csv" onchange="this.files[0]?.text().then(t=>{const el=document.getElementById('rawImport');if(el)el.value=t})">
      <textarea id="rawImport" name="raw" required placeholder="D1 09:30-11:00 大濠公園&#10;D2 12:00 午餐｜巷弄定食"></textarea>`,
      x => {
        aiPasteRaw = x.raw;
        aiParsed = smartParseAI(x.raw);
        tab = 'AI 助理';
        draw();
        msg(aiParsed.length ? `已辨識 ${aiParsed.length} 筆，請確認勾選後匯入` : '沒有辨識到活動');
      },
      '智慧解析並預覽'
    );
  }

  function backup() {
    const now = new Date();
    const data = {
      version: 86,
      app: 'travel-fragments',
      exportedAt: now.toISOString(),
      profile: { name: me.name, uid: me.uid, prefs: me.prefs },
      trips: me.trips
    };
    download(`Travel-Fragments-backup-${now.toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2));
    try { localStorage.setItem(BACKUP_KEY, now.toISOString()); } catch {}
    draw();
    msg('已下載完整備份（全部書冊、旅伴與分享設定）');
  }

  function restore() {
    pop('從備份還原',
      '<p>支援匯入完整備份（V86）與舊版 V85 JSON，會以新冊加入書架，不會覆蓋現有資料；旅伴與分享設定會一併還原，分享連結會重新產生。</p><input required type="file" accept=".json" name="file">',
      async x => {
        try {
          const raw = await x.file.text();
          const a = JSON.parse(raw);
          if (!Array.isArray(a.trips)) throw Error('invalid');
          let added = 0;
          for (const entry of a.trips) {
            const body = entry && entry.body ? entry.body : entry;
            if (!body || !Number.isInteger(body.days) || !Array.isArray(body.items)) continue;
            const newId = uid();
            me.trips.unshift({
              id: newId,
              rev: 1,
              role: 'owner',
              members: {},
              companions: entry && Array.isArray(entry.companions) ? clone(entry.companions) : [],
              share: entry && entry.share ? { mode: entry.share.mode || 'private', token: newId.slice(0, 8) + '-' + Math.random().toString(36).slice(2, 6) } : undefined,
              body: { ...body, vol: body.vol || nextVol(), tasks: Array.isArray(body.tasks) ? body.tasks : [] }
            });
            added++;
          }
          persist();
          draw();
          msg(added ? `已從備份還原 ${added} 冊旅行` : '備份檔中沒有有效的旅行資料');
        } catch {
          msg('還原未完成，請確認備份 JSON 格式正確');
        }
      },
      '開始還原'
    );
  }

  function ics() {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Travel Fragments//TW'];
    const stamp = d => d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const clean = s => String(s || '').replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
    for (const a of b.items) {
      if (!a.start) continue;
      const t = a.start.replace(':', '') + '00';
      const dt = date(a.day).replaceAll('-', '');
      const z = b.zone || 'Asia/Taipei';
      lines.push('BEGIN:VEVENT', `UID:${T.id}-${a.id}@travelfragments`, `DTSTAMP:${stamp(new Date())}`, `DTSTART;TZID=${z}:${dt}T${t}`);
      if (a.end && a.end !== a.start) {
        const endDt = date(a.day + (a.end < a.start ? 1 : 0)).replaceAll('-', '');
        lines.push(`DTEND;TZID=${z}:${endDt}T${a.end.replace(':', '')}00`);
      }
      lines.push(`SUMMARY:${clean(a.title)}`, `LOCATION:${clean(a.place)}`, 'END:VEVENT');
    }
    download(`${b.name || 'itinerary'}.ics`, lines.concat('END:VCALENDAR', '').join('\r\n'), 'text/calendar;charset=utf-8');
    msg('已匯出有開始時間的行程 (.ics)');
  }

  /* === Seed Data (12-Book Cross-Season & Multi-Continent Shelf Simulation) === */
  /* Kyushu canonical itinerary: synced from kyushu_winter V79 (62 stops, 6 days) */

  function migrateKyushu() {
    const t = (me.trips || []).find(x => x.body && Number(x.body.vol) === 3 && String(x.body.name || '').includes('九州'));
    if (!t || t.body.kyushuSynced === 'v79') return;
    try { localStorage.setItem('travel_fragments_kyushu_backup_before_v79', JSON.stringify({ items: t.body.items, tasks: t.body.tasks, companions: t.companions })); } catch {}
    if (!Array.isArray(t.body.items) || !t.body.items.length) t.body.items = KYUSHU_ITEMS.map(x => ({ id: uid(), ...x }));
    if (!Array.isArray(t.body.tasks)) t.body.tasks = KYUSHU_TASKS.map(x => ({ ...x }));
    t.body.kyushuSynced = 'v79';
    if ((t.companions || []).some(c => c.name === '小宇' || c.name === 'Mina')) {
      t.companions = [{ id: uid(), name: '以賽', code: '', role: 'edit', color: '#206753' }];
    }
    persist();
  }



  function yisaiCompanion(existing) {
    return existing && existing.name === '以賽'
      ? { ...existing, name: '以賽', role: existing.role || 'edit', color: existing.color || '#206753' }
      : { id: uid(), name: '以賽', code: '', role: 'edit', color: '#206753' };
  }
  // V119: Moose 指定每一本書的共同作者（旅伴）都改成以賽。
  // 一次性遷移既有 localStorage 資料，只動 companions，不動行程；之後她自行增減旅伴不會被覆寫。
  function migrateCompanions() {
    me.prefs = me.prefs || {};
    if (me.prefs.companionsYisaiV119) return;
    (me.trips || []).forEach(t => {
      const existing = Array.isArray(t.companions) ? t.companions.find(c => c && c.name === '以賽') : null;
      t.companions = [yisaiCompanion(existing)];
    });
    me.prefs.companionsYisaiV119 = true;
  }

  function coreBooks() {
    return [
      { id: 'hongkong-01', rev: 1, role: 'owner', members: {}, companions: [yisaiCompanion()], share: { mode: 'private', token: 'hk01-x1' },
        body: { vol: 1, name: '香港秋旅', continent: '亞洲', country: '香港', start: '2025-10-04', days: 4, zone: 'Asia/Hong_Kong', color: 2, ink: '#E52B32', items: HK_ITEMS.map(x => ({ id: uid(), ...x })), tasks: [], archived: true } },
      { id: 'bangkok-02', rev: 1, role: 'owner', members: {}, companions: [yisaiCompanion()], share: { mode: 'private', token: 'bkk02-x2' },
        body: { vol: 2, name: '曼谷沙美島', continent: '亞洲', country: '泰國', start: '2026-02-26', days: 6, zone: 'Asia/Bangkok', color: 3, ink: '#E9A900', items: BKK_ITEMS.map(x => ({ id: uid(), ...x })), tasks: [], archived: true } }
    ];
  }
  function migrateShelf() {
    let changed = false;
    const before = me.trips.length;
    me.trips = me.trips.filter(t => !isDemoTrip(t));
    if (me.trips.length !== before) changed = true;
    const core = coreBooks();
    core.forEach(cb => {
      if (!me.trips.some(t => Number(t.body.vol) === cb.body.vol)) { me.trips.push(cb); changed = true; }
    });
    const busan = me.trips.find(t => Number(t.body.vol) === 4);
    if (busan && !busan.body.busanDateSet) { busan.body.start = '2027-05-14'; busan.body.days = 6; busan.body.busanDateSet = true; changed = true; }
    if (busan && !busan.body.busanCleared) { busan.body.busanCleared = true; changed = true; }
    me.trips.sort((a, b2) => (a.body.vol || 99) - (b2.body.vol || 99));
    if (changed) persist();
  }

  function seedData(full = true) {
    const core = [...coreBooks(),
      {
        id: 'first-kyushu', rev: 1, role: 'owner', members: {},
        companions: [yisaiCompanion()],
        share: { mode: 'view', token: 'kyushu03-a8k2' },
        body: {
          vol: 3, name: '九州冬旅', continent: '亞洲', country: '日本', start: '2026-12-26', days: 6, zone: 'Asia/Tokyo', color: 0, ink: '#0B44C9', webUrl: '',
          alt: [{ start: '10:00', title: '阿蘇火山博物館（天候不佳改室內）' }],
          items: KYUSHU_ITEMS.map(x => ({ id: uid(), ...x })),
          tasks: KYUSHU_TASKS.map(x => ({ ...x })),
          kyushuSynced: 'v79'
        }
      },
      {
        id: 'busan-spring', rev: 1, role: 'owner', members: {},
        companions: [yisaiCompanion()],
        share: { mode: 'private', token: 'busan04-p9w1' },
        body: {
          vol: 4, name: '釜山春旅', continent: '亞洲', country: '韓國', start: '2027-05-14', days: 6, zone: 'Asia/Seoul', color: 1, ink: '#206753',
          items: [],
          tasks: []
        }
      }
    ];

    const extra = [];

    return {
      name: '私人藏書室主人',
      uid: 'TF-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      prefs: { zone: 'Asia/Taipei', style: '保留休息時間，喜歡建築與在地小店', gap: 15 },
      trips: full ? [...core, ...extra] : core
    };
  }

  /* === Public Global Controller === */
  window.TF = {
    openTrip,
    pick,
    hoverPick,
    cancelHover,
    tripForm,
    bindForm,
    edit,
    deleteStop,
    more,
    membersModal,
    settings,
    importUI,
    backup,
    restore,
    ics,
    promptAI,
    imposeConfirm,
    toggleTheme: () => {
      const next = themeNow() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('tf_theme', next);
        localStorage.setItem('ky26theme', next);
      } catch {}
      draw();
    },
    setQuick: v => { quickMode = !!v; draw(); },
    setExpCfg: (rate, people) => {
      ensureExpenses();
      b.expCfg.rate = Math.max(0, parseFloat(rate) || 0);
      b.expCfg.people = Math.max(1, parseInt(people) || 2);
      persist();
      draw();
    },
    addExpense: e => {
      e.preventDefault();
      ensureExpenses();
      const f = e.target;
      const amt = parseFloat(f.amt.value);
      if (!f.item.value.trim() || !(amt > 0)) return;
      b.expenses.unshift({ id: uid(), day: f.day.value, item: f.item.value.trim(), cur: f.cur.value, amt, payer: f.payer.value.trim() || '共同' });
      persist();
      draw();
      msg('已新增一筆旅途花費');
    },
    nudge: (idx, dir) => {
      const list = items(day);
      const pos = list.indexOf(b.items[idx]);
      const other = list[pos + dir];
      if (!other) return;
      const a = b.items[idx];
      const tmp = a.start; a.start = other.start; other.start = tmp;
      const tmpE = a.end; a.end = other.end; other.end = tmpE;
      persist(); draw();
    },
    moveDay: (idx, d) => { if (d === '') return; b.items[idx].day = +d; persist(); draw(); },
    quickAdd: e => {
      e.preventDefault();
      const f = e.target;
      const title = f.title.value.trim();
      if (!title) return false;
      b.items.push({ id: uid(), day, start: f.time.value.trim(), end: '', type: '景點', title, place: title, note: '', lock: false });
      persist(); draw();
      return false;
    },
    toggleFilters: () => { const on = document.body.classList.toggle('showFilters'); document.querySelector('.filterToggle')?.classList.toggle('on', on); },
    dismissBackup: () => { try { localStorage.setItem('tf_backup_dismiss', String(Date.now())); } catch {} draw(); },
    dayTheme: i => {
      b.dayThemes = b.dayThemes || [];
      const v = prompt('當日主題（留空回復自動）', b.dayThemes[i] || '');
      if (v === null) return;
      b.dayThemes[i] = v.trim();
      persist(); draw();
    },
    bookOpt: key => {
      b.bookCfg = b.bookCfg || { notes: true, place: true, quickref: true };
      b.bookCfg[key] = !b.bookCfg[key];
      persist(); draw();
    },
    publishBook: async () => {
      if (!T) return;
      let html; try { html = await publishHTML(T); } catch(e) { msg('無法下載手冊資源，請連網後再試'); return; }
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${T.body.name}_隨行手冊.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      msg('獨立手冊已下載，可直接上傳 GitHub Pages');
    },
    makeShareLink: async idx => {
      const t = me.trips[idx];
      if (!t) return;
      try {
        const payload = await encodeShare(t);
        const base = (location.origin && location.origin !== 'null') ? location.origin + location.pathname : 'https://moose840827.github.io/travel_fragments/';
        copyText(`${base}#share=${payload}`);
        msg('分享連結已複製');
      } catch { msg('產生分享連結失敗'); }
    },
    importShared: () => {
      if (!sharedTrip) return;
      sharedTrip.role = 'owner';
      sharedTrip.id = 'trip-' + uid();
      sharedTrip = null;
      previewReadOnly = false;
      history.replaceState(null, '', location.pathname);
      persist();
      draw();
      msg('已匯入你的書架');
    },
    copySettlement: () => {
      ensureExpenses();
      if (!b.expenses.length) { msg('尚無花費紀錄'); return; }
      copyText(settlementText());
    },
    delExpense: id => {
      ensureExpenses();
      b.expenses = b.expenses.filter(x => x.id !== id);
      persist();
      draw();
      msg('已刪除花費紀錄');
    },
    closePanel: () => { bindState.editing = false; bindState.editHex = null; panel.close(); },
    currentIndex: () => me.trips.indexOf(T),
    setArchive: val => { archive = val; seasonFilter = '全部'; continentFilter = '全部'; placeQuery = ''; draw(); },
    setSeason: s => {
      seasonFilter = (s !== '全部' && seasonFilter === s) ? '全部' : s;
      draw();
    },
    setContinent: c => {
      continentFilter = (c !== '全部' && continentFilter === c) ? '全部' : c;
      draw();
    },
    setPlaceQuery: val => {
      placeQuery = val;
      const el = $('#placeSearchInput');
      const pos = el?.selectionStart ?? val.length;
      draw();
      const next = $('#placeSearchInput');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    },
    filterByCountry: countryName => {
      if (placeQuery.trim() === countryName) {
        placeQuery = '';
      } else {
        continentFilter = '全部';
        seasonFilter = '全部';
        placeQuery = countryName;
      }
      draw();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    atlasZoom: factor => atlasZoomAt(factor),
    atlasReset: () => { atlasView = { ...ATLAS_HOME }; atlasApply(); },
    clearFilters: () => { seasonFilter = '全部'; continentFilter = '全部'; placeQuery = ''; draw(); },
    setTab: tName => { tab = tName; draw(); window.scrollTo(0, 0); },
    setDay: d => { day = d; draw(); },
    setAiMode: m => { aiMode = m; draw(); },
    setAiScope: s => { aiScope = s; draw(); },
    setAiExtra: val => {
      aiExtra = val;
      const box = $('#livePromptPreview');
      if (box) box.textContent = buildAIPrompt();
    },
    toggleAiChip: chip => {
      const parts = aiExtra.split(/[、,，\s]+/).filter(Boolean);
      const idx = parts.indexOf(chip);
      if (idx >= 0) parts.splice(idx, 1);
      else parts.push(chip);
      aiExtra = parts.join('、');
      draw();
    },
    copyLivePrompt: () => copyText(buildAIPrompt()),
    quickShift,
    focusGapAI: (d, start, end) => {
      aiMode = 'gap';
      aiScope = d;
      aiExtra = `聚焦填補 D${d + 1} ${start}–${end} 的空檔`;
      draw();
      msg(`已將 AI 助理聚焦於 D${d + 1} ${start}–${end} 空檔`);
    },
    setAiPaste: val => { aiPasteRaw = val; },
    parseAiReply: () => {
      if (!aiPasteRaw.trim()) return msg('請先貼上 AI 回覆內容');
      aiParsed = smartParseAI(aiPasteRaw);
      draw();
      msg(aiParsed.length ? `已智慧辨識出 ${aiParsed.length} 筆建議活動` : '未辨識到行程項目');
    },
    toggleAiParsed: (idx, checked) => {
      if (aiParsed?.[idx]) {
        aiParsed[idx].checked = checked;
        draw();
      }
    },
    applyAiParsed: () => {
      const picked = (aiParsed || []).filter(x => x.checked && !x.oob);
      if (!picked.length) return msg('請至少勾選一筆要匯入的項目');
      change(() => {
        for (const it of picked) {
          b.items.push({
            id: uid(),
            day: it.day,
            title: it.title,
            start: it.start,
            end: it.end,
            type: it.type,
            place: it.place,
            note: it.note,
            lock: it.lock
          });
        }
        b.items.sort((a, c) => a.day - c.day || (a.start || '99').localeCompare(c.start || '99'));
      });
      aiParsed = null;
      aiPasteRaw = '';
      tab = '行程';
      draw();
      msg(`已匯入 ${picked.length} 筆 AI 建議行程`);
    },
    clearAiParsed: () => { aiParsed = null; aiPasteRaw = ''; draw(); },
    loadSampleAiReply: () => {
      const firstTitle = b.items[0]?.title || '車站集合';
      const d2 = Math.min(b.days, 2);
      const d3 = Math.min(b.days, 3);
      aiPasteRaw = `以下為您整理的行程建議：\n- **D1 17:05-17:50** 在地烘焙咖啡館小憩｜銜接晚餐前的輕鬆休息\n- **D1 10:00-13:15** ${firstTitle}｜測試重複偵測項目\n- **D${d2} 12:15-13:15** 順路巷弄定食午餐｜避開尖峰人潮\n- **D${d3} 14:30-16:00** [雨備] 市立美術館與茶室｜若下雨可直接替換戶外行程`;
      aiParsed = smartParseAI(aiPasteRaw);
      draw();
      msg('已載入範例 AI 回覆並完成去重／重疊比對');
    },
    setDrag: idx => { drag = idx; },
    getDrag: () => drag,
    copyAsk: () => copyText($('#ask')?.value || ''),
    setColor: hex => {
      const inp = panel.querySelector('input[name="ink"]');
      if (inp) { inp.value = hex; inp.dispatchEvent(new Event('input', { bubbles: true })); }
      panel.querySelectorAll('.swatch').forEach(el => { const on = el.title.toLowerCase().endsWith(hex.toLowerCase()); el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); });
    },
    delCustomInk: hex => {
      me.prefs = { ...me.prefs, customInks: customInks().filter(x => x.hex !== hex) };
      persist();
      if (bindState.editHex === hex) bindState.editHex = null;
      captureBindInk();
      bindForm(bindState.i);
      msg('已刪除自訂色票（已套用的書不受影響）');
    },
    customTap: hex => {
      if (bindState.editing) { captureBindInk(); bindState.editHex = hex; bindForm(bindState.i); $('#customInkHex')?.focus(); }
      else TF.setColor(hex);
    },
    toggleHideInk: hex => {
      const list = hiddenInks();
      const hid = list.includes(hex);
      me.prefs = { ...me.prefs, hiddenInks: hid ? list.filter(x => x !== hex) : [...list, hex] };
      persist();
      captureBindInk();
      bindForm(bindState.i);
      msg(hid ? '已回復顯示預設色' : '已隱藏預設色（編輯模式可回復）');
    },
    undo: () => {
      if (!prev) return;
      const c = prev;
      change(() => { b = T.body = c; });
      msg('已復原上一步變更');
    },
    move: (i, d, j) => {
      const v = b.items[i];
      drag = null;
      if (!Number.isInteger(i) || !v || v.lock || i === j) return;
      change(() => {
        const before = Number.isInteger(j) ? b.items[j] : null;
        b.items.splice(i, 1);
        v.day = d;
        b.items.splice(before ? b.items.indexOf(before) : b.items.length, 0, v);
      });
    },
    toggleTask: (i, checked) => change(() => { b.tasks[i].done = checked; }),
    task: () => pop('新增待辦', field('內容', 'title', '', 'text', 'required'), x => change(() => b.tasks.push({ ...x, done: false }))),
    duplicateTrip: () => {
      panel.close();
      const copyBody = { ...clone(b), vol: nextVol(), name: b.name + ' 副本', archived: false };
      me.trips.unshift({ id: uid(), rev: 1, role: 'owner', members: {}, companions: Array.isArray(T.companions) && T.companions.length ? clone(T.companions) : [yisaiCompanion()], body: copyBody });
      persist();
      openTrip(0);
      msg('已複製為新冊');
    },
    toggleArchiveTrip: () => {
      panel.close();
      const willArchive = !b.archived;
      change(() => { b.archived = willArchive; });
      openTrip(-1);
      msg(willArchive ? '已封存旅行' : '已移回我的收藏');
    },
    setTripShareMode: (idx, mode) => {
      const t = me.trips[idx];
      if (!t) return;
      tripShare(t).mode = mode;
      persist();
      draw();
      membersModal(idx);
      msg(mode === 'private' ? '已關閉此冊分享連結（原型）' : '已更新分享設定（原型，尚未生效）');
    },
    copyTripLink: idx => {
      const t = me.trips[idx];
      if (t) copyText(tripShareURL(t));
    },
    resetTripShareToken: idx => {
      const t = me.trips[idx];
      if (!t) return;
      tripShare(t).token = t.id.slice(0, 8) + '-' + Math.random().toString(36).slice(2, 6);
      persist();
      membersModal(idx);
      msg('已重新產生原型連結（目前連結尚不具存取控制效果）');
    },
    updateCompanionRole: (idx, mi, role) => {
      const t = me.trips[idx];
      const comps = tripMembers(t);
      if (!comps[mi]) return;
      comps[mi].role = role;
      persist();
      draw();
      msg(`已更新「${comps[mi].name}」為${role === 'edit' ? '共同編輯' : '僅瀏覽'}`);
    },
    removeCompanion: (idx, mi) => {
      const t = me.trips[idx];
      const comps = tripMembers(t);
      const removed = comps.splice(mi, 1)[0];
      persist();
      draw();
      membersModal(idx);
      if (removed) msg(`已將「${removed.name}」移出《${t.body.name}》`);
    },
    quickAddCompanion: (idx, name, code, color) => {
      const t = me.trips[idx];
      if (!t) return;
      const comps = tripMembers(t);
      comps.push({ id: uid(), name, code, role: 'edit', color });
      persist();
      draw();
      membersModal(idx);
      msg(`已將「${name}」加入《${t.body.name}》`);
    },
    togglePreviewReadOnly: () => {
      previewReadOnly = !previewReadOnly;
      if (panel.open) panel.close();
      draw();
      msg(previewReadOnly ? '已切換為「僅瀏覽旅伴」預覽視角' : '已切回擁有者編輯模式');
    },
    snapshot: () => {
      download(`${b.name || 'trip'}.json`, JSON.stringify({ version: 86, app: 'travel-fragments', exportedAt: new Date().toISOString(), trips: [T] }, null, 2));
      msg('已下載此旅行完整副本 JSON');
    },
  };

  /* === Keyboard Arrow Navigation on Bookshelf === */
  window.addEventListener('keydown', e => {
    if (b || panel.open || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const { activeList } = getActiveShelfList();
    if (activeList.length < 2) return;
    const cur = Math.max(0, activeList.findIndex(v => v.id === focusBook));
    const next = activeList[(cur + (e.key === 'ArrowRight' ? 1 : -1) + activeList.length) % activeList.length];
    if (next) { e.preventDefault(); pick(next.i); }
  });

  /* === Boot === */

  /* Mobile bookshelf: drag the shelf, fixed centre flip position */
  let shelfX = 0, dragState = null, swipeAt = 0;
  function centerShelf() {
    const rail = $('.cabinet .rail'), books = $('.cabinet .books'), active = $('.cabinet .slot.active');
    if (!rail || !books || !active || window.innerWidth > 680) return;
    shelfX = (rail.offsetLeft + rail.offsetWidth / 2) - (active.offsetLeft + active.offsetWidth / 2);
    books.style.transform = 'translateX(' + shelfX + 'px)';
  }
  function nearestToCentre() {
    const rail = $('.cabinet .rail');
    if (!rail) return null;
    const centre = rail.getBoundingClientRect().left + rail.getBoundingClientRect().width / 2;
    let best = null, bestDist = 1e9;
    document.querySelectorAll('.cabinet .slot').forEach(s => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - centre);
      if (d < bestDist) { bestDist = d; best = s; }
    });
    return best;
  }
  document.addEventListener('touchstart', e => {
    if (b || window.innerWidth > 680) return;
    const rail = e.target.closest && e.target.closest('.cabinet .rail');
    if (!rail) return;
    const t = e.changedTouches[0];
    dragState = { x: t.clientX, y: t.clientY, base: shelfX, moved: false };
    const books = $('.cabinet .books');
    if (books) books.classList.add('dragging');
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!dragState) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - dragState.x, dy = t.clientY - dragState.y;
    if (!dragState.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) { dragState = null; const bk = $('.cabinet .books'); if (bk) bk.classList.remove('dragging'); return; }
    if (Math.abs(dx) < 4) return;
    dragState.moved = true;
    shelfX = dragState.base + dx;
    const books = $('.cabinet .books');
    if (books) books.style.transform = 'translateX(' + shelfX + 'px)';
    const near = nearestToCentre();
    if (near) {
      const idx = +near.dataset.idx;
      if (me.trips[idx] && me.trips[idx].id !== focusBook) pick(idx);
    }
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (!dragState) return;
    const moved = dragState.moved;
    dragState = null;
    const books = $('.cabinet .books');
    if (books) books.classList.remove('dragging');
    if (moved) { swipeAt = Date.now(); centerShelf(); setTimeout(centerShelf, 360); }
  }, { passive: true });
  document.addEventListener('click', e => {
    if (Date.now() - swipeAt < 350 && e.target.closest && e.target.closest('.cabinet .rail')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  let fabScrollTimer;window.addEventListener('scroll',()=>{document.body.classList.add('fabScrolling');clearTimeout(fabScrollTimer);fabScrollTimer=setTimeout(()=>document.body.classList.remove('fabScrolling'),220)},{passive:true});
  window.addEventListener('resize', () => { shelfX = 0; const bk = $('.cabinet .books'); if (bk) bk.style.transform = ''; centerShelf(); });

  function boot() {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      me = saved ? JSON.parse(saved) : seedData(true);
    } catch {
      me = seedData(true);
    }
    migrateKyushu();
    migrateShelf();
    migrateCompanions();
    TFState.migrate(me);
    persist();
    const params = new URLSearchParams(location.search);
    const reader = params.get('reader');
    if (reader) {
      const t = me.trips.find(t => t.id === reader);
      if (t) {
        const url = 'reader/index.html';
        const th=params.get('theme');location.replace(url + '?trip=' + encodeURIComponent(t.id) + '&theme=' + (th==='dark'||th==='light'?th:themeNow()));
        return;
      }
    }
    archive = params.get('archive') === '1';
    focusBook = (archive ? me.trips.find(t=>t.body.archived) : me.trips.find(t => t.id === 'first-kyushu'))?.id || me.trips[0]?.id;
    const editId=params.get('edit');const editIndex=me.trips.findIndex(t=>t.id===editId);
    if(editIndex>=0){openTrip(editIndex);const wanted=params.get('tab');if(['行程','地圖','預約','手冊','記帳','AI 助理'].includes(wanted)){tab=wanted;draw()}}
    else openTrip(-1);
    setTimeout(centerShelf, 60);
    setTimeout(centerShelf, 420);
    openSharedFromHash();
  }
  boot();
  window.addEventListener('pageshow',e=>{if(e.persisted){const updated=TFState.load();if(updated){const id=T?.id;me=updated;T=id?me.trips.find(t=>t.id===id):null;b=T?.body||null;draw()}}});
})();
