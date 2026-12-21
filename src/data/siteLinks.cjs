/**
 * 全站文档链接单一来源（single source of truth）。
 *
 * 首页 (src/pages/index.tsx)、产品矩阵 (src/components/ProductMatrix.tsx)、
 * 自定义 Footer (src/theme/Footer) 的站内文档链接全部从这里取，
 * 目录结构调整时只需更新本文件。
 *
 * 约定：
 *  - 只放链接路径，展示文案（标题/图标）留在各组件里；
 *  - 路径是构建后的路由（目录/文件名的数字前缀会被 Docusaurus 剥离）；
 *  - softwareSections / solutionCases 镜像 docs/ 的二级目录（_category_.json），
 *    新增二级目录或方案案例时在此追加一项，Footer 自动跟进；
 *  - 修改后运行 `yarn check:links`，脚本会把每个路径与 docs/ 生成的真实路由比对。
 */
module.exports = {
  docsHome: '/docs/',

  products: {
    ng4500: {
      overview: '/docs/neoedge-ng4500-series/overview',
      quickStart: '/docs/neoedge-ng4500-series/quick-start',
      store: 'https://www.camthink.ai/store/neoedge-ng4500/',
    },
    ne503: {
      overview: '/docs/neoeyes-ne503-series/overview',
      quickStart: '/docs/neoeyes-ne503-series/quick-start',
      store: 'https://www.camthink.ai/store/neoeyes-503/',
    },
    ne301: {
      overview: '/docs/neoeyes-ne301-series/overview',
      quickStart: '/docs/neoeyes-ne301-series/quick-start',
      store: 'https://www.camthink.ai/store/ne301/',
    },
    ne301Pir: {
      overview: '/docs/neoeyes-ne301-pir-series/overview',
      quickStart: '/docs/neoeyes-ne301-pir-series/quick-start',
      store: 'https://www.camthink.ai/store/',
    },
    ne302: {
      overview: '/docs/neoeyes-ne302-series/ne302-overview',
      quickStart: '/docs/neoeyes-ne302-series/ne302-quick-start',
      store: 'https://www.camthink.ai/store/neoeyes-302/',
    },
    ne101: {
      overview: '/docs/neoeyes-ne101-series/overview',
      quickStart: '/docs/neoeyes-ne101-series/quick-start',
      store: 'https://www.camthink.ai/store/neoeyes-ne101/',
    },
    ek410: {
      overview: '/docs/epaper-ek410-series/ek410-overview',
      quickStart: '/docs/epaper-ek410-series/ek410-quick-start',
      store: 'https://www.camthink.ai/store/',
    },
  },

  neomind: {
    overview: '/docs/neomind/product-overview/what-is-neomind',
    quickStart: '/docs/neomind/quick-start/five-minute-guide',
    userGuide: '/docs/neomind/user-guide/install-setup',
    devGuide: '/docs/neomind/developer-guide/overview',
    onboardDevice: '/docs/neomind/user-guide/onboard-device',
    troubleshooting: '/docs/neomind/user-guide/troubleshooting',
  },

  software: {
    aiToolStack: '/docs/software/ai-tool-stack/overview',
    neolinker: '/docs/neolinker/overview',
  },

  /**
   * Footer「软件平台」列 —— 只列 Software Platform 组的大类
   * （NeoMind 平台与 AI ToolStack，与侧边栏二级一致）。
   */
  softwareSections: [
    { id: 'neomind', path: '/docs/neomind/product-overview/what-is-neomind' },
    { id: 'aiToolStack', path: '/docs/software/ai-tool-stack/overview' },
    { id: 'neolinker', path: '/docs/neolinker/overview' },
  ],

  useCases: {
    detection: '/docs/neomind/use-cases/object-detection',
    ocr: '/docs/neomind/use-cases/ocr-text-extraction',
    voice: '/docs/neomind/use-cases/voice',
  },

  /**
   * Footer「解决方案」列 —— 镜像 docs/4-edge-ai-solutions/ 的二级目录（案例）。
   * 案例页结构尚在规划（团队手写中），暂指向「方案说明」子页；
   * 正式内容定稿后按需调整。
   */
  solutionCases: [
    { id: 'waterMeter', path: '/docs/edge-ai-solutions/water-meter-recognition/solution-description' },
    { id: 'smartGym', path: '/docs/edge-ai-solutions/smart-gym/solution-description' },
    { id: 'visionScene', path: '/docs/edge-ai-solutions/vision-scene-understanding/solution-description' },
    { id: 'peopleCounting', path: '/docs/edge-ai-solutions/people-counting/solution-description' },
  ],

  /** 「最新文档」栏目条目 —— 两处（首页/文档中心）共用，更新时同步日期 */
  latest: {
    gymSolution: '/docs/edge-ai-solutions/smart-gym/solution-description',
    visionSolution: '/docs/edge-ai-solutions/vision-scene-understanding/solution-description',
    waterSolution: '/docs/edge-ai-solutions/water-meter-recognition/solution-description',
    aitoolstack: '/docs/software/ai-tool-stack/overview',
    neolinker: '/docs/neolinker/overview',
    ne503Faq: '/docs/neoeyes-ne503-series/troubleshooting',
    releaseNotes: '/docs/neomind/product-overview/release-notes',
  },

  community: {
    website: 'https://www.camthink.ai',
    store: 'https://www.camthink.ai/store/',
    contact: 'https://www.camthink.ai/company/contact-us/',
    github: 'https://github.com/camthink-ai',
    discord: 'https://discord.gg/a8NbPGAJw9',
    x: 'https://x.com/CamThinkAI',
    youtube: 'https://www.youtube.com/@CamThink',
  },
};
