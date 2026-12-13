/**
 * 4 篇独立 SEO 静态指南页内容（搜索 / 汉化 / 防封 / 效率）
 * 每篇包含完整的 SEO 元信息、结构化章节与 FAQ，用于生成独立静态 HTML 与 JSON-LD
 */
export const GUIDES = [
  {
    slug: 'telegram-search',
    category: '搜索技巧',
    badge: '指南 01 · 中文搜索',
    shortTitle: 'Telegram 中文搜索指南',
    title: 'Telegram 中文搜索完整指南：快搜与 SOSO 搜搜高效找频道/群组技巧',
    description:
      '解决 Telegram 原生搜索找不到中文频道和群组的痛点。详解快搜与 SOSO 搜搜机器人使用方法、关键词组合语法、筛选高活跃频道与防骗避坑清单。',
    keywords: 'Telegram 中文搜索,电报搜索引擎,快搜,SOSO 搜搜,Telegram 找频道,TG 群组搜索',
    readTime: '4 分钟阅读',
    updatedDate: '2026-12-13',
    sections: [
      {
        id: 'why-native-fails',
        heading: '为什么 Telegram 原生搜索很难搜到中文内容？',
        paragraphs: [
          'Telegram 客户端顶部的全局搜索主要针对精确用户名（@username）、本人已加入的对话历史以及英文单词做前缀匹配，对中文语义分词与公开频道正文索引支持非常有限。',
          '因此，在中文圈使用 Telegram 查找开源项目、AI 工具、科技资讯、效率软件或兴趣社群时，最省时的做法是借助专门的中文索引机器人——例如本站推荐的快搜与 SOSO 搜搜。',
        ],
      },
      {
        id: 'how-to-use-bots',
        heading: '快搜与 SOSO 搜搜的实战用法对比',
        paragraphs: [
          '两个搜索引擎均通过 Telegram 原生机器人交互，无需额外安装插件或授权账号，点击启动并发送关键词即可返回匹配结果。',
        ],
        bullets: [
          '快搜（主打响应快、关键词命中准）：点击启动后直接输入 2~4 个精准词（如「AI 工具」「开源」「Docker」），翻页流畅，适合明确目标的资源与频道检索。',
          'SOSO 搜搜（主打分类全、热榜发现）：除了直接发关键词，还支持按「频道 / 群组 / 机器人 / 媒体」切换筛选，适合想按分类逛一逛、发现同类高口碑频道的用户。',
          '组合策略：先用快搜查精准关键词，如果冷门领域结果偏少，再把同一个词粘贴到 SOSO 搜搜交叉验证，通常能覆盖绝大多数优质公开中文频道。',
        ],
      },
      {
        id: 'keyword-tips',
        heading: '提高搜索命中率的 4 个关键词技巧',
        paragraphs: [
          '在 Telegram 搜索机器人中，输入过长的完整问句往往会降低匹配率，掌握短词拆分能明显提升结果质量：',
        ],
        bullets: [
          '核心词 + 属性词：把「有什么好用的开源人工智能桌面客户端」精简为「AI 工具」或「开源 AI」。',
          '中英混搜：科技与极客类频道常用英文缩写命名，尝试分别搜索「GitHub」「RSS」「Obsidian」「Raycast」「MCP」等词。',
          '过滤僵尸群：优先选择近 7 天仍有更新、单条阅读量与订阅数比例健康的频道，避免纯转发垃圾广告的采集号。',
          '用好首页热词：在本站首页点击任意热门搜索词即可一键复制，切回 Telegram 粘贴即搜。',
        ],
      },
      {
        id: 'safety-checklist',
        heading: '通过搜索加入群组和频道的安全注意事项',
        paragraphs: [
          '公开搜索结果中偶尔会混杂仿冒官方或诱导下载恶意文件的频道，进群前请牢记三条底线：',
        ],
        bullets: [
          '绝不随意运行群里不明来源的 .exe / .apk / .scr 安装包，软件尽量回到官网或 GitHub Releases 下载。',
          '绝不向任何所谓「验证机器人」提交手机短信验证码、登录二维码或两步验证密码。',
          '发现频繁刷屏赌博、代购或虚假返利的群组，直接退出并勾选屏蔽即可。',
        ],
      },
    ],
    faqs: [
      {
        q: '快搜和 SOSO 搜搜需要付费或登录第三方网页吗？',
        a: '不需要。两者均为 Telegram 内置机器人，直接在官方客户端内发消息交互，基础中文频道与群组检索完全免费。',
      },
      {
        q: '为什么部分频道在搜索引擎里找不到？',
        a: '私有频道（没有公开 @username）或刚创建且尚未被索引收录的频道不会出现在公开搜索结果中，只能通过邀请链接加入。',
      },
    ],
  },
  {
    slug: 'telegram-chinese',
    category: '官方汉化',
    badge: '指南 02 · 一键汉化',
    shortTitle: 'Telegram 官方汉化教程',
    title: 'Telegram 官方汉化教程：一键设置简体中文（iOS / Android / 桌面端全平台）',
    description:
      '手把手教你通过 Telegram 官方语言包（t.me/setlanguage/zh-hans-beta）3 秒完成全平台简体中文汉化，覆盖 iOS、Android、Windows、macOS 与常见疑难排查。',
    keywords: 'Telegram 汉化,Telegram 简体中文,电报怎么改中文,setlanguage zh-hans-beta,Telegram 中文包',
    readTime: '3 分钟阅读',
    updatedDate: '2026-12-13',
    sections: [
      {
        id: 'official-protocol',
        heading: '认准 Telegram 原生语言包协议，3 秒切换中文',
        paragraphs: [
          'Telegram 默认安装包内没有内置简体中文选项，但官方提供了开放的翻译平台（translations.telegram.org）和原生协议链接 t.me/setlanguage/。只要在已登录的客户端里点开该链接，就能直接切换界面语言，无需重新安装客户端。',
        ],
        bullets: [
          '首选简体中文（官方众包）：https://t.me/setlanguage/zh-hans-beta（更新快，紧跟新功能词条）。',
          '备选简体中文（经典版）：https://t.me/setlanguage/zhcncc（部分用词更偏传统习惯）。',
          '官方繁体中文：https://t.me/setlanguage/zh-hant-beta（适合香港 / 台湾繁体习惯）。',
        ],
      },
      {
        id: 'step-by-step',
        heading: '手机端与桌面端通用 3 步操作',
        paragraphs: [
          '无论你使用的是 iPhone、Android、Windows 还是 macOS 官方客户端，操作流程完全一致：',
        ],
        bullets: [
          '第一步：点击上方或本站首页「官方汉化专区」里的简体中文语言包链接，允许浏览器唤起 Telegram 客户端。',
          '第二步：客户端会弹出「Change Language / 更改语言」确认卡片，并显示当前翻译完成度。',
          '第三步：点击弹窗中的「Change」按钮，界面会立即刷新为简体中文；若想切回英文，在「设置 -> 语言」中随时一键恢复。',
        ],
      },
      {
        id: 'troubleshoot',
        heading: '点链接没反应？最简单的替代办法',
        paragraphs: [
          '如果部分手机浏览器拦截了 t.me 协议跳转，可以采用零失败的站内点击法：',
        ],
        bullets: [
          '复制链接 https://t.me/setlanguage/zh-hans-beta。',
          '打开 Telegram 的「Saved Messages（收藏夹）」，把链接发给自己。',
          '直接在收藏夹聊天窗口里点击这条蓝色链接，即可立刻触发客户端原生语言切换弹窗。',
        ],
      },
      {
        id: 'avoid-fake-client',
        heading: '切勿下载所谓「Telegram 中文破解版」',
        paragraphs: [
          '搜索引擎中常出现伪装成「电报中文官网」的山寨安装包，这些篡改客户端会窃取聊天记录、替换剪贴板地址甚至盗号。请务必从 telegram.org/apps、App Store、Google Play 或 GitHub 官方仓库下载正版客户端，再配合官方语言包完成汉化。',
        ],
      },
    ],
    faqs: [
      {
        q: '换了新设备或者重新登录，需要重新设置中文吗？',
        a: '语言包是跟随当前设备客户端生效的。新设备首次登录时，在收藏夹里重新点一下之前保存的 setlanguage 链接即可 2 秒完成汉化。',
      },
      {
        q: '官方语言包会自动更新新版本的菜单翻译吗？',
        a: '会的。应用官方云端语言包后，Telegram 会在后台自动增量同步最新翻译词条，无需手动重装。',
      },
    ],
  },
  {
    slug: 'telegram-anti-ban',
    category: '防封安全',
    badge: '指南 03 · 隐私防封',
    shortTitle: 'Telegram 防封与隐私安全',
    title: 'Telegram 账号防封与隐私安全指南：+86 注册、两步验证与双向限制解除',
    description:
      '系统梳理 Telegram 新号防封核心原则、必开隐私与两步验证（2FA）设置清单、+86 手机号常见双向限制原因，以及通过 @SpamBot 申诉解封的完整流程。',
    keywords: 'Telegram 防封,Telegram 双向限制解除,SpamBot 申诉,Telegram 隐私设置,两步验证 2FA',
    readTime: '5 分钟阅读',
    updatedDate: '2026-12-13',
    sections: [
      {
        id: 'must-do-security',
        heading: '新号登录后 5 分钟内必做的 4 项安全设置',
        paragraphs: [
          '刚注册的 Telegram 账号处于风控观察期，完成基础安全加固既能防止被盗号，也能显著提升账号可信度：',
        ],
        bullets: [
          '开启两步验证（2FA）：进入「设置 -> 隐私与安全 -> 两步验证」，设置独立密码并绑定可正常收信的备用邮箱，防止手机号回收或验证码泄露导致账号被接管。',
          '隐藏手机号：在「隐私与安全 -> 手机号码」中，将「谁可以看到我的手机号」改为「不允许任何人」，并把「谁可以通过手机号找到我」设为「我的联系人」。',
          '关闭陌生人拉群：把「群组与频道」邀请权限改为「我的联系人」，彻底杜绝灰产脚本把你拉进垃圾广告群。',
          '定期检查已登录设备：在「设置 -> 设备」中确认没有陌生会话，并可开启自动终止超期不活跃会话。',
        ],
      },
      {
        id: 'anti-ban-rules',
        heading: '避免触发系统风控与封号的 5 条实战准则',
        paragraphs: [
          'Telegram 反垃圾系统对自动化营销与异常高频行为极为敏感，日常正常使用只需避开以下雷区：',
        ],
        bullets: [
          '不要短时间内频繁切换多个国家的代理出口 IP，保持常用稳定节点。',
          '新号前 7 天避免主动私聊大量陌生人、批量转发带外链的消息或一小时内连加十几个群。',
          '尽量不使用来路不明的第三方修改版客户端或多开脚本登录主号。',
          '尽量避免把极易被回收的公共接码平台号码作为长期主力账号，重要账号务必绑定自己长期可控的号码。',
          '在公共群组发言保持克制，不要刷屏发邀请链接或重复广告，防止被多名群友同时举报（Report Spam）。',
        ],
      },
      {
        id: 'spambot-appeal',
        heading: '遇到「双向限制」如何通过 @SpamBot 解除？',
        paragraphs: [
          '使用 +86 等部分号段注册的新号，默认可能受到「双向限制」（只能给互相保存联系人的用户发私聊，或无法在部分公开群发言）。这不是封号，可以通过官方机器人核实并申请解除：',
        ],
        bullets: [
          '在 Telegram 中搜索并打开官方蓝色认证的 @SpamBot，点击 Start。',
          '如果显示账号状态正常（Good news, no limits），说明没有受限；如果显示临时或地区限制，按按钮依次选择「This is a mistake」->「Yes」->「No! Never did that!」。',
          '用简洁礼貌的英文说明你是正常日常用户（例如：Hello, I am a regular Telegram user and have never sent spam. Please help review and lift the restriction on my account. Thank you!），提交后通常几小时至 24 小时内会收到处理结果。',
        ],
      },
    ],
    faqs: [
      {
        q: '被「双向限制」会影响订阅频道或使用搜索机器人吗？',
        a: '通常不会影响订阅公开频道（如 @geek_ai_tools）或与快搜、SOSO 搜搜等机器人正常交互，主要影响主动给陌生人发私聊消息。',
      },
      {
        q: '忘记两步验证（2FA）密码怎么办？',
        a: '如果之前绑定了恢复邮箱，可直接通过邮箱验证码重置；若未绑定邮箱且忘记密码，只能等待官方重置账号（将清空云端对话与群组关系），因此务必第一时间绑定可靠邮箱并妥善保管密码。',
      },
    ],
  },
  {
    slug: 'telegram-efficiency',
    category: '效率进阶',
    badge: '指南 04 · 效率玩法',
    shortTitle: 'Telegram 效率进阶玩法',
    title: 'Telegram 效率进阶玩法：文件夹分组、收藏夹云盘、机器人自动化与信息流管理',
    description:
      '把 Telegram 从聊天软件打造成个人高效率信息中枢：详解聊天文件夹分类、收藏夹标签检索、静音与定时消息、RSS 频道订阅与极客工作流组合。',
    keywords: 'Telegram 效率技巧,Telegram 文件夹,Telegram 收藏夹,TG 频道管理,Telegram 自动化',
    readTime: '4 分钟阅读',
    updatedDate: '2026-12-13',
    sections: [
      {
        id: 'chat-folders',
        heading: '用「聊天文件夹」把信息流与私聊彻底隔离',
        paragraphs: [
          '订阅的频道超过 10 个以后，主聊天列表很容易被刷屏淹没。Telegram 内置的「聊天文件夹（Chat Folders）」是最高效的降噪武器：',
        ],
        bullets: [
          '打开「设置 -> 聊天文件夹 -> 创建新文件夹」，建议至少拆分为 4 个标签页：「联系人」「AI 与科技」「工具与开源」「机器人」。',
          '为每个文件夹配置「包含的对话类型」或手动勾选频道，比如把 @geek_ai_tools 放入「AI 与科技」文件夹，平时只刷高信噪比资讯。',
          '支持生成「可分享文件夹链接」，换设备或分享给朋友时可以一键同步整套分组。',
        ],
      },
      {
        id: 'saved-messages',
        heading: '把「收藏夹（Saved Messages）」当成跨设备极速剪贴板',
        paragraphs: [
          'Telegram 收藏夹支持 Windows、macOS、Linux、iOS、Android 毫秒级同步，单个文件上限高达 2GB，而且支持按标签归档：',
        ],
        bullets: [
          '跨设备传文件与灵感：手机拍的文档、电脑复制的代码段或汉化链接，随手丢进收藏夹即可全端同步。',
          '善用 #标签 检索：在收藏消息里顺手加上 #待读 #工具 #Prompt #发票 等井号标签，后续在收藏夹内点击标签就能秒级聚合。',
          '设置定时提醒：在收藏夹中长按「发送」按钮选择「定时发送」，即可把它变成免费的跨平台待办提醒器。',
        ],
      },
      {
        id: 'quiet-reading',
        heading: '打造零打扰的科技与 AI 资讯订阅流',
        paragraphs: [
          '真正高效率的阅读不是每分钟被红点打断，而是按节奏批量获取筛选过的高价值信息：',
        ],
        bullets: [
          '将资讯类频道设为静音（Mute），利用午休或晚间固定 10 分钟集中浏览，避免碎片弹窗干扰深度工作。',
          '优先订阅带内容过滤、去重和夜间静音机制的垂直精选频道（例如本站配套的 @geek_ai_tools，每 4 小时最多推送 3 条，北京时间 23:00-07:00 自动静音，每周日 20:30 汇总 Top 5 周报）。',
          '善用搜索机器人做按需检索：不必把几十个低频资源群全加进列表，需要找资料时再打开快搜或 SOSO 搜搜按词即查，保持客户端轻盈清爽。',
        ],
      },
    ],
    faqs: [
      {
        q: '免费版 Telegram 最多可以创建几个聊天文件夹？',
        a: '普通免费账号即可创建最多 10 个聊天文件夹，每个文件夹支持包含最多 100 个对话，足够满足绝大多数个人分类需求。',
      },
      {
        q: '如何把长文章在 Telegram 里直接舒适阅读？',
        a: '支持 Instant View（即时预览）的链接下方会出现闪电图标按钮，点击后无需跳转外部浏览器即可在客户端内零广告阅读全文。',
      },
    ],
  },
];
