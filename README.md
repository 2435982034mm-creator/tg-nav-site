# 电报指南 TGNav (`tg-nav-site`)

Telegram 中文搜索引擎、官方汉化与精选频道 SEO 导航站 — 零依赖 Node.js 22 静态站点生成 + GitHub Pages 自动部署。

- **访问地址**：https://2435982034mm-creator.github.io/tg-nav-site/
- **配套精选频道**：[极客工具与 AI 精选 (@geek_ai_tools)](https://t.me/geek_ai_tools)

## 核心功能

- **无占位符中文搜索引擎卡片**：直接集成快搜（`t.me/kuai?start=a_2JLZWAU`）与 SOSO 搜搜（`t.me/soso?start=a_5539368663`）
- **双向导流**：页头常驻「订阅 TG 精选频道 -> `@geek_ai_tools`」入口
- **Vanilla CSS 响应式明暗主题**：自动跟随系统偏好并支持手动一键切换、本地记忆
- **即时搜索 + 热门搜索词一键复制**：按 `/` 快速聚焦检索，点击热词自动复制并同步筛选
- **官方汉化与精选分类目录**：内置 `t.me/setlanguage/zh-hans-beta` 等官方原生语言包与多分类筛选
- **4 篇独立 SEO 静态指南页**：
  - `guides/telegram-search.html`（Telegram 中文搜索技巧）
  - `guides/telegram-chinese.html`（全平台官方汉化教程）
  - `guides/telegram-anti-ban.html`（账号防封、2FA 与双向限制解封）
  - `guides/telegram-efficiency.html`（文件夹分组、收藏夹与信息流效率玩法）
- **每日 RSS 自动更新与部署**：GitHub Actions 每天北京时间 `08:30`（UTC `00:30`）自动抓取最新 RSS/GitHub 资讯并构建部署至 GitHub Pages
- **完整技术 SEO 与统计**：自动生成 `sitemap.xml`、`robots.txt`、`404.html`、JSON-LD 结构化数据（`WebSite`、`CollectionPage`、`Article`、`BreadcrumbList`、`FAQPage`）与本地外链点击统计（预留 `gtag` / `sendBeacon` 扩展点）

## 开启 GitHub Pages 步骤

1. 打开仓库的 **Settings -> Pages**
2. 在 **Build and deployment -> Source** 中选择 **GitHub Actions**
3. 进入仓库 **Actions** 页面，确认 `Build & Deploy TGNav to GitHub Pages` 运行成功后即可访问：`https://2435982034mm-creator.github.io/tg-nav-site/`

## 本地构建与校验

```bash
# 仅使用本地种子构建 dist/
npm run build

# 拉取最新 RSS 并构建
npm run build:full

# 运行完整 SEO 与产物校验测试
npm test
```
