import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FEED_OUTPUT = path.join(ROOT, 'data', 'daily-feed.json');
const CST_OFFSET_MS = 8 * 60 * 60 * 1000;

const FEEDS = [
  { id: 'sspai', name: '少数派', tag: '效率与数字生活', type: 'rss', url: 'https://sspai.com/feed', limit: 3 },
  { id: 'appinn', name: '小众软件', tag: '实用小工具', type: 'rss', url: 'https://www.appinn.com/feed/', limit: 3 },
  { id: 'ruanyifeng', name: '阮一峰科技周刊', tag: '科技周刊', type: 'rss', url: 'https://www.ruanyifeng.com/blog/atom.xml', limit: 2 },
  { id: 'tdesktop', name: 'Telegram Desktop', tag: '客户端更新', type: 'rss', url: 'https://github.com/telegramdesktop/tdesktop/releases.atom', limit: 2 },
  { id: 'github', name: 'GitHub 热门开源', tag: '开源热点', type: 'github', limit: 3 },
];

const BLACKLIST_RE = /优惠券|双11|双十一|618|抽奖|软文|推广|八卦|明星|菠菜|博彩/i;

function decodeEntities(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripHtml(html = '') {
  return decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text = '', max = 120) {
  const s = String(text).trim();
  if (s.length <= max) return s;
  const slice = s.slice(0, max);
  const idx = Math.max(slice.lastIndexOf('。'), slice.lastIndexOf('！'), slice.lastIndexOf('？'));
  if (idx >= Math.floor(max * 0.45)) return slice.slice(0, idx + 1);
  return `${slice.slice(0, max - 1).trim()}…`;
}

function getTag(block, tags) {
  for (const tag of tags) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const m = block.match(re);
    if (m && m[1] !== undefined) return decodeEntities(m[1]).trim();
  }
  return '';
}

function getAtomLink(block) {
  for (const m of block.matchAll(/<link\b([^>]*?)\/?>/gi)) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const relMatch = attrs.match(/rel\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const href = hrefMatch ? decodeEntities(hrefMatch[1] || hrefMatch[2]) : '';
    const rel = relMatch ? (relMatch[1] || relMatch[2]).toLowerCase() : '';
    if (href && (!rel || rel === 'alternate')) return href;
  }
  return '';
}

function parseXmlItems(xml = '') {
  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
  const re = isAtom ? /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi : /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  const out = [];
  let m;
  while ((m = re.exec(xml)) !== null) {
    const block = m[1];
    const title = stripHtml(getTag(block, ['title']));
    const url = isAtom
      ? getAtomLink(block) || getTag(block, ['link', 'id'])
      : getTag(block, ['link']) || getAtomLink(block);
    const summary = truncateText(stripHtml(getTag(block, ['summary', 'description', 'content'])));
    const pubRaw = getTag(block, ['published', 'pubDate', 'updated']);
    const ts = Date.parse(pubRaw);
    const publishedAt = Number.isNaN(ts) ? new Date().toISOString() : new Date(ts).toISOString();
    if (title && /^https?:\/\//i.test(url) && !BLACKLIST_RE.test(title)) {
      out.push({ title, url, summary, publishedAt });
    }
  }
  return out;
}

async function fetchRss(feed) {
  const res = await fetch(feed.url, {
    headers: { 'user-agent': 'TGNavBot/1.0 (+https://2435982034mm-creator.github.io/tg-nav-site)' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  return parseXmlItems(xml)
    .slice(0, feed.limit)
    .map((item) => ({
      sourceId: feed.id,
      sourceName: feed.name,
      title: feed.id === 'tdesktop' && !/telegram/i.test(item.title) ? `Telegram Desktop ${item.title}` : item.title,
      url: item.url,
      summary: item.summary || `来自 ${feed.name} 的最新精选更新。`,
      publishedAt: item.publishedAt,
      tag: feed.tag,
    }));
}

async function fetchGithub(feed) {
  const since = new Date(Date.now() - 7 * 86400 * 1000).toISOString().slice(0, 10);
  const url = `https://api.github.com/search/repositories?q=created:>${since}+stars:>80&sort=stars&order=desc&per_page=${feed.limit}`;
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'TGNavBot/1.0',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return (data.items || []).slice(0, feed.limit).map((repo) => ({
    sourceId: feed.id,
    sourceName: feed.name,
    title: `${repo.full_name}（⭐ ${Number(repo.stargazers_count || 0).toLocaleString('en-US')}）`,
    url: repo.html_url,
    summary: truncateText(repo.description || `近 7 天 GitHub 高热开源仓库（${repo.language || 'Multi-lang'}）。`),
    publishedAt: repo.created_at || new Date().toISOString(),
    tag: repo.language || feed.tag,
  }));
}

function formatCst(date = new Date()) {
  const d = new Date(date.getTime() + CST_OFFSET_MS);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} CST`;
}

async function main() {
  const results = await Promise.allSettled(
    FEEDS.map((feed) => (feed.type === 'github' ? fetchGithub(feed) : fetchRss(feed)))
  );

  const items = [];
  const okSources = [];
  for (let i = 0; i < results.length; i++) {
    const feed = FEEDS[i];
    const r = results[i];
    if (r.status === 'fulfilled' && r.value.length > 0) {
      items.push(...r.value);
      okSources.push(feed.name);
      console.log(`[rss] ${feed.name}: fetched ${r.value.length} items`);
    } else {
      const reason = r.status === 'rejected' ? r.reason?.message || String(r.reason) : '0 items';
      console.warn(`[rss] ${feed.name} skipped: ${reason}`);
    }
  }

  if (items.length === 0) {
    console.warn('[rss] No fresh items fetched; preserving existing data/daily-feed.json.');
    return;
  }

  items.sort((a, b) => Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0));
  const now = new Date();
  const payload = {
    updatedAt: now.toISOString(),
    updatedAtCst: formatCst(now),
    sources: okSources,
    items: items.slice(0, 12),
  };

  await fs.writeFile(FEED_OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`[rss] Updated data/daily-feed.json with ${payload.items.length} items at ${payload.updatedAtCst}`);
}

main().catch((err) => {
  console.warn('[rss] Non-fatal RSS update error, keeping existing seed:', err.message);
});
