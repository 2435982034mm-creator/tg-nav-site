import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../scripts/build.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist');

const EXPECTED_SITE_URL = 'https://2435982034mm-creator.github.io/tg-nav-site';
const EXPECTED_KUAI_URL = 'https://t.me/kuai?start=a_2JLZWAU';
const EXPECTED_SOSO_URL = 'https://t.me/soso?start=a_5539368663';
const EXPECTED_CHANNEL_URL = 'https://t.me/geek_ai_tools';

test('buildSite generates complete SEO site with exact URLs, JSON-LD, 4 guides, sitemap, and robots', async () => {
  await buildSite();

  const indexHtml = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('电报指南 TGNav'));
  assert.ok(indexHtml.includes(EXPECTED_KUAI_URL), 'Missing 快搜 URL');
  assert.ok(indexHtml.includes(EXPECTED_SOSO_URL), 'Missing SOSO 搜搜 URL');
  assert.ok(indexHtml.includes(EXPECTED_CHANNEL_URL), 'Missing @geek_ai_tools header CTA URL');
  assert.ok(indexHtml.includes('订阅 TG 精选频道'), 'Missing header bidirectional CTA label');
  assert.ok(indexHtml.includes(`rel="canonical" href="${EXPECTED_SITE_URL}/"`));
  assert.ok(indexHtml.includes('https://t.me/setlanguage/zh-hans-beta'));
  assert.ok(indexHtml.includes('data-copy-keyword='), 'Missing hot keyword copy buttons');
  assert.ok(indexHtml.includes('data-track-id='), 'Missing outbound click tracking attributes');
  assert.ok(!/\b(YOUR_[A-Z_]+|TODO|REPLACE_ME|example\.com)\b/i.test(indexHtml), 'Found placeholder string in index.html');

  // Verify all JSON-LD scripts parse cleanly
  const ldMatches = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(ldMatches.length >= 3, 'Expected WebSite, CollectionPage, and FAQPage JSON-LD');
  for (const [, raw] of ldMatches) {
    const parsed = JSON.parse(raw);
    assert.equal(parsed['@context'], 'https://schema.org');
  }

  // Verify 4 independent static SEO guide pages
  const guideSlugs = [
    'telegram-search',
    'telegram-chinese',
    'telegram-anti-ban',
    'telegram-efficiency',
  ];
  for (const slug of guideSlugs) {
    const guideHtml = await fs.readFile(path.join(DIST, 'guides', `${slug}.html`), 'utf8');
    assert.ok(guideHtml.includes(`rel="canonical" href="${EXPECTED_SITE_URL}/guides/${slug}.html"`));
    assert.ok(guideHtml.includes(EXPECTED_KUAI_URL));
    assert.ok(guideHtml.includes(EXPECTED_SOSO_URL));
    assert.ok(guideHtml.includes(EXPECTED_CHANNEL_URL));
    const guideLd = [...guideHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(guideLd.length >= 2, `Expected Article + BreadcrumbList JSON-LD in ${slug}.html`);
    for (const [, raw] of guideLd) {
      JSON.parse(raw);
    }
  }

  // Verify sitemap.xml and robots.txt
  const sitemap = await fs.readFile(path.join(DIST, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes(`<loc>${EXPECTED_SITE_URL}/</loc>`));
  for (const slug of guideSlugs) {
    assert.ok(sitemap.includes(`<loc>${EXPECTED_SITE_URL}/guides/${slug}.html</loc>`));
  }

  const robots = await fs.readFile(path.join(DIST, 'robots.txt'), 'utf8');
  assert.ok(robots.includes(`Sitemap: ${EXPECTED_SITE_URL}/sitemap.xml`));

  // Verify static assets, .nojekyll, and Google Search Console verification file exist
  await fs.access(path.join(DIST, '.nojekyll'));
  await fs.access(path.join(DIST, '404.html'));
  await fs.access(path.join(DIST, 'assets', 'style.css'));
  await fs.access(path.join(DIST, 'assets', 'app.js'));
  await fs.access(path.join(DIST, 'assets', 'favicon.svg'));
  const gscVerify = await fs.readFile(path.join(DIST, 'google2f334b005be3b5df.html'), 'utf8');
  assert.equal(gscVerify, 'google-site-verification: google2f334b005be3b5df.html');
});
