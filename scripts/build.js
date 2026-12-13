import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from '../data/guides.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_ASSETS = path.join(ROOT, 'public', 'assets');

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function formatDateYmd(iso) {
  const ts = Date.parse(iso || '');
  if (Number.isNaN(ts)) return new Date().toISOString().slice(0, 10);
  return new Date(ts).toISOString().slice(0, 10);
}

const THEME_INIT_SCRIPT = `<script>(function(){try{var t=localStorage.getItem('tgnav_theme');if(!t){t=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>`;

function renderLayout({
  site,
  title,
  description,
  keywords,
  canonicalUrl,
  basePrefix = './',
  currentNav = 'home',
  ogType = 'website',
  jsonLdBlocks = [],
  bodyHtml,
}) {
  const navHome = basePrefix === './' ? './' : '../';
  const navGuides = basePrefix === './' ? '#guides' : '../#guides';
  const navZh = basePrefix === './' ? '#localization' : '../#localization';
  const navDir = basePrefix === './' ? '#directory' : '../#directory';
  const navDaily = basePrefix === './' ? '#daily-feed' : '../#daily-feed';

  const jsonLdTags = jsonLdBlocks
    .map((block) => `  <script type="application/ld+json">${safeJsonLd(block)}</script>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ''}
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${esc(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="${basePrefix}assets/favicon.svg">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:site_name" content="${esc(site.siteName)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  ${THEME_INIT_SCRIPT}
  <link rel="stylesheet" href="${basePrefix}assets/style.css">
${jsonLdTags}
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${navHome}">
        <img class="brand-icon" src="${basePrefix}assets/favicon.svg" alt="TGNav" width="32" height="32">
        <span>电报指南 TGNav</span>
        <span class="brand-sub">中文导航</span>
      </a>
      <nav class="nav-links" aria-label="主导航">
        <a href="${navHome}#engines"${currentNav === 'home' ? ' aria-current="page"' : ''}>搜索引擎</a>
        <a href="${navZh}">官方汉化</a>
        <a href="${navDir}">精选目录</a>
        <a href="${navGuides}"${currentNav === 'guides' ? ' aria-current="page"' : ''}>实用指南</a>
        <a href="${navDaily}">每日精选</a>
      </nav>
      <div class="header-actions">
        <a class="btn btn-primary"
           href="${esc(site.channel.url)}"
           target="_blank"
           rel="noopener noreferrer"
           data-track-id="header-channel-cta"
           data-track-category="channel_cta"
           data-track-label="${esc(site.channel.ctaText)}">
          <span>✈️</span>
          <span class="btn-channel-text-full">${esc(site.channel.ctaText)}</span>
          <span aria-hidden="true">${esc(site.channel.username)}</span>
        </a>
        <button id="theme-toggle" class="btn btn-icon" type="button" aria-label="切换主题">🌙</button>
      </div>
    </div>
  </header>

  <main>
${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>
        <strong>${esc(site.siteName)}</strong> · ${esc(site.siteTagline)}<br>
        <span>配套精选频道：<a href="${esc(site.channel.url)}" target="_blank" rel="noopener noreferrer" data-track-id="footer-channel" data-track-category="channel_cta" data-track-label="${esc(site.channel.name)}">${esc(site.channel.name)} (${esc(site.channel.username)})</a></span>
      </div>
      <div class="footer-links">
        <a href="${basePrefix}guides/telegram-search.html">搜索指南</a>
        <a href="${basePrefix}guides/telegram-chinese.html">官方汉化</a>
        <a href="${basePrefix}guides/telegram-anti-ban.html">防封安全</a>
        <a href="${basePrefix}guides/telegram-efficiency.html">效率玩法</a>
        <a href="${basePrefix}sitemap.xml">Sitemap</a>
      </div>
    </div>
  </footer>

  <script src="${basePrefix}assets/app.js" defer></script>
</body>
</html>
`;
}

function renderHomePage(site, dailyFeed) {
  const canonicalUrl = `${site.siteUrl}/`;

  const engineCardsHtml = site.searchEngines
    .map(
      (eng, idx) => `
      <article class="engine-card${idx === 0 ? ' featured-engine' : ''}"
               data-searchable
               data-search-text="${esc(`${eng.name} ${eng.badge} ${eng.tagline} ${eng.description} ${eng.highlights.join(' ')}`)}">
        <div>
          <div class="engine-top">
            <h3 class="engine-name">${idx === 0 ? '🔍' : '🧭'} ${esc(eng.name)}</h3>
            <span class="badge${idx === 0 ? ' badge-success' : ''}">${esc(eng.badge)}</span>
          </div>
          <p class="engine-tagline">${esc(eng.tagline)}</p>
          <p class="engine-desc">${esc(eng.description)}</p>
          <ul class="engine-points">
            ${eng.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
          </ul>
        </div>
        <div class="engine-footer">
          <a class="btn btn-primary"
             href="${esc(eng.url)}"
             target="_blank"
             rel="noopener noreferrer"
             data-track-id="engine-${esc(eng.id)}"
             data-track-category="search_engine"
             data-track-label="${esc(eng.name)}">
            ${esc(eng.cta)} ↗
          </a>
          <span class="click-pill" data-click-count-for="engine-${esc(eng.id)}">直达官方入口</span>
        </div>
      </article>`
    )
    .join('');

  const hotKwHtml = site.hotKeywords
    .map(
      (kw) =>
        `<button type="button" class="kw-chip" data-copy-keyword="${esc(kw)}" title="点击复制「${esc(kw)}」并筛选">${esc(kw)}</button>`
    )
    .join('');

  const localizationHtml = site.localizationPacks
    .map(
      (pack) => `
      <article class="card"
               data-searchable
               data-search-text="${esc(`${pack.name} ${pack.badge} ${pack.desc} ${pack.tag} 汉化 中文语言包`)}">
        <div>
          <div class="feed-meta">
            <span class="feed-source">${esc(pack.tag)}</span>
            <span class="badge">${esc(pack.badge)}</span>
          </div>
          <h3 class="card-title">${esc(pack.name)}</h3>
          <p class="card-desc">${esc(pack.desc)}</p>
        </div>
        <div class="card-foot">
          <a class="btn btn-secondary"
             href="${esc(pack.url)}"
             target="_blank"
             rel="noopener noreferrer"
             data-track-id="loc-${esc(pack.id)}"
             data-track-category="localization"
             data-track-label="${esc(pack.name)}">
            一键应用 / 打开 ↗
          </a>
          <span class="click-pill" data-click-count-for="loc-${esc(pack.id)}">直达官方入口</span>
        </div>
      </article>`
    )
    .join('');

  const tabsHtml = site.categories
    .map(
      (cat, i) =>
        `<button type="button" class="tab-btn${i === 0 ? ' active' : ''}" data-category-tab="${esc(cat.id)}">${esc(cat.name)}</button>`
    )
    .join('');

  const directoryHtml = site.directory
    .map(
      (item) => `
      <article class="card${item.featured ? ' featured-card' : ''}"
               data-searchable
               data-directory-card
               data-category="${esc(item.category)}"
               data-search-text="${esc(`${item.name} ${item.handle} ${item.desc} ${item.tags.join(' ')}`)}">
        <div>
          <div class="feed-meta">
            <span class="card-handle">${esc(item.handle)}</span>
            ${item.featured ? '<span class="badge badge-success">本站精选推荐</span>' : ''}
          </div>
          <h3 class="card-title">
            <a href="${esc(item.url)}"
               target="_blank"
               rel="noopener noreferrer"
               data-track-id="dir-${esc(item.id)}"
               data-track-category="directory"
               data-track-label="${esc(item.name)}">${esc(item.name)}</a>
          </h3>
          <p class="card-desc">${esc(item.desc)}</p>
          <div class="tag-row">
            ${item.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
          </div>
        </div>
        <div class="card-foot">
          <a href="${esc(item.url)}"
             target="_blank"
             rel="noopener noreferrer"
             data-track-id="dir-${esc(item.id)}"
             data-track-category="directory"
             data-track-label="${esc(item.name)}">访问直达 ↗</a>
          <span class="click-pill" data-click-count-for="dir-${esc(item.id)}">直达官方入口</span>
        </div>
      </article>`
    )
    .join('');

  const guidesHtml = GUIDES.map(
    (g) => `
      <article class="card"
               data-searchable
               data-search-text="${esc(`${g.shortTitle} ${g.title} ${g.description} ${g.keywords} ${g.category}`)}">
        <div>
          <div class="feed-meta">
            <span class="badge">${esc(g.badge)}</span>
            <span>${esc(g.readTime)}</span>
          </div>
          <h3 class="card-title"><a href="./guides/${esc(g.slug)}.html">${esc(g.shortTitle)}</a></h3>
          <p class="card-desc">${esc(g.description)}</p>
        </div>
        <div class="card-foot">
          <a href="./guides/${esc(g.slug)}.html">阅读完整指南 →</a>
          <span>更新 ${esc(g.updatedDate)}</span>
        </div>
      </article>`
  ).join('');

  const feedItems = Array.isArray(dailyFeed.items) ? dailyFeed.items : [];
  const dailyFeedHtml = feedItems
    .map(
      (item, idx) => `
      <article class="card"
               data-searchable
               data-search-text="${esc(`${item.sourceName} ${item.title} ${item.summary} ${item.tag}`)}">
        <div>
          <div class="feed-meta">
            <span class="feed-source">${esc(item.sourceName)}</span>
            <span>${esc(formatDateYmd(item.publishedAt))}</span>
          </div>
          <h3 class="card-title">
            <a href="${esc(item.url)}"
               target="_blank"
               rel="noopener noreferrer"
               data-track-id="feed-${esc(item.sourceId)}-${idx}"
               data-track-category="daily_rss"
               data-track-label="${esc(item.title)}">${esc(item.title)}</a>
          </h3>
          <p class="card-desc">${esc(item.summary)}</p>
        </div>
        <div class="card-foot">
          <span class="tag">${esc(item.tag || item.sourceName)}</span>
          <a href="${esc(item.url)}"
             target="_blank"
             rel="noopener noreferrer"
             data-track-id="feed-${esc(item.sourceId)}-${idx}"
             data-track-category="daily_rss"
             data-track-label="${esc(item.title)}">阅读原文 ↗</a>
        </div>
      </article>`
    )
    .join('');

  const faqHtml = site.faqs
    .map(
      (faq, idx) => `
      <details class="faq-item"${idx === 0 ? ' open' : ''}>
        <summary>${esc(faq.q)}</summary>
        <p>${esc(faq.a)}</p>
      </details>`
    )
    .join('');

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        <div class="hero-top">
          <div class="hero-eyebrow">✈️ 零广告 · 纯静态极速 · 每日 08:30 自动更新</div>
          <h1>${esc(site.siteName)} — Telegram 中文搜索引擎与官方汉化导航</h1>
          <p class="hero-desc">
            精选好用的 Telegram 中文搜索引擎（快搜 / SOSO 搜搜）、一键官方简体中文语言包、高质量 AI 与开源频道目录，以及新手防封与效率指南。
          </p>
          <div class="search-box-wrap">
            <div class="search-box" role="search">
              <span aria-hidden="true">🔎</span>
              <input id="instant-search" type="search" placeholder="站内即时搜索：输入 汉化 / AI / 防封 / GitHub / 机器人…" autocomplete="off" aria-label="站内即时搜索">
              <span class="search-kbd" aria-hidden="true">/</span>
              <button id="search-clear" class="search-clear" type="button">清空</button>
            </div>
            <div id="search-status" class="search-status">支持按关键词实时检索搜索引擎、汉化包、精选频道、指南与每日资讯（按 / 聚焦）</div>
          </div>
          <div class="hot-keywords" aria-label="热门搜索词一键复制">
            <span class="hot-label">热门热词（点击复制）：</span>
            ${hotKwHtml}
          </div>
        </div>
      </div>
    </section>

    <section id="engines" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>🔍 Telegram 中文搜索引擎精选</h2>
            <p class="section-sub">先点击上方热词复制，再点开下方任意搜索引擎机器人即可直接查找中文频道与群组</p>
          </div>
          <a class="btn btn-secondary" href="./guides/telegram-search.html">不会搜？看中文搜索技巧 →</a>
        </div>
        <div class="engine-grid">${engineCardsHtml}</div>
      </div>
    </section>

    <section id="localization" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>🇨🇳 官方简体中文汉化与正版客户端</h2>
            <p class="section-sub">仅收录 Telegram 官方原生 setlanguage 协议链接与正版下载入口，3 秒切换中文界面</p>
          </div>
          <a class="btn btn-secondary" href="./guides/telegram-chinese.html">全平台汉化图文教程 →</a>
        </div>
        <div class="grid-4">${localizationHtml}</div>
      </div>
    </section>

    <section id="directory" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>📚 精选频道、官方工具与机器人目录</h2>
            <p class="section-sub">按主题筛选高信噪比 Telegram 频道、安全防封工具与效率机器人</p>
          </div>
        </div>
        <div class="filter-tabs" role="tablist" aria-label="目录分类">${tabsHtml}</div>
        <div class="grid-3">${directoryHtml}</div>
        <div id="search-empty" class="empty-state">
          没有在站内找到完全匹配的条目。你可以直接点击上方 <strong>快搜</strong> 或 <strong>SOSO 搜搜</strong> 在 Telegram 全网检索该关键词！
        </div>
      </div>
    </section>

    <section id="guides" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>🧭 新手必读：4 篇 Telegram 核心实战指南</h2>
            <p class="section-sub">覆盖中文搜索、官方汉化、账号防封解限与高效率信息流管理</p>
          </div>
        </div>
        <div class="grid-4">${guidesHtml}</div>
      </div>
    </section>

    <section id="daily-feed" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>📰 每日科技与 TG 资讯自动精选</h2>
            <p class="section-sub">GitHub Actions 每日北京时间 08:30 自动抓取更新 · 最近更新：${esc(dailyFeed.updatedAtCst || formatDateYmd(dailyFeed.updatedAt))}</p>
          </div>
          <a class="btn btn-primary"
             href="${esc(site.channel.url)}"
             target="_blank"
             rel="noopener noreferrer"
             data-track-id="feed-channel-cta"
             data-track-category="channel_cta"
             data-track-label="订阅每 4 小时自动更新频道">
            ✈️ 订阅 ${esc(site.channel.username)} 每 4 小时推送
          </a>
        </div>
        <div class="grid-3">${dailyFeedHtml}</div>
      </div>
    </section>

    <section id="faq" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>❓ 常见问题解答</h2>
            <p class="section-sub">关于 Telegram 中文搜索、官方汉化安全性与账号防封的高频疑问</p>
          </div>
        </div>
        <div class="faq-list">${faqHtml}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="stats-bar">
          <div>
            📊 <strong>外链点击统计（本地隐私计数）</strong>：本机累计点击直达入口 <strong id="outbound-total-count">0</strong> 次（数据仅保存在浏览器本地，不上传个人隐私）。
          </div>
          <button id="reset-click-stats" class="btn btn-secondary" type="button">重置本机计数</button>
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.siteName,
      url: canonicalUrl,
      description: site.siteDescription,
      inLanguage: 'zh-CN',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${canonicalUrl}?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${site.siteName} — ${site.siteTagline}`,
      url: canonicalUrl,
      description: site.siteDescription,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: site.searchEngines.map((eng, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: eng.name,
          url: eng.url,
          description: eng.tagline,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: site.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    },
  ];

  return renderLayout({
    site,
    title: `${site.siteName} — ${site.siteTagline}`,
    description: site.siteDescription,
    keywords: '电报指南,TGNav,Telegram 中文搜索引擎,快搜,SOSO 搜搜,Telegram 官方汉化,Telegram 精选频道,电报防封',
    canonicalUrl,
    basePrefix: './',
    currentNav: 'home',
    jsonLdBlocks,
    bodyHtml,
  });
}

function renderGuidePage(site, guide) {
  const canonicalUrl = `${site.siteUrl}/guides/${guide.slug}.html`;
  const otherGuides = GUIDES.filter((g) => g.slug !== guide.slug);

  const tocHtml = guide.sections
    .map((sec) => `<li><a href="#${esc(sec.id)}">${esc(sec.heading)}</a></li>`)
    .join('');

  const sectionsHtml = guide.sections
    .map(
      (sec) => `
      <section id="${esc(sec.id)}">
        <h2>${esc(sec.heading)}</h2>
        ${(sec.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${sec.bullets ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      </section>`
    )
    .join('');

  const guideFaqHtml = (guide.faqs || [])
    .map(
      (f, i) => `
      <details class="faq-item"${i === 0 ? ' open' : ''}>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`
    )
    .join('');

  const engineCtaHtml = site.searchEngines
    .map(
      (eng) => `
      <a class="btn btn-primary"
         href="${esc(eng.url)}"
         target="_blank"
         rel="noopener noreferrer"
         data-track-id="guide-${esc(guide.slug)}-${esc(eng.id)}"
         data-track-category="guide_engine_cta"
         data-track-label="${esc(eng.name)}">
        ${esc(eng.cta)} ↗
      </a>`
    )
    .join('');

  const bodyHtml = `
    <div class="container">
      <nav class="breadcrumb" aria-label="面包屑导航">
        <a href="../">首页</a>
        <span>/</span>
        <a href="../#guides">实用指南</a>
        <span>/</span>
        <span>${esc(guide.shortTitle)}</span>
      </nav>

      <div class="article-layout">
        <article class="article-main">
          <span class="badge">${esc(guide.badge)}</span>
          <h1>${esc(guide.title)}</h1>
          <div class="article-meta">
            <span>📂 分类：${esc(guide.category)}</span>
            <span>⏱ ${esc(guide.readTime)}</span>
            <span>🗓 更新日期：${esc(guide.updatedDate)}</span>
          </div>

          ${sectionsHtml}

          <section id="quick-entry">
            <h2>直达常用中文工具入口</h2>
            <p>需要马上实操？点击下方按钮即可直接打开 Telegram 中文搜索引擎、官方简体中文语言包或订阅每日精选频道：</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 20px;">
              ${engineCtaHtml}
              <a class="btn btn-secondary"
                 href="https://t.me/setlanguage/zh-hans-beta"
                 target="_blank"
                 rel="noopener noreferrer"
                 data-track-id="guide-${esc(guide.slug)}-zh"
                 data-track-category="localization"
                 data-track-label="官方简体中文语言包">🇨🇳 官方简体中文包 ↗</a>
              <a class="btn btn-secondary"
                 href="${esc(site.channel.url)}"
                 target="_blank"
                 rel="noopener noreferrer"
                 data-track-id="guide-${esc(guide.slug)}-channel"
                 data-track-category="channel_cta"
                 data-track-label="${esc(site.channel.name)}">✈️ 订阅 ${esc(site.channel.username)} ↗</a>
            </div>
          </section>

          ${
            guideFaqHtml
              ? `<section id="guide-faq"><h2>本篇常见问题</h2><div class="faq-list">${guideFaqHtml}</div></section>`
              : ''
          }
        </article>

        <aside class="article-sidebar">
          <div class="side-box">
            <h3>📑 本文目录</h3>
            <ul class="toc-list">${tocHtml}</ul>
          </div>

          <div class="side-box">
            <h3>🚀 推荐工具直达</h3>
            <div style="display:grid;gap:8px;">
              ${site.searchEngines
                .map(
                  (eng) => `<a class="btn btn-secondary" style="width:100%;" href="${esc(eng.url)}" target="_blank" rel="noopener noreferrer" data-track-id="side-${esc(eng.id)}" data-track-category="search_engine" data-track-label="${esc(eng.name)}">${esc(eng.name)} ↗</a>`
                )
                .join('')}
              <a class="btn btn-primary" style="width:100%;" href="${esc(site.channel.url)}" target="_blank" rel="noopener noreferrer" data-track-id="side-channel" data-track-category="channel_cta" data-track-label="${esc(site.channel.name)}">订阅 ${esc(site.channel.username)}</a>
            </div>
          </div>

          <div class="side-box">
            <h3>📚 更多 Telegram 指南</h3>
            <ul class="toc-list">
              ${otherGuides
                .map((og) => `<li><a href="./${esc(og.slug)}.html">→ ${esc(og.shortTitle)}</a></li>`)
                .join('')}
              <li><a href="../">← 返回 TGNav 首页</a></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  `;

  const jsonLdBlocks = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      inLanguage: 'zh-CN',
      datePublished: guide.updatedDate,
      dateModified: guide.updatedDate,
      mainEntityOfPage: canonicalUrl,
      author: {
        '@type': 'Organization',
        name: site.siteName,
        url: `${site.siteUrl}/`,
      },
      publisher: {
        '@type': 'Organization',
        name: site.siteName,
        url: `${site.siteUrl}/`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: site.siteName, item: `${site.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: guide.shortTitle, item: canonicalUrl },
      ],
    },
  ];

  if (guide.faqs?.length) {
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return renderLayout({
    site,
    title: `${guide.title} | ${site.siteName}`,
    description: guide.description,
    keywords: guide.keywords,
    canonicalUrl,
    basePrefix: '../',
    currentNav: 'guides',
    ogType: 'article',
    jsonLdBlocks,
    bodyHtml,
  });
}

function renderNotFoundPage(site) {
  const canonicalUrl = `${site.siteUrl}/404.html`;
  const bodyHtml = `
    <section class="hero">
      <div class="container">
        <div class="hero-top">
          <div class="hero-eyebrow">404 · 页面未找到</div>
          <h1>你访问的页面可能已移动或不存在</h1>
          <p class="hero-desc">可以返回电报指南 TGNav 首页使用站内搜索，或直接打开快搜、SOSO 搜搜查找 Telegram 中文资源。</p>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            <a class="btn btn-primary" href="./">返回 TGNav 首页</a>
            <a class="btn btn-secondary" href="${esc(site.channel.url)}" target="_blank" rel="noopener noreferrer">订阅 ${esc(site.channel.username)}</a>
          </div>
        </div>
      </div>
    </section>
  `;
  return renderLayout({
    site,
    title: `页面未找到 | ${site.siteName}`,
    description: site.siteDescription,
    canonicalUrl,
    basePrefix: './',
    currentNav: 'home',
    bodyHtml,
  });
}

function buildSitemapXml(site, lastMod) {
  const urls = [
    { loc: `${site.siteUrl}/`, lastmod: lastMod, changefreq: 'daily', priority: '1.0' },
    ...GUIDES.map((g) => ({
      loc: `${site.siteUrl}/guides/${g.slug}.html`,
      lastmod: g.updatedDate || lastMod,
      changefreq: 'weekly',
      priority: '0.8',
    })),
  ];

  const rows = urls
    .map(
      (u) => `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${esc(u.lastmod)}</lastmod>
    <changefreq>${esc(u.changefreq)}</changefreq>
    <priority>${esc(u.priority)}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

function buildRobotsTxt(site) {
  return `User-agent: *
Allow: /

Sitemap: ${site.siteUrl}/sitemap.xml
`;
}

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    }else{}否则 {}否则{} 否则 {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

exportasyncfunctionbuildSite(){导出 异步 函数 buildSite() {
  const site = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'site-data.json'), 'utf8'));
  const dailyFeed = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'daily-feed.json'), 'utf8'));
  const lastMod = formatDateYmd(dailyFeed.updatedAt);

  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(path.join(DIST, 'guides'), { recursive: true });
  await copyDir(PUBLIC_ASSETS, path.join(DIST, 'assets'));

  await fs.writeFile(path.join(DIST, 'index.html'), renderHomePage(site, dailyFeed), 'utf8');
  await fs.writeFile(path.join(DIST, '404.html'), renderNotFoundPage(site), 'utf8');
  await fs.writeFile(path.join(DIST, 'sitemap.xml'), buildSitemapXml(site, lastMod), 'utf8');
  await fs.writeFile(path.join(DIST, 'robots.txt'), buildRobotsTxt(site), 'utf8');
  await fs.writeFile(path.join(DIST, '.nojekyll'), '', 'utf8');
  await fs.writeFile(path.join(DIST, 'google2f334b005be3b5df.html'), 'google-site-verification: google2f334b005be3b5df.html\n', 'utf8');

  for(constguideofGUIDES){对于(常量   ){对于(constguideofGUIDES){对于 (常量 指南 在 指南) {
    consthtmlrenderGuidePage(siteguide)常量 html = renderGuidePage(站点, 指南);
    await fs.writeFile(path.join(DIST, 'guides', `${guide.slug}.html`), html, 'utf8');
  }

  consolelog(`[build] Generated static site in dist/ (index + ${GUIDESlength} guides + sitemap.xml + robots.txt)`)console.log(`[build] 已在 dist/ 目录下生成静态站点（index + ${GUIDES.length} 指南 + sitemap.xml + robots.txt)`);
}

if(importmetaurl`file://${processargv[1]}`){如果 (import.meta.url === `file://${process.argv[1]}`) {
  buildSite().catch((err) => {
    consoleerror('[build] Failed:')consoleerror('[build] 失败:'err)控制台错误('[构建] 失败:'错误)控制台.错误('[构建] 失败:', 错误);
    process.exit(1);
  });
}
