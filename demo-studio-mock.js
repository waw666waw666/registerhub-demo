/**
 * RegisterHub Community Studio · Pure-Frontend Interactive Demo Mock Engine
 * Intercepts window.fetch & window.EventSource for the full AutoRegister Studio
 * (`edition="community"`, `demo_mode=true`) API contract so all panels, 8 themes,
 * real-time streaming Markdown AI Agent, single-thread Runner SSE, 6-preset Window
 * Calibration, HAR parser, RFC 6238 TOTP runs 100% client-side with zero backend.
 */
(() => {
  const ORIGINAL_FETCH = window.fetch ? window.fetch.bind(window) : null;
  const ORIGINAL_EVENTSOURCE = window.EventSource;

  function isEn() {
    try {
      const ds =
        typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset
          ? document.documentElement.dataset.lang
          : '';
      if (ds === 'en') return true;
      if (ds === 'zh') return false;
      const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('ar_studio_lang_v1') : '';
      if (stored === 'en') return true;
      if (stored === 'zh') return false;
      const nav =
        (typeof navigator !== 'undefined' &&
          ((Array.isArray(navigator.languages) && navigator.languages[0]) || navigator.language)) ||
        'zh-CN';
      return !/^zh\b/i.test(String(nav));
    } catch {
      return false;
    }
  }
  function L(zh, en) {
    return isEn() ? en : zh;
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  const nowTime = () => {
    const d = new Date();
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  };
  const nowDateTime = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${nowTime()}`;
  };
  const formatDateOffset = (daysAgo) => {
    const d = new Date(Date.now() - daysAgo * 86400 * 1000);
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    return { date: `${mm}-${dd}`, full_date: `${d.getFullYear()}-${mm}-${dd}` };
  };
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randHex = (len) => {
    const c = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < len; i += 1) s += c[Math.floor(Math.random() * c.length)];
    return s;
  };
  const maskKey = (k) => {
    const s = String(k || '').trim();
    if (!s) return '';
    return s.length <= 10 ? '••••••••' : `${s.slice(0, 6)}...${s.slice(-4)}`;
  };
  const makePassword = (len = 14) => {
    const u = 'ABCDEFGHJKLMNPQRSTUVWXYZ', l = 'abcdefghijkmnopqrstuvwxyz', d = '23456789', sym = '!@#$%^&*-_';
    const all = u + l + d + sym;
    const arr = [pick(u), pick(l), pick(d), pick(sym)];
    while (arr.length < len) arr.push(pick(all));
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('');
  };

  function extractApiPath(input) {
    const raw = typeof input === 'string' ? input : (input && input.url) || '';
    if (!raw) return null;
    try {
      const u = new URL(raw, window.location.href);
      const m = u.pathname.match(/(\/api\/.*)$/);
      return m ? { path: m[1], searchParams: u.searchParams } : null;
    } catch {
      return null;
    }
  }

  function jsonResponse(obj, status = 200) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  // ==================== Crisp Inline SVG Failure Snapshots ====================
  function makeSnapshotSvg({ title, url, badge, badgeColor, detail, selector }) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380" width="640" height="380">
      <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#09090b"/><stop offset="100%" stop-color="#18181b"/></linearGradient></defs>
      <rect width="640" height="380" fill="url(#bg)"/>
      <rect x="0" y="0" width="640" height="38" fill="#18181b"/>
      <circle cx="20" cy="19" r="5" fill="#f43f5e"/><circle cx="36" cy="19" r="5" fill="#f59e0b"/><circle cx="52" cy="19" r="5" fill="#10b981"/>
      <rect x="76" y="8" width="440" height="22" rx="6" fill="#09090b" stroke="#27272a"/>
      <text x="88" y="23" fill="#a1a1aa" font-family="ui-monospace,Consolas,monospace" font-size="11">${url}</text>
      <rect x="528" y="8" width="96" height="22" rx="6" fill="${badgeColor}" fill-opacity="0.18" stroke="${badgeColor}" stroke-opacity="0.45"/>
      <text x="576" y="23" text-anchor="middle" fill="${badgeColor}" font-family="sans-serif" font-size="11" font-weight="600">${badge}</text>
      <rect x="44" y="64" width="552" height="270" rx="12" fill="#111114" stroke="#27272a"/>
      <text x="68" y="98" fill="#fafafa" font-family="sans-serif" font-size="16" font-weight="600">${title}</text>
      <text x="68" y="122" fill="#a1a1aa" font-family="sans-serif" font-size="12">${detail}</text>
      <rect x="68" y="152" width="504" height="58" rx="8" fill="${badgeColor}" fill-opacity="0.1" stroke="${badgeColor}" stroke-dasharray="6 4"/>
      <text x="84" y="176" fill="${badgeColor}" font-family="ui-monospace,Consolas,monospace" font-size="11.5" font-weight="600">CAPTURED FAILURE NODE</text>
      <text x="84" y="198" fill="#e4e4e7" font-family="ui-monospace,Consolas,monospace" font-size="11.5">${selector}</text>
      <text x="68" y="308" fill="#71717a" font-family="ui-monospace,Consolas,monospace" font-size="11">RegisterHub Blackbox Snapshot · Simulated Demo Preview</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  // ==================== Multimodal Session Image Helpers ====================
  const IMAGE_EXT_MIME = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  const IMAGE_MIME_EXT = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/webp': '.webp',
    'image/gif': '.gif',
  };
  const TEXT_EXT_MIME = {
    '.json': 'application/json',
    '.har': 'application/json',
    '.txt': 'text/plain',
    '.log': 'text/plain',
    '.md': 'text/markdown',
    '.csv': 'text/csv',
    '.py': 'text/x-python',
    '.html': 'text/html',
  };

  function parseBase64Payload(rawInput) {
    const raw = String(rawInput || '').trim();
    if (!raw) return { dataMime: '', cleanB64: '' };
    let dataMime = '';
    let payload = raw;
    const m = raw.match(/^data:([^;,]+)?(?:;[^,]*)?,(.*)$/is);
    if (m) {
      dataMime = String(m[1] || '').trim().toLowerCase();
      if (dataMime === 'image/jpg') dataMime = 'image/jpeg';
      payload = m[2] || '';
    }
    return { dataMime, cleanB64: payload.replace(/\s+/g, '') };
  }

  function decodeBase64ToBytes(cleanB64) {
    const s = String(cleanB64 || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    if (!s) return new Uint8Array(0);
    const padded = s.length % 4 === 0 ? s : s + '='.repeat(4 - (s.length % 4));
    try {
      if (typeof atob === 'function') {
        const bin = atob(padded);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        return bytes;
      }
      if (typeof Buffer !== 'undefined') {
        return new Uint8Array(Buffer.from(padded, 'base64'));
      }
    } catch {
      return null;
    }
    return null;
  }

  function sniffDemoImageMime(bytes, filename, dataMime) {
    if (bytes && bytes.length >= 4) {
      if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
      if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
      if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
      if (
        bytes.length >= 12 &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
      ) {
        return 'image/webp';
      }
    }
    if (dataMime && IMAGE_MIME_EXT[dataMime]) return dataMime === 'image/jpg' ? 'image/jpeg' : dataMime;
    const extMatch = String(filename || '').toLowerCase().match(/(\.[a-z0-9]+)$/);
    if (extMatch && IMAGE_EXT_MIME[extMatch[1]]) return IMAGE_EXT_MIME[extMatch[1]];
    return '';
  }

  function buildDemoSessionFileUrl(sid, subpath) {
    const cleanSid = String(sid || '').trim();
    const cleanSub = String(subpath || '').replace(/\\/g, '/').replace(/^\/+/, '').trim();
    if (!cleanSid || !cleanSub) return '';
    const encodedSub = cleanSub
      .split('/')
      .filter(Boolean)
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    return `/api/agent/sessions/${encodeURIComponent(cleanSid)}/files/${encodedSub}`;
  }

  function makeDemoFallbackSvgBytes(label, subpath) {
    const safeLabel = String(label || 'Demo Image').replace(/[<>&"']/g, '');
    const safePath = String(subpath || 'uploads/demo.png').replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380" width="640" height="380">
      <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#09090b"/><stop offset="100%" stop-color="#18181b"/></linearGradient></defs>
      <rect width="640" height="380" fill="url(#bg)"/>
      <rect x="28" y="28" width="584" height="324" rx="14" fill="#111114" stroke="#27272a"/>
      <text x="56" y="84" fill="#fafafa" font-family="sans-serif" font-size="18" font-weight="600">${safeLabel}</text>
      <text x="56" y="114" fill="#a1a1aa" font-family="ui-monospace,Consolas,monospace" font-size="12">${safePath}</text>
      <rect x="56" y="144" width="528" height="140" rx="10" fill="#18181b" stroke="#3f3f46" stroke-dasharray="6 4"/>
      <text x="320" y="210" text-anchor="middle" fill="#a1a1aa" font-family="sans-serif" font-size="14">RegisterHub Demo Multimodal Preview</text>
      <text x="320" y="236" text-anchor="middle" fill="#71717a" font-family="ui-monospace,Consolas,monospace" font-size="11">Pure-Frontend Offline Mock · v1.6.0</text>
    </svg>`;
    return new TextEncoder().encode(svg);
  }

  function normalizeDemoSessionImages(sid, rawImages, sess = null) {
    if (!Array.isArray(rawImages) || rawImages.length === 0) return [];
    const uploads = Array.isArray(sess?.uploads) ? sess.uploads : [];
    const out = [];
    const seen = new Set();
    const apiPrefix = `/api/agent/sessions/${sid}/files/`;
    const encApiPrefix = `/api/agent/sessions/${encodeURIComponent(sid)}/files/`;
    const extractSub = (val) => {
      let s = String(val || '').trim().replace(/\\/g, '/');
      if (!s) return '';
      if (s.startsWith(apiPrefix)) s = s.slice(apiPrefix.length);
      else if (s.startsWith(encApiPrefix)) s = s.slice(encApiPrefix.length);
      else if (s.startsWith(`results/agent_sessions/${sid}/`)) s = s.slice(`results/agent_sessions/${sid}/`.length);
      else if (s.startsWith(`results/agent_uploads/${sid}/`)) s = `uploads/${s.slice(`results/agent_uploads/${sid}/`.length)}`;
      else if (s.startsWith('/api/agent/sessions/')) return '';
      s = s.replace(/^\/+/, '');
      if (!s || s.includes('\0')) return '';
      if (!s.includes('/')) s = `uploads/${s}`;
      const decoded = s
        .split('/')
        .filter(Boolean)
        .map((seg) => {
          try { return decodeURIComponent(seg); } catch { return seg; }
        })
        .join('/');
      if (!decoded || decoded.split('/').includes('..')) return '';
      return decoded;
    };
    for (let i = 0; i < rawImages.length && out.length < 8; i += 1) {
      const it = rawImages[i];
      if (!it) continue;
      let rawSub = '';
      let rawUrl = '';
      let rawName = '';
      let rawMime = '';
      let rawSize = null;
      let rawDetail = '';
      if (typeof it === 'string') {
        rawSub = it.trim();
      } else if (typeof it === 'object') {
        rawSub = String(it.subpath || it.path || '').trim();
        rawUrl = String(it.url || '').trim();
        rawName = String(it.name || '').trim();
        rawMime = String(it.mime || '').trim();
        if (typeof it.size_bytes === 'number' && Number.isFinite(it.size_bytes)) rawSize = it.size_bytes;
        rawDetail = String(it.detail || '').trim().toLowerCase();
      } else {
        continue;
      }
      const subpath = extractSub(rawSub) || extractSub(rawUrl) || (rawName ? extractSub(`uploads/${rawName}`) : '');
      if (!subpath || seen.has(subpath)) continue;
      seen.add(subpath);
      const name = rawName || subpath.split('/').pop() || `image-${i + 1}.png`;
      const cached = state.sessionFiles.get(`${sid}/${subpath}`);
      const upHit = uploads.find((u) => u && (u.subpath === subpath || u.name === name));
      const extMatch = name.toLowerCase().match(/(\.[a-z0-9]+)$/);
      const mime = rawMime || cached?.mime || upHit?.mime || (extMatch && IMAGE_EXT_MIME[extMatch[1]]) || 'image/png';
      const sizeBytes = rawSize != null ? rawSize : (cached?.bytesLen ?? upHit?.size_bytes ?? null);
      const url = buildDemoSessionFileUrl(sid, subpath);
      const detail = ['auto', 'low', 'high'].includes(rawDetail) ? rawDetail : undefined;
      out.push({
        name,
        subpath,
        url,
        mime,
        ...(typeof sizeBytes === 'number' && Number.isFinite(sizeBytes) ? { size_bytes: sizeBytes } : {}),
        ...(detail ? { detail } : {}),
      });
    }
    return out;
  }

  // ==================== Pure-JS RFC 6238 TOTP ====================
  function sha1Bytes(msgBytes) {
    const ml = msgBytes.length;
    const bitHi = Math.floor((ml * 8) / 0x100000000);
    const bitLo = (ml * 8) >>> 0;
    const padLen = ((56 - ((ml + 1) % 64)) + 64) % 64;
    const total = ml + 1 + padLen + 8;
    const buf = new Uint8Array(total);
    buf.set(msgBytes, 0);
    buf[ml] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(total - 8, bitHi, false);
    view.setUint32(total - 4, bitLo, false);
    let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
    const w = new Uint32Array(80);
    const rol = (v, s) => ((v << s) | (v >>> (32 - s))) >>> 0;
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 80; i += 1) w[i] = rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i += 1) {
        let f, k;
        if (i < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
        else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
        else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
        else { f = b ^ c ^ d; k = 0xca62c1d6; }
        const tmp = (rol(a, 5) + f + e + k + w[i]) >>> 0;
        e = d; d = c; c = rol(b, 30); b = a; a = tmp;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
    }
    const out = new Uint8Array(20);
    const ov = new DataView(out.buffer);
    ov.setUint32(0, h0, false); ov.setUint32(4, h1, false); ov.setUint32(8, h2, false); ov.setUint32(12, h3, false); ov.setUint32(16, h4, false);
    return out;
  }
  function hmacSha1(keyBytes, msgBytes) {
    const key = keyBytes.length > 64 ? sha1Bytes(keyBytes) : keyBytes;
    const ipad = new Uint8Array(64).fill(0x36);
    const opad = new Uint8Array(64).fill(0x5c);
    for (let i = 0; i < key.length; i += 1) { ipad[i] ^= key[i]; opad[i] ^= key[i]; }
    const inner = new Uint8Array(64 + msgBytes.length);
    inner.set(ipad, 0); inner.set(msgBytes, 64);
    const ih = sha1Bytes(inner);
    const outer = new Uint8Array(84);
    outer.set(opad, 0); outer.set(ih, 64);
    return sha1Bytes(outer);
  }
  function computeTotp(secret) {
    const clean = String(secret || '').toUpperCase().replace(/[\s=-]+/g, '');
    if (!clean || !/^[A-Z2-7]+$/.test(clean)) return { error: L('无效的 Base32 密钥', 'Invalid Base32 secret') };
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = 0, val = 0;
    const bytes = [];
    for (let i = 0; i < clean.length; i += 1) {
      val = (val << 5) | alpha.indexOf(clean[i]);
      bits += 5;
      if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 0xff); bits -= 8; }
    }
    const nowSec = Math.floor(Date.now() / 1000);
    const step = Math.floor(nowSec / 30);
    const remaining = 30 - (nowSec % 30);
    const msg = new Uint8Array(8);
    const mv = new DataView(msg.buffer);
    mv.setUint32(0, Math.floor(step / 0x100000000), false);
    mv.setUint32(4, step >>> 0, false);
    const mac = hmacSha1(new Uint8Array(bytes), msg);
    const off = mac[19] & 0x0f;
    const bin = ((mac[off] & 0x7f) << 24) | ((mac[off + 1] & 0xff) << 16) | ((mac[off + 2] & 0xff) << 8) | (mac[off + 3] & 0xff);
    return { code: String(bin % 1000000).padStart(6, '0'), period: 30, remaining };
  }

  // ==================== High-Diversity Multi-Country Profile Generator ====================
  const POOLS = {
    US: {
      country: 'United States',
      firsts: ['Hannah', 'Caleb', 'Nadia', 'Trevor', 'Maya', 'Owen', 'Claire', 'Derek', 'Elena', 'Gavin', 'Tessa', 'Marcus', 'Audrey', 'Nolan', 'Priya', 'Grant'],
      lasts: ['Callahan', 'Kowalski', 'Delgado', 'Whitaker', 'Patel', 'Sorensen', 'Mercer', 'Hollis', 'Bennett', 'Alvarez', 'Prescott', 'Nakamura', 'Vaughn', 'Fletcher'],
      places: [
        ['Wilmington', 'Delaware', 'DE', '19801', '742 Market St'],
        ['Portland', 'Oregon', 'OR', '97209', '1120 NW Couch St'],
        ['Austin', 'Texas', 'TX', '78704', '2108 S Congress Ave'],
        ['Seattle', 'Washington', 'WA', '98109', '415 Westlake Ave N'],
        ['Denver', 'Colorado', 'CO', '80205', '2840 Larimer St'],
        ['Bozeman', 'Montana', 'MT', '59715', '318 E Main St'],
      ],
      phone: () => `+1 (${randInt(212, 919)}) ${randInt(210, 899)}-${randInt(1000, 9999)}`,
    },
    UK: {
      country: 'United Kingdom',
      firsts: ['Freya', 'Callum', 'Imogen', 'Oliver', 'Maisie', 'Declan', 'Phoebe', 'Gareth', 'Alistair', 'Harriet'],
      lasts: ['Ashworth', 'Bramwell', 'Hargreaves', 'MacLeod', 'Pemberton', 'Sinclair', 'Thornton', 'Whitfield'],
      places: [
        ['Bristol', 'England', 'ENG', 'BS1 5TR', '44 Queen Square'],
        ['Edinburgh', 'Scotland', 'SCT', 'EH2 2ER', '19 George St'],
        ['Cambridge', 'England', 'ENG', 'CB2 1TN', '27 King Parade'],
      ],
      phone: () => `+44 7${randInt(400, 999)} ${randInt(100000, 999999)}`,
    },
    DE: {
      country: 'Germany',
      firsts: ['Lukas', 'Johanna', 'Felix', 'Katharina', 'Moritz', 'Annika', 'Tobias', 'Miriam', 'Henrik', 'Lea'],
      lasts: ['Lindner', 'Hoffmann', 'Kruger', 'Brandt', 'Lehmann', 'Seidel', 'Richter', 'Hartmann', 'Winkler'],
      places: [
        ['Munich', 'Bavaria', 'BY', '80331', 'Sendlinger Str. 28'],
        ['Hamburg', 'Hamburg', 'HH', '20095', 'Spitalerstr. 14'],
        ['Frankfurt', 'Hesse', 'HE', '60311', 'Zeil 82'],
      ],
      phone: () => `+49 15${randInt(10, 99)} ${randInt(1000000, 9999999)}`,
    },
  };
  const ORGS = ['Northstar Analytics', 'Harborline Labs', 'Crestview Systems', 'Veridian Studio', 'Redwood Cloud', 'Bluepeak Research'];
  const ROLES = ['Backend Engineer', 'ML Researcher', 'QA Automation Lead', 'Platform Architect', 'DevOps Engineer'];

  function makeNaturalHandle(first, last) {
    const f = first.toLowerCase(), l = last.toLowerCase();
    const m = randInt(0, 4);
    if (m === 0) return `${f}.${l}${randInt(12, 98)}`;
    if (m === 1) return `${f[0]}${l}${randInt(88, 99)}`;
    if (m === 2) return `${f}-${l.slice(0, 5)}${randInt(1, 9)}`;
    if (m === 3) return `${f}_${l[0]}${randInt(2022, 2026)}`;
    return `${l}.${f.slice(0, 3)}${randInt(10, 89)}`;
  }

  function generateProfile(country = 'US', stateFilter = '') {
    const cc = POOLS[String(country || 'US').toUpperCase()] ? String(country).toUpperCase() : 'US';
    const pool = POOLS[cc];
    const first = pick(pool.firsts);
    const last = pick(pool.lasts);
    let place = pick(pool.places);
    if (stateFilter) {
      const hit = pool.places.find((p) => p[2].toUpperCase() === stateFilter.toUpperCase());
      if (hit) place = hit;
    }
    const [city, state, state_code, zip_code, address] = place;
    const handle = makeNaturalHandle(first, last);
    const by = randInt(1989, 2001);
    return {
      first_name: first,
      last_name: last,
      full_name: `${first} ${last}`,
      country: pool.country,
      country_code: cc,
      state,
      state_code,
      city,
      address,
      zip_code,
      phone: pool.phone(),
      email: `${handle}@demo-mail.test`,
      birthday: `${by}-${pad2(randInt(1, 12))}-${pad2(randInt(1, 28))}`,
      organization: pick(ORGS),
      job_title: pick(ROLES),
      address_source: 'Verified Geo Dataset (Demo)',
      address_verified: true,
    };
  }

  // ==================== Real Client-Side HAR Parser ====================
  function parseHarClient(harText, siteName = '') {
    let raw;
    try { raw = JSON.parse(harText); } catch (e) { return { error: L(`HAR JSON 解析失败: ${e.message}`, `Failed to parse HAR JSON: ${e.message}`) }; }
    const entries = raw?.log?.entries;
    if (!Array.isArray(entries)) return { error: L('HAR 格式非法：缺少 log.entries 数组', 'Invalid HAR format: missing log.entries array') };
    const staticExts = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.woff', '.woff2', '.ico', '.map'];
    const sigRules = [
      ['Turnstile', ['turnstile', 'challenges.cloudflare.com']],
      ['reCAPTCHA', ['recaptcha', 'g-recaptcha']],
      ['Clerk', ['clerk.', '/v1/client/sign_ups']],
      ['Supabase', ['supabase', '/auth/v1/signup']],
      ['JWT', ['access_token', 'id_token', 'eyj']],
      ['API Key', ['api_key', 'apikey', 'sk-']],
    ];
    const steps = [];
    const signals = new Set();
    let origin = '';
    const seen = new Set();
    for (const e of entries) {
      const req = e.request || {};
      const resp = e.response || {};
      const method = String(req.method || 'GET').toUpperCase();
      const url = String(req.url || '');
      let u;
      try { u = new URL(url); } catch { continue; }
      if (staticExts.some((ext) => u.pathname.toLowerCase().endsWith(ext))) continue;
      const reqText = String(req.postData?.text || '');
      const respText = String(resp.content?.text || '');
      const blob = `${url.toLowerCase()}\n${reqText.toLowerCase()}\n${respText.toLowerCase()}`;
      const stepSigs = [];
      for (const [lbl, kws] of sigRules) {
        if (kws.some((k) => blob.includes(k))) { signals.add(lbl); stepSigs.push(lbl); }
      }
      const isApi = method !== 'GET' || /\/(api|auth|signup|register|verify|token|keys|v1|v2)\b/i.test(u.pathname) || String(resp.content?.mimeType || '').includes('json');
      if (!isApi) continue;
      if (!origin) origin = u.origin;
      const key = `${method}:${u.pathname}`;
      if (seen.has(key)) continue;
      seen.add(key);
      let reqKeys = [], respKeys = [];
      try { const o = JSON.parse(reqText); if (o && typeof o === 'object') reqKeys = Object.keys(o).slice(0, 8); } catch {}
      try { const o = JSON.parse(respText); if (o && typeof o === 'object') respKeys = Object.keys(o).slice(0, 8); } catch {}
      steps.push({ method, url, path: u.pathname, status: Number(resp.status || 200), req_keys: reqKeys, resp_keys: respKeys, signals: stepSigs });
    }
    const slug = String(siteName || '').trim().replace(/[^a-zA-Z0-9_]/g, '_') || (origin ? new URL(origin).hostname.replace(/^www\./, '').split('.')[0].replace(/[^a-zA-Z0-9_]/g, '_') : 'custom_site');
    const cls = slug.split('_').filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join('') + 'ProtocolAdapter';
    const stepLines = steps.slice(0, 8).map((st, idx) =>
      `        # Step ${idx + 1}: ${st.method} ${st.path} (HTTP ${st.status})\n` +
      `        r${idx + 1} = sess.request("${st.method}", f"{self.base_url}${st.path}", json={${st.req_keys.map((k) => `"${k}": identity.get("${k}", "")`).join(', ')}})\n` +
      `        r${idx + 1}.raise_for_status()`
    );
    const skeleton = [
      `"""Auto-extracted protocol skeleton for ${slug}."""`,
      'import requests',
      'from typing import Dict, Any',
      'from core.adapter import BaseSiteAdapter',
      'from core.identity import generate_identity',
      '',
      `class ${cls}(BaseSiteAdapter):`,
      `    base_url = "${origin || 'https://example.com'}"`,
      '',
      '    def run_protocol(self, identity: Dict[str, Any]) -> bool:',
      '        sess = requests.Session()',
      ...(stepLines.length ? stepLines : [L('        # 补充目标注册 API 端点', '        # Add target registration API endpoints')]),
      '        return True',
    ].join('\n');
    return {
      har_file: 'demo_upload.har',
      site: slug,
      origin: origin || 'https://example.com',
      total_entries: entries.length,
      api_steps: steps.slice(0, 30),
      signals: Array.from(signals),
      skeleton,
      written_path: '',
    };
  }

  // ==================== In-Memory Stateful Studio Demo Store ====================
  const rawAdapters = Array.isArray(window.__RH_DEMO_ADAPTERS__) ? window.__RH_DEMO_ADAPTERS__ : [];
  const rawGeometry = window.__RH_DEMO_GEOMETRY__ || { screen_resolution: '1920x1080', work_area: { left: 0, top: 0, width: 1536, height: 864 } };

  function getSnapTurnstile() {
    return makeSnapshotSvg({
      title: 'Cloudflare Turnstile Challenge Timeout',
      url: 'https://portal.nova-api.example.com/signup',
      badge: L('人机验证', 'Challenge'),
      badgeColor: '#38bdf8',
      detail: L(
        'Turnstile iframe token 未在 25s 内返回，自动归档现场黑匣子快照。',
        'Turnstile iframe token did not return within 25s; blackbox snapshot archived automatically.'
      ),
      selector: 'iframe[src*="challenges.cloudflare.com"] · state=waiting',
    });
  }
  function getSnap429() {
    return makeSnapshotSvg({
      title: 'Upstream Rate Limit (HTTP 429)',
      url: 'https://console.acmespeech.example.com/api/v1/signup',
      badge: L('频控重试', 'Rate Limit'),
      badgeColor: '#fbbf24',
      detail: L(
        '出口 IP 触发频控阈值（Retry-After: 60s），建议切换干净住宅出口。',
        'Exit IP hit upstream rate limit (Retry-After: 60s); switch to a clean residential exit.'
      ),
      selector: 'POST /api/v1/signup -> 429 Too Many Requests',
    });
  }

  const GEO_TEXT_EN = {
    'Win11 1920x1080 @ 125% DPI (逻辑工作区 1536x864) 全家桶对称精修标定：1全屏 / 2左右 / 4双形态 / 6双形态':
      'Win11 1920x1080 @ 125% DPI (Logical 1536x864) Symmetric Calibration: 1-Full / 2-Split / 4-Dual / 6-Dual',
    '1并发：全屏满屏': '1x Concurrency: Fullscreen',
    '2并发：左右两侧全高贴边 (Win11 Snap 对称精修)': '2x Concurrency: Left & Right Full-Height Split (Win11 Snap)',
    '4并发形式一：严丝合缝贴满四边 (0缝隙0重叠)': '4x Edge 2x2: Seamless Four-Quadrant Grid (Zero Gap / Overlap)',
    '4并发形式二：四周对称留白居中紧凑微叠 (鼠标行程短)': '4x Centered Compact: Symmetric Margins & Short Pointer Travel',
    '6并发形式一：严丝合缝贴满六宫格 (0缝隙0重叠)': '6x Edge 3x2: Seamless Six-Tile Grid (Zero Gap / Overlap)',
    '6并发形式二：左右镜像对称八字阶梯展翼 (660x480大视野、0切边、状态栏全裸露)':
      '6x Wing Cascade: Mirrored Diagonal Wings (660x480 Viewport, Zero Clipping)',
    '单窗口 (全屏)': 'Single (Full)',
    '左窗口 (#1)': 'Left (#1)',
    '右窗口 (#2)': 'Right (#2)',
    '左上 (#1)': 'Top-Left (#1)',
    '右上 (#2)': 'Top-Right (#2)',
    '左下 (#3)': 'Bottom-Left (#3)',
    '右下 (#4)': 'Bottom-Right (#4)',
    '上左 (#1)': 'Top-Left (#1)',
    '上中 (#2)': 'Top-Center (#2)',
    '上右 (#3)': 'Top-Right (#3)',
    '下左 (#4)': 'Bottom-Left (#4)',
    '下中 (#5)': 'Bottom-Center (#5)',
    '下右 (#6)': 'Bottom-Right (#6)',
    '左翼上 (#1)': 'Left Wing Top (#1)',
    '右翼上 (#2)': 'Right Wing Top (#2)',
    '左翼中 (#3)': 'Left Wing Mid (#3)',
    '右翼中 (#4)': 'Right Wing Mid (#4)',
    '左翼下 (#5)': 'Left Wing Bottom (#5)',
    '右翼下 (#6)': 'Right Wing Bottom (#6)',
  };

  function viewGeometry(geo) {
    if (!geo || !isEn()) return geo;
    const mapStr = (s) => (typeof s === 'string' && GEO_TEXT_EN[s] ? GEO_TEXT_EN[s] : s);
    const mapSlots = (slots) => (Array.isArray(slots) ? slots.map((sl) => ({ ...sl, name: mapStr(sl.name) })) : slots);
    const mapBlock = (blk) => (blk && typeof blk === 'object' ? { ...blk, description: mapStr(blk.description), slots: mapSlots(blk.slots) } : blk);
    const mapGroup = (grp) => {
      if (!grp || typeof grp !== 'object') return grp;
      const out = {};
      for (const [k, v] of Object.entries(grp)) out[k] = mapBlock(v);
      return out;
    };
    return {
      ...geo,
      description: mapStr(geo.description),
      single_concurrency: mapBlock(geo.single_concurrency),
      dual_concurrency: mapBlock(geo.dual_concurrency),
      quad_presets: mapGroup(geo.quad_presets),
      hex_presets: mapGroup(geo.hex_presets),
      slots: mapSlots(geo.slots),
    };
  }

  const trendSeed = [
    [4, 1], [6, 1], [5, 0], [8, 2], [7, 1], [9, 1], [6, 0],
    [11, 2], [8, 1], [10, 1], [12, 2], [9, 1], [14, 1], [10, 1],
  ];

  const todayStr = formatDateOffset(0).full_date;
  const state = {
    meta: {
      edition: 'community',
      brand: 'RegisterHub',
      subtitle: '开源社区工作台',
      version: '1.9.2',
      features: {
        fleet: true,
        materials: false,
        recycle: false,
        mailhub_3100: false,
        easy_proxies: false,
        magpie: false,
        editions_sync: false,
        har_studio: true,
        compound: false,
        keys_vault: true,
        resource_vault: true,
        notify: false,
        pro_sites: true,
        pro_adapters: true,
        adapter_editor: true,
        scheduler: false,
        proxy_import: true,
        accounts: true,
        accounts_delete: true,
        tools: true,
        tools_extras: true,
        password_change: false,
        ai_agent: true,
        builtin_mail: true,
        builtin_proxies: true,
        single_thread_only: true,
        demo_mode: true,
        github_url: 'https://github.com/waw666waw666/RegisterHub',
      },
    },
    builtinMailSeq: 7,
    builtinMail: [
      { id: 1, email: 'hannah.callahan@outlook-demo.test', provider_kind: 'outlook_oauth', protocol: 'graph', client_id: '9e5f94bc-e8a4-4e73-b8be-63364c29d753', has_password: true, has_refresh_token: true, has_link_url: false, imap_host: 'outlook.office365.com', imap_port: 993, status: 'valid', leased: false, leased_by: '', use_count: 2, last_checked_at: Math.floor(Date.now() / 1000) - 300, last_error: '', created_at: Math.floor(Date.now() / 1000) - 86400 },
      { id: 2, email: 'caleb.sorensen@outlook-demo.test', provider_kind: 'outlook_oauth', protocol: 'imap_xoauth2', client_id: '9e5f94bc-e8a4-4e73-b8be-63364c29d753', has_password: true, has_refresh_token: true, has_link_url: false, imap_host: 'outlook.office365.com', imap_port: 993, status: 'valid', leased: false, leased_by: '', use_count: 1, last_checked_at: Math.floor(Date.now() / 1000) - 600, last_error: '', created_at: Math.floor(Date.now() / 1000) - 72000 },
      { id: 3, email: 'nadia.cloud91@icloud-demo.test', provider_kind: 'icloud_link', protocol: 'icloud_link', client_id: '', has_password: false, has_refresh_token: false, has_link_url: true, imap_host: '', imap_port: 0, status: 'valid', leased: false, leased_by: '', use_count: 0, last_checked_at: Math.floor(Date.now() / 1000) - 420, last_error: '', created_at: Math.floor(Date.now() / 1000) - 54000 },
      { id: 4, email: 'owen.fletcher@icloud-demo.test', provider_kind: 'icloud_link', protocol: 'icloud_link', client_id: '', has_password: false, has_refresh_token: false, has_link_url: true, imap_host: '', imap_port: 0, status: 'valid', leased: false, leased_by: '', use_count: 0, last_checked_at: Math.floor(Date.now() / 1000) - 900, last_error: '', created_at: Math.floor(Date.now() / 1000) - 42000 },
      { id: 5, email: 'claire.mercer@demo-imap.example.org', provider_kind: 'imap', protocol: 'imap_plain', client_id: '', has_password: true, has_refresh_token: false, has_link_url: false, imap_host: 'imap.example.org', imap_port: 993, status: 'valid', leased: false, leased_by: '', use_count: 1, last_checked_at: Math.floor(Date.now() / 1000) - 1200, last_error: '', created_at: Math.floor(Date.now() / 1000) - 36000 },
      { id: 6, email: 'trevor.new@outlook-demo.test', provider_kind: 'outlook_oauth', protocol: 'unknown', client_id: '9e5f94bc-e8a4-4e73-b8be-63364c29d753', has_password: true, has_refresh_token: true, has_link_url: false, imap_host: 'outlook.office365.com', imap_port: 993, status: 'unknown', leased: false, leased_by: '', use_count: 0, last_checked_at: 0, last_error: '', created_at: Math.floor(Date.now() / 1000) - 1800 },
    ],
    builtinProxySeq: 9,
    builtinProxySourceSeq: 2,
    builtinProxies: [
      { id: 7, kind: 'residential_gateway', label: 'ELEproxy US Sticky 住宅网关', _i18n_label: ['ELEproxy US Sticky 住宅网关', 'ELEproxy US Sticky Residential Gateway'], scheme: 'http', host: 'gate1.eleip.cc', port: 3000, masked_url: 'http://***@gate1.eleip.cc:3000', has_auth: true, preset: 'eleproxy', session_template: '{user}-country-{country}-session-{session}', country: 'US', enabled: true, available: true, browser_compatible: true, exit_ip: '198.51.100.43', residential: true, score: 99, grade: 'S', latency_ms: 148, last_checked_at: Math.floor(Date.now() / 1000) - 260, last_error: '' },
      { id: 8, kind: 'residential_gateway', label: 'zhizhuip 住宅网关', _i18n_label: ['zhizhuip 住宅网关', 'zhizhuip Residential Gateway'], scheme: 'http', host: 'proxy.zhizhuip.com', port: 5001, masked_url: 'http://***@proxy.zhizhuip.com:5001', has_auth: true, preset: 'zhizhuip', session_template: '{user}_cty_{country}_ss_{session}', country: 'US', enabled: true, available: true, browser_compatible: true, exit_ip: '198.51.100.44', residential: true, score: 98, grade: 'S', latency_ms: 155, last_checked_at: Math.floor(Date.now() / 1000) - 280, last_error: '' },
      { id: 2, kind: 'static', label: 'us-west-res-01.example:8080', scheme: 'http', host: 'us-west-res-01.example', port: 8080, masked_url: 'http://***@us-west-res-01.example:8080', has_auth: true, preset: '', session_template: '', country: 'US', enabled: true, available: true, browser_compatible: true, exit_ip: '198.51.100.88', residential: true, score: 96, grade: 'S', latency_ms: 186, last_checked_at: Math.floor(Date.now() / 1000) - 360, last_error: '' },
      { id: 3, kind: 'static', label: 'ca-tor-isp-02.example:8080', scheme: 'http', host: 'ca-tor-isp-02.example', port: 8080, masked_url: 'http://***@ca-tor-isp-02.example:8080', has_auth: true, preset: '', session_template: '', country: 'CA', enabled: true, available: true, browser_compatible: true, exit_ip: '203.0.113.19', residential: true, score: 95, grade: 'S', latency_ms: 214, last_checked_at: Math.floor(Date.now() / 1000) - 410, last_error: '' },
      { id: 4, kind: 'static', label: 'uk-lon-03.example:1080', scheme: 'socks5', host: 'uk-lon-03.example', port: 1080, masked_url: 'socks5://uk-lon-03.example:1080', has_auth: false, preset: '', session_template: '', country: 'GB', enabled: true, available: true, browser_compatible: true, exit_ip: '203.0.113.74', residential: false, score: 84, grade: 'A', latency_ms: 268, last_checked_at: Math.floor(Date.now() / 1000) - 520, last_error: '' },
      { id: 5, kind: 'api_extract', label: '短效住宅提取 #1', _i18n_label: ['短效住宅提取 #1', 'Short-Lived Residential Extract #1'], scheme: 'http', host: '192.0.2.55', port: 23001, masked_url: 'http://192.0.2.55:23001', has_auth: false, preset: '', session_template: '', country: 'JP', source_id: 1, expires_at: Math.floor(Date.now() / 1000) + 780, enabled: true, available: true, browser_compatible: true, exit_ip: '192.0.2.55', residential: true, score: 92, grade: 'S', latency_ms: 164, last_checked_at: Math.floor(Date.now() / 1000) - 180, last_error: '' },
      { id: 6, kind: 'static', label: 'sg-node-unprobed.example:8080', scheme: 'http', host: 'sg-node-unprobed.example', port: 8080, masked_url: 'http://***@sg-node-unprobed.example:8080', has_auth: true, preset: '', session_template: '', country: 'SG', enabled: true, available: false, browser_compatible: true, exit_ip: '', residential: false, score: 0, grade: '', latency_ms: 0, last_checked_at: 0, last_error: '' },
    ],
    builtinProxySources: [
      { id: 1, kind: 'api_extract', label: '示例短效代理 API 提取源', _i18n_label: ['示例短效代理 API 提取源', 'Sample Short-Lived Proxy API Source'], masked_url: 'https://api.proxy-demo.example/get?num=5&format=txt', default_scheme: 'http', min_available: 3, ttl_minutes: 15, enabled: true, last_pulled_at: Math.floor(Date.now() / 1000) - 180, last_count: 1, last_error: '', active_entries: 1 },
    ],
    agentSkills: [
      {
        id: 'site-onboarding', name: 'site-onboarding', path: 'skills/site-onboarding.md', title: '新站从零探测与闭环落地',
        _i18n_title: ['新站从零探测与闭环落地', 'Site Onboarding & Single-Thread Closure'],
        description: '先判界面告警/SPA 空壳再开发，按协议优先 ➔ 无头优先 ➔ 混合取票完成单线程闭环试跑。',
        _i18n_description: [
          '先判界面告警/SPA 空壳再开发，按协议优先 ➔ 无头优先 ➔ 混合取票完成单线程闭环试跑。',
          'Inspect visible UI alerts and SPA shells first, then onboard sites via protocol-first, headless, or hybrid ticketing.',
        ],
        enabled: true, size_kb: 0.9,
        content: '# 新站从零探测与闭环落地\n\n1. 先判界面再开发：调用 probe_url 与 view_image 核实真实画面，遇关站/邀请制/候补立即止损。\n2. 协议优先 ➔ 无头优先 ➔ 混合取票，复用 core/adapter.py 与 core/pilot.py。\n3. 严禁写入 Active 等假占位符，单线程 run_adapter_once + verify_accounts 复核落盘凭据。',
        _i18n_content: [
          '# 新站从零探测与闭环落地\n\n1. 先判界面再开发：调用 probe_url 与 view_image 核实真实画面，遇关站/邀请制/候补立即止损。\n2. 协议优先 ➔ 无头优先 ➔ 混合取票，复用 core/adapter.py 与 core/pilot.py。\n3. 严禁写入 Active 等假占位符，单线程 run_adapter_once + verify_accounts 复核落盘凭据。',
          '# Site Onboarding & Closure\n\n1. Inspect UI via probe_url and view_image first; stop early on closed, invite-only, or waitlist targets.\n2. Follow protocol-first -> headless -> hybrid ticketing.\n3. Verify real credentials via run_adapter_once and verify_accounts; never emit placeholders.',
        ],
      },
      {
        id: 'captcha-and-form-guide', name: 'captcha-and-form-guide', path: 'skills/captcha-and-form-guide.md', title: '人机验证分诊、表单回读与视窗规范',
        _i18n_title: ['人机验证分诊、表单回读与视窗规范', 'Captcha Triage, Controlled Forms & Window Calibration'],
        description: '覆盖 detect_captcha_widget 形态分诊、零成本优先取票、受控表单回读校验与跨分辨率视窗标定。',
        _i18n_description: [
          '覆盖 detect_captcha_widget 形态分诊、零成本优先取票、受控表单回读校验与跨分辨率视窗标定。',
          'Covers widget visibility triage, zero-cost-first ticketing, controlled-input readback, and window geometry calibration.',
        ],
        enabled: true, size_kb: 0.8,
        content: '# 人机验证分诊、表单回读与视窗规范\n\n1. 遇到 Turnstile / hCaptcha / reCAPTCHA 先调用 detect_captcha_widget 判可见与隐形形态。\n2. 默认优先零成本真实 Chrome 取票（grab_captcha_ticket）或人工协同，不擅自接付费服务。\n3. React/Vue/Radix/Svelte 表单复用 core/pilot.py 与 core/stages.py 并回读校验；按钮裁切时运行 calibrate.bat。',
        _i18n_content: [
          '# 人机验证分诊、表单回读与视窗规范\n\n1. 遇到 Turnstile / hCaptcha / reCAPTCHA 先调用 detect_captcha_widget 判可见与隐形形态。\n2. 默认优先零成本真实 Chrome 取票（grab_captcha_ticket）或人工协同，不擅自接付费服务。\n3. React/Vue/Radix/Svelte 表单复用 core/pilot.py 与 core/stages.py 并回读校验；按钮裁切时运行 calibrate.bat。',
          '# Captcha Triage, Controlled Forms & Window Calibration\n\n1. Run detect_captcha_widget to classify visible vs invisible challenges.\n2. Prefer zero-cost native Chrome ticketing (grab_captcha_ticket) or human handoff; never attach paid solvers unprompted.\n3. Use core/pilot.py and core/stages.py with readback verification; run calibrate.bat if viewports clip buttons.',
        ],
      },
      {
        id: 'har-to-protocol', name: 'har-to-protocol', path: 'skills/har-to-protocol.md', title: 'HAR 抓包提炼协议链路',
        _i18n_title: ['HAR 抓包提炼协议链路', 'HAR Capture to Protocol Adapter'],
        description: '从上传或录制的 .har 抓包提炼真实 API 链路并生成轻量协议适配器。',
        _i18n_description: [
          '从上传或录制的 .har 抓包提炼真实 API 链路并生成轻量协议适配器。',
          'Extract real signup and key-minting API flows from uploaded or captured .har archives.',
        ],
        enabled: true, size_kb: 0.7,
        content: '# HAR 抓包提炼协议链路\n\n1. 调用 read_session_file 与 analyze_har 解析核心接口与防护特征。\n2. 纯 HTTP JSON 链路优先直接走协议请求；单步强盾时仅用浏览器取票后切回协议。',
        _i18n_content: [
          '# HAR 抓包提炼协议链路\n\n1. 调用 read_session_file 与 analyze_har 解析核心接口与防护特征。\n2. 纯 HTTP JSON 链路优先直接走协议请求；单步强盾时仅用浏览器取票后切回协议。',
          '# HAR Capture to Protocol Adapter\n\n1. Inspect uploaded or recorded .har bundles via analyze_har.\n2. Prefer direct HTTP JSON replay when feasible, using the browser solely for challenge ticketing.',
        ],
      },
      {
        id: 'builtin-pools-ops', name: 'builtin-pools-ops', path: 'skills/builtin-pools-ops.md', title: '内置邮箱池与代理池运维',
        _i18n_title: ['内置邮箱池与代理池运维', 'Built-in Mail & Proxy Pools Ops'],
        description: '盘点、导入、按出口纯净度验活并维护本地 SQLite 内置邮箱池与代理池。',
        _i18n_description: [
          '盘点、导入、按出口纯净度验活并维护本地 SQLite 内置邮箱池与代理池。',
          'Inventory, import, verify exit purity, and prune dead entries in local DPAPI-encrypted SQLite mail and proxy pools.',
        ],
        enabled: true, size_kb: 0.8,
        content: '# 内置邮箱池与代理池运维\n\n1. 调用 check_infra 盘点内置邮箱池、代理池余量与出口纯净度。\n2. 通过 manage_builtin_mail / manage_builtin_proxies 导入并及时 cleanup_dead；严禁回显明文凭据。',
        _i18n_content: [
          '# 内置邮箱池与代理池运维\n\n1. 调用 check_infra 盘点内置邮箱池、代理池余量与出口纯净度。\n2. 通过 manage_builtin_mail / manage_builtin_proxies 导入并及时 cleanup_dead；严禁回显明文凭据。',
          '# Built-in Mail & Proxy Pools Ops\n\n1. Audit pool stock and exit purity via check_infra.\n2. Import via manage_builtin_mail / manage_builtin_proxies and prune dead nodes with cleanup_dead.',
        ],
      },
      {
        id: 'failure-diagnosis', name: 'failure-diagnosis', path: 'skills/failure-diagnosis.md', title: '失败日志四象限诊断与止损',
        _i18n_title: ['失败日志四象限诊断与止损', 'Four-Quadrant Failure Diagnosis & Stop-Loss'],
        description: '结合 read_failures 与 view_image 快速定位收信/域拒/频控冷却/选择器问题并止损。',
        _i18n_description: [
          '结合 read_failures 与 view_image 快速定位收信/域拒/频控冷却/选择器问题并止损。',
          'Diagnose mail, domain, rate-limit cooldown, and selector failures with read_failures and view_image.',
        ],
        enabled: true, size_kb: 0.9,
        content: '# 失败日志四象限诊断与止损\n\n1. 并行调用 read_failures 与 check_infra，有截图必调 view_image 核实弹窗。\n2. 连续 403/429 出口频控立即停跑冷却；累计 3 次以上无信邮箱及时标记隔离。',
        _i18n_content: [
          '# 失败日志四象限诊断与止损\n\n1. 并行调用 read_failures 与 check_infra，有截图必调 view_image 核实弹窗。\n2. 连续 403/429 出口频控立即停跑冷却；累计 3 次以上无信邮箱及时标记隔离。',
          '# Four-Quadrant Failure Diagnosis & Stop-Loss\n\n1. Inspect read_failures, check_infra, and blackbox screenshots via view_image.\n2. Halt on consecutive HTTP 403/429 bursts for cooldown and isolate mailboxes failing receipt 3+ times.',
        ],
      },
      {
        id: 'ledger-key-audit', name: 'ledger-key-audit', path: 'skills/ledger-key-audit.md', title: '本地账号台账与 Key 验活导出',
        _i18n_title: ['本地账号台账与 Key 验活导出', 'Account Ledger, Key Verification & Export'],
        description: '盘点 results/accounts.txt、在线抽检 OpenAI 兼容可用性并经 core/exporter.py 规范导出。',
        _i18n_description: [
          '盘点 results/accounts.txt、在线抽检 OpenAI 兼容可用性并经 core/exporter.py 规范导出。',
          'Audit results/accounts.txt, probe OpenAI-compatible liveness, and export clean keys via core/exporter.py.',
        ],
        enabled: true, size_kb: 0.6,
        content: '# 本地账号台账与 Key 验活导出\n\n1. 调用 verify_accounts 统计有效凭据占比并可选抽检 /v1/models。\n2. 规范导出纯 Key 与下游渠道请参考 core/exporter.py，输出严格脱敏。',
        _i18n_content: [
          '# 本地账号台账与 Key 验活导出\n\n1. 调用 verify_accounts 统计有效凭据占比并可选抽检 /v1/models。\n2. 规范导出纯 Key 与下游渠道请参考 core/exporter.py，输出严格脱敏。',
          '# Account Ledger, Key Verification & Export\n\n1. Audit valid credentials and probe /v1/models via verify_accounts.\n2. Export clean keys and channels via core/exporter.py with masked output only.',
        ],
      },
    ],
    adapters: rawAdapters.map((a) => ({ ...a })),
    geometry: JSON.parse(JSON.stringify(rawGeometry)),
    dailyTrend: trendSeed.map(([s, f], idx) => ({
      ...formatDateOffset(13 - idx),
      success: s,
      failed: f,
    })),
    accounts: [
      { id: 'acc_1', project: 'acmespeech', email: 'hannah.callahan42@demo-mail.test', password: 'Ac#94xK!mP2vQ7', credential: 'ac_demo_9f4a8c21e0b74d63a19e5c82f704b319a6e82d14', has_key: true, kind: 'API Key', ip: '198.51.100.42', created_at: `${todayStr} 20:14` },
      { id: 'acc_2', project: 'novaapi', email: 'c.sorensen88@demo-mail.test', password: 'Nv@72nR$kW5bL9', credential: 'sk-nv-demo-7b2c19f0e4a68d31c509ab42ef71d830', has_key: true, kind: 'API Key', ip: '198.51.100.42', created_at: `${todayStr} 19:51` },
      { id: 'acc_3', project: 'studio_oauth', email: 'nadia_delgado@example.org', password: 'St!58pT#vH3yN6', credential: 'st_demo_3e19d74b0a58c2f619e4b803d2a7c514', has_key: true, kind: 'API Key', ip: '198.51.100.42', created_at: `${todayStr} 19:18` },
      { id: 'acc_4', project: 'acmespeech', email: 't.whitaker91@demo-mail.test', password: 'Ac$31zM@qR8jK4', credential: 'ac_demo_4c71b9e2f5a083d62e91c407b8a3f652d190e84a', has_key: true, kind: 'API Key', ip: '198.51.100.42', created_at: `${todayStr} 18:45` },
      { id: 'acc_5', project: 'slidersandbox', email: 'elena.merc24@example.org', password: 'Sl%64vL!pW9xC2', credential: '', has_key: false, kind: '普通账号', ip: '198.51.100.42', created_at: `${todayStr} 18:36` },
      { id: 'acc_6', project: 'devcloud', email: 'lukas.brandt77@demo-mail.test', password: 'Dc&83kF#tN4mP5', credential: '', has_key: false, kind: '普通账号', ip: '198.51.100.42', created_at: `${todayStr} 17:20` },
    ],
    jobs: [
      {
        id: 'job_demo_103', project: 'acmespeech', adapter: 'acmespeech', status: 'done', pid: 18420, concurrency: 1, count: 1, returncode: 0,
        started_at: `${todayStr} 20:14:09`, duration_s: 11.4,
        logs: [
          { ts: '20:14:09', level: 'info', text: '[RegisterHub] 启动单线程引擎 · adapter=acmespeech · count=1', _i18n_text: ['[RegisterHub] 启动单线程引擎 · adapter=acmespeech · count=1', '[RegisterHub] Starting single-thread engine · adapter=acmespeech · count=1'] },
          { ts: '20:14:10', level: 'info', text: '[Stealth] 启用 patchright 零 Runtime.enable 原生 Chrome 自洽内核', _i18n_text: ['[Stealth] 启用 patchright 零 Runtime.enable 原生 Chrome 自洽内核', '[Stealth] Enabled Patchright zero-Runtime.enable native Chrome stealth engine'] },
          { ts: '20:14:14', level: 'info', text: '[AcmeSpeech] 填表完成并完成模拟人机校验与 6 位 OTP 接码', _i18n_text: ['[AcmeSpeech] 填表完成并完成模拟人机校验与 6 位 OTP 接码', '[AcmeSpeech] Form filled; completed simulated verification and 6-digit email OTP'] },
          { ts: '20:14:20', level: 'ok', text: '[OK] 纯 REST 直出 40 位示例 API Key: ac_demo_9f4a...2d14', _i18n_text: ['[OK] 纯 REST 直出 40 位示例 API Key: ac_demo_9f4a...2d14', '[OK] Minted 40-char sample API Key via REST: ac_demo_9f4a...2d14'] },
        ],
      },
      {
        id: 'job_demo_102', project: 'novaapi', adapter: 'novaapi', status: 'done', pid: 17904, concurrency: 1, count: 1, returncode: 0,
        started_at: `${todayStr} 19:51:33`, duration_s: 8.7,
        logs: [
          { ts: '19:51:33', level: 'info', text: '[RegisterHub] 启动单线程引擎 · adapter=novaapi · count=1', _i18n_text: ['[RegisterHub] 启动单线程引擎 · adapter=novaapi · count=1', '[RegisterHub] Starting single-thread engine · adapter=novaapi · count=1'] },
          { ts: '19:51:38', level: 'info', text: '[NovaAPI] Turnstile 校验放行，提取页面卡片示例 API Key', _i18n_text: ['[NovaAPI] Turnstile 校验放行，提取页面卡片示例 API Key', '[NovaAPI] Turnstile cleared; extracted sample API Key from dashboard card'] },
          { ts: '19:51:41', level: 'ok', text: '[OK] 示例 API Key 落盘: sk-nv-demo-7b2c...d830', _i18n_text: ['[OK] 示例 API Key 落盘: sk-nv-demo-7b2c...d830', '[OK] Sample API Key saved: sk-nv-demo-7b2c...d830'] },
        ],
      },
      {
        id: 'job_demo_101', project: 'slidersandbox', adapter: 'slidersandbox', status: 'done', pid: 16210, concurrency: 1, count: 1, returncode: 0,
        started_at: `${todayStr} 18:36:12`, duration_s: 13.8,
        logs: [
          { ts: '18:36:12', level: 'info', text: '[RegisterHub] 启动单线程引擎 · adapter=slidersandbox · count=1', _i18n_text: ['[RegisterHub] 启动单线程引擎 · adapter=slidersandbox · count=1', '[RegisterHub] Starting single-thread engine · adapter=slidersandbox · count=1'] },
          { ts: '18:36:16', level: 'info', text: '[Vision] OpenCV 双通 Canny 缺口匹配 x=164px (score=0.941)，三次贝塞尔轨迹拖动', _i18n_text: ['[Vision] OpenCV 双通 Canny 缺口匹配 x=164px (score=0.941)，三次贝塞尔轨迹拖动', '[Vision] OpenCV dual-pass Canny gap match x=164px (score=0.941), cubic Bezier drag'] },
          { ts: '18:36:25', level: 'ok', text: '[OK] 滑块一次通过并完成模拟注册: elena.merc24@example.org', _i18n_text: ['[OK] 滑块一次通过并完成模拟注册: elena.merc24@example.org', '[OK] Slider passed on first try; simulated signup complete: elena.merc24@example.org'] },
        ],
      },
    ],
    activeJobId: '',
    jobTimers: [],
    jobSubscribers: new Map(),
    jobSeq: 104,
    settings: {
      edition: 'community',
      proxy_mode: 'builtin',
      proxy_residential_url: 'http://127.0.0.1:7890',
      proxy_cdp_endpoint: '',
      mail_provider: 'builtin',
      mail_hub_api: '',
      mail_cf_wildcard_domain: '',
      mail_imap_server: 'imap.example.com',
      mail_imap_port: 993,
      mail_imap_user: 'demo-inbox@example.org',
      mail_imap_password: '***',
      run_headless: false,
      run_delay_between_s: 0.5,
      captcha_enable_cv_slider: true,
    },
    llmPool: {
      enabled: false,
      failover: true,
      cooldown_s: 60,
      max_failures: 3,
      strategy: 'priority',
      record_bodies: true,
    },
    llmRetryPolicy: {},
    fleetErrors: {
      novaapi: [
        {
          dir: 'fail_novaapi_turnstile',
          reason_zh: 'Turnstile 人机校验 25s 超时',
          reason_en: 'Turnstile challenge timeout after 25s',
          url: 'https://portal.nova-api.example.com/signup',
          selector: 'iframe[src*="challenges.cloudflare.com"]',
          status_code: 403,
          snapKind: 'turnstile',
          time: `${todayStr} 19:42:18`,
        },
      ],
      acmespeech: [
        {
          dir: 'fail_acmespeech_429',
          reason_zh: 'HTTP 429 Too Many Requests: 出口 IP 频控限流',
          reason_en: 'HTTP 429 Too Many Requests: IP rate limit',
          url: 'https://console.acmespeech.example.com/api/v1/signup',
          selector: 'POST /api/v1/signup',
          status_code: 429,
          snapKind: '429',
          time: `${todayStr} 19:15:04`,
        },
      ],
    },
    guardRules: [
      {
        id: 'rule_deny_fake_key',
        priority: 100,
        name: '禁止硬编码假占位凭据',
        _i18n_name: ['禁止硬编码假占位凭据', 'Block Fake Placeholder Credentials'],
        tool: 'write_adapter',
        pattern: '["\']api_key["\']\\s*[:=]\\s*["\'](Active|OK|placeholder)["\']',
        policy: 'deny',
        enabled: true,
        description: '拦截写入适配器时硬编码 Active / OK / placeholder 等无效占位凭据',
        _i18n_description: [
          '拦截写入适配器时硬编码 Active / OK / placeholder 等无效占位凭据',
          'Blocks writing adapters that hardcode Active / OK / placeholder values as api_key',
        ],
      },
      {
        id: 'rule_ask_dev_cmd',
        priority: 80,
        name: '开发期写命令人工审批',
        _i18n_name: ['开发期写命令人工审批', 'Approve Sensitive Dev Commands'],
        tool: 'run_dev_command',
        pattern: '(pytest|git\\s+commit|npm\\s+run)',
        policy: 'ask',
        enabled: true,
        description: '执行测试或仓库改动命令前暂停并提示人工确认',
        _i18n_description: [
          '执行测试或仓库改动命令前暂停并提示人工确认',
          'Requires human approval before executing test or repository write commands',
        ],
      },
    ],
    approvals: [
      {
        id: 'app_demo_1',
        approval_id: 'app_demo_1',
        session_id: 'ag_demo_acmespeech',
        tool: 'run_adapter_once',
        tool_name: 'run_adapter_once',
        rule_name: '单线程试跑留痕',
        reason: '单线程试跑 1 号验收',
        args: { adapter: 'acmespeech' },
        status: 'approved',
        created_at: `${todayStr} 20:05:20`,
        decided_at: `${todayStr} 20:05:22`,
      },
    ],
    llmProfiles: [
      {
        id: 'community_deepseek',
        name: '多模型聚合演示通道 (Demo)',
        _i18n_name: ['多模型聚合演示通道 (Demo)', 'Multi-Model Demo Relay (Demo)'],
        format: 'openai',
        model: 'gpt-5.4-mini',
        base_url: 'https://api.demo-relay.example/v1',
        proxy_url: '',
        api_key_hint: 'sk-rh...demo',
        has_key: true,
        max_tokens: 4096,
        max_tokens_field: 'max_tokens',
        temperature: 0.2,
        priority: 1,
        context_window_k: 1000,
        model_context_windows: {},
        model_reasoning_caps: {},
        thinking_mode: 'none',
        reasoning_effort: 'none',
        streaming: true,
        active: true,
        enabled: true,
        key_count: 1,
        healthy_key_count: 1,
        key_pool: [{ id: 'k_demo_1', hint: 'sk-rh...demo', key_hint: 'sk-rh...demo', state: 'ok', fails: 0 }],
        pinned_models: ['gpt-5.4-mini', 'claude-sonnet-4-6', 'deepseek-v4.1-flash-1017', 'gemini-2.5-flash', 'gpt-4o-mini'],
        catalog_models: ['gpt-5.4-mini', 'gpt-5.4', 'claude-sonnet-4-6', 'claude-opus-4-6', 'deepseek-v4.1-flash-1017', 'deepseek-reasoner', 'gemini-2.5-flash', 'qwen3-coder-plus', 'gpt-4o-mini'],
        health: { status: 'ok', state: 'ok', last_latency_ms: 196 },
      },
      {
        id: 'demo_anthropic',
        name: 'Claude 直连演示通道 (Demo)',
        _i18n_name: ['Claude 直连演示通道 (Demo)', 'Claude Direct Demo Channel (Demo)'],
        format: 'anthropic',
        model: 'claude-sonnet-4-6',
        base_url: 'https://api.anthropic-demo.example/v1',
        proxy_url: '',
        api_key_hint: 'sk-ant...demo',
        has_key: true,
        max_tokens: 8192,
        max_tokens_field: 'max_tokens',
        temperature: 0.2,
        priority: 2,
        context_window_k: 200,
        model_context_windows: {},
        model_reasoning_caps: {},
        thinking_mode: 'none',
        reasoning_effort: 'none',
        streaming: true,
        active: false,
        enabled: true,
        key_count: 1,
        healthy_key_count: 1,
        key_pool: [{ id: 'k_demo_2', hint: 'sk-ant...demo', key_hint: 'sk-ant...demo', state: 'ok', fails: 0 }],
        pinned_models: ['claude-sonnet-4-6', 'claude-opus-4-6'],
        catalog_models: ['claude-sonnet-4-6', 'claude-opus-4-6'],
        health: { status: 'ok', state: 'ok', last_latency_ms: 248 },
      },
      {
        id: 'demo_gemini',
        name: 'Google Gemini 原生演示通道 (Demo)',
        _i18n_name: ['Google Gemini 原生演示通道 (Demo)', 'Google Gemini Native Demo Channel (Demo)'],
        format: 'gemini',
        model: 'gemini-2.5-pro',
        base_url: 'https://generativelanguage.googleapis.com/v1beta',
        proxy_url: '',
        api_key_hint: 'AIzaSy...demo',
        has_key: true,
        max_tokens: 8192,
        max_tokens_field: 'max_tokens',
        temperature: 0.2,
        priority: 3,
        context_window_k: 1000,
        model_context_windows: {
          'gemini-2.5-pro': 1000,
          'gemini-2.5-flash': 1000,
          'gemini-2.5-flash-lite': 1000,
          'gemini-3-flash-preview': 1000,
          'gemini-3.1-pro-preview': 1000,
        },
        model_reasoning_caps: {},
        thinking_mode: 'none',
        reasoning_effort: 'none',
        streaming: true,
        active: false,
        enabled: true,
        key_count: 1,
        healthy_key_count: 1,
        key_pool: [{ id: 'k_demo_3', hint: 'AIzaSy...demo', key_hint: 'AIzaSy...demo', state: 'ok', fails: 0 }],
        pinned_models: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-3-flash-preview'],
        catalog_models: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3-flash-preview', 'gemini-3.1-pro-preview'],
        health: { status: 'ok', state: 'ok', last_latency_ms: 218 },
      },
    ],
    activeLlmId: 'community_deepseek',
    usageRows: [],
    llmCalls: [],
    agentConfig: {
      name: 'RegisterHub 开源单线程 Agent',
      _i18n_name: ['RegisterHub 开源单线程 Agent', 'RegisterHub Open-Source Single-Thread Agent'],
      description: '单线程安全自主注册专家：自动探测表单、审查适配器、试跑 1 号并输出结构化排障报告',
      _i18n_description: [
        '单线程安全自主注册专家：自动探测表单、审查适配器、试跑 1 号并输出结构化排障报告',
        'Single-thread autonomous registration specialist: auto-probes forms, reviews adapters, runs 1 test signup, and outputs structured diagnostics',
      ],
      llm_profile_id: 'community_deepseek',
      max_steps: 16,
      default_permission_mode: 'standard',
      github_research_enabled: true,
      system_prompt: '你是 RegisterHub 开源社区版（单线程安全模式）的自主注册工程师 AI 代理。\n1. 先调用 update_plan 制定 3~4 步计划，写新站前先用 pre_research 检索文档、既有站点与 core/* 可复用组件，遇陌生验证码/协议可按需调 search_github_repos 只读参考公开仓库；\n2. 使用 probe_url 探测表单与防护特征，复用 sites/_template.py 编写适配器并按 reuse_hints 优先复用内置模块；\n3. 严禁虚构成功或写入假占位符，必须通过 run_adapter_once 实测验收。',
      _i18n_system_prompt: [
        '你是 RegisterHub 开源社区版（单线程安全模式）的自主注册工程师 AI 代理。\n1. 先调用 update_plan 制定 3~4 步计划，写新站前先用 pre_research 检索文档、既有站点与 core/* 可复用组件，遇陌生验证码/协议可按需调 search_github_repos 只读参考公开仓库；\n2. 使用 probe_url 探测表单与防护特征，复用 sites/_template.py 编写适配器并按 reuse_hints 优先复用内置模块；\n3. 严禁虚构成功或写入假占位符，必须通过 run_adapter_once 实测验收。',
        'You are the autonomous registration engineer AI Agent for RegisterHub Community Edition (single-thread safe mode).\n1. Call update_plan first, run pre_research to check docs, existing adapters, and core/* modules, and optionally call search_github_repos for read-only public repo references;\n2. Use probe_url to inspect forms and anti-bot signals, write an adapter from sites/_template.py, and follow write-time reuse_hints;\n3. Never fabricate success or placeholder credentials; always verify with run_adapter_once.',
      ],
      enabled_tools: [
        'update_plan', 'pre_research', 'search_github_repos', 'probe_url', 'list_adapters', 'read_adapter', 'write_adapter', 'patch_adapter',
        'run_adapter_once', 'read_failures', 'read_core_file', 'run_scratch_python', 'read_session_file',
        'view_image', 'analyze_har', 'check_infra', 'manage_builtin_mail', 'manage_builtin_proxies', 'verify_accounts',
        'detect_captcha_widget', 'grab_captcha_ticket',
        'write_core_file', 'patch_core_file', 'append_ledger', 'read_session_transcript', 'run_dev_command',
        'vault_list', 'vault_pick_link', 'vault_get_item', 'vault_call_service', 'vault_ingest',
      ],
      enabled_skills: [
        'site-onboarding', 'captcha-and-form-guide', 'har-to-protocol',
        'builtin-pools-ops', 'failure-diagnosis', 'ledger-key-audit',
      ],
    },
    agentSessions: [],
    activeAgentSid: '',
    agentTimers: [],
    agentSubscribers: new Map(),
    overviewSubscribers: new Set(),
    btwQueues: new Map(),
    sideQuestionStreams: new Map(),
    sessionFiles: new Map(),
    fleetConfigs: {},
    vaultSeq: 100,
    vaultCaptcha: [
      {
        id: 'cap_demo_yc',
        provider: 'yescaptcha',
        name: 'YesCaptcha 主号 (Demo)',
        api_base: 'https://api.yescaptcha.com',
        has_key: true,
        api_key_hint: 'yc_d****9f2a',
        _secret: 'yc_demo_client_key_8842109f2a',
        enabled: true,
        is_default: true,
        balance: 18420,
        currency: 'points',
        last_checked_at: Math.floor(Date.now() / 1000) - 900,
        last_error: '',
        note: '用于按需验证余额演示（仅在用户明确配置时使用）',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 3,
        updated_at: Math.floor(Date.now() / 1000) - 900,
      },
      {
        id: 'cap_demo_cs',
        provider: 'capsolver',
        name: 'CapSolver 备用 (Demo)',
        api_base: 'https://api.capsolver.com',
        has_key: true,
        api_key_hint: 'CAP-****7c11',
        _secret: 'CAP-DEMO-990188277c11',
        enabled: true,
        is_default: false,
        balance: 9.65,
        currency: 'USD',
        last_checked_at: Math.floor(Date.now() / 1000) - 3600,
        last_error: '',
        note: '美元计费备用验证通道',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 2,
        updated_at: Math.floor(Date.now() / 1000) - 3600,
      },
    ],
    vaultServices: [
      {
        id: 'svc_demo_fc',
        slug: 'firecrawl',
        vault_ref: '{{vault:firecrawl}}',
        name: 'Firecrawl 网页抓取',
        category: 'crawler',
        base_url: 'https://api.firecrawl.dev/v1',
        auth_type: 'bearer',
        auth_param: 'Authorization',
        has_secret: true,
        secret_hint: 'fc-d****3e10',
        _secret: 'fc-demo-crawler-token-77883e10',
        _keys: [
          { id: 'sky_demo_fc1', service_id: 'svc_demo_fc', key_hint: 'fc-d****3e10', _secret: 'fc-demo-crawler-token-77883e10', label: '主号 Key #1', status: 'active', cooldown_until: 0, use_count: 9, fail_count: 0, last_used_at: Math.floor(Date.now() / 1000) - 1200, last_error: '', created_at: Math.floor(Date.now() / 1000) - 86400 * 5, updated_at: Math.floor(Date.now() / 1000) - 1200 },
          { id: 'sky_demo_fc2', service_id: 'svc_demo_fc', key_hint: 'fc-d****9a22', _secret: 'fc-demo-crawler-token-44559a22', label: '并发备号 #2', status: 'active', cooldown_until: 0, use_count: 5, fail_count: 0, last_used_at: Math.floor(Date.now() / 1000) - 2400, last_error: '', created_at: Math.floor(Date.now() / 1000) - 86400 * 3, updated_at: Math.floor(Date.now() / 1000) - 2400 },
          { id: 'sky_demo_fc3', service_id: 'svc_demo_fc', key_hint: 'fc-d****6c01', _secret: 'fc-demo-crawler-token-11226c01', label: '高频号 #3', status: 'cooldown', cooldown_until: Math.floor(Date.now() / 1000) + 90, use_count: 18, fail_count: 1, last_used_at: Math.floor(Date.now() / 1000) - 30, last_error: 'HTTP 429 触发限流冷却 120s', created_at: Math.floor(Date.now() / 1000) - 86400 * 2, updated_at: Math.floor(Date.now() / 1000) - 30 },
        ],
        extra_headers: {},
        tags: ['crawler', 'markdown'],
        site_scope: '*',
        enabled: true,
        note: 'POST /scrape {"url": "...", "formats": ["markdown"]}',
        use_count: 14,
        last_used_at: Math.floor(Date.now() / 1000) - 1200,
        created_at: Math.floor(Date.now() / 1000) - 86400 * 5,
        updated_at: Math.floor(Date.now() / 1000) - 1200,
      },
      {
        id: 'svc_demo_tv',
        slug: 'tavily',
        vault_ref: '{{vault:tavily}}',
        name: 'Tavily 搜索 API',
        category: 'search',
        base_url: 'https://api.tavily.com',
        auth_type: 'bearer',
        auth_param: 'Authorization',
        has_secret: true,
        secret_hint: 'tvly****a41b',
        _secret: 'tvly-demo-search-key-6620a41b',
        _keys: [
          { id: 'sky_demo_tv1', service_id: 'svc_demo_tv', key_hint: 'tvly****a41b', _secret: 'tvly-demo-search-key-6620a41b', label: '搜索主 Key', status: 'active', cooldown_until: 0, use_count: 6, fail_count: 0, last_used_at: Math.floor(Date.now() / 1000) - 2400, last_error: '', created_at: Math.floor(Date.now() / 1000) - 86400 * 4, updated_at: Math.floor(Date.now() / 1000) - 2400 },
          { id: 'sky_demo_tv2', service_id: 'svc_demo_tv', key_hint: 'tvly****8f09', _secret: 'tvly-demo-search-key-33108f09', label: '搜索备用 Key', status: 'active', cooldown_until: 0, use_count: 2, fail_count: 0, last_used_at: Math.floor(Date.now() / 1000) - 4800, last_error: '', created_at: Math.floor(Date.now() / 1000) - 86400 * 2, updated_at: Math.floor(Date.now() / 1000) - 4800 },
        ],
        extra_headers: {},
        tags: ['search', 'docs'],
        site_scope: '*',
        enabled: true,
        note: 'POST /search {"query": "..."}',
        use_count: 8,
        last_used_at: Math.floor(Date.now() / 1000) - 2400,
        created_at: Math.floor(Date.now() / 1000) - 86400 * 4,
        updated_at: Math.floor(Date.now() / 1000) - 2400,
      },
      {
        id: 'svc_demo_gh',
        slug: 'github_api',
        vault_ref: '{{vault:github_api}}',
        name: 'GitHub API Token',
        category: 'dev',
        base_url: 'https://api.github.com',
        auth_type: 'bearer',
        auth_param: 'Authorization',
        has_secret: true,
        secret_hint: 'ghp_****91de',
        _secret: 'ghp_demo_token_550191de',
        _keys: [
          { id: 'sky_demo_gh1', service_id: 'svc_demo_gh', key_hint: 'ghp_****91de', _secret: 'ghp_demo_token_550191de', label: '开发 PAT', status: 'active', cooldown_until: 0, use_count: 5, fail_count: 0, last_used_at: Math.floor(Date.now() / 1000) - 5400, last_error: '', created_at: Math.floor(Date.now() / 1000) - 86400 * 6, updated_at: Math.floor(Date.now() / 1000) - 5400 },
        ],
        extra_headers: {},
        tags: ['github', 'dev'],
        site_scope: '*',
        enabled: true,
        note: 'GET /user 校验仓库与开发资料',
        use_count: 5,
        last_used_at: Math.floor(Date.now() / 1000) - 5400,
        created_at: Math.floor(Date.now() / 1000) - 86400 * 6,
        updated_at: Math.floor(Date.now() / 1000) - 5400,
      },
    ],
    vaultLinks: [
      {
        id: 'lnk_demo_1',
        category: 'github',
        value: 'https://github.com/linus-build-lab',
        label: '开源主号',
        tags: ['dev', 'ai'],
        site_scope: '*',
        status: 'active',
        use_count: 3,
        last_used_at: Math.floor(Date.now() / 1000) - 1800,
        last_used_site: 'demo_ai_cloud',
        used_sites: ['demo_ai_cloud', 'demo_vector_db'],
        note: '',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 4,
        updated_at: Math.floor(Date.now() / 1000) - 1800,
      },
      {
        id: 'lnk_demo_2',
        category: 'github',
        value: 'https://github.com/mira-cloud-ops',
        label: '自动化号',
        tags: ['dev', 'ops'],
        site_scope: '*',
        status: 'active',
        use_count: 1,
        last_used_at: Math.floor(Date.now() / 1000) - 7200,
        last_used_site: 'demo_ai_cloud',
        used_sites: ['demo_ai_cloud'],
        note: '',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 3,
        updated_at: Math.floor(Date.now() / 1000) - 7200,
      },
      {
        id: 'lnk_demo_3',
        category: 'website',
        value: 'https://dev-lab.example.org',
        label: '个人项目站',
        tags: ['portfolio'],
        site_scope: '*',
        status: 'active',
        use_count: 2,
        last_used_at: Math.floor(Date.now() / 1000) - 3600,
        last_used_site: 'demo_vector_db',
        used_sites: ['demo_vector_db'],
        note: '',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 3,
        updated_at: Math.floor(Date.now() / 1000) - 3600,
      },
      {
        id: 'lnk_demo_4',
        category: 'social',
        value: 'https://x.com/mira_systems',
        label: '技术动态号',
        tags: ['social'],
        site_scope: '*',
        status: 'active',
        use_count: 0,
        last_used_at: 0,
        last_used_site: '',
        used_sites: [],
        note: '',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 2,
        updated_at: Math.floor(Date.now() / 1000) - 86400 * 2,
      },
      {
        id: 'lnk_demo_5',
        category: 'invite',
        value: 'EARLY-DEV-2026-DEMO',
        label: '内测通用码',
        tags: ['beta'],
        site_scope: '*',
        status: 'active',
        use_count: 1,
        last_used_at: Math.floor(Date.now() / 1000) - 4200,
        last_used_site: 'demo_ai_cloud',
        used_sites: ['demo_ai_cloud'],
        note: '',
        created_at: Math.floor(Date.now() / 1000) - 86400 * 1,
        updated_at: Math.floor(Date.now() / 1000) - 4200,
      },
    ],
    vaultItems: [
      {
        id: 'itm_demo_bio',
        slug: 'dev_bio',
        kind: 'text',
        title: '通用英文开发者简介',
        account_or_key: '',
        content: 'Independent software engineer building local-first developer tools, workflow automation, and API evaluation pipelines.',
        has_secret: false,
        secret_hint: '',
        _secret: '',
        allow_agent_read: true,
        tags: ['bio', 'profile'],
        site_scope: '*',
        enabled: true,
        note: '适用于开发平台表单 About / Use Case 栏目',
        use_count: 9,
        last_used_at: Math.floor(Date.now() / 1000) - 1500,
        created_at: Math.floor(Date.now() / 1000) - 86400 * 5,
        updated_at: Math.floor(Date.now() / 1000) - 1500,
      },
      {
        id: 'itm_demo_kv',
        slug: 'company_name',
        kind: 'kv',
        title: '默认组织 / 公司名',
        account_or_key: 'organization',
        content: 'Northwind Open Tooling Studio',
        has_secret: false,
        secret_hint: '',
        _secret: '',
        allow_agent_read: true,
        tags: ['org'],
        site_scope: '*',
        enabled: true,
        note: '',
        use_count: 4,
        last_used_at: Math.floor(Date.now() / 1000) - 3200,
        created_at: Math.floor(Date.now() / 1000) - 86400 * 4,
        updated_at: Math.floor(Date.now() / 1000) - 3200,
      },
      {
        id: 'itm_demo_totp',
        slug: 'main_2fa',
        kind: 'totp',
        title: '开发者主账号 2FA',
        account_or_key: 'dev@example.org',
        content: '',
        has_secret: true,
        secret_hint: 'JBSW****3PXP',
        _secret: 'JBSWY3DPEHPK3PXP',
        allow_agent_read: false,
        tags: ['2fa'],
        site_scope: '*',
        enabled: true,
        note: 'Agent 仅获取 6 位实时动态口令',
        use_count: 6,
        last_used_at: Math.floor(Date.now() / 1000) - 600,
        created_at: Math.floor(Date.now() / 1000) - 86400 * 3,
        updated_at: Math.floor(Date.now() / 1000) - 600,
      },
    ],
  };

  function viewProxyEntry(p) {
    if (!p) return p;
    const { _i18n_label, ...rest } = p;
    return _i18n_label ? { ...rest, label: L(_i18n_label[0], _i18n_label[1]) } : rest;
  }
  function viewProxySource(s) {
    if (!s) return s;
    const { _i18n_label, ...rest } = s;
    return _i18n_label ? { ...rest, label: L(_i18n_label[0], _i18n_label[1]) } : rest;
  }
  function viewSkill(sk) {
    if (!sk) return sk;
    const { _i18n_title, _i18n_content, _i18n_description, ...rest } = sk;
    return {
      ...rest,
      title: _i18n_title ? L(_i18n_title[0], _i18n_title[1]) : rest.title,
      description: _i18n_description ? L(_i18n_description[0], _i18n_description[1]) : (rest.description || rest.title || ''),
      content: _i18n_content ? L(_i18n_content[0], _i18n_content[1]) : rest.content,
    };
  }
  function viewGuardRule(r) {
    if (!r) return r;
    const { _i18n_name, _i18n_description, ...rest } = r;
    return {
      ...rest,
      name: _i18n_name ? L(_i18n_name[0], _i18n_name[1]) : rest.name,
      description: _i18n_description ? L(_i18n_description[0], _i18n_description[1]) : (rest.description || ''),
    };
  }
  function evaluateDemoGuard(toolName, args) {
    const tname = String(toolName || '*').trim() || '*';
    const blobs = [];
    try { blobs.push(JSON.stringify(args || {})); } catch {}
    const walk = (v, d = 0) => {
      if (d > 5 || v == null) return;
      if (typeof v === 'string') { if (v) blobs.push(v); }
      else if (Array.isArray(v)) v.slice(0, 30).forEach((x) => walk(x, d + 1));
      else if (typeof v === 'object') Object.values(v).forEach((x) => walk(x, d + 1));
    };
    walk(args);
    const sorted = state.guardRules.slice().sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0));
    for (const r of sorted) {
      if (r.enabled === false) continue;
      const rt = String(r.tool || '*');
      if (rt !== '*' && rt !== tname) continue;
      try {
        const re = new RegExp(String(r.pattern || ''), 'i');
        if (blobs.some((b) => re.test(b))) {
          const vr = viewGuardRule(r);
          const pol = String(vr.policy || 'allow');
          const msg = pol === 'deny'
            ? L(`命中安全拦截规则「${vr.name}」，拒绝执行 ${tname}`, `Matched deny rule "${vr.name}"; blocked ${tname}`)
            : pol === 'ask'
              ? L(`命中审批规则「${vr.name}」，执行 ${tname} 前需人工批准。`, `Matched approval rule "${vr.name}"; requires approval for ${tname}.`)
              : L(`规则「${vr.name}」允许执行 ${tname}。`, `Rule "${vr.name}" allows ${tname}.`);
          return { ok: true, policy: pol, matched_rule: vr, rendered_message: msg };
        }
      } catch {}
    }
    return {
      ok: true,
      policy: 'allow',
      matched_rule: null,
      rendered_message: L(`未命中拦截规则，默认放行工具 ${tname}。`, `No guard rule matched; ${tname} is allowed by default.`),
    };
  }
  function viewAccount(a) {
    if (!a) return a;
    const kind = a.kind === '普通账号' || !a.has_key ? L('普通账号', 'Standard Account') : a.kind;
    return { ...a, kind };
  }
  function viewJobLog(l) {
    if (!l) return l;
    const { _i18n_text, ...rest } = l;
    return _i18n_text ? { ...rest, text: L(_i18n_text[0], _i18n_text[1]) } : rest;
  }
  function viewReasoningCap(cap) {
    if (!cap) return cap;
    const { _i18n_summary, ...rest } = cap;
    return _i18n_summary ? { ...rest, summary: L(_i18n_summary[0], _i18n_summary[1]) } : rest;
  }
  function viewLlmProfile(p) {
    if (!p) return p;
    const { _i18n_name, ...rest } = p;
    const caps = {};
    if (rest.model_reasoning_caps && typeof rest.model_reasoning_caps === 'object') {
      for (const [m, c] of Object.entries(rest.model_reasoning_caps)) caps[m] = viewReasoningCap(c);
    }
    return {
      ...rest,
      name: _i18n_name ? L(_i18n_name[0], _i18n_name[1]) : rest.name,
      model_reasoning_caps: caps,
    };
  }
  function viewAgentConfig(cfg) {
    if (!cfg) return cfg;
    const { _i18n_name, _i18n_description, _i18n_system_prompt, ...rest } = cfg;
    return {
      ...rest,
      name: _i18n_name ? L(_i18n_name[0], _i18n_name[1]) : rest.name,
      description: _i18n_description ? L(_i18n_description[0], _i18n_description[1]) : rest.description,
      system_prompt: _i18n_system_prompt ? L(_i18n_system_prompt[0], _i18n_system_prompt[1]) : rest.system_prompt,
    };
  }
  function getAvailableTools() {
    return [
      { name: 'update_plan', label: L('更新执行计划', 'Update Plan'), description: L('实时更新界面左侧步骤进度清单', 'Live-update the execution step checklist'), risk: 'read', category: 'planning' },
      { name: 'pre_research', label: L('三库预研与复用检索', '3-Library Pre-Research'), description: L('离线优先只读检索文档/技能、sites/*.py 元数据与 core/* 可复用组件，避免重复造轮子', 'Offline-first read-only search across docs/skills, sites/*.py metadata, and core/* reusable components'), risk: 'read', category: 'recon' },
      { name: 'search_github_repos', label: L('检索 GitHub 公开仓库与源码参考', 'Search GitHub Public Repos'), description: L('出站脱敏只读检索 GitHub 公开非归档仓库、README、目录与单文件源码参考，绝不自动下载或执行外部代码', 'Sanitized read-only lookup of public non-archived GitHub repos, READMEs, trees, and source files without downloading or executing external code'), risk: 'read', category: 'recon' },
      { name: 'probe_url', label: L('探测目标页面', 'Form & Defense Probe'), description: L('HTTP/DOM 探测表单选择器与 Turnstile/reCAPTCHA/Clerk 信号', 'Probe DOM selectors and Turnstile/reCAPTCHA/Clerk signals via HTTP/DOM'), risk: 'read', category: 'recon' },
      { name: 'list_adapters', label: L('列出站点适配器', 'List Site Adapters'), description: L('扫描 sites/*.py 全部本地适配器清单', 'Scan all local adapters under sites/*.py'), risk: 'read', category: 'workspace' },
      { name: 'read_adapter', label: L('读取适配器源码', 'Read Adapter Source'), description: L('安全读取指定 sites/<name>.py 代码（支持分页与关键词检索）', 'Safely read sites/<name>.py with pagination & keyword search'), risk: 'read', category: 'workspace' },
      { name: 'write_adapter', label: L('写入站点适配器', 'Write Site Adapter'), description: L('AST 语法校验与防假成功检查后原子写入 sites/<name>.py 并生成检查点', 'Atomically write sites/<name>.py after AST syntax, anti-fake-success & checkpoint snapshot'), risk: 'write', category: 'workspace' },
      { name: 'patch_adapter', label: L('局部补丁修改适配器', 'Patch Site Adapter'), description: L('对已有 sites/<name>.py 做精准局部替换并生成检查点与 diff 预览', 'Apply surgical edits to sites/<name>.py with checkpoint & unified diff'), risk: 'write', category: 'workspace' },
      { name: 'run_adapter_once', label: L('单线程试跑适配器', 'Run 1 Test Signup'), description: L('严格单线程执行 1 号实测并返回日志与账号增量', 'Execute a strict single-thread test signup and return logs & account delta'), risk: 'exec', category: 'execution' },
      { name: 'read_failures', label: L('查看失败日志与截图', 'Read Failure Logs'), description: L('读取 results/failed.txt 与最近失败黑匣子截图定位报错根因', 'Inspect results/failed.txt and recent failure blackbox screenshots'), risk: 'read', category: 'debug' },
      { name: 'read_core_file', label: L('只读查看框架源码', 'Read Core Source'), description: L('只读白名单查看 core/*.py、sites/_template.py、main.py 确认方法签名', 'Read-only inspection of core/*.py, sites/_template.py and main.py'), risk: 'read', category: 'workspace' },
      { name: 'run_scratch_python', label: L('运行临时 Python 诊断', 'Run Scratch Python'), description: L('在隔离 scratch/ 目录运行短时 Python 诊断脚本（探测接口/校验正则）', 'Run short-lived Python diagnostic scripts inside isolated scratch/'), risk: 'exec', category: 'debug' },
      { name: 'read_session_file', label: L('读取会话上传附件', 'Read Session Upload'), description: L('安全读取当前会话上传的 .har/.json/.log/.txt 附件', 'Safely read uploaded .har/.json/.log/.txt attachments in the session'), risk: 'read', category: 'session' },
      { name: 'view_image', label: L('多模态查看图片与截图', 'View Image & Screenshots'), description: L('只读查看当前会话上传图片、抓包截图及失败黑匣子截图供模型视觉观察', 'Read-only multimodal viewer for session uploads, captures and failure screenshots'), risk: 'read', category: 'session' },
      { name: 'analyze_har', label: L('解析 HAR 抓包链路', 'Analyze HAR Capture'), description: L('解析 HAR 抓包提炼注册/验证码/鉴权接口并生成 BaseSiteAdapter 骨架', 'Extract signup/auth API steps & signals from HAR into an adapter skeleton'), risk: 'read', category: 'recon' },
      { name: 'check_infra', label: L('诊断本地代理/环境', 'Check Infrastructure'), description: L('运行 doctor 环境体检、盘点双池余量与出口 IP 纯净度评分', 'Run doctor diagnostics, check mail/proxy pools & score exit IP purity'), risk: 'read', category: 'infra' },
      { name: 'manage_builtin_mail', label: L('管理内置邮箱池', 'Manage Built-in Mail'), description: L('管理本地加密邮箱池：批量导入、在线验活、收件箱读码与租借释放', 'Manage local encrypted mail pool: import, verify, inbox OTP & lease'), risk: 'write', category: 'infra' },
      { name: 'manage_builtin_proxies', label: L('管理内置代理池', 'Manage Built-in Proxies'), description: L('管理本地加密代理池：导入静态代理、住宅网关、API 提取源与测活打分', 'Manage local proxy pool: static import, residential gateways, API feeds & probe'), risk: 'write', category: 'infra' },
      { name: 'verify_accounts', label: L('核验账号台账与 Key', 'Verify Accounts & Keys'), description: L('盘点 results/accounts.txt 台账统计并支持在线 /v1/models 抽检验活', 'Audit results/accounts.txt ledger and optionally verify Keys via /v1/models'), risk: 'read', category: 'assets' },
      { name: 'detect_captcha_widget', label: L('盾存在性检查', 'Detect Captcha Widget'), description: L('检查目标页是否存在 Turnstile/hCaptcha/reCAPTCHA 并给出取票/指纹建议', 'Detect Turnstile/hCaptcha/reCAPTCHA widgets and return ticket vs fingerprint advice'), risk: 'exec', category: 'recon' },
      { name: 'grab_captcha_ticket', label: L('真机取票（混合模式）', 'Grab Captcha Ticket'), description: L('真机浏览器过盾取票，返回 Turnstile/reCAPTCHA Token、Cookie 与 UA', 'Solve challenge in real Chrome and return captcha token, clearance cookies & UA'), risk: 'exec', category: 'execution' },
      { name: 'write_core_file', label: L('受控写入工程源码', 'Write Core File'), description: L('白名单写入 core/docs/scripts/tests/scratch 文件（AST 校验 + .bak 备份）', 'Whitelisted write to core/docs/scripts/tests/scratch with AST check & backup'), risk: 'write', category: 'dev' },
      { name: 'patch_core_file', label: L('受控局部修补源码', 'Patch Core File'), description: L('对受控白名单文件做定点替换与语法编译校验，语法错误直接拒绝', 'Targeted text patch on whitelisted files with syntax verification'), risk: 'write', category: 'dev' },
      { name: 'append_ledger', label: L('追加写入台账', 'Append Ledger'), description: L('向 results/**/*.txt|.jsonl 加锁去重追加记录，永不覆盖历史', 'Locked deduplicated append-only writes to results/**/*.txt|.jsonl'), risk: 'write', category: 'dev' },
      { name: 'read_session_transcript', label: L('直读会话对话记录', 'Read Session Transcript'), description: L('按 session_id 分页/关键词直读本地会话完整消息记录', 'Read persisted session transcript by ID with pagination & keyword filter'), risk: 'read', category: 'dev' },
      { name: 'run_dev_command', label: L('执行白名单开发命令', 'Run Dev Command'), description: L('无 shell 执行 python/pytest/git/node/npm 白名单命令（禁 git push/reset）', 'Run whitelisted python/pytest/git/node/npm commands without shell (blocks push/reset)'), risk: 'exec', category: 'dev' },
      { name: 'vault_list', label: L('浏览素材库目录', 'List Resource Vault'), description: L('只读浏览素材库预置的验证服务、外部爬虫 API、主页链接池与常用资料目录（零明文密钥）', 'Browse configured verification services, external APIs, link pools and reusable items without plaintext secrets'), risk: 'read', category: 'vault' },
      { name: 'vault_pick_link', label: L('抽取素材库链接', 'Pick Vault Link'), description: L('从主页链接池原子抽取跨站可复用的 GitHub 主页、网站或邀请码（同站自动防撞）', 'Atomically pick a cross-site reusable GitHub/website/invite link while avoiding same-site collisions'), risk: 'write', category: 'vault' },
      { name: 'vault_get_item', label: L('读取素材库资料', 'Read Vault Item'), description: L('按 slug 读取常用文本、固定字段或 2FA 实时 6 位动态口令', 'Fetch reusable text/kv snippet or live 6-digit TOTP code by slug'), risk: 'read', category: 'vault' },
      { name: 'vault_call_service', label: L('调用素材库外部接口', 'Call Vault API'), description: L('通过预置爬虫/搜索/平台 API 发起同源受控 HTTPS 调用（执行层注入密钥并自动脱敏）', 'Invoke configured crawler/search/platform APIs with same-origin execution-layer secret injection'), risk: 'exec', category: 'vault' },
      { name: 'vault_ingest', label: L('自动比对清洗并入库素材', 'Compare & Ingest Vault Materials'), description: L('对聊天投喂的卡片、打码 Key、外部 API Key、主页链接与 2FA 先比对去重再清洗加密入库', 'Deduplicate against existing fingerprints, normalize, and store cards, keys, links, and 2FA seeds'), risk: 'write', category: 'vault' },
    ];
  }
  function viewAgentPlanStep(st) {
    if (!st) return st;
    const { _i18n_title, ...rest } = st;
    return _i18n_title ? { ...rest, title: L(_i18n_title[0], _i18n_title[1]) } : rest;
  }
  function viewAgentMessage(m) {
    if (!m) return m;
    const { _i18n_content, _i18n_thinking, ...rest } = m;
    const out = { ...rest };
    if (_i18n_content) out.content = L(_i18n_content[0], _i18n_content[1]);
    if (_i18n_thinking) out.thinking = L(_i18n_thinking[0], _i18n_thinking[1]);
    if (Array.isArray(rest.images)) out.images = rest.images.map((im) => ({ ...im }));
    return out;
  }
  function viewSideTool(t) {
    if (!t) return t;
    const { _i18n_thinking, ...rest } = t;
    return _i18n_thinking ? { ...rest, thinking: L(_i18n_thinking[0], _i18n_thinking[1]) } : rest;
  }
  function viewSideQuestion(sq) {
    if (!sq) return sq;
    const { _i18n_question, _i18n_answer, _i18n_thinking, ...rest } = sq;
    const out = { ...rest };
    if (_i18n_question) out.question = L(_i18n_question[0], _i18n_question[1]);
    if (_i18n_answer) out.answer = L(_i18n_answer[0], _i18n_answer[1]);
    if (_i18n_thinking) out.thinking = L(_i18n_thinking[0], _i18n_thinking[1]);
    if (Array.isArray(rest.images)) out.images = rest.images.map((im) => ({ ...im }));
    if (Array.isArray(rest.tools)) out.tools = rest.tools.map(viewSideTool);
    return out;
  }
  function viewAgentSession(s) {
    if (!s) return s;
    const { _i18n_title, ...rest } = s;
    return {
      ...rest,
      pinned: Boolean(rest.pinned),
      archived: Boolean(rest.archived),
      permission_mode: rest.permission_mode === 'full_access' ? 'full_access' : 'standard',
      live_activity: rest.live_activity || '',
      live_tool_started_at: rest.live_tool_started_at || 0,
      pending_approval_tool: rest.pending_approval_tool || '',
      tags: Array.isArray(rest.tags) ? [...rest.tags] : [],
      uploads: Array.isArray(rest.uploads) ? rest.uploads.map((u) => ({ ...u })) : [],
      queued_messages: Array.isArray(rest.queued_messages)
        ? rest.queued_messages.map((q) => ({
            ...q,
            ...(Array.isArray(q.images) ? { images: q.images.map((im) => ({ ...im })) } : {}),
          }))
        : [],
      queued_count: Array.isArray(rest.queued_messages) ? rest.queued_messages.length : 0,
      title: _i18n_title ? L(_i18n_title[0], _i18n_title[1]) : rest.title,
      plan_steps: Array.isArray(rest.plan_steps) ? rest.plan_steps.map(viewAgentPlanStep) : [],
      messages: Array.isArray(rest.messages) ? rest.messages.map(viewAgentMessage) : [],
      side_questions: Array.isArray(rest.side_questions) ? rest.side_questions.map(viewSideQuestion) : [],
      side_question_queue: (state.btwQueues.get(s.id) || []).slice(),
    };
  }

  function seedAgentSessions() {
    state.agentSessions = [
      {
        id: 'ag_demo_acmespeech',
        title: 'AcmeSpeech 示例站表单探测与协议出 Key',
        _i18n_title: ['AcmeSpeech 示例站表单探测与协议出 Key', 'AcmeSpeech Demo Form Probe & Protocol Key Mint'],
        pinned: true,
        archived: false,
        tags: ['rest', 'otp'],
        status: 'done',
        target_url: 'https://console.acmespeech.example.com/signup',
        llm_profile_id: 'community_deepseek',
        llm_model: 'gpt-5.4-mini',
        llm_reasoning_effort: '',
        model: 'gpt-5.4-mini',
        steps_count: 4,
        input_tokens: 4820,
        output_tokens: 1140,
        cache_read_tokens: 3900,
        last_tok_s: 158.4,
        last_ttft_ms: 420,
        last_seq: 8,
        created_at: `${todayStr} 20:05`,
        updated_at: `${todayStr} 20:06`,
        plan_steps: [
          { id: 'p1', title: '探测示例注册页 DOM 与人机防护信号', _i18n_title: ['探测示例注册页 DOM 与人机防护信号', 'Probe demo signup DOM & anti-bot signals'], status: 'done' },
          { id: 'p2', title: '审查 sites/acmespeech.py REST 提 Key 逻辑', _i18n_title: ['审查 sites/acmespeech.py REST 提 Key 逻辑', 'Review REST key-minting logic in sites/acmespeech.py'], status: 'done' },
          { id: 'p3', title: '单线程试跑 1 号验收示例 Key 产出', _i18n_title: ['单线程试跑 1 号验收示例 Key 产出', 'Run 1 single-thread test to verify sample Key output'], status: 'done' },
          { id: 'p4', title: '汇总实测报告与导出指引', _i18n_title: ['汇总实测报告与导出指引', 'Summarize verification report & export guide'], status: 'done' },
        ],
        usage: { input_tokens: 4820, output_tokens: 1140, total_tokens: 5960, cache_read_tokens: 3900, last_tok_s: 158.4, last_ttft_ms: 420 },
        uploads: [],
        queued_messages: [],
        checkpoints: [
          {
            id: 'cp_demo_acmespeech_1',
            site: 'acmespeech',
            file: 'sites/acmespeech.py',
            kind: 'write_adapter',
            existed_before: true,
            created_at: `${todayStr} 20:05:18`,
            lines_before: 48,
            lines_after: 53,
          },
        ],
        messages: [
          {
            id: 'm1', role: 'user',
            content: '探测 https://console.acmespeech.example.com/signup 并单线程试跑 1 号验证出 Key',
            _i18n_content: [
              '探测 https://console.acmespeech.example.com/signup 并单线程试跑 1 号验证出 Key',
              'Probe https://console.acmespeech.example.com/signup and run 1 single-thread test to verify API Key minting',
            ],
            ts: `${todayStr} 20:05:11`,
          },
          {
            id: 'm2', role: 'tool', tool_call_id: 'tc_ac_1', tool_name: 'probe_url', status: 'done', ok: true, duration_ms: 680,
            thinking: '先调用 probe_url 检查 AcmeSpeech 注册页 DOM 选择器与防护信号，确认是否存在隐藏 Turnstile 或可直接走邮件 OTP + REST 协议提 Key。',
            _i18n_thinking: [
              '先调用 probe_url 检查 AcmeSpeech 注册页 DOM 选择器与防护信号，确认是否存在隐藏 Turnstile 或可直接走邮件 OTP + REST 协议提 Key。',
              'Call probe_url first to inspect AcmeSpeech signup selectors and defense signals, confirming whether Turnstile is present or an email OTP + REST key-minting fast path applies.',
            ],
            tool_args: { url: 'https://console.acmespeech.example.com/signup' },
            tool_result: JSON.stringify({ detected_count: 3, signals: ['Email OTP Flow', 'REST API Key Minting'], selectors: { email: '#email', password: '#new-password' } }, null, 2),
            ts: `${todayStr} 20:05:14`,
          },
          {
            id: 'm3', role: 'tool', tool_call_id: 'tc_ac_2', tool_name: 'run_adapter_once', status: 'done', ok: true, duration_ms: 11420,
            thinking: '已确认 #email / #new-password 选择器与 6 位 OTP 链路，无需第三方打码；直接通过 run_adapter_once 单线程试跑 1 号，验证 REST 接口签发 40 位示例 API Key 并回读落盘。',
            _i18n_thinking: [
              '已确认 #email / #new-password 选择器与 6 位 OTP 链路，无需第三方打码；直接通过 run_adapter_once 单线程试跑 1 号，验证 REST 接口签发 40 位示例 API Key 并回读落盘。',
              'Confirmed #email / #new-password selectors and the 6-digit OTP flow without paid solvers; run run_adapter_once in single-thread mode to verify 40-char REST API Key minting and ledger persistence.',
            ],
            tool_args: { adapter: 'acmespeech' },
            tool_result: JSON.stringify({ ok: true, email: 'hannah.callahan42@demo-mail.test', api_key: 'ac_demo_9f4a...2d14', mode: 'synthetic_demo' }, null, 2),
            ts: `${todayStr} 20:05:26`,
          },
          {
            id: 'm4', role: 'assistant', model: 'gpt-5.4-mini',
            metrics: { model: 'gpt-5.4-mini', input_tokens: 4820, output_tokens: 1140, cache_read_tokens: 3900, cache_hit_pct: 81, tok_s: 158.4, ttft_ms: 420, latency_ms: 5200 },
            content:
              '### AcmeSpeech 虚拟示例站注册与提 Key 演示完成\n\n' +
              '| 检查项 | 演示结果 | 备注 |\n' +
              '| :--- | :--- | :--- |\n' +
              '| 目标入口 | `https://console.acmespeech.example.com/signup` | RFC 2606 虚拟演示域名 |\n' +
              '| 协议提 Key | **通过** (`11.4s`) | 拿到 Session 后直接 REST 签发示例 Key |\n' +
              '| 凭据落盘 | `ac_demo_9f4a...2d14` | 已同步至「账号资产」支持 CSV/Bitwarden 导出 |\n\n' +
              '```python\n' +
              '# 关键协议提 Key 片段（见 sites/acmespeech.py）\n' +
              'resp = session.post(f"{API}/projects/default/keys", json={"name": "RegisterHub-Demo"})\n' +
              'api_key = resp.json()["key"]\n' +
              '```\n\n' +
              '> 提示：你可以在下方直接输入任意虚拟 URL 或问题，体验 **实时流式 Markdown 排版**、**工具包内联思考折叠** 与 **右侧无限步数旁路提问**（纯前端模拟）。',
            _i18n_content: [
              '### AcmeSpeech 虚拟示例站注册与提 Key 演示完成\n\n' +
              '| 检查项 | 演示结果 | 备注 |\n' +
              '| :--- | :--- | :--- |\n' +
              '| 目标入口 | `https://console.acmespeech.example.com/signup` | RFC 2606 虚拟演示域名 |\n' +
              '| 协议提 Key | **通过** (`11.4s`) | 拿到 Session 后直接 REST 签发示例 Key |\n' +
              '| 凭据落盘 | `ac_demo_9f4a...2d14` | 已同步至「账号资产」支持 CSV/Bitwarden 导出 |\n\n' +
              '```python\n' +
              '# 关键协议提 Key 片段（见 sites/acmespeech.py）\n' +
              'resp = session.post(f"{API}/projects/default/keys", json={"name": "RegisterHub-Demo"})\n' +
              'api_key = resp.json()["key"]\n' +
              '```\n\n' +
              '> 提示：你可以在下方直接输入任意虚拟 URL 或问题，体验 **实时流式 Markdown 排版**、**工具包内联思考折叠** 与 **右侧无限步数旁路提问**（纯前端模拟）。',
              '### AcmeSpeech Synthetic Demo Signup & Key Mint Complete\n\n' +
              '| Check | Demo Result | Notes |\n' +
              '| :--- | :--- | :--- |\n' +
              '| Target URL | `https://console.acmespeech.example.com/signup` | RFC 2606 synthetic showcase domain |\n' +
              '| Protocol Key Mint | **Passed** (`11.4s`) | Mints sample API Key directly via REST after session auth |\n' +
              '| Credential Saved | `ac_demo_9f4a...2d14` | Synced to **Assets** with CSV / Bitwarden export |\n\n' +
              '```python\n' +
              '# Core protocol key-minting snippet (see sites/acmespeech.py)\n' +
              'resp = session.post(f"{API}/projects/default/keys", json={"name": "RegisterHub-Demo"})\n' +
              'api_key = resp.json()["key"]\n' +
              '```\n\n' +
              '> Tip: Enter any synthetic URL or question below to try **live streaming Markdown rendering**, **in-pack folded thinking**, and **unlimited-step side Q&A** (100% client-side simulation).',
            ],
            ts: `${todayStr} 20:05:32`,
          },
        ],
        side_questions: [
          {
            id: 'btw_demo_1',
            question: '为什么 AcmeSpeech 提 Key 走纯 REST 而不是浏览器点击？顺便帮我查下内置代理池余量。',
            _i18n_question: [
              '为什么 AcmeSpeech 提 Key 走纯 REST 而不是浏览器点击？顺便帮我查下内置代理池余量。',
              'Why does AcmeSpeech mint keys via pure REST instead of browser clicks? Also check the built-in proxy pool capacity.',
            ],
            thinking: '先通过 read_adapter 核对 sites/acmespeech.py 的提 Key 实现，确认是否完全复用会话直接 POST /projects/default/keys。\n\n再调用 manage_builtin_proxies 盘点当前内置代理池中住宅网关与静态节点的可用余量，一次性给出完整结论。',
            _i18n_thinking: [
              '先通过 read_adapter 核对 sites/acmespeech.py 的提 Key 实现，确认是否完全复用会话直接 POST /projects/default/keys。\n\n再调用 manage_builtin_proxies 盘点当前内置代理池中住宅网关与静态节点的可用余量，一次性给出完整结论。',
              'Call read_adapter first to inspect sites/acmespeech.py and confirm key minting posts directly to /projects/default/keys.\n\nNext call manage_builtin_proxies to check residential gateway and static node availability before answering.',
            ],
            tools: [
              {
                id: 'btw_tc_1',
                name: 'read_adapter',
                args: { adapter: 'acmespeech' },
                ok: true,
                status: 'done',
                duration_ms: 96,
                thinking: '先通过 read_adapter 核对 sites/acmespeech.py 的提 Key 实现，确认是否完全复用会话直接 POST /projects/default/keys。',
                _i18n_thinking: [
                  '先通过 read_adapter 核对 sites/acmespeech.py 的提 Key 实现，确认是否完全复用会话直接 POST /projects/default/keys。',
                  'Call read_adapter first to inspect sites/acmespeech.py and confirm key minting posts directly to /projects/default/keys.',
                ],
                output: JSON.stringify({ file: 'sites/acmespeech.py', lines: 53, key_endpoint: 'POST /v1/projects/default/keys', mode: 'pure_rest' }, null, 2),
                ts: `${todayStr} 20:06:12`,
              },
              {
                id: 'btw_tc_2',
                name: 'manage_builtin_proxies',
                args: { action: 'stats' },
                ok: true,
                status: 'done',
                duration_ms: 118,
                thinking: '再调用 manage_builtin_proxies 盘点当前内置代理池中住宅网关与静态节点的可用余量，一次性给出完整结论。',
                _i18n_thinking: [
                  '再调用 manage_builtin_proxies 盘点当前内置代理池中住宅网关与静态节点的可用余量，一次性给出完整结论。',
                  'Next call manage_builtin_proxies to check residential gateway and static node availability before answering.',
                ],
                output: JSON.stringify({ total: 6, available: 5, residential: 4, browser_compatible: 5 }, null, 2),
                ts: `${todayStr} 20:06:13`,
              },
            ],
            answer:
              '已通过旁路**无限步数全工具通道**（`max_steps=0`，不污染主上下文）完成两项核查：\n\n' +
              '1. **纯 REST 提 Key 原因**：`sites/acmespeech.py` 在 6 位 OTP 校验后直接调用 `POST /v1/projects/default/keys`，省去控制台前端 SPA 渲染与按钮抖动，耗时稳定在 ~11s 且不依赖 DOM 选择器变更。\n' +
              '2. **内置代理池余量**：共 6 条配置、**5 条在线可用**（其中 4 条原生住宅出口，浏览器兼容性 100%）。',
            _i18n_answer: [
              '已通过旁路**无限步数全工具通道**（`max_steps=0`，不污染主上下文）完成两项核查：\n\n' +
              '1. **纯 REST 提 Key 原因**：`sites/acmespeech.py` 在 6 位 OTP 校验后直接调用 `POST /v1/projects/default/keys`，省去控制台前端 SPA 渲染与按钮抖动，耗时稳定在 ~11s 且不依赖 DOM 选择器变更。\n' +
              '2. **内置代理池余量**：共 6 条配置、**5 条在线可用**（其中 4 条原生住宅出口，浏览器兼容性 100%）。',
              'Verified both checks through the **unlimited-step tool-parity side channel** (`max_steps=0`, isolated from main context):\n\n' +
              '1. **Why pure REST for key minting**: After 6-digit OTP verification, `sites/acmespeech.py` calls `POST /v1/projects/default/keys` directly, avoiding dashboard SPA rendering overhead and brittle DOM clicks.\n' +
              '2. **Built-in proxy pool capacity**: 6 configured entries, **5 online & ready** (4 native residential exits, 100% browser-compatible).',
            ],
            model: 'gpt-5.4-mini',
            latency_ms: 1460,
            ttft_ms: 310,
            tok_s: 162.5,
            input_tokens: 2180,
            output_tokens: 340,
            cache_read_tokens: 1820,
            cache_hit_pct: 83,
            ts: `${todayStr} 20:06:15`,
          },
        ],
        events: [],
      },
      {
        id: 'ag_demo_slider',
        title: 'SliderSandbox OpenCV 滑块缺口排障',
        _i18n_title: ['SliderSandbox OpenCV 滑块缺口排障', 'SliderSandbox OpenCV Slider Gap Diagnostics'],
        status: 'done',
        target_url: 'https://auth.slidersandbox.example.com/register',
        llm_profile_id: 'community_deepseek',
        llm_model: 'gpt-5.4-mini',
        llm_reasoning_effort: '',
        model: 'gpt-5.4-mini',
        steps_count: 3,
        input_tokens: 3190,
        output_tokens: 740,
        cache_read_tokens: 2400,
        last_tok_s: 142.1,
        last_ttft_ms: 390,
        last_seq: 5,
        created_at: `${todayStr} 18:30`,
        updated_at: `${todayStr} 18:31`,
        plan_steps: [
          { id: 'q1', title: '读取最近失败日志定位偏移根因', _i18n_title: ['读取最近失败日志定位偏移根因', 'Read recent failure logs to pinpoint offset root cause'], status: 'done' },
          { id: 'q2', title: '校验 Canny 边缘匹配与贝塞尔拖动曲线', _i18n_title: ['校验 Canny 边缘匹配与贝塞尔拖动曲线', 'Verify Canny edge matching & Bezier drag curve'], status: 'done' },
          { id: 'q3', title: '单线程复测 1 号验收通过', _i18n_title: ['单线程复测 1 号验收通过', 'Re-run 1 single-thread test to confirm pass'], status: 'done' },
        ],
        usage: { input_tokens: 3190, output_tokens: 740, total_tokens: 3930, cache_read_tokens: 2400, last_tok_s: 142.1, last_ttft_ms: 390 },
        uploads: [],
        queued_messages: [],
        checkpoints: [],
        messages: [
          {
            id: 'qm1', role: 'user',
            content: '排查 https://auth.slidersandbox.example.com/register 滑块偏移并复测 1 号',
            _i18n_content: [
              '排查 https://auth.slidersandbox.example.com/register 滑块偏移并复测 1 号',
              'Diagnose slider offset on https://auth.slidersandbox.example.com/register and re-run 1 test',
            ],
            ts: `${todayStr} 18:30:10`,
          },
          {
            id: 'qm1_t', role: 'tool', tool_call_id: 'tc_sl_0', tool_name: 'read_failures', status: 'done', ok: true, duration_ms: 210,
            thinking: '先读取最近失败日志，核对滑块背景图宽度与拼图块起始 X 偏移量是否受 DPR 缩放影响。',
            _i18n_thinking: [
              '先读取最近失败日志，核对滑块背景图宽度与拼图块起始 X 偏移量是否受 DPR 缩放影响。',
              'Inspect recent failure logs first to check whether slider background width and initial piece X-offset were skewed by DPR scaling.',
            ],
            tool_args: { site: 'slidersandbox', limit: 5 },
            tool_result: JSON.stringify({ recent_count: 1, last_offset_px: 10, suggested_canny: [100, 200] }, null, 2),
            ts: `${todayStr} 18:30:12`,
          },
          {
            id: 'qm2', role: 'tool', tool_call_id: 'tc_sl_1', tool_name: 'run_adapter_once', status: 'done', ok: true, duration_ms: 13800,
            thinking: '校准 10px 边距偏移与 Canny(100,200) 双通匹配后，单线程复测 1 号确认轨迹一次过盾。',
            _i18n_thinking: [
              '校准 10px 边距偏移与 Canny(100,200) 双通匹配后，单线程复测 1 号确认轨迹一次过盾。',
              'After calibrating the 10px margin offset and Canny(100,200) dual-pass matching, run 1 single-thread test to confirm first-try clearance.',
            ],
            tool_args: { adapter: 'slidersandbox' },
            tool_result: JSON.stringify({ ok: true, predicted_x: 164, score: 0.941, email: 'elena.merc24@example.org' }, null, 2),
            ts: `${todayStr} 18:30:24`,
          },
          {
            id: 'qm3', role: 'assistant', model: 'gpt-5.4-mini',
            metrics: { model: 'gpt-5.4-mini', input_tokens: 3190, output_tokens: 740, cache_read_tokens: 2400, cache_hit_pct: 75, tok_s: 142.1, ttft_ms: 390, latency_ms: 4100 },
            content: '已完成 **SliderSandbox** 离线 OpenCV 双通边缘滑块求解验证，匹配置信度 `0.941`，单号复测一次通过。',
            _i18n_content: [
              '已完成 **SliderSandbox** 离线 OpenCV 双通边缘滑块求解验证，匹配置信度 `0.941`，单号复测一次通过。',
              'Completed **SliderSandbox** offline OpenCV dual-pass Canny slider verification (confidence `0.941`); single-thread re-test passed on the first attempt.',
            ],
            ts: `${todayStr} 18:30:29`,
          },
        ],
        side_questions: [],
        events: [],
      },
    ];
  }
  seedAgentSessions();

  // ==================== LLM Token Usage Analytics & Call Log Mock ====================
  const DEMO_PRICING_RULES = [
    { re: /deepseek/i, tier: 'DeepSeek V3/V4', inP: 0.27, outP: 1.1, crP: 0.027, cwP: 0.27 },
    { re: /gpt-5(?:\.\d+)?-mini/i, tier: 'GPT-5 Mini', inP: 0.25, outP: 2.0, crP: 0.025, cwP: 0.25 },
    { re: /gpt-5/i, tier: 'GPT-5', inP: 1.25, outP: 10.0, crP: 0.125, cwP: 1.25 },
    { re: /claude-opus/i, tier: 'Claude Opus 4', inP: 15.0, outP: 75.0, crP: 1.5, cwP: 18.75 },
    { re: /claude-sonnet/i, tier: 'Claude Sonnet 4', inP: 3.0, outP: 15.0, crP: 0.3, cwP: 3.75 },
    { re: /gemini-2\.5-pro|gemini-3(?:\.\d+)?-pro/i, tier: 'Gemini Pro', inP: 1.25, outP: 10.0, crP: 0.3125, cwP: 1.25 },
    { re: /gemini-2\.5-flash|gemini-3(?:\.\d+)?-flash/i, tier: 'Gemini Flash', inP: 0.15, outP: 0.6, crP: 0.015, cwP: 0.15 },
    { re: /gpt-4o-mini/i, tier: 'GPT-4o Mini', inP: 0.15, outP: 0.6, crP: 0.075, cwP: 0.15 },
  ];

  function splitDemoTokens(inTok, crTok, cwTok, outTok) {
    const i = Math.max(0, Math.floor(Number(inTok) || 0));
    const cr = Math.min(i, Math.max(0, Math.floor(Number(crTok) || 0)));
    const cw = Math.min(Math.max(0, i - cr), Math.max(0, Math.floor(Number(cwTok) || 0)));
    const unc = Math.max(0, i - cr - cw);
    const o = Math.max(0, Math.floor(Number(outTok) || 0));
    return { uncached: unc, cacheRead: cr, cacheWrite: cw, input: unc + cr + cw, output: o, total: unc + cr + cw + o };
  }

  function estimateDemoCost(model, inTok, crTok, cwTok, outTok) {
    const m = String(model || '').trim();
    const sp = splitDemoTokens(inTok, crTok, cwTok, outTok);
    if (/:free\b/i.test(m)) {
      return { cost_usd: 0, no_cache_usd: 0, saved_usd: 0, tier: L('免费模型', 'Free Model'), matched: true };
    }
    const hit = DEMO_PRICING_RULES.find((r) => r.re.test(m));
    if (!hit) {
      return { cost_usd: 0, no_cache_usd: 0, saved_usd: 0, tier: L('未匹配标价', 'Unmatched Pricing'), matched: false };
    }
    const cost = (sp.uncached * hit.inP + sp.cacheRead * hit.crP + sp.cacheWrite * hit.cwP + sp.output * hit.outP) / 1e6;
    const noCache = (sp.input * hit.inP + sp.output * hit.outP) / 1e6;
    const saved = Math.max(0, noCache - cost);
    return { cost_usd: cost, no_cache_usd: noCache, saved_usd: saved, tier: hit.tier, matched: true };
  }

  function calcCacheHitPct(inTok, crTok) {
    if (!inTok || inTok <= 0) return 0;
    return Math.round(Math.min(100, Math.max(0, (crTok / inTok) * 100)) * 10) / 10;
  }

  function emptyUsageAgg() {
    return {
      calls: 0, ok_calls: 0, fail_calls: 0,
      input_tokens: 0, uncached_input_tokens: 0, cache_read_tokens: 0, cache_write_tokens: 0,
      output_tokens: 0, total_tokens: 0,
      latency_ms_sum: 0, ttft_ms_sum: 0, ttft_count: 0, tok_s_sum: 0, tok_s_count: 0,
      estimated_cost_usd: 0, no_cache_cost_usd: 0, cache_saved_usd: 0,
    };
  }

  function accumUsageRow(agg, row, ci) {
    const sp = splitDemoTokens(row.input_tokens, row.cache_read_tokens, row.cache_write_tokens, row.output_tokens);
    agg.calls += Number(row.calls) || 0;
    agg.ok_calls += Number(row.ok_calls) || 0;
    agg.fail_calls += Number(row.fail_calls) || 0;
    agg.input_tokens += sp.input;
    agg.uncached_input_tokens += sp.uncached;
    agg.cache_read_tokens += sp.cacheRead;
    agg.cache_write_tokens += sp.cacheWrite;
    agg.output_tokens += sp.output;
    agg.total_tokens += sp.total;
    agg.latency_ms_sum += Number(row.latency_ms_sum) || 0;
    agg.ttft_ms_sum += Number(row.ttft_ms_sum) || 0;
    agg.ttft_count += Number(row.ttft_count) || 0;
    agg.tok_s_sum += Number(row.tok_s_sum) || 0;
    agg.tok_s_count += Number(row.tok_s_count) || 0;
    agg.estimated_cost_usd += Number(ci.cost_usd) || 0;
    agg.no_cache_cost_usd += Number(ci.no_cache_usd) || 0;
    agg.cache_saved_usd += Number(ci.saved_usd) || 0;
  }

  function finalizeUsageAgg(agg) {
    const calls = Math.floor(agg.calls);
    const okCalls = Math.floor(agg.ok_calls);
    const cost = Number(agg.estimated_cost_usd) || 0;
    const noCache = Number(agg.no_cache_cost_usd) || 0;
    const saved = Number(agg.cache_saved_usd) || 0;
    return {
      calls,
      ok_calls: okCalls,
      fail_calls: Math.floor(agg.fail_calls),
      success_rate: calls > 0 ? Math.round((okCalls / calls) * 1000) / 10 : 0,
      input_tokens: Math.floor(agg.input_tokens),
      uncached_input_tokens: Math.floor(agg.uncached_input_tokens),
      cache_read_tokens: Math.floor(agg.cache_read_tokens),
      cache_write_tokens: Math.floor(agg.cache_write_tokens),
      output_tokens: Math.floor(agg.output_tokens),
      total_tokens: Math.floor(agg.total_tokens),
      cache_hit_pct: calcCacheHitPct(agg.input_tokens, agg.cache_read_tokens),
      avg_latency_ms: calls > 0 ? Math.round((agg.latency_ms_sum / calls) * 10) / 10 : 0,
      avg_ttft_ms: agg.ttft_count > 0 ? Math.round((agg.ttft_ms_sum / agg.ttft_count) * 10) / 10 : 0,
      avg_tok_s: agg.tok_s_count > 0 ? Math.round((agg.tok_s_sum / agg.tok_s_count) * 10) / 10 : 0,
      estimated_cost_usd: Math.round(cost * 10000) / 10000,
      no_cache_cost_usd: Math.round(noCache * 10000) / 10000,
      cache_saved_usd: Math.round(saved * 10000) / 10000,
      cache_savings_pct: noCache > 0 ? Math.round((saved / noCache) * 1000) / 10 : 0,
    };
  }

  function computeHeatmapLevels(values) {
    const pos = values.filter((v) => v > 0).sort((a, b) => a - b);
    if (!pos.length) return values.map(() => 0);
    const q = (p) => pos[Math.min(pos.length - 1, Math.floor((pos.length - 1) * p))];
    const t1 = q(0.25), t2 = q(0.5), t3 = q(0.75);
    return values.map((v) => {
      if (v <= 0) return 0;
      if (v <= t1) return 1;
      if (v <= t2) return 2;
      if (v <= t3) return 3;
      return 4;
    });
  }

  function fmtDateYmd(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function fmtHourKey(d) {
    return `${fmtDateYmd(d)} ${pad2(d.getHours())}`;
  }

  function seedDemoUsage() {
    const now = new Date();
    const rows = [];
    const calls = [];
    const specs = [
      { profile_id: 'community_deepseek', profile_name: '多模型聚合演示通道 (Demo)', format: 'openai', model: 'deepseek-v4.1-flash-1017', session_id: 'ag_demo_acmespeech', baseIn: 148000, hitRatio: 0.93, cwRatio: 0.0, outRatio: 0.022, ttft: 640, tokS: 228 },
      { profile_id: 'community_deepseek', profile_name: '多模型聚合演示通道 (Demo)', format: 'openai', model: 'gpt-5.4-mini', session_id: 'ag_demo_slider', baseIn: 68000, hitRatio: 0.81, cwRatio: 0.0, outRatio: 0.036, ttft: 520, tokS: 168 },
      { profile_id: 'demo_anthropic', profile_name: 'Claude 直连演示通道 (Demo)', format: 'anthropic', model: 'claude-sonnet-4-6', session_id: 'ag_demo_acmespeech', baseIn: 46000, hitRatio: 0.84, cwRatio: 0.05, outRatio: 0.042, ttft: 890, tokS: 116 },
      { profile_id: 'demo_gemini', profile_name: 'Google Gemini 原生演示通道 (Demo)', format: 'gemini', model: 'gemini-2.5-flash', session_id: 'ag_demo_novaapi', baseIn: 32000, hitRatio: 0.68, cwRatio: 0.0, outRatio: 0.031, ttft: 410, tokS: 254 },
    ];

    // Seed 60 days of realistic daily activity (higher density in last 14 days & last 24h)
    for (let daysAgo = 58; daysAgo >= 0; daysAgo -= 1) {
      const wave = ((daysAgo * 7 + 3) % 11);
      if (daysAgo > 13 && wave % 3 === 0) continue; // realistic idle rest days in older weeks
      const slots = daysAgo === 0 ? [0, 1, 2, 4, 6, 9] : daysAgo <= 6 ? [10, 14, 19, 21] : [11, 16, 20];
      for (let sIdx = 0; sIdx < slots.length; sIdx += 1) {
        let dt;
        if (daysAgo === 0) {
          dt = new Date(now.getTime() - slots[sIdx] * 3600 * 1000);
        } else {
          dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, slots[sIdx], 15, 0);
        }
        const sp = specs[(daysAgo + sIdx) % specs.length];
        const factor = daysAgo <= 6 ? (0.75 + ((daysAgo * 5 + sIdx * 3) % 9) * 0.14) : (0.45 + ((daysAgo + sIdx) % 5) * 0.16);
        const callCnt = Math.max(2, Math.round((daysAgo <= 6 ? 7 : 4) * factor));
        const failCnt = ((daysAgo + sIdx) % 13 === 0) ? 1 : 0;
        const okCnt = Math.max(1, callCnt - failCnt);
        const inTok = Math.round(sp.baseIn * factor * (callCnt / 5));
        const crTok = Math.round(inTok * sp.hitRatio);
        const cwTok = Math.round(inTok * sp.cwRatio);
        const outTok = Math.max(420, Math.round(inTok * sp.outRatio));
        const ttftAvg = sp.ttft + ((daysAgo * 17 + sIdx * 29) % 180);
        const tokSAvg = Math.round((sp.tokS + ((daysAgo * 11 + sIdx * 7) % 32) - 14) * 10) / 10;
        const latAvg = Math.round(ttftAvg + ((outTok / Math.max(1, okCnt)) / Math.max(20, tokSAvg)) * 1000);

        rows.push({
          bucket_hour: fmtHourKey(dt),
          profile_id: sp.profile_id,
          profile_name: sp.profile_name,
          model: sp.model,
          session_id: sp.session_id,
          calls: callCnt,
          ok_calls: okCnt,
          fail_calls: failCnt,
          input_tokens: inTok,
          cache_read_tokens: crTok,
          cache_write_tokens: cwTok,
          output_tokens: outTok,
          latency_ms_sum: latAvg * callCnt,
          ttft_ms_sum: ttftAvg * okCnt,
          ttft_count: okCnt,
          tok_s_sum: tokSAvg * okCnt,
          tok_s_count: okCnt,
        });
      }
    }

    // Seed 18 detailed recent call logs for AI 引擎「调用日志」tab &「查看」deep-links
    const samplePrompts = [
      ['探测目标注册页 DOM 表单与人机防护信号并输出选择器映射', 'Probe target signup DOM forms & anti-bot signals and output selector mapping'],
      ['审查 sites/acmespeech.py 的 REST 提 Key 步骤并校验状态码', 'Review REST API Key minting in sites/acmespeech.py and verify HTTP status codes'],
      ['排查 SliderSandbox OpenCV 滑块偏移并复测 1 号验收', 'Diagnose SliderSandbox OpenCV slider offset and re-run 1 test signup'],
      ['从 HAR 抓包提炼注册协议端点与 Token 签发链路', 'Extract signup protocol endpoints and token issuance chain from HAR capture'],
      ['生成高熵真实身份与单线程注册执行计划', 'Generate high-entropy realistic identity and single-thread registration plan'],
    ];
    for (let i = 0; i < 18; i += 1) {
      const sp = specs[i % specs.length];
      const dt = new Date(now.getTime() - (i * 22 + 3) * 60 * 1000);
      const ok = i !== 7;
      const inT = ok ? Math.round((sp.baseIn / 4.2) * (0.8 + (i % 5) * 0.14)) : 1240;
      const crT = ok ? Math.round(inT * sp.hitRatio) : 0;
      const cwT = ok ? Math.round(inT * sp.cwRatio) : 0;
      const outT = ok ? Math.max(180, Math.round(inT * sp.outRatio)) : 0;
      const hitPct = calcCacheHitPct(inT, crT);
      const ttft = sp.ttft + (i % 6) * 45;
      const tokS = ok ? Math.round((sp.tokS + ((i % 4) - 1) * 9.5) * 10) / 10 : 0;
      const lat = ok ? Math.round(ttft + (outT / Math.max(20, tokS)) * 1000) : 1850;
      const cid = `call_demo_${1000 + i}`;
      const tsHms = `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}:${pad2(dt.getSeconds())}`;
      const pPair = samplePrompts[i % samplePrompts.length];
      calls.push({
        id: cid,
        ts: tsHms,
        created_at: `${fmtDateYmd(dt)} ${tsHms}`,
        session_id: sp.session_id,
        profile_id: sp.profile_id,
        profile_name: sp.profile_name,
        format: sp.format,
        model: sp.model,
        ok,
        status: ok ? 'ok' : 'error',
        latency_ms: lat,
        ttft_ms: ttft,
        tok_s: tokS,
        input_tokens: inT,
        output_tokens: outT,
        prompt_tokens: inT,
        completion_tokens: outT,
        total_tokens: inT + outT,
        cache_read_tokens: crT,
        cache_write_tokens: cwT,
        cache_hit_pct: Math.round(hitPct),
        context_tokens: inT,
        error: ok ? '' : 'HTTP 429: Upstream rate limit (演示模拟报错)',
        _i18n_error: ok ? null : ['HTTP 429: Upstream rate limit (演示模拟报错)', 'HTTP 429: Upstream rate limit (Demo simulation)'],
        has_bodies: true,
        _i18n_prompt: pPair,
        _i18n_step: i + 1,
        request_body: {
          model: sp.model,
          stream: true,
          messages: [
            { role: 'system', content: '你是 RegisterHub 自主注册工程师 AI 代理（演示模拟请求体）' },
            { role: 'user', content: pPair[0] },
          ],
        },
        response_body: ok
          ? {
              content: `已完成第 ${i + 1} 步分析与工具校验，输入缓存命中 ${Math.round(hitPct)}%（演示模拟响应体）。`,
              usage: { prompt_tokens: inT, completion_tokens: outT, cache_read_tokens: crT, cache_write_tokens: cwT },
            }
          : { error: { message: 'Upstream rate limit (演示模拟)' } },
      });
    }

    state.usageRows = rows;
    state.llmCalls = calls;
  }

  function viewLlmCall(c) {
    if (!c) return c;
    const { _i18n_error, _i18n_prompt, _i18n_step, _i18n_live_resp, ...rest } = c;
    const prof = state.llmProfiles.find((p) => p.id === rest.profile_id);
    const pname = prof ? viewLlmProfile(prof).name : rest.profile_name;
    let reqBody = rest.request_body;
    if (_i18n_prompt && reqBody) {
      reqBody = {
        ...reqBody,
        messages: [
          {
            role: 'system',
            content: L(
              '你是 RegisterHub 自主注册工程师 AI 代理（演示模拟请求体）',
              'You are the RegisterHub autonomous registration engineer AI Agent (Demo request payload)'
            ),
          },
          { role: 'user', content: L(_i18n_prompt[0], _i18n_prompt[1]) },
        ],
      };
    }
    let respBody = rest.response_body;
    if (_i18n_step != null && respBody) {
      respBody = rest.ok
        ? {
            ...respBody,
            content: L(
              `已完成第 ${_i18n_step} 步分析与工具校验，输入缓存命中 ${rest.cache_hit_pct}%（演示模拟响应体）。`,
              `Completed step ${_i18n_step} analysis and tool check with ${rest.cache_hit_pct}% prompt cache hit (Demo response payload).`
            ),
          }
        : { error: { message: L('Upstream rate limit (演示模拟)', 'Upstream rate limit (Demo simulation)') } };
    } else if (_i18n_live_resp && respBody) {
      respBody = { ...respBody, content: L(_i18n_live_resp[0], _i18n_live_resp[1]) };
    }
    return {
      ...rest,
      profile_name: pname,
      error: _i18n_error ? L(_i18n_error[0], _i18n_error[1]) : rest.error,
      request_body: reqBody,
      response_body: respBody,
    };
  }

  function recordDemoUsageCall({ profileId, model, sessionId, inputTokens, outputTokens, cacheReadTokens, ttftMs, tokS, latencyMs, promptPreview }) {
    const now = new Date();
    const prof = state.llmProfiles.find((p) => p.id === (profileId || state.activeLlmId)) || state.llmProfiles[0];
    const pid = prof?.id || 'community_deepseek';
    const pname = prof ? viewLlmProfile(prof).name : L('多模型聚合演示通道 (Demo)', 'Multi-Model Demo Relay (Demo)');
    const fmt = prof?.format || 'openai';
    const m = model || prof?.model || 'gpt-5.4-mini';
    const inT = Math.max(1, Number(inputTokens) || 1840);
    const outT = Math.max(1, Number(outputTokens) || 460);
    const crT = Math.min(inT, Math.max(0, Number(cacheReadTokens) || 0));
    const ttft = Number(ttftMs) || 380;
    const speed = Number(tokS) || 164.8;
    const lat = Number(latencyMs) || 2600;

    state.usageRows.push({
      bucket_hour: fmtHourKey(now),
      profile_id: pid,
      profile_name: pname,
      model: m,
      session_id: sessionId || '',
      calls: 1,
      ok_calls: 1,
      fail_calls: 0,
      input_tokens: inT,
      cache_read_tokens: crT,
      cache_write_tokens: 0,
      output_tokens: outT,
      latency_ms_sum: lat,
      ttft_ms_sum: ttft,
      ttft_count: 1,
      tok_s_sum: speed,
      tok_s_count: 1,
    });
    const tsHms = nowTime();
    state.llmCalls.unshift({
      id: `call_demo_live_${Date.now()}`,
      ts: tsHms,
      created_at: `${fmtDateYmd(now)} ${tsHms}`,
      session_id: sessionId || '',
      profile_id: pid,
      profile_name: pname,
      format: fmt,
      model: m,
      ok: true,
      status: 'ok',
      latency_ms: lat,
      ttft_ms: ttft,
      tok_s: speed,
      input_tokens: inT,
      output_tokens: outT,
      prompt_tokens: inT,
      completion_tokens: outT,
      total_tokens: inT + outT,
      cache_read_tokens: crT,
      cache_write_tokens: 0,
      cache_hit_pct: Math.round(calcCacheHitPct(inT, crT)),
      context_tokens: inT,
      error: '',
      has_bodies: true,
      _i18n_live_resp: ['演示模拟实时响应已记录至小时用量账本。', 'Simulated live response recorded into hourly usage ledger.'],
      request_body: { model: m, messages: [{ role: 'user', content: String(promptPreview || '').slice(0, 200) }] },
      response_body: { content: L('演示模拟实时响应已记录至小时用量账本。', 'Simulated live response recorded into hourly usage ledger.'), usage: { prompt_tokens: inT, completion_tokens: outT, cache_read_tokens: crT } },
    });
  }

  function queryDemoUsage(searchParams) {
    const rawRk = String(searchParams.get('range') || '7d').trim().toLowerCase();
    const rk = ['24h', '7d', '30d', '90d', 'all'].includes(rawRk) ? rawRk : '7d';
    const rawGran = String(searchParams.get('granularity') || 'auto').trim().toLowerCase();
    const gran = ['auto', 'hour', 'day'].includes(rawGran) ? rawGran : 'auto';
    const pidFilter = String(searchParams.get('profile_id') || '').trim();
    const modelFilter = String(searchParams.get('model') || '').trim();

    const now = new Date();
    const todayYmd = fmtDateYmd(now);
    let sinceHour = '';
    let effGran = 'day';
    if (rk === '24h') {
      const sd = new Date(now.getTime() - 23 * 3600 * 1000);
      sinceHour = fmtHourKey(sd);
      effGran = gran === 'auto' ? 'hour' : gran;
    } else if (rk === '7d') {
      const sd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0);
      sinceHour = fmtHourKey(sd);
      effGran = gran === 'auto' ? 'day' : gran;
    } else if (rk === '30d') {
      const sd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0);
      sinceHour = fmtHourKey(sd);
      effGran = 'day';
    } else if (rk === '90d') {
      const sd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89, 0, 0, 0);
      sinceHour = fmtHourKey(sd);
      effGran = 'day';
    } else {
      sinceHour = '';
      effGran = gran === 'auto' ? 'day' : gran;
    }

    const pmeta = {};
    for (const p of state.llmProfiles) pmeta[p.id] = viewLlmProfile(p);
    const profileOptsMap = new Map();
    const modelOptsSet = new Set();
    let allHourlyTokens = 0;

    for (const r of state.usageRows) {
      allHourlyTokens += (Number(r.input_tokens) || 0) + (Number(r.output_tokens) || 0);
      if (r.profile_id) {
        profileOptsMap.set(r.profile_id, (pmeta[r.profile_id]?.name) || r.profile_name || r.profile_id);
      }
      if (r.model) modelOptsSet.add(r.model);
    }

    const facetRows = state.usageRows.filter((r) => {
      if (pidFilter && (r.profile_id || r.profile_name || 'unknown') !== pidFilter) return false;
      if (modelFilter && r.model !== modelFilter) return false;
      return true;
    });
    const windowRows = facetRows.filter((r) => !sinceHour || r.bucket_hour >= sinceHour);

    const summaryAgg = emptyUsageAgg();
    const todayAgg = emptyUsageAgg();
    const seriesMap = new Map();
    const modelMap = new Map();
    const modelMeta = new Map();
    const profileMap = new Map();
    const profileInfo = new Map();
    const sessionWinMap = new Map();

    const getOrInit = (m, k) => {
      if (!m.has(k)) m.set(k, emptyUsageAgg());
      return m.get(k);
    };

    for (const r of windowRows) {
      const ci = estimateDemoCost(r.model, r.input_tokens, r.cache_read_tokens, r.cache_write_tokens, r.output_tokens);
      accumUsageRow(summaryAgg, r, ci);
      const bday = r.bucket_hour.slice(0, 10);
      if (bday === todayYmd) accumUsageRow(todayAgg, r, ci);
      const bkey = effGran === 'hour' ? r.bucket_hour : bday;
      accumUsageRow(getOrInit(seriesMap, bkey), r, ci);
      accumUsageRow(getOrInit(modelMap, r.model), r, ci);
      if (!modelMeta.has(r.model)) modelMeta.set(r.model, { pricing_tier: ci.tier, pricing_matched: ci.matched });

      const pkey = r.profile_id || r.profile_name || 'unknown';
      accumUsageRow(getOrInit(profileMap, pkey), r, ci);
      if (!profileInfo.has(pkey)) {
        const pm = pmeta[pkey] || {};
        profileInfo.set(pkey, {
          profile_id: r.profile_id || '',
          profile_name: pm.name || r.profile_name || pkey,
          format: pm.format || 'openai',
          base_url: pm.base_url || '',
          icon_url: pm.icon_url || '',
          models: new Set(),
        });
      }
      profileInfo.get(pkey).models.add(r.model);
      if (r.session_id) accumUsageRow(getOrInit(sessionWinMap, r.session_id), r, ci);
    }

    const seriesOut = [];
    if (effGran === 'hour') {
      const hCount = rk === '24h' ? 24 : rk === '7d' ? 168 : 48;
      const startH = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - (hCount - 1), 0, 0);
      for (let i = 0; i < hCount; i += 1) {
        const cur = new Date(startH.getTime() + i * 3600 * 1000);
        const key = fmtHourKey(cur);
        const lbl = rk === '24h' ? `${pad2(cur.getHours())}:00` : `${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())} ${pad2(cur.getHours())}:00`;
        seriesOut.push({ bucket: key, label: lbl, ...finalizeUsageAgg(seriesMap.get(key) || emptyUsageAgg()) });
      }
    } else {
      let dCount = 7;
      if (rk === '30d') dCount = 30;
      else if (rk === '90d') dCount = 90;
      else if (rk === '24h') dCount = 2;
      else if (rk === 'all') dCount = 60;
      for (let i = dCount - 1; i >= 0; i -= 1) {
        const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = fmtDateYmd(cur);
        const lbl = `${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())}`;
        seriesOut.push({ bucket: key, label: lbl, ...finalizeUsageAgg(seriesMap.get(key) || emptyUsageAgg()) });
      }
    }

    const heatmapMode = rk === '24h' ? 'hourly' : 'daily';
    const heatmapCells = [];
    if (heatmapMode === 'hourly') {
      const startH = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - 23, 0, 0);
      const cut = fmtHourKey(startH);
      const hmMap = new Map();
      for (const r of facetRows) {
        if (r.bucket_hour >= cut) {
          const ci = estimateDemoCost(r.model, r.input_tokens, r.cache_read_tokens, r.cache_write_tokens, r.output_tokens);
          accumUsageRow(getOrInit(hmMap, r.bucket_hour), r, ci);
        }
      }
      for (let i = 0; i < 24; i += 1) {
        const cur = new Date(startH.getTime() + i * 3600 * 1000);
        const hk = fmtHourKey(cur);
        const fin = finalizeUsageAgg(hmMap.get(hk) || emptyUsageAgg());
        heatmapCells.push({
          key: hk,
          date: `${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())} ${pad2(cur.getHours())}:00`,
          short_label: pad2(cur.getHours()),
          total_tokens: fin.total_tokens,
          calls: fin.calls,
          cache_hit_pct: fin.cache_hit_pct,
          estimated_cost_usd: fin.estimated_cost_usd,
        });
      }
    } else {
      const daysN = 84;
      const startD = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (daysN - 1));
      const cutDay = fmtDateYmd(startD);
      const hmMap = new Map();
      for (const r of facetRows) {
        const bd = r.bucket_hour.slice(0, 10);
        if (bd >= cutDay) {
          const ci = estimateDemoCost(r.model, r.input_tokens, r.cache_read_tokens, r.cache_write_tokens, r.output_tokens);
          accumUsageRow(getOrInit(hmMap, bd), r, ci);
        }
      }
      for (let i = 0; i < daysN; i += 1) {
        const cur = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate() + i);
        const dk = fmtDateYmd(cur);
        const fin = finalizeUsageAgg(hmMap.get(dk) || emptyUsageAgg());
        heatmapCells.push({
          key: dk,
          date: dk,
          short_label: `${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())}`,
          weekday: (cur.getDay() + 6) % 7,
          total_tokens: fin.total_tokens,
          calls: fin.calls,
          cache_hit_pct: fin.cache_hit_pct,
          estimated_cost_usd: fin.estimated_cost_usd,
        });
      }
    }
    const levels = computeHeatmapLevels(heatmapCells.map((c) => c.total_tokens));
    heatmapCells.forEach((c, idx) => { c.level = levels[idx]; });

    const summaryFin = finalizeUsageAgg(summaryAgg);
    const todayFin = finalizeUsageAgg(todayAgg);
    const grandTok = Math.max(1, summaryFin.total_tokens);

    const byModel = Array.from(modelMap.entries()).map(([mname, agg]) => {
      const fin = finalizeUsageAgg(agg);
      const mm = modelMeta.get(mname) || {};
      return {
        model: mname,
        share_pct: summaryFin.total_tokens > 0 ? Math.round((fin.total_tokens / grandTok) * 1000) / 10 : 0,
        pricing_tier: mm.pricing_tier || L('未知', 'Unknown'),
        pricing_matched: Boolean(mm.pricing_matched),
        ...fin,
      };
    }).sort((a, b) => (b.total_tokens - a.total_tokens) || (b.calls - a.calls));

    const byProfile = Array.from(profileMap.entries()).map(([pkey, agg]) => {
      const fin = finalizeUsageAgg(agg);
      const pi = profileInfo.get(pkey) || {};
      return {
        profile_key: pkey,
        profile_id: pi.profile_id || '',
        profile_name: pi.profile_name || pkey,
        format: pi.format || 'openai',
        base_url: pi.base_url || '',
        icon_url: pi.icon_url || '',
        models_count: pi.models ? pi.models.size : 0,
        share_pct: summaryFin.total_tokens > 0 ? Math.round((fin.total_tokens / grandTok) * 1000) / 10 : 0,
        ...fin,
      };
    }).sort((a, b) => (b.total_tokens - a.total_tokens) || (b.calls - a.calls));

    const bySession = [];
    const seenSids = new Set();
    let ltIn = 0, ltOut = 0, ltCr = 0, ltCw = 0, ltCost = 0, ltSaved = 0;

    for (const s of state.agentSessions) {
      const winAgg = sessionWinMap.get(s.id);
      if (pidFilter && !winAgg && s.llm_profile_id !== pidFilter) continue;
      if (modelFilter && !winAgg && (s.model || s.llm_model) !== modelFilter) continue;
      seenSids.add(s.id);
      const winFin = winAgg ? finalizeUsageAgg(winAgg) : null;
      const baseIn = Math.max(Number(s.input_tokens) || 0, winFin ? winFin.input_tokens : 0);
      const baseCr = Math.max(Number(s.cache_read_tokens) || 0, winFin ? winFin.cache_read_tokens : 0);
      const baseCw = winFin ? winFin.cache_write_tokens : 0;
      const baseOut = Math.max(Number(s.output_tokens) || 0, winFin ? winFin.output_tokens : 0);
      const sp = splitDemoTokens(baseIn, baseCr, baseCw, baseOut);
      const sModel = s.model || s.llm_model || 'deepseek-v4.1-flash-1017';
      const sCost = estimateDemoCost(sModel, sp.input, sp.cacheRead, sp.cacheWrite, sp.output);
      ltIn += sp.input; ltOut += sp.output; ltCr += sp.cacheRead; ltCw += sp.cacheWrite;
      ltCost += sCost.cost_usd; ltSaved += sCost.saved_usd;
      bySession.push({
        session_id: s.id,
        title: viewAgentSession(s).title || L('未命名会话', 'Untitled Session'),
        status: s.status || 'done',
        target_url: s.target_url || '',
        model: sModel,
        steps_count: Math.max(Number(s.steps_count) || 0, winFin ? winFin.calls : 0),
        updated_at: s.updated_at || '',
        created_at: s.created_at || '',
        input_tokens: sp.input,
        uncached_input_tokens: sp.uncached,
        cache_read_tokens: sp.cacheRead,
        cache_write_tokens: sp.cacheWrite,
        output_tokens: sp.output,
        total_tokens: sp.total,
        cache_hit_pct: calcCacheHitPct(sp.input, sp.cacheRead),
        estimated_cost_usd: Math.round(sCost.cost_usd * 10000) / 10000,
        cache_saved_usd: Math.round(sCost.saved_usd * 10000) / 10000,
        window_calls: winFin ? winFin.calls : 0,
        window_total_tokens: winFin ? winFin.total_tokens : 0,
        has_pruned_history: false,
      });
    }
    for (const [sid, agg] of sessionWinMap.entries()) {
      if (seenSids.has(sid)) continue;
      const fin = finalizeUsageAgg(agg);
      ltIn += fin.input_tokens; ltOut += fin.output_tokens; ltCr += fin.cache_read_tokens; ltCw += fin.cache_write_tokens;
      ltCost += fin.estimated_cost_usd; ltSaved += fin.cache_saved_usd;
      bySession.push({
        session_id: sid,
        title: sid === 'ag_demo_novaapi' ? L('NovaAPI Turnstile 协议试跑 (归档)', 'NovaAPI Turnstile Protocol Run (Archived)') : L(`已归档会话 (${sid.slice(-6)})`, `Archived Session (${sid.slice(-6)})`),
        status: 'archived',
        target_url: sid === 'ag_demo_novaapi' ? 'https://portal.nova-api.example.com/signup' : '',
        model: 'gemini-2.5-flash',
        steps_count: fin.calls,
        updated_at: todayYmd,
        created_at: todayYmd,
        input_tokens: fin.input_tokens,
        uncached_input_tokens: fin.uncached_input_tokens,
        cache_read_tokens: fin.cache_read_tokens,
        cache_write_tokens: fin.cache_write_tokens,
        output_tokens: fin.output_tokens,
        total_tokens: fin.total_tokens,
        cache_hit_pct: fin.cache_hit_pct,
        estimated_cost_usd: fin.estimated_cost_usd,
        cache_saved_usd: fin.cache_saved_usd,
        window_calls: fin.calls,
        window_total_tokens: fin.total_tokens,
        has_pruned_history: false,
      });
    }
    bySession.sort((a, b) => (b.total_tokens - a.total_tokens) || (b.window_total_tokens - a.window_total_tokens));

    return {
      range: rk,
      granularity: effGran,
      generated_at: nowDateTime(),
      summary: {
        ...summaryFin,
        today_tokens: todayFin.total_tokens,
        today_calls: todayFin.calls,
        today_cost_usd: todayFin.estimated_cost_usd,
        models_count: byModel.length,
        profiles_count: byProfile.length,
        sessions_count: bySession.length,
      },
      session_lifetime: {
        sessions_count: bySession.length,
        input_tokens: ltIn,
        output_tokens: ltOut,
        cache_read_tokens: ltCr,
        cache_write_tokens: ltCw,
        total_tokens: ltIn + ltOut,
        cache_hit_pct: calcCacheHitPct(ltIn, ltCr),
        estimated_cost_usd: Math.round(ltCost * 10000) / 10000,
        cache_saved_usd: Math.round(ltSaved * 10000) / 10000,
        has_older_pruned: Boolean(!pidFilter && !modelFilter && (ltIn + ltOut) > allHourlyTokens * 1.05),
      },
      series: seriesOut,
      heatmap: { mode: heatmapMode, cells: heatmapCells },
      by_model: byModel,
      by_profile: byProfile,
      by_session: bySession.slice(0, 25),
      filters: {
        profiles: Array.from(profileOptsMap.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)),
        models: Array.from(modelOptsSet).sort((a, b) => a.localeCompare(b)),
      },
      pricing_note: L(
        '费用按各模型公开标价参考估算（免费模型计 $0，中转/自建渠道请以实际账单为准 · 演示模拟数据）',
        'Estimated from public model list pricing ($0 for free models; check actual billing for relays/self-hosted endpoints · Demo data)'
      ),
    };
  }

  function getDemoDashboardLlmKpi() {
    const rep = queryDemoUsage(new URLSearchParams('range=7d'));
    return {
      llm_tokens_7d: rep.summary.total_tokens,
      llm_tokens_today: rep.summary.today_tokens,
      llm_cache_hit_pct: rep.summary.cache_hit_pct,
      llm_calls_7d: rep.summary.calls,
      llm_cost_7d_usd: rep.summary.estimated_cost_usd,
      llm_saved_7d_usd: rep.summary.cache_saved_usd,
    };
  }

  seedDemoUsage();

  function jobSummary(j) {
    return {
      id: j.id,
      project: j.project,
      adapter: j.adapter,
      status: j.status,
      pid: j.pid,
      concurrency: 1,
      count: j.count,
      returncode: j.returncode,
      started_at: j.started_at,
      duration_s: j.duration_s,
      log_lines: j.logs.length,
    };
  }

  function agentSummary(s) {
    const title = s._i18n_title ? L(s._i18n_title[0], s._i18n_title[1]) : s.title;
    return {
      id: s.id,
      title,
      pinned: Boolean(s.pinned),
      archived: Boolean(s.archived),
      permission_mode: s.permission_mode === 'full_access' ? 'full_access' : 'standard',
      live_activity: s.live_activity || '',
      live_tool_started_at: s.live_tool_started_at || 0,
      pending_approval_tool: s.pending_approval_tool || '',
      tags: Array.isArray(s.tags) ? [...s.tags] : [],
      status: s.status,
      target_url: s.target_url,
      llm_profile_id: s.llm_profile_id,
      llm_model: s.llm_model,
      llm_reasoning_effort: s.llm_reasoning_effort || '',
      model: s.model,
      steps_count: s.steps_count,
      message_count: s.messages.length,
      queued_count: Array.isArray(s.queued_messages) ? s.queued_messages.length : 0,
      side_question_queue: (state.btwQueues.get(s.id) || []).slice(),
      input_tokens: s.input_tokens,
      output_tokens: s.output_tokens,
      cache_read_tokens: s.cache_read_tokens || 0,
      last_tok_s: s.last_tok_s || 0,
      last_ttft_ms: s.last_ttft_ms || 0,
      last_seq: s.last_seq,
      created_at: s.created_at,
      updated_at: s.updated_at,
    };
  }

  // ==================== Fake EventSource for Live Job & Agent SSE ====================
  class MockEventSource {
    constructor(url) {
      this.url = String(url);
      this.readyState = 0;
      this.onopen = null;
      this.onmessage = null;
      this.onerror = null;
      this._listeners = {};
      this._closed = false;

      const parsed = extractApiPath(this.url);
      if (!parsed) {
        if (ORIGINAL_EVENTSOURCE) return new ORIGINAL_EVENTSOURCE(url);
        this.readyState = 2;
        return;
      }
      const mJob = parsed.path.match(/^\/api\/jobs\/([^/]+)\/stream$/);
      const mAgent = parsed.path.match(/^\/api\/agent\/sessions\/([^/]+)\/stream$/);
      const isOverview = parsed.path === '/api/agent/sessions/events';

      setTimeout(() => {
        if (this._closed) return;
        this.readyState = 1;
        this._emit('open', {});
        if (mJob) this._attachJob(decodeURIComponent(mJob[1]));
        else if (isOverview) this._attachOverview();
        else if (mAgent) this._attachAgent(decodeURIComponent(mAgent[1]));
        else this._emit('error', {});
      }, 25);
    }
    addEventListener(type, fn) {
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(fn);
    }
    removeEventListener(type, fn) {
      if (!this._listeners[type]) return;
      this._listeners[type] = this._listeners[type].filter((x) => x !== fn);
    }
    _emit(type, ev) {
      if (this._closed) return;
      const h = this[`on${type}`];
      if (typeof h === 'function') h.call(this, ev);
      for (const fn of this._listeners[type] || []) fn.call(this, ev);
    }
    pushData(obj) {
      if (this._closed) return;
      const evObj = { data: JSON.stringify(obj), lastEventId: obj.seq != null ? String(obj.seq) : '' };
      this._emit('message', evObj);
    }
    close() {
      this._closed = true;
      this.readyState = 2;
      if (this._cleanup) { this._cleanup(); this._cleanup = null; }
    }
    _attachJob(jid) {
      const job = state.jobs.find((x) => x.id === jid);
      if (!job) { this._emit('error', {}); return; }
      for (const l of job.logs) this.pushData({ type: 'log', ...viewJobLog(l) });
      if (job.status !== 'running') {
        this.pushData({ type: 'status', status: job.status, returncode: job.returncode });
        return;
      }
      if (!state.jobSubscribers.has(jid)) state.jobSubscribers.set(jid, new Set());
      const set = state.jobSubscribers.get(jid);
      set.add(this);
      this._cleanup = () => set.delete(this);
    }
    _attachOverview() {
      this.pushData({ type: 'connected', ts: Date.now() });
      state.overviewSubscribers.add(this);
      this._cleanup = () => state.overviewSubscribers.delete(this);
    }
    _attachAgent(sid) {
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) { this._emit('error', {}); return; }
      this.pushData({ type: 'connected', seq: sess.last_seq });
      if (!state.agentSubscribers.has(sid)) state.agentSubscribers.set(sid, new Set());
      const set = state.agentSubscribers.get(sid);
      set.add(this);
      this._cleanup = () => set.delete(this);
    }
  }
  window.EventSource = MockEventSource;

  // ==================== Simulated Single-Thread Runner ====================
  function broadcastJob(jid, payload) {
    const subs = state.jobSubscribers.get(jid);
    if (!subs) return;
    for (const es of Array.from(subs)) es.pushData(payload);
  }

  function startSimulatedJob({ project, site, adapter, count = 1 }) {
    if (state.activeJobId) {
      return {
        ok: false,
        error: L(`单线程模式已有运行中任务 (${state.activeJobId})`, `Single-thread mode already has a running job (${state.activeJobId})`),
      };
    }
    const name = String(project || site || adapter || 'demo').trim();
    const targetAd = state.adapters.find((a) => a.name === name) || state.adapters[0];
    const adName = targetAd ? targetAd.name : name;
    const runs = Math.max(1, Math.min(20, Number(count) || 1));
    const jid = `job_demo_${state.jobSeq++}`;
    const startMs = Date.now();
    const job = {
      id: jid, project: adName, adapter: adName, status: 'running', pid: randInt(12000, 46000),
      concurrency: 1, count: runs, returncode: null, started_at: nowDateTime(), duration_s: 0, logs: [],
    };
    state.jobs.unshift(job);
    state.activeJobId = jid;

    const pushLog = (zhText, enText, level = 'info') => {
      const entry = { ts: nowTime(), level, text: L(zhText, enText), _i18n_text: [zhText, enText] };
      job.logs.push(entry);
      broadcastJob(jid, { type: 'log', ...viewJobLog(entry) });
    };

    const keyPrefixMap = { acmespeech: 'ac_demo_', novaapi: 'sk-nv-demo-', studio_oauth: 'st_demo_' };
    const steps = [
      {
        delay: 160, level: 'info',
        zh: `[Demo] 启动单线程模拟试跑 · adapter=${adName} · count=${runs} · -c 1`,
        en: `[Demo] Starting single-thread simulated run · adapter=${adName} · count=${runs} · -c 1`,
      },
      {
        delay: 540, level: 'info',
        zh: '[Stealth] 注入原生 Chrome 自洽内核 (patchright 零 Runtime.enable)',
        en: '[Stealth] Injecting native Chrome stealth engine (Patchright zero Runtime.enable)',
      },
    ];
    let t = 960;
    for (let i = 0; i < runs; i += 1) {
      const p = generateProfile('US');
      const pwd = makePassword(14);
      const pfx = keyPrefixMap[adName];
      const key = pfx ? `${pfx}${randHex(32)}` : '';
      const acc = {
        id: `acc_${Date.now()}_${i}`, project: adName, email: p.email, password: pwd,
        credential: key, has_key: Boolean(key), kind: key ? 'API Key' : '普通账号', ip: '198.51.100.42', created_at: nowDateTime().slice(0, 16),
      };
      steps.push({
        delay: t, level: 'info',
        zh: `[#${i + 1}/${runs}] 生成多国高熵人设: ${p.full_name} <${p.email}>`,
        en: `[#${i + 1}/${runs}] Generated high-entropy persona: ${p.full_name} <${p.email}>`,
      });
      t += 480;
      steps.push({
        delay: t, level: 'info',
        zh: `[#${i + 1}/${runs}] 打开 ${targetAd?.target_url || 'embedded'}，拟人键入表单并通过校验`,
        en: `[#${i + 1}/${runs}] Opening ${targetAd?.target_url || 'embedded'}, typing form inputs & clearing verification`,
      });
      t += 520;
      steps.push({
        delay: t, level: 'ok',
        zh: key ? `[OK] [#${i + 1}/${runs}] 模拟成号并落盘: ${p.email} (Key: ${maskKey(key)})` : `[OK] [#${i + 1}/${runs}] 模拟成号并落盘: ${p.email}`,
        en: key ? `[OK] [#${i + 1}/${runs}] Simulated signup saved: ${p.email} (Key: ${maskKey(key)})` : `[OK] [#${i + 1}/${runs}] Simulated signup saved: ${p.email}`,
        addAcc: acc,
      });
      t += 320;
    }

    state.jobTimers = [];
    for (const s of steps) {
      state.jobTimers.push(setTimeout(() => {
        if (job.status !== 'running') return;
        pushLog(s.zh, s.en, s.level);
        if (s.addAcc) {
          state.accounts.unshift(s.addAcc);
          const lastBar = state.dailyTrend[state.dailyTrend.length - 1];
          if (lastBar) lastBar.success += 1;
        }
      }, s.delay));
    }
    state.jobTimers.push(setTimeout(() => {
      if (job.status !== 'running') return;
      job.status = 'done';
      job.returncode = 0;
      job.duration_s = Number(((Date.now() - startMs) / 1000).toFixed(1));
      state.activeJobId = '';
      pushLog(
        `[Demo] 单站试跑模拟完成 · 新增 ${runs} 条模拟账号（纯前端演示）`,
        `[Demo] Simulated run complete · Added ${runs} demo account(s) (frontend demo)`,
        'ok'
      );
      broadcastJob(jid, { type: 'status', status: 'done', returncode: 0 });
    }, t + 260));

    return { ok: true, job: jobSummary(job) };
  }

  function stopSimulatedJob(jid) {
    const job = state.jobs.find((x) => x.id === jid);
    if (!job) return { ok: false, error: 'Job not found' };
    state.jobTimers.forEach(clearTimeout);
    state.jobTimers = [];
    if (job.status === 'running') {
      job.status = 'stopped';
      job.returncode = -15;
      state.activeJobId = '';
      const zh = '[Demo] 已手动停止当前模拟任务';
      const en = '[Demo] Stopped current simulated job manually';
      const entry = { ts: nowTime(), level: 'warn', text: L(zh, en), _i18n_text: [zh, en] };
      job.logs.push(entry);
      broadcastJob(jid, { type: 'log', ...viewJobLog(entry) });
      broadcastJob(jid, { type: 'status', status: 'stopped', returncode: -15 });
    }
    return { ok: true, status: job.status };
  }

  // ==================== Simulated Live-Streaming Markdown AI Agent ====================
  function broadcastOverview(kind, sess) {
    if (!state.overviewSubscribers || state.overviewSubscribers.size === 0) return;
    const payload = sess
      ? { type: kind === 'session_deleted' ? 'session_deleted' : 'session_update', kind, session_id: sess.id, session: agentSummary(sess), ts: Date.now() }
      : { type: kind, ts: Date.now() };
    for (const es of Array.from(state.overviewSubscribers)) es.pushData(payload);
  }

  function pushAgentEvent(sess, ev) {
    const payload = { ...ev, seq: ++sess.last_seq, ts: ev.ts || nowDateTime() };
    sess.events.push(payload);
    sess.updated_at = nowDateTime().slice(0, 16);
    const subs = state.agentSubscribers.get(sess.id);
    if (subs) for (const es of Array.from(subs)) es.pushData(payload);
    broadcastOverview(ev.type || 'session_update', sess);
    return payload;
  }

  function startQueuedSideQuestion(sess) {
    const sid = sess.id;
    const queue = state.btwQueues.get(sid);
    if (!queue?.length || state.sideQuestionStreams.has(sid)) return;
    const item = queue.shift();
    const clear_gen = sess.side_clear_gen || 0;
    pushAgentEvent(sess, { type: 'side_question_queue', queue: queue.slice(), clear_gen });
    pushAgentEvent(sess, { type: 'side_question_status', running: true, item_id: item.id, question: item.question, clear_gen });
    const timer = setTimeout(async () => {
      const response = await handleApi('POST', '/api/agent/sessions/' + encodeURIComponent(sid) + '/side-question', new URLSearchParams(), item);
      const result = await response.json();
      if (state.sideQuestionStreams.get(sid) !== cancel) return;
      state.sideQuestionStreams.delete(sid);
      if (result.ok) pushAgentEvent(sess, { type: 'side_question', item: result.item, clear_gen });
      pushAgentEvent(sess, { type: 'side_question_status', running: false, clear_gen });
      startQueuedSideQuestion(sess);
    }, 350);
    function cancel() {
      clearTimeout(timer);
      state.sideQuestionStreams.delete(sid);
      pushAgentEvent(sess, { type: 'side_question_status', running: false, clear_gen });
    }
    state.sideQuestionStreams.set(sid, cancel);
  }

  function startSimulatedAgentTurn(sess, content, targetUrl, images = []) {
    const msgImages = Array.isArray(images) ? images.map((im) => ({ ...im })) : [];
    const hasImages = msgImages.length > 0;
    const firstImg = msgImages[0] || null;
    const imgNamesZh = msgImages.map((im) => im.name).join('、');
    const imgNamesEn = msgImages.map((im) => im.name).join(', ');
    if (targetUrl) sess.target_url = targetUrl;
    const urlDisplay = sess.target_url || 'https://example.com/signup';
    let slug = 'demo_site';
    try { slug = new URL(urlDisplay).hostname.replace(/^www\./, '').split('.')[0].replace(/[^a-zA-Z0-9_]/g, '_') || 'demo_site'; } catch {}
    if (!sess.title || sess.title.startsWith('新注册任务会话') || sess.title.startsWith('New Signup Session')) {
      if (targetUrl) {
        sess._i18n_title = [`${slug} 自主注册分析`, `${slug} Autonomous Signup Analysis`];
        sess.title = L(sess._i18n_title[0], sess._i18n_title[1]);
      } else if (content) {
        delete sess._i18n_title;
        sess.title = content.slice(0, 26);
      } else if (hasImages) {
        const imgTag = String(firstImg?.name || 'image').slice(0, 20);
        sess._i18n_title = [`多模态识图 · ${imgTag}`, `Vision Analysis · ${imgTag}`];
        sess.title = L(sess._i18n_title[0], sess._i18n_title[1]);
      }
    }

    sess.status = 'running';
    state.activeAgentSid = sess.id;

    const userMsg = {
      id: `m_u_${Date.now()}`,
      role: 'user',
      content,
      ...(hasImages ? { images: msgImages } : {}),
      ts: nowDateTime(),
    };
    sess.messages.push(userMsg);
    pushAgentEvent(sess, { type: 'status', status: 'running' });
    pushAgentEvent(sess, {
      type: 'user_msg',
      message: userMsg,
      content,
      ...(hasImages ? { images: msgImages } : {}),
    });

    const planSteps = hasImages
      ? [
          [`调用 view_image 读取截图 ${firstImg.name} 识别页面特征`, `Inspect ${firstImg.name} via view_image for UI & signals`],
          ['探测目标注册页 DOM 表单与防护信号', 'Probe target signup DOM forms & anti-bot signals'],
          [`生成并校验 sites/${slug}.py 适配器骨架`, `Generate & validate sites/${slug}.py adapter skeleton`],
          ['输出结合截图的结构化验收结论', 'Stream structured multimodal verification summary'],
        ]
      : [
          ['探测目标注册页 DOM 表单与防护信号', 'Probe target signup DOM forms & anti-bot signals'],
          [`生成并校验 sites/${slug}.py 适配器骨架`, `Generate & validate sites/${slug}.py adapter skeleton`],
          ['单线程安全试跑 1 号验收产物', 'Run 1 safe single-thread test to verify output'],
          ['输出流式结构化验收结论', 'Stream structured verification summary'],
        ];
    const makePlan = (doneCnt, runIdx) => planSteps.map(([zh, en], i) => ({
      id: `p_${i}`, title: L(zh, en), _i18n_title: [zh, en], status: i < doneCnt ? 'done' : i === runIdx ? 'running' : 'pending',
    }));

    const cidImg = `tc_v_${randHex(4)}`;
    const cid1 = `tc_p_${randHex(4)}`;
    const cid2 = `tc_r_${randHex(4)}`;
    const schedule = (ms, fn) => {
      state.agentTimers.push(setTimeout(() => { if (sess.status === 'running') fn(); }, ms));
    };
    state.agentTimers.forEach(clearTimeout);
    state.agentTimers = [];

    const promptSnippetZh = content ? `「${content.slice(0, 40)}」` : `上传的 ${msgImages.length} 张截图（${imgNamesZh}）`;
    const promptSnippetEn = content ? `"${content.slice(0, 40)}"` : `${msgImages.length} uploaded image(s) (${imgNamesEn})`;
    const thinkImgZh = `已收到 ${msgImages.length} 张图片附件（${imgNamesZh}），先调用只读看图工具 view_image 核对截图中的表单字段、弹窗提示与防护特征。`;
    const thinkImgEn = `Received ${msgImages.length} image attachment(s) (${imgNamesEn}); calling read-only view_image first to inspect form fields, alerts, and anti-bot cues.`;
    const think1Zh = `正在分析目标指令${promptSnippetZh}，${hasImages ? '结合截图观察结果' : ''}调用 probe_url 探测 ${urlDisplay} 的表单选择器与防护特征。`;
    const think1En = `Analyzing ${promptSnippetEn}; ${hasImages ? 'combining screenshot findings, ' : ''}calling probe_url to inspect form selectors and anti-bot signals on ${urlDisplay}.`;
    const think2Zh = `已确认 ${urlDisplay} 表单结构与快通道策略，直接单线程调用 run_adapter_once 验证成号与示例 Key 产出。`;
    const think2En = `Confirmed form structure and fast-lane strategy for ${urlDisplay}; running run_adapter_once in single-thread mode to verify signup and sample Key output.`;

    const startProbeStep = () => {
      const tm = {
        id: `m_t_${cid1}`, role: 'tool', tool_call_id: cid1, tool_name: 'probe_url',
        tool_args: { url: urlDisplay }, thinking: L(think1Zh, think1En), _i18n_thinking: [think1Zh, think1En],
        status: 'running', ts: nowDateTime(),
      };
      sess.messages.push(tm);
      pushAgentEvent(sess, { type: 'tool_start', call_id: cid1, tool_call_id: cid1, tool_name: 'probe_url', name: 'probe_url', args: tm.tool_args, thinking: L(think1Zh, think1En) });
    };

    // 1. Live thinking delta + Plan + Optional view_image + Tool 1 (thinking folded inside tool pack)
    if (hasImages) {
      schedule(140, () => {
        sess.plan_steps = makePlan(0, 0);
        const viewSteps = sess.plan_steps.map(viewAgentPlanStep);
        pushAgentEvent(sess, { type: 'plan', plan_steps: viewSteps, steps: viewSteps });
        pushAgentEvent(sess, { type: 'thinking_delta', delta: L(thinkImgZh, thinkImgEn) });
      });
      schedule(420, () => {
        const tmImg = {
          id: `m_t_${cidImg}`, role: 'tool', tool_call_id: cidImg, tool_name: 'view_image',
          tool_args: { path: firstImg.subpath || `uploads/${firstImg.name}`, detail: firstImg.detail || 'auto' },
          thinking: L(thinkImgZh, thinkImgEn), _i18n_thinking: [thinkImgZh, thinkImgEn],
          status: 'running', ts: nowDateTime(),
        };
        sess.messages.push(tmImg);
        pushAgentEvent(sess, { type: 'tool_start', call_id: cidImg, tool_call_id: cidImg, tool_name: 'view_image', name: 'view_image', args: tmImg.tool_args, thinking: L(thinkImgZh, thinkImgEn) });
      });
      schedule(900, () => {
        const viewResObj = {
          ok: true,
          path: firstImg.subpath || `uploads/${firstImg.name}`,
          name: firstImg.name,
          mime: firstImg.mime || 'image/png',
          size_bytes: firstImg.size_bytes || 0,
          screenshot_url: firstImg.url || buildDemoSessionFileUrl(sess.id, firstImg.subpath || `uploads/${firstImg.name}`),
          url: firstImg.url || buildDemoSessionFileUrl(sess.id, firstImg.subpath || `uploads/${firstImg.name}`),
          note: L('图片已安全加载并注入本轮视觉观察上下文（纯前端演示）。', 'Image loaded safely into current turn vision context (frontend demo).'),
        };
        const viewResStr = JSON.stringify(viewResObj, null, 2);
        const tmImg = sess.messages.find((m) => m.tool_call_id === cidImg);
        if (tmImg) {
          tmImg.status = 'done';
          tmImg.ok = true;
          tmImg.duration_ms = 460;
          tmImg.screenshot_url = viewResObj.screenshot_url;
          tmImg.tool_result = viewResStr;
        }
        pushAgentEvent(sess, {
          type: 'tool_end', call_id: cidImg, tool_call_id: cidImg, tool_name: 'view_image', name: 'view_image',
          ok: true, status: 'done', duration_ms: 460, thinking: L(thinkImgZh, thinkImgEn),
          screenshot_url: viewResObj.screenshot_url, result: viewResStr, output: viewResStr,
        });
        sess.plan_steps = makePlan(1, 1);
        const viewSteps = sess.plan_steps.map(viewAgentPlanStep);
        pushAgentEvent(sess, { type: 'plan', plan_steps: viewSteps, steps: viewSteps });
        pushAgentEvent(sess, { type: 'thinking_delta', delta: L(think1Zh, think1En) });
        startProbeStep();
      });
    } else {
      schedule(140, () => {
        sess.plan_steps = makePlan(0, 0);
        const viewSteps = sess.plan_steps.map(viewAgentPlanStep);
        pushAgentEvent(sess, { type: 'plan', plan_steps: viewSteps, steps: viewSteps });
        pushAgentEvent(sess, { type: 'thinking_delta', delta: L(think1Zh, think1En) });
      });
      schedule(520, startProbeStep);
    }

    const tProbeEnd = hasImages ? 1520 : 1180;
    const tRunEnd = hasImages ? 2220 : 1920;

    schedule(tProbeEnd, () => {
      const resObj = {
        url: urlDisplay,
        detected_count: 4,
        signals: ['SPA Controlled Form', 'Email OTP Flow'],
        captcha_visibility: {},
        route_advice: { lane: 'fast', captcha_policy: 'none', summary: '快通道（低阻常规站）：可直接抓取注册接口并复用标准协议底座快速验证。', pre_checks: [] },
        selectors: { email: 'input[type="email"]', password: 'input[type="password"]', submit: 'button[type="submit"]' },
      };
      const resStr = JSON.stringify(resObj, null, 2);
      const tm = sess.messages.find((m) => m.tool_call_id === cid1);
      if (tm) { tm.status = 'done'; tm.ok = true; tm.duration_ms = 640; tm.tool_result = resStr; }
      pushAgentEvent(sess, { type: 'tool_end', call_id: cid1, tool_call_id: cid1, tool_name: 'probe_url', name: 'probe_url', ok: true, status: 'done', duration_ms: 640, thinking: L(think1Zh, think1En), result: resStr, output: resStr });
      sess.plan_steps = makePlan(2, 2);
      const viewSteps = sess.plan_steps.map(viewAgentPlanStep);
      pushAgentEvent(sess, { type: 'plan', plan_steps: viewSteps, steps: viewSteps });

      const tm2 = {
        id: `m_t_${cid2}`, role: 'tool', tool_call_id: cid2, tool_name: 'run_adapter_once',
        tool_args: { adapter: slug }, thinking: L(think2Zh, think2En), _i18n_thinking: [think2Zh, think2En],
        status: 'running', ts: nowDateTime(),
      };
      sess.messages.push(tm2);
      pushAgentEvent(sess, { type: 'tool_start', call_id: cid2, tool_call_id: cid2, tool_name: 'run_adapter_once', name: 'run_adapter_once', args: tm2.tool_args, thinking: L(think2Zh, think2En) });
    });

    // 2. Tool 2 finishes + Real-time chunked Markdown text_delta stream!
    const simProf = generateProfile('US');
    const simKey = `sk_demo_${randHex(24)}`;
    const clsName = `${slug[0].toUpperCase() + slug.slice(1)}Adapter`;
    const fullReplyZh = hasImages
      ? `### 多模态识图与「${slug}」单线程验证完成\n\n` +
        `已通过只读工具 \`view_image\` 读取上传截图（\`${imgNamesZh}\`）${content ? `并结合你的说明「${content.slice(0, 60)}」` : '（纯图诊断模式）'}完成页面特征核对：\n\n` +
        `| 环节 | 状态 | 实测摘要 |\n` +
        `| :--- | :--- | :--- |\n` +
        `| 截图识图 | **已核对 ${msgImages.length} 张** | \`${imgNamesZh}\`（支持点击工具卡片缩略图放大） |\n` +
        `| 表单探测 | **命中 4 项** | \`input[type="email"]\` / \`input[type="password"]\` |\n` +
        `| 模拟成号 | **成功** | \`${simProf.email}\` · 示例凭据 \`${maskKey(simKey)}\` |\n\n` +
        `> 当前页面为 **纯前端静态演示**，100% 离线演示粘贴/上传图片、\`view_image\` 只读看图与流式 Markdown 渲染；本地运行 \`python main.py --web\` 即可接入真实多模态视觉大模型。`
      : `### 「${slug}」单线程自主闭环演示完成\n\n` +
        `已完成针对 \`${urlDisplay}\` 的表单嗅探与模拟试跑验收：\n\n` +
        `| 环节 | 状态 | 实测摘要 |\n` +
        `| :--- | :--- | :--- |\n` +
        `| 表单探测 | **命中 4 项** | \`input[type="email"]\` / \`input[type="password"]\` |\n` +
        `| 模拟成号 | **成功** | \`${simProf.email}\` |\n` +
        `| 模拟凭据 | **已入库** | \`${maskKey(simKey)}\`（可在「账号资产」查看） |\n\n` +
        `\`\`\`python\n` +
        `# 派生适配器核心骨架 sites/${slug}.py\n` +
        `class ${clsName}(BaseSiteAdapter):\n` +
        `    def target_url(self) -> str:\n` +
        `        return "${urlDisplay}"\n` +
        `\`\`\`\n\n` +
        `> 当前页面为 **纯前端静态演示**，展示了与 AutoRegister Studio (\`:18888\`) 一致的 **实时流式 Markdown 渲染**；克隆 [RegisterHub GitHub 仓库](https://github.com/waw666waw666/RegisterHub) 本地运行 \`python main.py --web\` 即可连接真实模型与 Chrome。`;
    const fullReplyEn = hasImages
      ? `### Multimodal Vision & "${slug}" Single-Thread Demo Complete\n\n` +
        `Inspected uploaded screenshot(s) (\`${imgNamesEn}\`) via read-only \`view_image\`${content ? ` along with your prompt "${content.slice(0, 60)}"` : ' (image-only mode)'}:\n\n` +
        `| Stage | Status | Summary |\n` +
        `| :--- | :--- | :--- |\n` +
        `| Vision Inspect | **${msgImages.length} Image(s)** | \`${imgNamesEn}\` (click thumbnail in tool card to zoom) |\n` +
        `| Form Probe | **4 Signals Hit** | \`input[type="email"]\` / \`input[type="password"]\` |\n` +
        `| Simulated Signup | **Passed** | \`${simProf.email}\` · Sample Key \`${maskKey(simKey)}\` |\n\n` +
        `> This is a **pure-frontend offline demo** showcasing image paste/upload, read-only \`view_image\` inspection, and live streaming Markdown. Run \`python main.py --web\` locally to connect real vision LLMs.`
      : `### "${slug}" Single-Thread Autonomous Demo Complete\n\n` +
        `Completed form probing and simulated verification for \`${urlDisplay}\`:\n\n` +
        `| Stage | Status | Summary |\n` +
        `| :--- | :--- | :--- |\n` +
        `| Form Probe | **4 Signals Hit** | \`input[type="email"]\` / \`input[type="password"]\` |\n` +
        `| Simulated Signup | **Passed** | \`${simProf.email}\` |\n` +
        `| Sample Credential | **Saved** | \`${maskKey(simKey)}\` (visible in **Assets**) |\n\n` +
        `\`\`\`python\n` +
        `# Generated adapter skeleton: sites/${slug}.py\n` +
        `class ${clsName}(BaseSiteAdapter):\n` +
        `    def target_url(self) -> str:\n` +
        `        return "${urlDisplay}"\n` +
        `\`\`\`\n\n` +
        `> This page is a **pure-frontend static demo** showcasing the same **live streaming Markdown rendering** as AutoRegister Studio (\`:18888\`). Clone [RegisterHub on GitHub](https://github.com/waw666waw666/RegisterHub) and run \`python main.py --web\` locally to connect real LLMs and Chrome.`;
    const fullReply = L(fullReplyZh, fullReplyEn);

    schedule(tRunEnd, () => {
      const resStr = JSON.stringify({ ok: true, mode: 'frontend_demo', email: simProf.email, api_key: maskKey(simKey) }, null, 2);
      const tm2 = sess.messages.find((m) => m.tool_call_id === cid2);
      if (tm2) { tm2.status = 'done'; tm2.ok = true; tm2.duration_ms = 730; tm2.tool_result = resStr; }
      pushAgentEvent(sess, { type: 'tool_end', call_id: cid2, tool_call_id: cid2, tool_name: 'run_adapter_once', name: 'run_adapter_once', ok: true, status: 'done', duration_ms: 730, thinking: L(think2Zh, think2En), result: resStr, output: resStr });

      state.accounts.unshift({
        id: `acc_${Date.now()}`, project: slug, email: simProf.email, password: makePassword(14),
        credential: simKey, has_key: true, kind: 'API Key', ip: '198.51.100.42', created_at: nowDateTime().slice(0, 16),
      });
      const lastBar = state.dailyTrend[state.dailyTrend.length - 1];
      if (lastBar) lastBar.success += 1;
      if (!state.adapters.some((a) => a.name === slug)) {
        state.adapters.unshift({
          name: slug, class_name: clsName, tier: 'template',
          target_url: urlDisplay, file: `sites/${slug}.py`, lines: 24,
          code: `"""Generated demo adapter for ${slug}."""\nfrom core.adapter import BaseSiteAdapter\n\nclass ${clsName}(BaseSiteAdapter):\n    def target_url(self) -> str:\n        return "${urlDisplay}"\n`,
        });
      }

      // Stream live Markdown chunks every 70ms so visitors see smooth live rendering!
      const chunkSize = 28;
      let offset = 0;
      let delay = 80;
      while (offset < fullReply.length) {
        const piece = fullReply.slice(offset, offset + chunkSize);
        offset += chunkSize;
        schedule(delay, () => pushAgentEvent(sess, { type: 'text_delta', delta: piece }));
        delay += 65;
      }

      schedule(delay + 120, () => {
        sess.plan_steps = makePlan(4, -1);
        sess.steps_count = (sess.steps_count || 0) + (hasImages ? 3 : 2);
        sess.input_tokens = (sess.input_tokens || 0) + (hasImages ? 2280 : 1840);
        sess.output_tokens = (sess.output_tokens || 0) + 460;
        sess.cache_read_tokens = (sess.cache_read_tokens || 0) + 1480;
        sess.last_tok_s = 164.8;
        sess.last_ttft_ms = 380;
        sess.usage = {
          input_tokens: sess.input_tokens, output_tokens: sess.output_tokens, total_tokens: sess.input_tokens + sess.output_tokens,
          cache_read_tokens: sess.cache_read_tokens, last_tok_s: 164.8, last_ttft_ms: 380,
        };
        const asstMsg = {
          id: `m_a_${Date.now()}`, role: 'assistant', model: sess.llm_model || 'gpt-5.4-mini', content: fullReply,
          _i18n_content: [fullReplyZh, fullReplyEn],
          metrics: { model: sess.llm_model || 'gpt-5.4-mini', input_tokens: hasImages ? 2280 : 1840, output_tokens: 460, cache_read_tokens: 1480, cache_hit_pct: 80, tok_s: 164.8, ttft_ms: 380, latency_ms: 2800 },
          ts: nowDateTime(),
        };
        sess.messages.push(asstMsg);
        recordDemoUsageCall({
          profileId: sess.llm_profile_id || state.activeLlmId,
          model: sess.llm_model || 'deepseek-v4.1-flash-1017',
          sessionId: sess.id,
          inputTokens: hasImages ? 2280 : 1840,
          outputTokens: 460,
          cacheReadTokens: 1480,
          ttftMs: 380,
          tokS: 164.8,
          latencyMs: 2800,
          promptPreview: content || L(`[附图 ${msgImages.length} 张: ${imgNamesZh}]`, `[${msgImages.length} image(s): ${imgNamesEn}]`),
        });
        sess.status = 'done';
        state.activeAgentSid = '';
        const viewSteps = sess.plan_steps.map(viewAgentPlanStep);
        const viewMsg = viewAgentMessage(asstMsg);
        pushAgentEvent(sess, { type: 'plan', plan_steps: viewSteps, steps: viewSteps });
        pushAgentEvent(sess, { type: 'assistant_msg', message: viewMsg, content: viewMsg.content, model: sess.llm_model || 'deepseek-chat', metrics: asstMsg.metrics });
        pushAgentEvent(sess, { type: 'usage', usage: sess.usage, ...sess.usage });
        pushAgentEvent(sess, { type: 'status', status: 'done' });
      });
    });
  }

  // ==================== Studio API Dispatcher ====================
  async function handleApi(method, path, searchParams, body, accept = '', signal = null) {
    // 0. Auth / Stream Ticket
    if (method === 'POST' && path === '/api/auth/stream-ticket') {
      return jsonResponse({ ok: true, ticket: `demo_st_${randHex(16)}`, expires_in: 60 });
    }
    if (method === 'GET' && path === '/api/auth/status') {
      return jsonResponse({
        auth_required: false,
        authenticated: true,
        initialized: true,
        env_managed: false,
        demo_mode: true,
      });
    }
    if (method === 'GET' && path === '/api/auth/me') {
      return jsonResponse({
        ok: true,
        authenticated: true,
        auth_required: false,
        initialized: true,
        user: 'demo',
        username: 'demo',
        role: 'demo',
        demo_mode: true,
      });
    }
    if (method === 'POST' && (path === '/api/auth/login' || path === '/api/auth/setup')) {
      return jsonResponse({
        ok: true,
        authenticated: true,
        auth_required: false,
        initialized: true,
        token: `demo_tok_${randHex(16)}`,
        demo_mode: true,
      });
    }

    // 1. Meta & Dashboard
    if (method === 'GET' && path === '/api/console/meta') {
      return jsonResponse({
        ...state.meta,
        subtitle: L('开源社区工作台', 'Open-Source Workbench'),
      });
    }

    if (method === 'GET' && path === '/api/dashboard') {
      const viewedAccounts = state.accounts.map(viewAccount);
      const validKeys = viewedAccounts.filter((a) => a.has_key);
      const keyDist = {};
      for (const a of viewedAccounts) keyDist[a.kind] = (keyDist[a.kind] || 0) + 1;
      const todayBar = state.dailyTrend[state.dailyTrend.length - 1] || { success: 0, failed: 0 };
      return jsonResponse({
        kpi: {
          projects_total: state.adapters.length,
          active_jobs: state.activeJobId ? 1 : 0,
          total_ok: viewedAccounts.length,
          valid_keys: validKeys.length,
          retriable_count: 2,
          dead_count: 1,
          avg_duration_s: 11.3,
          today_ok: todayBar.success,
          today_failed: todayBar.failed,
          ...getDemoDashboardLlmKpi(),
        },
        daily_trend: state.dailyTrend,
        key_distribution: keyDist,
        top_projects: state.adapters.map((ad) => ({
          project: ad.name,
          ok_total: viewedAccounts.filter((a) => a.project === ad.name).length,
          valid_keys: validKeys.filter((a) => a.project === ad.name).length,
          retriable: ad.name === 'novaapi' ? 1 : 0,
          dead: 0,
        })),
        all_projects: state.adapters.map((a) => a.name),
        recent_jobs: state.jobs.slice(0, 8).map(jobSummary),
        recent_accounts: viewedAccounts.slice(0, 8).map((a) => ({
          project: a.project, email: a.email, has_key: a.has_key, kind: a.kind,
          masked_key: maskKey(a.credential), credential: a.credential, created_at: a.created_at,
        })),
        external_running: [],
      });
    }

    // 2. Services Health (Doctor)
    if (method === 'GET' && path === '/api/services/health') {
      return jsonResponse({
        checked_at: nowTime(),
        summary: { total: 6, online: 5, offline: 0, all_core_ready: true },
        services: [
          { id: 'doc_py', name: L('Python 运行时', 'Python Runtime'), category: L('核心依赖', 'Core Dependency'), endpoint: 'Python 3.12.8', status: 'online', latency_ms: 2, recoverable: false, metrics: {}, detail: L('满足 Python >= 3.10 要求（演示模拟）', 'Meets Python >= 3.10 requirement (Demo)') },
          { id: 'doc_pw', name: L('Playwright / Patchright 内核', 'Playwright / Patchright Engine'), category: L('核心依赖', 'Core Dependency'), endpoint: 'patchright 1.52', status: 'online', latency_ms: 8, recoverable: false, metrics: {}, detail: L('零 Runtime.enable 隐匿内核就绪', 'Zero Runtime.enable stealth engine ready') },
          { id: 'doc_ch', name: L('原生 Chrome 浏览器通道', 'Native Chrome Browser Channel'), category: L('核心依赖', 'Core Dependency'), endpoint: 'Chrome 134', status: 'online', latency_ms: 12, recoverable: false, metrics: {}, detail: L('环境自洽通道可用', 'Stealth-consistent Chrome channel ready') },
          { id: 'doc_cv', name: L('OpenCV 离线视觉算子', 'OpenCV Offline Vision Engine'), category: L('核心依赖', 'Core Dependency'), endpoint: 'cv2 4.10', status: 'online', latency_ms: 5, recoverable: false, metrics: {}, detail: L('双通 Canny 缺口匹配通过自检', 'Dual-pass Canny gap matching self-check passed') },
          { id: 'doc_geo', name: L('6 套跨分辨率视窗预设', '6 Cross-Resolution Window Presets'), category: L('工作区', 'Workspace'), endpoint: 'window_geometry.json', status: 'online', latency_ms: 1, recoverable: false, metrics: {}, detail: L(`已载入 ${state.geometry.screen_resolution || '1920x1080'} 预设`, `Loaded ${state.geometry.screen_resolution || '1920x1080'} preset`) },
          { id: 'doc_demo', name: L('纯前端在线演示沙箱', 'Pure-Frontend Live Demo Sandbox'), category: L('运行模式', 'Runtime Mode'), endpoint: 'Browser Mock', status: 'degraded', latency_ms: 0, recoverable: false, metrics: {}, detail: L('当前为浏览器内置 Mock 演示；克隆 GitHub 仓库本地运行 python main.py --web 启用真实引擎', 'Running browser-side mock demo; clone GitHub repo and run python main.py --web locally for the real engine') },
        ],
      });
    }

    // 3. Fleet & Jobs
    if (method === 'GET' && path === '/api/fleet') {
      const snapTurnstileNow = getSnapTurnstile();
      const snap429Now = getSnap429();
      const projects = state.adapters.map((ad, idx) => {
        const errItems = Array.isArray(state.fleetErrors[ad.name]) ? state.fleetErrors[ad.name] : [];
        return {
          project: ad.name,
          target_url: ad.target_url,
          project_dir: 'sites/',
          queue_count: 0,
          ok_total: state.accounts.filter((a) => a.project === ad.name).length,
          valid_keys: state.accounts.filter((a) => a.project === ad.name && a.has_key).length,
          failed_lines: errItems.length,
          retriable_count: errItems.length,
          dead_count: 0,
          unknown_count: 0,
          top_reasons: errItems.map((er) => ({ reason: L(er.reason_zh, er.reason_en), count: 1 })),
          metrics: { count: Math.max(1, state.accounts.filter((a) => a.project === ad.name).length), success_rate: 0.92, avg_duration_s: 11.2 },
          recent_errors: errItems.map((er) => ({
            dir: er.dir,
            reason: L(er.reason_zh, er.reason_en),
            has_screenshot: true,
            screenshot_url: er.snapKind === 'turnstile' ? snapTurnstileNow : snap429Now,
          })),
        };
      });
      return jsonResponse({ projects, total: projects.length });
    }
    if (method === 'GET' && path === '/api/fleet/external-running') return jsonResponse({ items: [] });
    if (method === 'GET' && path === '/api/fleet/queue') return jsonResponse({ queue_text: '', count: 0 });
    const getFleetCfg = (proj) => {
      if (!state.fleetConfigs[proj]) {
        const ad = state.adapters.find((a) => a.name === proj);
        state.fleetConfigs[proj] = {
          config_text: JSON.stringify({
            site: proj,
            target_url: ad?.target_url || `https://${proj}.example.com/signup`,
            concurrency: 1,
            headless: false,
            mail_provider: 'builtin',
            proxy_mode: 'builtin',
            delay_between_s: 0.5,
          }, null, 2),
          queue_lines: [
            `demo.queue.01@${proj}-demo.test`,
            `demo.queue.02@${proj}-demo.test`,
            `demo.queue.03@${proj}-demo.test`,
          ],
        };
      }
      return state.fleetConfigs[proj];
    };
    const mFlCfg = path.match(/^\/api\/fleet\/([^/]+)\/config$/);
    if (mFlCfg) {
      const proj = decodeURIComponent(mFlCfg[1]);
      const cfg = getFleetCfg(proj);
      if (method === 'GET') {
        const fullQueue = ['1', 'true', 'yes'].includes(String(searchParams.get('full_queue') || '').trim().toLowerCase());
        const queueLines = Array.isArray(cfg.queue_lines) ? cfg.queue_lines : [];
        return jsonResponse({
          ok: true,
          project: proj,
          config_text: cfg.config_text,
          queue_text: queueLines.join('\n'),
          queue_count: queueLines.length,
          queue_truncated: false,
          full_queue: fullQueue,
        });
      }
      if (method === 'POST' || method === 'PUT') {
        const nextText = String(body?.config_text || '').trim();
        try { JSON.parse(nextText || '{}'); } catch (e) {
          return jsonResponse({ ok: false, error: L(`JSON 语法错误: ${e.message}`, `Invalid JSON: ${e.message}`) }, 400);
        }
        cfg.config_text = nextText || '{}';
        return jsonResponse({ ok: true, project: proj, config_text: cfg.config_text });
      }
    }
    const mFlQueue = path.match(/^\/api\/fleet\/([^/]+)\/queue$/);
    if (mFlQueue) {
      const proj = decodeURIComponent(mFlQueue[1]);
      const cfg = getFleetCfg(proj);
      if (method === 'GET') {
        return jsonResponse({ ok: true, project: proj, queue_text: cfg.queue_lines.join('\n'), count: cfg.queue_lines.length, queue_count: cfg.queue_lines.length, queue_truncated: false });
      }
      if (method === 'POST' || method === 'PUT') {
        const lines = String(body?.queue_text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        cfg.queue_lines = lines;
        return jsonResponse({ ok: true, project: proj, count: lines.length, queue_count: lines.length });
      }
    }
    const mFlOpenPath = path.match(/^\/api\/fleet\/([^/]+)\/open-path$/);
    if (method === 'POST' && mFlOpenPath) {
      const proj = decodeURIComponent(mFlOpenPath[1]);
      const relPath = String(body?.rel_path || '').trim();
      const mode = String(body?.mode || 'reveal').trim().toLowerCase() === 'open' ? 'open' : 'reveal';
      return jsonResponse({
        ok: true,
        project: proj,
        mode,
        rel_path: relPath || `sites/${proj}.py`,
        path: relPath || `sites/${proj}.py`,
        is_dir: !relPath,
        demo: true,
      });
    }
    const mFlErrDet = path.match(/^\/api\/fleet\/([^/]+)\/error-detail\/([^/]+)$/);
    if (method === 'GET' && mFlErrDet) {
      const proj = decodeURIComponent(mFlErrDet[1]);
      const errDir = decodeURIComponent(mFlErrDet[2]);
      const list = Array.isArray(state.fleetErrors[proj]) ? state.fleetErrors[proj] : [];
      const hit = list.find((e) => e.dir === errDir);
      return jsonResponse({
        dir: errDir,
        detail: hit
          ? {
              project: proj,
              dir: hit.dir,
              time: hit.time,
              reason: L(hit.reason_zh, hit.reason_en),
              url: hit.url,
              selector: hit.selector,
              status_code: hit.status_code,
              mode: 'frontend_demo',
            }
          : {
              project: proj,
              dir: errDir,
              reason: L(`失败快照 ${errDir}（演示模拟）`, `Failure snapshot ${errDir} (Demo)`),
              mode: 'frontend_demo',
            },
        html_excerpt: hit
          ? `<div class="challenge-wrapper" data-site="${proj}" data-status="${hit.status_code}"><!-- ${hit.selector} --></div>`
          : '',
      });
    }
    const mFlErrDel = path.match(/^\/api\/fleet\/([^/]+)\/errors$/);
    if (method === 'DELETE' && mFlErrDel) {
      const proj = decodeURIComponent(mFlErrDel[1]);
      const keepLatest = Math.max(0, Number(searchParams.get('keep_latest') || 0) || 0);
      const list = Array.isArray(state.fleetErrors[proj]) ? state.fleetErrors[proj] : [];
      const keptList = keepLatest > 0 ? list.slice(-keepLatest) : [];
      const removed = Math.max(0, list.length - keptList.length);
      state.fleetErrors[proj] = keptList;
      return jsonResponse({
        ok: true,
        project: proj,
        deleted: removed,
        removed,
        kept: keptList.length,
        snapshots_removed: removed,
      });
    }
    const mFlAct = path.match(/^\/api\/fleet\/([^/]+)\/activity$/);
    if (method === 'GET' && mFlAct) {
      const proj = decodeURIComponent(mFlAct[1]);
      const rows = state.accounts.filter((a) => a.project === proj).map(viewAccount);
      return jsonResponse({
        project: proj, ok_total: rows.length, valid_keys: rows.filter((a) => a.has_key).length,
        recent_accounts: rows.map((a) => ({ ...a, masked_key: maskKey(a.credential) })),
        recent_failures: proj === 'novaapi' ? [{ line: L(`${todayStr} 19:42 | Turnstile 人机校验超时`, `${todayStr} 19:42 | Turnstile challenge timeout`), category: 'soft' }] : [],
        has_layout: true, notify_enabled: false, notify_platform: '',
      });
    }
    if (method === 'GET' && path === '/api/jobs') {
      const act = state.jobs.find((j) => j.id === state.activeJobId && j.status === 'running') || null;
      return jsonResponse({ jobs: state.jobs.map(jobSummary), active_job: act ? jobSummary(act) : null });
    }
    if (method === 'POST' && path === '/api/jobs/start') return jsonResponse(startSimulatedJob(body || {}));
    const mJobLog = path.match(/^\/api\/jobs\/([^/]+)\/log$/);
    if (method === 'GET' && mJobLog) {
      const jid = decodeURIComponent(mJobLog[1]);
      const job = state.jobs.find((x) => x.id === jid);
      if (!job) return jsonResponse({ error: 'Job not found' }, 404);
      const log = job.logs.map((l) => {
        const vl = viewJobLog(l);
        return `[${vl.ts}] [${String(vl.level || 'info').toUpperCase()}] ${vl.text}`;
      }).join('\n');
      return jsonResponse({ id: job.id, log });
    }
    const mJobStop = path.match(/^\/api\/jobs\/([^/]+)\/stop$/);
    if (method === 'POST' && mJobStop) return jsonResponse(stopSimulatedJob(decodeURIComponent(mJobStop[1])));

    // 4. Assets (Keys Vault & Accounts Ledger)
    if (method === 'GET' && path === '/api/keys/vault') {
      const items = state.accounts.filter((a) => a.has_key).map(viewAccount).map((a) => ({
        project: a.project, email: a.email, password: a.password, key: a.credential,
        masked_key: maskKey(a.credential), kind: a.kind, created_at: a.created_at, status: 'valid',
        detail: L('演示样例（格式有效）', 'Demo sample (valid format)'),
      }));
      const by_project = {}, by_kind = {};
      for (const it of items) {
        by_project[it.project] = (by_project[it.project] || 0) + 1;
        by_kind[it.kind] = (by_kind[it.kind] || 0) + 1;
      }
      return jsonResponse({ total: items.length, by_project, by_kind, items });
    }
    if (method === 'POST' && path === '/api/keys/verify') {
      const keys = Array.isArray(body?.keys) ? body.keys : [];
      const mapped = keys.map((k, idx) => ({
        index: idx + 1,
        key: k?.key || k,
        masked_key: maskKey(k?.key || k),
        project: k?.project || 'community',
        ok: true,
        status: 'valid',
        detail: L('[演示模拟] HTTP 200 · 模型列表可用 · 延迟 138ms', '[Demo Mode] HTTP 200 · Models endpoint ready · Latency 138ms'),
      }));
      if (String(accept || '').toLowerCase().includes('text/event-stream')) {
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            for (const item of mapped) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'item', ...item })}\n\n`));
            }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done', total: mapped.length, live: mapped.length, dead: 0, unverifiable: 0 })}\n\n`));
            controller.close();
          },
        });
        return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
      }
      return jsonResponse({ ok: true, results: mapped });
    }
    if (method === 'POST' && path === '/api/keys/oneapi') {
      const keys = Array.isArray(body?.keys) ? body.keys : [];
      const pfx = body?.name_prefix || 'RegisterHub';
      const base = body?.base_url || 'https://api.openai.com';
      return jsonResponse({
        ok: true, count: keys.length,
        channels: keys.map((k, i) => ({ name: `${pfx}-${i + 1}`, type: 1, key: k, base_url: base, models: 'gpt-4o-mini' })),
      });
    }
    if (method === 'POST' && path === '/api/keys/prune') {
      const rm = new Set((body?.items || []).map((x) => x.key));
      const before = state.accounts.length;
      state.accounts = state.accounts.filter((a) => !rm.has(a.credential));
      return jsonResponse({ ok: true, removed: before - state.accounts.length, skipped_projects: [] });
    }
    if (method === 'GET' && path === '/api/accounts/ledger') {
      const items = state.accounts.map(viewAccount);
      const by_project = {};
      let with_key = 0;
      for (const a of items) {
        if (a.has_key) with_key += 1;
        by_project[a.project] = (by_project[a.project] || 0) + 1;
      }
      return jsonResponse({ total: items.length, with_key, without_key: items.length - with_key, by_project, items });
    }
    if (method === 'POST' && path === '/api/accounts/delete') {
      const rmIds = new Set((body?.items || []).map((x) => x.id));
      const rmEmails = new Set((body?.items || []).map((x) => x.email));
      const before = state.accounts.length;
      state.accounts = state.accounts.filter((a) => !(rmIds.has(a.id) || rmEmails.has(a.email)));
      return jsonResponse({ ok: true, removed: before - state.accounts.length });
    }
    if (method === 'POST' && path === '/api/accounts/export') {
      const fmt = String(body?.format || 'csv').toLowerCase();
      const rows = state.accounts.map(viewAccount);
      if (fmt === 'json') return jsonResponse({ ok: true, filename: 'registerhub_demo_accounts.json', content: JSON.stringify(rows, null, 2) });
      if (fmt === 'txt') {
        const txt = rows.map((r) => (r.credential ? `${r.email}----${r.password}----${r.project}----${r.credential}` : `${r.email}----${r.password}----${r.project}`)).join('\n');
        return jsonResponse({ ok: true, filename: 'registerhub_demo_accounts.txt', content: txt });
      }
      if (fmt === 'bitwarden') {
        return jsonResponse({
          ok: true, filename: 'registerhub_demo_bitwarden.json',
          content: JSON.stringify({ encrypted: false, items: rows.map((r, i) => ({ id: `bw-${i}`, type: 1, name: `${r.project} · ${r.email}`, notes: r.credential ? `API Key: ${r.credential}` : '', login: { username: r.email, password: r.password } })) }, null, 2),
        });
      }
      const csv = ['project,email,password,api_key', ...rows.map((r) => [r.project, r.email, r.password, r.credential].map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(','))].join('\n');
      return jsonResponse({ ok: true, filename: 'registerhub_demo_accounts.csv', content: csv });
    }

    // 5. IP Purity & Proxies
    const buildServicesProxiesPayload = () => {
      const list = state.builtinProxies;
      return {
        source: list.length ? 'builtin' : 'community',
        online: true,
        latency_ms: 0,
        total: list.length,
        available: list.filter((x) => x.enabled && x.available).length,
        clean_count: list.filter((x) => x.enabled && x.available && x.browser_compatible).length,
        nodes: [],
      };
    };
    if (method === 'GET' && path === '/api/services/proxies') {
      return jsonResponse(buildServicesProxiesPayload());
    }
    if (method === 'POST' && path === '/api/services/proxies/import') {
      const rawText = String(body?.text || '');
      const lines = rawText.split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
      if (!lines.length) {
        return jsonResponse({ ok: false, detail: L('请粘贴至少一条代理记录', 'Please paste at least one proxy line') }, 400);
      }
      const scheme = String(body?.default_scheme || 'http').trim().toLowerCase();
      let added = 0;
      let invalid = 0;
      for (const line of lines) {
        if (!line.includes(':')) { invalid += 1; continue; }
        const s = line;
        let sch = scheme;
        let rest = s;
        const mSch = rest.match(/^([a-z0-9]+):\/\//i);
        if (mSch) { sch = mSch[1].toLowerCase(); rest = rest.slice(mSch[0].length); }
        rest = rest.split(/[/?#]/)[0];
        let hasAuth = false;
        let hostPort = rest;
        if (rest.includes('@')) { hasAuth = true; hostPort = rest.slice(rest.lastIndexOf('@') + 1); }
        const hpIdx = hostPort.lastIndexOf(':');
        const host = (hpIdx > 0 ? hostPort.slice(0, hpIdx) : hostPort).trim() || 'proxy.example';
        const port = hpIdx > 0 ? Number(hostPort.slice(hpIdx + 1)) || 8080 : 8080;
        const browserCompatible = !(sch.startsWith('socks5') && hasAuth);
        state.builtinProxies.unshift({
          id: state.builtinProxySeq++, kind: 'static', label: `${host}:${port}`, scheme: sch, host, port,
          masked_url: `${sch}://${hasAuth ? '***@' : ''}${host}:${port}`, has_auth: hasAuth,
          preset: '', session_template: '', country: 'US', enabled: true, available: false, browser_compatible: browserCompatible,
          exit_ip: '', residential: false, score: 0, grade: '', latency_ms: 0, last_checked_at: 0, last_error: '',
        });
        added += 1;
      }
      const proxiesPayload = buildServicesProxiesPayload();
      return jsonResponse({
        ok: true,
        added,
        updated: 0,
        skipped: 0,
        invalid,
        total: proxiesPayload.total,
        proxies: proxiesPayload,
      });
    }
    if (method === 'POST' && path === '/api/services/proxies/prune-dead') {
      const before = state.builtinProxies.length;
      state.builtinProxies = state.builtinProxies.filter((p) => p.available || p.last_checked_at === 0);
      return jsonResponse({ ok: true, removed: before - state.builtinProxies.length, proxies: buildServicesProxiesPayload() });
    }
    if (method === 'POST' && path === '/api/services/proxies/keep-clean') {
      const before = state.builtinProxies.length;
      state.builtinProxies = state.builtinProxies.filter((p) => p.available && p.browser_compatible);
      return jsonResponse({ ok: true, removed: before - state.builtinProxies.length, proxies: buildServicesProxiesPayload() });
    }
    if (method === 'POST' && path === '/api/services/clean-nodes') {
      return jsonResponse({ ok: true, clean_count: state.builtinProxies.filter((p) => p.available).length, message: L('演示模式已完成纯净节点筛选', 'Clean nodes refreshed (Demo)') });
    }
    if (method === 'POST' && path === '/api/services/recover') {
      return jsonResponse({ ok: true, message: L('演示模式核心依赖均在线，无需恢复', 'All core services are online in Demo Mode') });
    }
    if (method === 'GET' && path === '/api/services/ip-score/current') {
      return jsonResponse({
        ok: true, ip: '198.51.100.42', score: 96, grade: 'S',
        ip_type: L('住宅宽带 (Residential)', 'Residential ISP'), residential: true,
        asn: 'AS7922', country: 'United States', region: 'California', city: 'San Jose',
        isp: L('Comcast Cable Communications (演示样例)', 'Comcast Cable Communications (Demo Sample)'),
        abuser_score: 0.001, latency_ms: 82, cached: true,
        verdict: L('极高纯净度原生住宅出口 · 适用于高敏站点注册（前端模拟数据）', 'Ultra-clean native residential exit · Ideal for strict signups (Frontend Demo)'),
        factors: [
          { label: L('原生住宅 ISP', 'Native Residential ISP'), delta: 0, tone: 'emerald' },
          { label: L('无黑名单 / Tor 标记', 'No Blacklist / Tor Flags'), delta: 0, tone: 'emerald' },
          { label: L('低历史滥用分', 'Low Historical Abuse Score'), delta: -4, tone: 'neutral' },
        ],
      });
    }
    if (method === 'POST' && path === '/api/services/ip-score') {
      const ip = String(body?.ip || '').trim();
      if (ip === '1.1.1.1' || ip === '8.8.8.8') {
        const cf = ip === '1.1.1.1';
        return jsonResponse({
          ok: true, ip, score: 68, grade: 'B', ip_type: L('机房 / Anycast', 'Datacenter / Anycast'), residential: false,
          asn: cf ? 'AS13335' : 'AS15169', country: 'United States', region: 'California', city: cf ? 'San Francisco' : 'Mountain View',
          isp: cf ? 'Cloudflare, Inc.' : 'Google LLC', abuser_score: 0.14, latency_ms: 24, cached: false,
          verdict: L('公共机房段 IP，高敏站点易触发额外人机验证', 'Public datacenter IP range; likely to trigger extra anti-bot challenges'),
          factors: [
            { label: L('机房 ASN 段', 'Datacenter ASN'), delta: -22, tone: 'amber' },
            { label: L('Anycast 任播段', 'Anycast Range'), delta: -10, tone: 'amber' },
          ],
        });
      }
      return jsonResponse({
        ok: true, ip: ip || '198.51.100.42', score: 94, grade: 'S', ip_type: L('住宅宽带 (Residential)', 'Residential ISP'), residential: true,
        asn: 'AS7018', country: 'United States', region: 'Texas', city: 'Austin',
        isp: L('AT&T Residential Fiber (演示模拟)', 'AT&T Residential Fiber (Demo)'),
        abuser_score: 0.002, latency_ms: 76, cached: false,
        verdict: L('高纯净度住宅出口 · 推荐作为注册出口', 'High-purity residential exit · Recommended for registration'),
        factors: [
          { label: L('住宅宽带属性', 'Residential Broadband'), delta: 0, tone: 'emerald' },
          { label: L('无代理特征', 'No Proxy Signals'), delta: 0, tone: 'emerald' },
        ],
      });
    }
    if (method === 'POST' && path === '/api/services/ip-score/batch') {
      const items = Array.isArray(body?.items) && body.items.length ? body.items : ['198.51.100.42', '1.1.1.1'];
      return jsonResponse({
        ok: true, total: items.length,
        results: items.slice(0, 10).map((it, i) => ({
          ok: true, ip: String(it), score: i % 2 === 0 ? 94 : 68, grade: i % 2 === 0 ? 'S' : 'B',
          ip_type: i % 2 === 0 ? L('住宅宽带', 'Residential') : L('机房', 'Datacenter'),
          residential: i % 2 === 0, asn: i % 2 === 0 ? 'AS7922' : 'AS13335',
          country: 'United States', city: 'San Jose', latency_ms: 60 + i * 18,
          verdict: i % 2 === 0 ? L('纯净住宅', 'Clean Residential') : L('机房段', 'Datacenter Range'),
        })),
      });
    }
    if (method === 'POST' && path === '/api/services/test-proxy') {
      return jsonResponse({ ok: true, status_code: 200, latency_ms: 118, body: L('{"ip":"198.51.100.42"} (演示模拟)', '{"ip":"198.51.100.42"} (Demo Mode)') });
    }
    if (method === 'POST' && path === '/api/services/test-mail') {
      return jsonResponse({ ok: true, inbox_messages: 12, latency_ms: 165, detail: L('IMAP BODY.PEEK[] 模拟测试成功', 'IMAP BODY.PEEK[] simulated test succeeded') });
    }

    // 5b. Built-in Mail Pool (/api/mail/builtin/*)
    const calcMailStats = () => {
      const by_protocol = {};
      const by_provider = {};
      let valid = 0, unknown = 0, dead = 0, leased = 0;
      for (const a of state.builtinMail) {
        if (a.status === 'valid') valid += 1;
        else if (a.status === 'dead') dead += 1;
        else unknown += 1;
        if (a.leased) leased += 1;
        by_protocol[a.protocol || 'unknown'] = (by_protocol[a.protocol || 'unknown'] || 0) + 1;
        by_provider[a.provider_kind || 'imap'] = (by_provider[a.provider_kind || 'imap'] || 0) + 1;
      }
      return { total: state.builtinMail.length, valid, unknown, dead, leased, available: Math.max(0, valid - leased), by_protocol, by_provider };
    };
    const MAIL_FORMATS = [
      { id: 'auto', label: L('智能无脑混合识别（推荐）', 'Smart Auto-Detect Mixed Format (Recommended)'), example: 'user@outlook.com----Pass123----client_id----refresh_token' },
      { id: 'outlook_4col', label: L('Outlook OAuth2 四段', 'Outlook OAuth2 (4-Field)'), example: 'user@outlook.com----Pass123----9e5f94bc-...----M.C519_...' },
      { id: 'icloud_link', label: L('iCloud 接码链接', 'iCloud Verification Link'), example: 'user@icloud.com----https://mail-link.example/check?id=...' },
      { id: 'imap_plain', label: L('通用 IMAP 账号', 'Generic IMAP Account'), example: 'user@example.org----app_password----imap.example.org----993' },
    ];
    if (method === 'GET' && path === '/api/mail/builtin/formats') {
      return jsonResponse({ formats: MAIL_FORMATS });
    }
    if (method === 'GET' && path === '/api/mail/builtin/accounts') {
      const st = (searchParams.get('status') || 'all').toLowerCase();
      const pk = (searchParams.get('provider_kind') || 'all').toLowerCase();
      const q = (searchParams.get('query') || '').trim().toLowerCase();
      let list = state.builtinMail.slice();
      if (st && st !== 'all') list = list.filter((x) => x.status === st);
      if (pk && pk !== 'all') list = list.filter((x) => x.provider_kind === pk);
      if (q) list = list.filter((x) => `${x.email} ${x.protocol} ${x.provider_kind} ${x.last_error}`.toLowerCase().includes(q));
      return jsonResponse({ total: list.length, items: list, stats: calcMailStats(), formats: MAIL_FORMATS });
    }
    if (method === 'POST' && path === '/api/mail/builtin/preview') {
      const lines = String(body?.text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const preview = [];
      const summary = {};
      for (const line of lines.slice(0, 20)) {
        const parts = line.split(/----|[\t|,;]/).map((s) => s.trim()).filter(Boolean);
        const em = parts.find((p) => p.includes('@')) || `demo_${randHex(4)}@outlook-demo.test`;
        const isIc = line.includes('http://') || line.includes('https://') || em.includes('icloud');
        const isOut = !isIc && (em.includes('outlook') || em.includes('hotmail') || parts.length >= 4);
        const kind = isIc ? 'icloud_link' : isOut ? 'outlook_oauth' : 'imap';
        const label = isIc ? L('iCloud 接码链接', 'iCloud Verification Link') : isOut ? 'Outlook OAuth2' : L('通用 IMAP', 'Generic IMAP');
        summary[label] = (summary[label] || 0) + 1;
        preview.push({ email: em.toLowerCase(), provider_kind: kind, detected_label: label, client_id: isOut ? '9e5f94bc-demo' : '', refresh_token_masked: isOut ? 'M.C519...demo' : '', link_url_masked: isIc ? 'https://mail-link.example/...demo' : '', has_password: parts.length >= 2, imap_host: isOut ? 'outlook.office365.com' : 'imap.example.org' });
      }
      return jsonResponse({ format: body?.format || 'auto', valid_count: preview.length, error_count: 0, summary, preview, errors: [] });
    }
    if (method === 'POST' && path === '/api/mail/builtin/import') {
      const lines = String(body?.text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const imported_emails = [];
      let skipped = 0;
      for (const line of lines) {
        const parts = line.split(/----|[\t|,;]/).map((s) => s.trim()).filter(Boolean);
        const em = (parts.find((p) => p.includes('@')) || '').toLowerCase();
        if (!em) continue;
        if (state.builtinMail.some((x) => x.email === em) && !body?.overwrite_existing) { skipped += 1; continue; }
        const isIc = line.includes('http://') || line.includes('https://') || em.includes('icloud');
        const isOut = !isIc && (em.includes('outlook') || em.includes('hotmail') || parts.length >= 4);
        state.builtinMail = state.builtinMail.filter((x) => x.email !== em);
        state.builtinMail.unshift({
          id: state.builtinMailSeq++, email: em, provider_kind: isIc ? 'icloud_link' : isOut ? 'outlook_oauth' : 'imap',
          protocol: isIc ? 'icloud_link' : isOut ? 'graph' : 'imap_plain', client_id: isOut ? '9e5f94bc-demo' : '',
          has_password: true, has_refresh_token: isOut, has_link_url: isIc, imap_host: isOut ? 'outlook.office365.com' : 'imap.example.org', imap_port: 993,
          status: 'unknown', leased: false, leased_by: '', use_count: 0, last_checked_at: 0, last_error: '', created_at: Math.floor(Date.now() / 1000),
        });
        imported_emails.push(em);
      }
      return jsonResponse({ imported: imported_emails.length, updated: 0, skipped, errors: [], imported_emails, stats: calcMailStats() });
    }
    if (method === 'POST' && path === '/api/mail/builtin/verify') {
      const reqEmails = Array.isArray(body?.emails) && body.emails.length ? new Set(body.emails.map((e) => String(e).toLowerCase())) : null;
      const targets = reqEmails ? state.builtinMail.filter((x) => reqEmails.has(x.email)) : state.builtinMail.slice(0, Number(body?.limit || 50));
      const nowS = Math.floor(Date.now() / 1000);
      const results = targets.map((a) => {
        a.status = 'valid';
        if (a.protocol === 'unknown') a.protocol = a.provider_kind === 'icloud_link' ? 'icloud_link' : a.provider_kind === 'outlook_oauth' ? 'graph' : 'imap_plain';
        a.last_checked_at = nowS;
        a.last_error = '';
        return { email: a.email, ok: true, status: 'valid', protocol: a.protocol, error: '' };
      });
      return jsonResponse({ checked: results.length, valid: results.length, dead: 0, results, stats: calcMailStats() });
    }
    if (method === 'POST' && path === '/api/mail/builtin/inbox') {
      const em = String(body?.email || '').toLowerCase();
      const otp = String(randInt(100000, 999999));
      return jsonResponse({
        email: em, cached: false, elapsed_ms: randInt(95, 210),
        messages: [
          {
            id: 'msg_demo_1', from: 'no-reply@acmespeech.example.com', subject: `Your AcmeSpeech verification code is ${otp}`,
            received_at: nowDateTime(), excerpt: `Use verification code ${otp} within 10 minutes to finish your signup.`, has_html: true,
            candidates: [{ kind: 'code', value: otp, confidence: 0.99 }],
          },
          {
            id: 'msg_demo_2', from: 'security@nova-api.example.com', subject: 'Confirm your NovaAPI developer account',
            received_at: `${todayStr} 19:48:12`, excerpt: 'Click the magic link below to activate your workspace.', has_html: true,
            candidates: [{ kind: 'link', value: 'https://portal.nova-api.example.com/verify?token=demo_tok_94a2', confidence: 0.95 }],
          },
        ],
      });
    }
    if (method === 'POST' && path === '/api/mail/builtin/message') {
      const em = String(body?.email || '').toLowerCase();
      const mid = String(body?.msg_id || 'msg_demo_1');
      return jsonResponse({
        id: mid, email: em, from: 'no-reply@acmespeech.example.com', subject: 'Your AcmeSpeech verification code is 482916',
        date: nowDateTime(), received_at: nowDateTime(), excerpt: 'Verification code: 482916',
        text: 'Hello,\n\nYour one-time verification code is: 482916\n\n(Simulated inbox message in RegisterHub Pure-Frontend Demo)',
        html: '<div style="font-family:sans-serif;padding:16px"><h3>Verify your email</h3><p>Your one-time verification code is:</p><div style="font-size:24px;font-weight:700;letter-spacing:4px">482916</div><p style="color:#71717a;font-size:12px">Simulated message · RegisterHub Live Demo</p></div>',
        candidates: [{ kind: 'code', value: '482916', confidence: 0.99 }],
      });
    }
    if (method === 'POST' && path === '/api/mail/builtin/delete') {
      const rm = new Set((body?.emails || []).map((e) => String(e).toLowerCase()));
      const before = state.builtinMail.length;
      state.builtinMail = state.builtinMail.filter((x) => !rm.has(x.email));
      return jsonResponse({ deleted: before - state.builtinMail.length, stats: calcMailStats() });
    }
    if (method === 'POST' && path === '/api/mail/builtin/cleanup-dead') {
      const before = state.builtinMail.length;
      state.builtinMail = state.builtinMail.filter((x) => x.status !== 'dead');
      return jsonResponse({ deleted: before - state.builtinMail.length, stats: calcMailStats() });
    }
    if (method === 'POST' && path === '/api/mail/builtin/reset') {
      state.builtinMail.forEach((x) => { x.leased = false; x.leased_by = ''; if (x.status === 'dead') x.status = 'unknown'; });
      return jsonResponse({ reset: state.builtinMail.length, stats: calcMailStats() });
    }
    if (method === 'POST' && path === '/api/mail/builtin/messages') {
      const em = String(body?.email || '').toLowerCase();
      const otp = String(randInt(100000, 999999));
      return jsonResponse({
        email: em,
        messages: [
          {
            id: 'msg_demo_1', from: 'no-reply@acmespeech.example.com', subject: `Your AcmeSpeech verification code is ${otp}`,
            received_at: nowDateTime(), excerpt: `Use verification code ${otp} within 10 minutes.`, has_html: true,
            candidates: [{ kind: 'code', value: otp, confidence: 0.99 }],
          },
        ],
      });
    }
    if (method === 'POST' && path === '/api/mail/builtin/lease') {
      const owner = String(body?.owner || 'runner');
      const cand = state.builtinMail.find((x) => !x.leased && (x.status === 'valid' || (body?.include_unknown && x.status === 'unknown'))) || null;
      if (cand) { cand.leased = true; cand.leased_by = owner; cand.use_count = (cand.use_count || 0) + 1; }
      return jsonResponse({ account: cand, stats: calcMailStats() });
    }
    if (method === 'POST' && path === '/api/mail/builtin/release') {
      const em = String(body?.email || '').toLowerCase();
      const hit = state.builtinMail.find((x) => x.email === em);
      if (hit) {
        hit.leased = false;
        hit.leased_by = '';
        if (body?.mark_status && ['valid', 'dead', 'unknown'].includes(body.mark_status)) hit.status = body.mark_status;
      }
      return jsonResponse({ released: Boolean(hit), stats: calcMailStats() });
    }

    // 5c. Built-in Proxy Pool (/api/proxies/builtin/*)
    const calcProxyStats = () => {
      const list = state.builtinProxies;
      return {
        total: list.length,
        enabled: list.filter((x) => x.enabled).length,
        available: list.filter((x) => x.enabled && x.available).length,
        static: list.filter((x) => x.kind === 'static').length,
        residential_gateways: list.filter((x) => x.kind === 'residential_gateway').length,
        api_extracted: list.filter((x) => x.kind === 'api_extract').length,
        subscription_nodes: 0,
        api_sources: state.builtinProxySources.filter((s) => s.kind === 'api_extract').length,
        subscription_sources: 0,
        residential: list.filter((x) => x.residential).length,
        browser_compatible: list.filter((x) => x.enabled && x.available && x.browser_compatible).length,
      };
    };
    const RES_PRESETS = [
      { id: 'eleproxy', label: L('ELEproxy（推荐）', 'ELEproxy (Recommended)'), template: '{user}-country-{country}-session-{session}', placeholder: 'http://api_user:password@gate1.eleip.cc:3000', hint: L('网关 gate1.eleip.cc:3000，HTTP / SOCKS5 同端口，7200 万住宅 IP / 1800 万移动 IP，注册领取免费流量', 'Gateway gate1.eleip.cc:3000, HTTP / SOCKS5 on the same port, 72M residential / 18M mobile IPs, sign up for free traffic'), url: 'https://dashboard.eleproxy.com/login/register?icode=355845', url_label: L('前往 ELEproxy 官网', 'Visit ELEproxy Website') },
      { id: 'zhizhuip', label: L('zhizhuip（推荐）', 'zhizhuip (Recommended)'), template: '{user}_cty_{country}_ss_{session}', placeholder: 'http://username:password@proxy.zhizhuip.com:5001', hint: L('自建海外节点，住宅IP覆盖全球230+国家和地区，可申请免费测试', 'Self-built overseas nodes with residential IP coverage across 230+ countries and regions; free trial available'), url: 'https://www.zhizhuip.com/?ref=RegisterHub&mkt_unit=onecsys', url_label: L('前往zhizhuip官网', 'Visit zhizhuip Website') },
      { id: 'smartproxy', label: 'Smartproxy / Decodo', template: '{user}-country-{country}-session-{session}', placeholder: 'http://base_user:password@gate.smartproxy.com:7000', hint: L('用户名格式：user-country-us-session-xxxx', 'Username format: user-country-us-session-xxxx') },
      { id: 'iproyal', label: 'IPRoyal', template: '{user}_country-{country}_session-{session}', placeholder: 'http://base_user:password@geo.iproyal.com:12321', hint: L('用户名格式：user_country-us_session-xxxx', 'Username format: user_country-us_session-xxxx') },
      { id: 'oxylabs', label: 'Oxylabs', template: 'customer-{user}-cc-{country}-sessid-{session}', placeholder: 'http://base_user:password@pr.oxylabs.io:7777', hint: L('用户名格式：customer-user-cc-us-sessid-xxxx', 'Username format: customer-user-cc-us-sessid-xxxx') },
      { id: 'brightdata', label: 'Bright Data', template: '{user}-country-{country}-session-{session}', placeholder: 'http://brd-customer-xxx-zone-residential:password@brd.superproxy.io:33335', hint: L('用户名格式：brd-customer-xxx-zone-residential-country-us-session-xxxx', 'Username format: brd-customer-xxx-zone-residential-country-us-session-xxxx') },
      { id: 'custom', label: L('自定义模板（含 {session} 占位符）', 'Custom Template (with {session} placeholder)'), template: '{user}-session-{session}', placeholder: 'http://base_user:password@gateway.example.com:8000', hint: L('支持 {user}、{country}、{session} 占位符', 'Supports {user}, {country}, {session} placeholders') },
    ];
    const parseDemoProxyLine = (rawLine, defaultScheme = 'http') => {
      const s = String(rawLine || '').trim();
      let scheme = String(defaultScheme || 'http').toLowerCase();
      let rest = s;
      const mScheme = rest.match(/^([a-z0-9]+):\/\//i);
      if (mScheme) {
        scheme = mScheme[1].toLowerCase();
        rest = rest.slice(mScheme[0].length);
      }
      rest = rest.split(/[/?#]/)[0];
      let hasAuth = false;
      let hostPort = rest;
      if (rest.includes('@')) {
        hasAuth = true;
        hostPort = rest.slice(rest.lastIndexOf('@') + 1);
      } else {
        const parts = rest.split(':');
        if (parts.length >= 4 && /^\d+$/.test(parts[1])) {
          hasAuth = true;
          hostPort = `${parts[0]}:${parts[1]}`;
        }
      }
      const hpIdx = hostPort.lastIndexOf(':');
      const host = (hpIdx > 0 ? hostPort.slice(0, hpIdx) : hostPort).trim() || 'gateway.example';
      const port = hpIdx > 0 ? Number(hostPort.slice(hpIdx + 1)) || 8080 : (scheme.startsWith('socks5') ? 1080 : 8080);
      const browserCompatible = !(scheme.startsWith('socks5') && hasAuth);
      const maskedUrl = `${scheme}://${hasAuth ? '***@' : ''}${host}:${port}`;
      return { scheme, host, port, hasAuth, browserCompatible, maskedUrl };
    };
    const DEMO_KERNEL = { running: false, binary_exists: false, binary_label: L('社区版不含订阅内核', 'Community Edition excludes subscription kernel'), pid: 0, subscription_count: 0, node_count: 0, available_nodes: 0, started_at: 0, last_error: '' };
    if (method === 'GET' && path === '/api/proxies/builtin/presets') {
      return jsonResponse({ presets: RES_PRESETS });
    }
    if (method === 'GET' && path === '/api/proxies/builtin/entries') {
      return jsonResponse({ items: state.builtinProxies.map(viewProxyEntry), sources: state.builtinProxySources.map(viewProxySource), stats: calcProxyStats(), presets: RES_PRESETS, kernel: DEMO_KERNEL });
    }
    if (method === 'GET' && path === '/api/proxies/builtin/sources') {
      return jsonResponse({ sources: state.builtinProxySources.map(viewProxySource), kernel: DEMO_KERNEL, stats: calcProxyStats() });
    }
    if (method === 'GET' && path === '/api/proxies/builtin/kernel/status') {
      return jsonResponse({ kernel: DEMO_KERNEL });
    }
    if (method === 'POST' && (path === '/api/proxies/builtin/kernel/start' || path === '/api/proxies/builtin/kernel/stop' || path === '/api/proxies/builtin/kernel/sync')) {
      return jsonResponse({
        ok: false,
        error: L(
          '开源社区版采用零外部依赖设计：静态代理、动态住宅网关与 API 提取链接已全部开箱可用；订阅托管内核需本地配置 bin/easy_proxies.exe（演示模式）。',
          'Community Edition is zero-dependency: static proxies, residential gateways, and API feeds work out of the box; managed subscription kernel requires local bin/easy_proxies.exe (Demo Mode).'
        ),
        kernel: DEMO_KERNEL,
      });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/import') {
      const scheme = String(body?.default_scheme || 'http');
      const lines = String(body?.text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      let imported = 0;
      for (const line of lines) {
        const parsed = parseDemoProxyLine(line, scheme);
        state.builtinProxies.unshift({
          id: state.builtinProxySeq++, kind: 'static', label: `${parsed.host}:${parsed.port}`, scheme: parsed.scheme, host: parsed.host, port: parsed.port,
          masked_url: parsed.maskedUrl, has_auth: parsed.hasAuth,
          preset: '', session_template: '', country: 'US', enabled: true, available: false, browser_compatible: parsed.browserCompatible,
          exit_ip: '', residential: false, score: 0, grade: '', latency_ms: 0, last_checked_at: 0, last_error: '',
        });
        imported += 1;
      }
      return jsonResponse({ added: imported, imported, updated: 0, skipped: 0, error_count: 0, errors: [], stats: calcProxyStats() });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/gateway') {
      const gwUrl = String(body?.gateway_url || 'http://api_user:pass@gate1.eleip.cc:3000');
      const presetId = String(body?.preset || 'eleproxy');
      const presetMeta = RES_PRESETS.find((p) => p.id === presetId) || RES_PRESETS[0];
      const tpl = String(body?.session_template || presetMeta.template || '').trim();
      if (!tpl.includes('{session}')) {
        return jsonResponse({ error: L('住宅代理用户名模板必须包含 {session} 占位符', 'Residential proxy username template must contain {session} placeholder') }, 400);
      }
      const parsed = parseDemoProxyLine(gwUrl, 'http');
      const cc = String(body?.country || 'US').trim().toUpperCase() || 'US';
      const cleanPresetLabel = String(presetMeta.label || presetId).replace(/[（(](?:推荐|Recommended)[）)]/gi, '').trim();
      const label = String(body?.label || '').trim() || `${cleanPresetLabel} (${cc})`;
      const entry = {
        id: state.builtinProxySeq++, kind: 'residential_gateway', label, scheme: parsed.scheme, host: parsed.host, port: parsed.port,
        masked_url: parsed.maskedUrl, has_auth: parsed.hasAuth, preset: presetId,
        session_template: tpl, country: cc,
        enabled: true, available: true, browser_compatible: parsed.browserCompatible, exit_ip: `198.51.100.${randInt(10, 240)}`, residential: true,
        score: 100, grade: 'S', latency_ms: randInt(110, 220), last_checked_at: Math.floor(Date.now() / 1000), last_error: '',
      };
      state.builtinProxies.unshift(entry);
      return jsonResponse({ ok: true, entry: viewProxyEntry(entry), stats: calcProxyStats() });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/probe') {
      const reqIds = Array.isArray(body?.ids) && body.ids.length ? new Set(body.ids.map(Number)) : null;
      const targets = reqIds ? state.builtinProxies.filter((x) => reqIds.has(x.id)) : state.builtinProxies.filter((x) => x.enabled);
      const nowS = Math.floor(Date.now() / 1000);
      const countries = ['US', 'CA', 'GB', 'JP', 'SG'];
      const results = targets.map((p, idx) => {
        p.available = true;
        p.exit_ip = p.exit_ip || `198.51.100.${randInt(20, 240)}`;
        p.country = p.country || countries[idx % countries.length];
        p.residential = p.kind === 'residential_gateway' || p.residential || idx % 2 === 0;
        p.score = p.residential ? randInt(93, 100) : randInt(82, 90);
        p.grade = p.score >= 90 ? 'S' : 'A';
        p.latency_ms = randInt(115, 295);
        p.last_checked_at = nowS;
        p.last_error = '';
        return { id: p.id, ok: true, available: true, exit_ip: p.exit_ip, score: p.score, grade: p.grade, latency_ms: p.latency_ms };
      });
      return jsonResponse({ checked: results.length, ok_count: results.length, ok: results.length, failed: 0, results, stats: calcProxyStats() });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/toggle') {
      const ids = new Set((body?.ids || []).map(Number));
      state.builtinProxies.forEach((p) => { if (ids.has(p.id)) p.enabled = Boolean(body?.enabled); });
      return jsonResponse({ updated: ids.size, stats: calcProxyStats() });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/delete') {
      const ids = new Set((body?.ids || []).map(Number));
      const before = state.builtinProxies.length;
      state.builtinProxies = state.builtinProxies.filter((p) => !ids.has(p.id));
      return jsonResponse({ deleted: before - state.builtinProxies.length, stats: calcProxyStats() });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/cleanup-dead') {
      const before = state.builtinProxies.length;
      state.builtinProxies = state.builtinProxies.filter((p) => p.available || p.last_checked_at === 0);
      return jsonResponse({ deleted: before - state.builtinProxies.length, stats: calcProxyStats() });
    }
    if (method === 'POST' && path === '/api/proxies/builtin/sources') {
      const src = {
        id: state.builtinProxySourceSeq++, kind: body?.kind || 'api_extract', label: body?.label || L('自定义 API 提取源', 'Custom API Extract Source'),
        masked_url: String(body?.url || '').replace(/([?&](?:key|token|pass|pwd)=)[^&]+/gi, '$1***'),
        default_scheme: body?.default_scheme || 'http', min_available: Number(body?.min_available || 3), ttl_minutes: Number(body?.ttl_minutes || 15),
        enabled: true, last_pulled_at: Math.floor(Date.now() / 1000), last_count: 1, last_error: '', active_entries: 1,
      };
      state.builtinProxySources.unshift(src);
      return jsonResponse({ ok: true, source: viewProxySource(src), sources: state.builtinProxySources.map(viewProxySource), stats: calcProxyStats(), kernel: DEMO_KERNEL });
    }
    const mPxSrc = path.match(/^\/api\/proxies\/builtin\/sources\/(\d+)(?:\/(toggle|pull))?$/);
    if (mPxSrc) {
      const sid = Number(mPxSrc[1]);
      const act = mPxSrc[2];
      const src = state.builtinProxySources.find((s) => s.id === sid);
      if (method === 'DELETE' && !act) {
        state.builtinProxySources = state.builtinProxySources.filter((s) => s.id !== sid);
        return jsonResponse({ ok: true, sources: state.builtinProxySources.map(viewProxySource), stats: calcProxyStats(), kernel: DEMO_KERNEL });
      }
      if (method === 'POST' && act === 'toggle' && src) {
        src.enabled = Boolean(body?.enabled);
        return jsonResponse({ ok: true, sources: state.builtinProxySources.map(viewProxySource), stats: calcProxyStats(), kernel: DEMO_KERNEL });
      }
      if (method === 'POST' && act === 'pull' && src) {
        src.last_pulled_at = Math.floor(Date.now() / 1000);
        src.last_count = 1;
        const srcLabel = viewProxySource(src).label;
        state.builtinProxies.unshift({
          id: state.builtinProxySeq++, kind: 'api_extract', label: `${srcLabel} #${state.builtinProxySeq}`, scheme: src.default_scheme || 'http',
          host: `192.0.2.${randInt(10, 240)}`, port: randInt(20000, 29000), masked_url: `http://192.0.2.${randInt(10, 240)}:23008`,
          has_auth: false, preset: '', session_template: '', country: 'US', source_id: sid, expires_at: Math.floor(Date.now() / 1000) + src.ttl_minutes * 60,
          enabled: true, available: true, browser_compatible: true, exit_ip: `192.0.2.${randInt(10, 240)}`, residential: true, score: 94, grade: 'S',
          latency_ms: randInt(130, 240), last_checked_at: Math.floor(Date.now() / 1000), last_error: '',
        });
        return jsonResponse({ ok: true, pulled: 1, sources: state.builtinProxySources.map(viewProxySource), stats: calcProxyStats(), kernel: DEMO_KERNEL });
      }
    }

    // 6. Tools
    if (method === 'POST' && path === '/api/tools/profile') {
      const cnt = Math.max(1, Math.min(10, Number(body?.count) || 4));
      const profiles = Array.from({ length: cnt }, () => {
        const p = generateProfile(body?.country, body?.state);
        if (body?.email) p.email = String(body.email).trim();
        return p;
      });
      return jsonResponse({
        ok: true,
        count: profiles.length,
        us_states: ['DE', 'OR', 'MT', 'NH', 'AK', 'CA', 'TX', 'WA', 'CO', 'NY', 'FL', 'IL'],
        profiles,
        ...profiles[0],
      });
    }
    if (method === 'POST' && path === '/api/tools/extras') {
      const kind = String(body?.kind || 'tax').toLowerCase();
      const cc = String(body?.country || 'US').toUpperCase();
      const st = String(body?.state || 'DE').toUpperCase();
      const plat = String(body?.platform || 'win_nvidia').toLowerCase();
      const digits = (n) => Array.from({ length: n }, () => randInt(0, 9)).join('');
      let data = {};
      if (kind === 'tax') {
        const p1 = String(randInt(10, 98)), p2 = digits(7);
        data = { country_code: cc, tax_type: cc === 'US' ? 'US EIN (Mock)' : `${cc} VAT / Tax ID (Mock)`, tax_id: `${p1}${p2}`, tax_id_formatted: `${p1}-${p2}`, duns_number: `${digits(2)}-${digits(3)}-${digits(4)}`, company_reg_number: `${st}-${digits(7)}`, vat_number: cc === 'US' ? '' : `${cc}${digits(9)}` };
      } else if (kind === 'phone') {
        const a = String(randInt(212, 899)), b = String(randInt(200, 999)), c = digits(4);
        data = { country_name: cc === 'UK' ? 'United Kingdom' : cc === 'DE' ? 'Germany' : 'United States', country_code: cc === 'UK' ? '+44' : cc === 'DE' ? '+49' : '+1', e164: `+1${a}${b}${c}`, national_number: `${a}${b}${c}`, formatted_national: `(${a}) ${b}-${c}`, carrier_hint: 'Mobile Carrier (Demo)' };
      } else if (kind === 'idcard') {
        const g1 = String(randInt(100, 665)), g2 = String(randInt(10, 99)), g3 = digits(4);
        data = { country_code: cc, state_code: st, id_type: `${cc} Synthetic ID (Mock)`, id_number: `${g1}${g2}${g3}`, id_number_formatted: `${g1}-${g2}-${g3}`, passport_number: `A${digits(8)}`, driver_license: `${st}-D${digits(7)}` };
      } else {
        data = plat === 'mac_apple_silicon'
          ? { os_platform: 'MacIntel', cpu_cores: 10, device_memory_gb: 24, screen_width: 1512, screen_height: 982, device_pixel_ratio: 2, timezone_id: 'America/Los_Angeles', locale: 'en-US', webgl_vendor: 'Apple Inc.', webgl_renderer: 'Apple M3 Pro', audio_sample_rate: 48000 }
          : { os_platform: 'Win32', cpu_cores: 16, device_memory_gb: 32, screen_width: 1920, screen_height: 1080, device_pixel_ratio: 1.25, timezone_id: 'America/New_York', locale: 'en-US', webgl_vendor: 'Google Inc. (NVIDIA)', webgl_renderer: 'ANGLE (NVIDIA GeForce RTX 4060 Direct3D11)', audio_sample_rate: 48000 };
      }
      return jsonResponse({ ok: true, kind, data });
    }
    if (path === '/api/tools/card') {
      // 合规下线：演示站不再生成任何卡号/CVV，算法已从本文件移除。
      return jsonResponse({ ok: false, removed: true, error: '该工具已移除：出于合规原因，不再提供卡号/CVV 生成' }, 410);
    }
    if (method === 'POST' && path === '/api/tools/totp') {
      const r = computeTotp(body?.secret);
      return r.error ? jsonResponse(r, 400) : jsonResponse(r);
    }

    // 7. Studio (Adapters + HAR + Scaffold)
    if (method === 'GET' && path === '/api/studio/adapters') {
      return jsonResponse({ total: state.adapters.length, adapters: state.adapters.map(({ code, ...m }) => m) });
    }
    const mStCode = path.match(/^\/api\/studio\/adapters\/([^/]+)\/code$/);
    if (mStCode) {
      const name = decodeURIComponent(mStCode[1]);
      const ad = state.adapters.find((a) => a.name === name);
      if (!ad) return jsonResponse({ error: `Not found: ${name}` }, 404);
      if (method === 'GET') return jsonResponse({ ok: true, name: ad.name, file: ad.file, code: ad.code });
      if (method === 'POST' || method === 'PUT') {
        const nextCode = String(body?.code || '');
        if (!nextCode.trim()) return jsonResponse({ error: L('代码内容不能为空', 'Code content cannot be empty') }, 400);
        ad.code = nextCode;
        ad.lines = nextCode.split('\n').length;
        return jsonResponse({ ok: true, name: ad.name, file: ad.file, lines: ad.lines });
      }
    }
    if (method === 'POST' && path === '/api/studio/har') {
      const res = parseHarClient(String(body?.har_text || ''), body?.site_name);
      return res.error ? jsonResponse(res, 400) : jsonResponse(res);
    }
    if (method === 'POST' && path === '/api/scaffold') {
      const slug = String(body?.site_name || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
      if (!slug) return jsonResponse({ success: false, ok: false, error: L('请输入站点代号', 'Please enter a site slug') }, 400);
      const url = String(body?.url || '').trim() || `https://${slug}.example.com/signup`;
      const cls = slug.split('_').filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join('') + 'Adapter';
      const code = `"""${cls} (Generated in Demo Mode)."""\nfrom core.adapter import BaseSiteAdapter\n\nclass ${cls}(BaseSiteAdapter):\n    def target_url(self) -> str:\n        return "${url}"\n`;
      if (!state.adapters.some((a) => a.name === slug)) {
        state.adapters.unshift({ name: slug, class_name: cls, tier: 'template', target_url: url, file: `sites/${slug}.py`, lines: code.split('\n').length, code });
      }
      return jsonResponse({ success: true, ok: true, project_name: slug, site: slug, path: `sites/${slug}.py` });
    }

    // 8. Layout
    if (method === 'GET' && path === '/api/layout/presets') return jsonResponse(viewGeometry(state.geometry));
    if (method === 'POST' && path === '/api/layout/auto') {
      if (body?.quad_mode) state.geometry.quad_mode = body.quad_mode;
      if (body?.hex_mode) state.geometry.hex_mode = body.hex_mode;
      state.geometry.calibrated_at = nowDateTime();
      return jsonResponse({ ok: true, geometry: viewGeometry(state.geometry) });
    }
    if (method === 'POST' && path === '/api/layout/update') {
      const pk = String(body?.preset_key || 'single');
      const z = Math.max(0.45, Math.min(1.25, Number(body?.zoom) || 1));
      const map = {
        single: state.geometry.single_concurrency,
        dual: state.geometry.dual_concurrency,
        quad_edge: state.geometry.quad_presets?.edge_2x2,
        quad_compact: state.geometry.quad_presets?.centered_compact,
        hex_edge: state.geometry.hex_presets?.edge_3x2,
        hex_wing: state.geometry.hex_presets?.wing_cascade,
      };
      const block = map[pk];
      if (block?.slots) for (const s of block.slots) s.zoom = Number(z.toFixed(2));
      state.geometry.calibrated_at = nowDateTime();
      return jsonResponse({ ok: true, geometry: viewGeometry(state.geometry) });
    }
    if (method === 'POST' && path === '/api/layout/calibrate') {
      return jsonResponse({
        ok: true,
        message: L(
          `[演示模式] 真机交互标定 (-c ${body?.concurrency || 1}) 需在本地运行 python main.py --web 启动本机 Chrome`,
          `[Demo Mode] Interactive calibration (-c ${body?.concurrency || 1}) requires running python main.py --web locally with Chrome`
        ),
      });
    }
    if (method === 'POST' && path === '/api/layout/demo') {
      return jsonResponse({
        ok: true,
        message: L(
          '[演示模式] 直接点击上方 6 个预设标签，即可实时体验平滑形变与槽位联动',
          '[Demo Mode] Click any of the 6 preset tabs above to preview smooth window morphing & slot synchronization live'
        ),
      });
    }

    // 9. Settings
    if (method === 'GET' && path === '/api/settings/config') return jsonResponse(state.settings);
    if (method === 'POST' && path === '/api/settings/config') {
      state.settings = { ...state.settings, ...(body || {}), edition: 'community' };
      return jsonResponse(state.settings);
    }

    // 10. AI Engine (LLM Profiles & Agent Config)
    const DEFAULT_OPENAI_BASE_URL = 'https://api.openai.com/v1';
    const DEFAULT_ANTHROPIC_BASE_URL = 'https://api.anthropic.com';
    const DEFAULT_GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
    const DEMO_GEMINI_MODELS = [
      { id: 'gemini-2.5-pro', name: 'models/gemini-2.5-pro', context_window: 1048576, inputTokenLimit: 1048576, outputTokenLimit: 65536 },
      { id: 'gemini-2.5-flash', name: 'models/gemini-2.5-flash', context_window: 1048576, inputTokenLimit: 1048576, outputTokenLimit: 65536 },
      { id: 'gemini-2.5-flash-lite', name: 'models/gemini-2.5-flash-lite', context_window: 1048576, inputTokenLimit: 1048576, outputTokenLimit: 65536 },
      { id: 'gemini-3-flash-preview', name: 'models/gemini-3-flash-preview', context_window: 1048576, inputTokenLimit: 1048576, outputTokenLimit: 65536 },
      { id: 'gemini-3.1-pro-preview', name: 'models/gemini-3.1-pro-preview', context_window: 1048576, inputTokenLimit: 1048576, outputTokenLimit: 65536 },
    ];
    const normalizeDemoLlmFormat = (rawFmt, fallback = 'openai') => {
      const f = String(rawFmt || '').trim().toLowerCase();
      if (!f) return fallback;
      if (f === 'responses' || f === 'openai-responses') return 'openai-responses';
      if (f === 'anthropic') return 'anthropic';
      if (f === 'gemini' || f === 'google' || f === 'google-gemini' || f === 'gemini-native') return 'gemini';
      if (f === 'openai') return 'openai';
      return fallback;
    };
    const normalizeDemoLlmBaseUrl = (fmt, rawUrl) => {
      const s = String(rawUrl || '').trim().replace(/\/+$/, '');
      if (s) return s;
      if (fmt === 'gemini') return DEFAULT_GEMINI_BASE_URL;
      if (fmt === 'anthropic') return DEFAULT_ANTHROPIC_BASE_URL;
      return DEFAULT_OPENAI_BASE_URL;
    };
    const defaultDemoModelForFormat = (fmt) => {
      if (fmt === 'gemini') return 'gemini-2.5-pro';
      if (fmt === 'anthropic') return 'claude-sonnet-4-6';
      return 'gpt-4o-mini';
    };
    const inferDemoContextK = (model, fmt) => {
      const m = String(model || '').trim().toLowerCase();
      if (
        fmt === 'gemini' ||
        /^gemini-(?:1\.5|2\.|3|4)/.test(m) ||
        /^(?:gpt-4\.1|gpt-5|gpt-6|deepseek-v4|claude-(?:opus|sonnet)-4[.-]6)/.test(m)
      ) {
        return 1000;
      }
      if (/^claude-/.test(m) || /^o[134]/.test(m)) return 200;
      return 128;
    };
    const collectIncomingDemoKeys = (payload) => {
      const out = [];
      const seen = new Set();
      if (Array.isArray(payload?.api_keys)) {
        for (const item of payload.api_keys) {
          const s = String(item || '').trim();
          if (s && !seen.has(s)) { seen.add(s); out.push(s); }
        }
      }
      const single = String(payload?.api_key || '').trim();
      if (single && !seen.has(single)) { seen.add(single); out.unshift(single); }
      return out;
    };
    const isDefaultBaseUrl = (url) => {
      const s = String(url || '').trim().replace(/\/+$/, '');
      return !s || s === DEFAULT_OPENAI_BASE_URL || s === DEFAULT_ANTHROPIC_BASE_URL || s === DEFAULT_GEMINI_BASE_URL;
    };
    const applyDemoProfileMutation = (existing, payload) => {
      const prevFmt = normalizeDemoLlmFormat(existing?.format, 'openai');
      const fmt = payload?.format !== undefined ? normalizeDemoLlmFormat(payload.format, prevFmt) : prevFmt;
      const model = String(payload?.model ?? existing?.model ?? '').trim() || defaultDemoModelForFormat(fmt);
      let baseUrl;
      if (payload && payload.base_url !== undefined) {
        baseUrl = normalizeDemoLlmBaseUrl(fmt, payload.base_url);
      } else if (existing && payload?.format !== undefined && fmt !== prevFmt && isDefaultBaseUrl(existing.base_url)) {
        baseUrl = normalizeDemoLlmBaseUrl(fmt, '');
      } else {
        baseUrl = normalizeDemoLlmBaseUrl(fmt, existing?.base_url || '');
      }
      const incomingKeys = collectIncomingDemoKeys(payload);
      let keyPool = Array.isArray(existing?.key_pool) ? existing.key_pool.map((k) => ({ ...k })) : [];
      if (incomingKeys.length > 0) {
        keyPool = incomingKeys.map((k) => ({ id: `k_${randHex(4)}`, hint: maskKey(k), key_hint: maskKey(k), state: 'ok', fails: 0 }));
      } else if (!existing && keyPool.length === 0) {
        const defHint = maskKey(fmt === 'gemini' ? 'AIzaSyDemo12345678' : 'sk-demo-12345678');
        keyPool = [{ id: `k_${randHex(4)}`, hint: defHint, key_hint: defHint, state: 'ok', fails: 0 }];
      }
      const ctxVal = payload?.context_window_k != null
        ? Math.max(16, Math.min(1000, Number(payload.context_window_k) || 128))
        : (existing?.context_window_k != null && (!payload?.model || payload.model === existing.model)
            ? existing.context_window_k
            : inferDemoContextK(model, fmt));
      const next = {
        ...(existing || {}),
        ...(payload || {}),
        id: existing ? existing.id : (String(payload?.id || '').trim() || `prof_${randHex(5)}`),
        name: String(payload?.name ?? existing?.name ?? '').trim() || L('自定义渠道', 'Custom Channel'),
        format: fmt,
        model,
        base_url: baseUrl,
        proxy_url: String(payload?.proxy_url ?? existing?.proxy_url ?? '').trim(),
        api_key_hint: keyPool[0]?.hint || existing?.api_key_hint || maskKey(fmt === 'gemini' ? 'AIzaSyDemo12345678' : 'sk-demo-12345678'),
        has_key: keyPool.length > 0 || Boolean(existing?.has_key),
        max_tokens: payload?.max_tokens != null ? Number(payload.max_tokens) : (existing?.max_tokens ?? 4096),
        max_tokens_field: fmt === 'openai' ? (payload?.max_tokens_field || existing?.max_tokens_field || 'max_tokens') : 'max_tokens',
        temperature: payload?.temperature != null ? Number(payload.temperature) : (existing?.temperature ?? 0.2),
        priority: payload?.priority != null ? Number(payload.priority) : (existing?.priority ?? (state.llmProfiles.length + 1)),
        context_window_k: ctxVal,
        model_context_windows: payload?.model_context_windows && typeof payload.model_context_windows === 'object'
          ? { ...payload.model_context_windows }
          : (existing?.model_context_windows ? { ...existing.model_context_windows } : {}),
        model_reasoning_caps: existing?.model_reasoning_caps ? { ...existing.model_reasoning_caps } : {},
        thinking_mode: payload?.thinking_mode || existing?.thinking_mode || 'none',
        reasoning_effort: payload?.reasoning_effort || existing?.reasoning_effort || 'none',
        streaming: payload?.streaming !== undefined ? Boolean(payload.streaming) : (existing?.streaming !== false),
        active: existing ? Boolean(existing.active) : false,
        enabled: payload?.enabled !== undefined ? Boolean(payload.enabled) : (existing?.enabled !== false),
        excluded: payload?.excluded !== undefined ? Boolean(payload.excluded) : Boolean(existing?.excluded),
        key_pool: keyPool,
        key_count: keyPool.length,
        healthy_key_count: keyPool.filter((k) => k.state !== 'resting').length,
        pinned_models: Array.isArray(payload?.pinned_models)
          ? [...payload.pinned_models]
          : (Array.isArray(existing?.pinned_models) ? [...existing.pinned_models] : [model]),
        catalog_models: Array.isArray(payload?.catalog_models)
          ? [...payload.catalog_models]
          : (Array.isArray(existing?.catalog_models) ? [...existing.catalog_models] : []),
        health: existing?.health || { status: 'ok', state: 'ok', last_latency_ms: fmt === 'gemini' ? 215 : 190 },
      };
      delete next.api_key;
      delete next.api_keys;
      if (payload && payload.name !== undefined) delete next._i18n_name;
      return next;
    };

    if (method === 'GET' && path === '/api/llm/profiles') {
      const demoChName = L('DeepSeek V4.1 (演示通道)', 'DeepSeek V4.1 (Demo Channel)');
      return jsonResponse({
        active_id: state.activeLlmId,
        active_profile_id: state.activeLlmId,
        profiles: state.llmProfiles.map(viewLlmProfile),
        pool: { ...state.llmPool },
        retry_policy: { ...state.llmRetryPolicy },
        recent_calls: [
          { id: 'c1', ts: `${todayStr} 20:05:32`, profile_name: demoChName, model: 'deepseek-chat', ok: true, status_code: 200, latency_ms: 5200, input_tokens: 4820, output_tokens: 1140, cache_read_tokens: 3900, cache_hit_pct: 81, tok_s: 158.4, ttft_ms: 420 },
          { id: 'c2', ts: `${todayStr} 18:30:29`, profile_name: demoChName, model: 'deepseek-chat', ok: true, status_code: 200, latency_ms: 4100, input_tokens: 3190, output_tokens: 740, cache_read_tokens: 2400, cache_hit_pct: 75, tok_s: 142.1, ttft_ms: 390 },
        ],
      });
    }
    if (method === 'POST' && path === '/api/llm/pool/config') {
      if (body && typeof body.retry_policy === 'object' && body.retry_policy !== null) {
        state.llmRetryPolicy = { ...body.retry_policy };
      }
      for (const k of ['enabled', 'failover', 'cooldown_s', 'max_failures', 'strategy', 'record_bodies']) {
        if (body && body[k] !== undefined) state.llmPool[k] = body[k];
      }
      return jsonResponse({ ok: true, pool: { ...state.llmPool }, retry_policy: { ...state.llmRetryPolicy } });
    }
    if (method === 'POST' && path === '/api/llm/pool/reset') {
      const targetPid = String(body?.profile_id || '').trim();
      let resetCnt = 0;
      for (const p of state.llmProfiles) {
        if (targetPid && p.id !== targetPid) continue;
        p.health = { status: 'ok', state: 'ok', last_latency_ms: p.health?.last_latency_ms || 180 };
        if (Array.isArray(p.key_pool)) {
          p.key_pool.forEach((k) => { k.state = 'ok'; k.fails = 0; delete k.cooldown_secs; });
          p.healthy_key_count = p.key_pool.length;
        }
        resetCnt += 1;
      }
      return jsonResponse({ ok: true, reset: resetCnt });
    }
    if (method === 'POST' && path === '/api/llm/import-vault') {
      const projFilter = String(body?.project || 'all').trim().toLowerCase();
      const matchedKeys = state.accounts
        .filter((a) => a.has_key && a.credential && (projFilter === 'all' || !projFilter || a.project.toLowerCase() === projFilter))
        .map((a) => a.credential);
      const uniqueKeys = Array.from(new Set(matchedKeys));
      if (!uniqueKeys.length) {
        return jsonResponse({ ok: false, error: L('当前筛选条件下暂无可导入的 API Key', 'No API keys available to import for selected filter') }, 400);
      }
      const pid = String(body?.profile_id || '').trim();
      let prof = pid ? state.llmProfiles.find((p) => p.id === pid) : null;
      if (!prof) {
        const vaultFmt = normalizeDemoLlmFormat(body?.format, 'openai');
        const vaultModel = String(body?.model || '').trim() || defaultDemoModelForFormat(vaultFmt);
        prof = {
          id: pid || `prof_vault_${randHex(4)}`,
          name: String(body?.name || '').trim() || L(`Key 金库导入 (${projFilter || 'all'})`, `Vault Import (${projFilter || 'all'})`),
          format: vaultFmt,
          model: vaultModel,
          base_url: normalizeDemoLlmBaseUrl(vaultFmt, body?.base_url || (vaultFmt === 'openai' ? 'https://api.demo-relay.example/v1' : '')),
          proxy_url: '',
          api_key_hint: maskKey(uniqueKeys[0]),
          has_key: true,
          max_tokens: 4096,
          max_tokens_field: 'max_tokens',
          temperature: 0.2,
          priority: state.llmProfiles.length + 1,
          context_window_k: inferDemoContextK(vaultModel, vaultFmt),
          model_context_windows: {},
          model_reasoning_caps: {},
          thinking_mode: 'none',
          reasoning_effort: 'none',
          streaming: true,
          active: false,
          enabled: true,
          key_pool: [],
          pinned_models: [vaultModel],
          catalog_models: [vaultModel],
          health: { status: 'ok', state: 'ok', last_latency_ms: 190 },
        };
        state.llmProfiles.push(prof);
      }
      const newItems = uniqueKeys.map((k) => ({ id: `k_${randHex(4)}`, hint: maskKey(k), key_hint: maskKey(k), state: 'ok', fails: 0 }));
      prof.key_pool = body?.replace_keys ? newItems : [...(Array.isArray(prof.key_pool) ? prof.key_pool : []), ...newItems];
      prof.key_count = prof.key_pool.length;
      prof.healthy_key_count = prof.key_pool.length;
      prof.api_key_hint = prof.key_pool[0]?.hint || maskKey(uniqueKeys[0]);
      prof.has_key = true;
      return jsonResponse({ ok: true, imported_keys: newItems.length, total_keys: prof.key_count, profile: viewLlmProfile(prof) });
    }
    if (method === 'POST' && path === '/api/llm/profiles') {
      const reqId = String(body?.id || '').trim();
      const existingIdx = reqId ? state.llmProfiles.findIndex((p) => p.id === reqId) : -1;
      if (existingIdx >= 0) {
        const updated = applyDemoProfileMutation(state.llmProfiles[existingIdx], body || {});
        state.llmProfiles[existingIdx] = updated;
        return jsonResponse({ ok: true, profile: viewLlmProfile(updated) });
      }
      const np = applyDemoProfileMutation(null, body || {});
      state.llmProfiles.push(np);
      return jsonResponse({ ok: true, profile: viewLlmProfile(np) });
    }
    const mProfProbeReason = path.match(/^\/api\/llm\/profiles\/([^/]+)\/probe-reasoning$/);
    if (method === 'POST' && mProfProbeReason) {
      const pid = decodeURIComponent(mProfProbeReason[1]);
      const prof = state.llmProfiles.find((p) => p.id === pid);
      if (!prof) return jsonResponse({ ok: false, error: L(`供应商不存在: ${pid}`, `Provider not found: ${pid}`) }, 404);
      const targetModel = String(body?.model || prof.model || 'gpt-5.4-mini').trim();
      const force = Boolean(body?.force);
      prof.model_reasoning_caps = prof.model_reasoning_caps || {};
      if (!force && prof.model_reasoning_caps[targetModel]) {
        return jsonResponse({ ok: true, cached: true, profile_id: pid, model: targetModel, capability: viewReasoningCap(prof.model_reasoning_caps[targetModel]) });
      }
      const ml = targetModel.toLowerCase();
      const nowSec = Math.floor(Date.now() / 1000);
      let cap;
      if (/gpt-5\.4|gpt-5\.3|gpt-5\.2|gpt-6/.test(ml)) {
        cap = {
          status: 'verified', mode: 'graded', control_type: 'levels', vendor: 'openai',
          supported_levels: ['off', 'low', 'medium', 'high', 'xhigh', 'max'], rejected_levels: [],
          wire_style: 'reasoning_effort',
          summary: '实测分档生效（low→max: 24→96 tok · 演示模拟）',
          _i18n_summary: ['实测分档生效（low→max: 24→96 tok · 演示模拟）', 'Verified graded levels (low→max: 24→96 tok · Demo)'],
          samples: {}, probed_at: nowSec,
        };
      } else if (/claude-opus-4-6|claude-opus-4\.6/.test(ml)) {
        cap = {
          status: 'verified', mode: 'graded', control_type: 'levels', vendor: 'anthropic',
          supported_levels: ['off', 'low', 'medium', 'high', 'max'], rejected_levels: [],
          wire_style: 'reasoning_effort',
          summary: '实测分档生效（low→max: 28→88 tok · 演示模拟）',
          _i18n_summary: ['实测分档生效（low→max: 28→88 tok · 演示模拟）', 'Verified graded levels (low→max: 28→88 tok · Demo)'],
          samples: {}, probed_at: nowSec,
        };
      } else if (/claude-(sonnet|haiku|opus)/.test(ml)) {
        cap = {
          status: 'verified', mode: 'toggle', control_type: 'levels', vendor: 'anthropic',
          supported_levels: ['off', 'low', 'medium', 'high'], rejected_levels: [],
          wire_style: 'reasoning_effort',
          summary: '实测开关/高档激活思考（low 无思考 → high 触发思考 · 演示模拟）',
          _i18n_summary: ['实测开关/高档激活思考（low 无思考 → high 触发思考 · 演示模拟）', 'Verified toggle/high thinking (low off → high active · Demo)'],
          samples: {}, probed_at: nowSec,
        };
      } else if (/gemini-2\.5|gemini-3/.test(ml)) {
        cap = {
          status: 'verified', mode: 'graded', control_type: 'levels', vendor: 'google',
          supported_levels: ml.includes('pro') ? ['low', 'medium', 'high'] : ['off', 'low', 'medium', 'high'],
          rejected_levels: [], wire_style: prof.format === 'gemini' ? 'gemini_thinking' : 'reasoning_effort',
          summary: '实测分档生效（low→high: 18→64 tok · 演示模拟）',
          _i18n_summary: ['实测分档生效（low→high: 18→64 tok · 演示模拟）', 'Verified graded levels (low→high: 18→64 tok · Demo)'],
          samples: {}, probed_at: nowSec,
        };
      } else if (/deepseek|qwen3|glm-5|glm-4\.5|kimi-k2/.test(ml)) {
        cap = {
          status: 'accepted', mode: 'fixed', control_type: 'toggle',
          vendor: ml.includes('qwen') ? 'qwen' : ml.includes('glm') ? 'zhipu' : 'deepseek',
          supported_levels: ['off', 'on'], rejected_levels: [],
          wire_style: 'reasoning_effort',
          summary: '接口接收参数，但当前渠道思考量无变化（固定思考 · 演示模拟）',
          _i18n_summary: ['接口接收参数，但当前渠道思考量无变化（固定思考 · 演示模拟）', 'Parameter accepted; fixed thinking budget on this channel (Demo)'],
          samples: {}, probed_at: nowSec,
        };
      } else if (/^o[134]/.test(ml)) {
        cap = {
          status: 'verified', mode: 'graded', control_type: 'levels', vendor: 'openai',
          supported_levels: ['low', 'medium', 'high'], rejected_levels: [],
          wire_style: 'reasoning_effort',
          summary: '实测分档生效（low→high: 20→68 tok · 演示模拟）',
          _i18n_summary: ['实测分档生效（low→high: 20→68 tok · 演示模拟）', 'Verified graded levels (low→high: 20→68 tok · Demo)'],
          samples: {}, probed_at: nowSec,
        };
      } else {
        cap = {
          status: 'unsupported', mode: 'rejected', control_type: 'none', vendor: 'openai',
          supported_levels: [], rejected_levels: [], wire_style: 'none',
          summary: '该模型为非推理模型，无思考档位',
          _i18n_summary: ['该模型为非推理模型，无思考档位', 'Non-reasoning model; no thinking levels supported'],
          samples: {}, probed_at: nowSec,
        };
      }
      prof.model_reasoning_caps[targetModel] = cap;
      return jsonResponse({ ok: true, cached: false, profile_id: pid, model: targetModel, capability: viewReasoningCap(cap) });
    }
    const mProfExport = path.match(/^\/api\/llm\/profiles\/([^/]+)\/export-credentials$/);
    if (method === 'POST' && mProfExport) {
      const pid = decodeURIComponent(mProfExport[1]);
      const prof = state.llmProfiles.find((p) => p.id === pid);
      if (!prof) return jsonResponse({ ok: false, error: L(`供应商不存在: ${pid}`, `Provider not found: ${pid}`) }, 404);
      const demoKey = prof.format === 'gemini'
        ? 'AIzaSyDemo0000000000000000000000000demo'
        : 'sk-rh-demo-00000000000000000000000000demo';
      if (body?.key_id) return jsonResponse({ ok: true, id: pid, key_id: body.key_id, key: demoKey });
      return jsonResponse({
        ok: true, id: pid, name: viewLlmProfile(prof).name, format: prof.format || 'openai',
        base_url: prof.base_url, model: prof.model, keys: [demoKey], key_count: 1,
      });
    }
    const mProfKeys = path.match(/^\/api\/llm\/profiles\/([^/]+)\/keys$/);
    if (method === 'POST' && mProfKeys) {
      const pid = decodeURIComponent(mProfKeys[1]);
      const prof = state.llmProfiles.find((p) => p.id === pid);
      if (!prof) return jsonResponse({ ok: false, error: L(`供应商不存在: ${pid}`, `Provider not found: ${pid}`) }, 404);
      prof.key_pool = Array.isArray(prof.key_pool) ? prof.key_pool : [];
      const act = String(body?.action || 'add').toLowerCase();
      if (act === 'add') {
        const list = Array.isArray(body?.keys) ? body.keys : (body?.key ? [body.key] : []);
        list.forEach((k) => {
          const s = String(k || '').trim();
          if (s) prof.key_pool.push({ id: `k_${randHex(4)}`, hint: maskKey(s), key_hint: maskKey(s), state: 'ok', fails: 0 });
        });
      } else if (act === 'remove' && body?.key_id) {
        prof.key_pool = prof.key_pool.filter((k) => k.id !== body.key_id);
      }
      prof.key_count = prof.key_pool.length;
      prof.healthy_key_count = prof.key_pool.length;
      return jsonResponse({ ok: true, added: 1, removed: 0, profile: viewLlmProfile(prof) });
    }
    const mProf = path.match(/^\/api\/llm\/profiles\/([^/]+)(?:\/(test|activate))?$/);
    if (mProf) {
      const pid = decodeURIComponent(mProf[1]);
      const act = mProf[2];
      if (method === 'POST' && act === 'activate') {
        state.activeLlmId = pid;
        state.llmProfiles.forEach((p) => { p.active = p.id === pid; });
        return jsonResponse({ ok: true, active_id: pid });
      }
      if (method === 'POST' && act === 'test') {
        const prof = state.llmProfiles.find((p) => p.id === pid);
        if (!prof) return jsonResponse({ ok: false, error: L(`供应商不存在: ${pid}`, `Provider not found: ${pid}`) }, 404);
        const fmt = normalizeDemoLlmFormat(prof.format, 'openai');
        const targetModel = String(body?.model || prof.model || defaultDemoModelForFormat(fmt)).trim();
        const isGemini = fmt === 'gemini';
        const latencyMs = isGemini ? randInt(155, 290) : randInt(140, 260);
        const ttftMs = Math.max(80, Math.round(latencyMs * (isGemini ? 0.56 : 0.6)));
        const tokS = isGemini
          ? Number((randInt(1680, 2480) / 10).toFixed(1))
          : Number((randInt(1180, 1960) / 10).toFixed(1));
        const inputTokens = isGemini ? 28 : 24;
        const outputTokens = isGemini ? 12 : 8;
        const activeKeyId = String(body?.key_id || (Array.isArray(prof.key_pool) && prof.key_pool[0]?.id) || '');
        prof.health = { status: 'ok', state: 'ok', last_latency_ms: latencyMs };
        recordDemoUsageCall({
          profileId: prof.id,
          model: targetModel,
          sessionId: '',
          inputTokens,
          outputTokens,
          cacheReadTokens: 0,
          ttftMs,
          tokS,
          latencyMs,
          promptPreview: 'Reply with OK only.',
        });
        return jsonResponse({
          ok: true,
          format: fmt,
          model: targetModel,
          key_id: activeKeyId,
          latency_ms: latencyMs,
          ttft_ms: ttftMs,
          tok_s: tokS,
          input_tokens: inputTokens,
          output_tokens: outputTokens,
          reply: isGemini ? 'OK (Gemini Native REST Demo Ready)' : 'OK (Demo Ready)',
          thinking: '',
          error: '',
        });
      }
      if (method === 'PUT' || method === 'PATCH') {
        const idx = state.llmProfiles.findIndex((p) => p.id === pid);
        if (idx < 0) return jsonResponse({ ok: false, error: L(`供应商不存在: ${pid}`, `Provider not found: ${pid}`) }, 404);
        const updated = applyDemoProfileMutation(state.llmProfiles[idx], body || {});
        state.llmProfiles[idx] = updated;
        return jsonResponse({ ok: true, profile: viewLlmProfile(updated) });
      }
      if (method === 'DELETE') {
        state.llmProfiles = state.llmProfiles.filter((p) => p.id !== pid);
        return jsonResponse({ ok: true });
      }
    }
    if (method === 'POST' && (path === '/api/llm/models' || path === '/api/llm/discover')) {
      const reqPid = String(body?.profile_id || '').trim();
      const savedProf = reqPid ? state.llmProfiles.find((p) => p.id === reqPid) : null;
      const rawBase = String(body?.base_url || (savedProf ? savedProf.base_url : '') || '').trim();
      const isGeminiByUrl = /generativelanguage\.googleapis\.com/i.test(rawBase);
      const rawFmt = String(body?.format || (savedProf ? savedProf.format : '') || '').trim();
      const effFmt = rawFmt
        ? normalizeDemoLlmFormat(rawFmt, isGeminiByUrl ? 'gemini' : 'openai')
        : (isGeminiByUrl ? 'gemini' : 'openai');
      const isGemini = effFmt === 'gemini' || isGeminiByUrl;
      const isAnthropic = !isGemini && (effFmt === 'anthropic' || /api\.anthropic\.com/i.test(rawBase));

      let modelIds;
      let modelData;
      let ctxMap;
      let topContextWindow = 0;
      if (isGemini) {
        modelIds = DEMO_GEMINI_MODELS.map((m) => m.id);
        modelData = DEMO_GEMINI_MODELS.map((m) => ({ ...m }));
        ctxMap = Object.fromEntries(modelIds.map((id) => [id, 1000]));
        topContextWindow = 1048576;
      } else if (isAnthropic) {
        modelIds = ['claude-sonnet-4-6', 'claude-opus-4-6', 'claude-sonnet-4-20250514', 'claude-3-7-sonnet-20250219'];
        ctxMap = {
          'claude-sonnet-4-6': 1000,
          'claude-opus-4-6': 1000,
          'claude-sonnet-4-20250514': 200,
          'claude-3-7-sonnet-20250219': 200,
        };
        modelData = modelIds.map((id) => ({ id, context_window: ctxMap[id] * 1000 }));
        topContextWindow = 1000000;
      } else {
        modelIds = [
          'gpt-5.4-mini', 'gpt-5.4', 'claude-sonnet-4-6', 'claude-opus-4-6',
          'deepseek-v4.1-flash-1017', 'deepseek-reasoner', 'gemini-2.5-flash',
          'qwen3-coder-plus', 'gpt-4o-mini',
        ];
        ctxMap = {
          'gpt-5.4-mini': 1000,
          'gpt-5.4': 1000,
          'claude-sonnet-4-6': 1000,
          'claude-opus-4-6': 1000,
          'deepseek-v4.1-flash-1017': 1000,
          'deepseek-reasoner': 128,
          'gemini-2.5-flash': 1000,
          'qwen3-coder-plus': 256,
          'gpt-4o-mini': 128,
        };
        modelData = modelIds.map((id) => ({ id, context_window: ctxMap[id] >= 1000 ? 1048576 : ctxMap[id] * 1024 }));
        topContextWindow = 1048576;
      }

      const activeModel = String(body?.model || (savedProf ? savedProf.model : '') || modelIds[0] || '').trim();
      const detectedCtxK = ctxMap[activeModel] || inferDemoContextK(activeModel, effFmt);
      let savedFlag = false;
      if (body?.save_catalog && savedProf) {
        savedProf.catalog_models = modelIds.slice();
        savedProf.model_context_windows = { ...(savedProf.model_context_windows || {}), ...ctxMap };
        if (detectedCtxK && (savedProf.context_window_k === 128 || ctxMap[savedProf.model])) {
          savedProf.context_window_k = detectedCtxK;
        }
        savedFlag = true;
      }
      return jsonResponse({
        ok: true,
        format: isGemini ? 'gemini' : effFmt,
        models: modelIds,
        data: modelData,
        context_window: topContextWindow,
        model_context_windows: ctxMap,
        detected_context_window_k: detectedCtxK,
        source_url: `${normalizeDemoLlmBaseUrl(isGemini ? 'gemini' : effFmt, rawBase)}/models`,
        count: modelIds.length,
        saved: savedFlag,
        error: '',
      });
    }
    if (method === 'GET' && path === '/api/llm/usage') {
      return jsonResponse(queryDemoUsage(searchParams));
    }
    if (method === 'GET' && path === '/api/llm/calls') {
      const lim = Math.max(1, Math.min(500, Number(searchParams.get('limit') || 200)));
      return jsonResponse({ ok: true, calls: state.llmCalls.slice(0, lim).map(viewLlmCall), total: state.llmCalls.length });
    }
    const mCallId = path.match(/^\/api\/llm\/calls\/([^/]+)$/);
    if (method === 'GET' && mCallId) {
      const cid = decodeURIComponent(mCallId[1]);
      const hit = state.llmCalls.find((c) => c.id === cid);
      if (!hit) return jsonResponse({ ok: false, error: 'Call log not found' }, 404);
      return jsonResponse({ ok: true, call: viewLlmCall(hit) });
    }
    if (method === 'GET' && path === '/api/llm/magpie/status') return jsonResponse({ available: false, providers: [] });

    if (method === 'GET' && path === '/api/agent/config') {
      return jsonResponse({
        agent: viewAgentConfig(state.agentConfig),
        available_tools: getAvailableTools(),
        skills: state.agentSkills.map(viewSkill),
        guard_rules: state.guardRules.map(viewGuardRule),
        approvals: state.approvals.slice(),
      });
    }
    if ((method === 'PUT' || method === 'POST') && path === '/api/agent/config') {
      const src = body?.agent || body || {};
      const next = { ...state.agentConfig, ...src };
      if (src.name !== undefined) delete next._i18n_name;
      if (src.description !== undefined) delete next._i18n_description;
      if (src.system_prompt !== undefined) delete next._i18n_system_prompt;
      state.agentConfig = next;
      return jsonResponse({
        ok: true,
        agent: viewAgentConfig(state.agentConfig),
        available_tools: getAvailableTools(),
        skills: state.agentSkills.map(viewSkill),
        guard_rules: state.guardRules.map(viewGuardRule),
        approvals: state.approvals.slice(),
      });
    }
    if (method === 'GET' && path === '/api/agent/guard') {
      return jsonResponse({ ok: true, guard_rules: state.guardRules.map(viewGuardRule) });
    }
    if (method === 'POST' && path === '/api/agent/guard') {
      const name = String(body?.name || '').trim();
      const pattern = String(body?.pattern || '').trim();
      if (!name || !pattern) {
        return jsonResponse({ ok: false, error: L('规则名称与匹配正则不能为空', 'Rule name and regex pattern are required') }, 400);
      }
      try { new RegExp(pattern, 'i'); } catch (e) {
        return jsonResponse({ ok: false, error: L(`正则表达式语法错误: ${e.message}`, `Invalid regex pattern: ${e.message}`) }, 400);
      }
      const rid = String(body?.id || '').trim() || `rule_${randHex(5)}`;
      const pol = ['deny', 'ask', 'allow'].includes(String(body?.policy || '').toLowerCase()) ? String(body.policy).toLowerCase() : 'ask';
      const rule = {
        id: rid,
        priority: Math.max(0, Math.min(1000, Number(body?.priority ?? 50) || 50)),
        name,
        tool: String(body?.tool || '*').trim() || '*',
        pattern,
        policy: pol,
        enabled: body?.enabled !== false,
        description: String(body?.description || '').trim(),
      };
      const idx = state.guardRules.findIndex((r) => r.id === rid);
      if (idx >= 0) state.guardRules[idx] = rule;
      else state.guardRules.push(rule);
      return jsonResponse({ ok: true, rule: viewGuardRule(rule), guard_rules: state.guardRules.map(viewGuardRule) });
    }
    if (method === 'POST' && path === '/api/agent/guard/test') {
      let argsVal = body?.args;
      if (typeof argsVal === 'string') {
        try { argsVal = argsVal.trim() ? JSON.parse(argsVal) : {}; } catch { argsVal = { _raw: argsVal }; }
      }
      return jsonResponse(evaluateDemoGuard(body?.tool || '*', argsVal || {}));
    }
    const mGuardDel = path.match(/^\/api\/agent\/guard\/([^/]+)$/);
    if (method === 'DELETE' && (mGuardDel || path === '/api/agent/guard')) {
      const rid = mGuardDel ? decodeURIComponent(mGuardDel[1]) : String(searchParams.get('id') || body?.id || '').trim();
      const before = state.guardRules.length;
      state.guardRules = state.guardRules.filter((r) => r.id !== rid);
      if (state.guardRules.length === before && rid) {
        return jsonResponse({ ok: false, error: L(`未找到拦截规则: ${rid}`, `Guard rule not found: ${rid}`) }, 404);
      }
      return jsonResponse({ ok: true, deleted: rid, guard_rules: state.guardRules.map(viewGuardRule) });
    }
    if (method === 'POST' && path === '/api/agent/approvals/approve-all') {
      const filterIds = Array.isArray(body?.session_ids) && body.session_ids.length ? new Set(body.session_ids.map(String)) : null;
      const approvedIds = [];
      state.approvals.forEach((hit) => {
        if (hit.status !== 'pending') return;
        if (filterIds && !filterIds.has(String(hit.session_id || ''))) return;
        hit.status = 'approved';
        hit.decided_at = nowTime();
        approvedIds.push(hit.id || hit.approval_id);
        const sess = state.agentSessions.find((s) => s.id === hit.session_id);
        if (sess) {
          sess.pending_approval_tool = '';
          if (sess.status === 'waiting_approval') sess.status = 'done';
          pushAgentEvent(sess, { type: 'approval_resolved', approval_id: hit.id || hit.approval_id, status: 'approved' });
        }
      });
      return jsonResponse({ ok: true, approved_ids: approvedIds, resolved_ids: approvedIds, count: approvedIds.length });
    }
    const mApproval = path.match(/^\/api\/agent\/approvals\/([^/]+)$/);
    if (method === 'POST' && mApproval) {
      const aid = decodeURIComponent(mApproval[1]);
      const rawDec = String(body?.decision || '').trim().toLowerCase();
      const upgradeFull = rawDec === 'approve_all';
      const dec = ['approve', 'approved', 'approve_all'].includes(rawDec) ? 'approved' : 'rejected';
      const cleanNote = dec === 'rejected' ? String(body?.note || '').trim().slice(0, 4000) : '';
      const hit = state.approvals.find((a) => a.id === aid || a.approval_id === aid);
      if (hit) {
        hit.status = dec;
        hit.decided_at = nowTime();
        if (cleanNote) hit.note = cleanNote;
        const sess = state.agentSessions.find((s) => s.id === hit.session_id);
        if (sess) {
          sess.pending_approval_tool = '';
          if (upgradeFull) {
            sess.permission_mode = 'full_access';
            pushAgentEvent(sess, { type: 'permission_mode', session_id: sess.id, permission_mode: 'full_access' });
          }
          if (sess.status === 'waiting_approval') {
            sess.status = 'done';
          }
          pushAgentEvent(sess, { type: 'approval_resolved', approval_id: aid, status: dec, ...(cleanNote ? { note: cleanNote } : {}) });
        }
      } else {
        state.approvals.push({
          id: aid,
          approval_id: aid,
          session_id: state.agentSessions[0]?.id || '',
          tool: 'run_adapter_once',
          tool_name: 'run_adapter_once',
          rule_name: 'demo_approval',
          status: dec,
          ...(cleanNote ? { note: cleanNote } : {}),
          created_at: nowTime(),
          decided_at: nowTime(),
        });
      }
      return jsonResponse({
        ok: true,
        id: aid,
        status: dec,
        ...(upgradeFull ? { permission_mode: 'full_access' } : {}),
        ...(cleanNote ? { note: cleanNote } : {}),
      });
    }
    const mSkill = path.match(/^\/api\/agent\/skills\/([^/]+)$/);
    if (mSkill) {
      const skid = decodeURIComponent(mSkill[1]);
      const sk = state.agentSkills.find((x) => x.id === skid || x.name === skid);
      if (!sk) return jsonResponse({ error: 'Skill not found' }, 404);
      if (method === 'GET') {
        const vs = viewSkill(sk);
        return jsonResponse({ ok: true, skill: vs, content: vs.content });
      }
      if (method === 'PUT' || method === 'POST') {
        if (typeof body?.content === 'string') {
          delete sk._i18n_content;
          sk.content = body.content;
        }
        if (typeof body?.enabled === 'boolean') sk.enabled = body.enabled;
        return jsonResponse({ ok: true, skill: viewSkill(sk) });
      }
    }

    // 11. Agent Sessions
    if (method === 'GET' && path === '/api/agent/sessions') {
      const qVal = String(searchParams.get('q') || '').trim().toLowerCase();
      const sortBy = String(searchParams.get('sort_by') || 'updated_at').trim().toLowerCase();
      const incArch = !['0', 'false', 'no'].includes(String(searchParams.get('include_archived') ?? '1').trim().toLowerCase());
      let list = state.agentSessions.map(agentSummary);
      if (!incArch) list = list.filter((it) => !it.archived);
      if (qVal) {
        list = list.filter((it) =>
          String(it.title || '').toLowerCase().includes(qVal) ||
          String(it.target_url || '').toLowerCase().includes(qVal) ||
          String(it.id || '').toLowerCase().includes(qVal) ||
          (it.tags || []).some((tg) => String(tg || '').toLowerCase().includes(qVal))
        );
      }
      list.sort((a, b) => {
        const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;
        if (sortBy === 'steps_count' || sortBy === 'message_count') {
          return Number(b[sortBy] || 0) - Number(a[sortBy] || 0);
        }
        return String(b[sortBy] || b.updated_at || '').localeCompare(String(a[sortBy] || a.updated_at || ''));
      });
      return jsonResponse({ sessions: list, active_session_id: state.activeAgentSid });
    }
    if (method === 'POST' && path === '/api/agent/sessions') {
      const sid = `ag_demo_${randHex(6)}`;
      const activeProf = state.llmProfiles.find((p) => p.id === (body?.llm_profile_id || state.activeLlmId)) || state.llmProfiles[0];
      const mod = String(body?.llm_model || activeProf?.model || 'gpt-5.4-mini');
      const idxNum = state.agentSessions.length + 1;
      const s = {
        id: sid,
        title: body?.title || L(`新注册任务会话 ${idxNum}`, `New Signup Session ${idxNum}`),
        ...(body?.title ? {} : { _i18n_title: [`新注册任务会话 ${idxNum}`, `New Signup Session ${idxNum}`] }),
        pinned: false,
        archived: false,
        permission_mode: body?.permission_mode === 'full_access' || (!body?.permission_mode && state.agentConfig.default_permission_mode === 'full_access') ? 'full_access' : 'standard',
        tags: [],
        status: 'idle', target_url: body?.target_url || '', llm_profile_id: body?.llm_profile_id || state.activeLlmId,
        llm_model: mod, llm_reasoning_effort: String(body?.llm_reasoning_effort || ''), model: mod,
        steps_count: 0, input_tokens: 0, output_tokens: 0,
        last_seq: 0, created_at: nowDateTime().slice(0, 16), updated_at: nowDateTime().slice(0, 16),
        plan_steps: [], usage: { input_tokens: 0, output_tokens: 0, total_tokens: 0 }, uploads: [], queued_messages: [], checkpoints: [], messages: [], side_questions: [], events: [],
      };
      state.agentSessions.unshift(s);
      broadcastOverview('session_created', s);
      return jsonResponse({ ok: true, session: viewAgentSession(s) });
    }
    const mAgPerm = path.match(/^\/api\/agent\/sessions\/([^/]+)\/permission-mode$/);
    if (method === 'PATCH' && mAgPerm) {
      const sid = decodeURIComponent(mAgPerm[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      const rawPm = String(body?.permission_mode || body?.mode || '').trim().toLowerCase();
      if (rawPm !== 'standard' && rawPm !== 'full_access') {
        return jsonResponse({ ok: false, error: 'Invalid permission_mode' }, 400);
      }
      sess.permission_mode = rawPm;
      pushAgentEvent(sess, { type: 'permission_mode', session_id: sid, permission_mode: rawPm });
      return jsonResponse({ ok: true, session_id: sid, permission_mode: rawPm, session: viewAgentSession(sess) });
    }
    if (method === 'POST' && path === '/api/agent/sessions/import-handoff') {
      const md = String(body?.markdown || '').trim();
      if (!md) return jsonResponse({ ok: false, error: L('接力单内容不能为空', 'Handoff markdown cannot be empty') }, 400);
      const mTitle = md.match(/^#\s+(.+)$/m);
      const mUrl = md.match(/https?:\/\/[^\s)>'"]+/);
      const title = mTitle ? mTitle[1].slice(0, 60) : L('导入的接力会话 (Demo)', 'Imported Handoff Session (Demo)');
      const url = mUrl ? mUrl[0] : 'https://example.com/signup';
      const sid = `ag_handoff_${randHex(5)}`;
      const s = {
        id: sid, title, status: 'idle', target_url: url,
        llm_profile_id: body?.llm_profile_id || state.activeLlmId,
        llm_model: body?.llm_model || 'gpt-5.4-mini', llm_reasoning_effort: '', model: body?.llm_model || 'gpt-5.4-mini',
        steps_count: 0, input_tokens: 0, output_tokens: 0, last_seq: 1,
        created_at: nowDateTime().slice(0, 16), updated_at: nowDateTime().slice(0, 16),
        plan_steps: [{ id: 'hp1', title: L('按接力单上下文继续推进验证', 'Continue verification from imported handoff context'), _i18n_title: ['按接力单上下文继续推进验证', 'Continue verification from imported handoff context'], status: 'pending' }],
        usage: { input_tokens: 0, output_tokens: 0, total_tokens: 0 },
        uploads: [],
        queued_messages: [],
        checkpoints: [],
        messages: [{ id: `m_h_${Date.now()}`, role: 'system', content: L('已从脱敏接力单导入会话上下文（纯前端演示）。', 'Imported session context from redacted handoff note (frontend demo).'), _i18n_content: ['已从脱敏接力单导入会话上下文（纯前端演示）。', 'Imported session context from redacted handoff note (frontend demo).'], ts: nowDateTime() }],
        side_questions: [],
        events: [],
      };
      state.agentSessions.unshift(s);
      return jsonResponse({
        ok: true, session: viewAgentSession(s),
        parsed: { is_handoff: true, source_edition: 'community', status: 'in_progress', site_slug: 'demo_handoff', target_url: url, has_adapter_code: md.includes('```python'), suggested_title: title },
        initial_prompt: L('请基于导入的接力单继续推进。', 'Please continue based on the imported handoff note.'), started: false,
      });
    }
    const mAgBase = path.match(/^\/api\/agent\/sessions\/([^/]+)$/);
    if (mAgBase) {
      const sid = decodeURIComponent(mAgBase[1]);
      const idx = state.agentSessions.findIndex((x) => x.id === sid);
      if (idx < 0) return jsonResponse({ error: 'Not found' }, 404);
      const sess = state.agentSessions[idx];
      if (method === 'GET') return jsonResponse({ ok: true, session: viewAgentSession(sess) });
      if (method === 'PATCH') {
        let switched = false;
        if (body?.title) {
          delete sess._i18n_title;
          sess.title = String(body.title).slice(0, 80);
        }
        if (body?.llm_profile_id !== undefined) {
          const nextP = body.llm_profile_id === '__follow_global__' ? '' : String(body.llm_profile_id || '');
          if (nextP !== sess.llm_profile_id) { sess.llm_profile_id = nextP; switched = true; }
        }
        if (body?.llm_model !== undefined) {
          const activeProf = state.llmProfiles.find((p) => p.id === (sess.llm_profile_id || state.activeLlmId)) || state.llmProfiles[0];
          const nextM = body.llm_model === '__follow_profile__' ? '' : String(body.llm_model || '');
          if (nextM !== sess.llm_model) { sess.llm_model = nextM; switched = true; }
          sess.model = nextM || activeProf?.model || '';
        }
        if (body?.llm_reasoning_effort !== undefined) {
          sess.llm_reasoning_effort = String(body.llm_reasoning_effort || '').trim();
        } else if (switched) {
          sess.llm_reasoning_effort = '';
        }
        if (body?.target_url !== undefined) sess.target_url = String(body.target_url || '').trim();
        if (body?.pinned !== undefined) sess.pinned = Boolean(body.pinned);
        if (body?.archived !== undefined) sess.archived = Boolean(body.archived);
        if (Array.isArray(body?.tags)) sess.tags = body.tags.map((t) => String(t || '').trim().slice(0, 32)).filter(Boolean).slice(0, 8);
        return jsonResponse({ ok: true, session: agentSummary(sess) });
      }
      if (method === 'DELETE') {
        const [removed] = state.agentSessions.splice(idx, 1);
        const filePrefix = `${sid}/`;
        for (const k of Array.from(state.sessionFiles.keys())) {
          if (k.startsWith(filePrefix)) state.sessionFiles.delete(k);
        }
        state.btwQueues.delete(sid);
        state.sideQuestionStreams.get(sid)?.();
        if (removed) broadcastOverview('session_deleted', removed);
        return jsonResponse({ ok: true });
      }
    }
    const mAgFilePreview = path.match(/^\/api\/agent\/sessions\/([^/]+)\/file-preview$/);
    if (method === 'GET' && mAgFilePreview) {
      const sid = decodeURIComponent(mAgFilePreview[1]);
      const subpath = String(searchParams.get('subpath') || '').trim();
      const hit = state.sessionFiles.get(`${sid}/${subpath}`) || state.sessionFiles.get(`${sid}/uploads/${subpath}`);
      const name = subpath.split('/').pop() || 'preview.txt';
      const rawText = hit && typeof hit.text === 'string'
        ? hit.text
        : L(`# 演示附件预览 (${name})\n该文件为纯前端演示环境中的模拟文本附件。`, `# Demo Attachment Preview (${name})\nSimulated text attachment in pure-frontend demo mode.`);
      return jsonResponse({
        ok: true,
        name,
        subpath,
        size_bytes: rawText.length,
        truncated: false,
        text: rawText,
        content: rawText,
      });
    }
    const mFleetPreview = path.match(/^\/api\/fleet\/([^/]+)\/file-preview$/);
    if (method === 'GET' && mFleetPreview) {
      const proj = decodeURIComponent(mFleetPreview[1]);
      const relPath = String(searchParams.get('rel_path') || '').trim();
      const name = relPath.split('/').pop() || `${proj}.txt`;
      const rawText = L(
        `# ${proj} · ${relPath || name}\n# 纯前端静态演示预览（零真实凭据）\nexample.user@demo.invalid----DemoPass#2026----demo_user----sk-demo-sample-000000000000`,
        `# ${proj} · ${relPath || name}\n# Static frontend demo preview (zero real credentials)\nexample.user@demo.invalid----DemoPass#2026----demo_user----sk-demo-sample-000000000000`
      );
      return jsonResponse({
        ok: true,
        name,
        rel_path: relPath,
        size_bytes: rawText.length,
        truncated: false,
        text: rawText,
        content: rawText,
      });
    }
    const mAgFork = path.match(/^\/api\/agent\/sessions\/([^/]+)\/fork$/);
    if (method === 'POST' && mAgFork) {
      const sid = decodeURIComponent(mAgFork[1]);
      const orig = state.agentSessions.find((x) => x.id === sid);
      if (!orig) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      const mid = String(body?.message_id || '').trim();
      let newMsgs = (orig.messages || []).map((m) => JSON.parse(JSON.stringify(m)));
      if (mid) {
        const mIdx = newMsgs.findIndex((m) => m.id === mid);
        if (mIdx < 0) return jsonResponse({ ok: false, error: L('消息不存在', 'Message not found') }, 404);
        newMsgs = newMsgs.slice(0, mIdx + 1);
      }
      const newSid = `ag_fork_${randHex(5)}`;
      const oldPrefix = `${sid}/`;
      for (const [k, v] of Array.from(state.sessionFiles.entries())) {
        if (k.startsWith(oldPrefix)) {
          state.sessionFiles.set(`${newSid}/${k.slice(oldPrefix.length)}`, { ...v });
        }
      }
      const rewriteUrl = (u) => {
        if (typeof u !== 'string' || !u) return u;
        return u
          .replace(`/api/agent/sessions/${sid}/files/`, `/api/agent/sessions/${newSid}/files/`)
          .replace(`/api/agent/sessions/${encodeURIComponent(sid)}/files/`, `/api/agent/sessions/${encodeURIComponent(newSid)}/files/`);
      };
      const forkedUploads = Array.isArray(orig.uploads)
        ? orig.uploads.map((u) => {
            const copy = JSON.parse(JSON.stringify(u));
            if (copy.url) copy.url = rewriteUrl(copy.url);
            if (typeof copy.path === 'string') copy.path = copy.path.replace(`/${sid}/`, `/${newSid}/`);
            return copy;
          })
        : [];
      newMsgs.forEach((m) => {
        if (Array.isArray(m.images)) {
          m.images = m.images.map((im) => ({ ...im, ...(im.url ? { url: rewriteUrl(im.url) } : {}) }));
        }
        if (typeof m.screenshot_url === 'string' && m.screenshot_url) {
          m.screenshot_url = rewriteUrl(m.screenshot_url);
        }
      });
      const baseTitle = (orig._i18n_title ? L(orig._i18n_title[0], orig._i18n_title[1]) : orig.title) || 'Demo';
      const customTitle = String(body?.title || '').trim();
      const forked = {
        ...JSON.parse(JSON.stringify(orig)),
        id: newSid,
        title: customTitle || `${baseTitle.slice(0, 64)} · ${L('分叉', 'Fork')}`,
        pinned: false,
        archived: false,
        status: 'idle',
        error: '',
        messages: newMsgs,
        uploads: forkedUploads,
        queued_messages: [],
        checkpoints: [],
        side_questions: [],
        events: [],
        last_seq: 0,
        steps_count: newMsgs.filter((m) => m.role === 'tool').length,
        created_at: nowDateTime().slice(0, 16),
        updated_at: nowDateTime().slice(0, 16),
      };
      delete forked._i18n_title;
      state.agentSessions.unshift(forked);
      return jsonResponse({ ok: true, session: viewAgentSession(forked) });
    }
    const mAgRewind = path.match(/^\/api\/agent\/sessions\/([^/]+)\/rewind$/);
    if (method === 'POST' && mAgRewind) {
      const sid = decodeURIComponent(mAgRewind[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      if (sess.status === 'running') return jsonResponse({ ok: false, error: L('会话运行中，请先停止', 'Session running') }, 409);
      const mid = String(body?.message_id || '').trim();
      const mIdx = (sess.messages || []).findIndex((m) => m.id === mid);
      if (mIdx < 0) return jsonResponse({ ok: false, error: L('消息不存在', 'Message not found') }, 404);
      const targetMsg = sess.messages[mIdx];
      if (targetMsg.role !== 'user') return jsonResponse({ ok: false, error: L('仅支持从用户消息回溯', 'Can only rewind from user message') }, 400);
      const rewoundText = targetMsg._i18n_content ? L(targetMsg._i18n_content[0], targetMsg._i18n_content[1]) : String(targetMsg.content || '');
      sess.messages = sess.messages.slice(0, mIdx);
      sess.steps_count = sess.messages.filter((m) => m.role === 'tool').length;
      sess.status = 'idle';
      sess.error = '';
      sess.updated_at = nowDateTime().slice(0, 16);
      return jsonResponse({ ok: true, rewound_text: rewoundText, session: viewAgentSession(sess) });
    }
    const mAgShare = path.match(/^\/api\/agent\/sessions\/([^/]+)\/share$/);
    if (method === 'POST' && mAgShare) {
      const sess = state.agentSessions.find((x) => x.id === decodeURIComponent(mAgShare[1]));
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      const vs = viewAgentSession(sess);
      const incCode = body?.include_code !== false;
      const md = [
        L(`# RegisterHub 脱敏接力单 · ${vs.title}`, `# RegisterHub Redacted Handoff · ${vs.title}`),
        '',
        L('- 来源版本：community (Online Demo)', '- Source Edition: community (Online Demo)'),
        L(`- 目标入口：${vs.target_url || 'https://console.acmespeech.example.com/signup'}`, `- Target URL: ${vs.target_url || 'https://console.acmespeech.example.com/signup'}`),
        L('- 当前状态：已跑通（示例演示）', '- Status: Passed (Demo Simulation)'),
        '',
        L('## 关键发现与协议链路', '## Key Findings & Protocol Flow'),
        L('- 表单选择器：`#email` / `#new-password` / `button[type="submit"]`', '- Form Selectors: `#email` / `#new-password` / `button[type="submit"]`'),
        L('- 认证与提 Key：邮件 6 位 OTP 校验后走 REST 接口直接签发 API Key', '- Auth & Key Minting: Verify 6-digit email OTP, then mint API Key directly via REST'),
        ...(incCode ? ['', L('## 适配器代码快照（已脱敏）', '## Adapter Code Snapshot (Redacted)'), '```python', 'class AcmeSpeechAdapter(BaseSiteAdapter):', '    target_url = "https://console.acmespeech.example.com/signup"', '```'] : []),
      ].join('\n');
      return jsonResponse({
        ok: true, markdown: md, filename: `${sess.id}.handoff.md`,
        status: 'passed', status_label: L('已跑通', 'Passed'), site_slug: 'acmespeech',
        target_url: sess.target_url || '', title: vs.title,
        adapter_file: 'sites/acmespeech.py', has_adapter_code: incCode,
        llm_refined: Boolean(body?.use_llm_refine),
        redaction_stats: { secrets: 2, emails: 1, proxies: 0, paths: 0, accounts: 1, total: 4 },
        char_count: md.length,
      });
    }
    const mAgMsg = path.match(/^\/api\/agent\/sessions\/([^/]+)\/message$/);
    if (method === 'POST' && mAgMsg) {
      const sid = decodeURIComponent(mAgMsg[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ error: 'Not found' }, 404);
      const content = String(body?.content || body?.message || '').trim();
      const targetUrl = String(body?.target_url || '').trim();
      const normImages = normalizeDemoSessionImages(sid, body?.images, sess);
      if (!content && normImages.length === 0) {
        return jsonResponse({ error: L('请输入指令或附带图片', 'Please enter an instruction or attach an image') }, 400);
      }
      if (sess.status === 'running' && String(body?.mode || '').toLowerCase() === 'queue') {
        sess.queued_messages = Array.isArray(sess.queued_messages) ? sess.queued_messages : [];
        const qItem = {
          id: `q_${randHex(5)}`,
          content,
          ...(normImages.length > 0 ? { images: normImages } : {}),
          target_url: targetUrl,
          llm_profile_id: String(body?.llm_profile_id || ''),
          llm_model: String(body?.llm_model || ''),
          goal_mode: Boolean(body?.goal_mode),
          ts: nowTime(),
        };
        sess.queued_messages.push(qItem);
        pushAgentEvent(sess, { type: 'queue_updated', queued_messages: sess.queued_messages.slice() });
        return jsonResponse({ ok: true, queued: true, item: qItem, queue_item: qItem, queued_messages: sess.queued_messages.slice(), session: viewAgentSession(sess) });
      }
      startSimulatedAgentTurn(sess, content, targetUrl, normImages);
      return jsonResponse({ ok: true, session: agentSummary(sess) });
    }
    const mAgCps = path.match(/^\/api\/agent\/sessions\/([^/]+)\/checkpoints$/);
    if (method === 'GET' && mAgCps) {
      const sid = decodeURIComponent(mAgCps[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      const cps = Array.isArray(sess.checkpoints) ? sess.checkpoints : [];
      return jsonResponse({ ok: true, session_id: sid, count: cps.length, checkpoints: cps });
    }
    const mAgCpRestore = path.match(/^\/api\/agent\/sessions\/([^/]+)\/checkpoints\/([^/]+)\/restore$/);
    if (method === 'POST' && mAgCpRestore) {
      const sid = decodeURIComponent(mAgCpRestore[1]);
      const cpId = decodeURIComponent(mAgCpRestore[2]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      sess.checkpoints = Array.isArray(sess.checkpoints) ? sess.checkpoints : [];
      const hit = sess.checkpoints.find((c) => c.id === cpId) || sess.checkpoints[0];
      const backupId = `pre_restore_${randHex(4)}`;
      const proj = hit?.site || 'acmespeech';
      const file = hit?.file || `sites/${proj}.py`;
      const lines = Number(hit?.lines_before || 48);
      sess.checkpoints.unshift({
        id: backupId,
        site: proj,
        file,
        kind: 'pre_restore',
        existed_before: true,
        created_at: nowDateTime(),
        lines_before: lines,
        lines_after: lines,
      });
      pushAgentEvent(sess, {
        type: 'system_msg',
        content: L(`已将 ${file} 回滚至检查点 ${cpId}（备份 ${backupId} · 演示模拟）`, `Restored ${file} to checkpoint ${cpId} (backup ${backupId} · Demo)`),
      });
      return jsonResponse({
        ok: true,
        session_id: sid,
        checkpoint_id: cpId,
        backup_checkpoint_id: backupId,
        project: proj,
        file,
        deleted: false,
        restored_lines: lines,
      });
    }
    const mAgUpload = path.match(/^\/api\/agent\/sessions\/([^/]+)\/upload$/);
    if (method === 'POST' && mAgUpload) {
      const sid = decodeURIComponent(mAgUpload[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      const rawB64 = String(body?.content_b64 || body?.content_base64 || '');
      const { dataMime, cleanB64 } = parseBase64Payload(rawB64);
      const decodedBytes = cleanB64 ? decodeBase64ToBytes(cleanB64) : new Uint8Array(0);
      const bytesLen = decodedBytes
        ? decodedBytes.length
        : (cleanB64 ? Math.max(0, Math.floor((cleanB64.replace(/=+$/, '').length * 3) / 4)) : 0);

      const rawName = String(body?.filename || body?.name || '').replace(/^.*[\\/]/, '');
      const cleanedBase = rawName.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._]+|[._]+$/g, '');
      const defaultName = dataMime && IMAGE_MIME_EXT[dataMime] ? `image${IMAGE_MIME_EXT[dataMime]}` : 'upload.txt';
      const baseCandidate = cleanedBase || defaultName;
      const dotIdx = baseCandidate.lastIndexOf('.');
      const stem = dotIdx > 0 ? baseCandidate.slice(0, dotIdx) : baseCandidate;
      let ext = dotIdx > 0 ? baseCandidate.slice(dotIdx).toLowerCase() : '';
      const detectedImgMime = sniffDemoImageMime(decodedBytes, baseCandidate, dataMime);
      if (!ext && detectedImgMime && IMAGE_MIME_EXT[detectedImgMime]) {
        ext = IMAGE_MIME_EXT[detectedImgMime];
      }

      sess.uploads = Array.isArray(sess.uploads) ? sess.uploads : [];
      const existingNames = new Set(sess.uploads.map((u) => u && u.name));
      let safeName = `${stem}${ext}`;
      let dupIdx = 1;
      while (existingNames.has(safeName) || state.sessionFiles.has(`${sid}/uploads/${safeName}`)) {
        safeName = `${stem}-${dupIdx}${ext}`;
        dupIdx += 1;
      }

      const subpath = `uploads/${safeName}`;
      const isImage = Boolean(detectedImgMime);
      const mime = isImage ? detectedImgMime : (dataMime || TEXT_EXT_MIME[ext] || 'application/octet-stream');
      const fileUrl = buildDemoSessionFileUrl(sid, subpath);
      if (isImage) {
        state.sessionFiles.set(`${sid}/${subpath}`, {
          mime,
          b64: cleanB64,
          bytesLen,
        });
      }
      const fileMeta = {
        name: safeName,
        path: `results/agent_sessions/${sid}/${subpath}`,
        subpath,
        is_image: isImage,
        mime,
        url: fileUrl,
        size_bytes: bytesLen,
        uploaded_at: nowDateTime(),
      };
      sess.uploads.push(fileMeta);
      pushAgentEvent(sess, { type: 'file_uploaded', file: fileMeta });
      return jsonResponse({ ok: true, file: fileMeta, uploads: sess.uploads.slice() });
    }
    const mAgFile = path.match(/^\/api\/agent\/sessions\/([^/]+)\/files\/(.+)$/);
    if (method === 'GET' && mAgFile) {
      const sid = decodeURIComponent(mAgFile[1]);
      const cleanSub = mAgFile[2]
        .split('/')
        .map((seg) => {
          try { return decodeURIComponent(seg); } catch { return seg; }
        })
        .join('/')
        .replace(/\\/g, '/')
        .replace(/^\/+/, '');
      if (!cleanSub || cleanSub.includes('\0') || cleanSub.split('/').includes('..')) {
        return jsonResponse({ ok: false, error: L('非法的文件路径', 'Invalid file path') }, 400);
      }
      const hit = state.sessionFiles.get(`${sid}/${cleanSub}`);
      if (hit && hit.b64) {
        const bytes = decodeBase64ToBytes(hit.b64);
        if (bytes && bytes.length > 0) {
          return new Response(bytes, {
            status: 200,
            headers: {
              'Content-Type': hit.mime || 'image/png',
              'Cache-Control': 'no-store',
              'X-Content-Type-Options': 'nosniff',
            },
          });
        }
      }
      const isDemoSampleReq =
        /\.(png|jpe?g|webp|gif|svg)$/i.test(cleanSub) &&
        (Boolean(hit) || /^captures\//i.test(cleanSub) || /(demo|sample|preview|screenshot|snapshot)/i.test(cleanSub));
      if (isDemoSampleReq) {
        const svgBytes = makeDemoFallbackSvgBytes(cleanSub.split('/').pop() || 'Demo Snapshot', cleanSub);
        return new Response(svgBytes, {
          status: 200,
          headers: {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }
      return jsonResponse({ ok: false, error: L('会话文件不存在', 'Session file not found') }, 404);
    }
    const mAgCompact = path.match(/^\/api\/agent\/sessions\/([^/]+)\/compact$/);
    if (method === 'POST' && mAgCompact) {
      const sid = decodeURIComponent(mAgCompact[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      if (sess.status === 'running') {
        return jsonResponse({ ok: false, error: L('会话执行中，请等待完成或先停止后再压缩', 'Session is running; stop or wait before compacting') }, 409);
      }
      const beforeMsgs = (sess.messages || []).length;
      const tokensBefore = Math.max(1200, Number(sess.context_tokens || sess.input_tokens || 4200));
      const tokensAfter = Math.max(420, Math.round(tokensBefore * 0.28));
      const customIns = String(body?.custom_instructions || '').trim();
      const summaryText = L(
        `## 上下文检查点（演示压缩）\n- 站点目标：\`${sess.target_url || 'https://console.acmespeech.example.com/signup'}\`\n- 已保留关键选择器、试跑结果与凭据落盘状态${customIns ? `\n- 聚焦指令：${customIns}` : ''}`,
        `## Context Checkpoint (Demo Compaction)\n- Target: \`${sess.target_url || 'https://console.acmespeech.example.com/signup'}\`\n- Preserved verified selectors, test results & credential status${customIns ? `\n- Focus: ${customIns}` : ''}`
      );
      const compMsg = {
        id: `cmp_${randHex(4)}`,
        role: 'compaction',
        content: summaryText,
        tokens_before: tokensBefore,
        tokens_after: tokensAfter,
        dropped_messages: Math.max(1, beforeMsgs - 1),
        kept_messages: Math.min(2, beforeMsgs),
        touched_sites: ['acmespeech'],
        touched_files: ['sites/acmespeech.py'],
        auto: false,
        custom_instructions: customIns,
        model: sess.model || 'gpt-5.4-mini',
        ts: nowTime(),
      };
      sess.messages.push(compMsg);
      sess.context_tokens = tokensAfter;
      sess.updated_at = nowDateTime().slice(0, 16);
      pushAgentEvent(sess, { type: 'compaction', ...compMsg });
      return jsonResponse({
        ok: true,
        compacted: true,
        summary: summaryText,
        tokens_before: tokensBefore,
        tokens_after: tokensAfter,
        dropped_messages: compMsg.dropped_messages,
        kept_messages: compMsg.kept_messages,
        touched_sites: compMsg.touched_sites,
        touched_files: compMsg.touched_files,
        before: beforeMsgs,
        after: sess.messages.length,
        message: L('已完成上下文真压缩（演示模拟）', 'Context compacted (Demo)'),
        session: viewAgentSession(sess),
      });
    }
    const mAgQueueBase = path.match(/^\/api\/agent\/sessions\/([^/]+)\/queue$/);
    if (mAgQueueBase) {
      const sid = decodeURIComponent(mAgQueueBase[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      sess.queued_messages = Array.isArray(sess.queued_messages) ? sess.queued_messages : [];
      if (method === 'GET') {
        return jsonResponse({ ok: true, session_id: sid, queued_messages: sess.queued_messages.slice() });
      }
      if (method === 'POST') {
        const content = String(body?.content || body?.message || '').trim();
        const normImages = normalizeDemoSessionImages(sid, body?.images, sess);
        if (!content && normImages.length === 0) {
          return jsonResponse({ ok: false, error: L('排队指令或图片不能为空', 'Queued message or image cannot be empty') }, 400);
        }
        const qItem = {
          id: `q_${randHex(5)}`,
          content,
          ...(normImages.length > 0 ? { images: normImages } : {}),
          target_url: String(body?.target_url || '').trim(),
          llm_profile_id: String(body?.llm_profile_id || ''),
          llm_model: String(body?.llm_model || ''),
          goal_mode: Boolean(body?.goal_mode),
          ts: nowTime(),
        };
        sess.queued_messages.push(qItem);
        pushAgentEvent(sess, { type: 'queue_updated', queued_messages: sess.queued_messages.slice() });
        return jsonResponse({ ok: true, session_id: sid, item: qItem, queue_item: qItem, queued_messages: sess.queued_messages.slice() });
      }
    }
    const mAgQueueSteer = path.match(/^\/api\/agent\/sessions\/([^/]+)\/queue\/([^/]+)\/steer$/);
    if (method === 'POST' && mAgQueueSteer) {
      const sid = decodeURIComponent(mAgQueueSteer[1]);
      const qid = decodeURIComponent(mAgQueueSteer[2]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      sess.queued_messages = Array.isArray(sess.queued_messages) ? sess.queued_messages : [];
      const idx = sess.queued_messages.findIndex((q) => q.id === qid);
      const item = idx >= 0 ? sess.queued_messages.splice(idx, 1)[0] : null;
      const snap = sess.queued_messages.slice();
      pushAgentEvent(sess, { type: 'queue_updated', queued_messages: snap });
      if (item && (item.content || (Array.isArray(item.images) && item.images.length > 0)) && sess.status !== 'running') {
        startSimulatedAgentTurn(sess, item.content || '', item.target_url || '', item.images || []);
      }
      return jsonResponse({ ok: true, steered: true, queued_messages: snap, session: viewAgentSession(sess) });
    }
    const mAgQueueDel = path.match(/^\/api\/agent\/sessions\/([^/]+)\/queue\/([^/]+)$/);
    if (method === 'DELETE' && mAgQueueDel) {
      const sid = decodeURIComponent(mAgQueueDel[1]);
      const qid = decodeURIComponent(mAgQueueDel[2]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      sess.queued_messages = (Array.isArray(sess.queued_messages) ? sess.queued_messages : []).filter((q) => q.id !== qid);
      const snap = sess.queued_messages.slice();
      pushAgentEvent(sess, { type: 'queue_updated', queued_messages: snap });
      return jsonResponse({ ok: true, session_id: sid, queued_messages: snap });
    }
    const mAgStop = path.match(/^\/api\/agent\/sessions\/([^/]+)\/stop$/);
    if (method === 'POST' && mAgStop) {
      const sid = decodeURIComponent(mAgStop[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      state.agentTimers.forEach(clearTimeout);
      state.agentTimers = [];
      if (sess && sess.status === 'running') {
        sess.status = 'stopped';
        state.activeAgentSid = '';
        pushAgentEvent(sess, { type: 'status', status: 'stopped', error: L('用户已手动停止模拟执行', 'Simulated execution stopped by user') });
      }
      return jsonResponse({ ok: true, status: 'stopped' });
    }
    const mAgEvs = path.match(/^\/api\/agent\/sessions\/([^/]+)\/events$/);
    if (method === 'GET' && mAgEvs) {
      const sid = decodeURIComponent(mAgEvs[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      const after = Number(searchParams.get('after_seq') || 0);
      const evs = sess ? sess.events.filter((e) => (e.seq || 0) > after) : [];
      return jsonResponse({ ok: true, events: evs, last_seq: sess?.last_seq || 0, has_more: false });
    }
    const mAgExp = path.match(/^\/api\/agent\/sessions\/([^/]+)\/export$/);
    if (method === 'GET' && mAgExp) {
      const sess = state.agentSessions.find((x) => x.id === decodeURIComponent(mAgExp[1]));
      if (!sess) return jsonResponse({ error: 'Not found' }, 404);
      const vs = viewAgentSession(sess);
      const md = [`# ${vs.title}`, '', ...vs.messages.map((m) => `## ${m.role}\n${m.content || m.tool_result || ''}\n`)].join('\n');
      return jsonResponse({ ok: true, filename: `${sess.id}.md`, markdown: md });
    }
    const mAgBtwClear = path.match(/^\/api\/agent\/sessions\/([^/]+)\/side-questions$/);
    if (method === 'DELETE' && mAgBtwClear) {
      const sid = decodeURIComponent(mAgBtwClear[1]);
      const sess = state.agentSessions.find((x) => x.id === sid);
      if (!sess) return jsonResponse({ ok: false, error: 'Not found' }, 404);
      const cleared = Array.isArray(sess.side_questions) ? sess.side_questions.length : 0;
      state.sideQuestionStreams.get(sid)?.();
      sess.side_questions = [];
      state.btwQueues.delete(sid);
      const clear_gen = sess.side_clear_gen = (sess.side_clear_gen || 0) + 1;
      pushAgentEvent(sess, { type: 'side_questions_cleared', clear_gen });
      return jsonResponse({ ok: true, session_id: sid, cleared, clear_gen });
    }
    const mAgBtwQDel = path.match(/^\/api\/agent\/sessions\/([^/]+)\/side-question\/queue\/([^/]+)$/);
    if (method === 'DELETE' && mAgBtwQDel) {
      const sid = decodeURIComponent(mAgBtwQDel[1]);
      const qid = decodeURIComponent(mAgBtwQDel[2]);
      const cur = state.btwQueues.get(sid) || [];
      const next = cur.filter((it) => it.id !== qid);
      state.btwQueues.set(sid, next);
      return jsonResponse({ ok: true, session_id: sid, items: next.slice() });
    }
    const mAgBtwQ = path.match(/^\/api\/agent\/sessions\/([^/]+)\/side-question\/queue$/);
    if (mAgBtwQ) {
      const sid = decodeURIComponent(mAgBtwQ[1]);
      if (method === 'GET') {
        return jsonResponse({ ok: true, session_id: sid, items: (state.btwQueues.get(sid) || []).slice() });
      }
      if (method === 'POST') {
        const q = String(body?.question || '').trim();
        const sess = state.agentSessions.find(s => s.id === sid);
        if (!sess) return jsonResponse({ok: false, error: 'Not found'}, 404);
        const files = Array.isArray(body?.files) ? body.files.map(String).filter(Boolean) : [];
        if (files.length > 3) return jsonResponse({ok: false, error: L('最多 3 个文本附件', 'Up to 3 text files')}, 400);
        const images = Array.isArray(body?.images) ? body.images : [];
        if (!q && !files.length && !images.length) {
          return jsonResponse({ ok: false, error: L('排队内容不能为空', 'Queued side question cannot be empty') }, 400);
        }
        const mode = String(body?.mode || 'queue').toLowerCase() === 'steer' ? 'steer' : 'queue';
        const item = { id: `btwq_${randHex(5)}`, question: q, mode, files, images, created_at: nowTime() };
        const cur = state.btwQueues.get(sid) || [];
        if (mode === 'steer') cur.unshift(item);
        else cur.push(item);
        state.btwQueues.set(sid, cur);
        if (mode === 'steer') state.sideQuestionStreams.get(sid)?.();
        startQueuedSideQuestion(sess);
        return jsonResponse({ ok: true, session_id: sid, item, items: cur.slice() });
      }
    }
    const mAgBtwStop = path.match(/^\/api\/agent\/sessions\/([^/]+)\/side-question\/stop$/);
    if (method === 'POST' && mAgBtwStop) {
      const sid = decodeURIComponent(mAgBtwStop[1]);
      const abortFn = state.sideQuestionStreams.get(sid);
      if (typeof abortFn === 'function') {
        state.sideQuestionStreams.delete(sid);
        try { abortFn(); } catch {}
      }
      return jsonResponse({
        ok: true,
        stopped: true,
        session_id: sid,
        item_id: String(body?.item_id || body?.id || ''),
      });
    }

    const mAgBtw = path.match(/^\/api\/agent\/sessions\/([^/]+)\/side-question\/stream$/);
    if (method === 'POST' && mAgBtw) {
      const sid = decodeURIComponent(mAgBtw[1]);
      const sess = state.agentSessions.find((x) => x.id === sid) || null;
      const q = String(body?.question || '').trim();
      const normImages = normalizeDemoSessionImages(sid, body?.images, sess);
      const hasImages = normImages.length > 0;
      const reqFiles = Array.isArray(body?.files) ? body.files.map(String).filter(Boolean) : [];
      if (reqFiles.length > 3) return jsonResponse({ok: false, error: L('最多 3 个文本附件', 'Up to 3 text files')}, 400);
      if (!q && !hasImages && !reqFiles.length) {
        return jsonResponse({ ok: false, error: L('旁路提问内容、图片或附件不能为空', 'Side question text, image, or file cannot be empty') }, 400);
      }
      const reqModel = String(body?.llm_model || sess?.llm_model || 'gpt-5.4-mini').trim() || 'gpt-5.4-mini';
      const itemId = `btw_${randHex(6)}`;
      const tc1 = `btw_tc_${randHex(4)}`;
      const tc2 = `btw_tc_${randHex(4)}`;
      const firstImg = normImages[0] || null;
      const imgNamesZh = normImages.map((im) => im.name).join('、');
      const imgNamesEn = normImages.map((im) => im.name).join(', ');
      const think1Zh = hasImages
        ? `收到 ${normImages.length} 张旁路截图（${imgNamesZh}）${q ? `与问题「${q.slice(0, 36)}」` : ''}，先调用只读看图工具 view_image 核对页面状态。`
        : `正在旁路独立通道（无限步数）中分析问题「${q.slice(0, 36)}」，先通过 read_adapter 核对目标站点适配器实现。`;
      const think1En = hasImages
        ? `Received ${normImages.length} side-Q&A screenshot(s) (${imgNamesEn})${q ? ` with "${q.slice(0, 36)}"` : ''}; calling read-only view_image first to inspect the capture.`
        : `Analyzing "${q.slice(0, 36)}" in the unlimited-step side channel; calling read_adapter to inspect the site adapter first.`;
      const think2Zh = hasImages
        ? '再调用 read_adapter 对照目标站点选择器与接口实现，整理结合截图的旁路解答。'
        : '再调用 check_infra 复核演示环境与内置邮箱/代理双池健康度，随后直接给出结论。';
      const think2En = hasImages
        ? 'Calling read_adapter next to cross-check target selectors and endpoints against the screenshot before answering.'
        : 'Calling check_infra next to verify demo runtime and built-in mail/proxy pool health before answering.';
      const think1 = L(think1Zh, think1En);
      const think2 = L(think2Zh, think2En);
      const tool1Name = hasImages ? 'view_image' : 'read_adapter';
      const tool1Args = hasImages
        ? { path: firstImg.subpath || `uploads/${firstImg.name}`, detail: firstImg.detail || 'auto' }
        : { adapter: 'acmespeech' };
      const tool1ShotUrl = hasImages
        ? (firstImg.url || buildDemoSessionFileUrl(sid, firstImg.subpath || `uploads/${firstImg.name}`))
        : '';
      const out1 = hasImages
        ? JSON.stringify({
            ok: true,
            path: firstImg.subpath || `uploads/${firstImg.name}`,
            name: firstImg.name,
            mime: firstImg.mime || 'image/png',
            size_bytes: firstImg.size_bytes || 0,
            screenshot_url: tool1ShotUrl,
            url: tool1ShotUrl,
            note: L('旁路只读看图已加载完成（演示模拟）。', 'Read-only side-Q&A image loaded (demo simulation).'),
          }, null, 2)
        : JSON.stringify({ file: 'sites/acmespeech.py', lines: 53, endpoint: 'POST /v1/projects/default/keys', ok: true }, null, 2);
      const tool2Name = hasImages ? 'read_adapter' : 'check_infra';
      const tool2Args = hasImages ? { adapter: 'acmespeech' } : { scope: 'pools' };
      const out2 = hasImages
        ? JSON.stringify({ file: 'sites/acmespeech.py', lines: 53, endpoint: 'POST /v1/projects/default/keys', ok: true }, null, 2)
        : JSON.stringify({ mail_available: 5, proxy_available: 5, single_thread: true, status: 'ready' }, null, 2);
      const answerZh = hasImages
        ? `${q ? `结合上传截图（\`${imgNamesZh}\`）回答「${q}」：` : `已结合上传截图（\`${imgNamesZh}\`）完成旁路识图分析：`}\n\n` +
          `- **多模态只读看图**：已通过 \`view_image\` 核对 ${normImages.length} 张截图，并与 \`sites/acmespeech.py\` 表单/接口定义交叉确认。\n` +
          `- **零主上下文污染**：本次识图问答独立保存在旁路侧边栏，不影响主会话消息流；本地运行 \`python main.py --web\` 可接入真实视觉大模型。`
        : `关于「${q}」：\n\n` +
          `- **无限步数全工具旁路**：本次查询已以 \`max_steps=0\` 连续执行 \`read_adapter\` 与 \`check_infra\`，思考过程与工具输出已统一收进上方折叠工具包内。\n` +
          `- **零主上下文污染**：本次问答独立保存在旁路侧边栏，不改写主会话消息序列；本地运行 \`python main.py --web\` 即可接入真实模型与实机工具。`;
      const answerEn = hasImages
        ? `${q ? `Answering "${q}" with uploaded screenshot(s) (\`${imgNamesEn}\`):` : `Completed side-channel visual analysis for uploaded screenshot(s) (\`${imgNamesEn}\`):`}\n\n` +
          `- **Read-only multimodal inspection**: Checked ${normImages.length} image(s) via \`view_image\` and cross-referenced form/API definitions in \`sites/acmespeech.py\`.\n` +
          `- **Zero main-context pollution**: Saved independently in the side Q&A drawer without mutating the main thread. Run \`python main.py --web\` locally for live vision models.`
        : `Regarding "${q}":\n\n` +
          `- **Unlimited-step tool-parity channel**: Executed \`read_adapter\` and \`check_infra\` with \`max_steps=0\`, keeping thinking and tool logs neatly folded inside the tool pack above.\n` +
          `- **Zero main-context pollution**: Saved in the side Q&A drawer without mutating the main thread. Run \`python main.py --web\` locally to connect live LLMs and tools.`;
      const answer = L(answerZh, answerEn);
      const combinedThinkingZh = `${think1Zh}\n\n${think2Zh}`;
      const combinedThinkingEn = `${think1En}\n\n${think2En}`;
      const combinedThinking = L(combinedThinkingZh, combinedThinkingEn);
      const toolsArr = [
        {
          id: tc1, name: tool1Name, args: tool1Args, ok: true, status: 'done', duration_ms: 92,
          thinking: think1, _i18n_thinking: [think1Zh, think1En], output: out1,
          ...(tool1ShotUrl ? { screenshot_url: tool1ShotUrl } : {}),
          ts: nowTime(),
        },
        {
          id: tc2, name: tool2Name, args: tool2Args, ok: true, status: 'done', duration_ms: 108,
          thinking: think2, _i18n_thinking: [think2Zh, think2En], output: out2,
          ts: nowTime(),
        },
      ];
      const finalItem = {
        id: itemId,
        question: q,
        files: reqFiles,
        ...(hasImages ? { images: normImages } : {}),
        answer,
        _i18n_answer: [answerZh, answerEn],
        thinking: combinedThinking,
        _i18n_thinking: [combinedThinkingZh, combinedThinkingEn],
        tools: toolsArr,
        model: reqModel,
        latency_ms: 480,
        ttft_ms: 120,
        tok_s: 168.4,
        input_tokens: hasImages ? 2080 : 1640,
        output_tokens: 220,
        cache_read_tokens: 1320,
        cache_hit_pct: 80,
        ts: nowDateTime(),
      };
      const encoder = new TextEncoder();
      const timers = [];
      let closed = false;
      let finishAbort = null;
      const stream = new ReadableStream({
        start(controller) {
          const push = (obj) => {
            if (closed) return;
            try { controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`)); } catch {}
          };
          const cleanup = () => {
            timers.forEach(clearTimeout);
            timers.length = 0;
            if (signal && finishAbort) {
              try { signal.removeEventListener('abort', finishAbort); } catch {}
            }
            if (state.sideQuestionStreams.get(sid) === finishAbort) {
              state.sideQuestionStreams.delete(sid);
            }
          };
          const closeNow = () => {
            if (closed) return;
            closed = true;
            cleanup();
            try { controller.close(); } catch {}
          };
          finishAbort = () => {
            if (closed) return;
            push({ type: 'done', ok: false, aborted: true, item_id: itemId, id: itemId });
            closeNow();
          };
          state.sideQuestionStreams.get(sid)?.();
          state.sideQuestionStreams.set(sid, finishAbort);
          if (signal) {
            if (signal.aborted) { finishAbort(); return; }
            signal.addEventListener('abort', finishAbort, { once: true });
          }

          const sched = (ms, fn) => {
            timers.push(setTimeout(() => { if (!closed) fn(); }, ms));
          };

          push({
            type: 'start',
            item_id: itemId,
            id: itemId,
            question: q,
            ...(hasImages ? { images: normImages } : {}),
            max_steps: 0,
          });
          sched(30, () => push({ type: 'thinking_delta', delta: think1 }));
          sched(65, () => push({ type: 'tool_start', call_id: tc1, name: tool1Name, args: toolsArr[0].args, thinking: think1, ts: toolsArr[0].ts }));
          sched(115, () => push({
            type: 'tool_end', call_id: tc1, name: tool1Name, ok: true, duration_ms: 92,
            thinking: think1, output: out1,
            ...(tool1ShotUrl ? { screenshot_url: tool1ShotUrl } : {}),
          }));
          sched(150, () => push({ type: 'thinking_delta', delta: think2 }));
          sched(185, () => push({ type: 'tool_start', call_id: tc2, name: tool2Name, args: toolsArr[1].args, thinking: think2, ts: toolsArr[1].ts }));
          sched(235, () => push({ type: 'tool_end', call_id: tc2, name: tool2Name, ok: true, duration_ms: 108, thinking: think2, output: out2 }));

          const chunkSize = 36;
          let off = 0;
          let d = 270;
          while (off < answer.length) {
            const piece = answer.slice(off, off + chunkSize);
            off += chunkSize;
            sched(d, () => push({ type: 'delta', delta: piece }));
            d += 28;
          }
          sched(d + 30, () => {
            if (sess) {
              sess.side_questions = Array.isArray(sess.side_questions) ? sess.side_questions : [];
              sess.side_questions.push(finalItem);
            }
            push({ type: 'done', ok: true, item_id: itemId, id: itemId, item: viewSideQuestion(finalItem), answer, model: reqModel, latency_ms: 480 });
            closeNow();
            if (sess) startQueuedSideQuestion(sess);
          });
        },
        cancel() {
          closed = true;
          timers.forEach(clearTimeout);
          timers.length = 0;
          if (state.sideQuestionStreams.get(sid) === finishAbort) {
            state.sideQuestionStreams.delete(sid);
          }
        },
      });
      return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
    }

    const mAgBtwSync = path.match(/^\/api\/agent\/sessions\/([^/]+)\/side-question$/);
    if (method === 'POST' && mAgBtwSync) {
      const sid = decodeURIComponent(mAgBtwSync[1]);
      const sess = state.agentSessions.find((x) => x.id === sid) || null;
      const q = String(body?.question || '').trim();
      const normImages = normalizeDemoSessionImages(sid, body?.images, sess);
      const hasImages = normImages.length > 0;
      const reqFiles = Array.isArray(body?.files) ? body.files.map(String).filter(Boolean) : [];
      if (reqFiles.length > 3) return jsonResponse({ok: false, error: L('最多 3 个文本附件', 'Up to 3 text files')}, 400);
      if (!q && !hasImages && !reqFiles.length) {
        return jsonResponse({ ok: false, error: L('旁路提问内容、图片或附件不能为空', 'Side question text, image, or file cannot be empty') }, 400);
      }
      const reqModel = String(body?.llm_model || sess?.llm_model || 'gpt-5.4-mini').trim() || 'gpt-5.4-mini';
      const itemId = `btw_${randHex(6)}`;
      const imgNamesZh = normImages.map((im) => im.name).join('、');
      const imgNamesEn = normImages.map((im) => im.name).join(', ');
      const answerZh = hasImages
        ? `${q ? `结合上传截图（\`${imgNamesZh}\`）关于「${q}」：` : `已读取上传截图（\`${imgNamesZh}\`）：`}当前为纯前端静态演示站，展示与 Studio 一致的 \`/btw\` 多模态旁路答疑交互；本地运行后将连接真实视觉大模型解答。`
        : `关于「${q}」：当前为纯前端静态演示站，展示与 Studio 一致的 \`/btw\` 旁路答疑交互；本地运行后将连接真实大模型上下文解答。`;
      const answerEn = hasImages
        ? `${q ? `Regarding "${q}" with uploaded image(s) (\`${imgNamesEn}\`): ` : `Reviewed uploaded image(s) (\`${imgNamesEn}\`): `}this is a pure-frontend static demo showcasing Studio's multimodal \`/btw\` side-question flow. Run locally to query live vision models.`
        : `Regarding "${q}": this is a pure-frontend static demo showcasing Studio's \`/btw\` side-question flow. Run locally to query your real LLM with live session context.`;
      const answer = L(answerZh, answerEn);
      const item = {
        id: itemId,
        question: q,
        files: reqFiles,
        ...(hasImages ? { images: normImages } : {}),
        answer,
        _i18n_answer: [answerZh, answerEn],
        model: reqModel,
        latency_ms: 195,
        ts: nowDateTime(),
      };
      if (sess) {
        sess.side_questions = Array.isArray(sess.side_questions) ? sess.side_questions : [];
        sess.side_questions.push(item);
      }
      const pubItem = viewSideQuestion(item);
      return jsonResponse({
        ok: true,
        item_id: itemId,
        item: pubItem,
        question: q,
        ...(hasImages ? { images: normImages } : {}),
        answer,
        model: reqModel,
        latency_ms: 195,
      });
    }

    // ---------- Resource Vault (/api/vault/*) ----------
    const vaultCaptchaPresets = [
      { provider: 'yescaptcha', label: 'YesCaptcha', default_base: 'https://api.yescaptcha.com', currency: 'points', hint: L('支持多类验证任务，余额单位为点数', 'Supports multiple verification tasks, billed in points') },
      { provider: '2captcha', label: '2Captcha', default_base: 'https://api.2captcha.com', currency: 'USD', hint: L('余额单位为美元', 'Billed in USD') },
      { provider: 'capsolver', label: 'CapSolver', default_base: 'https://api.capsolver.com', currency: 'USD', hint: L('余额单位为美元', 'Billed in USD') },
      { provider: 'custom', label: L('自定义验证服务', 'Custom HTTPS'), default_base: '', currency: '', hint: L('兼容 /getBalance 的自定义 HTTPS 接口', 'Custom HTTPS /getBalance endpoint') },
    ];
    const vaultServicePresets = [
      { id: 'firecrawl', name: 'Firecrawl 网页抓取', slug: 'firecrawl', category: 'crawler', base_url: 'https://api.firecrawl.dev/v1', auth_type: 'bearer', auth_param: 'Authorization', note: 'POST /scrape {"url": "..."}' },
      { id: 'jina', name: 'Jina Reader 网页读取', slug: 'jina_reader', category: 'crawler', base_url: 'https://r.jina.ai', auth_type: 'bearer', auth_param: 'Authorization', note: 'GET /{target_url}' },
      { id: 'scrapingbee', name: 'ScrapingBee', slug: 'scrapingbee', category: 'crawler', base_url: 'https://app.scrapingbee.com/api/v1', auth_type: 'query', auth_param: 'api_key', note: 'GET /?url=...' },
      { id: 'apify', name: 'Apify Actor API', slug: 'apify', category: 'crawler', base_url: 'https://api.apify.com/v2', auth_type: 'bearer', auth_param: 'Authorization', note: '调用 Apify 托管爬虫与数据集接口' },
      { id: 'tavily', name: 'Tavily 搜索 API', slug: 'tavily', category: 'search', base_url: 'https://api.tavily.com', auth_type: 'bearer', auth_param: 'Authorization', note: 'POST /search {"query": "..."}' },
      { id: 'exa', name: 'Exa 语义搜索', slug: 'exa', category: 'search', base_url: 'https://api.exa.ai', auth_type: 'header', auth_param: 'x-api-key', note: 'POST /search' },
      { id: 'serpapi', name: 'SerpAPI', slug: 'serpapi', category: 'search', base_url: 'https://serpapi.com', auth_type: 'query', auth_param: 'api_key', note: 'GET /search.json?q=...' },
      { id: 'github_api', name: 'GitHub API Token', slug: 'github_api', category: 'dev', base_url: 'https://api.github.com', auth_type: 'bearer', auth_param: 'Authorization', note: 'GET /user' },
      { id: 'cloudflare_api', name: 'Cloudflare API Token', slug: 'cloudflare_api', category: 'dev', base_url: 'https://api.cloudflare.com/client/v4', auth_type: 'bearer', auth_param: 'Authorization', note: 'Cloudflare DNS / Email Routing API' },
    ];
    const stripVaultSecret = (obj) => {
      const { _secret, _keys, ...pub } = obj;
      if (Array.isArray(_keys)) {
        const now = Math.floor(Date.now() / 1000);
        let active = 0;
        let cooldown = 0;
        let exhausted = 0;
        _keys.forEach((k) => {
          const eff = k.status === 'cooldown' && (k.cooldown_until || 0) <= now ? 'active' : k.status;
          if (eff === 'active') active += 1;
          else if (eff === 'cooldown') cooldown += 1;
          else if (eff === 'exhausted' || eff === 'dead') exhausted += 1;
        });
        return {
          ...pub,
          has_secret: _keys.length > 0 || Boolean(_secret),
          key_count: _keys.length,
          active_key_count: active,
          cooldown_key_count: cooldown,
          exhausted_key_count: exhausted,
        };
      }
      return pub;
    };
    const stripServiceKey = (k) => {
      const now = Math.floor(Date.now() / 1000);
      const eff = k.status === 'cooldown' && (k.cooldown_until || 0) <= now ? 'active' : k.status;
      const { _secret, cooldown_until, ...pub } = k;
      return {
        ...pub,
        status: eff,
        cooldown_remaining: eff === 'cooldown' ? Math.max(0, (cooldown_until || 0) - now) : 0,
      };
    };
    const parseDemoKeyLines = (rawText) => {
      const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
      const pairs = [];
      let invalid = 0;
      for (const ln of lines) {
        let key = ln;
        let label = '';
        if (ln.includes('----')) [key, label] = ln.split('----', 2).map((s) => s.trim());
        else if (ln.includes('|')) [key, label] = ln.split('|', 2).map((s) => s.trim());
        if (!key || key.length > 4096) { invalid += 1; continue; }
        pairs.push([key, label.slice(0, 80)]);
      }
      return { pairs, invalid };
    };
    const syncDemoServicePrimary = (svc) => {
      const list = Array.isArray(svc._keys) ? svc._keys : [];
      const first = list.find((k) => k.status === 'active') || list.find((k) => k.status !== 'disabled') || null;
      svc._secret = first ? first._secret : '';
      svc.secret_hint = first ? first.key_hint : '';
      svc.has_secret = list.length > 0;
    };
    const computeVaultSummary = () => {
      const now = Math.floor(Date.now() / 1000);
      const sbc = { crawler: 0, search: 0, dev: 0, sms: 0, other: 0 };
      let svcKeysTotal = 0;
      let svcKeysActive = 0;
      state.vaultServices.forEach((s) => {
        sbc[s.category] = (sbc[s.category] || 0) + 1;
        const ks = Array.isArray(s._keys) ? s._keys : [];
        svcKeysTotal += ks.length;
        ks.forEach((k) => {
          if (k.status === 'active' || (k.status === 'cooldown' && (k.cooldown_until || 0) <= now)) svcKeysActive += 1;
        });
      });
      const lbc = { github: 0, website: 0, social: 0, invite: 0, other: 0 };
      state.vaultLinks.forEach((l) => { lbc[l.category] = (lbc[l.category] || 0) + 1; });
      const ibk = { text: 0, kv: 0, account: 0, totp: 0 };
      state.vaultItems.forEach((i) => { ibk[i.kind] = (ibk[i.kind] || 0) + 1; });
      const defCap = state.vaultCaptcha.find((c) => c.is_default && c.enabled);
      return {
        captcha_total: state.vaultCaptcha.length,
        captcha_enabled: state.vaultCaptcha.filter((c) => c.enabled).length,
        captcha_default_provider: defCap ? defCap.provider : '',
        services_total: state.vaultServices.length,
        services_enabled: state.vaultServices.filter((s) => s.enabled).length,
        service_keys_total: svcKeysTotal,
        service_keys_active: svcKeysActive,
        services_by_category: sbc,
        links_total: state.vaultLinks.length,
        links_active: state.vaultLinks.filter((l) => l.status === 'active').length,
        links_by_category: lbc,
        items_total: state.vaultItems.length,
        items_enabled: state.vaultItems.filter((i) => i.enabled).length,
        items_by_kind: ibk,
        total_entries: state.vaultCaptcha.length + state.vaultServices.length + state.vaultLinks.length + state.vaultItems.length,
      };
    };
    const maskDemoSecret = (raw) => {
      const s = String(raw || '').trim();
      if (!s) return '';
      if (s.length <= 8) return `${s.slice(0, 2)}****`;
      return `${s.slice(0, 4)}****${s.slice(-4)}`;
    };
    const parseDemoTags = (raw) => {
      if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
      return String(raw || '').split(/[,，;\s]+/).map((x) => x.trim()).filter(Boolean);
    };
    const inferDemoLinkCat = (val) => {
      const low = String(val || '').toLowerCase();
      if (low.includes('github.com/')) return 'github';
      if (/(x\.com|twitter\.com|linkedin\.com|huggingface\.co|kaggle\.com|gitlab\.com)\//.test(low)) return 'social';
      if (/^https?:\/\//.test(low)) return 'website';
      return 'invite';
    };
    const ensureUniqueSlug = (list, desired, selfId) => {
      const base = desired || `item_${++state.vaultSeq}`;
      let cand = base;
      let n = 2;
      while (list.some((x) => x.slug === cand && x.id !== selfId)) {
        cand = `${base}_${n++}`;
      }
      return cand;
    };

    if (method === 'GET' && path === '/api/vault/overview') {
      return jsonResponse({
        summary: computeVaultSummary(),
        captcha_presets: vaultCaptchaPresets,
        service_presets: vaultServicePresets,
        service_categories: ['crawler', 'search', 'dev', 'sms', 'other'],
        service_auth_types: ['bearer', 'header', 'query', 'basic', 'none'],
        link_categories: ['github', 'website', 'social', 'invite', 'other'],
        item_kinds: ['text', 'kv', 'account', 'totp'],
      });
    }
    if (method === 'GET' && path === '/api/vault/captcha') {
      return jsonResponse({
        items: state.vaultCaptcha.map(stripVaultSecret),
        presets: vaultCaptchaPresets,
        summary: computeVaultSummary(),
      });
    }
    if (method === 'POST' && path === '/api/vault/captcha') {
      const now = Math.floor(Date.now() / 1000);
      const prov = String(body.provider || 'yescaptcha').toLowerCase();
      const preset = vaultCaptchaPresets.find((p) => p.provider === prov);
      if (!preset) return jsonResponse({ detail: `不支持的验证服务类型: ${prov}` }, 400);
      const existing = body.id ? state.vaultCaptcha.find((c) => c.id === body.id) : null;
      const key = String(body.api_key || '').trim();
      if (!existing && !key) return jsonResponse({ detail: '新增验证服务必须填写 API Key' }, 400);
      if (body.is_default || (!existing && state.vaultCaptcha.length === 0)) {
        state.vaultCaptcha.forEach((c) => { c.is_default = false; });
      }
      if (existing) {
        existing.provider = prov;
        existing.name = String(body.name || preset.label).trim();
        existing.api_base = String(body.api_base || preset.default_base).trim();
        existing.currency = preset.currency || existing.currency || '';
        if (key && key !== '***' && key !== existing.api_key_hint) {
          existing._secret = key;
          existing.api_key_hint = maskDemoSecret(key);
          existing.has_key = true;
        }
        existing.enabled = body.enabled !== false;
        if (body.is_default) existing.is_default = true;
        existing.note = String(body.note || '');
        existing.updated_at = now;
        return jsonResponse({ ok: true, item: stripVaultSecret(existing), summary: computeVaultSummary() });
      }
      const created = {
        id: `cap_demo_${++state.vaultSeq}`,
        provider: prov,
        name: String(body.name || preset.label).trim(),
        api_base: String(body.api_base || preset.default_base).trim(),
        has_key: true,
        api_key_hint: maskDemoSecret(key),
        _secret: key,
        enabled: body.enabled !== false,
        is_default: Boolean(body.is_default || state.vaultCaptcha.length === 0),
        balance: null,
        currency: preset.currency || '',
        last_checked_at: 0,
        last_error: '',
        note: String(body.note || ''),
        created_at: now,
        updated_at: now,
      };
      state.vaultCaptcha.unshift(created);
      return jsonResponse({ ok: true, item: stripVaultSecret(created), summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/captcha/batch') {
      const now = Math.floor(Date.now() / 1000);
      const prov = String(body.provider || 'yescaptcha').toLowerCase();
      const preset = vaultCaptchaPresets.find((p) => p.provider === prov);
      if (!preset) return jsonResponse({ detail: `不支持的验证服务类型: ${prov}` }, 400);
      const { pairs, invalid } = parseDemoKeyLines(body.text);
      if (!pairs.length && invalid === 0) return jsonResponse({ detail: '导入内容为空，请每行粘贴一把 API Key' }, 400);
      const prefix = String(body.name_prefix || preset.label).trim() || preset.label;
      let added = 0;
      let skipped = 0;
      let hasDef = state.vaultCaptcha.some((c) => c.is_default);
      let seq = state.vaultCaptcha.filter((c) => c.provider === prov).length;
      for (const [rawKey, lbl] of pairs) {
        if (state.vaultCaptcha.some((c) => c.provider === prov && c._secret === rawKey)) {
          skipped += 1;
          continue;
        }
        seq += 1;
        const isDef = !hasDef && body.enabled !== false;
        if (isDef) hasDef = true;
        state.vaultCaptcha.unshift({
          id: `cap_demo_${++state.vaultSeq}`,
          provider: prov,
          name: lbl || `${prefix} #${seq}`,
          api_base: String(body.api_base || preset.default_base).trim(),
          has_key: true,
          api_key_hint: maskDemoSecret(rawKey),
          _secret: rawKey,
          enabled: body.enabled !== false,
          is_default: isDef,
          balance: null,
          currency: preset.currency || '',
          last_checked_at: 0,
          last_error: '',
          note: lbl || '',
          created_at: now,
          updated_at: now,
        });
        added += 1;
      }
      return jsonResponse({ ok: true, added, skipped, invalid, total: state.vaultCaptcha.length, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/captcha/batch-check') {
      const now = Math.floor(Date.now() / 1000);
      const ids = Array.isArray(body.ids) && body.ids.length ? new Set(body.ids.map(String)) : null;
      const targets = state.vaultCaptcha.filter((c) => (ids ? ids.has(c.id) : c.enabled));
      const results = targets.map((it) => {
        it.last_checked_at = now;
        it.last_error = '';
        if (it.balance === null || it.balance === undefined) {
          it.balance = it.provider === 'yescaptcha' ? 12000 : 8.5;
        }
        return { id: it.id, ok: true, balance: it.balance, currency: it.currency, latency_ms: 95.4, error: '' };
      });
      return jsonResponse({ ok: true, checked: results.length, succeeded: results.length, failed: 0, results, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/captcha/batch-action') {
      const act = String(body.action || '').toLowerCase();
      const idSet = new Set(Array.isArray(body.ids) ? body.ids.map(String) : []);
      let affected = 0;
      if (act === 'prune_zero') {
        const before = state.vaultCaptcha.length;
        state.vaultCaptcha = state.vaultCaptcha.filter((c) => {
          const hitScope = idSet.size === 0 || idSet.has(c.id);
          const isZeroOrErr = (c.balance !== null && c.balance !== undefined && c.balance <= 0) || Boolean(c.last_error);
          return !(hitScope && isZeroOrErr);
        });
        affected = before - state.vaultCaptcha.length;
      } else if (act === 'enable' || act === 'disable') {
        state.vaultCaptcha.forEach((c) => {
          if (idSet.has(c.id)) { c.enabled = act === 'enable'; affected += 1; }
        });
      } else if (act === 'delete') {
        const before = state.vaultCaptcha.length;
        state.vaultCaptcha = state.vaultCaptcha.filter((c) => !idSet.has(c.id));
        affected = before - state.vaultCaptcha.length;
      } else {
        return jsonResponse({ detail: `不支持的批量操作: ${act}` }, 400);
      }
      if (!state.vaultCaptcha.some((c) => c.is_default && c.enabled)) {
        state.vaultCaptcha.forEach((c) => { c.is_default = false; });
        const first = state.vaultCaptcha.find((c) => c.enabled);
        if (first) first.is_default = true;
      }
      return jsonResponse({ ok: true, affected, action: act, summary: computeVaultSummary() });
    }
    const mVaultCapDef = path.match(/^\/api\/vault\/captcha\/([^/]+)\/default$/);
    if (method === 'POST' && mVaultCapDef) {
      const id = decodeURIComponent(mVaultCapDef[1]);
      const it = state.vaultCaptcha.find((c) => c.id === id);
      if (!it) return jsonResponse({ detail: 'Not found' }, 404);
      state.vaultCaptcha.forEach((c) => { c.is_default = c.id === id; });
      it.enabled = true;
      return jsonResponse({ ok: true, item: stripVaultSecret(it), summary: computeVaultSummary() });
    }
    const mVaultCapChk = path.match(/^\/api\/vault\/captcha\/([^/]+)\/check$/);
    if (method === 'POST' && mVaultCapChk) {
      const id = decodeURIComponent(mVaultCapChk[1]);
      const it = state.vaultCaptcha.find((c) => c.id === id);
      if (!it) return jsonResponse({ detail: 'Not found' }, 404);
      it.last_checked_at = Math.floor(Date.now() / 1000);
      it.last_error = '';
      if (it.balance === null || it.balance === undefined) {
        it.balance = it.provider === 'yescaptcha' ? 12000 : 8.5;
      }
      return jsonResponse({ ok: true, balance: it.balance, currency: it.currency, latency_ms: 118.4, error: '', entry: stripVaultSecret(it), summary: computeVaultSummary() });
    }
    const mVaultCapRev = path.match(/^\/api\/vault\/captcha\/([^/]+)\/reveal$/);
    if (method === 'POST' && mVaultCapRev) {
      if (body.confirm !== true) return jsonResponse({ detail: 'confirm=true required' }, 400);
      const id = decodeURIComponent(mVaultCapRev[1]);
      const it = state.vaultCaptcha.find((c) => c.id === id);
      if (!it) return jsonResponse({ detail: 'Not found' }, 404);
      return jsonResponse({ ok: true, api_key: it._secret || '' });
    }
    const mVaultCapDel = path.match(/^\/api\/vault\/captcha\/([^/]+)$/);
    if (method === 'DELETE' && mVaultCapDel) {
      const id = decodeURIComponent(mVaultCapDel[1]);
      const idx = state.vaultCaptcha.findIndex((c) => c.id === id);
      if (idx < 0) return jsonResponse({ detail: 'Not found' }, 404);
      state.vaultCaptcha.splice(idx, 1);
      if (state.vaultCaptcha.length && !state.vaultCaptcha.some((c) => c.is_default)) {
        const firstEnabled = state.vaultCaptcha.find((c) => c.enabled);
        if (firstEnabled) firstEnabled.is_default = true;
      }
      return jsonResponse({ ok: true, deleted: true, summary: computeVaultSummary() });
    }

    if (method === 'GET' && path === '/api/vault/services') {
      const cat = String(searchParams.get('category') || 'all').toLowerCase();
      const q = String(searchParams.get('query') || '').trim().toLowerCase();
      const list = state.vaultServices
        .filter((s) => (cat === 'all' || s.category === cat) && (!q || s.name.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q) || s.base_url.toLowerCase().includes(q) || s.note.toLowerCase().includes(q) || s.tags.some((t) => t.toLowerCase().includes(q))))
        .map(stripVaultSecret);
      return jsonResponse({
        items: list,
        presets: vaultServicePresets,
        summary: computeVaultSummary(),
      });
    }
    if (method === 'POST' && path === '/api/vault/services') {
      const now = Math.floor(Date.now() / 1000);
      const existing = body.id ? state.vaultServices.find((s) => s.id === body.id) : null;
      const name = String(body.name || '').trim();
      if (!name) return jsonResponse({ detail: '接口名称不能为空' }, 400);
      const rawSlug = String(body.slug || (existing ? existing.slug : name)).toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
      const slug = ensureUniqueSlug(state.vaultServices, rawSlug, existing ? existing.id : '');
      const rawBatch = String(body.secrets_text || '').trim();
      const rawSec = String(body.secret || '').trim();
      let newKeyPairs = [];
      if (rawBatch) newKeyPairs = parseDemoKeyLines(rawBatch).pairs;
      else if (rawSec.includes('\n') || rawSec.includes('\r')) newKeyPairs = parseDemoKeyLines(rawSec).pairs;
      else if (rawSec && rawSec !== '***' && (!existing || rawSec !== existing.secret_hint)) newKeyPairs = [[rawSec, '']];
      const aType = String(body.auth_type || 'bearer').toLowerCase();
      const rawParam = String(body.auth_param || '').trim();
      const effParam = rawParam || (aType === 'bearer' || aType === 'basic' ? 'Authorization' : aType === 'header' ? 'x-api-key' : aType === 'query' ? 'api_key' : '');
      const extraHdrs = body.extra_headers && typeof body.extra_headers === 'object' ? { ...body.extra_headers } : (existing ? { ...(existing.extra_headers || {}) } : {});
      if (existing) {
        existing.name = name;
        existing.slug = slug;
        existing.vault_ref = `{{vault:${slug}}}`;
        existing.category = String(body.category || 'other');
        existing.base_url = String(body.base_url || '').trim();
        existing.auth_type = aType;
        existing.auth_param = effParam;
        existing.extra_headers = extraHdrs;
        if (!Array.isArray(existing._keys)) existing._keys = [];
        for (const [kp, kl] of newKeyPairs) {
          if (!existing._keys.some((k) => k._secret === kp)) {
            existing._keys.push({
              id: `sky_demo_${++state.vaultSeq}`,
              service_id: existing.id,
              key_hint: maskDemoSecret(kp),
              _secret: kp,
              label: kl,
              status: 'active',
              cooldown_until: 0,
              use_count: 0,
              fail_count: 0,
              last_used_at: 0,
              last_error: '',
              created_at: now,
              updated_at: now,
            });
          }
        }
        if (newKeyPairs.length) syncDemoServicePrimary(existing);
        existing.tags = parseDemoTags(body.tags);
        existing.site_scope = String(body.site_scope || '*').trim() || '*';
        existing.enabled = body.enabled !== false;
        existing.note = String(body.note || '');
        existing.updated_at = now;
        return jsonResponse({ ok: true, item: stripVaultSecret(existing), summary: computeVaultSummary() });
      }
      const newId = `svc_demo_${++state.vaultSeq}`;
      const seededKeys = [];
      for (const [kp, kl] of newKeyPairs) {
        if (!seededKeys.some((k) => k._secret === kp)) {
          seededKeys.push({
            id: `sky_demo_${++state.vaultSeq}`,
            service_id: newId,
            key_hint: maskDemoSecret(kp),
            _secret: kp,
            label: kl,
            status: 'active',
            cooldown_until: 0,
            use_count: 0,
            fail_count: 0,
            last_used_at: 0,
            last_error: '',
            created_at: now,
            updated_at: now,
          });
        }
      }
      const firstKey = seededKeys[0] ? seededKeys[0]._secret : '';
      const created = {
        id: newId,
        slug,
        vault_ref: `{{vault:${slug}}}`,
        name,
        category: String(body.category || 'crawler'),
        base_url: String(body.base_url || '').trim(),
        auth_type: aType,
        auth_param: effParam,
        has_secret: Boolean(firstKey),
        secret_hint: maskDemoSecret(firstKey),
        _secret: firstKey,
        _keys: seededKeys,
        extra_headers: extraHdrs,
        tags: parseDemoTags(body.tags),
        site_scope: String(body.site_scope || '*').trim() || '*',
        enabled: body.enabled !== false,
        note: String(body.note || ''),
        use_count: 0,
        last_used_at: 0,
        created_at: now,
        updated_at: now,
      };
      state.vaultServices.unshift(created);
      return jsonResponse({ ok: true, item: stripVaultSecret(created), summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/services/batch-action') {
      const act = String(body.action || '').toLowerCase();
      const idSet = new Set(Array.isArray(body.ids) ? body.ids.map(String) : []);
      let affected = 0;
      if (act === 'enable' || act === 'disable') {
        state.vaultServices.forEach((s) => { if (idSet.has(s.id)) { s.enabled = act === 'enable'; affected += 1; } });
      } else if (act === 'delete') {
        const before = state.vaultServices.length;
        state.vaultServices = state.vaultServices.filter((s) => !idSet.has(s.id));
        affected = before - state.vaultServices.length;
      } else {
        return jsonResponse({ detail: `不支持的批量操作: ${act}` }, 400);
      }
      return jsonResponse({ ok: true, affected, action: act, summary: computeVaultSummary() });
    }
    const mVaultSvcKeysGet = path.match(/^\/api\/vault\/services\/([^/]+)\/keys$/);
    if (method === 'GET' && mVaultSvcKeysGet) {
      const id = decodeURIComponent(mVaultSvcKeysGet[1]);
      const svc = state.vaultServices.find((s) => s.id === id || s.slug === id);
      if (!svc) return jsonResponse({ detail: 'Not found' }, 404);
      return jsonResponse({ items: (svc._keys || []).map(stripServiceKey), summary: computeVaultSummary() });
    }
    const mVaultSvcKeysBatch = path.match(/^\/api\/vault\/services\/([^/]+)\/keys\/batch$/);
    if (method === 'POST' && mVaultSvcKeysBatch) {
      const id = decodeURIComponent(mVaultSvcKeysBatch[1]);
      const svc = state.vaultServices.find((s) => s.id === id || s.slug === id);
      if (!svc) return jsonResponse({ detail: 'Not found' }, 404);
      const { pairs, invalid } = parseDemoKeyLines(body.text);
      if (!pairs.length && invalid === 0) return jsonResponse({ detail: '导入内容为空，请每行粘贴一把 Key' }, 400);
      if (!Array.isArray(svc._keys)) svc._keys = [];
      const now = Math.floor(Date.now() / 1000);
      let added = 0;
      let skipped = 0;
      for (const [kp, kl] of pairs) {
        if (svc._keys.some((k) => k._secret === kp)) { skipped += 1; continue; }
        svc._keys.push({
          id: `sky_demo_${++state.vaultSeq}`,
          service_id: svc.id,
          key_hint: maskDemoSecret(kp),
          _secret: kp,
          label: kl,
          status: 'active',
          cooldown_until: 0,
          use_count: 0,
          fail_count: 0,
          last_used_at: 0,
          last_error: '',
          created_at: now,
          updated_at: now,
        });
        added += 1;
      }
      syncDemoServicePrimary(svc);
      return jsonResponse({ ok: true, service_id: svc.id, added, skipped, invalid, total: svc._keys.length, summary: computeVaultSummary() });
    }
    const mVaultSvcKeysAct = path.match(/^\/api\/vault\/services\/([^/]+)\/keys\/batch-action$/);
    if (method === 'POST' && mVaultSvcKeysAct) {
      const id = decodeURIComponent(mVaultSvcKeysAct[1]);
      const svc = state.vaultServices.find((s) => s.id === id || s.slug === id);
      if (!svc) return jsonResponse({ detail: 'Not found' }, 404);
      if (!Array.isArray(svc._keys)) svc._keys = [];
      const act = String(body.action || '').toLowerCase();
      const idSet = new Set(Array.isArray(body.key_ids) ? body.key_ids.map(String) : []);
      let affected = 0;
      if (act === 'prune_dead') {
        const before = svc._keys.length;
        svc._keys = svc._keys.filter((k) => !((idSet.size === 0 || idSet.has(k.id)) && (k.status === 'dead' || k.status === 'exhausted')));
        affected = before - svc._keys.length;
      } else if (act === 'reset_status') {
        svc._keys.forEach((k) => {
          if ((idSet.size === 0 && k.status !== 'disabled') || idSet.has(k.id)) {
            k.status = 'active'; k.cooldown_until = 0; k.fail_count = 0; k.last_error = ''; affected += 1;
          }
        });
      } else if (act === 'enable') {
        svc._keys.forEach((k) => { if (idSet.has(k.id)) { k.status = 'active'; k.cooldown_until = 0; affected += 1; } });
      } else if (act === 'disable') {
        svc._keys.forEach((k) => { if (idSet.has(k.id)) { k.status = 'disabled'; affected += 1; } });
      } else if (act === 'delete') {
        const before = svc._keys.length;
        svc._keys = svc._keys.filter((k) => !idSet.has(k.id));
        affected = before - svc._keys.length;
      } else {
        return jsonResponse({ detail: `不支持的 Key 池操作: ${act}` }, 400);
      }
      syncDemoServicePrimary(svc);
      return jsonResponse({ ok: true, affected, action: act, summary: computeVaultSummary() });
    }
    const mVaultSvcKeysTest = path.match(/^\/api\/vault\/services\/([^/]+)\/keys\/batch-test$/);
    if (method === 'POST' && mVaultSvcKeysTest) {
      const id = decodeURIComponent(mVaultSvcKeysTest[1]);
      const svc = state.vaultServices.find((s) => s.id === id || s.slug === id);
      if (!svc) return jsonResponse({ detail: 'Not found' }, 404);
      const idSet = Array.isArray(body.key_ids) && body.key_ids.length ? new Set(body.key_ids.map(String)) : null;
      const targets = (svc._keys || []).filter((k) => (idSet ? idSet.has(k.id) : k.status !== 'disabled'));
      const results = targets.map((k) => {
        const isDead = k.status === 'dead' || k.status === 'exhausted';
        if (!isDead) {
          if (k.status !== 'disabled') k.status = 'active';
          k.cooldown_until = 0;
          k.last_error = '';
        }
        return { id: k.id, ok: !isDead, status_code: isDead ? 401 : 200, latency_ms: 82.6, error: isDead ? 'HTTP 401' : '' };
      });
      const alive = results.filter((r) => r.ok).length;
      return jsonResponse({ ok: true, checked: results.length, alive, failed: results.length - alive, results, summary: computeVaultSummary() });
    }
    const mVaultSvcKeyRev = path.match(/^\/api\/vault\/services\/([^/]+)\/keys\/([^/]+)\/reveal$/);
    if (method === 'POST' && mVaultSvcKeyRev) {
      if (body.confirm !== true) return jsonResponse({ detail: 'confirm=true required' }, 400);
      const sid = decodeURIComponent(mVaultSvcKeyRev[1]);
      const kid = decodeURIComponent(mVaultSvcKeyRev[2]);
      const svc = state.vaultServices.find((s) => s.id === sid || s.slug === sid);
      const k = svc && Array.isArray(svc._keys) ? svc._keys.find((x) => x.id === kid) : null;
      if (!k) return jsonResponse({ detail: 'Not found' }, 404);
      return jsonResponse({ ok: true, secret: k._secret || '' });
    }
    const mVaultSvcTest = path.match(/^\/api\/vault\/services\/([^/]+)\/test$/);
    if (method === 'POST' && mVaultSvcTest) {
      const id = decodeURIComponent(mVaultSvcTest[1]);
      const it = state.vaultServices.find((s) => s.id === id);
      if (!it) return jsonResponse({ detail: 'Not found' }, 404);
      return jsonResponse({ ok: true, auth_failed: false, status_code: 200, latency_ms: 94.2, error: '', preview: '{"ok": true}' });
    }
    const mVaultSvcRev = path.match(/^\/api\/vault\/services\/([^/]+)\/reveal$/);
    if (method === 'POST' && mVaultSvcRev) {
      if (body.confirm !== true) return jsonResponse({ detail: 'confirm=true required' }, 400);
      const id = decodeURIComponent(mVaultSvcRev[1]);
      const it = state.vaultServices.find((s) => s.id === id);
      if (!it) return jsonResponse({ detail: 'Not found' }, 404);
      return jsonResponse({ ok: true, secret: it._secret || '' });
    }
    const mVaultSvcDel = path.match(/^\/api\/vault\/services\/([^/]+)$/);
    if (method === 'DELETE' && mVaultSvcDel) {
      const id = decodeURIComponent(mVaultSvcDel[1]);
      const idx = state.vaultServices.findIndex((s) => s.id === id);
      if (idx < 0) return jsonResponse({ detail: 'Not found' }, 404);
      state.vaultServices.splice(idx, 1);
      return jsonResponse({ ok: true, deleted: true, summary: computeVaultSummary() });
    }

    if (method === 'GET' && path === '/api/vault/links') {
      const cat = String(searchParams.get('category') || 'all').toLowerCase();
      const st = String(searchParams.get('status') || 'all').toLowerCase();
      const q = String(searchParams.get('query') || '').trim().toLowerCase();
      const lim = Math.max(1, Math.min(2000, parseInt(searchParams.get('limit') || '500', 10) || 500));
      const list = state.vaultLinks
        .filter((l) => (cat === 'all' || l.category === cat) && (st === 'all' || l.status === st) && (!q || l.value.toLowerCase().includes(q) || l.label.toLowerCase().includes(q) || l.note.toLowerCase().includes(q) || l.tags.some((t) => t.toLowerCase().includes(q))))
        .slice(0, lim);
      return jsonResponse({ items: list, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/links') {
      const now = Math.floor(Date.now() / 1000);
      const val = String(body.value || '').trim();
      if (!val) return jsonResponse({ detail: '链接内容不能为空' }, 400);
      const cat = !body.category || body.category === 'auto' ? inferDemoLinkCat(val) : String(body.category);
      const existing = body.id ? state.vaultLinks.find((l) => l.id === body.id) : null;
      if (existing) {
        existing.category = cat;
        existing.value = val;
        existing.label = String(body.label || '');
        existing.tags = parseDemoTags(body.tags);
        existing.site_scope = String(body.site_scope || '*').trim() || '*';
        existing.status = body.status === 'disabled' ? 'disabled' : 'active';
        existing.note = String(body.note || '');
        existing.updated_at = now;
        return jsonResponse({ ok: true, item: existing, summary: computeVaultSummary() });
      }
      const created = {
        id: `lnk_demo_${++state.vaultSeq}`,
        category: cat,
        value: val,
        label: String(body.label || ''),
        tags: parseDemoTags(body.tags),
        site_scope: String(body.site_scope || '*').trim() || '*',
        status: body.status === 'disabled' ? 'disabled' : 'active',
        use_count: 0,
        last_used_at: 0,
        last_used_site: '',
        used_sites: [],
        note: String(body.note || ''),
        created_at: now,
        updated_at: now,
      };
      state.vaultLinks.unshift(created);
      return jsonResponse({ ok: true, item: created, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/links/batch') {
      const now = Math.floor(Date.now() / 1000);
      const lines = String(body.text || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
      if (!lines.length) return jsonResponse({ detail: '导入内容为空，请每行粘贴一条链接或邀请码' }, 400);
      let added = 0;
      let skipped = 0;
      const byCategory = {};
      const tags = parseDemoTags(body.tags);
      const scope = String(body.site_scope || '*').trim() || '*';
      for (const ln of lines) {
        let val = ln;
        let label = '';
        if (ln.includes('----')) [val, label] = ln.split('----', 2).map((s) => s.trim());
        else if (ln.includes('|')) [val, label] = ln.split('|', 2).map((s) => s.trim());
        const cat = !body.category || body.category === 'auto' ? inferDemoLinkCat(val) : String(body.category);
        if (!val || state.vaultLinks.some((x) => x.category === cat && x.value === val)) {
          skipped += 1;
          continue;
        }
        state.vaultLinks.unshift({
          id: `lnk_demo_${++state.vaultSeq}`,
          category: cat,
          value: val,
          label,
          tags,
          site_scope: scope,
          status: 'active',
          use_count: 0,
          last_used_at: 0,
          last_used_site: '',
          used_sites: [],
          note: '',
          created_at: now,
          updated_at: now,
        });
        added += 1;
        byCategory[cat] = (byCategory[cat] || 0) + 1;
      }
      return jsonResponse({ ok: true, added, skipped, total: state.vaultLinks.length, by_category: byCategory, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/links/batch-action') {
      const act = String(body.action || '').toLowerCase();
      const idSet = new Set(Array.isArray(body.ids) ? body.ids.map(String) : []);
      let affected = 0;
      if (act === 'enable' || act === 'disable') {
        state.vaultLinks.forEach((l) => { if (idSet.has(l.id)) { l.status = act === 'enable' ? 'active' : 'disabled'; affected += 1; } });
      } else if (act === 'reset_usage') {
        state.vaultLinks.forEach((l) => {
          if (idSet.has(l.id)) { l.use_count = 0; l.last_used_at = 0; l.last_used_site = ''; l.used_sites = []; affected += 1; }
        });
      } else if (act === 'delete') {
        const before = state.vaultLinks.length;
        state.vaultLinks = state.vaultLinks.filter((l) => !idSet.has(l.id));
        affected = before - state.vaultLinks.length;
      } else {
        return jsonResponse({ detail: `不支持的批量操作: ${act}` }, 400);
      }
      return jsonResponse({ ok: true, affected, action: act, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/links/pick') {
      const cat = String(body.category || 'github').toLowerCase();
      const wantTag = String(body.tag || '').trim().toLowerCase();
      const normSite = String(body.site || '').trim().toLowerCase();
      const avoidSameSite = body.avoid_same_site !== false;
      const markUsed = body.mark_used !== false;
      const mode = String(body.mode || 'least_used').toLowerCase();
      const pool = state.vaultLinks.filter((l) => {
        if (l.status !== 'active') return false;
        if (cat && cat !== 'all' && l.category !== cat) return false;
        if (wantTag && !l.tags.some((t) => t.toLowerCase() === wantTag)) return false;
        return true;
      });
      if (!pool.length) return jsonResponse({ ok: false, item: null, error: '当前分类暂无可用链接', summary: computeVaultSummary() });
      const fresh = avoidSameSite && normSite ? pool.filter((l) => !l.used_sites.some((u) => u.toLowerCase() === normSite)) : pool;
      const reusedOnSameSite = Boolean(normSite && fresh.length === 0);
      const bucket = (fresh.length ? fresh : pool).slice();
      let chosen;
      if (mode === 'random') chosen = bucket[Math.floor(Math.random() * bucket.length)];
      else if (mode === 'next') { bucket.sort((a, b) => (a.last_used_at - b.last_used_at) || (a.use_count - b.use_count)); chosen = bucket[0]; }
      else { bucket.sort((a, b) => (a.use_count - b.use_count) || (a.last_used_at - b.last_used_at)); chosen = bucket[0]; }
      if (markUsed) {
        chosen.use_count += 1;
        chosen.last_used_at = Math.floor(Date.now() / 1000);
        if (normSite) {
          chosen.last_used_site = normSite;
          if (!chosen.used_sites.some((u) => u.toLowerCase() === normSite)) chosen.used_sites.push(normSite);
        }
      }
      const remainingFresh = Math.max(0, fresh.length - (markUsed && !reusedOnSameSite && normSite ? 1 : 0));
      return jsonResponse({ ok: true, item: chosen, value: chosen.value, reused_on_same_site: reusedOnSameSite, remaining_fresh_for_site: remainingFresh, pool_total: pool.length, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/links/reset-usage') {
      const entryId = String(body.entry_id || '').trim();
      const cat = String(body.category || '').trim().toLowerCase();
      let reset = 0;
      state.vaultLinks.forEach((l) => {
        const match = entryId ? l.id === entryId : (!cat || cat === 'all' || l.category === cat);
        if (match) {
          l.use_count = 0;
          l.last_used_at = 0;
          l.last_used_site = '';
          l.used_sites = [];
          reset += 1;
        }
      });
      return jsonResponse({ ok: true, reset, summary: computeVaultSummary() });
    }
    const mVaultLnkDel = path.match(/^\/api\/vault\/links\/([^/]+)$/);
    if (method === 'DELETE' && mVaultLnkDel) {
      const id = decodeURIComponent(mVaultLnkDel[1]);
      const idx = state.vaultLinks.findIndex((l) => l.id === id);
      if (idx < 0) return jsonResponse({ detail: 'Not found' }, 404);
      state.vaultLinks.splice(idx, 1);
      return jsonResponse({ ok: true, deleted: true, summary: computeVaultSummary() });
    }

    if (method === 'GET' && path === '/api/vault/items') {
      const kind = String(searchParams.get('kind') || 'all').toLowerCase();
      const q = String(searchParams.get('query') || '').trim().toLowerCase();
      const list = state.vaultItems
        .filter((i) => (kind === 'all' || i.kind === kind) && (!q || i.title.toLowerCase().includes(q) || i.slug.toLowerCase().includes(q) || i.content.toLowerCase().includes(q) || i.account_or_key.toLowerCase().includes(q) || i.note.toLowerCase().includes(q) || i.tags.some((t) => t.toLowerCase().includes(q))))
        .map(stripVaultSecret);
      return jsonResponse({ items: list, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/items') {
      const now = Math.floor(Date.now() / 1000);
      const title = String(body.title || '').trim();
      if (!title) return jsonResponse({ detail: '资料标题不能为空' }, 400);
      const kind = String(body.kind || 'text');
      const content = kind === 'text' || kind === 'kv' ? String(body.content || '').trim() : '';
      if ((kind === 'text' || kind === 'kv') && !content) return jsonResponse({ detail: '文本/字段资料内容不能为空' }, 400);
      const existing = body.id ? state.vaultItems.find((i) => i.id === body.id) : null;
      const rawSlug = String(body.slug || (existing ? existing.slug : title)).toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
      const slug = ensureUniqueSlug(state.vaultItems, rawSlug, existing ? existing.id : '');
      let sec = String(body.secret || '').trim();
      if (kind === 'totp' && sec.toLowerCase().startsWith('otpauth://')) {
        try { sec = new URL(sec).searchParams.get('secret') || sec; } catch {}
      }
      if (existing) {
        const sameKind = existing.kind === kind;
        existing.kind = kind;
        existing.title = title;
        existing.slug = slug;
        existing.account_or_key = String(body.account_or_key || '');
        existing.content = content;
        if (kind === 'account' || kind === 'totp') {
          const isFresh = Boolean(sec && sec !== '***' && sec !== existing.secret_hint);
          if (isFresh) {
            if (kind === 'totp' && computeTotp(sec).error) return jsonResponse({ detail: '2FA 密钥不是合法的 Base32 编码' }, 400);
            existing._secret = sec;
            existing.secret_hint = maskDemoSecret(sec);
            existing.has_secret = true;
          } else if (!sameKind) {
            existing._secret = '';
            existing.secret_hint = '';
            existing.has_secret = false;
          }
          if (kind === 'totp' && !existing._secret) return jsonResponse({ detail: '2FA 条目必须填写 Base32 密钥' }, 400);
        } else {
          existing._secret = '';
          existing.secret_hint = '';
          existing.has_secret = false;
        }
        existing.allow_agent_read = kind === 'account' ? Boolean(body.allow_agent_read) : (kind === 'text' || kind === 'kv');
        existing.tags = parseDemoTags(body.tags);
        existing.site_scope = String(body.site_scope || '*').trim() || '*';
        existing.enabled = body.enabled !== false;
        existing.note = String(body.note || '');
        existing.updated_at = now;
        return jsonResponse({ ok: true, item: stripVaultSecret(existing), summary: computeVaultSummary() });
      }
      if (kind === 'totp') {
        if (!sec || computeTotp(sec).error) return jsonResponse({ detail: '2FA 条目必须填写合法的 Base32 密钥' }, 400);
      }
      if (kind === 'account' && !String(body.account_or_key || '').trim() && !sec) {
        return jsonResponse({ detail: '可复用账号/凭据至少需填写账号标识或密钥' }, 400);
      }
      const created = {
        id: `itm_demo_${++state.vaultSeq}`,
        slug,
        kind,
        title,
        account_or_key: String(body.account_or_key || ''),
        content,
        has_secret: Boolean(sec && (kind === 'account' || kind === 'totp')),
        secret_hint: kind === 'account' || kind === 'totp' ? maskDemoSecret(sec) : '',
        _secret: kind === 'account' || kind === 'totp' ? sec : '',
        allow_agent_read: kind === 'account' ? Boolean(body.allow_agent_read) : (kind === 'text' || kind === 'kv'),
        tags: parseDemoTags(body.tags),
        site_scope: String(body.site_scope || '*').trim() || '*',
        enabled: body.enabled !== false,
        note: String(body.note || ''),
        use_count: 0,
        last_used_at: 0,
        created_at: now,
        updated_at: now,
      };
      state.vaultItems.unshift(created);
      return jsonResponse({ ok: true, item: stripVaultSecret(created), summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/items/batch') {
      const now = Math.floor(Date.now() / 1000);
      const kind = String(body.kind || 'account').toLowerCase();
      const lines = String(body.text || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
      if (!lines.length) return jsonResponse({ detail: '导入内容为空，请每行粘贴一条资料' }, 400);
      const tags = parseDemoTags(body.tags);
      const scope = String(body.site_scope || '*').trim() || '*';
      let added = 0;
      let invalid = 0;
      lines.forEach((line, i) => {
        const parts = (line.includes('----') ? line.split('----') : line.split('|')).map((p) => p.trim());
        let title = '';
        let acct = '';
        let content = '';
        let sec = '';
        if (kind === 'totp') {
          if (parts.length >= 3) [title, acct, sec] = parts;
          else if (parts.length === 2) [title, sec] = parts;
          else { sec = parts[0]; title = `2FA #${i + 1}`; }
          if (sec.toLowerCase().startsWith('otpauth://')) {
            try {
              const u = new URL(sec);
              const lbl = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
              if (!parts[1] && lbl) title = lbl.slice(0, 80);
              sec = u.searchParams.get('secret') || sec;
            } catch {}
          }
          if (!sec || computeTotp(sec).error) { invalid += 1; return; }
        } else if (kind === 'account') {
          if (parts.length >= 3) [title, acct, sec] = parts;
          else if (parts.length === 2) { [acct, sec] = parts; title = acct.slice(0, 60); }
          else { acct = parts[0]; title = acct.slice(0, 60); }
          if (!acct && !sec) { invalid += 1; return; }
        } else if (kind === 'kv') {
          if (parts.length >= 2) [acct, content] = parts;
          else if (line.includes('=')) [acct, content] = line.split('=', 2).map((s) => s.trim());
          else { invalid += 1; return; }
          if (!content) { invalid += 1; return; }
          title = acct.slice(0, 80) || `字段 #${i + 1}`;
        } else {
          if (parts.length >= 2) [title, content] = parts;
          else { title = `模板 #${i + 1}`; content = parts[0]; }
          if (!content) { invalid += 1; return; }
        }
        const rawSlug = String(title || kind).toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
        state.vaultItems.unshift({
          id: `itm_demo_${++state.vaultSeq}`,
          slug: ensureUniqueSlug(state.vaultItems, rawSlug, ''),
          kind,
          title: title || `${kind} #${i + 1}`,
          account_or_key: acct,
          content,
          has_secret: Boolean(sec && (kind === 'account' || kind === 'totp')),
          secret_hint: kind === 'account' || kind === 'totp' ? maskDemoSecret(sec) : '',
          _secret: kind === 'account' || kind === 'totp' ? sec : '',
          allow_agent_read: kind === 'account' ? Boolean(body.allow_agent_read) : (kind === 'text' || kind === 'kv'),
          tags,
          site_scope: scope,
          enabled: true,
          note: '',
          use_count: 0,
          last_used_at: 0,
          created_at: now,
          updated_at: now,
        });
        added += 1;
      });
      return jsonResponse({ ok: true, added, skipped: 0, invalid, total: state.vaultItems.length, summary: computeVaultSummary() });
    }
    if (method === 'POST' && path === '/api/vault/items/batch-action') {
      const act = String(body.action || '').toLowerCase();
      const idSet = new Set(Array.isArray(body.ids) ? body.ids.map(String) : []);
      let affected = 0;
      if (act === 'enable' || act === 'disable') {
        state.vaultItems.forEach((it) => { if (idSet.has(it.id)) { it.enabled = act === 'enable'; affected += 1; } });
      } else if (act === 'allow_agent_read' || act === 'protect_agent_read') {
        state.vaultItems.forEach((it) => {
          if (idSet.has(it.id) && it.kind === 'account') { it.allow_agent_read = act === 'allow_agent_read'; affected += 1; }
        });
      } else if (act === 'delete') {
        const before = state.vaultItems.length;
        state.vaultItems = state.vaultItems.filter((it) => !idSet.has(it.id));
        affected = before - state.vaultItems.length;
      } else {
        return jsonResponse({ detail: `不支持的批量操作: ${act}` }, 400);
      }
      return jsonResponse({ ok: true, affected, action: act, summary: computeVaultSummary() });
    }
    const mVaultItmTotp = path.match(/^\/api\/vault\/items\/([^/]+)\/totp$/);
    if (method === 'POST' && mVaultItmTotp) {
      const id = decodeURIComponent(mVaultItmTotp[1]);
      const it = state.vaultItems.find((i) => i.id === id || i.slug === id);
      if (!it || it.kind !== 'totp') return jsonResponse({ detail: 'Not found' }, 404);
      if (!it.enabled) return jsonResponse({ detail: `2FA 条目 ${it.slug} 当前已停用` }, 400);
      const calc = computeTotp(it._secret);
      if (calc.error) return jsonResponse({ detail: calc.error }, 400);
      it.use_count = (it.use_count || 0) + 1;
      it.last_used_at = Math.floor(Date.now() / 1000);
      return jsonResponse({ ok: true, id: it.id, slug: it.slug, title: it.title, account: it.account_or_key || '', code: calc.code, digits: 6, period: calc.period, remaining: calc.remaining });
    }
    const mVaultItmRev = path.match(/^\/api\/vault\/items\/([^/]+)\/reveal$/);
    if (method === 'POST' && mVaultItmRev) {
      if (body.confirm !== true) return jsonResponse({ detail: 'confirm=true required' }, 400);
      const id = decodeURIComponent(mVaultItmRev[1]);
      const it = state.vaultItems.find((i) => i.id === id);
      if (!it) return jsonResponse({ detail: 'Not found' }, 404);
      return jsonResponse({ ok: true, secret: it._secret || '' });
    }
    const mVaultItmDel = path.match(/^\/api\/vault\/items\/([^/]+)$/);
    if (method === 'DELETE' && mVaultItmDel) {
      const id = decodeURIComponent(mVaultItmDel[1]);
      const idx = state.vaultItems.findIndex((i) => i.id === id);
      if (idx < 0) return jsonResponse({ detail: 'Not found' }, 404);
      state.vaultItems.splice(idx, 1);
      return jsonResponse({ ok: true, deleted: true, summary: computeVaultSummary() });
    }

    return jsonResponse({ ok: false, error: `Demo route not found: ${method} ${path}` }, 404);
  }

  window.fetch = async function patchedFetch(input, init = {}) {
    const parsed = extractApiPath(input);
    if (!parsed) {
      if (ORIGINAL_FETCH) return ORIGINAL_FETCH(input, init);
      throw new Error(`Fetch unavailable for ${input}`);
    }
    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    const signal = (init && init.signal) || (input && input.signal) || null;
    if (signal && signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    let accept = '';
    try {
      const hdrs = (init && init.headers) || (input && input.headers);
      if (hdrs instanceof Headers) accept = hdrs.get('accept') || '';
      else if (hdrs && typeof hdrs === 'object') accept = String(hdrs.Accept || hdrs.accept || '');
    } catch {}
    let body = {};
    if (init && typeof init.body === 'string') {
      try { body = JSON.parse(init.body); } catch { body = {}; }
    }
    await new Promise((r) => setTimeout(r, 30));
    return handleApi(method, parsed.path, parsed.searchParams, body, accept, signal);
  };
})();
