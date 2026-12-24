window.__ModuleLoader__.load({
  id: '@enfan/dsh-token-ledger',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;

    const NS = 'tokenLedger';
    const API_PATH = '/api/token-ledger/summary';
    const PRICING_KEY = 'dsh.token-ledger.pricing.v1';
    const DISPLAY_KEY = 'dsh.token-ledger.display.v1';
    const ONBOARDING_KEY = 'dsh.token-ledger.onboarding.v1';
    const ONBOARDING_VERSION = 1;
    // Keep PLUGIN_VERSION in sync with package.json (checked by the smoke test).
    const PLUGIN_VERSION = '1.25.0';
    const UPDATE_CHECK_MS = 30 * 60 * 1000;
    const UPDATE_SOURCES = [
      { id: 'npm', url: 'https://registry.npmjs.org/@enfan%2Fdsh-token-ledger/latest' },
      { id: 'github', url: 'https://api.github.com/repos/EnFan4/dsh-token-ledger/releases/latest' },
    ];
    // Sponsor dialog body is intentionally empty for now. Replace null with text
    // or React nodes later; the dialog shell and entry point are already wired.
    const SPONSOR_CONTENT = null;
    const REFRESH_MS = 15000;
    const RATE_FIELDS = ['input', 'cacheRead', 'cacheWrite', 'output'];
    const TOKEN_UNITS = ['auto', 'raw', 'K', 'M', 'B', 'wan', 'yi'];
    const DECIMAL_OPTIONS = ['auto', '0', '1', '2', '3', '4'];
    const MOTION_OPTIONS = ['full', 'subtle', 'off'];
    const BREAKDOWN_VIEW_OPTIONS = ['bars', 'donut'];
    const THEME_OPTIONS = ['default', 'glass', 'liquid'];
    const BG_STYLE_OPTIONS = ['theme', 'aurora', 'mesh', 'grid', 'plain', 'media'];
    const BG_COLOR_MODES = ['theme', 'custom'];
    const BG_MEDIA_KINDS = ['image', 'video'];
    const BG_MEDIA_FITS = ['cover', 'contain'];
    const BG_DEFAULTS = { bgStyle: 'theme', bgColors: 'theme', bgPrimary: '#4f8cff', bgSecondary: '#a855f7', bgIntensity: 100, bgMediaKind: 'image', bgMediaUrl: '', bgMediaName: '', bgMediaId: '', bgMediaFit: 'cover' };
    const ACCENT_TOKENS = {
      brand: '--dsw-alias-brand-primary',
      mint: '--dsw-alias-state-success-primary',
      amber: '--dsw-alias-state-warn-primary',
      rose: '--dsw-alias-state-error-primary',
    };
    const METRIC_DEFAULTS = {
      tokens: true,
      cost: true,
      hitRate: true,
      sessions: true,
      cacheRead: false,
      requests: false,
      avgRequest: false,
      avgSession: false,
      peak: false,
      outputShare: false,
      cacheSaved: false,
    };
    const METRIC_ORDER_DEFAULTS = Object.keys(METRIC_DEFAULTS);
    const MODULE_DEFAULTS = { trend: true, detail: true, breakdown: true, models: true, sessions: true, notice: true };
    const OVERVIEW_DEFAULTS = {
      metrics: true,
      trend: true,
      trendShare: true,
      breakdown: true,
      modelShare: false,
      models: false,
      sessions: false,
      detail: false,
      recent: true,
    };
    const OVERVIEW_PARENTS = {
      trend: 'trend',
      trendShare: 'trend',
      breakdown: 'breakdown',
      modelShare: 'models',
      models: 'models',
      sessions: 'sessions',
      detail: 'detail',
    };
    const BLOCK_ORDER_DEFAULTS = {
      overview: ['metrics', 'trend', 'trendShare', 'breakdown', 'modelShare', 'models', 'sessions', 'detail', 'recent'],
      trend: ['trend', 'trendShare', 'detail'],
      models: ['modelShare', 'breakdown', 'models'],
      all: ['metrics', 'trend', 'trendShare', 'detail', 'breakdown', 'modelShare', 'models', 'sessions'],
    };
    const METRIC_UNIT_DEFAULTS = Object.fromEntries(Object.keys(METRIC_DEFAULTS).map(id => [id, 'inherit']));
    const DISPLAY_DEFAULTS = {
      unit: 'auto',
      decimals: 'auto',
      accent: 'brand',
      density: 'comfortable',
      width: 'standard',
      motion: 'full',
      theme: 'default',
      ...BG_DEFAULTS,
      glassLevel: 3,
      liquidLevel: 3,
      breakdownView: 'bars',
      metrics: METRIC_DEFAULTS,
      modules: MODULE_DEFAULTS,
      overview: OVERVIEW_DEFAULTS,
      blockOrder: BLOCK_ORDER_DEFAULTS,
      metricOrder: METRIC_ORDER_DEFAULTS,
      metricUnits: METRIC_UNIT_DEFAULTS,
    };

    // Reference prices in CNY per 1M tokens, DeepSeek list price (peak hours),
    // consulted 2026-12-23 from https://api-docs.deepseek.com/zh-cn/quick_start/pricing/.
    const REFERENCE_RATES = {
      flash: { input: 2, cacheRead: 0.04, cacheWrite: 0, output: 8 },
      pro: { input: 9, cacheRead: 0.3, cacheWrite: 0, output: 27 },
    };
    const OFFICIAL_DEEPSEEK_PROVIDERS = new Set([
      'deepseek',
      'deepseek-account',
      'deepseek-api',
      'deepseek-official',
    ]);

    const ZH = {
      'nav.label': 'Token 账本',
      'page.title': 'Token 账本',
      'page.eyebrow': '本地用量账本',
      'page.subtitle': '按日期汇总这台 Harness 中全部会话的模型用量与估算花费，可自定义单位、强调色与布局。',
      'page.updated': '更新于 {time}',
      'page.updatedAuto': '更新于 {time} · 每 15 秒自动刷新',
      'page.autoRefresh': '每 15 秒自动刷新',
      'page.refresh': '刷新',
      'page.refreshing': '刷新中…',
      'page.loading': '正在汇总所选时间范围的用量…',
      'page.errorTitle': '无法读取用量数据',
      'page.errorHint': '未能从本机 Host 读取用量汇总，请稍后重试。',
      'page.retry': '重试',
      'tour.label': '功能引导',
      'tour.help': '新手引导',
      'tour.skip': '跳过',
      'tour.prev': '上一步',
      'tour.next': '下一步',
      'tour.done': '开始使用',
      'tour.welcome.title': '欢迎使用 Token 账本',
      'tour.welcome.body': '自动汇总本机所有会话的 Token、费用与缓存命中情况。',
      'tour.range.title': '先选时间范围',
      'tour.range.body': '单日 / 7 日 / 30 日 / 全部，随选随看；数据每 15 秒自动刷新。',
      'tour.pages.title': '五个页面，各有侧重',
      'tour.pages.body': '趋势看曲线，模型看占比，会话看明细，全部用来通览。',
      'tour.cards.title': '排序与下钻',
      'tour.cards.body': '拖卡片顶部细线调整顺序；点指标卡或会话行，打开详细面板与圆环图。',
      'tour.sessions.title': '搜索会话',
      'tour.sessions.body': '在「会话」页按标题、ID、工作区或模型搜索；点开即可看轮数、步数、tok/s、命中率与上下文。',
      'tour.look.title': '调成你喜欢的样子',
      'tour.look.body': '设置 → 外观可切换主题、通透度与背景板；右上角「?」随时重看本引导。',
      'settings.replayTourTitle': '功能引导',
      'settings.replayTourHint': '没看清？再看一遍六步简明引导。',
      'settings.replayTour': '再次查看引导',
      'update.check': '检查更新',
      'update.checking': '检查中…',
      'update.checkTitle': '从 npm 或 GitHub 检查是否有新版本',
      'update.upToDate': '已是最新',
      'update.availableTitle': '发现新版本 v{version}，来源：{source}。点击打开新版本页面。',
      'update.currentTitle': '当前版本 v{version}',
      'update.error': '检查失败',
      'update.errorHint': '暂时无法连接 npm 或 GitHub，请稍后再试。',
      'sponsor.open': '赞助',
      'sponsor.title': '赞助支持',
      'sponsor.close': '关闭赞助弹窗',
      'sponsor.empty': '赞助内容暂未填写',
      'page.refreshError': '本次刷新失败，正在显示上一次成功获取的数据。',
      'page.nav.label': '账本页面',
      'page.nav.all': '全部',
      'page.nav.overview': '概览',
      'page.nav.trend': '趋势',
      'page.nav.models': '模型',
      'page.nav.sessions': '会话',
      'page.emptyTitle': '当前页面没有可显示的内容',
      'page.emptyHint': '相关模块或概览区块已在设置中关闭。可在「设置 → 概览」或「设置 → 显示模块」重新开启。',
      'page.emptyAction': '打开显示设置',
      'stats.tokens': '总 Token',
      'stats.tokensHint': '总输入 {input} · 输出 {output}',
      'stats.cost': '估算费用',
      'stats.costHint': '已定价 {priced} / {total} 个模型',
      'stats.costHintPartial': '已定价 {priced}/{total} 个模型 · {percent} Token 未计入费用',
      'stats.costHintNone': '尚未定价任何模型',
      'stats.costHintNoUsage': '暂无用量',
      'stats.sessions': '会话',
      'stats.sessionsHint': '{requests} 次请求 · {modelCount} 个模型',
      'stats.cache': '缓存命中率',
      'stats.cacheHint': '占全部输入 {percent}%',
      'stats.hitRate': '缓存命中率',
      'stats.hitHint': '命中 {read} / 输入 {input}',
      'stats.hitHintEmpty': '当前范围没有输入 Token',
      'stats.cacheRead': '缓存读取',
      'stats.cacheReadHint': '输入合计 {input}',
      'stats.requests': '请求次数',
      'stats.requestsHint': '平均每次 {avg} Token',
      'stats.avgRequest': '平均每请求',
      'stats.avgRequestHint': '共 {requests} 次请求',
      'stats.avgSession': '平均每会话',
      'stats.avgSessionHint': '共 {sessions} 个会话',
      'stats.peak': '峰值消耗',
      'stats.peakHintDay': '出现在 {label}',
      'stats.peakHintHour': '{label} 这个小时',
      'stats.peakHintEmpty': '当前范围没有消耗',
      'stats.outputShare': '输出占比',
      'stats.outputShareHint': '输出 {output} Token',
      'stats.outputShareHintEmpty': '当前范围没有消耗',
      'stats.cacheSaved': '缓存节省估算',
      'stats.cacheSavedHint': '按已定价模型相对未命中输入价估算',
      'stats.cacheSavedHintNone': '当前范围没有已定价模型',
      'section.stats': '核心指标',
      'section.breakdown': '用量与费用构成',
      'section.breakdownHint': '当前查看范围内按 Token 类别拆分；费用仅统计已定价模型。',
      'section.models': '按模型',
      'section.modelsHint': '当前查看范围内所有会话合并后的模型用量，按总 Token 降序。',
      'section.sessions': '按会话',
      'section.sessionsHint': '当前查看范围内的会话；“内存中”表示该会话驻留在内存，读取的是最新内存日志。',
      'section.detail': '时间明细',
      'section.detailHint': '折线图背后的逐点数据，默认最新在前，可切换时间正序 / 倒序。',
      'detail.order': '时间明细排序',
      'detail.desc': '倒序',
      'detail.asc': '正序',
      'detail.back': '返回',
      'detail.backTitle': '返回{page}',
      'detail.open': '查看详情',
      'detail.openTitle': '点击查看 {label} 的详细分析',
      'detail.formulaLabel': '统计口径',
      'detail.inputTotal': '全部输入',
      'detail.shareOfTotal': '占总量 {percent}',
      'detail.shareOfInput': '占全部输入 {percent}',
      'detail.pricedModels': '已定价模型',
      'detail.unpricedTokens': '未定价 Token',
      'detail.modelCoverage': '已定价 {priced} / {total}',
      'detail.costByType': '费用构成（按 Token 类别）',
      'detail.costByModel': '各模型估算费用',
      'detail.costShare': '费用占比',
      'detail.modelHitRate': '各模型缓存命中率',
      'detail.sessionHitRate': '各会话缓存命中率',
      'detail.sessionCacheRead': '缓存读取最多的会话',
      'detail.modelCacheRead': '各模型缓存读取',
      'detail.modelOutput': '各模型输出占比',
      'detail.savingsByModel': '各模型缓存节省估算',
      'detail.activeSessions': '活跃会话',
      'detail.requestsPerSession': '平均每会话请求',
      'detail.sessionCountHint': '共 {count} 个会话',
      'detail.requestsCountHint': '共 {requests} 次请求',
      'detail.peakRequests': '单点峰值请求',
      'detail.requestsByModel': '各模型请求分布',
      'detail.busiestPoints': '请求最集中的时间点',
      'detail.avgByModel': '各模型平均每请求',
      'detail.avgBySession': '各会话平均每请求',
      'detail.peakTime': '峰值时间',
      'detail.peakShare': '峰值占总量',
      'detail.peakRequestsAtPoint': '该时间点请求',
      'detail.avgPerPoint': '平均每点',
      'detail.pointsCountHint': '共 {count} 个时间点',
      'detail.activePoints': '有请求的时间点',
      'detail.topPoints': '消耗最高的时间点',
      'detail.rank': '排名',
      'detail.timePoint': '时间点',
      'detail.outputPerRequest': '平均输出 / 请求',
      'detail.unitPriceDiff': '每百万 Token 价差',
      'detail.savings': '节省估算',
      'detail.savingsShare': '节省占比',
      'detail.modelsUsed': '涉及模型',
      'detail.noModels': '当前范围没有模型用量。',
      'detail.noSessions': '当前范围没有会话记录。',
      'detail.noPoints': '当前范围没有时间点数据。',
      'detail.formula.tokens': '总 Token = 未命中输入 + 缓存读取 + 缓存写入 + 输出；缓存读取是模型从上下文缓存中复用的输入 Token。',
      'detail.formula.cost': '费用 = Σ 各类 Token × 对应单价 ÷ 1,000,000；仅统计已定价模型，未定价模型只计 Token 不计费用。',
      'detail.formula.hitRate': '缓存命中率 = 缓存读取 ÷ 全部输入（未命中输入 + 缓存读取 + 缓存写入）。',
      'detail.formula.sessions': '会话数为所选时间范围内出现用量记录的会话数；请求次数来自服务商上报的 usage 结算记录。',
      'detail.formula.requests': '请求次数来自服务商上报的 usage 结算记录；平均每请求 = 总 Token ÷ 请求次数。',
      'detail.formula.avgRequest': '平均每请求 = 总 Token ÷ 请求次数；请求次数为服务商上报的 usage 结算记录。',
      'detail.formula.avgSession': '平均每会话 = 总 Token ÷ 所选范围内有用量记录的会话数。',
      'detail.formula.peak': '峰值消耗指所选范围内单个时间点（小时或日期）的 Token 总量最大值。',
      'detail.formula.outputShare': '输出占比 = 输出 Token ÷ 总 Token；推理 Token 已包含在服务商上报的输出中，不重复计算。',
      'detail.formula.cacheSaved': '缓存节省估算 = Σ 缓存读取 × max(0, 未命中输入单价 − 缓存读取单价) ÷ 1,000,000；仅统计已定价模型，实际节省以服务商账单为准。',
      'filter.title': '查看范围',
      'filter.range': '时间范围',
      'filter.day': '单日',
      'filter.7d': '7 日汇总',
      'filter.30d': '30 日汇总',
      'filter.all': '全部',
      'filter.date': '查看日期',
      'filter.endDate': '结束日期',
      'filter.prevDay': '前一天',
      'filter.nextDay': '后一天',
      'filter.today': '今天',
      'filter.allHint': '全部有记录的日期',
      'filter.allDates': '全部记录',
      'filter.rangeSummary': '当前显示：{range}',
      'filter.endDateNote': '7 日 / 30 日汇总以所选日期为结束日',
      'section.trend': '消耗趋势',
      'chart.hintHour': '所选日期按小时拆分',
      'chart.hintDay': '所选范围按天汇总',
      'chart.metric': '图表指标',
      'chart.tokens': 'Token',
      'chart.requests': '请求次数',
      'chart.empty': '这个时间段还没有消耗记录',
      'chart.emptyHint': '试试切换日期，或查看更长的时间范围。',
      'chart.aria': '消耗趋势折线图，共 {points} 个数据点',
      'chart.total': '累计 {value}',
      'chart.peak': '峰值 {value}',
      'chart.hoverHint': '悬停、点按，或用方向键查看数据点明细',
      'sort.label': '排序',
      'sort.tokens': '按总 Token',
      'sort.cost': '按估算费用',
      'sort.recent': '按最后活动',
      'table.emptyModelsRange': '这个时间段内没有模型用量。',
      'table.emptySessionsRange': '这个时间段内没有会话消耗记录。',
      'session.searchPlaceholder': '搜索会话标题、ID、工作区或模型…',
      'session.searchAria': '搜索会话',
      'session.searchClear': '清除搜索',
      'session.searchEmpty': '没有找到匹配「{query}」的会话。',
      'display.open': '显示设置',
      'display.title': '界面与单位',
      'display.hint': '这里只改变显示方式，不会修改原始日志；设置保存在当前浏览器。',
      'display.close': '收起',
      'settings.open': '设置',
      'settings.title': '设置',
      'settings.hint': '外观、单位、数据检测项与模型单价都在这里；所有设置只保存在当前浏览器。',
      'settings.tab.display': '显示与单位',
      'settings.tab.pricing': '单价设置',
      'settings.tab.appearance': '外观',
      'settings.tab.overview': '概览',
      'settings.tab.units': '单位与小数',
      'settings.tab.metrics': '数据检测',
      'settings.tab.sections': '显示模块',
      'settings.appearanceHint': '主题、背景板、强调色、布局密度、页面宽度与动效强度。修改后立即生效。',
      'settings.bgHint': '背景板只在账本内部显示，无法透出桌面。可选择外部图片/视频（本地文件存于浏览器 IndexedDB，或粘贴直链）；自定义双色替换强调色光斑；强度同时控制背景板、氛围光斑与媒体不透明度。',
      'settings.unitsHint': '设置全局默认的 Token 单位与小数位；每个数据检测项还可以在「数据检测」里单独覆盖单位。',
      'settings.perMetricTitle': '按指标覆盖单位',
      'settings.unitsCallout': '想让「缓存读取」用万、而「平均每请求」用 M？在「数据检测」里可以为每个指标单独选择显示单位。',
      'settings.metricsHint': '开关数据检测卡，并为每个指标单独选择显示单位。单位设为「跟随全局」时使用「单位与小数」里的设置。卡片顺序可在页面中拖动每张卡片顶部的短线调整，也可以用方向键移动。',
      'settings.overviewHint': '选择「概览」页面要显示的内容，修改后立即生效。每个板块顶部的标签可直接拖动，改变当前页面的板块顺序；若某个区块所属的全局「显示模块」已关闭，它会保持隐藏并在下方标注。',
      'settings.toggleOverviewAria': '在概览中显示 {item}',
      'overview.metrics': '数据检测卡',
      'overview.customize': '自定义概览',
      'overview.moduleOff': '所属模块已关闭',
      'overviewHint.metrics': '总 Token、费用、命中率等指标卡',
      'overviewHint.trend': '所选范围的消耗趋势折线图',
      'overviewHint.trendShare': 'Token 类别的环形占比图',
      'overviewHint.breakdown': '四类 Token 与费用的构成明细',
      'overviewHint.modelShare': '各模型 Token 占比环形图',
      'overviewHint.models': '按模型的费用、命中率与 Token 明细',
      'overviewHint.sessions': '按会话的用量明细表',
      'overviewHint.detail': '逐小时 / 逐日时间明细表',
      'overviewHint.recent': '最近活动的前 6 个会话',
      'block.dragHint': '拖动调整顺序；聚焦后可用 ↑ / ↓ 移动',
      'block.dragHandleAria': '拖动调整「{block}」的顺序',
      'metricDrag.dragHint': '拖动调整指标卡顺序；聚焦后可用方向键移动',
      'metricDrag.aria': '拖动调整「{metric}」卡片的顺序',
      'settings.sectionsHint': '决定各页面与「全部」中显示哪些模块；「概览」还可在「概览」标签里单独选择显示内容。指标详情页始终展示该指标的完整分析。',
      'settings.metricUnit': '单位',
      'settings.metricUnitAria': '{metric} 的显示单位',
      'settings.inheritUnit': '跟随全局 · {unit}',
      'settings.toggleMetricAria': '显示 {metric} 卡片',
      'settings.toggleModuleAria': '显示 {module}',
      'settings.resetDefaults': '恢复默认',
      'settings.goMetrics': '前往数据检测',
      'metricHint.tokens': '总输入、输出与缓存消耗的合计',
      'metricHint.cost': '按模型单价估算的费用与覆盖情况',
      'metricHint.hitRate': '缓存读取占全部输入的比例',
      'metricHint.sessions': '所选范围内有用量记录的会话数',
      'metricHint.cacheRead': '从上下文缓存复用的输入 Token',
      'metricHint.requests': '服务商上报的 usage 结算请求次数',
      'metricHint.avgRequest': '总 Token ÷ 请求次数',
      'metricHint.avgSession': '总 Token ÷ 会话数',
      'metricHint.peak': '单个时间点的最高 Token 消耗',
      'metricHint.outputShare': '输出 Token 占全部 Token 的比例',
      'metricHint.cacheSaved': '相对未命中输入单价估算的节省金额',
      'display.unit': 'Token 单位',
      'display.unit.auto': '自动',
      'display.unit.raw': '原始',
      'display.unit.K': 'K',
      'display.unit.M': 'M',
      'display.unit.B': 'B',
      'display.unit.wan': '万',
      'display.unit.yi': '亿',
      'display.unitHint': '统计卡、折线图和明细表统一使用所选单位；悬停可查看精确 Token 数。',
      'display.decimals': '小数位',
      'display.decimals.auto': '自动',
      'display.decimals.0': '0 位',
      'display.decimals.1': '1 位',
      'display.decimals.2': '2 位',
      'display.decimals.3': '3 位',
      'display.decimals.4': '4 位',
      'display.decimalsRaw': '原始单位下不显示小数',
      'display.accent': '强调色',
      'display.theme': '主题',
      'display.theme.default': '默认',
      'display.theme.glass': '毛玻璃',
      'display.theme.liquid': '液态玻璃',
      'display.glassLevel': '毛玻璃通透度',
      'display.liquidLevel': '液态玻璃通透度',
      'display.transparencyHint': '1 档更厚实，5 档更通透',
      'display.bgStyle': '背景板',
      'display.bgStyle.theme': '跟随主题',
      'display.bgStyle.aurora': '极光',
      'display.bgStyle.mesh': '柔光渐变',
      'display.bgStyle.grid': '点阵',
      'display.bgStyle.plain': '纯色',
      'display.bgStyle.media': '图片 / 视频',
      'display.bgMediaFile': '本地媒体',
      'display.bgMediaPick': '选择图片 / 视频',
      'display.bgMediaClear': '清除媒体',
      'display.bgMediaLocal': '本地文件',
      'display.bgMediaLinked': '已使用外部链接',
      'display.bgMediaUrl': '媒体链接',
      'display.bgMediaUrlPlaceholder': '粘贴图片或视频直链（https://…）',
      'display.bgMediaKind': '媒体类型',
      'display.bgMediaKind.image': '图片',
      'display.bgMediaKind.video': '视频',
      'display.bgMediaFit': '填充方式',
      'display.bgMediaFit.cover': '铺满裁切',
      'display.bgMediaFit.contain': '完整适应',
      'display.bgMediaInvalid': '仅支持图片或视频文件',
      'display.bgMediaTooLarge': '媒体文件不能超过 300 MB',
      'display.bgMediaUnsupported': '当前环境不支持本地媒体存储',
      'display.bgMediaSaveFailed': '本地媒体保存失败，请重试',
      'display.bgColors': '配色',
      'display.bgColors.theme': '跟随主题',
      'display.bgColors.custom': '自定义双色',
      'display.bgPrimary': '主色',
      'display.bgSecondary': '辅色',
      'display.bgIntensity': '强度',
      'display.bgReset': '恢复默认背景',
      'display.accent.brand': '主题色',
      'display.accent.mint': '薄荷',
      'display.accent.amber': '琥珀',
      'display.accent.rose': '玫瑰',
      'display.density': '布局密度',
      'display.density.comfortable': '舒适',
      'display.density.compact': '紧凑',
      'display.width': '页面宽度',
      'display.width.standard': '标准',
      'display.width.wide': '宽屏',
      'display.motion': '动效',
      'display.motion.full': '丰富',
      'display.motion.subtle': '轻柔',
      'display.motion.off': '关闭',
      'display.motionHint': '控制设置面板展开、标签切换与卡片出现的动画强度。',
      'display.storageError': '这个浏览器无法保存显示设置；本次更改只对当前页面生效。',
      'display.metrics': '数据检测项',
      'display.metricsHint': '开关要显示的统计卡，可同时开启多张。',
      'display.sections': '显示模块',
      'display.sectionsHint': '控制下方各数据区块的显示或隐藏。',
      'metric.tokens': '总 Token',
      'metric.cost': '估算费用',
      'metric.hitRate': '缓存命中率',
      'metric.sessions': '会话数',
      'metric.cacheRead': '缓存读取',
      'metric.requests': '请求次数',
      'metric.avgRequest': '平均每请求',
      'metric.avgSession': '平均每会话',
      'metric.peak': '峰值消耗',
      'metric.outputShare': '输出占比',
      'metric.cacheSaved': '缓存节省估算',
      'detail.recentSessions': '近期使用的会话',
      'detail.recentSessionsHint': '按最后活动时间排序，最多显示最近 6 个',
      'detail.viewAllSessions': '查看全部会话',
      'donut.trendTitle': 'Token 构成占比',
      'donut.trendHint': '按 Token 类别查看当前范围的用量占比；悬停或点按扇区、图例可查看单项。',
      'donut.modelTitle': '模型用量占比',
      'donut.modelHint': '按模型查看 Token 占比；超过 6 个模型时，其余合并为「其他」。',
      'donut.sessionTitle': '会话用量占比',
      'donut.sessionHint': '按会话查看 Token 占比；超过 6 个会话时，其余合并为「其他」。',
      'donut.sessionOthers': '其他 {count} 个会话',
      'donut.sessionTopNote': '最大会话占比 {percent}',
      'donut.sessionsCountNote': '共 {count} 个会话',
      'breakdown.view': '构成视图',
      'breakdown.view.bars': '条形',
      'breakdown.view.donut': '圆环',
      'breakdown.categoryCost': '费用 {cost}',
      'breakdown.totalCostNote': '估算总费用 {cost}',
      'breakdown.pricedNote': '已定价 {priced} / {total} 个模型',
      'sessionDetail.title': '会话详情',
      'sessionDetail.back': '返回会话列表',
      'sessionDetail.backTitle': '返回会话列表',
      'sessionDetail.backToPage': '返回{page}',
      'sessionDetail.openAria': '查看会话「{session}」的详细监测',
      'sessionDetail.turns': '轮数',
      'sessionDetail.turnsHint': '当前范围内的对话轮次',
      'sessionDetail.steps': '步数',
      'sessionDetail.stepsHint': '模型推理与工具步骤数',
      'sessionDetail.speed': '生成速度',
      'sessionDetail.speedHint': '输出 Token ÷ 流式耗时',
      'sessionDetail.hitRate': '缓存命中率',
      'sessionDetail.hitRateHint': '缓存读取占全部输入',
      'sessionDetail.context': '上下文占用',
      'sessionDetail.contextWindowHint': '占窗口 {percent} · 窗口 {window}',
      'sessionDetail.contextWindowUnknown': '未记录上下文窗口',
      'sessionDetail.noContextShort': '暂无上下文用量',
      'sessionDetail.noContext': '当前范围内没有可用的上下文用量记录。',
      'sessionDetail.totalTokens': '总 Token',
      'sessionDetail.requestsHint': '共 {count} 次请求',
      'sessionDetail.cost': '估算费用',
      'sessionDetail.costHint': '按当前模型单价估算',
      'sessionDetail.unpriced': '未定价',
      'sessionDetail.toolCalls': '工具调用',
      'sessionDetail.toolCallsHint': '该会话发起的工具调用次数',
      'sessionDetail.lastActive': '最后活动',
      'sessionDetail.createdAt': '创建于',
      'sessionDetail.compositionTitle': 'Token 构成',
      'sessionDetail.compositionHint': '按 Token 类别查看该会话的用量结构',
      'sessionDetail.contextTitle': '上下文窗口占用',
      'sessionDetail.contextHint': '最新一次请求的提示词用量与模型窗口对比',
      'sessionDetail.contextUsed': '已占用',
      'sessionDetail.contextFree': '剩余',
      'sessionDetail.peakContext': '峰值占用 {value}',
      'sessionDetail.freeContext': '窗口剩余 {value}',
      'sessionDetail.noteLabel': '统计口径',
      'sessionDetail.note': '监测项按当前时间范围统计；生成速度只计入带流式计时的已结算调用，上下文占用取最新一次服务商上报的提示词用量（未命中输入 + 缓存读取 + 缓存写入）。',
      'donut.others': '其他 {count} 个模型',
      'donut.empty': '所选范围内暂无可用于占比的数据。',
      'donut.hitRateNote': '缓存命中率 {percent}',
      'donut.outputNote': '输出占比 {percent}',
      'donut.top3Note': '前 3 个模型合计 {percent}',
      'donut.modelsCountNote': '共 {count} 个模型',
      'donut.pricedNote': '已定价 {priced} / {total}',
      'donut.segmentAria': '{label}：{value}，占比 {percent}',
      'module.trend': '消耗趋势',
      'module.detail': '时间明细',
      'module.breakdown': '用量构成',
      'module.models': '模型明细',
      'module.sessions': '会话明细',
      'module.notice': '第三方代估提示',
      'category.uncached': '未命中输入',
      'category.cacheRead': '缓存读取',
      'category.cacheWrite': '缓存写入',
      'category.output': '输出',
      'table.category': '类别',
      'table.tokens': 'Token',
      'table.share': '占比',
      'table.estimatedCost': '估算费用',
      'table.model': '模型',
      'table.requests': '请求',
      'table.uncached': '未命中输入',
      'table.cacheRead': '缓存读取',
      'table.cacheWrite': '缓存写入',
      'table.output': '输出',
      'table.total': '总 Token',
      'table.session': '会话',
      'table.workspace': '工作区',
      'table.lastActive': '最后活动',
      'table.hitRate': '缓存命中',
      'table.avgPerRequest': '平均 / 请求',
      'table.time': '时间',
      'table.emptyDetail': '当前范围没有可展开的时间明细。',
      'table.emptyModels': '还没有可统计的模型用量。发起一次模型调用后，这里会自动出现数据。',
      'table.emptySessions': '还没有会话记录。',
      'table.totalRow': '合计',
      'badge.live': '内存中',
      'badge.subagent': '子代理',
      'badge.side': '旁支',
      'badge.branch': '分支',
      'badge.rewind': '回溯',
      'session.untitled': '未命名会话',
      'session.noWorkspace': '未关联工作区',
      'model.unpriced': '未定价',
      'model.someUnpriced': '部分未定价',
      'model.referenceApprox': '代估',
      'model.referenceApproxHint': '按 DeepSeek 官方参考价估算，并非该渠道的实际单价',
      'pricing.title': '单价设置',
      'pricing.description': '费用 = 各类 Token 数 × 对应单价。参考 DeepSeek 官方 2026-12 人民币列表价（高峰时段，每百万 Token）；第三方渠道请按实际账单修改。',
      'pricing.edit': '编辑单价',
      'pricing.save': '保存单价',
      'pricing.cancel': '取消',
      'pricing.reset': '恢复参考价',
      'pricing.resetDone': '已恢复参考价',
      'pricing.saved': '单价已保存',
      'pricing.saveError': '请为每项填写大于等于 0 的数字；四项全部留空表示未定价。',
      'pricing.unitNote': '单位：人民币元 / 百万 Token。每项填写单价；四项全部留空表示该模型未定价，只统计 Token，不计入费用。',
      'pricing.columnModel': '模型',
      'pricing.input': '未命中输入',
      'pricing.cacheRead': '缓存读取',
      'pricing.cacheWrite': '缓存写入',
      'pricing.output': '输出',
      'pricing.savedOverrides': '已自定义 {count} 个模型的单价',
      'pricing.defaultRates': '当前使用参考单价',
      'pricing.empty': '还没有可统计的模型；发起首次模型调用后可在此设置单价。',
      'pricing.savedHint': '单价保存在此浏览器中，不会上传；修改后立即重新估算全部会话。',
      'pricing.storageError': '无法在此浏览器中保存单价，本次设置仅在当前页面生效。',
      'pricing.resetConfirm': '恢复参考价将清除 {count} 个自定义单价。',
      'pricing.resetYes': '确认恢复',
      'warning.partialCost': '{count} 个模型未定价，约 {tokens} Token（{percent}）只统计 Token，不计入估算费用。',
      'warning.referenceApprox': '{count} 个第三方渠道模型按 DeepSeek 官方参考价代估；请按实际账单修改单价。',
      'warning.skipped': '{count} 个会话读取失败，未计入本次汇总。',
      'warning.dismiss': '关闭提示',
      'footer.source': '数据来自本机全部会话日志（含子代理、分支与驻留在内存中的会话）中服务商上报的 usage；标题生成等未记录 usage 的调用不计入。',
      'footer.reference': '参考单价查阅于 2026-12-23：DeepSeek 官方文档（人民币列表价，高峰时段）api-docs.deepseek.com/zh-cn/quick_start/pricing/；历史 Token 按当前参考价重算，并非当时成交价。',
      'footer.disclaimer': '费用为估算值，实际扣费以服务商账单为准；未定价模型不计入费用。',
    };

    const EN = {
      'nav.label': 'Token ledger',
      'page.title': 'Token ledger',
      'page.eyebrow': 'LOCAL USAGE LEDGER',
      'page.subtitle': 'Model usage and estimated cost across every session, grouped by date — with customizable units, accent, and layout.',
      'page.updated': 'Updated {time}',
      'page.updatedAuto': 'Updated {time} · auto-refresh every 15s',
      'page.autoRefresh': 'Refreshes every 15 seconds',
      'page.refresh': 'Refresh',
      'page.refreshing': 'Refreshing…',
      'page.loading': 'Totalling usage for the selected period…',
      'page.errorTitle': 'Could not load usage data',
      'page.errorHint': 'The local Host did not return a usage summary. Try again in a moment.',
      'page.retry': 'Retry',
      'tour.label': 'Feature guide',
      'tour.help': 'Feature guide',
      'tour.skip': 'Skip',
      'tour.prev': 'Back',
      'tour.next': 'Next',
      'tour.done': 'Get started',
      'tour.welcome.title': 'Welcome to Token ledger',
      'tour.welcome.body': 'Totals tokens, cost, and cache hits across every session on this machine.',
      'tour.range.title': 'Pick a time range',
      'tour.range.body': 'Day, 7 days, 30 days, or all time; data refreshes every 15 seconds.',
      'tour.pages.title': 'Five focused pages',
      'tour.pages.body': 'Trends for curves, Models for share, Sessions for detail, All for everything.',
      'tour.cards.title': 'Reorder and drill down',
      'tour.cards.body': 'Drag the thin bar at a block\'s top to reorder; click a metric or session row for its detail panel and rings.',
      'tour.sessions.title': 'Search sessions',
      'tour.sessions.body': 'On Sessions, filter by title, ID, workspace, or model; open one for turns, steps, tok/s, hit rate, and context.',
      'tour.look.title': 'Make it yours',
      'tour.look.body': 'Settings → Appearance adjusts theme, transparency, and backdrop. Click “?” up here to replay this guide.',
      'settings.replayTourTitle': 'Feature guide',
      'settings.replayTourHint': 'Need a refresher? Replay the six-step guide.',
      'settings.replayTour': 'Replay guide',
      'update.check': 'Check for updates',
      'update.checking': 'Checking…',
      'update.checkTitle': 'Check npm and GitHub for a newer version',
      'update.upToDate': 'Up to date',
      'update.availableTitle': 'New version v{version} is available from {source}. Click to open its page.',
      'update.currentTitle': 'Current version v{version}',
      'update.error': 'Check failed',
      'update.errorHint': 'Could not reach npm or GitHub. Please try again later.',
      'sponsor.open': 'Sponsor',
      'sponsor.title': 'Sponsor',
      'sponsor.close': 'Close sponsor dialog',
      'sponsor.empty': 'Sponsor information has not been added yet.',
      'page.refreshError': 'This refresh failed; showing the last successful snapshot.',
      'page.nav.label': 'Ledger pages',
      'page.nav.all': 'All',
      'page.nav.overview': 'Overview',
      'page.nav.trend': 'Trends',
      'page.nav.models': 'Models',
      'page.nav.sessions': 'Sessions',
      'page.emptyTitle': 'Nothing to show on this page',
      'page.emptyHint': 'The relevant sections or overview blocks are hidden. Re-enable them under Settings → Overview or Settings → Sections.',
      'page.emptyAction': 'Open display settings',
      'stats.tokens': 'Total tokens',
      'stats.tokensHint': 'Total input {input} · Output {output}',
      'stats.cost': 'Estimated cost',
      'stats.costHint': 'Priced {priced} of {total} models',
      'stats.costHintPartial': 'Priced {priced}/{total} · {percent} of tokens excluded from cost',
      'stats.costHintNone': 'No models priced yet',
      'stats.costHintNoUsage': 'No usage yet',
      'stats.sessions': 'Sessions',
      'stats.sessionsHint': '{requests} requests · {modelCount} models',
      'stats.cache': 'Cache hit rate',
      'stats.cacheHint': '{percent}% of all input',
      'stats.hitRate': 'Cache hit rate',
      'stats.hitHint': 'Hit {read} / Input {input}',
      'stats.hitHintEmpty': 'No input tokens in this period',
      'stats.cacheRead': 'Cache read',
      'stats.cacheReadHint': 'of {input} total input',
      'stats.requests': 'Requests',
      'stats.requestsHint': 'Avg {avg} tokens per request',
      'stats.avgRequest': 'Avg / request',
      'stats.avgRequestHint': 'Across {requests} requests',
      'stats.avgSession': 'Avg / session',
      'stats.avgSessionHint': 'Across {sessions} sessions',
      'stats.peak': 'Peak usage',
      'stats.peakHintDay': 'On {label}',
      'stats.peakHintHour': 'At {label}',
      'stats.peakHintEmpty': 'No usage in this period',
      'stats.outputShare': 'Output share',
      'stats.outputShareHint': '{output} output tokens',
      'stats.outputShareHintEmpty': 'No usage in this period',
      'stats.cacheSaved': 'Est. cache savings',
      'stats.cacheSavedHint': 'Priced models vs uncached input rate',
      'stats.cacheSavedHintNone': 'No priced models in this view',
      'section.stats': 'Key metrics',
      'section.breakdown': 'Usage and cost breakdown',
      'section.breakdownHint': 'Split by token category for the selected period; cost only covers priced models.',
      'section.models': 'By model',
      'section.modelsHint': 'All sessions in the selected period merged; highest total tokens first.',
      'section.sessions': 'By session',
      'section.sessionsHint': 'Sessions in the selected period. “Live” means the session is resident in memory and read from its latest in-memory log.',
      'section.detail': 'Time detail',
      'section.detailHint': 'Point-by-point values behind the chart, newest first by default; switch between descending and ascending time.',
      'detail.order': 'Time detail order',
      'detail.desc': 'Newest',
      'detail.asc': 'Oldest',
      'detail.back': 'Back',
      'detail.backTitle': 'Back to {page}',
      'detail.open': 'View details',
      'detail.openTitle': 'Open detailed analysis for {label}',
      'detail.formulaLabel': 'How it is calculated',
      'detail.inputTotal': 'Total input',
      'detail.shareOfTotal': '{percent} of total',
      'detail.shareOfInput': '{percent} of total input',
      'detail.pricedModels': 'Priced models',
      'detail.unpricedTokens': 'Unpriced tokens',
      'detail.modelCoverage': 'Priced {priced} / {total}',
      'detail.costByType': 'Cost by token type',
      'detail.costByModel': 'Estimated cost by model',
      'detail.costShare': 'Cost share',
      'detail.modelHitRate': 'Cache hit rate by model',
      'detail.sessionHitRate': 'Cache hit rate by session',
      'detail.sessionCacheRead': 'Sessions reading the most cache',
      'detail.modelCacheRead': 'Cache read by model',
      'detail.modelOutput': 'Output share by model',
      'detail.savingsByModel': 'Estimated cache savings by model',
      'detail.activeSessions': 'Active sessions',
      'detail.requestsPerSession': 'Requests per session',
      'detail.sessionCountHint': '{count} sessions',
      'detail.requestsCountHint': '{requests} requests',
      'detail.peakRequests': 'Peak requests in one point',
      'detail.requestsByModel': 'Requests by model',
      'detail.busiestPoints': 'Busiest time points',
      'detail.avgByModel': 'Avg tokens per request by model',
      'detail.avgBySession': 'Avg tokens per request by session',
      'detail.peakTime': 'Peak time',
      'detail.peakShare': 'Share of total',
      'detail.peakRequestsAtPoint': 'Requests at that point',
      'detail.avgPerPoint': 'Avg per point',
      'detail.pointsCountHint': '{count} time points',
      'detail.activePoints': 'Time points with requests',
      'detail.topPoints': 'Highest-usage time points',
      'detail.rank': 'Rank',
      'detail.timePoint': 'Time point',
      'detail.outputPerRequest': 'Output per request',
      'detail.unitPriceDiff': 'Rate gap per million',
      'detail.savings': 'Est. savings',
      'detail.savingsShare': 'Share of savings',
      'detail.modelsUsed': 'Models used',
      'detail.noModels': 'No model usage in this period.',
      'detail.noSessions': 'No session records in this period.',
      'detail.noPoints': 'No time points in this period.',
      'detail.formula.tokens': 'Total tokens = uncached input + cache read + cache write + output. Cache read is input the model reused from its context cache.',
      'detail.formula.cost': 'Cost = Σ tokens × matching rate ÷ 1,000,000. Priced models only; unpriced models count toward tokens but not cost.',
      'detail.formula.hitRate': 'Hit rate = cache read ÷ total input (uncached input + cache read + cache write).',
      'detail.formula.sessions': 'Sessions are those with at least one usage record in the period; requests are provider-settled usage records.',
      'detail.formula.requests': 'Requests are provider-settled usage records; avg per request = total tokens ÷ requests.',
      'detail.formula.avgRequest': 'Avg per request = total tokens ÷ requests; requests are provider-settled usage records.',
      'detail.formula.avgSession': 'Avg per session = total tokens ÷ sessions with recorded usage in the period.',
      'detail.formula.peak': 'Peak usage is the highest total tokens in a single time point (hour or day) within the selected range.',
      'detail.formula.outputShare': 'Output share = output tokens ÷ total tokens. Reasoning tokens are already part of provider output and are not added again.',
      'detail.formula.cacheSaved': 'Estimated cache savings = Σ cache read × max(0, uncached input rate − cache-read rate) ÷ 1,000,000 over priced models only. Actual savings depend on your provider bill.',
      'filter.title': 'View range',
      'filter.range': 'Date range',
      'filter.day': 'Day',
      'filter.7d': '7-day',
      'filter.30d': '30-day',
      'filter.all': 'All time',
      'filter.date': 'Date',
      'filter.endDate': 'End date',
      'filter.prevDay': 'Previous day',
      'filter.nextDay': 'Next day',
      'filter.today': 'Today',
      'filter.allHint': 'All recorded dates',
      'filter.allDates': 'All records',
      'filter.rangeSummary': 'Showing: {range}',
      'filter.endDateNote': '7-day and 30-day totals end on the selected date',
      'section.trend': 'Usage trend',
      'chart.hintHour': 'Selected day, split by hour',
      'chart.hintDay': 'Selected range, summed by day',
      'chart.metric': 'Chart metric',
      'chart.tokens': 'Tokens',
      'chart.requests': 'Requests',
      'chart.empty': 'No usage recorded in this period',
      'chart.emptyHint': 'Try another date or a wider range.',
      'chart.aria': 'Usage trend line chart with {points} data points',
      'chart.total': 'Total {value}',
      'chart.peak': 'Peak {value}',
      'chart.hoverHint': 'Hover, tap, or use arrow keys on a point for detail',
      'sort.label': 'Sort',
      'sort.tokens': 'Total tokens',
      'sort.cost': 'Estimated cost',
      'sort.recent': 'Last active',
      'table.emptyModelsRange': 'No model usage in this period.',
      'table.emptySessionsRange': 'No session usage in this period.',
      'session.searchPlaceholder': 'Search session title, ID, workspace, or model…',
      'session.searchAria': 'Search sessions',
      'session.searchClear': 'Clear search',
      'session.searchEmpty': 'No sessions match "{query}".',
      'display.open': 'Customize',
      'display.title': 'Display & units',
      'display.hint': 'These options only change how numbers and cards are displayed; settings stay in this browser.',
      'display.close': 'Done',
      'settings.open': 'Settings',
      'settings.title': 'Settings',
      'settings.hint': 'Appearance, units, metric cards, and model prices all live here; every setting stays in this browser.',
      'settings.tab.display': 'Display & units',
      'settings.tab.pricing': 'Unit prices',
      'settings.tab.appearance': 'Appearance',
      'settings.tab.overview': 'Overview',
      'settings.tab.units': 'Units & decimals',
      'settings.tab.metrics': 'Metric cards',
      'settings.tab.sections': 'Sections',
      'settings.appearanceHint': 'Theme, backdrop, accent colour, density, page width, and motion strength. Changes apply immediately.',
      'settings.bgHint': 'The backdrop lives inside the ledger and cannot reveal the desktop. Use external images or videos (local files are stored in browser IndexedDB, or paste a direct URL); custom duo colours replace accent-tinted blobs; strength also controls media opacity.',
      'settings.unitsHint': 'Set the global default token unit and decimals. Each metric card can override its own unit in Metric cards.',
      'settings.perMetricTitle': 'Per-metric unit overrides',
      'settings.unitsCallout': 'Want Cache read in 万 while Avg / request stays in M? Open Metric cards to choose a display unit for each metric individually.',
      'settings.metricsHint': 'Toggle metric cards and choose a display unit for each one. "Follow global" uses the Units & decimals tab. Reorder cards by dragging the short line at the top of each card, or move the focused handle with the arrow keys.',
      'settings.overviewHint': 'Choose what appears on the Overview page. Changes apply immediately. Drag the tab at the top of any block to reorder blocks on the current page; if the global module for a block is off, the block stays hidden and is marked below.',
      'settings.toggleOverviewAria': 'Show {item} on Overview',
      'overview.metrics': 'Metric cards',
      'overview.customize': 'Customize overview',
      'overview.moduleOff': 'Module is off',
      'overviewHint.metrics': 'Total tokens, cost, hit rate, and other cards',
      'overviewHint.trend': 'Usage trend line chart for the selected range',
      'overviewHint.trendShare': 'Donut chart of token categories',
      'overviewHint.breakdown': 'Token category and cost breakdown',
      'overviewHint.modelShare': 'Donut chart of token share by model',
      'overviewHint.models': 'Cost, hit rate, and tokens by model',
      'overviewHint.sessions': 'Usage detail table by session',
      'overviewHint.detail': 'Hourly / daily time detail table',
      'overviewHint.recent': 'The 6 most recently active sessions',
      'block.dragHint': 'Drag to reorder; focus and use ↑ / ↓ to move',
      'block.dragHandleAria': 'Drag to reorder {block}',
      'metricDrag.dragHint': 'Drag to reorder metric cards; focus and use arrow keys to move',
      'metricDrag.aria': 'Drag to reorder {metric} card',
      'settings.sectionsHint': 'Choose which modules appear on the pages and in All; Overview blocks are also customized in the Overview tab. Metric detail pages always show the full analysis for that metric.',
      'settings.metricUnit': 'Unit',
      'settings.metricUnitAria': 'Display unit for {metric}',
      'settings.inheritUnit': 'Follow global · {unit}',
      'settings.toggleMetricAria': 'Show {metric} card',
      'settings.toggleModuleAria': 'Show {module}',
      'settings.resetDefaults': 'Reset to defaults',
      'settings.goMetrics': 'Open Metric cards',
      'metricHint.tokens': 'Total input, output, and cache usage',
      'metricHint.cost': 'Estimated cost from model prices and coverage',
      'metricHint.hitRate': 'Cache read as a share of total input',
      'metricHint.sessions': 'Sessions with usage records in the selected range',
      'metricHint.cacheRead': 'Input tokens reused from the context cache',
      'metricHint.requests': 'Provider-settled usage requests',
      'metricHint.avgRequest': 'Total tokens ÷ requests',
      'metricHint.avgSession': 'Total tokens ÷ sessions',
      'metricHint.peak': 'Highest token usage in a single time point',
      'metricHint.outputShare': 'Output tokens as a share of all tokens',
      'metricHint.cacheSaved': 'Estimated savings versus uncached input rates',
      'display.unit': 'Token unit',
      'display.unit.auto': 'Auto',
      'display.unit.raw': 'Raw',
      'display.unit.K': 'K',
      'display.unit.M': 'M',
      'display.unit.B': 'B',
      'display.unit.wan': '万',
      'display.unit.yi': '亿',
      'display.unitHint': 'Cards, charts, and tables share the selected unit; hover for exact token counts.',
      'display.decimals': 'Decimals',
      'display.decimals.auto': 'Auto',
      'display.decimals.0': '0 digits',
      'display.decimals.1': '1 digit',
      'display.decimals.2': '2 digits',
      'display.decimals.3': '3 digits',
      'display.decimals.4': '4 digits',
      'display.decimalsRaw': 'Decimals do not apply to Raw.',
      'display.accent': 'Accent',
      'display.theme': 'Theme',
      'display.theme.default': 'Default',
      'display.theme.glass': 'Frosted glass',
      'display.theme.liquid': 'Liquid glass',
      'display.glassLevel': 'Frosted transparency',
      'display.liquidLevel': 'Liquid transparency',
      'display.transparencyHint': 'Level 1 is denser, level 5 is clearer',
      'display.bgStyle': 'Backdrop',
      'display.bgStyle.theme': 'Theme',
      'display.bgStyle.aurora': 'Aurora',
      'display.bgStyle.mesh': 'Soft gradient',
      'display.bgStyle.grid': 'Dot grid',
      'display.bgStyle.plain': 'Solid tint',
      'display.bgStyle.media': 'Image / video',
      'display.bgMediaFile': 'Local media',
      'display.bgMediaPick': 'Choose image / video',
      'display.bgMediaClear': 'Clear media',
      'display.bgMediaLocal': 'Local file',
      'display.bgMediaLinked': 'External URL in use',
      'display.bgMediaUrl': 'Media URL',
      'display.bgMediaUrlPlaceholder': 'Paste a direct image or video URL (https://…)',
      'display.bgMediaKind': 'Media type',
      'display.bgMediaKind.image': 'Image',
      'display.bgMediaKind.video': 'Video',
      'display.bgMediaFit': 'Fit',
      'display.bgMediaFit.cover': 'Cover',
      'display.bgMediaFit.contain': 'Contain',
      'display.bgMediaInvalid': 'Only image or video files are supported',
      'display.bgMediaTooLarge': 'Media files cannot exceed 300 MB',
      'display.bgMediaUnsupported': 'Local media storage is unavailable in this environment',
      'display.bgMediaSaveFailed': 'Could not save the local media; please try again',
      'display.bgColors': 'Palette',
      'display.bgColors.theme': 'Follow theme',
      'display.bgColors.custom': 'Custom duo',
      'display.bgPrimary': 'Primary',
      'display.bgSecondary': 'Secondary',
      'display.bgIntensity': 'Strength',
      'display.bgReset': 'Reset backdrop',
      'display.accent.brand': 'Theme',
      'display.accent.mint': 'Mint',
      'display.accent.amber': 'Amber',
      'display.accent.rose': 'Rose',
      'display.density': 'Density',
      'display.density.comfortable': 'Comfortable',
      'display.density.compact': 'Compact',
      'display.width': 'Page width',
      'display.width.standard': 'Standard',
      'display.width.wide': 'Wide',
      'display.motion': 'Motion',
      'display.motion.full': 'Full',
      'display.motion.subtle': 'Subtle',
      'display.motion.off': 'Off',
      'display.motionHint': 'Controls how strongly the settings panel, tab changes, and cards animate in.',
      'display.storageError': 'This browser could not persist display settings; changes apply only to the current page.',
      'display.metrics': 'Metric cards',
      'display.metricsHint': 'Choose which summary cards are visible; turn on as many as you like.',
      'display.sections': 'Visible sections',
      'display.sectionsHint': 'Show or hide each data section below.',
      'metric.tokens': 'Total tokens',
      'metric.cost': 'Estimated cost',
      'metric.hitRate': 'Cache hit rate',
      'metric.sessions': 'Sessions',
      'metric.cacheRead': 'Cache read',
      'metric.requests': 'Requests',
      'metric.avgRequest': 'Avg / request',
      'metric.avgSession': 'Avg / session',
      'metric.peak': 'Peak usage',
      'metric.outputShare': 'Output share',
      'metric.cacheSaved': 'Cache savings',
      'detail.recentSessions': 'Recently used sessions',
      'detail.recentSessionsHint': 'Ordered by last activity, up to the 6 most recent',
      'detail.viewAllSessions': 'View all sessions',
      'donut.trendTitle': 'Token composition',
      'donut.trendHint': 'Share of usage by token category in the selected range. Hover or tap a slice or legend row for details.',
      'donut.modelTitle': 'Token share by model',
      'donut.modelHint': 'Share of tokens by model. When there are more than 6 models, the rest are grouped as Others.',
      'donut.sessionTitle': 'Token share by session',
      'donut.sessionHint': 'Share of tokens by session. When there are more than 6 sessions, the rest are grouped as Others.',
      'donut.sessionOthers': 'Other {count} sessions',
      'donut.sessionTopNote': 'Largest session: {percent}',
      'donut.sessionsCountNote': '{count} sessions',
      'breakdown.view': 'Breakdown view',
      'breakdown.view.bars': 'Bars',
      'breakdown.view.donut': 'Donut',
      'breakdown.categoryCost': 'Cost {cost}',
      'breakdown.totalCostNote': 'Estimated total cost {cost}',
      'breakdown.pricedNote': 'Priced {priced} / {total} models',
      'sessionDetail.title': 'Session details',
      'sessionDetail.back': 'Back to sessions',
      'sessionDetail.backTitle': 'Back to sessions',
      'sessionDetail.backToPage': 'Back to {page}',
      'sessionDetail.openAria': 'Open detailed monitoring for session "{session}"',
      'sessionDetail.turns': 'Turns',
      'sessionDetail.turnsHint': 'Conversation turns in the current range',
      'sessionDetail.steps': 'Steps',
      'sessionDetail.stepsHint': 'Model and tool steps',
      'sessionDetail.speed': 'Output speed',
      'sessionDetail.speedHint': 'Output tokens ÷ stream time',
      'sessionDetail.hitRate': 'Cache hit rate',
      'sessionDetail.hitRateHint': 'Cache reads out of all input',
      'sessionDetail.context': 'Context used',
      'sessionDetail.contextWindowHint': '{percent} of {window} window',
      'sessionDetail.contextWindowUnknown': 'Context window not recorded',
      'sessionDetail.noContextShort': 'No context usage yet',
      'sessionDetail.noContext': 'No context usage recorded in the current range.',
      'sessionDetail.totalTokens': 'Total tokens',
      'sessionDetail.requestsHint': '{count} requests',
      'sessionDetail.cost': 'Estimated cost',
      'sessionDetail.costHint': 'Estimated with current model rates',
      'sessionDetail.unpriced': 'Unpriced',
      'sessionDetail.toolCalls': 'Tool calls',
      'sessionDetail.toolCallsHint': 'Tool calls made in this session',
      'sessionDetail.lastActive': 'Last active',
      'sessionDetail.createdAt': 'Created',
      'sessionDetail.compositionTitle': 'Token composition',
      'sessionDetail.compositionHint': 'How this session\'s usage splits by token category',
      'sessionDetail.contextTitle': 'Context window usage',
      'sessionDetail.contextHint': 'Latest prompt-side usage against the model window',
      'sessionDetail.contextUsed': 'Used',
      'sessionDetail.contextFree': 'Remaining',
      'sessionDetail.peakContext': 'Peak {value}',
      'sessionDetail.freeContext': '{value} still free',
      'sessionDetail.noteLabel': 'How it is measured',
      'sessionDetail.note': 'Monitoring facts follow the selected range. Output speed only counts settled attempts with timed streams, and context usage takes the newest provider-reported prompt-side usage (uncached input + cache read + cache write).',
      'donut.others': 'Other {count} models',
      'donut.empty': 'No data to break down in this range.',
      'donut.hitRateNote': 'Cache hit rate {percent}',
      'donut.outputNote': 'Output share {percent}',
      'donut.top3Note': 'Top 3 models: {percent}',
      'donut.modelsCountNote': '{count} models',
      'donut.pricedNote': 'Priced {priced} / {total}',
      'donut.segmentAria': '{label}: {value}, {percent} of total',
      'module.trend': 'Usage trend',
      'module.detail': 'Time detail',
      'module.breakdown': 'Breakdown',
      'module.models': 'Models',
      'module.sessions': 'Sessions',
      'module.notice': 'Proxy price notice',
      'category.uncached': 'Uncached input',
      'category.cacheRead': 'Cache read',
      'category.cacheWrite': 'Cache write',
      'category.output': 'Output',
      'table.category': 'Category',
      'table.tokens': 'Tokens',
      'table.share': 'Share',
      'table.estimatedCost': 'Estimated cost',
      'table.model': 'Model',
      'table.requests': 'Requests',
      'table.uncached': 'Uncached input',
      'table.cacheRead': 'Cache read',
      'table.cacheWrite': 'Cache write',
      'table.output': 'Output',
      'table.total': 'Total tokens',
      'table.session': 'Session',
      'table.workspace': 'Workspace',
      'table.lastActive': 'Last active',
      'table.hitRate': 'Cache hit',
      'table.avgPerRequest': 'Avg / request',
      'table.time': 'Time',
      'table.emptyDetail': 'No time detail to show in this period.',
      'table.emptyModels': 'No model usage to total yet. Start a model call and data will appear here automatically.',
      'table.emptySessions': 'No sessions recorded yet.',
      'table.totalRow': 'Total',
      'badge.live': 'Live',
      'badge.subagent': 'Subagent',
      'badge.side': 'Side',
      'badge.branch': 'Branch',
      'badge.rewind': 'Rewind',
      'session.untitled': 'Untitled session',
      'session.noWorkspace': 'No workspace',
      'model.unpriced': 'Unpriced',
      'model.someUnpriced': 'Partly unpriced',
      'model.referenceApprox': 'Proxy',
      'model.referenceApproxHint': 'Estimated with DeepSeek official reference prices, not this channel\'s actual price',
      'pricing.title': 'Unit prices',
      'pricing.description': 'Cost = tokens in each category × its unit price. Defaults follow DeepSeek official CNY list prices from 2026-12 (peak hours, per million tokens); override them for third-party channels.',
      'pricing.edit': 'Edit prices',
      'pricing.save': 'Save prices',
      'pricing.cancel': 'Cancel',
      'pricing.reset': 'Restore reference prices',
      'pricing.resetDone': 'Reference prices restored',
      'pricing.saved': 'Prices saved',
      'pricing.saveError': 'Enter a number greater than or equal to 0 in every field, or leave all four fields empty to mark the model unpriced.',
      'pricing.unitNote': 'Unit: CNY per million tokens. Fill in every unit price; leave all four fields empty to mark a model unpriced (usage only, no cost).',
      'pricing.columnModel': 'Model',
      'pricing.input': 'Uncached input',
      'pricing.cacheRead': 'Cache read',
      'pricing.cacheWrite': 'Cache write',
      'pricing.output': 'Output',
      'pricing.savedOverrides': 'Custom prices for {count} model(s)',
      'pricing.defaultRates': 'Reference prices are in use',
      'pricing.empty': 'No models to price yet. Start a model call and you can set prices here.',
      'pricing.savedHint': 'Prices stay in this browser and are never uploaded; saving re-estimates every session immediately.',
      'pricing.storageError': 'This browser could not persist prices; the change applies only to the current page.',
      'pricing.resetConfirm': 'Restoring reference prices clears {count} custom override(s).',
      'pricing.resetYes': 'Restore',
      'warning.partialCost': '{count} unpriced model(s): about {tokens} tokens ({percent}) count toward usage but not estimated cost.',
      'warning.referenceApprox': '{count} third-party model(s) use DeepSeek official reference prices as a proxy; adjust their unit prices to match your billing.',
      'warning.skipped': '{count} session(s) could not be read and were left out of this summary.',
      'warning.dismiss': 'Dismiss notice',
      'footer.source': 'Usage comes from provider-reported usage in all local session logs (including subagents, branches, and live sessions); calls without recorded usage, such as title generation, are not included.',
      'footer.reference': 'Reference prices consulted 2026-12-23: DeepSeek official docs (CNY list prices, peak hours), api-docs.deepseek.com/zh-cn/quick_start/pricing/. Historical tokens are repriced at the current reference price, not at the price paid at the time.',
      'footer.disclaimer': 'Cost is an estimate; actual charges follow provider billing. Unpriced models are excluded from cost.',
    };

    const CSS = `
.tl-root {
  --tl-accent: var(--dsw-alias-brand-primary);
  --tl-bg-1: var(--tl-accent);
  --tl-bg-2: var(--dsw-alias-state-success-primary);
  --tl-bg-3: var(--dsw-alias-state-warn-primary);
  --tl-bg-4: var(--dsw-alias-state-error-primary);
  --tl-bg-intensity: 1;
  position: relative;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--dsw-alias-bg-base);
  background-image:
    radial-gradient(1000px 420px at 6% -10%, color-mix(in srgb, var(--tl-bg-1) 13%, transparent), transparent 70%),
    radial-gradient(820px 340px at 98% -4%, color-mix(in srgb, var(--tl-bg-2) 7%, transparent), transparent 72%),
    radial-gradient(760px 420px at 50% 112%, color-mix(in srgb, var(--tl-bg-3) 5%, transparent), transparent 70%);
  color: var(--dsw-alias-label-primary);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 13px;
  line-height: 1.5;
}
.tl-root *, .tl-root *::before, .tl-root *::after { box-sizing: border-box; }
.tl-inner {
  position: relative;
  max-width: 1320px;
  margin: 0 auto;
  padding: clamp(18px, 2.6vw, 34px) clamp(16px, 3vw, 36px) 48px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.tl-inner > * { position: relative; z-index: 1; }
.tl-inner::before,
.tl-inner::after {
  content: '';
  display: none;
  position: absolute;
  top: 150px;
  bottom: 96px;
  width: 216px;
  z-index: 0;
  pointer-events: none;
  background-repeat: no-repeat;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 10%, #000 82%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 10%, #000 82%, transparent 100%);
}
.tl-inner::before {
  left: -196px;
  background-image:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--tl-accent) 34%, transparent) 1px, transparent 1.35px),
    radial-gradient(240px 380px at 28% 18%, color-mix(in srgb, var(--tl-accent) 18%, transparent), transparent 72%),
    radial-gradient(260px 340px at 64% 78%, color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent), transparent 72%);
  background-size: 23px 23px, 100% 100%, 100% 100%;
  background-position: 0 0, 0 0, 0 0;
}
.tl-inner::after {
  right: -196px;
  background-image:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--tl-accent) 30%, transparent) 1px, transparent 1.35px),
    radial-gradient(260px 400px at 70% 24%, color-mix(in srgb, var(--tl-accent) 15%, transparent), transparent 72%),
    radial-gradient(280px 360px at 32% 74%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent), transparent 72%);
  background-size: 23px 23px, 100% 100%, 100% 100%;
  background-position: 0 0, 0 0, 0 0;
}
@media (min-width: 1500px) {
  .tl-inner::before,
  .tl-inner::after { display: block; }
}
.tl-header {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 22px 24px;
  border: 1px solid color-mix(in srgb, var(--tl-accent) 18%, var(--dsw-alias-border-l1));
  border-radius: 22px;
  background:
    radial-gradient(560px 200px at 0% 0%, color-mix(in srgb, var(--tl-accent) 16%, transparent), transparent 72%),
    linear-gradient(135deg, color-mix(in srgb, var(--tl-accent) 7%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 58%);
  box-shadow: 0 20px 44px -36px color-mix(in srgb, var(--tl-accent) 65%, transparent), inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
  overflow: hidden;
}
.tl-title {
  margin: 0;
  font-size: clamp(24px, 2.4vw, 30px);
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--dsw-alias-label-primary);
  background: linear-gradient(100deg, var(--dsw-alias-label-primary) 38%, color-mix(in srgb, var(--tl-accent) 72%, var(--dsw-alias-label-primary)));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.tl-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 7px;
  color: var(--tl-accent);
  font-size: 11px;
  line-height: 1.4;
  font-weight: 650;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.tl-eyebrowDot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: none;
  background: var(--tl-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 18%, transparent);
}
.tl-subtitle {
  margin: 8px 0 0;
  max-width: 680px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13.5px;
  line-height: 1.55;
}
.tl-headerActions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 2px;
}
.tl-updated {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.tl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.tl-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l2);
}
.tl-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-btn:disabled { opacity: 0.55; cursor: default; }
.tl-btn.is-brand {
  color: var(--tl-accent);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 15%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--tl-accent) 8%, var(--dsw-alias-bg-layer-1)));
  border-color: color-mix(in srgb, var(--tl-accent) 62%, var(--dsw-alias-border-l1));
  box-shadow: 0 6px 16px -12px color-mix(in srgb, var(--tl-accent) 70%, transparent);
}
.tl-btn.is-brand:hover:not(:disabled) {
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 22%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--tl-accent) 13%, var(--dsw-alias-bg-layer-1)));
  border-color: var(--tl-accent);
}
.tl-icon { display: block; flex: none; }
.tl-toolbar {
  display: flex;
  align-items: center;
  gap: 12px 18px;
  flex-wrap: wrap;
  padding: 12px 15px;
  border: 1px solid color-mix(in srgb, var(--tl-accent) 10%, var(--dsw-alias-border-l1));
  border-radius: 16px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 4%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1));
  box-shadow: 0 12px 28px -26px color-mix(in srgb, var(--dsw-alias-label-primary) 45%, transparent);
}
.tl-filterGroup { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.tl-filterLabel {
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-weight: 550;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.tl-segment {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-segBtn {
  height: 28px;
  padding: 0 11px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.tl-segBtn:hover { color: var(--dsw-alias-label-primary); }
.tl-segBtn:disabled { opacity: 0.5; cursor: default; }
.tl-dateInput:disabled { opacity: 0.55; cursor: default; }
.tl-segBtn.is-active {
  background: var(--dsw-alias-bg-layer-1);
  color: var(--tl-accent);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}
.tl-segBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-dateNav { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.tl-iconBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.tl-iconBtn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.tl-iconBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-iconBtn:disabled { opacity: 0.42; cursor: default; }
.tl-dateInput, .tl-select {
  height: 32px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  padding: 0 8px;
}
.tl-dateInput:focus-visible, .tl-select:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-select { cursor: pointer; }
.tl-btnSmall { height: 32px; padding: 0 10px; font-size: 12px; }
.tl-toolbarRange {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.tl-toolbarNote { color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.tl-displayPanel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 15px 17px 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 5%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 62%);
}
.tl-displayHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.tl-displayTitle { margin: 0; font-size: 14.5px; line-height: 1.35; font-weight: 600; }
.tl-displayHint { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.tl-settingsTabs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  align-self: flex-start;
  max-width: 100%;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-settingsTab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 13px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 550;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}
.tl-settingsTab:hover { color: var(--dsw-alias-label-primary); }
.tl-settingsTab.is-active {
  background: var(--dsw-alias-bg-layer-1);
  color: var(--tl-accent);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}
.tl-settingsTab:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-tabPane { display: flex; flex-direction: column; gap: 11px; min-width: 0; }
.tl-settingsPaneWrap { min-width: 0; }
.tl-settingsPane { gap: 14px; }
.tl-paneHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.tl-paneHead .tl-optionNote { margin: 0; flex: 1 1 260px; line-height: 1.55; }
.tl-settingsPreview {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1));
}
.tl-settingsPreviewDot {
  width: 26px;
  height: 26px;
  border-radius: 9px;
  flex: none;
  background: var(--tl-accent);
  box-shadow: 0 4px 10px -6px var(--tl-accent);
}
.tl-settingsPreviewLines { display: flex; flex-direction: column; gap: 6px; flex: 1 1 auto; min-width: 0; }
.tl-settingsPreviewLines span {
  display: block;
  width: 100%;
  max-width: 220px;
  height: 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tl-accent) 22%, var(--dsw-alias-bg-layer-2));
}
.tl-settingsPreviewPill {
  width: 44px;
  height: 24px;
  border-radius: 999px;
  flex: none;
  background: color-mix(in srgb, var(--tl-accent) 16%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 36%, transparent);
}
.tl-settingsCallout {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border: 1px dashed color-mix(in srgb, var(--tl-accent) 38%, var(--dsw-alias-border-l1));
  border-radius: 13px;
  background: color-mix(in srgb, var(--tl-accent) 6%, var(--dsw-alias-bg-layer-1));
}
.tl-settingsCalloutIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex: none;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
}
.tl-settingsCalloutText { display: flex; flex-direction: column; gap: 2px; flex: 1 1 260px; min-width: 0; }
.tl-settingsCalloutText strong { color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 600; }
.tl-settingsCalloutText span { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
.tl-metricSettingList { display: flex; flex-direction: column; gap: 8px; }
.tl-metricSetting {
  display: flex;
  align-items: center;
  gap: 11px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  transition: border-color 0.15s ease, background 0.15s ease;
}
.tl-metricSetting:hover { border-color: var(--dsw-alias-border-l2); }
.tl-metricSetting.is-on {
  border-color: color-mix(in srgb, var(--tl-accent) 26%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 4%, var(--dsw-alias-bg-layer-1));
}
.tl-metricSettingIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex: none;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-2);
}
.tl-metricSetting.is-on .tl-metricSettingIcon {
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
}
.tl-metricSettingText { flex: 1 1 200px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.tl-metricSettingName { color: var(--dsw-alias-label-primary); font-size: 12.8px; font-weight: 600; }
.tl-metricSettingHint { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.tl-metricUnitField { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.tl-metricUnitLabel { color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
.tl-metricUnitSelect { height: 30px; min-width: 112px; max-width: 150px; padding: 0 26px 0 9px; font-size: 11.5px; }
.tl-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 36px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  flex: none;
  background: transparent;
  cursor: pointer;
}
span.tl-switch { cursor: default; }
.tl-switchTrack {
  position: relative;
  display: block;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1);
  transition: background 0.18s ease, box-shadow 0.18s ease;
}
.tl-switchKnob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--dsw-alias-label-secondary);
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.18s ease;
}
.tl-switch.is-on .tl-switchTrack {
  background: color-mix(in srgb, var(--tl-accent) 32%, var(--dsw-alias-bg-layer-2));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 45%, transparent);
}
.tl-switch.is-on .tl-switchKnob { transform: translateX(16px); background: var(--tl-accent); }
button.tl-switch:hover .tl-switchTrack { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 40%, var(--dsw-alias-border-l1)); }
button.tl-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-moduleGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; }
.tl-moduleOption {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 13px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 550;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}
.tl-moduleOption:hover { border-color: var(--dsw-alias-border-l2); transform: translateY(-1px); }
.tl-moduleOption.is-on {
  border-color: color-mix(in srgb, var(--tl-accent) 28%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 5%, var(--dsw-alias-bg-layer-1));
}
.tl-moduleOption:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-moduleOptionIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex: none;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-2);
}
.tl-moduleOption.is-on .tl-moduleOptionIcon {
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
}
.tl-moduleOptionName { flex: 1 1 auto; min-width: 0; }
.tl-moduleOption .tl-switch { pointer-events: none; }
.tl-overviewGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 10px; }
.tl-overviewOption {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 13px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}
.tl-overviewOption:hover { border-color: var(--dsw-alias-border-l2); transform: translateY(-1px); box-shadow: 0 8px 18px -16px color-mix(in srgb, var(--tl-accent) 60%, transparent); }
.tl-overviewOption.is-on {
  border-color: color-mix(in srgb, var(--tl-accent) 28%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 5%, var(--dsw-alias-bg-layer-1));
}
.tl-overviewOption.is-blocked { border-style: dashed; }
.tl-overviewOption:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-overviewOptionIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  flex: none;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-2);
  transition: color 0.15s ease, background 0.15s ease;
}
.tl-overviewOption.is-on .tl-overviewOptionIcon {
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
}
.tl-overviewOption.is-blocked .tl-overviewOptionIcon { opacity: 0.6; }
.tl-overviewOptionText { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.tl-overviewOptionName { color: var(--dsw-alias-label-primary); font-size: 12.8px; font-weight: 600; }
.tl-overviewOptionHint { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.tl-overviewOptionTag {
  align-self: flex-start;
  margin-top: 2px;
  padding: 1px 6px;
  border: 1px dashed color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1));
  border-radius: 999px;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 10.5px;
  line-height: 1.5;
  white-space: nowrap;
}
.tl-overviewOption .tl-switch { pointer-events: none; }
.tl-pageNavRow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.tl-pageNavRow .tl-pageNav { flex: 1 1 auto; min-width: 0; }
.tl-overviewCustomize { flex: none; color: var(--tl-accent); border-color: color-mix(in srgb, var(--tl-accent) 32%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--tl-accent) 8%, var(--dsw-alias-bg-layer-1)); }
.tl-overviewCustomize:hover:not(:disabled) { background: color-mix(in srgb, var(--tl-accent) 14%, var(--dsw-alias-bg-layer-1)); border-color: color-mix(in srgb, var(--tl-accent) 48%, var(--dsw-alias-border-l1)); }
.tl-card.tl-recentCard { gap: 12px; }
.tl-recentHeadText { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.tl-recentHeadIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex: none;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
}
.tl-recentList { display: flex; flex-direction: column; gap: 8px; }
.tl-recentRow {
  display: flex;
  align-items: center;
  gap: 11px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
}
.tl-recentRow:hover {
  border-color: color-mix(in srgb, var(--tl-accent) 32%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 4%, var(--dsw-alias-bg-layer-1));
  transform: translateX(2px);
}
.tl-recentRow.is-live { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 26%, var(--dsw-alias-border-l1)); }
.tl-recentRow.is-clickable { cursor: pointer; }
.tl-recentRow.is-clickable:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-recentRow.is-clickable:active { transform: translateX(1px) scale(0.997); }
.tl-recentAvatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 12px;
  flex: none;
  color: var(--tl-accent);
  font-size: 13px;
  font-weight: 700;
  background: color-mix(in srgb, var(--tl-accent) 13%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 18%, transparent);
}
.tl-recentAvatar.is-1 {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent);
}
.tl-recentAvatar.is-2 {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 20%, transparent);
}
.tl-recentAvatar.is-3 {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1);
}
.tl-recentMain { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.tl-recentTitleLine { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
.tl-recentTitle {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary);
  font-size: 12.8px;
  font-weight: 600;
}
.tl-recentMeta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.tl-recentModel {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 1px 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 5px;
  background: var(--dsw-alias-bg-layer-2);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}
.tl-recentDot { width: 3px; height: 3px; border-radius: 50%; flex: none; background: var(--dsw-alias-label-secondary); opacity: 0.6; }
.tl-recentTime { white-space: nowrap; }
.tl-recentFigures { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex: none; margin-left: auto; }
.tl-recentTokens { color: var(--tl-accent); font-size: 13px; font-weight: 650; font-variant-numeric: tabular-nums; white-space: nowrap; }
.tl-recentRequests { color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
.tl-recentEmpty {
  margin: 0;
  padding: 14px;
  border: 1px dashed var(--dsw-alias-border-l1);
  border-radius: 12px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  text-align: center;
}
.tl-card.tl-donutCard {
  gap: 14px;
  background: var(--dsw-alias-bg-layer-1);
  background: linear-gradient(135deg, color-mix(in srgb, var(--tl-accent) 5%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 42%);
}
.tl-donutHead { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.tl-donutHeadIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex: none;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
}
.tl-donutBody { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.tl-donutWrap { position: relative; width: 176px; height: 176px; flex: none; }
.tl-donutSvg { display: block; width: 100%; height: 100%; overflow: visible; }
.tl-donutTrack { stroke: var(--dsw-alias-bg-layer-2); }
.tl-donutSeg { cursor: pointer; transition: stroke-width 0.18s ease, opacity 0.18s ease; }
.tl-donutCenter {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 0 30px;
  text-align: center;
  pointer-events: none;
}
.tl-donutCenterValue {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary);
  font-size: 21px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}
.tl-donutCenterLabel {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.35;
}
.tl-donutSide { flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.tl-donutLegend { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.tl-donutLegendItem {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.tl-donutLegendItem:hover,
.tl-donutLegendItem.is-active {
  border-color: color-mix(in srgb, var(--tl-accent) 32%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 7%, var(--dsw-alias-bg-layer-1));
}
.tl-donutLegendItem:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-donutDot { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.tl-donutLegendMain { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.tl-donutLegendLabel { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 550; }
.tl-donutLegendSub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  line-height: 1.35;
}
.tl-donutLegendValue { font-variant-numeric: tabular-nums; font-weight: 600; white-space: nowrap; }
.tl-donutLegendShare {
  min-width: 48px;
  text-align: right;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.tl-donutNotes { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tl-donutNote {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--tl-accent) 6%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.5;
  white-space: nowrap;
}
.tl-donutNoteDot { width: 5px; height: 5px; border-radius: 50%; flex: none; background: var(--tl-accent); }
.tl-donutEmpty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 150px;
  padding: 18px;
  border: 1px dashed var(--dsw-alias-border-l1);
  border-radius: 13px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  text-align: center;
}
.tl-pageNav {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 4px;
  border: 1px solid color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-border-l1));
  border-radius: 15px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 4%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1));
  box-shadow: 0 12px 26px -24px color-mix(in srgb, var(--dsw-alias-label-primary) 45%, transparent);
  overflow-x: auto;
  scrollbar-width: none;
}
.tl-pageNav::-webkit-scrollbar { display: none; }
.tl-pageTab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  font-weight: 550;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}
.tl-pageTab:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--tl-accent) 6%, transparent);
  transform: translateY(-1px);
}
.tl-pageTab.is-active {
  color: var(--tl-accent);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 15%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--tl-accent) 9%, var(--dsw-alias-bg-layer-1)));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 28%, transparent), 0 4px 12px -10px color-mix(in srgb, var(--tl-accent) 65%, transparent);
  font-weight: 650;
}
.tl-pageTab.is-active::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 4px;
  height: 2px;
  border-radius: 2px;
  background: var(--tl-accent);
  opacity: 0.8;
}
.tl-pageTab:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-pageCount {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}
.tl-pageTab.is-active .tl-pageCount {
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 14%, var(--dsw-alias-bg-layer-1));
}
.tl-block { position: relative; min-width: 0; transition: opacity 0.18s ease; }
.tl-block.is-draggable { padding-top: 0; }
.tl-blockHandle {
  position: absolute;
  top: 2px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 66px;
  height: 14px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  opacity: 0.72;
  transition: opacity 0.18s ease;
}
.tl-blockHandle:hover,
.tl-blockHandle:focus-visible { opacity: 1; }
.tl-blockHandle:active { cursor: grabbing; }
.tl-blockHandle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-blockGrip {
  display: block;
  width: 34px;
  height: 4px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 54%, transparent);
  transition: width 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.18s ease, box-shadow 0.18s ease;
}
.tl-blockHandle:hover .tl-blockGrip,
.tl-blockHandle:focus-visible .tl-blockGrip {
  width: 46px;
  background: var(--tl-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 14%, transparent);
}
.tl-blockHandle:active .tl-blockGrip { width: 50px; background: var(--tl-accent); }
/* The metric grid has no outer card, so its block handle stays hidden until the block is hovered or focused. */
.tl-block-metrics .tl-blockHandle {
  opacity: 0;
  pointer-events: none;
  transform: translateX(-50%) translateY(-3px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.tl-block-metrics:hover .tl-blockHandle,
.tl-block-metrics:focus-within .tl-blockHandle,
.tl-block-metrics.is-dragging .tl-blockHandle {
  opacity: 0.9;
  pointer-events: auto;
  transform: translateX(-50%) translateY(0);
}
.tl-block-metrics .tl-blockHandle:hover,
.tl-block-metrics .tl-blockHandle:focus-visible { opacity: 1; }
.tl-block-metrics .tl-blockGrip { width: 22px; height: 3px; }
.tl-block-metrics .tl-blockHandle:hover .tl-blockGrip,
.tl-block-metrics .tl-blockHandle:focus-visible .tl-blockGrip { width: 30px; }
.tl-block > .tl-card,
.tl-block > .tl-stats {
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.18s ease, border-color 0.18s ease;
}
.tl-block.is-dragging { opacity: 0.55; }
.tl-block.is-dragging .tl-blockHandle { cursor: grabbing; }
.tl-block.is-dragging .tl-blockGrip { width: 46px; background: var(--tl-accent); }
.tl-block.is-dragging > .tl-card,
.tl-block.is-dragging > .tl-stats {
  transform: scale(0.986);
  box-shadow: 0 12px 28px -22px color-mix(in srgb, var(--tl-accent) 48%, transparent);
}
.tl-block.is-drag-over-before > .tl-card,
.tl-block.is-drag-over-before > .tl-stats { transform: translateY(4px); }
.tl-block.is-drag-over-after > .tl-card,
.tl-block.is-drag-over-after > .tl-stats { transform: translateY(-4px); }
@keyframes tl-dropLine {
  from { opacity: 0; transform: scaleX(0.35); }
  to { opacity: 1; transform: scaleX(1); }
}
.tl-block.is-drag-over-before::before,
.tl-block.is-drag-over-after::after {
  content: '';
  position: absolute;
  left: 2px;
  right: 2px;
  height: 3px;
  border-radius: 999px;
  z-index: 6;
  pointer-events: none;
  background: linear-gradient(90deg, var(--tl-accent), color-mix(in srgb, var(--tl-accent) 55%, transparent));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 18%, transparent), 0 0 14px color-mix(in srgb, var(--tl-accent) 45%, transparent);
  transform-origin: center;
  animation: tl-dropLine 0.18s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.tl-block.is-drag-over-before::before { top: -9px; }
.tl-block.is-drag-over-after::after { bottom: -9px; }
.tl-pageBody { display: flex; flex-direction: column; gap: 18px; }
.tl-pageEmpty { align-items: center; text-align: center; gap: 7px; padding: 34px 20px 36px; }
.tl-pageEmptyIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-bottom: 4px;
  border-radius: 14px;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 10%, var(--dsw-alias-bg-layer-1));
}
.tl-pageEmptyTitle { margin: 0; color: var(--dsw-alias-label-primary); font-size: 14.5px; font-weight: 600; }
.tl-pageEmptyHint { margin: 0; max-width: 440px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.6; }
.tl-pageEmpty .tl-btn { margin-top: 8px; }
.tl-pricingPaneActions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tl-optionGrid { display: flex; flex-direction: column; gap: 11px; }
.tl-optionRow { display: grid; grid-template-columns: 96px minmax(0, 1fr); align-items: center; gap: 10px 14px; }
.tl-optionLabel { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; white-space: nowrap; }
.tl-optionControl { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.tl-optionNote { color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.tl-toggleGrid { display: flex; flex-wrap: wrap; gap: 7px; }
.tl-toggleChip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 10px 0 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.tl-toggleChip:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
.tl-toggleChip.is-on {
  color: var(--tl-accent);
  border-color: color-mix(in srgb, var(--tl-accent) 42%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 8%, var(--dsw-alias-bg-layer-1));
  font-weight: 550;
}
.tl-toggleChip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-toggleTrack {
  position: relative;
  width: 26px;
  height: 15px;
  border-radius: 999px;
  flex: none;
  background: var(--dsw-alias-bg-layer-2);
  transition: background 0.15s ease;
}
.tl-toggleKnob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--dsw-alias-label-secondary);
  transition: transform 0.15s ease, background 0.15s ease;
}
.tl-toggleChip.is-on .tl-toggleTrack { background: color-mix(in srgb, var(--tl-accent) 35%, var(--dsw-alias-bg-layer-2)); }
.tl-toggleChip.is-on .tl-toggleKnob { transform: translateX(11px); background: var(--tl-accent); }
.tl-segmentWrap {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-segmentWrap .tl-segBtn { height: 26px; padding: 0 9px; font-size: 12px; }
.tl-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px 0 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.tl-swatch:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
.tl-swatch.is-active {
  color: var(--tl-swatch, var(--tl-accent));
  border-color: var(--tl-swatch, var(--tl-accent));
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--tl-swatch, var(--tl-accent)) 10%, var(--dsw-alias-bg-layer-1));
  font-weight: 550;
}
.tl-swatchDot { width: 12px; height: 12px; border-radius: 50%; flex: none; background: var(--tl-swatch, var(--tl-accent)); }
.tl-swatch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-colorInput {
  width: 46px;
  height: 30px;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
}
.tl-colorInput::-webkit-color-swatch-wrapper { padding: 0; }
.tl-colorInput::-webkit-color-swatch { border: 0; border-radius: 5px; }
.tl-colorInput:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-colorValue {
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  letter-spacing: 0.03em;
}
.tl-rangeControl { flex-wrap: nowrap; }
.tl-rangeInput {
  flex: 0 1 220px;
  min-width: 120px;
  height: 24px;
  accent-color: var(--tl-accent);
  cursor: pointer;
}
.tl-rangeValue {
  min-width: 40px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.tl-bgFooter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 6px;
  border-top: 1px dashed var(--dsw-alias-border-l1);
}
.tl-bgHint {
  margin: 0;
  flex: 1 1 240px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.55;
}
.tl-levelHint {
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.4;
}
.tl-mediaPick { position: relative; overflow: hidden; cursor: pointer; }
.tl-mediaFileInput {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  pointer-events: none;
}
.tl-mediaName {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}
.tl-mediaUrlInput {
  flex: 1 1 240px;
  min-width: 160px;
  height: 30px;
  padding: 0 10px;
  border-radius: 9px;
  font-size: 12px;
}
.tl-root.is-wide .tl-inner { max-width: 1640px; }
.tl-root.is-compact .tl-inner { gap: 12px; padding-top: clamp(14px, 2vw, 24px); padding-bottom: 32px; }
.tl-root.is-compact .tl-card { gap: 9px; padding: 13px 15px 14px; border-radius: 14px; }
.tl-root.is-compact .tl-displayPanel { gap: 10px; padding: 12px 15px 13px; }
.tl-root.is-compact .tl-toolbar { padding: 8px 12px; gap: 8px 14px; border-radius: 13px; }
.tl-root.is-compact .tl-stat { padding: 11px 14px 12px; border-radius: 12px; }
.tl-root.is-compact .tl-metricHandle { top: 1px; width: 34px; height: 11px; }
.tl-root.is-compact .tl-metricGrip { width: 16px; height: 2.5px; }
.tl-root.is-compact .tl-statValue { margin-top: 5px; font-size: clamp(21px, 1.9vw, 25px); }
.tl-root.is-compact .tl-statHint { margin-top: 5px; }
.tl-root.is-compact .tl-pageBody { gap: 12px; }
.tl-root.is-compact .tl-pageTab { height: 34px; }
.tl-root.is-compact .tl-metricDetail { gap: 12px; }
.tl-root.is-compact .tl-detailHero { gap: 10px; padding: 13px 15px 15px; }
.tl-root.is-compact .tl-detailHeroValue { font-size: clamp(26px, 2.6vw, 32px); }
.tl-root.is-compact .tl-dstat { padding: 10px 13px 11px; }
.tl-root.is-compact .tl-settingsTab { height: 30px; }
.tl-root.is-compact .tl-settingsPane { gap: 10px; }
.tl-root.is-compact .tl-metricSetting { padding: 8px 10px; }
.tl-root.is-compact .tl-moduleOption { padding: 10px 11px; }
.tl-root.is-compact .tl-overviewOption { padding: 9px 10px; }
.tl-root.is-compact .tl-recentRow { padding: 8px 10px; }
.tl-root.is-compact .tl-header { padding: 15px 18px 16px; border-radius: 17px; }
.tl-root.is-compact .tl-block.is-draggable { padding-top: 0; }
.tl-root.is-compact .tl-blockHandle { top: 1px; height: 12px; }
.tl-root.is-compact .tl-donutCard { gap: 10px; }
.tl-root.is-compact .tl-donutWrap { width: 156px; height: 156px; }
.tl-root.is-compact .tl-donutCenterValue { font-size: 19px; }
.tl-root.is-compact .tl-table th { padding-top: 6px; padding-bottom: 6px; }
.tl-root.is-compact .tl-table td { padding-top: 6px; padding-bottom: 6px; }
.tl-root.is-compact .tl-footer { font-size: 11px; }
.tl-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
  gap: 12px;
}
.tl-metricItem {
  position: relative;
  min-width: 0;
  display: flex;
  transition: opacity 0.18s ease;
}
.tl-metricItem > .tl-stat { flex: 1 1 auto; width: 100%; min-width: 0; height: 100%; align-self: stretch; }
.tl-metricHandle {
  position: absolute;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 14px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  opacity: 0.8;
  transition: opacity 0.16s ease;
}
.tl-metricHandle:hover,
.tl-metricHandle:focus-visible { opacity: 1; }
.tl-metricHandle:active { cursor: grabbing; }
.tl-metricHandle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-metricGrip {
  display: block;
  width: 18px;
  height: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 46%, transparent);
  transition: width 0.18s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.16s ease, box-shadow 0.16s ease;
}
.tl-metricHandle:hover .tl-metricGrip,
.tl-metricHandle:focus-visible .tl-metricGrip {
  width: 26px;
  background: var(--tl-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 12%, transparent);
}
.tl-metricHandle:active .tl-metricGrip { width: 30px; background: var(--tl-accent); }
.tl-metricItem.is-dragging { opacity: 0.55; }
.tl-metricItem.is-dragging .tl-metricHandle { cursor: grabbing; }
.tl-metricItem.is-dragging .tl-metricGrip { width: 26px; background: var(--tl-accent); }
.tl-metricItem.is-dragging > .tl-stat {
  transform: scale(0.97);
  box-shadow: 0 12px 24px -20px color-mix(in srgb, var(--tl-accent) 48%, transparent);
}
.tl-metricItem.is-drag-over-before > .tl-stat { transform: translateX(3px); }
.tl-metricItem.is-drag-over-after > .tl-stat { transform: translateX(-3px); }
@keyframes tl-dropLineV {
  from { opacity: 0; transform: scaleY(0.35); }
  to { opacity: 1; transform: scaleY(1); }
}
.tl-metricItem.is-drag-over-before::before,
.tl-metricItem.is-drag-over-after::after {
  content: '';
  position: absolute;
  top: 4px;
  bottom: 4px;
  width: 3px;
  border-radius: 999px;
  z-index: 5;
  pointer-events: none;
  background: linear-gradient(180deg, var(--tl-accent), color-mix(in srgb, var(--tl-accent) 55%, transparent));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 18%, transparent), 0 0 12px color-mix(in srgb, var(--tl-accent) 45%, transparent);
  transform-origin: center;
  animation: tl-dropLineV 0.18s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.tl-metricItem.is-drag-over-before::before { left: -5px; }
.tl-metricItem.is-drag-over-after::after { right: -5px; }
.tl-stat {
  position: relative;
  min-width: 0;
  overflow: hidden;
  padding: 15px 17px 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 3%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 78%);
  transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.tl-stat::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: linear-gradient(90deg, var(--tl-accent), color-mix(in srgb, var(--tl-accent) 18%, transparent) 72%, transparent);
  opacity: 0.55;
  transition: opacity 0.18s ease;
  pointer-events: none;
}
.tl-stat:hover::before { opacity: 1; }
.tl-stat.tone-success::before { background: linear-gradient(90deg, var(--dsw-alias-state-success-primary), color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent) 72%, transparent); }
.tl-stat.tone-warn::before { background: linear-gradient(90deg, var(--dsw-alias-state-warn-primary), color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent) 72%, transparent); }
.tl-stat:hover {
  border-color: var(--dsw-alias-border-l2);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px -15px color-mix(in srgb, var(--tl-accent) 60%, transparent);
}
.tl-stat.is-accent {
  border-color: var(--dsw-alias-border-l1);
  border-color: color-mix(in srgb, var(--tl-accent) 30%, var(--dsw-alias-border-l1));
  background: var(--dsw-alias-bg-layer-1);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 10%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 72%);
}
.tl-statTop { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.tl-statLabel { color: var(--dsw-alias-label-secondary); font-size: 12px; letter-spacing: 0.01em; }
.tl-statIcon {
  color: var(--dsw-alias-label-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-stat.is-accent .tl-statIcon { color: var(--tl-accent); background: color-mix(in srgb, var(--tl-accent) 13%, var(--dsw-alias-bg-layer-1)); }
.tl-stat.tone-brand .tl-statIcon { color: var(--tl-accent); background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1)); }
.tl-stat.tone-success .tl-statIcon { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.tl-stat.tone-warn .tl-statIcon { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.tl-stat.is-accent .tl-statValue { color: var(--tl-accent); }
.tl-statValue {
  margin-top: 8px;
  font-size: clamp(24px, 2.1vw, 29px);
  line-height: 1.15;
  font-weight: 650;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.tl-statHint {
  margin-top: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.45;
}
.tl-statBar {
  height: 5px;
  margin-top: 9px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-statBar > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--tl-accent);
  background: linear-gradient(90deg, color-mix(in srgb, var(--tl-accent) 60%, var(--dsw-alias-bg-layer-1)), var(--tl-accent));
  transition: width 0.25s ease;
}
.tl-statTopRight { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.tl-stat.is-clickable { cursor: pointer; }
.tl-stat.is-clickable:hover { border-color: color-mix(in srgb, var(--tl-accent) 45%, var(--dsw-alias-border-l1)); }
.tl-stat.is-clickable:active { transform: translateY(0) scale(0.996); }
.tl-stat.is-clickable:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-statGo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  flex: none;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 10%, var(--dsw-alias-bg-layer-1));
  opacity: 0.78;
  transition: transform 0.18s ease, opacity 0.18s ease, background 0.18s ease;
}
.tl-stat.is-clickable:hover .tl-statGo {
  opacity: 1;
  transform: translateX(2px);
  background: color-mix(in srgb, var(--tl-accent) 16%, var(--dsw-alias-bg-layer-1));
}
.tl-metricDetail { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.tl-detailHero {
  gap: 14px;
  border-color: color-mix(in srgb, var(--tl-accent) 26%, var(--dsw-alias-border-l1));
  background: linear-gradient(135deg, color-mix(in srgb, var(--tl-accent) 9%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 58%);
}
.tl-detailHeroTop { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.tl-detailBack { gap: 3px; }
.tl-detailCrumb { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.tl-detailHeroTop .tl-chip { margin-left: auto; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.tl-detailHeroMain { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.tl-detailHeroIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  flex: none;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 20%, transparent);
}
.tl-detailHeroIcon.tone-success {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-success-primary) 22%, transparent);
}
.tl-detailHeroIcon.tone-warn {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 22%, transparent);
}
.tl-detailHeroText { min-width: 0; flex: 1 1 260px; }
.tl-detailHeroLabel { color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 550; letter-spacing: 0.01em; }
.tl-detailHeroValue {
  margin-top: 4px;
  font-size: clamp(30px, 3.2vw, 40px);
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.tl-detailHeroValue:focus { outline: none; }
.tl-detailHeroValue:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 3px; border-radius: 6px; }
.tl-detailHeroHint { margin-top: 8px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.5; }
.tl-detailHeroBar { max-width: 460px; height: 7px; }
.tl-dstatGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); gap: 12px; }
.tl-dstat {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 13px 15px 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
  transition: border-color 0.15s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.tl-dstat:hover {
  border-color: var(--dsw-alias-border-l2);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px -16px color-mix(in srgb, var(--tl-accent) 60%, transparent);
}
.tl-dstatLabel { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.tl-dstatValue {
  color: var(--dsw-alias-label-primary);
  font-size: clamp(18px, 1.7vw, 22px);
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.tl-dstat.tone-brand .tl-dstatValue { color: var(--tl-accent); }
.tl-dstat.tone-success .tl-dstatValue { color: var(--dsw-alias-state-success-primary); }
.tl-dstat.tone-warn .tl-dstatValue { color: var(--dsw-alias-state-warn-primary); }
.tl-dstatHint { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.tl-detailDataTable { min-width: 620px; }
.tl-detailTrack { width: 72px; }
.tl-scrollWrap { max-height: 380px; overflow-y: auto; }
.tl-scrollWrap th { position: sticky; top: 0; z-index: 1; }
.tl-detailFormula {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 0 3px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.55;
}
.tl-detailFormulaIcon { display: inline-flex; align-items: center; margin-top: 1px; flex: none; color: var(--tl-accent); }
.tl-detailFormula p { margin: 0; }
.tl-detailFormula strong { margin-right: 5px; color: var(--dsw-alias-label-primary); font-weight: 600; }
.tl-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 11px;
  background: var(--dsw-alias-bg-layer-1);
  font-size: 12.5px;
  line-height: 1.5;
}
.tl-banner.is-warn {
  border-color: var(--dsw-alias-border-l1);
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1));
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.tl-banner.is-error {
  border-color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.tl-bannerSpacer { flex: 1 1 auto; }
.tl-bannerIcon { display: inline-flex; align-items: center; flex: none; margin-top: 1px; color: var(--dsw-alias-state-warn-primary); }
.tl-bannerText { flex: 1 1 240px; min-width: 0; }
.tl-bannerClose { width: 26px; height: 26px; border-radius: 7px; flex: none; margin-left: auto; color: var(--dsw-alias-label-secondary); }
.tl-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding: 17px 19px 19px;
  border: 1px solid color-mix(in srgb, var(--tl-accent) 7%, var(--dsw-alias-border-l1));
  border-radius: 17px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 2.5%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 150px);
  box-shadow: 0 16px 34px -32px color-mix(in srgb, var(--dsw-alias-label-primary) 42%, transparent), inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 3.5%, transparent);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}
.tl-card:hover {
  border-color: color-mix(in srgb, var(--tl-accent) 22%, var(--dsw-alias-border-l1));
  box-shadow: 0 20px 40px -32px color-mix(in srgb, var(--tl-accent) 40%, transparent), inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent);
}
.tl-chartCard { overflow: hidden; }
.tl-chartControls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tl-chartReadout {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.tl-chartWrap { overflow-x: auto; overflow-y: hidden; margin: 0 -2px; padding: 0 2px; }
.tl-chartSvg { display: block; width: 100%; min-width: 560px; height: auto; overflow: visible; }
.tl-chartGrid { stroke: var(--dsw-alias-border-l1); stroke-width: 1; stroke-dasharray: 3 5; }
.tl-chartBaseline { stroke: var(--dsw-alias-border-l2); stroke-width: 1; }
.tl-chartAxis {
  fill: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-family: inherit;
  font-variant-numeric: tabular-nums;
}
.tl-chartLine { fill: none; stroke: var(--tl-accent); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.tl-chartDot { fill: var(--dsw-alias-bg-layer-1); stroke: var(--tl-accent); stroke-width: 2; transition: r 0.12s ease, fill 0.12s ease; }
.tl-chartDot.is-active { fill: var(--tl-accent); }
.tl-chartGuide { stroke: var(--dsw-alias-border-l2); stroke-width: 1; stroke-dasharray: 3 3; }
.tl-chartHit { fill: transparent; cursor: crosshair; }
.tl-chartHit:focus { outline: none; }
.tl-chartHit:focus-visible { stroke: var(--tl-accent); stroke-width: 1.2; stroke-dasharray: 3 3; }
.tl-chartEmpty {
  min-height: 208px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 22px 16px;
  border: 1px dashed var(--dsw-alias-border-l1);
  border-radius: 11px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}
.tl-chartEmptyIcon { color: var(--dsw-alias-label-secondary); opacity: 0.8; }
.tl-chartEmptyTitle { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 550; }
.tl-chartEmptyHint { margin: 0; font-size: 12px; }
.tl-cardHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.tl-cardTitle { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 15px; line-height: 1.35; font-weight: 650; letter-spacing: -0.005em; }
.tl-cardTitle::before {
  content: '';
  width: 3px;
  height: 14px;
  border-radius: 999px;
  flex: none;
  background: linear-gradient(180deg, var(--tl-accent), color-mix(in srgb, var(--tl-accent) 35%, transparent));
  opacity: 0.9;
}
.tl-donutHead .tl-cardTitle::before,
.tl-recentHeadText .tl-cardTitle::before { display: none; }
.tl-cardHint { margin: 5px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.5; }
.tl-headActions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tl-sortLabel { display: inline-flex; align-items: center; gap: 6px; }
.tl-searchField {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 1 190px;
  min-width: 140px;
  height: 32px;
  padding: 0 8px 0 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  transition: flex-basis 0.24s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease, color 0.18s ease;
}
.tl-searchField > svg { flex: none; opacity: 0.78; }
.tl-searchField:focus-within {
  flex-basis: 236px;
  border-color: color-mix(in srgb, var(--tl-accent) 46%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 5%, var(--dsw-alias-bg-layer-1));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 12%, transparent);
  color: var(--tl-accent);
}
.tl-searchField:focus-within > svg { opacity: 1; }
.tl-searchInput {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  line-height: 1.2;
}
.tl-searchInput:focus { outline: none; }
.tl-searchInput::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.7; }
.tl-searchClear {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 15%, transparent);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.tl-searchClear:hover { background: color-mix(in srgb, var(--tl-accent) 20%, transparent); color: var(--tl-accent); }
.tl-searchClear:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.tl-root.is-motion-off .tl-searchField { transition: none; }
/* ===== First-use feature tour ===== */
.tl-helpBtn { width: 32px; height: 32px; padding: 0; border-radius: 999px; }
.tl-tourLayer { position: fixed; inset: 0; z-index: 9999; pointer-events: none; }
.tl-tourScrim { position: absolute; inset: 0; pointer-events: auto; background: transparent; }
.tl-tourSpot {
  position: absolute;
  pointer-events: none;
  border-radius: 14px;
  border: 1.5px solid color-mix(in srgb, var(--tl-accent) 82%, white);
  box-shadow:
    0 0 0 9999px rgba(6, 10, 20, 0.58),
    0 0 0 4px color-mix(in srgb, var(--tl-accent) 22%, transparent),
    0 0 38px 8px color-mix(in srgb, var(--tl-accent) 40%, transparent);
  transition: left 0.34s cubic-bezier(0.2, 0.8, 0.2, 1), top 0.34s cubic-bezier(0.2, 0.8, 0.2, 1), width 0.34s cubic-bezier(0.2, 0.8, 0.2, 1), height 0.34s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.tl-tourCard {
  position: absolute;
  pointer-events: auto;
  box-sizing: border-box;
  max-width: calc(100vw - 32px);
  padding: 15px 16px 14px;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--tl-accent) 36%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, transparent);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 28px 64px -24px rgba(0, 0, 0, 0.55), 0 10px 24px -14px rgba(0, 0, 0, 0.36), inset 0 1px 0 color-mix(in srgb, white 26%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(170%);
  backdrop-filter: blur(22px) saturate(170%);
  animation: tl-tourIn 0.24s ease backwards;
}
@keyframes tl-tourIn { from { opacity: 0; } to { opacity: 1; } }
.tl-tourMeta { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
.tl-tourDots { display: inline-flex; align-items: center; gap: 4px; }
.tl-tourDot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 30%, transparent);
  transition: width 0.26s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.2s ease;
}
.tl-tourDot.is-done { background: color-mix(in srgb, var(--tl-accent) 55%, transparent); }
.tl-tourDot.is-active { width: 18px; background: var(--tl-accent); }
.tl-tourCount { color: var(--dsw-alias-label-secondary); font-size: 11px; letter-spacing: 0.02em; font-variant-numeric: tabular-nums; }
.tl-tourTitle { margin: 0; color: var(--dsw-alias-label-primary); font-size: 15px; font-weight: 650; line-height: 1.35; }
.tl-tourBody { margin: 6px 0 12px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.62; }
.tl-tourActions { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.tl-tourSkip {
  padding: 4px 7px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;
}
.tl-tourSkip:hover { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-label-secondary) 10%, transparent); }
.tl-tourSkip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-tourNav { display: inline-flex; align-items: center; gap: 6px; }
.tl-tourNext { min-width: 72px; justify-content: center; }
.tl-tourPrev { color: var(--dsw-alias-label-secondary); }
.tl-root.is-motion-off .tl-tourSpot,
.tl-root.is-motion-off .tl-tourDot,
.tl-root.is-motion-off .tl-tourSkip { transition: none; }
.tl-root.is-motion-off .tl-tourCard { animation: none; }
/* ===== Version badge, update check, and sponsor entry ===== */
.tl-versionBox {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 3px 0 10px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 82%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 11.5px;
  line-height: 1;
  white-space: nowrap;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.tl-versionBox.has-update {
  border-color: color-mix(in srgb, var(--tl-accent) 48%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--tl-accent) 7%, var(--dsw-alias-bg-layer-2));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 8%, transparent);
}
.tl-versionTag {
  color: var(--dsw-alias-label-secondary);
  font-weight: 650;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}
.tl-versionBox.has-update .tl-versionTag { color: var(--dsw-alias-label-primary); }
.tl-updateAvailable {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 22px;
  padding: 0 7px 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--tl-accent) 16%, transparent);
  color: var(--tl-accent);
  font-weight: 700;
  text-decoration: none;
  font-variant-numeric: tabular-nums;
  transition: background 0.15s ease, transform 0.15s ease;
}
.tl-updateAvailable:hover { background: color-mix(in srgb, var(--tl-accent) 25%, transparent); transform: translateY(-1px); }
.tl-updateAvailable:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-updateStatus { padding: 0 2px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.tl-updateStatus.is-ok { color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 72%, var(--dsw-alias-label-secondary)); }
.tl-updateStatus.is-error { color: var(--dsw-alias-state-warn-primary); }
.tl-updateCheck {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px 0 6px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;
}
.tl-updateCheck:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-label-secondary) 10%, transparent); }
.tl-updateCheck:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-updateCheck:disabled { cursor: default; opacity: 0.78; }
.tl-spinner.tl-inlineSpinner { width: 12px; height: 12px; border-width: 1.5px; flex: none; }
.tl-sponsorBtn svg { flex: none; color: color-mix(in srgb, var(--tl-accent) 82%, var(--dsw-alias-label-primary)); }
.tl-sponsorBtn:hover:not(:disabled) { border-color: color-mix(in srgb, var(--tl-accent) 42%, var(--dsw-alias-border-l1)); }
.tl-sponsorOverlay {
  position: fixed;
  inset: 0;
  z-index: 9000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  background: rgba(6, 10, 20, 0.48);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  animation: tl-tourIn 0.2s ease backwards;
}
.tl-sponsorCard {
  width: min(420px, calc(100vw - 32px));
  max-height: calc(100vh - 48px);
  overflow: auto;
  box-sizing: border-box;
  padding: 18px 18px 20px;
  border-radius: 18px;
  border: 1px solid color-mix(in srgb, var(--tl-accent) 32%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 95%, transparent);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 30px 72px -24px rgba(0, 0, 0, 0.55), 0 12px 28px -16px rgba(0, 0, 0, 0.4), inset 0 1px 0 color-mix(in srgb, white 26%, transparent);
  -webkit-backdrop-filter: blur(24px) saturate(175%);
  backdrop-filter: blur(24px) saturate(175%);
  animation: tl-sponsorIn 0.22s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
}
@keyframes tl-sponsorIn { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: none; } }
.tl-sponsorHead { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.tl-sponsorTitleWrap { display: flex; align-items: center; gap: 10px; min-width: 0; }
.tl-sponsorIcon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  color: var(--tl-accent);
  background: color-mix(in srgb, var(--tl-accent) 12%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tl-accent) 22%, transparent);
}
.tl-sponsorTitle { margin: 0; font-size: 16px; font-weight: 650; line-height: 1.3; }
.tl-sponsorBody {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 84px;
  margin-top: 16px;
  padding: 18px 14px;
  box-sizing: border-box;
  border: 1px dashed color-mix(in srgb, var(--dsw-alias-border-l2) 80%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, transparent);
  text-align: center;
}
.tl-sponsorEmpty { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.6; }
.tl-sponsorContent { width: 100%; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.7; }
.tl-sponsorClose { flex: none; }
.tl-root.is-motion-off .tl-versionBox,
.tl-root.is-motion-off .tl-updateAvailable,
.tl-root.is-motion-off .tl-updateCheck { transition: none; }
.tl-root.is-motion-off .tl-updateAvailable:hover { transform: none; }
.tl-root.is-motion-off .tl-spinner.tl-inlineSpinner { animation: none; }
.tl-root.is-motion-off .tl-sponsorOverlay,
.tl-root.is-motion-off .tl-sponsorCard { animation: none; }
.tl-settingsFooter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 4px;
  padding: 11px 13px;
  border: 1px dashed color-mix(in srgb, var(--tl-accent) 26%, var(--dsw-alias-border-l1));
  border-radius: 12px;
  background: color-mix(in srgb, var(--tl-accent) 4%, transparent);
}
.tl-settingsFooterText { display: flex; align-items: center; gap: 9px; min-width: 0; flex: 1 1 220px; }
.tl-settingsFooterIcon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--tl-accent) 12%, transparent);
  color: var(--tl-accent);
}
.tl-settingsFooterTitle { display: block; font-size: 12.5px; font-weight: 600; line-height: 1.4; }
.tl-settingsFooterHint { display: block; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.tl-settingsFooter .tl-btn { flex: none; }
.tl-root.is-theme-glass .tl-settingsFooter {
  background: color-mix(in srgb, var(--tl-accent) 7%, var(--tl-glass-control));
  border-color: var(--tl-glass-border);
}
.tl-root.is-theme-liquid .tl-settingsFooter {
  background: color-mix(in srgb, var(--tl-accent) 8%, var(--tl-liquid-control));
  border-color: var(--tl-liquid-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 34%, transparent);
}
.tl-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  white-space: nowrap;
}
.tl-composition { display: flex; flex-direction: column; gap: 11px; }
.tl-breakdownDonut { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.tl-breakdownDonut .tl-donutBody { gap: 22px; }
.tl-breakdownDonut .tl-donutLegendSub { font-variant-numeric: tabular-nums; }
.tl-stackBar {
  display: flex;
  gap: 2px;
  height: 9px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-seg { display: block; height: 100%; min-width: 0; }
.tl-seg.is-brand, .tl-dot.is-brand { background: var(--tl-accent); }
.tl-seg.is-success, .tl-dot.is-success { background: var(--dsw-alias-state-success-primary); }
.tl-seg.is-warn, .tl-dot.is-warn { background: var(--dsw-alias-state-warn-primary); }
.tl-seg.is-idle, .tl-dot.is-idle { background: var(--dsw-alias-state-idle-primary); }
.tl-catGrid { display: flex; flex-direction: column; }
.tl-catRow, .tl-catHead {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) 110px 70px 120px;
  align-items: center;
  gap: 10px;
  padding: 7px 0;
}
.tl-catHead {
  padding-top: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}
.tl-catRow { border-top: 1px solid var(--dsw-alias-border-l1); }
.tl-catName { display: flex; align-items: center; gap: 8px; min-width: 0; }
.tl-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.tl-num { text-align: right; font-variant-numeric: tabular-nums; }
.tl-strong { font-weight: 600; }
.tl-muted { color: var(--dsw-alias-label-secondary); }
.tl-tableWrap {
  overflow-x: auto;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 11px;
  background: var(--dsw-alias-bg-base);
}
.tl-detailWrap { max-height: 360px; overflow-y: auto; }
.tl-detailWrap th { position: sticky; top: 0; z-index: 1; }
.tl-detailTable { min-width: 620px; }
.tl-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
  line-height: 1.45;
}
.tl-table th {
  padding: 9px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-weight: 550;
  text-align: left;
  white-space: nowrap;
}
.tl-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  vertical-align: middle;
  white-space: nowrap;
}
.tl-table tbody tr:last-child td { border-bottom: 0; }
.tl-table tbody tr:hover { background: var(--dsw-alias-bg-layer-2); }
.tl-sessionRow.is-clickable { cursor: pointer; }
.tl-table tbody tr.tl-sessionRow.is-clickable:hover { background: color-mix(in srgb, var(--tl-accent) 7%, var(--dsw-alias-bg-layer-2)); }
.tl-table tbody tr.tl-sessionRow.is-active { background: color-mix(in srgb, var(--tl-accent) 10%, transparent); }
.tl-table tbody tr.tl-sessionRow:focus-within { background: color-mix(in srgb, var(--tl-accent) 6%, transparent); }
.tl-table th.tl-num, .tl-table td.tl-num { text-align: right; }
.tl-table .tl-emptyRow { text-align: center; color: var(--dsw-alias-label-secondary); padding: 26px 16px; white-space: normal; }
.tl-modelsTable { min-width: 940px; }
.tl-sessionsTable { min-width: 870px; }
.tl-modelCell { display: flex; align-items: center; gap: 8px; max-width: 330px; }
.tl-provider {
  flex: none;
  max-width: 142px;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 1px 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 5px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  white-space: nowrap;
}
.tl-modelName {
  min-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tl-shareCell { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.tl-miniTrack {
  flex: none;
  width: 48px;
  height: 5px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.tl-miniTrack > span { display: block; height: 100%; border-radius: inherit; background: var(--tl-accent); }
.tl-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  font-size: 11px;
  line-height: 1.5;
  white-space: nowrap;
}
.tl-tag.is-warn {
  color: var(--dsw-alias-state-warn-primary);
  border-color: var(--dsw-alias-border-l1);
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, var(--dsw-alias-border-l1));
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.tl-tag.is-brand {
  color: var(--tl-accent);
  border-color: var(--dsw-alias-border-l1);
  border-color: color-mix(in srgb, var(--tl-accent) 40%, var(--dsw-alias-border-l1));
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--tl-accent) 8%, var(--dsw-alias-bg-layer-1));
}
.tl-tag.is-success {
  color: var(--dsw-alias-state-success-primary);
  border-color: var(--dsw-alias-border-l1);
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, var(--dsw-alias-border-l1));
  background: var(--dsw-alias-bg-layer-1);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.tl-sessionCell { display: flex; flex-direction: column; gap: 4px; max-width: 340px; white-space: normal; }
.tl-sessionTitle { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-weight: 550; line-height: 1.4; }
.tl-sessionTitleText { overflow-wrap: anywhere; }
.tl-sessionLink {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: color 0.16s ease;
}
.tl-sessionLink:hover { color: var(--tl-accent); text-decoration: underline; text-underline-offset: 3px; }
.tl-sessionLink:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.tl-sessionLink svg { flex: none; opacity: 0.5; transition: transform 0.18s ease, opacity 0.18s ease; }
.tl-sessionLink:hover svg, .tl-sessionLink:focus-visible svg { opacity: 1; transform: translateX(2px); }
.tl-sessionHeroHead { display: flex; align-items: flex-start; gap: 14px; }
.tl-sessionHeroAvatar {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(140deg, color-mix(in srgb, var(--tl-accent) 26%, transparent), color-mix(in srgb, var(--tl-accent) 10%, transparent));
  color: var(--tl-accent);
  font-size: 18px;
  font-weight: 650;
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 30%, transparent);
}
.tl-sessionHeroText { min-width: 0; flex: 1 1 auto; }
.tl-sessionHeroTitle {
  margin: 2px 0 0;
  font-size: clamp(20px, 2.1vw, 27px);
  line-height: 1.25;
  font-weight: 680;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
.tl-sessionHeroTitle:focus { outline: none; }
.tl-sessionHeroTitle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 3px; border-radius: 6px; }
.tl-sessionHeroTags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.tl-sessionHeroMeta { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.tl-sessionStats { grid-template-columns: repeat(auto-fit, minmax(178px, 1fr)); }
.tl-sessionCharts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 18px; align-items: stretch; }
.tl-sessionChartCard { min-width: 0; height: 100%; }
.tl-sessionChartCard .tl-donutBody { gap: 18px; }
.tl-sessionNote { margin-top: -2px; }
.tl-root.is-motion-off .tl-sessionLink svg { transition: none; }
.tl-sessionBadges { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.tl-subtle { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.tl-costStack { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
.tl-pricingMeta { display: flex; flex-direction: column; gap: 5px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.55; }
.tl-pricingMeta p { margin: 0; }
.tl-notice { color: var(--dsw-alias-state-success-primary); font-size: 12.5px; }
.tl-notice.is-error { color: var(--dsw-alias-state-error-primary); }
.tl-confirmText {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.5;
  max-width: 260px;
}
.tl-editor { display: flex; flex-direction: column; gap: 11px; }
.tl-editor:focus { outline: none; }
.tl-editor:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 4px; border-radius: 8px; }
.tl-editorNote { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.tl-priceTable { min-width: 690px; }
.tl-input {
  width: 88px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.tl-input:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; border-color: transparent; }
.tl-input.is-invalid { border-color: var(--dsw-alias-state-error-primary); }
.tl-input::placeholder { color: var(--dsw-alias-state-idle-primary); }
.tl-editorError { margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 12.5px; line-height: 1.5; }
.tl-editorActions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.tl-state {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 11px;
  padding: 30px 20px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}
.tl-stateTitle { margin: 0; color: var(--dsw-alias-label-primary); font-size: 15px; font-weight: 600; }
.tl-stateText { margin: 0; max-width: 480px; font-size: 12.5px; line-height: 1.6; }
.tl-stateDetail {
  margin: 0;
  max-width: 500px;
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  overflow-wrap: anywhere;
}
.tl-spinner {
  width: 22px;
  height: 22px;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: tl-spin 0.9s linear infinite;
}
@keyframes tl-spin { to { transform: rotate(360deg); } }
.tl-footer { display: flex; flex-direction: column; gap: 4px; padding: 0 3px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.6; }
.tl-footer p { margin: 0; }
@keyframes tl-expand {
  from { opacity: 0; transform: translateY(-8px) scale(0.995); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes tl-rise {
  from { opacity: 0; transform: translateY(9px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tl-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes tl-donutIn {
  from { opacity: 0; transform: scale(0.92) rotate(-5deg); }
  to { opacity: 1; transform: none; }
}
.tl-root.is-motion-full .tl-settingsPanel { animation: tl-expand 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) both; transform-origin: top center; }
.tl-root.is-motion-full .tl-card { animation: tl-rise 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.tl-root.is-motion-full .tl-statEnter { animation: tl-rise 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
.tl-root.is-motion-full .tl-tabPane { animation: tl-rise 0.24s ease both; }
.tl-root.is-motion-full .tl-banner { animation: tl-fade 0.24s ease both; }
.tl-root.is-motion-full .tl-donutWrap { animation: tl-donutIn 0.42s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.tl-root.is-motion-subtle .tl-settingsPanel { animation: tl-fade 0.2s ease both; }
.tl-root.is-motion-subtle .tl-card { animation: tl-fade 0.18s ease both; }
.tl-root.is-motion-subtle .tl-statEnter { animation: tl-fade 0.18s ease backwards; }
.tl-root.is-motion-subtle .tl-tabPane { animation: tl-fade 0.16s ease both; }
.tl-root.is-motion-subtle .tl-banner { animation: tl-fade 0.18s ease both; }
.tl-root.is-motion-subtle .tl-donutWrap { animation: tl-fade 0.22s ease both; }
.tl-root.is-motion-off .tl-settingsPanel,
.tl-root.is-motion-off .tl-card,
.tl-root.is-motion-off .tl-statEnter,
.tl-root.is-motion-off .tl-tabPane,
.tl-root.is-motion-off .tl-banner { animation: none !important; }
.tl-root.is-motion-off .tl-stat:hover { transform: none; box-shadow: none; }
.tl-root.is-motion-off .tl-stat { transition: border-color 0.15s ease; }
.tl-root.is-motion-off .tl-pageTab:hover { transform: none; }
.tl-root.is-motion-off .tl-stat.is-clickable:hover .tl-statGo { transform: none; }
.tl-root.is-motion-off .tl-dstat { transition: border-color 0.15s ease; }
.tl-root.is-motion-off .tl-dstat:hover { transform: none; box-shadow: none; }
.tl-root.is-motion-off .tl-moduleOption:hover,
.tl-root.is-motion-off .tl-overviewOption:hover,
.tl-root.is-motion-off .tl-recentRow:hover { transform: none; }
.tl-root.is-motion-off .tl-switchTrack,
.tl-root.is-motion-off .tl-switchKnob { transition: none; }
.tl-root.is-motion-off .tl-donutWrap { animation: none !important; }
.tl-root.is-motion-off .tl-donutSeg { transition: none; }
.tl-root.is-motion-off .tl-block,
.tl-root.is-motion-off .tl-blockHandle,
.tl-root.is-motion-off .tl-blockGrip,
.tl-root.is-motion-off .tl-block > .tl-card,
.tl-root.is-motion-off .tl-block > .tl-stats { transition: none; }
.tl-root.is-motion-off .tl-block.is-dragging > .tl-card,
.tl-root.is-motion-off .tl-block.is-dragging > .tl-stats,
.tl-root.is-motion-off .tl-block.is-drag-over-before > .tl-card,
.tl-root.is-motion-off .tl-block.is-drag-over-before > .tl-stats,
.tl-root.is-motion-off .tl-block.is-drag-over-after > .tl-card,
.tl-root.is-motion-off .tl-block.is-drag-over-after > .tl-stats { transform: none; }
.tl-root.is-motion-off .tl-block.is-drag-over-before::before,
.tl-root.is-motion-off .tl-block.is-drag-over-after::after { animation: none; }
.tl-root.is-motion-off .tl-metricItem,
.tl-root.is-motion-off .tl-metricHandle,
.tl-root.is-motion-off .tl-metricGrip { transition: none; }
.tl-root.is-motion-off .tl-metricItem.is-dragging > .tl-stat,
.tl-root.is-motion-off .tl-metricItem.is-drag-over-before > .tl-stat,
.tl-root.is-motion-off .tl-metricItem.is-drag-over-after > .tl-stat { transform: none; }
.tl-root.is-motion-off .tl-metricItem.is-drag-over-before::before,
.tl-root.is-motion-off .tl-metricItem.is-drag-over-after::after { animation: none; }
.tl-root.is-motion-off .tl-block-metrics .tl-blockHandle { transition: none; }
.tl-root.is-motion-off.is-bg-aurora .tl-ambientBlob { animation: none; }
.tl-root.is-motion-off.is-theme-liquid .tl-header,
.tl-root.is-motion-off.is-theme-liquid .tl-toolbar,
.tl-root.is-motion-off.is-theme-liquid .tl-pageNav,
.tl-root.is-motion-off.is-theme-liquid .tl-displayPanel,
.tl-root.is-motion-off.is-theme-liquid .tl-banner,
.tl-root.is-motion-off.is-theme-liquid .tl-card,
.tl-root.is-motion-off.is-theme-liquid .tl-dstat,
.tl-root.is-motion-off.is-theme-liquid .tl-stat,
.tl-root.is-motion-off.is-theme-liquid .tl-recentRow,
.tl-root.is-motion-off.is-theme-liquid .tl-metricSetting,
.tl-root.is-motion-off.is-theme-liquid .tl-moduleOption,
.tl-root.is-motion-off.is-theme-liquid .tl-overviewOption,
.tl-root.is-motion-off.is-theme-liquid .tl-settingsCallout,
.tl-root.is-motion-off.is-theme-liquid .tl-settingsPreview,
.tl-root.is-motion-off.is-theme-liquid .tl-donutNote,
.tl-root.is-motion-off.is-theme-liquid .tl-recentEmpty,
.tl-root.is-motion-off.is-theme-liquid .tl-pageEmpty { transition: none; }
/* ===== Ambient colour field behind glass surfaces ===== */
.tl-ambient {
  display: none;
  position: sticky;
  top: 0;
  height: 100vh;
  margin-bottom: -100vh;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: var(--tl-bg-intensity, 1);
}
.tl-ambientBlob {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50%;
  pointer-events: none;
  will-change: transform, opacity;
}
.tl-ambientBlob.is-1 {
  width: clamp(360px, 46vw, 760px);
  left: -12%;
  top: -18vh;
  background: radial-gradient(circle at 38% 38%, color-mix(in srgb, var(--tl-bg-1) 92%, white), transparent 68%);
}
.tl-ambientBlob.is-2 {
  width: clamp(320px, 42vw, 680px);
  right: -14%;
  top: 8vh;
  background: radial-gradient(circle at 46% 44%, color-mix(in srgb, var(--tl-bg-2) 90%, white), transparent 68%);
}
.tl-ambientBlob.is-3 {
  width: clamp(340px, 44vw, 720px);
  left: 4%;
  top: 58vh;
  background: radial-gradient(circle at 48% 48%, color-mix(in srgb, var(--tl-bg-3) 85%, white), transparent 68%);
}
.tl-ambientBlob.is-4 {
  width: clamp(280px, 36vw, 600px);
  right: 6%;
  top: 48vh;
  background: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--tl-bg-4) 75%, var(--tl-bg-1)), transparent 68%);
}
.tl-ambientGrain {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100vh;
  pointer-events: none;
  background-image: radial-gradient(circle at 1px 1px, color-mix(in srgb, white 42%, transparent) 1px, transparent 1.3px);
  background-size: 5px 5px;
  opacity: 0;
  mix-blend-mode: soft-light;
}
.tl-root.is-theme-glass .tl-ambient,
.tl-root.is-theme-liquid .tl-ambient { display: block; }
.tl-root.is-theme-glass .tl-ambientBlob { opacity: 0.84; }
.tl-root.is-theme-glass .tl-ambientGrain { opacity: 0.1; }
.tl-root.is-theme-liquid .tl-ambientBlob { opacity: 0.96; }
.tl-root.is-theme-liquid .tl-ambientGrain { opacity: 0.04; }
@keyframes tl-blobDriftA {
  from { transform: translate3d(-14px, -10px, 0) scale(1); }
  to { transform: translate3d(34px, 26px, 0) scale(1.06); }
}
@keyframes tl-blobDriftB {
  from { transform: translate3d(16px, 12px, 0) scale(1.03); }
  to { transform: translate3d(-30px, -24px, 0) scale(0.97); }
}
@keyframes tl-liquidBreathe {
  0% { opacity: 0.72; transform: translate3d(-10px, 4px, 0) scale(1); }
  45% { opacity: 0.98; transform: translate3d(18px, -16px, 0) scale(1.06); }
  100% { opacity: 0.82; transform: translate3d(-14px, 18px, 0) scale(0.98); }
}
@keyframes tl-liquidFloat {
  from { transform: translateY(-6px) scale(1); }
  to { transform: translateY(8px) scale(1.04); }
}
/* Frosted glass keeps the heavier milky blur and drifting ambient field */
.tl-root.is-theme-glass .tl-ambientBlob.is-1,
.tl-root.is-theme-glass .tl-ambientBlob.is-3 { animation: tl-blobDriftA 18s ease-in-out infinite alternate; }
.tl-root.is-theme-glass .tl-ambientBlob.is-2,
.tl-root.is-theme-glass .tl-ambientBlob.is-4 { animation: tl-blobDriftB 22s ease-in-out infinite alternate; }
.tl-root.is-theme-glass .tl-inner::before,
.tl-root.is-theme-glass .tl-inner::after { animation: tl-liquidFloat 12s ease-in-out infinite alternate; }
.tl-root.is-theme-glass .tl-inner::after { animation-duration: 15s; animation-direction: alternate-reverse; }
.tl-root.is-theme-glass.is-motion-off .tl-ambientBlob,
.tl-root.is-theme-glass.is-motion-off .tl-inner::before,
.tl-root.is-theme-glass.is-motion-off .tl-inner::after { animation: none; }

/* ===== Frosted glass theme (former liquid-glass material: heavy blur, bright drifting colour) ===== */
.tl-root.is-theme-glass {
  --tl-glass-blur: blur(30px) saturate(185%);
  --tl-glass-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 52%, transparent);
  --tl-glass-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 30%, transparent);
  --tl-glass-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 78%, transparent);
  --tl-glass-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 64%, transparent);
  --tl-glass-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 48%, transparent);
  --tl-glass-border: color-mix(in srgb, var(--tl-accent) 24%, transparent);
  --tl-glass-hover-border: color-mix(in srgb, var(--tl-accent) 46%, transparent);
  background-color: var(--dsw-alias-bg-base);
  background-image:
    radial-gradient(680px 620px at 6% 4%, color-mix(in srgb, var(--tl-bg-1) 36%, transparent), transparent 68%),
    radial-gradient(560px 540px at 96% 10%, color-mix(in srgb, var(--tl-bg-2) 24%, transparent), transparent 70%),
    radial-gradient(720px 640px at 50% 98%, color-mix(in srgb, var(--tl-bg-3) 17%, transparent), transparent 72%),
    radial-gradient(560px 560px at 4% 76%, color-mix(in srgb, var(--tl-bg-1) 16%, transparent), transparent 72%);
}
.tl-root.is-theme-glass.is-glass-l1 {
  --tl-glass-blur: blur(34px) saturate(180%);
  --tl-glass-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent);
  --tl-glass-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 56%, transparent);
  --tl-glass-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 90%, transparent);
  --tl-glass-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 80%, transparent);
  --tl-glass-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 64%, transparent);
}
.tl-root.is-theme-glass.is-glass-l2 {
  --tl-glass-blur: blur(32px) saturate(182%);
  --tl-glass-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, transparent);
  --tl-glass-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 46%, transparent);
  --tl-glass-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 84%, transparent);
  --tl-glass-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 74%, transparent);
  --tl-glass-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 56%, transparent);
}
.tl-root.is-theme-glass.is-glass-l4 {
  --tl-glass-blur: blur(26px) saturate(190%);
  --tl-glass-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 40%, transparent);
  --tl-glass-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 22%, transparent);
  --tl-glass-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, transparent);
  --tl-glass-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 56%, transparent);
  --tl-glass-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 38%, transparent);
}
.tl-root.is-theme-glass.is-glass-l5 {
  --tl-glass-blur: blur(22px) saturate(196%);
  --tl-glass-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 30%, transparent);
  --tl-glass-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 14%, transparent);
  --tl-glass-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, transparent);
  --tl-glass-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 48%, transparent);
  --tl-glass-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 30%, transparent);
}
.tl-root.is-theme-glass .tl-header,
.tl-root.is-theme-glass .tl-toolbar,
.tl-root.is-theme-glass .tl-pageNav,
.tl-root.is-theme-glass .tl-displayPanel,
.tl-root.is-theme-glass .tl-banner,
.tl-root.is-theme-glass .tl-card,
.tl-root.is-theme-glass .tl-stat,
.tl-root.is-theme-glass .tl-dstat,
.tl-root.is-theme-glass .tl-recentRow,
.tl-root.is-theme-glass .tl-metricSetting,
.tl-root.is-theme-glass .tl-moduleOption,
.tl-root.is-theme-glass .tl-overviewOption,
.tl-root.is-theme-glass .tl-settingsCallout,
.tl-root.is-theme-glass .tl-settingsPreview,
.tl-root.is-theme-glass .tl-donutNote,
.tl-root.is-theme-glass .tl-recentEmpty,
.tl-root.is-theme-glass .tl-pageEmpty {
  background:
    radial-gradient(120% 100% at 10% 0%, color-mix(in srgb, white 26%, transparent), transparent 54%),
    radial-gradient(90% 120% at 100% 0%, color-mix(in srgb, var(--tl-accent) 16%, transparent), transparent 66%),
    linear-gradient(150deg, var(--tl-glass-bg-a), var(--tl-glass-bg-b));
  border-color: var(--tl-glass-border);
  box-shadow: 0 24px 48px -30px color-mix(in srgb, var(--dsw-alias-label-primary) 50%, transparent), inset 0 1px 0 color-mix(in srgb, white 26%, transparent), inset 0 -1px 0 color-mix(in srgb, var(--tl-accent) 14%, transparent);
  -webkit-backdrop-filter: var(--tl-glass-blur);
  backdrop-filter: var(--tl-glass-blur);
}
.tl-root.is-theme-glass .tl-displayPanel {
  background:
    radial-gradient(120% 100% at 10% 0%, color-mix(in srgb, white 22%, transparent), transparent 54%),
    radial-gradient(90% 120% at 100% 0%, color-mix(in srgb, var(--tl-accent) 14%, transparent), transparent 66%),
    linear-gradient(150deg, var(--tl-glass-panel-a), var(--tl-glass-panel-b));
}
.tl-root.is-theme-glass .tl-card:hover,
.tl-root.is-theme-glass .tl-stat:hover,
.tl-root.is-theme-glass .tl-dstat:hover,
.tl-root.is-theme-glass .tl-recentRow:hover,
.tl-root.is-theme-glass .tl-metricSetting:hover,
.tl-root.is-theme-glass .tl-moduleOption:hover,
.tl-root.is-theme-glass .tl-overviewOption:hover {
  border-color: var(--tl-glass-hover-border);
  box-shadow: 0 28px 52px -30px color-mix(in srgb, var(--tl-accent) 46%, transparent), inset 0 1px 0 color-mix(in srgb, white 32%, transparent), inset 0 -1px 0 color-mix(in srgb, var(--tl-accent) 20%, transparent);
}
.tl-root.is-theme-glass .tl-recentRow:hover,
.tl-root.is-theme-glass .tl-metricSetting:hover,
.tl-root.is-theme-glass .tl-moduleOption:hover,
.tl-root.is-theme-glass .tl-overviewOption:hover,
.tl-root.is-theme-glass .tl-donutLegendItem:hover,
.tl-root.is-theme-glass .tl-donutLegendItem.is-active {
  background: linear-gradient(150deg, color-mix(in srgb, var(--tl-accent) 12%, transparent), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 52%, transparent));
}
.tl-root.is-theme-glass .tl-metricSetting.is-on,
.tl-root.is-theme-glass .tl-moduleOption.is-on,
.tl-root.is-theme-glass .tl-overviewOption.is-on {
  background:
    radial-gradient(120% 100% at 10% 0%, color-mix(in srgb, white 22%, transparent), transparent 54%),
    linear-gradient(150deg, color-mix(in srgb, var(--tl-accent) 18%, transparent), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 52%, transparent));
  border-color: color-mix(in srgb, var(--tl-accent) 42%, transparent);
}
.tl-root.is-theme-glass .tl-stat.is-accent {
  background:
    radial-gradient(120% 100% at 10% 0%, color-mix(in srgb, white 22%, transparent), transparent 54%),
    linear-gradient(160deg, color-mix(in srgb, var(--tl-accent) 18%, transparent), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 54%, transparent));
}
.tl-root.is-theme-glass .tl-btn,
.tl-root.is-theme-glass .tl-iconBtn,
.tl-root.is-theme-glass .tl-select,
.tl-root.is-theme-glass .tl-dateInput,
.tl-root.is-theme-glass .tl-input {
  background: var(--tl-glass-control);
  border-color: var(--tl-glass-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 18%, transparent);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
}
.tl-root.is-theme-glass .tl-btn.is-brand {
  color: var(--tl-accent);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 24%, transparent), color-mix(in srgb, var(--tl-accent) 10%, transparent));
  border-color: color-mix(in srgb, var(--tl-accent) 60%, transparent);
  box-shadow: 0 8px 20px -12px color-mix(in srgb, var(--tl-accent) 75%, transparent), inset 0 1px 0 color-mix(in srgb, white 32%, transparent);
}
.tl-root.is-theme-glass .tl-btn:hover:not(:disabled) {
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 18%, transparent), color-mix(in srgb, var(--tl-accent) 8%, transparent));
  border-color: var(--tl-glass-hover-border);
}
.tl-root.is-theme-glass .tl-searchField {
  background: var(--tl-glass-control);
  border-color: var(--tl-glass-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 16%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(150%);
  backdrop-filter: blur(10px) saturate(150%);
}
.tl-root.is-theme-glass .tl-searchField:focus-within {
  background: color-mix(in srgb, var(--tl-accent) 9%, var(--tl-glass-control));
  border-color: var(--tl-glass-hover-border);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 14%, transparent), inset 0 1px 0 color-mix(in srgb, white 20%, transparent);
}
.tl-root.is-theme-glass .tl-segmentWrap {
  background: var(--tl-glass-control);
  border-color: var(--tl-glass-border);
  -webkit-backdrop-filter: blur(10px) saturate(145%);
  backdrop-filter: blur(10px) saturate(145%);
}
.tl-root.is-theme-glass .tl-segBtn.is-active {
  background: color-mix(in srgb, var(--tl-accent) 16%, var(--tl-glass-control));
}
.tl-root.is-theme-glass .tl-versionBox {
  background: var(--tl-glass-control);
  border-color: var(--tl-glass-border);
  -webkit-backdrop-filter: blur(10px) saturate(145%);
  backdrop-filter: blur(10px) saturate(145%);
}
.tl-root.is-theme-glass .tl-versionBox.has-update { border-color: color-mix(in srgb, var(--tl-accent) 56%, var(--tl-glass-border)); }
.tl-root.is-theme-glass .tl-sponsorCard {
  background: linear-gradient(150deg, var(--tl-glass-panel-a), var(--tl-glass-panel-b));
  border-color: var(--tl-glass-border);
}

/* ===== Liquid glass theme (crystal clear, low blur, strong specular rim and layered soft shadows) ===== */
.tl-root.is-theme-liquid {
  --tl-liquid-blur: blur(11px) saturate(215%) brightness(1.07) contrast(1.05);
  --tl-liquid-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 28%, transparent);
  --tl-liquid-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 8%, transparent);
  --tl-liquid-bg-hover-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 32%, transparent);
  --tl-liquid-bg-hover-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 10%, transparent);
  --tl-liquid-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, transparent);
  --tl-liquid-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 42%, transparent);
  --tl-liquid-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 32%, transparent);
  --tl-liquid-border: color-mix(in srgb, white 46%, transparent);
  --tl-liquid-border-hover: color-mix(in srgb, white 72%, transparent);
  --tl-liquid-shadow:
    0 0 0 1px color-mix(in srgb, var(--tl-accent) 8%, transparent),
    0 1px 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent),
    0 6px 14px -10px color-mix(in srgb, var(--dsw-alias-label-primary) 24%, transparent),
    0 20px 44px -26px color-mix(in srgb, var(--dsw-alias-label-primary) 34%, transparent),
    0 36px 72px -40px color-mix(in srgb, var(--tl-accent) 42%, transparent),
    inset 0 1px 0 color-mix(in srgb, white 72%, transparent),
    inset 0 0.5px 0 color-mix(in srgb, white 40%, transparent),
    inset 0 -1px 0 color-mix(in srgb, white 18%, transparent);
  --tl-liquid-shadow-hover:
    0 0 0 1px color-mix(in srgb, var(--tl-accent) 14%, transparent),
    0 2px 3px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent),
    0 12px 24px -12px color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent),
    0 28px 56px -24px color-mix(in srgb, var(--dsw-alias-label-primary) 36%, transparent),
    0 52px 96px -42px color-mix(in srgb, var(--tl-accent) 52%, transparent),
    inset 0 1px 0 color-mix(in srgb, white 88%, transparent),
    inset 0 0.5px 0 color-mix(in srgb, white 55%, transparent),
    inset 0 -1px 0 color-mix(in srgb, white 26%, transparent);
  background-color: var(--dsw-alias-bg-base);
  background-image:
    radial-gradient(720px 640px at 8% 0%, color-mix(in srgb, var(--tl-bg-1) 40%, transparent), transparent 66%),
    radial-gradient(600px 560px at 94% 12%, color-mix(in srgb, var(--tl-bg-2) 28%, transparent), transparent 68%),
    radial-gradient(760px 660px at 48% 100%, color-mix(in srgb, var(--tl-bg-3) 20%, transparent), transparent 70%),
    radial-gradient(600px 600px at 0% 78%, color-mix(in srgb, var(--tl-bg-1) 20%, transparent), transparent 70%);
}
.tl-root.is-theme-liquid.is-liquid-l1 {
  --tl-liquid-blur: blur(17px) saturate(200%) brightness(1.04) contrast(1.03);
  --tl-liquid-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 50%, transparent);
  --tl-liquid-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 32%, transparent);
  --tl-liquid-bg-hover-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent);
  --tl-liquid-bg-hover-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 36%, transparent);
  --tl-liquid-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 78%, transparent);
  --tl-liquid-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, transparent);
  --tl-liquid-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 52%, transparent);
}
.tl-root.is-theme-liquid.is-liquid-l2 {
  --tl-liquid-blur: blur(14px) saturate(208%) brightness(1.055) contrast(1.04);
  --tl-liquid-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 38%, transparent);
  --tl-liquid-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 18%, transparent);
  --tl-liquid-bg-hover-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 43%, transparent);
  --tl-liquid-bg-hover-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 22%, transparent);
  --tl-liquid-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, transparent);
  --tl-liquid-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 52%, transparent);
  --tl-liquid-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 42%, transparent);
}
.tl-root.is-theme-liquid.is-liquid-l4 {
  --tl-liquid-blur: blur(9px) saturate(222%) brightness(1.08) contrast(1.06);
  --tl-liquid-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 20%, transparent);
  --tl-liquid-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 5%, transparent);
  --tl-liquid-bg-hover-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 24%, transparent);
  --tl-liquid-bg-hover-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 7%, transparent);
  --tl-liquid-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 54%, transparent);
  --tl-liquid-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 34%, transparent);
  --tl-liquid-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 24%, transparent);
}
.tl-root.is-theme-liquid.is-liquid-l5 {
  --tl-liquid-blur: blur(6px) saturate(230%) brightness(1.09) contrast(1.07);
  --tl-liquid-bg-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 14%, transparent);
  --tl-liquid-bg-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 2%, transparent);
  --tl-liquid-bg-hover-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 17%, transparent);
  --tl-liquid-bg-hover-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 4%, transparent);
  --tl-liquid-panel-a: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 46%, transparent);
  --tl-liquid-panel-b: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 26%, transparent);
  --tl-liquid-control: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 16%, transparent);
}
.tl-root.is-theme-liquid .tl-ambientBlob { animation: tl-liquidBreathe 14s ease-in-out infinite alternate; }
.tl-root.is-theme-liquid .tl-ambientBlob.is-2 { animation-duration: 17s; animation-delay: -4s; }
.tl-root.is-theme-liquid .tl-ambientBlob.is-3 { animation-duration: 16s; animation-delay: -7s; }
.tl-root.is-theme-liquid .tl-ambientBlob.is-4 { animation-duration: 19s; animation-delay: -2s; }
.tl-root.is-theme-liquid .tl-inner::before,
.tl-root.is-theme-liquid .tl-inner::after { animation: tl-liquidFloat 16s ease-in-out infinite alternate; }
.tl-root.is-theme-liquid .tl-inner::after { animation-duration: 20s; animation-direction: alternate-reverse; }
.tl-root.is-theme-liquid.is-motion-off .tl-ambientBlob,
.tl-root.is-theme-liquid.is-motion-off .tl-inner::before,
.tl-root.is-theme-liquid.is-motion-off .tl-inner::after { animation: none; }
.tl-root.is-theme-liquid .tl-header,
.tl-root.is-theme-liquid .tl-toolbar,
.tl-root.is-theme-liquid .tl-pageNav,
.tl-root.is-theme-liquid .tl-displayPanel,
.tl-root.is-theme-liquid .tl-banner,
.tl-root.is-theme-liquid .tl-card,
.tl-root.is-theme-liquid .tl-stat,
.tl-root.is-theme-liquid .tl-dstat,
.tl-root.is-theme-liquid .tl-recentRow,
.tl-root.is-theme-liquid .tl-metricSetting,
.tl-root.is-theme-liquid .tl-moduleOption,
.tl-root.is-theme-liquid .tl-overviewOption,
.tl-root.is-theme-liquid .tl-settingsCallout,
.tl-root.is-theme-liquid .tl-settingsPreview,
.tl-root.is-theme-liquid .tl-donutNote,
.tl-root.is-theme-liquid .tl-recentEmpty,
.tl-root.is-theme-liquid .tl-pageEmpty {
  background:
    radial-gradient(130% 90% at 10% -18%, color-mix(in srgb, white 54%, transparent), transparent 40%),
    radial-gradient(80% 70% at 90% 118%, color-mix(in srgb, var(--tl-bg-1) 16%, transparent), transparent 58%),
    radial-gradient(100% 90% at 100% 0%, color-mix(in srgb, var(--tl-accent) 18%, transparent), transparent 60%),
    linear-gradient(155deg, var(--tl-liquid-bg-a), var(--tl-liquid-bg-b));
  border-color: var(--tl-liquid-border);
  box-shadow: var(--tl-liquid-shadow);
  -webkit-backdrop-filter: var(--tl-liquid-blur);
  backdrop-filter: var(--tl-liquid-blur);
  transition: box-shadow 0.46s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s ease, background 0.46s ease, transform 0.38s cubic-bezier(0.16, 1, 0.3, 1);
}
.tl-root.is-theme-liquid .tl-displayPanel {
  background:
    radial-gradient(130% 90% at 10% -18%, color-mix(in srgb, white 36%, transparent), transparent 44%),
    radial-gradient(80% 70% at 90% 118%, color-mix(in srgb, var(--tl-bg-1) 10%, transparent), transparent 58%),
    radial-gradient(100% 90% at 100% 0%, color-mix(in srgb, var(--tl-accent) 13%, transparent), transparent 60%),
    linear-gradient(155deg, var(--tl-liquid-panel-a), var(--tl-liquid-panel-b));
}
.tl-root.is-theme-liquid .tl-card:hover,
.tl-root.is-theme-liquid .tl-stat:hover,
.tl-root.is-theme-liquid .tl-dstat:hover,
.tl-root.is-theme-liquid .tl-recentRow:hover,
.tl-root.is-theme-liquid .tl-metricSetting:hover,
.tl-root.is-theme-liquid .tl-moduleOption:hover,
.tl-root.is-theme-liquid .tl-overviewOption:hover {
  background:
    radial-gradient(130% 90% at 10% -18%, color-mix(in srgb, white 64%, transparent), transparent 42%),
    radial-gradient(80% 70% at 90% 118%, color-mix(in srgb, var(--tl-bg-1) 22%, transparent), transparent 60%),
    radial-gradient(100% 90% at 100% 0%, color-mix(in srgb, var(--tl-accent) 22%, transparent), transparent 62%),
    linear-gradient(155deg, var(--tl-liquid-bg-hover-a), var(--tl-liquid-bg-hover-b));
  border-color: var(--tl-liquid-border-hover);
  box-shadow: var(--tl-liquid-shadow-hover);
}
.tl-root.is-theme-liquid .tl-recentRow:hover,
.tl-root.is-theme-liquid .tl-metricSetting:hover,
.tl-root.is-theme-liquid .tl-moduleOption:hover,
.tl-root.is-theme-liquid .tl-overviewOption:hover,
.tl-root.is-theme-liquid .tl-donutLegendItem:hover,
.tl-root.is-theme-liquid .tl-donutLegendItem.is-active {
  background:
    radial-gradient(130% 90% at 10% -18%, color-mix(in srgb, white 58%, transparent), transparent 44%),
    linear-gradient(155deg, color-mix(in srgb, var(--tl-accent) 16%, transparent), var(--tl-liquid-bg-hover-a));
}
.tl-root.is-theme-liquid .tl-metricSetting.is-on,
.tl-root.is-theme-liquid .tl-moduleOption.is-on,
.tl-root.is-theme-liquid .tl-overviewOption.is-on {
  background:
    radial-gradient(130% 90% at 10% -18%, color-mix(in srgb, white 56%, transparent), transparent 42%),
    radial-gradient(100% 90% at 100% 0%, color-mix(in srgb, var(--tl-accent) 22%, transparent), transparent 60%),
    linear-gradient(155deg, color-mix(in srgb, var(--tl-accent) 20%, transparent), var(--tl-liquid-bg-a));
  border-color: color-mix(in srgb, var(--tl-accent) 46%, white);
}
.tl-root.is-theme-liquid .tl-stat.is-accent {
  background:
    radial-gradient(130% 90% at 10% -18%, color-mix(in srgb, white 56%, transparent), transparent 42%),
    radial-gradient(100% 90% at 100% 0%, color-mix(in srgb, var(--tl-accent) 26%, transparent), transparent 60%),
    linear-gradient(155deg, color-mix(in srgb, var(--tl-accent) 24%, transparent), var(--tl-liquid-bg-a));
}
.tl-root.is-theme-liquid .tl-btn,
.tl-root.is-theme-liquid .tl-iconBtn,
.tl-root.is-theme-liquid .tl-select,
.tl-root.is-theme-liquid .tl-dateInput,
.tl-root.is-theme-liquid .tl-input {
  background: linear-gradient(155deg, var(--tl-liquid-control), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 6%, transparent));
  border-color: var(--tl-liquid-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 52%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--dsw-alias-label-primary) 30%, transparent);
  -webkit-backdrop-filter: blur(8px) saturate(200%) brightness(1.06);
  backdrop-filter: blur(8px) saturate(200%) brightness(1.06);
}
.tl-root.is-theme-liquid .tl-btn.is-brand {
  color: var(--tl-accent);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 30%, transparent), color-mix(in srgb, var(--tl-accent) 10%, transparent));
  border-color: color-mix(in srgb, var(--tl-accent) 55%, white);
  box-shadow: 0 8px 22px -12px color-mix(in srgb, var(--tl-accent) 75%, transparent), inset 0 1px 0 color-mix(in srgb, white 55%, transparent);
}
.tl-root.is-theme-liquid .tl-btn:hover:not(:disabled) {
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 22%, transparent), color-mix(in srgb, var(--tl-accent) 8%, transparent));
  border-color: var(--tl-liquid-border-hover);
}
.tl-root.is-theme-liquid .tl-searchField {
  background: linear-gradient(155deg, var(--tl-liquid-control), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 6%, transparent));
  border-color: var(--tl-liquid-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 48%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--dsw-alias-label-primary) 30%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(195%) brightness(1.05);
  backdrop-filter: blur(10px) saturate(195%) brightness(1.05);
}
.tl-root.is-theme-liquid .tl-searchField:focus-within {
  background: linear-gradient(155deg, color-mix(in srgb, var(--tl-accent) 12%, var(--tl-liquid-control)), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 10%, transparent));
  border-color: var(--tl-liquid-border-hover);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tl-accent) 16%, transparent), inset 0 1px 0 color-mix(in srgb, white 62%, transparent), 0 8px 20px -12px color-mix(in srgb, var(--tl-accent) 50%, transparent);
}
.tl-root.is-theme-liquid .tl-segmentWrap {
  background: linear-gradient(155deg, var(--tl-liquid-control), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 8%, transparent));
  border-color: var(--tl-liquid-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 42%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(190%) brightness(1.04);
  backdrop-filter: blur(10px) saturate(190%) brightness(1.04);
}
.tl-root.is-theme-liquid .tl-segBtn.is-active {
  background: linear-gradient(180deg, color-mix(in srgb, var(--tl-accent) 24%, transparent), color-mix(in srgb, var(--tl-accent) 10%, transparent));
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 44%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--tl-accent) 45%, transparent);
}
.tl-root.is-theme-liquid .tl-versionBox {
  background: linear-gradient(155deg, var(--tl-liquid-control), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 8%, transparent));
  border-color: var(--tl-liquid-border);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 42%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(190%) brightness(1.04);
  backdrop-filter: blur(10px) saturate(190%) brightness(1.04);
}
.tl-root.is-theme-liquid .tl-versionBox.has-update {
  border-color: color-mix(in srgb, var(--tl-accent) 58%, var(--tl-liquid-border));
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 48%, transparent), 0 0 0 3px color-mix(in srgb, var(--tl-accent) 12%, transparent);
}
.tl-root.is-theme-liquid .tl-sponsorCard {
  background: linear-gradient(155deg, var(--tl-liquid-panel-a), var(--tl-liquid-panel-b));
  border-color: var(--tl-liquid-border);
  box-shadow: var(--tl-liquid-shadow), inset 0 1px 0 color-mix(in srgb, white 56%, transparent);
}
/* ===== Customisable backdrop board ===== */
.tl-root.is-bg-aurora,
.tl-root.is-bg-mesh,
.tl-root.is-bg-grid,
.tl-root.is-bg-plain { background-image: none; background-color: var(--dsw-alias-bg-base); }
.tl-root.is-bg-media { background-image: none; background-color: var(--dsw-alias-bg-base); }
.tl-root.is-bg-media .tl-ambient { display: none; }
.tl-root.is-bg-aurora .tl-ambient { display: block; }
.tl-root.is-bg-aurora .tl-ambientGrain { display: none; }
.tl-root.is-bg-aurora .tl-ambientBlob { opacity: 0.9; }
.tl-root.is-bg-aurora .tl-ambientBlob.is-1,
.tl-root.is-bg-aurora .tl-ambientBlob.is-3 { animation: tl-blobDriftA 20s ease-in-out infinite alternate; }
.tl-root.is-bg-aurora .tl-ambientBlob.is-2,
.tl-root.is-bg-aurora .tl-ambientBlob.is-4 { animation: tl-blobDriftB 24s ease-in-out infinite alternate; }
.tl-root.is-bg-mesh .tl-ambient {
  display: block;
  background:
    radial-gradient(70% 62% at 10% 10%, color-mix(in srgb, var(--tl-bg-1) 72%, transparent), transparent 70%),
    radial-gradient(64% 58% at 92% 6%, color-mix(in srgb, var(--tl-bg-2) 64%, transparent), transparent 72%),
    radial-gradient(82% 72% at 48% 100%, color-mix(in srgb, var(--tl-bg-3) 58%, transparent), transparent 72%),
    linear-gradient(135deg, color-mix(in srgb, var(--tl-bg-1) 22%, var(--dsw-alias-bg-base)), color-mix(in srgb, var(--tl-bg-2) 20%, var(--dsw-alias-bg-base)));
}
.tl-root.is-bg-mesh .tl-ambientBlob,
.tl-root.is-bg-mesh .tl-ambientGrain,
.tl-root.is-bg-grid .tl-ambientBlob,
.tl-root.is-bg-grid .tl-ambientGrain,
.tl-root.is-bg-plain .tl-ambientBlob,
.tl-root.is-bg-plain .tl-ambientGrain { display: none; }
.tl-root.is-bg-grid .tl-ambient {
  display: block;
  background-image: radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--tl-bg-1) 70%, transparent) 1.25px, transparent 1.5px);
  background-size: 24px 24px;
  -webkit-mask-image: radial-gradient(ellipse 88% 78% at 50% 42%, #000 26%, transparent 100%);
  mask-image: radial-gradient(ellipse 88% 78% at 50% 42%, #000 26%, transparent 100%);
}
.tl-root.is-bg-plain .tl-ambient {
  display: block;
  background-color: var(--tl-bg-1);
  opacity: calc(var(--tl-bg-intensity, 1) * 0.4);
}
.tl-mediaBoard {
  position: sticky;
  top: 0;
  height: 100vh;
  margin-bottom: -100vh;
  overflow: hidden;
  z-index: 0;
  pointer-events: none;
  opacity: var(--tl-media-opacity, 1);
  background: var(--dsw-alias-bg-base);
}
.tl-mediaEl {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: var(--tl-media-fit, cover);
}
.tl-mediaScrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base) 22%, transparent), color-mix(in srgb, var(--dsw-alias-bg-base) 32%, transparent));
}
@media (min-width: 640px) {
  .tl-chartSvg { min-width: 0; }
}
@media (max-width: 900px) {
  .tl-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tl-col-share { display: none; }
  .tl-modelsTable { min-width: 860px; }
  .tl-sessionsTable { min-width: 780px; }
}
@media (max-width: 760px) {
  .tl-col-cacheWrite, .tl-col-workspace { display: none; }
  .tl-catRow, .tl-catHead { grid-template-columns: minmax(0, 1fr) 96px 110px; }
  .tl-catHead .tl-catShare, .tl-catRow .tl-catShare { display: none; }
  .tl-modelsTable { min-width: 720px; }
  .tl-sessionsTable { min-width: 660px; }
}
@media (max-width: 620px) {
  .tl-stats { grid-template-columns: minmax(0, 1fr); }
  .tl-card { padding: 15px 14px 16px; }
  .tl-inner { gap: 16px; }
  .tl-header { padding: 17px 16px 18px; border-radius: 17px; }
  .tl-overviewGrid { grid-template-columns: minmax(0, 1fr); }
  .tl-pageBody { gap: 14px; }
  .tl-pageTab { padding: 0 12px; font-size: 12.5px; }
  .tl-col-requests, .tl-col-models { display: none; }
  .tl-modelsTable { min-width: 580px; }
  .tl-sessionsTable { min-width: 520px; }
  .tl-modelCell { max-width: 190px; }
  .tl-sessionCell { max-width: 190px; }
  .tl-provider { max-width: 76px; }
  .tl-catRow, .tl-catHead { grid-template-columns: minmax(0, 1fr) 88px 106px; }
  .tl-toolbar { padding: 10px 11px; gap: 9px; }
  .tl-toolbarRange { margin-left: 0; }
  .tl-displayPanel { padding: 13px 12px 14px; }
  .tl-optionRow { grid-template-columns: minmax(0, 1fr); gap: 4px; }
  .tl-card { border-radius: 14px; }
  .tl-donutBody { gap: 14px; justify-content: center; }
  .tl-donutWrap { width: 156px; height: 156px; }
  .tl-donutSide { flex-basis: 100%; }
}
@media (pointer: coarse) {
  .tl-btn { height: 40px; }
  .tl-input { height: 38px; }
  .tl-btnSmall { height: 38px; }
  .tl-segBtn { height: 34px; }
  .tl-iconBtn { width: 38px; height: 38px; }
  .tl-dateInput, .tl-select { height: 38px; }
  .tl-swatch { height: 36px; }
  .tl-segmentWrap .tl-segBtn { height: 32px; }
  .tl-pageTab { min-height: 40px; }
  .tl-donutLegendItem { min-height: 40px; }
  .tl-blockHandle { width: 84px; height: 20px; top: 1px; }
  .tl-block.is-draggable { padding-top: 0; }
  .tl-metricHandle { top: 0; width: 54px; height: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .tl-spinner { animation: none; }
  .tl-sponsorOverlay, .tl-sponsorCard { animation: none; }
  .tl-btn { transition: none; }
  .tl-root .tl-settingsPanel,
  .tl-root .tl-card,
  .tl-root .tl-statEnter,
  .tl-root .tl-tabPane,
  .tl-root .tl-banner { animation: none !important; }
  .tl-stat { transition: border-color 0.15s ease; }
  .tl-stat:hover { transform: none; box-shadow: none; }
  .tl-pageTab:hover { transform: none; }
  .tl-pageTab { transition: background 0.15s ease, color 0.15s ease; }
  .tl-stat.is-clickable:hover .tl-statGo { transform: none; }
  .tl-dstat { transition: border-color 0.15s ease; }
  .tl-dstat:hover { transform: none; box-shadow: none; }
  .tl-moduleOption:hover, .tl-recentRow:hover { transform: none; }
  .tl-overviewOption:hover { transform: none; box-shadow: none; }
  .tl-overviewOption { transition: border-color 0.15s ease, background 0.15s ease; }
  .tl-switchTrack, .tl-switchKnob { transition: none; }
  .tl-root .tl-donutWrap { animation: none !important; }
  .tl-donutSeg { transition: none; }
  .tl-block, .tl-blockHandle, .tl-blockGrip,
  .tl-block > .tl-card, .tl-block > .tl-stats { transition: none; }
  .tl-block.is-dragging > .tl-card,
  .tl-block.is-dragging > .tl-stats,
  .tl-block.is-drag-over-before > .tl-card,
  .tl-block.is-drag-over-before > .tl-stats,
  .tl-block.is-drag-over-after > .tl-card,
  .tl-block.is-drag-over-after > .tl-stats { transform: none; }
  .tl-block.is-drag-over-before::before,
  .tl-block.is-drag-over-after::after { animation: none; }
  .tl-metricItem, .tl-metricHandle, .tl-metricGrip { transition: none; }
  .tl-metricItem.is-dragging > .tl-stat,
  .tl-metricItem.is-drag-over-before > .tl-stat,
  .tl-metricItem.is-drag-over-after > .tl-stat { transform: none; }
  .tl-metricItem.is-drag-over-before::before,
  .tl-metricItem.is-drag-over-after::after { animation: none; }
  .tl-root.is-theme-liquid .tl-inner::before,
  .tl-root.is-theme-liquid .tl-inner::after,
  .tl-root.is-theme-glass .tl-inner::before,
  .tl-root.is-theme-glass .tl-inner::after { animation: none; }
  .tl-root.is-theme-liquid .tl-ambientBlob,
  .tl-root.is-theme-glass .tl-ambientBlob { animation: none; }
  .tl-root.is-bg-aurora .tl-ambientBlob { animation: none; }
  .tl-block-metrics .tl-blockHandle { transition: none; }
  .tl-root.is-theme-liquid .tl-header,
  .tl-root.is-theme-liquid .tl-toolbar,
  .tl-root.is-theme-liquid .tl-pageNav,
  .tl-root.is-theme-liquid .tl-displayPanel,
  .tl-root.is-theme-liquid .tl-banner,
  .tl-root.is-theme-liquid .tl-card,
  .tl-root.is-theme-liquid .tl-dstat,
  .tl-root.is-theme-liquid .tl-stat,
  .tl-root.is-theme-liquid .tl-recentRow,
  .tl-root.is-theme-liquid .tl-metricSetting,
  .tl-root.is-theme-liquid .tl-moduleOption,
  .tl-root.is-theme-liquid .tl-overviewOption,
  .tl-root.is-theme-liquid .tl-settingsCallout,
  .tl-root.is-theme-liquid .tl-settingsPreview,
  .tl-root.is-theme-liquid .tl-donutNote,
  .tl-root.is-theme-liquid .tl-recentEmpty,
  .tl-root.is-theme-liquid .tl-pageEmpty { transition: none; }
  .tl-sessionLink svg { transition: none; }
  .tl-searchField { transition: none; }
  .tl-tourSpot, .tl-tourDot, .tl-tourSkip { transition: none; }
  .tl-tourCard { animation: none; }
}
`;

    function isZh(locale) {
      return String(locale || '').toLowerCase().startsWith('zh');
    }

    function formatInteger(value) {
      const n = Number.isFinite(value) ? value : 0;
      return Math.round(n).toLocaleString('en-US');
    }

    function formatCompact(value, locale) {
      const n = Number.isFinite(value) ? value : 0;
      const abs = Math.abs(n);
      if (isZh(locale)) {
        if (abs >= 1e8) return (n / 1e8).toFixed(2).replace(/\.?0+$/, '') + '亿';
        if (abs >= 1e4) return (n / 1e4).toFixed(1).replace(/\.?0+$/, '') + '万';
        return formatInteger(n);
      }
      if (abs >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
      if (abs >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
      if (abs >= 1e3) return (n / 1e3).toFixed(1).replace(/\.?0+$/, '') + 'K';
      return formatInteger(n);
    }

    function formatCost(value) {
      if (!Number.isFinite(value)) return '—';
      if (value === 0) return '¥0.00';
      if (value < 0.000001) return '<¥0.000001';
      if (value < 0.01) return '¥' + value.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
      if (value < 1) return '¥' + value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
      return '¥' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function formatPercent(part, total) {
      if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) return '—';
      const percent = part / total * 100;
      if (percent > 0 && percent < 0.1) return '<0.1%';
      return percent.toFixed(1).replace(/\.0$/, '') + '%';
    }

    function formatTime(timestamp, locale, withSeconds) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return '—';
      const date = new Date(timestamp);
      if (Number.isNaN(date.getTime())) return '—';
      const options = {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      };
      if (withSeconds) options.second = '2-digit';
      return new Intl.DateTimeFormat(isZh(locale) ? 'zh-CN' : 'en-US', options).format(date);
    }

    function shortId(id) {
      if (typeof id !== 'string' || !id) return '—';
      return id.replace(/^session-/, '').slice(0, 8);
    }

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function parseDateString(value) {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
      const [year, month, day] = value.split('-').map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
      return { year, month, day };
    }

    function todayDateString() {
      const now = new Date();
      return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
    }

    function shiftDateString(value, delta) {
      const parts = parseDateString(value);
      if (!parts) return value;
      const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + delta));
      return date.getUTCFullYear() + '-' + pad2(date.getUTCMonth() + 1) + '-' + pad2(date.getUTCDate());
    }

    function formatShortDate(value) {
      if (typeof value !== 'string') return '';
      return value.length >= 10 ? value.slice(5) : value;
    }

    /**
     * Format a token quantity in a viewer-selected unit. `auto` follows the
     * active locale (万/亿 in Chinese, K/M/B elsewhere); `raw` never rounds.
     */
    function formatTokenValue(value, unit, decimals, locale) {
      const n = Number.isFinite(value) ? value : 0;
      const selectedUnit = TOKEN_UNITS.includes(unit) ? unit : 'auto';
      if (selectedUnit === 'raw') return formatInteger(n);
      if (n === 0) return '0';
      const fixed = decimals !== 'auto' && /^\d+$/.test(String(decimals)) ? Number(decimals) : null;
      const fmt = (number, autoDigits) => fixed !== null
        ? number.toLocaleString('en-US', { minimumFractionDigits: fixed, maximumFractionDigits: fixed })
        : number.toLocaleString('en-US', { maximumFractionDigits: autoDigits });
      // Explicit units keep small quantities meaningful in Auto decimals:
      // 0.0038 M rather than a misleading 0 M.
      const explicit = (number, suffix) => {
        if (fixed !== null) return fmt(number, fixed) + suffix;
        const abs = Math.abs(number);
        const autoDigits = abs >= 100 ? 2
          : abs >= 1 ? 3
            : Math.min(8, Math.max(2, 2 - Math.floor(Math.log10(Math.max(abs, Number.MIN_VALUE)))));
        return number.toLocaleString('en-US', { maximumFractionDigits: autoDigits }) + suffix;
      };
      if (selectedUnit === 'K') return explicit(n / 1e3, 'K');
      if (selectedUnit === 'M') return explicit(n / 1e6, 'M');
      if (selectedUnit === 'B') return explicit(n / 1e9, 'B');
      if (selectedUnit === 'wan') return explicit(n / 1e4, '万');
      if (selectedUnit === 'yi') return explicit(n / 1e8, '亿');
      const abs = Math.abs(n);
      if (isZh(locale)) {
        if (abs >= 1e8) return fmt(n / 1e8, 2) + '亿';
        if (abs >= 1e4) return fmt(n / 1e4, 1) + '万';
        return fmt(n, 0);
      }
      if (abs >= 1e9) return fmt(n / 1e9, 2) + 'B';
      if (abs >= 1e6) return fmt(n / 1e6, 2) + 'M';
      if (abs >= 1e3) return fmt(n / 1e3, 1) + 'K';
      return fmt(n, 0);
    }

    function normalizeBlockOrder(raw) {
      const out = {};
      for (const page of Object.keys(BLOCK_ORDER_DEFAULTS)) {
        const defaults = BLOCK_ORDER_DEFAULTS[page];
        const input = raw && Array.isArray(raw[page]) ? raw[page] : [];
        const ordered = [];
        for (const id of input) {
          if (defaults.includes(id) && !ordered.includes(id)) ordered.push(id);
        }
        for (const id of defaults) {
          if (!ordered.includes(id)) ordered.push(id);
        }
        out[page] = ordered;
      }
      return out;
    }

    function normalizeMetricOrder(raw) {
      const input = Array.isArray(raw) ? raw : [];
      const out = [];
      for (const id of input) {
        if (METRIC_ORDER_DEFAULTS.includes(id) && !out.includes(id)) out.push(id);
      }
      for (const id of METRIC_ORDER_DEFAULTS) {
        if (!out.includes(id)) out.push(id);
      }
      return out;
    }

    function normalizeDisplaySettings(value) {
      const out = { ...DISPLAY_DEFAULTS, metrics: { ...METRIC_DEFAULTS }, modules: { ...MODULE_DEFAULTS }, overview: { ...OVERVIEW_DEFAULTS }, blockOrder: normalizeBlockOrder(null), metricOrder: normalizeMetricOrder(null), metricUnits: { ...METRIC_UNIT_DEFAULTS } };
      if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
      if (TOKEN_UNITS.includes(value.unit)) out.unit = value.unit;
      if (DECIMAL_OPTIONS.includes(String(value.decimals))) out.decimals = String(value.decimals);
      if (Object.hasOwn(ACCENT_TOKENS, value.accent)) out.accent = value.accent;
      if (value.density === 'compact' || value.density === 'comfortable') out.density = value.density;
      if (value.width === 'wide' || value.width === 'standard') out.width = value.width;
      if (MOTION_OPTIONS.includes(value.motion)) out.motion = value.motion;
      if (THEME_OPTIONS.includes(value.theme)) out.theme = value.theme;
      if (BG_STYLE_OPTIONS.includes(value.bgStyle)) out.bgStyle = value.bgStyle;
      if (BG_COLOR_MODES.includes(value.bgColors)) out.bgColors = value.bgColors;
      if (typeof value.bgPrimary === 'string' && /^#[0-9a-f]{6}$/i.test(value.bgPrimary)) out.bgPrimary = value.bgPrimary;
      if (typeof value.bgSecondary === 'string' && /^#[0-9a-f]{6}$/i.test(value.bgSecondary)) out.bgSecondary = value.bgSecondary;
      if (typeof value.bgIntensity === 'number' && Number.isFinite(value.bgIntensity)) out.bgIntensity = Math.max(0, Math.min(100, Math.round(value.bgIntensity)));
      if (BG_MEDIA_KINDS.includes(value.bgMediaKind)) out.bgMediaKind = value.bgMediaKind;
      if (typeof value.bgMediaUrl === 'string') out.bgMediaUrl = value.bgMediaUrl.slice(0, 2000000);
      if (typeof value.bgMediaName === 'string') out.bgMediaName = value.bgMediaName.slice(0, 200);
      if (typeof value.bgMediaId === 'string') out.bgMediaId = value.bgMediaId.slice(0, 120);
      if (BG_MEDIA_FITS.includes(value.bgMediaFit)) out.bgMediaFit = value.bgMediaFit;
      if (typeof value.glassLevel === 'number' && Number.isFinite(value.glassLevel)) out.glassLevel = Math.max(1, Math.min(5, Math.round(value.glassLevel)));
      if (typeof value.liquidLevel === 'number' && Number.isFinite(value.liquidLevel)) out.liquidLevel = Math.max(1, Math.min(5, Math.round(value.liquidLevel)));
      if (BREAKDOWN_VIEW_OPTIONS.includes(value.breakdownView)) out.breakdownView = value.breakdownView;
      if (value.metrics && typeof value.metrics === 'object' && !Array.isArray(value.metrics)) {
        for (const id of Object.keys(METRIC_DEFAULTS)) {
          if (typeof value.metrics[id] === 'boolean') out.metrics[id] = value.metrics[id];
        }
      }
      if (value.modules && typeof value.modules === 'object' && !Array.isArray(value.modules)) {
        for (const id of Object.keys(MODULE_DEFAULTS)) {
          if (typeof value.modules[id] === 'boolean') out.modules[id] = value.modules[id];
        }
      }
      if (value.overview && typeof value.overview === 'object' && !Array.isArray(value.overview)) {
        for (const id of Object.keys(OVERVIEW_DEFAULTS)) {
          if (typeof value.overview[id] === 'boolean') out.overview[id] = value.overview[id];
        }
      }
      if (value.blockOrder && typeof value.blockOrder === 'object' && !Array.isArray(value.blockOrder)) {
        out.blockOrder = normalizeBlockOrder(value.blockOrder);
      }
      if (Array.isArray(value.metricOrder)) {
        out.metricOrder = normalizeMetricOrder(value.metricOrder);
      }
      if (value.metricUnits && typeof value.metricUnits === 'object' && !Array.isArray(value.metricUnits)) {
        for (const id of Object.keys(METRIC_UNIT_DEFAULTS)) {
          const unit = value.metricUnits[id];
          if (unit === 'inherit' || TOKEN_UNITS.includes(unit)) out.metricUnits[id] = unit;
        }
      }
      return out;
    }

    function readStoredDisplaySettings() {
      try {
        const raw = window.localStorage.getItem(DISPLAY_KEY);
        if (!raw) return normalizeDisplaySettings(null);
        return normalizeDisplaySettings(JSON.parse(raw));
      } catch {
        return normalizeDisplaySettings(null);
      }
    }

    function writeStoredDisplaySettings(settings) {
      try {
        window.localStorage.setItem(DISPLAY_KEY, JSON.stringify(settings));
        return true;
      } catch {
        return false;
      }
    }

    function readOnboardingDone() {
      try {
        const raw = window.localStorage.getItem(ONBOARDING_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return Boolean(parsed && Number(parsed.version) >= ONBOARDING_VERSION);
      } catch {
        return false;
      }
    }

    function writeOnboardingDone() {
      try {
        window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ version: ONBOARDING_VERSION, completedAt: Date.now() }));
        return true;
      } catch {
        return false;
      }
    }

    function parseVersionTag(value) {
      if (typeof value !== 'string') return null;
      const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value.trim());
      if (!match) return null;
      return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3]),
        prerelease: match[4] ? match[4].split('.').filter(Boolean) : [],
        raw: match[1] + '.' + match[2] + '.' + match[3] + (match[4] ? '-' + match[4] : ''),
      };
    }

    function normalizeVersionTag(value) {
      const parsed = parseVersionTag(value);
      return parsed ? parsed.raw : null;
    }

    function compareVersions(left, right) {
      const a = parseVersionTag(left);
      const b = parseVersionTag(right);
      if (!a || !b) return 0;
      for (const key of ['major', 'minor', 'patch']) {
        if (a[key] !== b[key]) return a[key] > b[key] ? 1 : -1;
      }
      if (!a.prerelease.length && !b.prerelease.length) return 0;
      if (!a.prerelease.length) return 1;
      if (!b.prerelease.length) return -1;
      const length = Math.max(a.prerelease.length, b.prerelease.length);
      for (let index = 0; index < length; index += 1) {
        const x = a.prerelease[index];
        const y = b.prerelease[index];
        if (x === undefined) return -1;
        if (y === undefined) return 1;
        if (x === y) continue;
        const xNum = /^\d+$/.test(x);
        const yNum = /^\d+$/.test(y);
        if (xNum && yNum) return Number(x) > Number(y) ? 1 : -1;
        if (xNum !== yNum) return xNum ? -1 : 1;
        return x > y ? 1 : -1;
      }
      return 0;
    }

    const BG_MEDIA_DB = 'dsh-token-ledger-media';
    const BG_MEDIA_STORE = 'backdrop';
    const bgMediaObjectUrls = new Map();

    function inferBgMediaKind(url) {
      const clean = String(url || '').split('#')[0].split('?')[0].toLowerCase();
      if (/\.(mp4|webm|m4v|mov|ogv|ogg)$/.test(clean)) return 'video';
      if (/\.(png|jpe?g|gif|webp|avif|bmp|svg)$/.test(clean)) return 'image';
      return '';
    }

    function isPlayableBgMediaUrl(url) {
      const value = String(url || '').trim();
      if (!value) return false;
      return /^https?:\/\//i.test(value) || /^data:image\//i.test(value) || /^data:video\//i.test(value) || /^blob:/i.test(value);
    }

    function openBgMediaDb() {
      return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') { reject(new Error('indexeddb-unavailable')); return; }
        const request = indexedDB.open(BG_MEDIA_DB, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(BG_MEDIA_STORE)) db.createObjectStore(BG_MEDIA_STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('indexeddb-open-failed'));
      });
    }

    function writeBgMediaBlob(id, blob) {
      return openBgMediaDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(BG_MEDIA_STORE, 'readwrite');
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); reject(tx.error || new Error('indexeddb-write-failed')); };
        tx.onabort = () => { db.close(); reject(tx.error || new Error('indexeddb-write-aborted')); };
        tx.objectStore(BG_MEDIA_STORE).put(blob, id);
      }));
    }

    function readBgMediaBlob(id) {
      return openBgMediaDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(BG_MEDIA_STORE, 'readonly');
        const request = tx.objectStore(BG_MEDIA_STORE).get(id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error('indexeddb-read-failed'));
        tx.oncomplete = () => db.close();
        tx.onabort = () => { db.close(); resolve(null); };
      }));
    }

    function removeBgMediaBlob(id) {
      if (!id || typeof indexedDB === 'undefined') return Promise.resolve();
      return openBgMediaDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(BG_MEDIA_STORE, 'readwrite');
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); reject(tx.error || new Error('indexeddb-delete-failed')); };
        tx.onabort = () => { db.close(); resolve(); };
        tx.objectStore(BG_MEDIA_STORE).delete(id);
      }));
    }

    function createBgMediaObjectUrl(id, blob) {
      if (!id || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return '';
      try {
        const url = URL.createObjectURL(blob);
        bgMediaObjectUrls.set(id, url);
        return url;
      } catch {
        return '';
      }
    }

    function releaseBgMediaObjectUrl(id) {
      if (!id) return;
      const url = bgMediaObjectUrls.get(id);
      if (!url) return;
      try {
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
      } catch {}
      bgMediaObjectUrls.delete(id);
    }

    function normalizeOverride(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
      if (value.unpriced === true) return { unpriced: true };
      const out = {};
      for (const field of RATE_FIELDS) {
        const n = Number(value[field]);
        if (!Number.isFinite(n) || n < 0) return null;
        out[field] = n;
      }
      return out;
    }

    function readStoredOverrides() {
      try {
        const raw = window.localStorage.getItem(PRICING_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        const out = {};
        for (const [key, value] of Object.entries(parsed)) {
          const normalized = normalizeOverride(value);
          if (normalized) out[key] = normalized;
        }
        return out;
      } catch {
        return {};
      }
    }

    function writeStoredOverrides(overrides) {
      try {
        window.localStorage.setItem(PRICING_KEY, JSON.stringify(overrides));
        return true;
      } catch {
        return false;
      }
    }

    function defaultRatesFor(model) {
      const lower = String(model || '').toLowerCase();
      if (!lower.includes('deepseek')) return null;
      const parts = lower.split(/[^a-z0-9]+/);
      if (parts.includes('pro')) return { ...REFERENCE_RATES.pro };
      if (parts.includes('flash') || parts.includes('chat')) return { ...REFERENCE_RATES.flash };
      return null;
    }

    function isOfficialDeepSeekProvider(provider) {
      return OFFICIAL_DEEPSEEK_PROVIDERS.has(String(provider || '').toLowerCase());
    }

    function ratesEqual(left, right) {
      return left && right && RATE_FIELDS.every(field => Number(left[field]) === Number(right[field]));
    }

    /**
     * Drop stored overrides that are numerically identical to the reference
     * price. Older builds saved every visible model as an override; treating
     * those as reference prices keeps proxy tags and the custom counter honest.
     */
    function canonicalizeOverrides(overrides, models) {
      let changed = false;
      const next = { ...overrides };
      for (const model of Array.isArray(models) ? models : []) {
        const key = model && model.key;
        if (!key) continue;
        const override = next[key];
        if (!override || override.unpriced === true) continue;
        const reference = defaultRatesFor(model.model);
        if (reference && ratesEqual(override, reference)) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : overrides;
    }

    function effectiveRates(model, overrides) {
      const override = overrides[model.key];
      if (override) {
        if (override.unpriced) return null;
        return override;
      }
      return defaultRatesFor(model.model);
    }

    function costOf(model, rates) {
      if (!rates) return null;
      return (
        (Number(model.uncachedInputTokens) || 0) * rates.input
        + (Number(model.cacheReadTokens) || 0) * rates.cacheRead
        + (Number(model.cacheWriteTokens) || 0) * rates.cacheWrite
        + (Number(model.outputTokens) || 0) * rates.output
      ) / 1000000;
    }

    function enrichModel(raw, overrides) {
      const provider = raw && typeof raw.provider === 'string' && raw.provider ? raw.provider : 'unknown';
      const model = raw && typeof raw.model === 'string' && raw.model ? raw.model : 'unknown';
      const key = raw && typeof raw.key === 'string' && raw.key ? raw.key : `${provider}/${model}`;
      const base = {
        key,
        provider,
        model,
        uncachedInputTokens: Number(raw?.uncachedInputTokens) || 0,
        cacheReadTokens: Number(raw?.cacheReadTokens) || 0,
        cacheWriteTokens: Number(raw?.cacheWriteTokens) || 0,
        outputTokens: Number(raw?.outputTokens) || 0,
        totalTokens: Number(raw?.totalTokens) || 0,
        requests: Number(raw?.requests) || 0,
      };
      base.inputTokens = base.uncachedInputTokens + base.cacheReadTokens + base.cacheWriteTokens;
      base.hitRate = base.inputTokens > 0 ? base.cacheReadTokens / base.inputTokens * 100 : null;
      const rates = effectiveRates(base, overrides);
      const cost = costOf(base, rates);
      const override = overrides[base.key];
      const reference = defaultRatesFor(base.model);
      const overrideMatchesReference = Boolean(override && override.unpriced !== true && reference
        && ratesEqual(override, reference));
      const referenceApprox = rates !== null
        && !isOfficialDeepSeekProvider(base.provider)
        && (!override || overrideMatchesReference);
      return { ...base, rates, cost, priced: rates !== null, referenceApprox };
    }

    function buildView(data, overrides) {
      if (!data) return null;
      const rawTotals = data.totals && typeof data.totals === 'object' ? data.totals : {};
      const totals = {
        uncachedInputTokens: Number(rawTotals.uncachedInputTokens) || 0,
        cacheReadTokens: Number(rawTotals.cacheReadTokens) || 0,
        cacheWriteTokens: Number(rawTotals.cacheWriteTokens) || 0,
        outputTokens: Number(rawTotals.outputTokens) || 0,
        totalTokens: Number(rawTotals.totalTokens) || 0,
        requests: Number(rawTotals.requests) || 0,
        sessionCount: Number(rawTotals.sessionCount) || 0,
        activeSessionCount: Number(rawTotals.activeSessionCount) || 0,
        modelCount: Number(rawTotals.modelCount) || 0,
      };
      const models = (Array.isArray(data.models) ? data.models : []).map(model => enrichModel(model, overrides));
      const pricingModels = (Array.isArray(data.pricingModels)
        ? data.pricingModels
        : (Array.isArray(data.models) ? data.models : [])).map(model => enrichModel(model, overrides));
      const categoryCosts = { uncached: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
      let totalCost = 0;
      let cacheSavings = 0;
      let pricedModels = 0;
      let unpricedModels = 0;
      let unpricedTokens = 0;
      let referenceApproxModels = 0;
      for (const model of models) {
        if (model.referenceApprox) referenceApproxModels += 1;
      }
      for (const model of models) {
        if (!model.priced) {
          unpricedModels += 1;
          unpricedTokens += model.totalTokens;
          continue;
        }
        pricedModels += 1;
        totalCost += model.cost;
        categoryCosts.uncached += model.uncachedInputTokens * model.rates.input / 1000000;
        categoryCosts.cacheRead += model.cacheReadTokens * model.rates.cacheRead / 1000000;
        categoryCosts.cacheWrite += model.cacheWriteTokens * model.rates.cacheWrite / 1000000;
        categoryCosts.output += model.outputTokens * model.rates.output / 1000000;
        cacheSavings += model.cacheReadTokens * Math.max(0, model.rates.input - model.rates.cacheRead) / 1000000;
      }
      const sessions = (Array.isArray(data.sessions) ? data.sessions : []).map((session) => {
        const sessionTotals = session.totals && typeof session.totals === 'object' ? session.totals : {};
        const sessionCacheRead = Number(sessionTotals.cacheReadTokens) || 0;
        const sessionInput = (Number(sessionTotals.uncachedInputTokens) || 0) + sessionCacheRead + (Number(sessionTotals.cacheWriteTokens) || 0);
        const sessionModels = (Array.isArray(session.models) ? session.models : []).map(model => enrichModel(model, overrides));
        let cost = 0;
        let pricedCount = 0;
        let unpricedCount = 0;
        let referenceApproxCount = 0;
        for (const model of sessionModels) {
          if (model.referenceApprox) referenceApproxCount += 1;
          if (model.priced) {
            pricedCount += 1;
            cost += model.cost;
          } else {
            unpricedCount += 1;
          }
        }
        return {
          ...session,
          models: sessionModels,
          cost,
          pricedCount,
          unpricedCount,
          referenceApproxCount,
          totalTokens: Number(sessionTotals.totalTokens) || 0,
          requests: Number(session.requests) || 0,
          cacheReadTokens: sessionCacheRead,
          inputTokens: sessionInput,
          hitRate: sessionInput > 0 ? sessionCacheRead / sessionInput * 100 : null,
        };
      });
      const series = (Array.isArray(data.series) ? data.series : []).map(point => ({
        key: String(point?.key ?? ''),
        label: String(point?.label ?? ''),
        tokens: Number(point?.tokens) || 0,
        requests: Number(point?.requests) || 0,
      }));
      const rawPeriod = data.period && typeof data.period === 'object' ? data.period : {};
      const period = {
        mode: typeof rawPeriod.mode === 'string' ? rawPeriod.mode : 'all',
        startDate: typeof rawPeriod.startDate === 'string' ? rawPeriod.startDate : null,
        endDate: typeof rawPeriod.endDate === 'string' ? rawPeriod.endDate : null,
        seriesKind: rawPeriod.seriesKind === 'hour' ? 'hour' : 'day',
      };
      return {
        totals,
        models,
        pricingModels,
        sessions,
        series,
        period,
        categoryCosts,
        totalCost,
        cacheSavings,
        pricedModels,
        unpricedModels,
        unpricedTokens,
        referenceApproxModels,
        skipped: Array.isArray(data.skipped) ? data.skipped : [],
        generatedAt: data.generatedAt,
      };
    }

    function useLocale(ctx) {
      const subscribe = useCallback(callback => ctx.locale.subscribe(callback), [ctx]);
      const getSnapshot = useCallback(() => ctx.locale.getSnapshot(), [ctx]);
      useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
      const snapshot = ctx.locale.getSnapshot();
      return {
        locale: snapshot?.active || 'en',
        t: ctx.locale.bind(NS),
      };
    }

    function svgIcon(size, children, extra) {
      return h('svg', {
        className: 'tl-icon',
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        ...extra,
      }, ...children);
    }

    function LedgerIcon(props) {
      const size = typeof props?.size === 'number' ? props.size : 18;
      return svgIcon(size, [
        h('path', { key: 'page', d: 'M6.2 3.4h7.6l4.8 4.8v11.3a1.6 1.6 0 0 1-1.6 1.6H6.2a1.6 1.6 0 0 1-1.6-1.6V5a1.6 1.6 0 0 1 1.6-1.6Z' }),
        h('path', { key: 'fold', d: 'M13.8 3.4v4.8h4.8' }),
        h('path', { key: 'bars', d: 'M7.7 15.4v-2.1M10.1 15.4V9.9M12.5 15.4v-3.4' }),
        h('circle', { key: 'coin', cx: 17.6, cy: 17.1, r: 3.7 }),
        h('path', { key: 'yen', d: 'M15.9 15.8l1.7 1.9 1.7-1.9M17.6 17.7v2.4M16.2 18.7h2.8' }),
      ], props?.active ? { strokeWidth: 1.95 } : undefined);
    }

    function RefreshIcon(props) {
      return svgIcon(props?.size || 15, [
        h('path', { key: 'a', d: 'M19.6 10.1A8 8 0 0 0 5.5 6.6L4 8.2M4 4v4.2h4.2' }),
        h('path', { key: 'b', d: 'M4.4 13.9a8 8 0 0 0 14.1 3.5L20 15.8M20 20v-4.2h-4.2' }),
        h('circle', { key: 'hub', cx: 12, cy: 12, r: 1.15, fill: 'currentColor', stroke: 'none', opacity: 0.55 }),
      ]);
    }

    function SearchIcon(props) {
      return svgIcon(props?.size || 15, [
        h('circle', { key: 'lens', cx: 11, cy: 11, r: 6.4 }),
        h('path', { key: 'handle', d: 'M16 16l4.4 4.4' }),
      ]);
    }

    function HelpIcon(props) {
      return svgIcon(props?.size || 15, [
        h('circle', { key: 'ring', cx: 12, cy: 12, r: 8.6 }),
        h('path', { key: 'hook', d: 'M9.5 9.6a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.8' }),
        h('circle', { key: 'dot', cx: 12, cy: 17, r: 0.95, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function ArrowUpIcon(props) {
      return svgIcon(props?.size || 12, [
        h('path', { key: 'stem', d: 'M12 19V5.4' }),
        h('path', { key: 'head', d: 'M6.4 11 12 5.4 17.6 11' }),
      ]);
    }

    function HeartIcon(props) {
      return svgIcon(props?.size || 15, [
        h('path', { key: 'heart', d: 'M12 20.1S4.7 15.6 4.7 10.4A4.25 4.25 0 0 1 12 7.7a4.25 4.25 0 0 1 7.3 2.7c0 5.2-7.3 9.7-7.3 9.7Z' }),
      ]);
    }

    function SlidersIcon(props) {
      return svgIcon(props?.size || 15, [
        h('path', { key: 'lines', d: 'M4 7h8M17 7h3M4 17h3M12 17h8' }),
        h('circle', { key: 'top', cx: 14.5, cy: 7, r: 2.3 }),
        h('circle', { key: 'bottom', cx: 9.5, cy: 17, r: 2.3 }),
      ]);
    }

    function GearIcon(props) {
      return svgIcon(props?.size || 15, [
        h('circle', { key: 'core', cx: 12, cy: 12, r: 3 }),
        h('path', { key: 'gear', d: 'M19.3 13.4a7.6 7.6 0 0 0 0-2.8l1.7-1.2-1.8-3.1-1.9.8a7.5 7.5 0 0 0-2.5-1.4L14.4 3h-4.8l-.4 2.7a7.5 7.5 0 0 0-2.5 1.4l-1.9-.8-1.8 3.1L4.7 10.6a7.6 7.6 0 0 0 0 2.8L3 14.6l1.8 3.1 1.9-.8a7.5 7.5 0 0 0 2.5 1.4l.4 2.7h4.8l.4-2.7a7.5 7.5 0 0 0 2.5-1.4l1.9.8 1.8-3.1-1.7-1.2Z' }),
      ]);
    }

    function CloseIcon(props) {
      return svgIcon(props?.size || 13, [
        h('path', { key: 'x', d: 'M6 6l12 12M18 6 6 18' }),
      ]);
    }

    function InfoIcon(props) {
      return svgIcon(props?.size || 15, [
        h('circle', { key: 'ring', cx: 12, cy: 12, r: 8.6 }),
        h('path', { key: 'stem', d: 'M12 10.8v5' }),
        h('circle', { key: 'dot', cx: 12, cy: 7.8, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function ClockIcon(props) {
      return svgIcon(props?.size || 15, [
        h('circle', { key: 'ring', cx: 12, cy: 12, r: 8.5, fill: 'currentColor', fillOpacity: 0.08 }),
        h('path', { key: 'hands', d: 'M12 7.3v5l3.2 1.9' }),
        h('circle', { key: 'hub', cx: 12, cy: 12, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function PaletteIcon(props) {
      return svgIcon(props?.size || 15, [
        h('path', { key: 'palette', d: 'M12 3.4a8.6 8.6 0 1 0 0 17.2c1.2 0 1.9-.8 1.9-1.8 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.9 1.9-1.9h1.6a4.2 4.2 0 0 0 4.2-4.2c0-3.7-3.8-6.8-8.6-6.8Z' }),
        h('circle', { key: 'd1', cx: 7.8, cy: 11.2, r: 1.15, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'd2', cx: 10.3, cy: 7.6, r: 1.15, fill: 'currentColor', stroke: 'none', opacity: 0.8 }),
        h('circle', { key: 'd3', cx: 14.6, cy: 7.4, r: 1.15, fill: 'currentColor', stroke: 'none', opacity: 0.6 }),
      ]);
    }

    function PieIcon(props) {
      return svgIcon(props?.size || 16, [
        h('circle', { key: 'track', cx: 12, cy: 12, r: 7.6, strokeWidth: 3.1, opacity: 0.24 }),
        h('path', { key: 'a', d: 'M12 4.4A7.6 7.6 0 0 1 19.6 12', strokeWidth: 3.1 }),
        h('path', { key: 'b', d: 'M19.6 12A7.6 7.6 0 0 1 8.2 18.7', strokeWidth: 3.1, opacity: 0.72 }),
        h('path', { key: 'c', d: 'M8.2 18.7A7.6 7.6 0 0 1 12 4.4', strokeWidth: 3.1, opacity: 0.45 }),
      ]);
    }

    function GripIcon(props) {
      return svgIcon(props?.size || 13, [
        ...[6, 12, 18].flatMap(y => [9, 15].map(x => h('circle', {
          key: x + '-' + y,
          cx: x,
          cy: y,
          r: 1.35,
          fill: 'currentColor',
          stroke: 'none',
        }))),
      ]);
    }

    function GridIcon(props) {
      return svgIcon(props?.size || 15, [
        h('rect', { key: 'a', x: 3.8, y: 3.8, width: 7, height: 7, rx: 1.8, fill: 'currentColor', fillOpacity: 0.10 }),
        h('rect', { key: 'b', x: 13.2, y: 3.8, width: 7, height: 7, rx: 1.8 }),
        h('rect', { key: 'c', x: 3.8, y: 13.2, width: 7, height: 7, rx: 1.8 }),
        h('rect', { key: 'd', x: 13.2, y: 13.2, width: 7, height: 7, rx: 1.8, fill: 'currentColor', fillOpacity: 0.10 }),
      ]);
    }

    function CubeIcon(props) {
      return svgIcon(props?.size || 15, [
        h('path', { key: 'cube', d: 'M12 3 20 7.4v9.2L12 21l-8-4.4V7.4L12 3Z', fill: 'currentColor', fillOpacity: 0.08 }),
        h('path', { key: 'edges', d: 'M4.3 7.6 12 12l7.7-4.4M12 12v8.7' }),
      ]);
    }

    function ListIcon(props) {
      return svgIcon(props?.size || 15, [
        h('path', { key: 'lines', d: 'M8.5 6.5h11M8.5 12h11M8.5 17.5h11' }),
        h('circle', { key: 'd1', cx: 4.4, cy: 6.5, r: 1.1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'd2', cx: 4.4, cy: 12, r: 1.1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'd3', cx: 4.4, cy: 17.5, r: 1.1, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function ChevronLeftIcon(props) {
      return svgIcon(props?.size || 14, [
        h('path', { key: 'c', d: 'M14.5 5.5 8 12l6.5 6.5' }),
      ]);
    }

    function ChevronRightIcon(props) {
      return svgIcon(props?.size || 14, [
        h('path', { key: 'c', d: 'M9.5 5.5 16 12l-6.5 6.5' }),
      ]);
    }

    function TrendIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'area', d: 'M4.5 15.2l4.1-4.8 3.5 2.9 2.8-4.3 4.1 3v7.1H4.5v-3.9Z', fill: 'currentColor', fillOpacity: 0.10, stroke: 'none' }),
        h('path', { key: 'base', d: 'M4 19.2h16' }),
        h('path', { key: 'line', d: 'M4.5 15.2l4.1-4.8 3.5 2.9 2.8-4.3 4.1 3' }),
        h('circle', { key: 'c1', cx: 4.5, cy: 15.2, r: 1.15, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'c2', cx: 8.6, cy: 10.4, r: 1.15, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'c3', cx: 12.1, cy: 13.3, r: 1.15, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'c4', cx: 14.9, cy: 9, r: 1.15, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'c5', cx: 19, cy: 12, r: 1.15, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function TokensIcon(props) {
      return svgIcon(props?.size || 18, [
        h('ellipse', { key: 'top', cx: 10.6, cy: 6.3, rx: 6.2, ry: 2.5, fill: 'currentColor', fillOpacity: 0.10 }),
        h('path', { key: 'mid', d: 'M4.4 6.3v4.7c0 1.4 2.8 2.5 6.2 2.5s6.2-1.1 6.2-2.5V6.3' }),
        h('path', { key: 'bot', d: 'M4.4 11v4.7c0 1.4 2.8 2.5 6.2 2.5 1 0 2-.1 2.8-.3' }),
        h('circle', { key: 'coin', cx: 17.8, cy: 17, r: 3.2 }),
        h('path', { key: 'tick', d: 'M16.3 17.1l1.05 1.05 1.9-2.15' }),
      ]);
    }

    function CostIcon(props) {
      return svgIcon(props?.size || 18, [
        h('circle', { key: 'fill', cx: 12, cy: 12, r: 8.4, fill: 'currentColor', fillOpacity: 0.08, stroke: 'none' }),
        h('circle', { key: 'c', cx: 12, cy: 12, r: 8.4 }),
        h('path', { key: 'inner', d: 'M12 4.6a7.4 7.4 0 0 1 0 14.8', opacity: 0.35 }),
        h('path', { key: 'y', d: 'M8.7 8.2l3.3 3.9 3.3-3.9M12 12.1v4.2M9.4 13.2h5.2M9.4 15.3h5.2' }),
      ]);
    }

    function SessionsIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'b', d: 'M5.2 4.2h13.6a2.1 2.1 0 0 1 2.1 2.1v7a2.1 2.1 0 0 1-2.1 2.1h-6.8L7.2 19v-3.6H5.2a2.1 2.1 0 0 1-2.1-2.1v-7a2.1 2.1 0 0 1 2.1-2.1Z', fill: 'currentColor', fillOpacity: 0.08 }),
        h('circle', { key: 'd1', cx: 8, cy: 9.8, r: 1.05, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'd2', cx: 12, cy: 9.8, r: 1.05, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'd3', cx: 16, cy: 9.8, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function BoltIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'l', d: 'M13.4 2.8 5.5 12.8h5.1l-.9 8.4 8.4-10.9h-5.4l.7-7.5Z', fill: 'currentColor', fillOpacity: 0.14 }),
      ]);
    }

    function GaugeIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'arc', d: 'M4.1 16.8a8.8 8.8 0 1 1 15.8 0' }),
        h('path', { key: 'ticks', d: 'M12 5.3v1.5M6.3 7.6l1 1.1M17.7 7.6l-1 1.1', opacity: 0.65 }),
        h('path', { key: 'needle', d: 'M12 14.1l4.2-4.9' }),
        h('circle', { key: 'hub', cx: 12, cy: 14.1, r: 1.55, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function DatabaseIcon(props) {
      return svgIcon(props?.size || 18, [
        h('ellipse', { key: 'top', cx: 12, cy: 6, rx: 6.5, ry: 2.6, fill: 'currentColor', fillOpacity: 0.10 }),
        h('path', { key: 'side', d: 'M5.5 6v12c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V6' }),
        h('path', { key: 'mid', d: 'M5.5 12c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5' }),
        h('circle', { key: 'led', cx: 15.3, cy: 15.6, r: 0.9, fill: 'currentColor', stroke: 'none', opacity: 0.6 }),
      ]);
    }

    function ActivityIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'pulse', d: 'M3 12.6h4l2.1-5.9 4.3 11.2 2.2-5.3H21' }),
        h('circle', { key: 'dot', cx: 21, cy: 12.6, r: 1.1, fill: 'currentColor', stroke: 'none' }),
      ]);
    }

    function ScaleIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'beam', d: 'M5 7.3h14M12 4.4v15.1M8.2 19.5h7.6' }),
        h('path', { key: 'panL', d: 'M5 7.3 3.1 12.4a3.1 3.1 0 0 0 3.8 0L5 7.3Z' }),
        h('path', { key: 'panR', d: 'M19 7.3l-1.9 5.1a3.1 3.1 0 0 0 3.8 0L19 7.3Z' }),
      ]);
    }

    function LayersIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'top', d: 'M12 3.4 3.5 7.9l8.5 4.5 8.5-4.5L12 3.4Z', fill: 'currentColor', fillOpacity: 0.10 }),
        h('path', { key: 'mid', d: 'M3.5 12 12 16.5 20.5 12' }),
        h('path', { key: 'bot', d: 'M3.5 16.1 12 20.6l8.5-4.5' }),
      ]);
    }

    function OutputIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'box', d: 'M10.5 5.2H6.2A1.8 1.8 0 0 0 4.4 7v10.8a1.8 1.8 0 0 0 1.8 1.8H17a1.8 1.8 0 0 0 1.8-1.8v-4.3' }),
        h('path', { key: 'arrow', d: 'M13.2 4.5h6.3v6.3M19.5 4.5 11 13' }),
      ]);
    }

    function SparklesIcon(props) {
      return svgIcon(props?.size || 18, [
        h('path', { key: 'big', d: 'M10.4 3.5l1.5 4 4 1.5-4 1.5-1.5 4L8.9 10.5l-4-1.5 4-1.5 1.5-4Z', fill: 'currentColor', fillOpacity: 0.14 }),
        h('path', { key: 'small', d: 'M17.5 13.8l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1Z' }),
      ]);
    }

    function Th(props) {
      return h('th', {
        scope: 'col',
        className: [props.num ? 'tl-num' : '', props.className || ''].filter(Boolean).join(' '),
      }, props.label);
    }

    function StatCard(props) {
      const clickable = typeof props.onClick === 'function';
      return h('div', {
        className: 'tl-stat tl-statEnter' + (props.accent ? ' is-accent' : '') + (props.tone ? ' tone-' + props.tone : '') + (clickable ? ' is-clickable' : ''),
        style: typeof props.index === 'number' && props.index > 0 ? { animationDelay: Math.min(props.index * 35, 320) + 'ms' } : undefined,
        ...(clickable ? {
          role: 'button',
          tabIndex: 0,
          'aria-label': [props.label, props.value, props.openLabel].filter(part => typeof part === 'string' && part).join(' · '),
          title: props.openTitle || undefined,
          onClick: props.onClick,
          onKeyDown: event => {
            if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
            if (typeof event.preventDefault === 'function') event.preventDefault();
            props.onClick();
          },
        } : {}),
      },
        h('div', { className: 'tl-statTop' },
          h('span', { className: 'tl-statLabel' }, props.label),
          h('span', { className: 'tl-statTopRight' },
            h('span', { className: 'tl-statIcon', 'aria-hidden': true }, props.icon),
            clickable ? h('span', { className: 'tl-statGo', 'aria-hidden': true }, h(ChevronRightIcon, { size: 13 })) : null,
          ),
        ),
        h('div', {
          className: 'tl-statValue',
          title: props.title || undefined,
          'aria-label': props.title || undefined,
        }, props.value),
        typeof props.progress === 'number' && Number.isFinite(props.progress)
          ? h('div', {
            className: 'tl-statBar',
            role: 'progressbar',
            'aria-label': props.label,
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(Math.max(0, Math.min(100, props.progress))),
          }, h('span', { style: { width: Math.max(0, Math.min(100, props.progress)) + '%' } }))
          : null,
        props.hint ? h('div', { className: 'tl-statHint' }, props.hint) : null,
      );
    }

    function SpendChart({ series, period, metric, onMetricChange, t, locale, formatTokens, unit }) {
      const [activeIndex, setActiveIndex] = useState(null);
      const pointRefs = useRef([]);
      const points = Array.isArray(series) ? series : [];
      const hourMode = period && period.seriesKind === 'hour';
      const values = points.map(point => metric === 'requests' ? point.requests : point.tokens);
      const maxValue = values.length > 0 ? Math.max(...values, 0) : 0;
      const hasAnyUsage = points.some(point => point.tokens > 0 || point.requests > 0);
      const totalValue = values.reduce((sum, value) => sum + value, 0);
      const unitLabel = metric === 'requests' ? t('chart.requests') : t('chart.tokens');
      const formatValue = (value, compact) => {
        const safe = Number.isFinite(value) ? value : 0;
        if (metric === 'requests') return formatInteger(safe);
        if (typeof formatTokens === 'function') return formatTokens(safe);
        if (!compact) return formatInteger(safe);
        return formatCompact(safe, locale);
      };
      const labelOf = point => {
        if (hourMode) return point.label || (String(point.key).padStart(2, '0') + ':00');
        return point.label || formatShortDate(point.key);
      };
      const title = t('section.trend');
      const hint = hourMode ? t('chart.hintHour') : t('chart.hintDay');

      if (points.length === 0 || !hasAnyUsage) {
        return h('section', { className: 'tl-card tl-chartCard', 'aria-label': title },
          h('div', { className: 'tl-cardHead' },
            h('div', null,
              h('h2', { className: 'tl-cardTitle' }, title),
              h('p', { className: 'tl-cardHint' }, hint),
            ),
            h('div', { className: 'tl-segment', role: 'group', 'aria-label': t('chart.metric') },
              h('button', {
                type: 'button',
                className: 'tl-segBtn' + (metric === 'tokens' ? ' is-active' : ''),
                'aria-pressed': metric === 'tokens',
                onClick: () => onMetricChange('tokens'),
              }, t('chart.tokens')),
              h('button', {
                type: 'button',
                className: 'tl-segBtn' + (metric === 'requests' ? ' is-active' : ''),
                'aria-pressed': metric === 'requests',
                onClick: () => onMetricChange('requests'),
              }, t('chart.requests')),
            ),
          ),
          h('div', { className: 'tl-chartEmpty' },
            h('span', { className: 'tl-chartEmptyIcon', 'aria-hidden': true }, h(TrendIcon, { size: 26 })),
            h('p', { className: 'tl-chartEmptyTitle' }, t('chart.empty')),
            h('p', { className: 'tl-chartEmptyHint' }, t('chart.emptyHint')),
          ),
        );
      }

      const W = 760;
      const H = 236;
      const right = 18;
      const top = 22;
      const bottom = 36;
      const n = points.length;
      const isRequests = metric === 'requests';
      let axisMax = maxValue;
      let tickValues;
      if (isRequests) {
        if (maxValue <= 0) {
          axisMax = 1;
          tickValues = [0, 1];
        } else {
          const rough = maxValue / 4;
          const magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(rough, Number.MIN_VALUE))));
          const normalized = rough / magnitude;
          const nice = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
          const step = Math.max(1, Math.ceil(nice * magnitude));
          const count = Math.max(1, Math.ceil(maxValue / step));
          axisMax = step * count;
          tickValues = Array.from({ length: count + 1 }, (_, index) => index * step);
        }
      } else {
        tickValues = [0, 0.25, 0.5, 0.75, 1].map(fraction => maxValue * fraction);
      }
      const tickLabel = value => {
        if (isRequests) return formatInteger(value);
        if (unit === 'raw') return formatCompact(value, locale);
        if (typeof formatTokens === 'function') return formatTokens(value);
        if (maxValue < 1000) return String(Number(value.toFixed(1)));
        return formatCompact(value, locale);
      };
      const tickTexts = tickValues.map(tickLabel);
      const longestTick = tickTexts.reduce((max, text) => Math.max(max, text.length), 1);
      // Long units such as 166,089.55K need a wider left gutter so labels
      // never clip outside the viewBox.
      const left = Math.min(142, Math.max(58, 20 + Math.ceil(longestTick * 6.8)));
      const plotW = W - left - right;
      const plotH = H - top - bottom;
      const xAt = index => n <= 1 ? left + plotW / 2 : left + index / (n - 1) * plotW;
      const yAt = value => top + plotH - (value / axisMax) * plotH;
      const coords = values.map((value, index) => ({ x: xAt(index), y: yAt(value), value, index }));
      const linePath = coords.map((point, index) => (index === 0 ? 'M' : 'L') + point.x.toFixed(2) + ',' + point.y.toFixed(2)).join(' ');
      const baseline = (top + plotH).toFixed(2);
      const areaPath = linePath + ' L' + coords[n - 1].x.toFixed(2) + ',' + baseline + ' L' + coords[0].x.toFixed(2) + ',' + baseline + ' Z';
      const maxLabels = hourMode ? 7 : (n <= 8 ? n : 6);
      const labelIndices = [];
      if (n <= maxLabels) {
        for (let i = 0; i < n; i += 1) labelIndices.push(i);
      } else {
        for (let j = 0; j < maxLabels; j += 1) {
          const index = Math.round(j * (n - 1) / (maxLabels - 1));
          if (!labelIndices.includes(index)) labelIndices.push(index);
        }
      }
      const active = activeIndex !== null && activeIndex >= 0 && activeIndex < n ? activeIndex : null;
      const activePoint = active !== null ? points[active] : null;
      const activeValue = active !== null ? values[active] : 0;
      const dotRadius = n > 40 ? 1.7 : n > 14 ? 2.4 : 3.2;
      const ariaLabel = t('chart.aria', { points: n }) + ' · ' + t('chart.total', { value: formatValue(totalValue, true) + ' ' + unitLabel });
      const exactTitle = (label, value) => {
        const formatted = formatValue(value, false) + ' ' + unitLabel;
        if (metric === 'tokens' && unit !== 'raw' && typeof formatTokens === 'function') {
          return label + ' · ' + formatted + ' (' + formatInteger(value) + ')';
        }
        return label + ' · ' + formatted;
      };
      const focusPoint = index => {
        const node = pointRefs.current[index];
        if (node && typeof node.focus === 'function') node.focus();
      };
      const handlePointKeyDown = (event, index) => {
        let next = index;
        if (event.key === 'ArrowRight') next = Math.min(n - 1, index + 1);
        else if (event.key === 'ArrowLeft') next = Math.max(0, index - 1);
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = n - 1;
        else return;
        event.preventDefault();
        setActiveIndex(next);
        focusPoint(next);
      };
      const handlePointerMove = event => {
        const svg = event.currentTarget;
        if (!svg || typeof svg.getBoundingClientRect !== 'function' || typeof event.clientX !== 'number') return;
        const rect = svg.getBoundingClientRect();
        if (!rect.width || plotW <= 0) return;
        const viewX = (event.clientX - rect.left) / rect.width * W;
        const index = Math.max(0, Math.min(n - 1, Math.round((viewX - left) / plotW * (n - 1))));
        setActiveIndex(index);
      };

      return h('section', { className: 'tl-card tl-chartCard', 'aria-label': title },
        h('div', { className: 'tl-cardHead' },
          h('div', null,
            h('h2', { className: 'tl-cardTitle' }, title),
            h('p', { className: 'tl-cardHint' }, hint),
          ),
          h('div', { className: 'tl-chartControls' },
            h('span', { className: 'tl-chartReadout', 'aria-live': 'polite', 'aria-atomic': 'true' },
              activePoint
                ? labelOf(activePoint) + ' · ' + formatValue(activeValue, false) + ' ' + unitLabel
                : t('chart.hoverHint')),
            h('div', { className: 'tl-segment', role: 'group', 'aria-label': t('chart.metric') },
              h('button', {
                type: 'button',
                className: 'tl-segBtn' + (metric === 'tokens' ? ' is-active' : ''),
                'aria-pressed': metric === 'tokens',
                onClick: () => onMetricChange('tokens'),
              }, t('chart.tokens')),
              h('button', {
                type: 'button',
                className: 'tl-segBtn' + (metric === 'requests' ? ' is-active' : ''),
                'aria-pressed': metric === 'requests',
                onClick: () => onMetricChange('requests'),
              }, t('chart.requests')),
            ),
          ),
        ),
        h('div', { className: 'tl-chartWrap' },
          h('svg', {
            className: 'tl-chartSvg',
            viewBox: '0 0 ' + W + ' ' + H,
            role: 'group',
            'aria-label': ariaLabel,
            onMouseLeave: () => setActiveIndex(null),
            onPointerMove: handlePointerMove,
            onPointerLeave: () => setActiveIndex(null),
          },
            h('defs', null,
              h('linearGradient', { id: 'tl-chart-area', x1: '0', y1: '0', x2: '0', y2: '1' },
                h('stop', { offset: '0%', style: { stopColor: 'var(--tl-accent)' }, stopOpacity: 0.26 }),
                h('stop', { offset: '100%', style: { stopColor: 'var(--tl-accent)' }, stopOpacity: 0.015 }),
              ),
            ),
            ...tickValues.map((value, index) => {
              const y = yAt(value);
              return h('g', { key: 'grid-' + index },
                h('line', {
                  x1: left, x2: W - right, y1: y, y2: y,
                  className: value === 0 ? 'tl-chartBaseline' : 'tl-chartGrid',
                }),
                h('text', { x: left - 10, y: y + 4, textAnchor: 'end', className: 'tl-chartAxis' },
                  tickTexts[index]),
              );
            }),
            h('path', { className: 'tl-chartArea', d: areaPath, fill: 'url(#tl-chart-area)' }),
            n > 1 ? h('path', { className: 'tl-chartLine', d: linePath }) : null,
            active !== null ? h('line', {
              x1: coords[active].x, x2: coords[active].x, y1: top, y2: top + plotH, className: 'tl-chartGuide',
            }) : null,
            ...coords.map((point) => h('g', { key: 'dot-' + point.index },
              h('circle', {
                cx: point.x, cy: point.y,
                r: active === point.index ? Math.max(dotRadius + 1.5, 4.5) : dotRadius,
                className: 'tl-chartDot' + (active === point.index ? ' is-active' : ''),
              }),
              h('title', null, exactTitle(labelOf(points[point.index]), point.value)),
            )),
            ...labelIndices.map((index) => h('text', {
              key: 'xlabel-' + index,
              x: coords[index].x,
              y: H - 12,
              textAnchor: n > 1 && index === 0 ? 'start' : n > 1 && index === n - 1 ? 'end' : 'middle',
              className: 'tl-chartAxis',
            }, labelOf(points[index]))),
            ...coords.map((point) => {
              const x0 = point.index === 0 ? left : (coords[point.index - 1].x + point.x) / 2;
              const x1 = point.index === n - 1 ? W - right : (point.x + coords[point.index + 1].x) / 2;
              return h('rect', {
                key: 'hit-' + point.index,
                ref: node => { pointRefs.current[point.index] = node; },
                x: x0, y: top, width: Math.max(0, x1 - x0), height: plotH,
                className: 'tl-chartHit',
                tabIndex: (active === null ? point.index === 0 : active === point.index) ? 0 : -1,
                role: 'button',
                'aria-label': labelOf(points[point.index]) + ', ' + formatValue(point.value, false) + ' ' + unitLabel,
                onMouseEnter: () => setActiveIndex(point.index),
                onFocus: () => setActiveIndex(point.index),
                onBlur: event => {
                  const svg = event.currentTarget.ownerSVGElement;
                  if (svg && event.relatedTarget && svg.contains(event.relatedTarget)) return;
                  setActiveIndex(null);
                },
                onKeyDown: event => handlePointKeyDown(event, point.index),
                onClick: event => {
                  setActiveIndex(point.index);
                  if (event.currentTarget && typeof event.currentTarget.focus === 'function') event.currentTarget.focus();
                },
              });
            }),
          ),
        ),
        h('p', { className: 'tl-subtle', style: { margin: 0 } },
          t('chart.total', { value: formatValue(totalValue, true) + ' ' + unitLabel })
          + ' · ' + t('chart.peak', { value: formatValue(maxValue, true) + ' ' + unitLabel })
          + ' · ' + t('chart.hoverHint')),
      );
    }

    function DonutChart({ segments, total, centerLabel, centerValue, formatValue, formatShare, t, ariaLabel }) {
      const [activeKey, setActiveKey] = useState(null);
      const safeTotal = Number.isFinite(total) && total > 0
        ? total
        : segments.reduce((sum, segment) => sum + (Number(segment.value) || 0), 0);
      const visible = segments.filter(segment => Number(segment.value) > 0);
      const active = visible.find(segment => segment.key === activeKey) || null;
      let offset = 0;
      const arcs = visible.map((segment) => {
        const percent = safeTotal > 0 ? Math.max(0, Math.min(100, segment.value / safeTotal * 100)) : 0;
        const start = offset;
        offset += percent;
        const gap = visible.length > 1 ? 0.55 : 0;
        const dash = visible.length > 1 ? Math.max(0.25, percent - gap) : percent;
        return h('circle', {
          key: segment.key,
          cx: 60,
          cy: 60,
          r: 44,
          fill: 'none',
          stroke: segment.color,
          strokeWidth: activeKey === segment.key ? 17.4 : 15,
          strokeDasharray: dash.toFixed(3) + ' ' + (100 - dash).toFixed(3),
          strokeDashoffset: (-start).toFixed(3),
          pathLength: 100,
          transform: 'rotate(-90 60 60)',
          className: 'tl-donutSeg',
          style: { opacity: activeKey === null || activeKey === segment.key ? 1 : 0.3 },
          onMouseEnter: () => setActiveKey(segment.key),
          onMouseLeave: () => setActiveKey(key => key === segment.key ? null : key),
          onClick: () => setActiveKey(key => key === segment.key ? null : segment.key),
        }, h('title', null, segment.label + ' · ' + (segment.exactTitle || formatValue(segment.value)) + ' · ' + formatShare(segment.value)));
      });
      return h('div', { className: 'tl-donutBody' },
        h('div', { className: 'tl-donutWrap' },
          h('svg', {
            className: 'tl-donutSvg',
            viewBox: '0 0 120 120',
            role: 'img',
            'aria-label': ariaLabel || centerLabel,
          },
            h('circle', { key: 'track', className: 'tl-donutTrack', cx: 60, cy: 60, r: 44, fill: 'none', strokeWidth: 15 }),
            ...arcs,
          ),
          h('div', { className: 'tl-donutCenter', title: active ? active.label + ' · ' + formatShare(active.value) : undefined },
            h('strong', { className: 'tl-donutCenterValue' }, active ? formatShare(active.value) : (centerValue !== undefined && centerValue !== null ? centerValue : formatValue(safeTotal))),
            h('span', { className: 'tl-donutCenterLabel' }, active ? active.label : centerLabel),
          ),
        ),
        h('div', { className: 'tl-donutSide' },
          h('div', { className: 'tl-donutLegend' },
            ...segments.map((segment) => {
              const share = formatShare(segment.value);
              return h('button', {
                key: segment.key,
                type: 'button',
                className: 'tl-donutLegendItem' + (activeKey === segment.key ? ' is-active' : ''),
                'aria-label': t('donut.segmentAria', { label: segment.label, value: formatValue(segment.value), percent: share }),
                onMouseEnter: () => setActiveKey(segment.key),
                onMouseLeave: () => setActiveKey(key => key === segment.key ? null : key),
                onFocus: () => setActiveKey(segment.key),
                onBlur: () => setActiveKey(key => key === segment.key ? null : key),
                onClick: () => setActiveKey(key => key === segment.key ? null : segment.key),
              },
                h('span', { className: 'tl-donutDot', style: { background: segment.color }, 'aria-hidden': true }),
                h('span', { className: 'tl-donutLegendMain' },
                  h('span', { className: 'tl-donutLegendLabel', title: segment.title || segment.label }, segment.label),
                  segment.sub ? h('span', { className: 'tl-donutLegendSub' }, segment.sub) : null,
                ),
                h('span', { className: 'tl-donutLegendValue', title: segment.exactTitle || undefined }, formatValue(segment.value)),
                h('span', { className: 'tl-donutLegendShare' }, share),
              );
            }),
          ),
        ),
      );
    }

    function UsagePage({ ctx }) {
      const { locale, t } = useLocale(ctx);
      const [overrides, setOverrides] = useState(readStoredOverrides);
      const [display, setDisplay] = useState(readStoredDisplaySettings);
      const [bgMediaObjectUrl, setBgMediaObjectUrl] = useState('');
      const [settingsOpen, setSettingsOpen] = useState(false);
      const [settingsTab, setSettingsTab] = useState('appearance');
      const [pricingRevision, setPricingRevision] = useState(0);
      const [displayStorageWarning, setDisplayStorageWarning] = useState(false);
      const [rangeMode, setRangeMode] = useState('30d');
      const [selectedDate, setSelectedDate] = useState(todayDateString);
      const [chartMetric, setChartMetric] = useState('tokens');
      const [sessionSort, setSessionSort] = useState('tokens');
      const [sessionQuery, setSessionQuery] = useState('');
      const [detailOrder, setDetailOrder] = useState('desc');
      const [activePage, setActivePage] = useState('overview');
      const [metricDetail, setMetricDetail] = useState(null);
      const [sessionDetailId, setSessionDetailId] = useState(null);
      const [dragBlockId, setDragBlockId] = useState(null);
      const [dragOverBlock, setDragOverBlock] = useState(null);
      const [dragMetricId, setDragMetricId] = useState(null);
      const [dragOverMetric, setDragOverMetric] = useState(null);
      const [data, setData] = useState(null);
      const [error, setError] = useState(null);
      const [initialLoading, setInitialLoading] = useState(true);
      const [refreshing, setRefreshing] = useState(false);
      const [confirmReset, setConfirmReset] = useState(false);
      const [notice, setNotice] = useState(null);
      const [storageWarning, setStorageWarning] = useState(false);
      const [tourStep, setTourStep] = useState(-1);
      const [tourBox, setTourBox] = useState(null);
      const [updateInfo, setUpdateInfo] = useState({ status: 'idle', latest: '', source: null, url: '', checkedAt: 0 });
      const [sponsorOpen, setSponsorOpen] = useState(false);
      const runRef = useRef(null);
      const settingsButtonRef = useRef(null);
      const resetButtonRef = useRef(null);
      const confirmCancelRef = useRef(null);
      const tourLayerRef = useRef(null);
      const tourNextRef = useRef(null);
      const tourHelpRef = useRef(null);
      const autoTourRef = useRef({ shown: false });
      const updateAbortRef = useRef(null);
      const updateSeqRef = useRef(0);
      const sponsorCloseRef = useRef(null);
      const tourSteps = [
        { id: 'welcome', selector: '.tl-header', title: t('tour.welcome.title'), body: t('tour.welcome.body') },
        { id: 'range', selector: '[data-tour="toolbar"]', title: t('tour.range.title'), body: t('tour.range.body') },
        { id: 'pages', selector: '.tl-pageNav', title: t('tour.pages.title'), body: t('tour.pages.body') },
        { id: 'cards', selector: '.tl-block-metrics, #tl-page-body', title: t('tour.cards.title'), body: t('tour.cards.body') },
        { id: 'sessions', selector: '#tl-page-tab-sessions', title: t('tour.sessions.title'), body: t('tour.sessions.body') },
        { id: 'look', selector: '[data-tour="settings"]', title: t('tour.look.title'), body: t('tour.look.body') },
      ];

      useEffect(() => {
        let disposed = false;
        const mediaId = display.bgMediaId;
        if (!mediaId) {
          setBgMediaObjectUrl('');
          return;
        }
        const cached = bgMediaObjectUrls.get(mediaId);
        if (cached) {
          setBgMediaObjectUrl(cached);
          return;
        }
        if (typeof indexedDB === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
          setBgMediaObjectUrl('');
          return;
        }
        setBgMediaObjectUrl('');
        readBgMediaBlob(mediaId).then(blob => {
          if (disposed || !blob) return;
          const url = createBgMediaObjectUrl(mediaId, blob);
          if (url) setBgMediaObjectUrl(url);
        }).catch(() => {});
        return () => { disposed = true; };
      }, [display.bgMediaId]);

      useEffect(() => {
        let disposed = false;
        let activeController = null;
        let started = false;
        setData(null);
        setError(null);
        setInitialLoading(true);
        setRefreshing(false);
        setConfirmReset(false);

        async function run(force) {
          if (disposed) return;
          if (activeController) activeController.abort();
          const controller = new AbortController();
          activeController = controller;
          if (force) setRefreshing(true);
          if (!started && !force) setInitialLoading(true);
          setError(null);
          try {
            const params = new URLSearchParams();
            params.set('range', rangeMode);
            if (rangeMode !== 'all') params.set('end', selectedDate);
            params.set('tz', String(new Date().getTimezoneOffset()));
            try {
              const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;
              if (tzName) params.set('tzName', tzName);
            } catch {
              // Fall back to the numeric offset above.
            }
            if (force) params.set('refresh', '1');
            const url = API_PATH + '?' + params.toString();
            const response = await fetch(url, {
              method: 'GET',
              credentials: 'same-origin',
              cache: 'no-store',
              headers: { accept: 'application/json' },
              signal: controller.signal,
            });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const json = await response.json();
            if (!json || typeof json !== 'object' || !json.totals) throw new Error('Invalid response');
            if (disposed || activeController !== controller) return;
            setData(json);
            started = true;
          } catch (err) {
            if (disposed || activeController !== controller || err?.name === 'AbortError') return;
            setError(err?.message || 'error');
          } finally {
            if (!disposed && activeController === controller) {
              setInitialLoading(false);
              setRefreshing(false);
            }
          }
        }

        runRef.current = run;
        run(false);
        const timer = window.setInterval(() => {
          if (document.visibilityState !== 'hidden') run(false);
        }, REFRESH_MS);
        const onFocus = () => run(false);
        window.addEventListener('focus', onFocus);
        return () => {
          disposed = true;
          window.clearInterval(timer);
          window.removeEventListener('focus', onFocus);
          if (activeController) activeController.abort();
          runRef.current = null;
        };
      }, [rangeMode, selectedDate]);

      useEffect(() => {
        if (!notice) return undefined;
        const timer = window.setTimeout(() => setNotice(null), 3200);
        return () => window.clearTimeout(timer);
      }, [notice]);

      const view = useMemo(() => buildView(data, overrides), [data, overrides]);
      const overrideCount = useMemo(() => Object.keys(overrides).length, [overrides]);

      useEffect(() => {
        checkForUpdates();
        const timer = window.setInterval(() => {
          if (document.visibilityState !== 'hidden') checkForUpdates();
        }, UPDATE_CHECK_MS);
        return () => {
          window.clearInterval(timer);
          updateSeqRef.current += 1;
          if (updateAbortRef.current) {
            try { updateAbortRef.current.abort(); } catch { /* ignore */ }
            updateAbortRef.current = null;
          }
        };
      }, []);

      useEffect(() => {
        if (!sponsorOpen) return undefined;
        window.requestAnimationFrame(() => {
          const target = sponsorCloseRef.current;
          if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
        });
        const onKeyDown = event => {
          if (event.key !== 'Escape') return;
          if (typeof event.preventDefault === 'function') event.preventDefault();
          setSponsorOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
      }, [sponsorOpen]);

      useEffect(() => {
        if (!view || autoTourRef.current.shown) return undefined;
        if (readOnboardingDone()) { autoTourRef.current.shown = true; return undefined; }
        if (settingsOpen || metricDetail || sessionDetailId || sponsorOpen) return undefined;
        const timer = window.setTimeout(() => {
          autoTourRef.current.shown = true;
          setTourBox(null);
          setTourStep(step => (step < 0 ? 0 : step));
        }, 700);
        return () => window.clearTimeout(timer);
      }, [view, settingsOpen, metricDetail, sessionDetailId, sponsorOpen]);

      useEffect(() => {
        if (tourStep < 0) return undefined;
        let frame = 0;
        const measure = () => {
          const layer = tourLayerRef.current;
          const stepDef = tourSteps[tourStep];
          if (!layer || !stepDef) return;
          const layerRect = typeof layer.getBoundingClientRect === 'function' ? layer.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
          const vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1280;
          const vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 800;
          const target = document.querySelector(stepDef.selector);
          if (!target || typeof target.getBoundingClientRect !== 'function') {
            setTourBox({ cardStyle: { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' } });
            return;
          }
          let rect = target.getBoundingClientRect();
          if (rect.top < 8 || rect.bottom > vh - 8 || rect.left < 0 || rect.right > vw) {
            if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
            rect = target.getBoundingClientRect();
          }
          const pad = 6;
          const spotStyle = {
            left: (rect.left - layerRect.left - pad) + 'px',
            top: (rect.top - layerRect.top - pad) + 'px',
            width: (rect.width + pad * 2) + 'px',
            height: (rect.height + pad * 2) + 'px',
          };
          const cardW = Math.min(360, vw - 32);
          const estH = 178;
          const margin = 12;
          const below = rect.bottom + margin;
          let top;
          if (vh - below >= estH + margin) top = below;
          else if (rect.top - margin - estH >= margin) top = rect.top - margin - estH;
          else top = Math.max(margin, Math.min(vh - estH - margin, below));
          let left = rect.left + rect.width / 2 - cardW / 2;
          left = Math.max(margin, Math.min(vw - cardW - margin, left));
          setTourBox({
            spotStyle,
            cardStyle: { left: (left - layerRect.left) + 'px', top: (top - layerRect.top) + 'px', width: cardW + 'px' },
          });
        };
        const schedule = () => {
          if (typeof window.requestAnimationFrame !== 'function') { measure(); return; }
          if (frame) window.cancelAnimationFrame(frame);
          frame = window.requestAnimationFrame(() => { frame = 0; measure(); });
        };
        schedule();
        window.addEventListener('resize', schedule);
        window.addEventListener('scroll', schedule, true);
        return () => {
          if (frame) window.cancelAnimationFrame(frame);
          window.removeEventListener('resize', schedule);
          window.removeEventListener('scroll', schedule, true);
        };
      }, [tourStep, view, locale, activePage, settingsOpen, metricDetail, sessionDetailId]);

      useEffect(() => {
        if (tourStep < 0) return undefined;
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            finishTour();
          } else if (event.key === 'ArrowRight') {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            goToTourStep(tourStep + 1);
          } else if (event.key === 'ArrowLeft') {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            if (tourStep > 0) goToTourStep(tourStep - 1);
          }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
      }, [tourStep]);

      useEffect(() => {
        if (tourStep < 0) return undefined;
        const target = tourNextRef.current;
        if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
        return undefined;
      }, [tourStep]);

      const formatTokens = value => formatTokenValue(value, display.unit, display.decimals, locale);
      const formatTokensWith = (unit, value) => formatTokenValue(value, unit, display.decimals, locale);
      const formatTokensFor = (metricId, value) => {
        const override = metricId && display.metricUnits ? display.metricUnits[metricId] : 'inherit';
        return formatTokensWith(override && override !== 'inherit' ? override : display.unit, value);
      };
      const sectionUnit = metricDetail && display.metricUnits && display.metricUnits[metricDetail] && display.metricUnits[metricDetail] !== 'inherit'
        ? display.metricUnits[metricDetail]
        : display.unit;
      const formatSectionTokens = value => formatTokensWith(sectionUnit, value);

      function updateDisplay(patch) {
        const next = normalizeDisplaySettings({ ...display, ...patch });
        setDisplay(next);
        const stored = writeStoredDisplaySettings(next);
        setDisplayStorageWarning(!stored);
        if (metricDetail && next.metrics[metricDetail] === false) setMetricDetail(null);
      }

      async function handleBgMediaFile(event) {
        const file = event && event.target && event.target.files && event.target.files[0];
        try { if (event && event.target) event.target.value = ''; } catch {}
        if (!file) return;
        const mime = String(file.type || '').toLowerCase();
        const kind = mime.startsWith('video/') ? 'video' : (mime.startsWith('image/') ? 'image' : inferBgMediaKind(file.name));
        if (!kind) { setNotice(t('display.bgMediaInvalid')); return; }
        if (Number(file.size) > 300 * 1024 * 1024) { setNotice(t('display.bgMediaTooLarge')); return; }
        if (typeof indexedDB === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
          setNotice(t('display.bgMediaUnsupported'));
          return;
        }
        const id = 'media-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
        try {
          await writeBgMediaBlob(id, file);
        } catch {
          setNotice(t('display.bgMediaSaveFailed'));
          return;
        }
        const oldId = display.bgMediaId;
        if (oldId && oldId !== id) {
          releaseBgMediaObjectUrl(oldId);
          removeBgMediaBlob(oldId).catch(() => {});
        }
        const objectUrl = createBgMediaObjectUrl(id, file);
        if (objectUrl) setBgMediaObjectUrl(objectUrl);
        updateDisplay({ bgStyle: 'media', bgMediaKind: kind, bgMediaId: id, bgMediaUrl: '', bgMediaName: String(file.name || ''), bgMediaFit: display.bgMediaFit || 'cover' });
      }

      function handleBgMediaUrlChange(event) {
        const value = event && event.target ? String(event.target.value || '') : '';
        const oldId = display.bgMediaId;
        if (oldId) {
          releaseBgMediaObjectUrl(oldId);
          removeBgMediaBlob(oldId).catch(() => {});
          setBgMediaObjectUrl('');
        }
        const detected = inferBgMediaKind(value);
        const patch = { bgStyle: 'media', bgMediaUrl: value, bgMediaId: '', bgMediaName: '' };
        if (detected) patch.bgMediaKind = detected;
        updateDisplay(patch);
      }

      function clearBgMedia() {
        const oldId = display.bgMediaId;
        if (oldId) {
          releaseBgMediaObjectUrl(oldId);
          removeBgMediaBlob(oldId).catch(() => {});
        }
        setBgMediaObjectUrl('');
        updateDisplay({ bgStyle: display.bgStyle === 'media' ? 'theme' : display.bgStyle, bgMediaUrl: '', bgMediaId: '', bgMediaName: '' });
      }

      function resetBgBackdrop() {
        const oldId = display.bgMediaId;
        if (oldId) {
          releaseBgMediaObjectUrl(oldId);
          removeBgMediaBlob(oldId).catch(() => {});
        }
        setBgMediaObjectUrl('');
        updateDisplay({ ...BG_DEFAULTS });
      }

      useEffect(() => {
        if (!data) return;
        const canonical = canonicalizeOverrides(overrides, Array.isArray(data.pricingModels) ? data.pricingModels : data.models);
        if (canonical === overrides) return;
        setOverrides(canonical);
        const stored = writeStoredOverrides(canonical);
        if (!stored) setStorageWarning(true);
      }, [data, overrides]);

      useEffect(() => {
        if (!confirmReset) return undefined;
        const frame = window.requestAnimationFrame(() => {
          if (confirmCancelRef.current && typeof confirmCancelRef.current.focus === 'function') {
            confirmCancelRef.current.focus();
          }
        });
        return () => window.cancelAnimationFrame(frame);
      }, [confirmReset]);

      function handleSave(nextOverrides) {
        setOverrides(nextOverrides);
        const stored = writeStoredOverrides(nextOverrides);
        setStorageWarning(!stored);
        setPricingRevision(revision => revision + 1);
        setNotice(stored
          ? { text: t('pricing.saved'), tone: 'success' }
          : { text: t('pricing.storageError'), tone: 'error' });
      }

      function handleReset() {
        setOverrides({});
        const stored = writeStoredOverrides({});
        setStorageWarning(!stored);
        setConfirmReset(false);
        setPricingRevision(revision => revision + 1);
        setNotice(stored
          ? { text: t('pricing.resetDone'), tone: 'success' }
          : { text: t('pricing.storageError'), tone: 'error' });
      }

      function closeSettings() {
        setSettingsOpen(false);
        setConfirmReset(false);
        window.requestAnimationFrame(() => {
          const target = settingsButtonRef.current;
          if (target && typeof target.focus === 'function') target.focus();
        });
      }

      function openMetricDetail(id) {
        setSessionDetailId(null);
        setMetricDetail(id);
        window.requestAnimationFrame(() => {
          const title = document.getElementById('tl-metric-detail-title');
          if (title && typeof title.focus === 'function') title.focus({ preventScroll: true });
          const node = document.getElementById('tl-metric-detail');
          if (node && typeof node.scrollIntoView === 'function') {
            const reduceMotion = typeof window.matchMedia === 'function'
              && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
          }
        });
      }

      function closeMetricDetail() {
        setMetricDetail(null);
        window.requestAnimationFrame(() => {
          const body = document.getElementById('tl-page-body');
          if (!body || typeof body.querySelector !== 'function') return;
          const target = body.querySelector('.tl-stat.is-clickable');
          if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
        });
      }

      function openSessionDetail(id) {
        if (!id) return;
        setMetricDetail(null);
        setSessionDetailId(id);
        window.requestAnimationFrame(() => {
          const node = document.getElementById('tl-session-detail');
          if (node && typeof node.scrollIntoView === 'function') {
            const reduceMotion = typeof window.matchMedia === 'function'
              && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
          }
          const title = document.getElementById('tl-session-detail-title');
          if (title && typeof title.focus === 'function') title.focus({ preventScroll: true });
        });
      }

      function closeSessionDetail() {
        setSessionDetailId(null);
        window.requestAnimationFrame(() => {
          const body = document.getElementById('tl-page-body');
          if (!body || typeof body.querySelector !== 'function') return;
          const target = body.querySelector('.tl-sessionLink');
          if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
        });
      }

      function goToPage(id) {
        setActivePage(id);
        setMetricDetail(null);
        setSessionDetailId(null);
      }

      function startTour() {
        setSettingsOpen(false);
        setConfirmReset(false);
        setSponsorOpen(false);
        setMetricDetail(null);
        setSessionDetailId(null);
        setActivePage('overview');
        setTourBox(null);
        setTourStep(0);
      }

      function finishTour() {
        writeOnboardingDone();
        setTourStep(-1);
        setTourBox(null);
        window.requestAnimationFrame(() => {
          const target = tourHelpRef.current;
          if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
        });
      }

      function goToTourStep(next) {
        if (next < 0) return;
        if (next >= tourSteps.length) {
          finishTour();
          return;
        }
        setTourBox(null);
        setTourStep(next);
      }

      function checkForUpdates() {
        if (updateAbortRef.current) {
          try { updateAbortRef.current.abort(); } catch { /* ignore */ }
        }
        const seq = updateSeqRef.current + 1;
        updateSeqRef.current = seq;
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        updateAbortRef.current = controller;
        setUpdateInfo(previous => ({ ...previous, status: 'checking' }));
        const readSource = async source => {
          try {
            const options = { method: 'GET', cache: 'no-store', headers: { accept: 'application/json' } };
            if (controller) options.signal = controller.signal;
            const response = await fetch(source.url, options);
            if (!response || !response.ok) return null;
            const json = await response.json();
            if (!json || typeof json !== 'object') return null;
            const rawVersion = source.id === 'npm' ? json.version : (json.tag_name || json.name);
            const version = normalizeVersionTag(rawVersion);
            if (!version) return null;
            const url = source.id === 'npm'
              ? 'https://www.npmjs.com/package/@enfan/dsh-token-ledger/v/' + version
              : (typeof json.html_url === 'string' && json.html_url ? json.html_url : 'https://github.com/EnFan4/dsh-token-ledger/releases/tag/v' + version);
            return { version, source: source.id, url };
          } catch {
            return null;
          }
        };
        Promise.all(UPDATE_SOURCES.map(readSource)).then(results => {
          if (updateSeqRef.current !== seq) return;
          const candidates = results.filter(Boolean);
          if (!candidates.length) {
            setUpdateInfo({ status: 'error', latest: '', source: null, url: '', checkedAt: Date.now() });
            return;
          }
          let best = candidates[0];
          for (let index = 1; index < candidates.length; index += 1) {
            if (compareVersions(candidates[index].version, best.version) > 0) best = candidates[index];
          }
          setUpdateInfo({ status: 'done', latest: best.version, source: best.source, url: best.url, checkedAt: Date.now() });
        }).catch(() => {
          if (updateSeqRef.current === seq) {
            setUpdateInfo({ status: 'error', latest: '', source: null, url: '', checkedAt: Date.now() });
          }
        });
      }

      const today = todayDateString();

      function stepSelectedDate(delta) {
        const next = shiftDateString(selectedDate, delta);
        if (next > today) return;
        setSelectedDate(next);
      }

      function handleDateChange(event) {
        const value = event.target.value;
        if (!parseDateString(value)) return;
        setSelectedDate(value > today ? today : value);
      }

      const sortedSessions = useMemo(() => {
        if (!view) return [];
        const list = [...view.sessions];
        if (sessionSort === 'cost') {
          list.sort((left, right) => (right.cost - left.cost) || (right.totalTokens - left.totalTokens) || ((right.lastActiveAt ?? 0) - (left.lastActiveAt ?? 0)));
        } else if (sessionSort === 'recent') {
          list.sort((left, right) => ((right.lastActiveAt ?? 0) - (left.lastActiveAt ?? 0)) || (right.totalTokens - left.totalTokens));
        } else {
          list.sort((left, right) => (right.totalTokens - left.totalTokens) || ((right.lastActiveAt ?? 0) - (left.lastActiveAt ?? 0)));
        }
        return list;
      }, [view, sessionSort]);
      const sessionSearchTokens = useMemo(
        () => String(sessionQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean),
        [sessionQuery],
      );
      const filteredSessions = useMemo(() => {
        if (sessionSearchTokens.length === 0) return sortedSessions;
        return sortedSessions.filter((session) => {
          const modelsText = Array.isArray(session.models)
            ? session.models.map(model => [model.key, model.name, model.model, model.provider].filter(Boolean).join(' ')).join(' ')
            : '';
          const haystack = [session.title, session.id, session.workspace, session.cwd, modelsText].filter(Boolean).join('\n').toLowerCase();
          return sessionSearchTokens.every(token => haystack.includes(token));
        });
      }, [sortedSessions, sessionSearchTokens]);
      const sessionQueryText = String(sessionQuery || '').trim();

      const updated = data ? formatTime(data.generatedAt, locale, true) : '';
      const inputTokens = view ? view.totals.uncachedInputTokens + view.totals.cacheReadTokens + view.totals.cacheWriteTokens : 0;
      const cacheShare = view && inputTokens > 0 ? view.totals.cacheReadTokens / inputTokens * 100 : null;
      const rangeDays = rangeMode === 'day' ? 1 : rangeMode === '7d' ? 7 : rangeMode === '30d' ? 30 : 0;
      const expectedStart = rangeDays > 0 ? shiftDateString(selectedDate, -(rangeDays - 1)) : null;
      const startLabel = view?.period?.startDate ?? expectedStart;
      const endLabel = view?.period?.endDate ?? (rangeMode === 'all' ? null : selectedDate);
      const rangeLabel = rangeMode === 'day'
        ? (endLabel || selectedDate)
        : startLabel && endLabel
          ? (startLabel === endLabel ? startLabel : startLabel + ' → ' + endLabel)
          : t('filter.allDates');

      const rangeOptions = [
        { id: 'day', label: t('filter.day') },
        { id: '7d', label: t('filter.7d') },
        { id: '30d', label: t('filter.30d') },
        { id: 'all', label: t('filter.all') },
      ];

      const toolbar = h('section', { className: 'tl-toolbar', 'aria-label': t('filter.title'), 'data-tour': 'toolbar' },
        h('div', { className: 'tl-filterGroup' },
          h('span', { className: 'tl-filterLabel' }, t('filter.range')),
          h('div', { className: 'tl-segment', role: 'group', 'aria-label': t('filter.range') },
            ...rangeOptions.map(option => h('button', {
              key: option.id,
              type: 'button',
              className: 'tl-segBtn' + (rangeMode === option.id ? ' is-active' : ''),
              'aria-pressed': rangeMode === option.id,
              disabled: settingsOpen,
              onClick: () => setRangeMode(option.id),
            }, option.label)),
          ),
        ),
        rangeMode !== 'all'
          ? h('div', { className: 'tl-filterGroup' },
            h('span', { className: 'tl-filterLabel' }, rangeMode === 'day' ? t('filter.date') : t('filter.endDate')),
            h('div', { className: 'tl-dateNav' },
              h('button', {
                type: 'button',
                className: 'tl-iconBtn',
                onClick: () => stepSelectedDate(-1),
                disabled: settingsOpen,
                'aria-label': t('filter.prevDay'),
                title: t('filter.prevDay'),
              }, h(ChevronLeftIcon)),
              h('input', {
                type: 'date',
                className: 'tl-dateInput',
                value: selectedDate,
                max: today,
                disabled: settingsOpen,
                'aria-label': rangeMode === 'day' ? t('filter.date') : t('filter.endDate'),
                title: rangeMode === 'day' ? t('filter.date') : t('filter.endDateNote'),
                onChange: handleDateChange,
              }),
              h('button', {
                type: 'button',
                className: 'tl-iconBtn',
                onClick: () => stepSelectedDate(1),
                disabled: selectedDate >= today || settingsOpen,
                'aria-label': t('filter.nextDay'),
                title: t('filter.nextDay'),
              }, h(ChevronRightIcon)),
              h('button', {
                type: 'button',
                className: 'tl-btn tl-btnSmall',
                onClick: () => setSelectedDate(today),
                disabled: selectedDate === today || settingsOpen,
              }, t('filter.today')),
            ),
          )
          : h('div', { className: 'tl-filterGroup' },
            h('span', { className: 'tl-filterLabel' }, t('filter.allHint')),
          ),
        h('span', { className: 'tl-toolbarRange', title: rangeMode === 'all' ? t('filter.allHint') : t('filter.endDateNote') }, t('filter.rangeSummary', { range: rangeLabel })),
      );

      const displaySegment = (label, options, current, onSelect, disabled) => h('div', {
        className: 'tl-segmentWrap', role: 'group', 'aria-label': label,
      }, ...options.map(option => h('button', {
        key: option.id,
        type: 'button',
        className: 'tl-segBtn' + (current === option.id ? ' is-active' : ''),
        'aria-pressed': current === option.id,
        disabled: Boolean(disabled),
        onClick: () => onSelect(option.id),
      }, option.label)));

      const metricIcons = {
        tokens: TokensIcon,
        cost: CostIcon,
        hitRate: GaugeIcon,
        sessions: SessionsIcon,
        cacheRead: DatabaseIcon,
        requests: ActivityIcon,
        avgRequest: ScaleIcon,
        avgSession: LayersIcon,
        peak: TrendIcon,
        outputShare: OutputIcon,
        cacheSaved: SparklesIcon,
      };
      const moduleIcons = {
        trend: TrendIcon,
        detail: ListIcon,
        breakdown: LayersIcon,
        models: CubeIcon,
        sessions: SessionsIcon,
        notice: InfoIcon,
      };
      const overviewIcons = {
        metrics: GaugeIcon,
        trend: TrendIcon,
        trendShare: PieIcon,
        breakdown: LayersIcon,
        modelShare: PieIcon,
        models: CubeIcon,
        sessions: SessionsIcon,
        detail: ListIcon,
        recent: ClockIcon,
      };
      const overviewLabelKeys = {
        metrics: 'overview.metrics',
        trend: 'module.trend',
        trendShare: 'donut.trendTitle',
        breakdown: 'module.breakdown',
        modelShare: 'donut.modelTitle',
        models: 'module.models',
        sessions: 'module.sessions',
        detail: 'module.detail',
        recent: 'detail.recentSessions',
      };
      const metricUnits = display.metricUnits || METRIC_UNIT_DEFAULTS;
      const blockOrder = display.blockOrder || normalizeBlockOrder(null);
      const metricOrder = Array.isArray(display.metricOrder) ? display.metricOrder : normalizeMetricOrder(null);
      const metricUnitOptions = [
        { value: 'inherit', label: t('settings.inheritUnit', { unit: t('display.unit.' + display.unit) }) },
        ...TOKEN_UNITS.map(unit => ({ value: unit, label: t('display.unit.' + unit) })),
      ];
      const setMetricUnit = (id, unit) => updateDisplay({ metricUnits: { ...metricUnits, [id]: unit } });

      const metricSettingRow = id => {
        const Icon = metricIcons[id] || ActivityIcon;
        const on = Boolean(display.metrics[id]);
        const currentUnit = metricUnits[id] || 'inherit';
        const label = t('metric.' + id);
        return h('div', { key: id, className: 'tl-metricSetting' + (on ? ' is-on' : '') },
          h('span', { className: 'tl-metricSettingIcon', 'aria-hidden': true }, h(Icon, { size: 17 })),
          h('div', { className: 'tl-metricSettingText' },
            h('div', { className: 'tl-metricSettingName' }, label),
            h('div', { className: 'tl-metricSettingHint' }, t('metricHint.' + id)),
          ),
          h('label', { className: 'tl-metricUnitField' },
            h('span', { className: 'tl-metricUnitLabel' }, t('settings.metricUnit')),
            h('select', {
              className: 'tl-select tl-metricUnitSelect',
              value: currentUnit,
              'aria-label': t('settings.metricUnitAria', { metric: label }),
              onChange: event => setMetricUnit(id, event.target.value),
            }, ...metricUnitOptions.map(option => h('option', { key: option.value, value: option.value }, option.label))),
          ),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': on,
            'aria-label': t('settings.toggleMetricAria', { metric: label }),
            title: t('settings.toggleMetricAria', { metric: label }),
            className: 'tl-switch' + (on ? ' is-on' : ''),
            onClick: () => updateDisplay({ metrics: { ...display.metrics, [id]: !on } }),
          }, h('span', { className: 'tl-switchTrack', 'aria-hidden': true }, h('span', { className: 'tl-switchKnob' }))),
        );
      };

      const moduleOption = id => {
        const Icon = moduleIcons[id] || InfoIcon;
        const on = Boolean(display.modules[id]);
        const label = t('module.' + id);
        return h('button', {
          key: id,
          type: 'button',
          role: 'switch',
          'aria-checked': on,
          'aria-label': t('settings.toggleModuleAria', { module: label }),
          className: 'tl-moduleOption' + (on ? ' is-on' : ''),
          onClick: () => updateDisplay({ modules: { ...display.modules, [id]: !on } }),
        },
          h('span', { className: 'tl-moduleOptionIcon', 'aria-hidden': true }, h(Icon, { size: 17 })),
          h('span', { className: 'tl-moduleOptionName' }, label),
          h('span', { className: 'tl-switch' + (on ? ' is-on' : ''), 'aria-hidden': true },
            h('span', { className: 'tl-switchTrack' }, h('span', { className: 'tl-switchKnob' })),
          ),
        );
      };

      const overviewOption = id => {
        const Icon = overviewIcons[id] || GridIcon;
        const on = Boolean(display.overview[id]);
        const label = t(overviewLabelKeys[id] || ('module.' + id));
        const parent = OVERVIEW_PARENTS[id];
        const blocked = Boolean(parent && !display.modules[parent]);
        return h('button', {
          key: id,
          type: 'button',
          role: 'switch',
          'aria-checked': on,
          'aria-label': t('settings.toggleOverviewAria', { item: label }),
          className: 'tl-overviewOption' + (on ? ' is-on' : '') + (blocked ? ' is-blocked' : ''),
          onClick: () => updateDisplay({ overview: { ...display.overview, [id]: !on } }),
        },
          h('span', { className: 'tl-overviewOptionIcon', 'aria-hidden': true }, h(Icon, { size: 17 })),
          h('span', { className: 'tl-overviewOptionText' },
            h('span', { className: 'tl-overviewOptionName' }, label),
            h('span', { className: 'tl-overviewOptionHint' }, t('overviewHint.' + id)),
            blocked ? h('span', { className: 'tl-overviewOptionTag' }, t('overview.moduleOff')) : null,
          ),
          h('span', { className: 'tl-switch' + (on ? ' is-on' : ''), 'aria-hidden': true },
            h('span', { className: 'tl-switchTrack' }, h('span', { className: 'tl-switchKnob' })),
          ),
        );
      };

      const activeThemeLevelLabel = display.theme === 'glass' ? t('display.glassLevel') : (display.theme === 'liquid' ? t('display.liquidLevel') : '');
      const activeThemeLevel = display.theme === 'glass' ? (display.glassLevel || 3) : (display.liquidLevel || 3);
      const changeActiveThemeLevel = id => {
        const level = Math.max(1, Math.min(5, Math.round(Number(id) || 3)));
        updateDisplay(display.theme === 'glass' ? { glassLevel: level } : { liquidLevel: level });
      };
      const appearancePane = h('div', { className: 'tl-tabPane tl-settingsPane' },
        h('p', { className: 'tl-optionNote' }, t('settings.appearanceHint')),
        h('div', { className: 'tl-settingsPreview', 'aria-hidden': true },
          h('span', { className: 'tl-settingsPreviewDot' }),
          h('span', { className: 'tl-settingsPreviewLines' }, h('span', null), h('span', { style: { width: '62%' } })),
          h('span', { className: 'tl-settingsPreviewPill' }),
        ),
        h('div', { className: 'tl-optionGrid' },
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.theme')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.theme'), THEME_OPTIONS.map(id => ({ id, label: t('display.theme.' + id) })), display.theme || 'default', theme => updateDisplay({ theme })),
            ),
          ),
          activeThemeLevelLabel ? h('div', { className: 'tl-optionRow tl-levelRow' },
            h('span', { className: 'tl-optionLabel' }, activeThemeLevelLabel),
            h('div', { className: 'tl-optionControl' },
              displaySegment(activeThemeLevelLabel, ['1', '2', '3', '4', '5'].map(id => ({ id, label: id })), String(activeThemeLevel), changeActiveThemeLevel),
              h('span', { className: 'tl-levelHint' }, t('display.transparencyHint')),
            ),
          ) : null,
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.bgStyle')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.bgStyle'), BG_STYLE_OPTIONS.map(id => ({ id, label: t('display.bgStyle.' + id) })), display.bgStyle || 'theme', bgStyle => updateDisplay({ bgStyle })),
            ),
          ),
          display.bgStyle === 'media' ? h(React.Fragment, null,
            h('div', { key: 'bgMediaFileRow', className: 'tl-optionRow' },
              h('span', { className: 'tl-optionLabel' }, t('display.bgMediaFile')),
              h('div', { className: 'tl-optionControl' },
                h('label', { className: 'tl-btn tl-btnSmall tl-mediaPick' },
                  t('display.bgMediaPick'),
                  h('input', { type: 'file', accept: 'image/*,video/*', className: 'tl-mediaFileInput', onChange: handleBgMediaFile }),
                ),
                h('button', { type: 'button', className: 'tl-btn tl-btnSmall', onClick: clearBgMedia }, t('display.bgMediaClear')),
                (display.bgMediaId || display.bgMediaUrl) ? h('span', { className: 'tl-mediaName' }, display.bgMediaId ? (display.bgMediaName || t('display.bgMediaLocal')) : t('display.bgMediaLinked')) : null,
              ),
            ),
            h('div', { key: 'bgMediaUrlRow', className: 'tl-optionRow' },
              h('span', { className: 'tl-optionLabel' }, t('display.bgMediaUrl')),
              h('div', { className: 'tl-optionControl' },
                h('input', {
                  type: 'text',
                  className: 'tl-input tl-mediaUrlInput',
                  value: display.bgMediaUrl || '',
                  placeholder: t('display.bgMediaUrlPlaceholder'),
                  'aria-label': t('display.bgMediaUrl'),
                  spellCheck: false,
                  onChange: handleBgMediaUrlChange,
                }),
              ),
            ),
            h('div', { key: 'bgMediaKindRow', className: 'tl-optionRow' },
              h('span', { className: 'tl-optionLabel' }, t('display.bgMediaKind')),
              h('div', { className: 'tl-optionControl' },
                displaySegment(t('display.bgMediaKind'), BG_MEDIA_KINDS.map(id => ({ id, label: t('display.bgMediaKind.' + id) })), display.bgMediaKind || 'image', bgMediaKind => updateDisplay({ bgMediaKind })),
              ),
            ),
            h('div', { key: 'bgMediaFitRow', className: 'tl-optionRow' },
              h('span', { className: 'tl-optionLabel' }, t('display.bgMediaFit')),
              h('div', { className: 'tl-optionControl' },
                displaySegment(t('display.bgMediaFit'), BG_MEDIA_FITS.map(id => ({ id, label: t('display.bgMediaFit.' + id) })), display.bgMediaFit || 'cover', bgMediaFit => updateDisplay({ bgMediaFit })),
              ),
            ),
          ) : null,
          display.bgStyle !== 'media' ? h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.bgColors')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.bgColors'), BG_COLOR_MODES.map(id => ({ id, label: t('display.bgColors.' + id) })), display.bgColors || 'theme', bgColors => updateDisplay({ bgColors })),
            ),
          ) : null,
          (display.bgColors || 'theme') === 'custom' && display.bgStyle !== 'media'
            ? h(React.Fragment, null,
              h('div', { key: 'bgPrimaryRow', className: 'tl-optionRow' },
                h('span', { className: 'tl-optionLabel' }, t('display.bgPrimary')),
                h('div', { className: 'tl-optionControl' },
                  h('input', {
                    type: 'color',
                    className: 'tl-colorInput',
                    value: display.bgPrimary || BG_DEFAULTS.bgPrimary,
                    'aria-label': t('display.bgPrimary'),
                    onChange: event => updateDisplay({ bgPrimary: event.target.value }),
                  }),
                  h('span', { className: 'tl-colorValue' }, String(display.bgPrimary || BG_DEFAULTS.bgPrimary).toUpperCase()),
                ),
              ),
              h('div', { key: 'bgSecondaryRow', className: 'tl-optionRow' },
                h('span', { className: 'tl-optionLabel' }, t('display.bgSecondary')),
                h('div', { className: 'tl-optionControl' },
                  h('input', {
                    type: 'color',
                    className: 'tl-colorInput',
                    value: display.bgSecondary || BG_DEFAULTS.bgSecondary,
                    'aria-label': t('display.bgSecondary'),
                    onChange: event => updateDisplay({ bgSecondary: event.target.value }),
                  }),
                  h('span', { className: 'tl-colorValue' }, String(display.bgSecondary || BG_DEFAULTS.bgSecondary).toUpperCase()),
                ),
              ),
            )
            : null,
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.bgIntensity')),
            h('div', { className: 'tl-optionControl tl-rangeControl' },
              h('input', {
                type: 'range',
                className: 'tl-rangeInput',
                min: 0,
                max: 100,
                step: 5,
                value: display.bgIntensity ?? BG_DEFAULTS.bgIntensity,
                'aria-label': t('display.bgIntensity'),
                onChange: event => updateDisplay({ bgIntensity: Number(event.target.value) }),
              }),
              h('span', { className: 'tl-rangeValue' }, String(display.bgIntensity ?? BG_DEFAULTS.bgIntensity) + '%'),
            ),
          ),
          h('div', { className: 'tl-bgFooter' },
            h('p', { className: 'tl-bgHint' }, t('settings.bgHint')),
            h('button', {
              type: 'button',
              className: 'tl-btn tl-btnSmall',
              onClick: resetBgBackdrop,
            }, h(RefreshIcon, { size: 13 }), t('display.bgReset')),
          ),
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.accent')),
            h('div', { className: 'tl-optionControl' },
              ...Object.entries(ACCENT_TOKENS).map(([id, token]) => h('button', {
                key: id,
                type: 'button',
                className: 'tl-swatch' + (display.accent === id ? ' is-active' : ''),
                'aria-pressed': display.accent === id,
                style: { '--tl-swatch': 'var(' + token + ')' },
                onClick: () => updateDisplay({ accent: id }),
              },
                h('span', { className: 'tl-swatchDot', 'aria-hidden': true }),
                h('span', null, t('display.accent.' + id)),
              )),
            ),
          ),
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.density')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.density'), [
                { id: 'comfortable', label: t('display.density.comfortable') },
                { id: 'compact', label: t('display.density.compact') },
              ], display.density, density => updateDisplay({ density })),
            ),
          ),
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.width')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.width'), [
                { id: 'standard', label: t('display.width.standard') },
                { id: 'wide', label: t('display.width.wide') },
              ], display.width, width => updateDisplay({ width })),
            ),
          ),
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.motion')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.motion'), MOTION_OPTIONS.map(id => ({ id, label: t('display.motion.' + id) })), display.motion, motion => updateDisplay({ motion })),
              h('span', { className: 'tl-optionNote' }, t('display.motionHint')),
            ),
          ),
        ),
      );

      const unitsPane = h('div', { className: 'tl-tabPane tl-settingsPane' },
        h('p', { className: 'tl-optionNote' }, t('settings.unitsHint')),
        h('div', { className: 'tl-optionGrid' },
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.unit')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.unit'), TOKEN_UNITS.map(id => ({ id, label: t('display.unit.' + id) })), display.unit, unit => updateDisplay({ unit })),
              h('span', { className: 'tl-optionNote' }, t('display.unitHint')),
            ),
          ),
          h('div', { className: 'tl-optionRow' },
            h('span', { className: 'tl-optionLabel' }, t('display.decimals')),
            h('div', { className: 'tl-optionControl' },
              displaySegment(t('display.decimals'), DECIMAL_OPTIONS.map(id => ({ id, label: t('display.decimals.' + id) })), display.decimals, decimals => updateDisplay({ decimals }), display.unit === 'raw'),
              display.unit === 'raw' ? h('span', { className: 'tl-optionNote' }, t('display.decimalsRaw')) : null,
            ),
          ),
        ),
        h('div', { className: 'tl-settingsCallout' },
          h('span', { className: 'tl-settingsCalloutIcon', 'aria-hidden': true }, h(GaugeIcon, { size: 17 })),
          h('div', { className: 'tl-settingsCalloutText' },
            h('strong', null, t('settings.perMetricTitle')),
            h('span', null, t('settings.unitsCallout')),
          ),
          h('button', { type: 'button', className: 'tl-btn tl-btnSmall', onClick: () => setSettingsTab('metrics') },
            t('settings.goMetrics'), h(ChevronRightIcon, { size: 13 })),
        ),
      );

      const metricsPane = h('div', { className: 'tl-tabPane tl-settingsPane' },
        h('div', { className: 'tl-paneHead' },
          h('p', { className: 'tl-optionNote' }, t('settings.metricsHint')),
          h('button', {
            type: 'button',
            className: 'tl-btn tl-btnSmall',
            onClick: () => updateDisplay({ metrics: { ...METRIC_DEFAULTS }, metricUnits: { ...METRIC_UNIT_DEFAULTS }, metricOrder: [...METRIC_ORDER_DEFAULTS] }),
          }, h(RefreshIcon, { size: 13 }), t('settings.resetDefaults')),
        ),
        h('div', { className: 'tl-metricSettingList' }, ...metricOrder.map(metricSettingRow)),
      );

      const overviewPane = h('div', { className: 'tl-tabPane tl-settingsPane' },
        h('div', { className: 'tl-paneHead' },
          h('p', { className: 'tl-optionNote' }, t('settings.overviewHint')),
          h('button', {
            type: 'button',
            className: 'tl-btn tl-btnSmall',
            onClick: () => updateDisplay({ overview: { ...OVERVIEW_DEFAULTS }, blockOrder: { ...blockOrder, overview: [...BLOCK_ORDER_DEFAULTS.overview] } }),
          }, h(RefreshIcon, { size: 13 }), t('settings.resetDefaults')),
        ),
        h('div', { className: 'tl-overviewGrid' }, ...Object.keys(OVERVIEW_DEFAULTS).map(overviewOption)),
      );

      const sectionsPane = h('div', { className: 'tl-tabPane tl-settingsPane' },
        h('div', { className: 'tl-paneHead' },
          h('p', { className: 'tl-optionNote' }, t('settings.sectionsHint')),
          h('button', {
            type: 'button',
            className: 'tl-btn tl-btnSmall',
            onClick: () => updateDisplay({ modules: { ...MODULE_DEFAULTS } }),
          }, h(RefreshIcon, { size: 13 }), t('settings.resetDefaults')),
        ),
        h('div', { className: 'tl-moduleGrid' }, ...Object.keys(MODULE_DEFAULTS).map(moduleOption)),
      );

      const updateAvailable = updateInfo.status === 'done' && compareVersions(updateInfo.latest, PLUGIN_VERSION) > 0;
      const updateSourceLabel = updateInfo.source === 'github' ? 'GitHub' : 'npm';
      const updateAvailableTitle = t('update.availableTitle', { version: updateInfo.latest, source: updateSourceLabel });
      const versionWidget = h('div', {
        className: 'tl-versionBox' + (updateAvailable ? ' has-update' : '') + (updateInfo.status === 'checking' ? ' is-checking' : ''),
        'data-tour': 'version',
      },
        h('span', { className: 'tl-versionTag', title: t('update.currentTitle', { version: PLUGIN_VERSION }) }, 'v' + PLUGIN_VERSION),
        updateAvailable ? h('a', {
          className: 'tl-updateAvailable',
          href: updateInfo.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: updateAvailableTitle,
          'aria-label': updateAvailableTitle,
        }, h(ArrowUpIcon, { size: 12 }), h('span', { className: 'tl-updateVersion' }, 'v' + updateInfo.latest)) : null,
        updateInfo.status === 'done' && !updateAvailable ? h('span', { className: 'tl-updateStatus is-ok' }, t('update.upToDate')) : null,
        updateInfo.status === 'error' ? h('span', { className: 'tl-updateStatus is-error', title: t('update.errorHint') }, t('update.error')) : null,
        h('button', {
          type: 'button',
          className: 'tl-updateCheck',
          onClick: () => checkForUpdates(),
          disabled: updateInfo.status === 'checking',
          'aria-label': updateInfo.status === 'checking' ? t('update.checking') : t('update.check'),
          'aria-busy': updateInfo.status === 'checking' ? 'true' : undefined,
          title: updateInfo.status === 'checking' ? t('update.checking') : t('update.checkTitle'),
        },
          updateInfo.status === 'checking' ? h('span', { className: 'tl-spinner tl-inlineSpinner', 'aria-hidden': true }) : h(RefreshIcon, { size: 12 }),
          h('span', null, updateInfo.status === 'checking' ? t('update.checking') : t('update.check')),
        ),
      );
      const header = h('header', { className: 'tl-header' },
        h('div', null,
          h('div', { className: 'tl-eyebrow' },
            h('span', { className: 'tl-eyebrowDot', 'aria-hidden': true }),
            h('span', null, t('page.eyebrow')),
          ),
          h('h1', { className: 'tl-title' }, t('page.title')),
          h('p', { className: 'tl-subtitle' }, t('page.subtitle')),
        ),
        h('div', { className: 'tl-headerActions' },
          updated ? h('span', { className: 'tl-updated', title: t('page.autoRefresh') }, t('page.updatedAuto', { time: updated })) : null,
          versionWidget,
          h('button', {
            type: 'button',
            className: 'tl-btn tl-sponsorBtn',
            'aria-haspopup': 'dialog',
            'aria-expanded': sponsorOpen,
            'aria-controls': 'tl-sponsor-dialog',
            title: t('sponsor.open'),
            onClick: () => setSponsorOpen(open => !open),
          }, h(HeartIcon, { size: 14 }), t('sponsor.open')),
          h('button', {
            type: 'button',
            ref: settingsButtonRef,
            className: 'tl-btn' + (settingsOpen ? ' is-brand' : ''),
            'data-tour': 'settings',
            'aria-expanded': settingsOpen,
            'aria-controls': 'tl-settings-panel',
            disabled: !view,
            onClick: () => {
              setSettingsOpen(open => !open);
              setConfirmReset(false);
            },
            title: t('settings.open'),
          },
            h(GearIcon, { size: 15 }),
            t('settings.open'),
          ),
          h('button', {
            type: 'button',
            className: 'tl-btn',
            onClick: () => { if (runRef.current) runRef.current(true); },
            disabled: refreshing || initialLoading,
            title: t('page.refresh'),
          },
            h(RefreshIcon, { size: 14 }),
            refreshing ? t('page.refreshing') : t('page.refresh'),
          ),
          h('button', {
            type: 'button',
            ref: tourHelpRef,
            className: 'tl-iconBtn tl-helpBtn',
            'data-tour': 'help',
            'aria-label': t('tour.help'),
            title: t('tour.help'),
            onClick: () => { if (tourStep >= 0) finishTour(); else startTour(); },
          }, h(HelpIcon, { size: 15 })),
        ),
      );

      let content;
      let settingsPanel = null;

      if (!view && (initialLoading || refreshing)) {
        content = h('div', { className: 'tl-state', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'tl-spinner', 'aria-hidden': true }),
          h('p', { className: 'tl-stateText' }, t('page.loading')),
        );
      } else if (error && !view) {
        content = h('div', { className: 'tl-state', role: 'alert' },
          h('p', { className: 'tl-stateTitle' }, t('page.errorTitle')),
          h('p', { className: 'tl-stateText' }, t('page.errorHint')),
          error ? h('p', { className: 'tl-stateDetail' }, error) : null,
          h('button', {
            type: 'button',
            className: 'tl-btn is-brand',
            disabled: refreshing,
            onClick: () => { if (runRef.current) runRef.current(true); },
          }, refreshing ? t('page.refreshing') : t('page.retry')),
        );
      } else if (view) {
        const categories = [
          { key: 'uncached', label: t('category.uncached'), tokens: view.totals.uncachedInputTokens, cost: view.categoryCosts.uncached, dot: 'is-brand' },
          { key: 'cacheRead', label: t('category.cacheRead'), tokens: view.totals.cacheReadTokens, cost: view.categoryCosts.cacheRead, dot: 'is-success' },
          { key: 'cacheWrite', label: t('category.cacheWrite'), tokens: view.totals.cacheWriteTokens, cost: view.categoryCosts.cacheWrite, dot: 'is-warn' },
          { key: 'output', label: t('category.output'), tokens: view.totals.outputTokens, cost: view.categoryCosts.output, dot: 'is-idle' },
        ];
        const totalAll = view.totals.totalTokens;

        const tokenUnit = t('table.tokens');
        const unpricedPercent = totalAll > 0 ? formatPercent(view.unpricedTokens, totalAll) : '—';
        const costHint = view.models.length === 0
          ? t('stats.costHintNoUsage')
          : view.pricedModels === 0
            ? t('stats.costHintNone')
            : view.unpricedModels > 0
              ? t('stats.costHintPartial', {
                priced: view.pricedModels,
                total: view.models.length,
                percent: unpricedPercent,
              })
              : t('stats.costHint', { priced: view.pricedModels, total: view.models.length });

        const cacheReadTokens = view.totals.cacheReadTokens;
        const cacheHitText = cacheShare === null ? '—' : formatPercent(cacheReadTokens, inputTokens);
        const avgPerRequest = view.totals.requests > 0 ? totalAll / view.totals.requests : null;
        const avgPerSession = view.totals.sessionCount > 0 ? totalAll / view.totals.sessionCount : null;
        const peakPoint = view.series.reduce((best, point) => point.tokens > (best ? best.tokens : 0) ? point : best, null);
        const peakLabel = peakPoint
          ? (view.period.seriesKind === 'hour'
            ? (peakPoint.label || String(peakPoint.key).padStart(2, '0') + ':00')
            : peakPoint.key)
          : '';
        const statCards = [];
        if (display.metrics.tokens) {
          statCards.push({
            key: 'm-tokens',
            metricId: 'tokens',
            label: t('stats.tokens'),
            value: formatTokensFor('tokens', totalAll),
            title: formatInteger(totalAll) + ' ' + tokenUnit,
            hint: t('stats.tokensHint', {
              input: formatTokensFor('tokens', inputTokens),
              output: formatTokensFor('tokens', view.totals.outputTokens),
            }),
            icon: TokensIcon,
            tone: 'brand',
          });
        }
        if (display.metrics.cost) {
          statCards.push({
            key: 'm-cost',
            metricId: 'cost',
            label: t('stats.cost'),
            value: view.pricedModels > 0 ? formatCost(view.totalCost) : '—',
            title: view.pricedModels > 0 ? formatCost(view.totalCost) : undefined,
            hint: costHint,
            icon: CostIcon,
            accent: true,
          });
        }
        if (display.metrics.hitRate) {
          statCards.push({
            key: 'm-hit',
            metricId: 'hitRate',
            label: t('stats.hitRate'),
            value: cacheHitText,
            title: cacheShare === null
              ? t('stats.hitHintEmpty')
              : t('stats.hitHint', { read: formatInteger(cacheReadTokens), input: formatInteger(inputTokens) }),
            hint: cacheShare === null
              ? t('stats.hitHintEmpty')
              : t('stats.hitHint', { read: formatTokensFor('hitRate', cacheReadTokens), input: formatTokensFor('hitRate', inputTokens) }),
            icon: GaugeIcon,
            tone: 'brand',
            ...(cacheShare === null ? {} : { progress: Math.max(0, Math.min(100, cacheShare)) }),
          });
        }
        if (display.metrics.sessions) {
          statCards.push({
            key: 'm-sessions',
            metricId: 'sessions',
            label: t('stats.sessions'),
            value: formatInteger(view.totals.sessionCount),
            hint: t('stats.sessionsHint', {
              requests: formatInteger(view.totals.requests),
              modelCount: formatInteger(view.totals.modelCount),
            }),
            icon: SessionsIcon,
            tone: 'success',
          });
        }
        if (display.metrics.cacheRead) {
          statCards.push({
            key: 'm-cacheRead',
            metricId: 'cacheRead',
            label: t('stats.cacheRead'),
            value: formatTokensFor('cacheRead', cacheReadTokens),
            title: formatInteger(cacheReadTokens) + ' ' + tokenUnit,
            hint: t('stats.cacheReadHint', { input: formatTokensFor('cacheRead', inputTokens) }),
            icon: DatabaseIcon,
            tone: 'success',
          });
        }
        if (display.metrics.requests) {
          statCards.push({
            key: 'm-requests',
            metricId: 'requests',
            label: t('stats.requests'),
            value: formatInteger(view.totals.requests),
            hint: t('stats.requestsHint', { avg: avgPerRequest === null ? '—' : formatTokensFor('requests', avgPerRequest) }),
            icon: ActivityIcon,
            tone: 'success',
          });
        }
        if (display.metrics.avgRequest) {
          statCards.push({
            key: 'm-avgRequest',
            metricId: 'avgRequest',
            label: t('stats.avgRequest'),
            value: avgPerRequest === null ? '—' : formatTokensFor('avgRequest', avgPerRequest),
            title: avgPerRequest === null ? undefined : formatInteger(Math.round(avgPerRequest)) + ' ' + tokenUnit,
            hint: t('stats.avgRequestHint', { requests: formatInteger(view.totals.requests) }),
            icon: ScaleIcon,
            tone: 'brand',
          });
        }
        if (display.metrics.avgSession) {
          statCards.push({
            key: 'm-avgSession',
            metricId: 'avgSession',
            label: t('stats.avgSession'),
            value: avgPerSession === null ? '—' : formatTokensFor('avgSession', avgPerSession),
            title: avgPerSession === null ? undefined : formatInteger(Math.round(avgPerSession)) + ' ' + tokenUnit,
            hint: t('stats.avgSessionHint', { sessions: formatInteger(view.totals.sessionCount) }),
            icon: LayersIcon,
            tone: 'brand',
          });
        }
        if (display.metrics.peak) {
          statCards.push({
            key: 'm-peak',
            metricId: 'peak',
            label: t('stats.peak'),
            value: peakPoint ? formatTokensFor('peak', peakPoint.tokens) : '—',
            title: peakPoint ? formatInteger(peakPoint.tokens) + ' ' + tokenUnit : undefined,
            hint: peakPoint
              ? t(view.period.seriesKind === 'hour' ? 'stats.peakHintHour' : 'stats.peakHintDay', { label: peakLabel })
              : t('stats.peakHintEmpty'),
            icon: TrendIcon,
            tone: 'brand',
          });
        }
        if (display.metrics.outputShare) {
          statCards.push({
            key: 'm-outputShare',
            metricId: 'outputShare',
            label: t('stats.outputShare'),
            value: totalAll > 0 ? formatPercent(view.totals.outputTokens, totalAll) : '—',
            hint: totalAll > 0
              ? t('stats.outputShareHint', { output: formatTokensFor('outputShare', view.totals.outputTokens) })
              : t('stats.outputShareHintEmpty'),
            icon: OutputIcon,
            tone: 'warn',
          });
        }
        if (display.metrics.cacheSaved) {
          statCards.push({
            key: 'm-cacheSaved',
            metricId: 'cacheSaved',
            label: t('stats.cacheSaved'),
            value: view.pricedModels > 0 ? formatCost(view.cacheSavings) : '—',
            title: view.pricedModels > 0 ? formatCost(view.cacheSavings) : undefined,
            hint: view.pricedModels > 0 ? t('stats.cacheSavedHint') : t('stats.cacheSavedHintNone'),
            icon: SparklesIcon,
            tone: 'success',
          });
        }
        const setMetricOrder = nextOrder => updateDisplay({ metricOrder: nextOrder });
        const moveMetricTo = (sourceId, targetId, placeAfter) => {
          const current = [...metricOrder];
          if (sourceId === targetId || !current.includes(sourceId) || !current.includes(targetId)) return;
          const without = current.filter(id => id !== sourceId);
          const targetIndex = without.indexOf(targetId);
          if (targetIndex < 0) return;
          without.splice(targetIndex + (placeAfter ? 1 : 0), 0, sourceId);
          setMetricOrder(without);
        };
        const moveMetricByStep = (metricId, step, visibleIds = []) => {
          const current = [...metricOrder];
          const visible = visibleIds.filter(id => current.includes(id));
          const index = visible.indexOf(metricId);
          const nextIndex = index + step;
          if (index < 0 || nextIndex < 0 || nextIndex >= visible.length) return;
          const reordered = [...visible];
          reordered[index] = visible[nextIndex];
          reordered[nextIndex] = metricId;
          const visibleSet = new Set(visibleIds);
          const slots = [];
          current.forEach((id, i) => { if (visibleSet.has(id)) slots.push(i); });
          const next = [...current];
          slots.forEach((slot, k) => { next[slot] = reordered[k]; });
          setMetricOrder(next);
        };
        const metricPlaceAfter = event => {
          const el = event && event.currentTarget;
          const rect = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
          return Boolean(rect && typeof event.clientX === 'number' && event.clientX > rect.left + rect.width / 2);
        };
        const handleMetricDragStart = (event, metricId) => {
          setDragMetricId(metricId);
          setDragOverMetric(null);
          if (!event) return;
          if (typeof event.stopPropagation === 'function') event.stopPropagation();
          if (event.dataTransfer) {
            try {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', 'metric:' + metricId);
              const handleEl = event.currentTarget;
              const itemEl = handleEl && typeof handleEl.closest === 'function' ? handleEl.closest('.tl-metricItem') : null;
              if (itemEl && typeof event.dataTransfer.setDragImage === 'function') {
                const rect = typeof itemEl.getBoundingClientRect === 'function' ? itemEl.getBoundingClientRect() : null;
                event.dataTransfer.setDragImage(itemEl, rect ? Math.round(rect.width / 2) : 24, 14);
              }
            } catch {}
          }
        };
        const handleMetricDragOver = (event, metricId) => {
          if (!dragMetricId || dragMetricId === metricId) return;
          if (event) {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            if (event.dataTransfer) {
              try { event.dataTransfer.dropEffect = 'move'; } catch {}
            }
          }
          const placeAfter = metricPlaceAfter(event);
          setDragOverMetric(prev => (prev && prev.id === metricId && prev.placeAfter === placeAfter) ? prev : { id: metricId, placeAfter });
        };
        const handleMetricDrop = (event, targetId) => {
          if (event && typeof event.preventDefault === 'function') event.preventDefault();
          let sourceId = dragMetricId;
          if (!sourceId && event && event.dataTransfer && typeof event.dataTransfer.getData === 'function') {
            try {
              const raw = event.dataTransfer.getData('text/plain');
              sourceId = raw && raw.startsWith('metric:') ? raw.slice(7) : raw;
            } catch {}
          }
          const placeAfter = metricPlaceAfter(event);
          setDragMetricId(null);
          setDragOverMetric(null);
          if (sourceId && sourceId !== targetId) moveMetricTo(sourceId, targetId, placeAfter);
        };
        const handleMetricDragEnd = () => {
          setDragMetricId(null);
          setDragOverMetric(null);
        };
        const orderedStatCards = metricOrder.map(id => statCards.find(card => card.metricId === id)).filter(Boolean);
        const visibleMetricIds = orderedStatCards.map(card => card.metricId);
        const metricsReorderable = orderedStatCards.length > 1;
        const stats = statCards.length > 0
          ? h('section', { className: 'tl-stats', 'aria-label': t('section.stats') },
            ...orderedStatCards.map((card, index) => {
              const cardEl = h(StatCard, {
                key: card.metricId,
                ...card,
                index,
                icon: h(card.icon),
                openLabel: t('detail.open'),
                openTitle: t('detail.openTitle', { label: card.label }),
                onClick: () => openMetricDetail(card.metricId),
              });
              if (!metricsReorderable) return cardEl;
              const isDragging = dragMetricId === card.metricId;
              const over = dragOverMetric && dragOverMetric.id === card.metricId ? dragOverMetric : null;
              return h('div', {
                key: card.metricId,
                className: 'tl-metricItem' + (isDragging ? ' is-dragging' : '') + (over ? (over.placeAfter ? ' is-drag-over-after' : ' is-drag-over-before') : ''),
                'data-metric-id': card.metricId,
                onDragOver: event => handleMetricDragOver(event, card.metricId),
                onDragEnter: event => handleMetricDragOver(event, card.metricId),
                onDrop: event => handleMetricDrop(event, card.metricId),
              },
                h('div', {
                  className: 'tl-metricHandle',
                  draggable: true,
                  role: 'button',
                  tabIndex: 0,
                  title: t('metricDrag.dragHint'),
                  'aria-label': t('metricDrag.aria', { metric: card.label }),
                  onDragStart: event => handleMetricDragStart(event, card.metricId),
                  onDragEnd: handleMetricDragEnd,
                  onKeyDown: event => {
                    const step = (event.key === 'ArrowLeft' || event.key === 'ArrowUp') ? -1
                      : (event.key === 'ArrowRight' || event.key === 'ArrowDown') ? 1 : 0;
                    if (!step) return;
                    if (typeof event.preventDefault === 'function') event.preventDefault();
                    moveMetricByStep(card.metricId, step, visibleMetricIds);
                  },
                }, h('span', { className: 'tl-metricGrip', 'aria-hidden': true })),
                cardEl,
              );
            }),
          )
          : null;

        const banners = [];
        if (error) {
          banners.push(h('div', { key: 'refresh-error', className: 'tl-banner is-error', role: 'status' },
            h('span', null, t('page.refreshError')),
            h('span', { className: 'tl-bannerSpacer' }),
            h('button', {
              type: 'button',
              className: 'tl-btn',
              disabled: refreshing,
              onClick: () => { if (runRef.current) runRef.current(true); },
            }, refreshing ? t('page.refreshing') : t('page.retry')),
          ));
        }
        if (view.unpricedModels > 0) {
          banners.push(h('div', { key: 'unpriced', className: 'tl-banner is-warn', role: 'status' },
            h('span', null, t('warning.partialCost', {
              count: view.unpricedModels,
              tokens: formatTokens(view.unpricedTokens),
              percent: unpricedPercent,
            })),
          ));
        }
        if (view.skipped.length > 0) {
          banners.push(h('div', { key: 'skipped', className: 'tl-banner is-warn', role: 'status' },
            h('span', null, t('warning.skipped', { count: view.skipped.length })),
          ));
        }
        if (storageWarning) {
          banners.push(h('div', { key: 'storage', className: 'tl-banner is-error', role: 'alert' },
            h('span', null, t('pricing.storageError')),
          ));
        }
        if (displayStorageWarning) {
          banners.push(h('div', { key: 'display-storage', className: 'tl-banner is-error', role: 'alert' },
            h('span', null, t('display.storageError')),
          ));
        }
        const referenceNotice = view.referenceApproxModels > 0 && display.modules.notice
          ? h('div', { className: 'tl-banner is-warn tl-bannerDismissible', role: 'note' },
            h('span', { className: 'tl-bannerIcon', 'aria-hidden': true }, h(InfoIcon, { size: 15 })),
            h('span', { className: 'tl-bannerText' }, t('warning.referenceApprox', { count: view.referenceApproxModels })),
            h('button', {
              type: 'button',
              className: 'tl-iconBtn tl-bannerClose',
              'aria-label': t('warning.dismiss'),
              title: t('warning.dismiss'),
              onClick: () => updateDisplay({ modules: { ...display.modules, notice: false } }),
            }, h(CloseIcon, { size: 13 })),
          )
          : null;

        const chart = h(SpendChart, {
          series: view.series,
          period: view.period,
          metric: chartMetric,
          onMetricChange: setChartMetric,
          t,
          locale,
          formatTokens,
          unit: display.unit,
        });

        const orderedSeries = detailOrder === 'desc' ? [...view.series].reverse() : view.series;
        const detailTable = h('section', { className: 'tl-card', 'aria-label': t('section.detail') },
          h('div', { className: 'tl-cardHead' },
            h('div', null,
              h('h2', { className: 'tl-cardTitle' }, t('section.detail')),
              h('p', { className: 'tl-cardHint' }, t('section.detailHint')),
            ),
            h('div', { className: 'tl-headActions' },
              h('div', { className: 'tl-segment', role: 'group', 'aria-label': t('detail.order') },
                h('button', {
                  type: 'button',
                  className: 'tl-segBtn' + (detailOrder === 'desc' ? ' is-active' : ''),
                  'aria-pressed': detailOrder === 'desc',
                  title: t('detail.desc'),
                  onClick: () => setDetailOrder('desc'),
                }, t('detail.desc')),
                h('button', {
                  type: 'button',
                  className: 'tl-segBtn' + (detailOrder === 'asc' ? ' is-active' : ''),
                  'aria-pressed': detailOrder === 'asc',
                  title: t('detail.asc'),
                  onClick: () => setDetailOrder('asc'),
                }, t('detail.asc')),
              ),
              h('span', { className: 'tl-chip' }, formatInteger(view.series.length)),
            ),
          ),
          h('div', { className: 'tl-tableWrap tl-detailWrap' },
            h('table', { className: 'tl-table tl-detailTable', 'aria-label': t('section.detail') },
              h('thead', null, h('tr', null,
                h('th', { scope: 'col' }, t('table.time')),
                h(Th, { label: t('table.tokens'), num: true }),
                h(Th, { label: t('table.requests'), num: true }),
                h(Th, { label: t('table.avgPerRequest'), num: true }),
                h(Th, { label: t('table.share'), num: true }),
              )),
              h('tbody', null,
                totalAll === 0 || view.series.length === 0
                  ? h('tr', null, h('td', { className: 'tl-emptyRow', colSpan: 5 }, t('table.emptyDetail')))
                  : orderedSeries.map((point, index) => {
                    const label = view.period.seriesKind === 'hour'
                      ? (point.label || String(point.key).padStart(2, '0') + ':00')
                      : (point.key || point.label);
                    const avg = point.requests > 0 ? point.tokens / point.requests : null;
                    const share = totalAll > 0 ? point.tokens / totalAll * 100 : 0;
                    return h('tr', { key: point.key || 'point-' + index },
                      h('td', { className: 'tl-strong' }, label),
                      h('td', { className: 'tl-num', title: formatInteger(point.tokens) }, formatSectionTokens(point.tokens)),
                      h('td', { className: 'tl-num' }, formatInteger(point.requests)),
                      h('td', { className: 'tl-num', title: avg === null ? undefined : formatInteger(Math.round(avg)) + ' ' + tokenUnit }, avg === null ? '—' : formatSectionTokens(avg)),
                      h('td', { className: 'tl-num' },
                        h('div', { className: 'tl-shareCell' },
                          h('span', { className: 'tl-miniTrack', 'aria-hidden': true },
                            h('span', { style: { width: Math.max(0, Math.min(100, share)) + '%' } }),
                          ),
                          h('span', null, formatPercent(point.tokens, totalAll)),
                        ),
                      ),
                    );
                  }),
              ),
            ),
          ),
        );

        const breakdownDonutColors = {
          uncached: 'var(--tl-accent)',
          cacheRead: 'var(--dsw-alias-state-success-primary)',
          cacheWrite: 'var(--dsw-alias-state-warn-primary)',
          output: 'var(--dsw-alias-state-idle-primary)',
        };
        const breakdownView = BREAKDOWN_VIEW_OPTIONS.includes(display.breakdownView) ? display.breakdownView : 'bars';
        const breakdownSegments = categories.map(category => ({
          key: category.key,
          label: category.label,
          value: category.tokens,
          color: breakdownDonutColors[category.key] || 'var(--dsw-alias-label-secondary)',
          sub: view.pricedModels > 0 ? t('breakdown.categoryCost', { cost: formatCost(category.cost) }) : null,
          exactTitle: formatInteger(category.tokens) + ' ' + tokenUnit,
        }));
        const breakdown = h('section', { className: 'tl-card', 'aria-label': t('section.breakdown') },
          h('div', { className: 'tl-cardHead' },
            h('div', null,
              h('h2', { className: 'tl-cardTitle' }, t('section.breakdown')),
              h('p', { className: 'tl-cardHint' }, t('section.breakdownHint')),
            ),
            h('div', { className: 'tl-headActions' },
              displaySegment(t('breakdown.view'), BREAKDOWN_VIEW_OPTIONS.map(id => ({ id, label: t('breakdown.view.' + id) })), breakdownView, breakdownViewId => updateDisplay({ breakdownView: breakdownViewId })),
              h('span', { className: 'tl-chip', title: formatInteger(totalAll) + ' ' + tokenUnit }, t('stats.tokens') + ' ' + formatSectionTokens(totalAll)),
            ),
          ),
          breakdownView === 'donut'
            ? h('div', { className: 'tl-breakdownDonut' },
              totalAll > 0
                ? h(DonutChart, {
                  segments: breakdownSegments,
                  total: totalAll,
                  centerLabel: t('stats.tokens'),
                  formatValue: formatSectionTokens,
                  formatShare: value => formatPercent(value, totalAll),
                  t,
                  ariaLabel: t('section.breakdown') + ' · ' + formatSectionTokens(totalAll),
                })
                : h('div', { className: 'tl-donutEmpty' }, h(LayersIcon, { size: 26 }), h('span', null, t('donut.empty'))),
              totalAll > 0
                ? h('div', { className: 'tl-donutNotes' },
                  h('span', { className: 'tl-donutNote' },
                    h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                    t('breakdown.totalCostNote', { cost: view.pricedModels > 0 ? formatCost(view.totalCost) : '—' }),
                  ),
                  h('span', { className: 'tl-donutNote' }, t('breakdown.pricedNote', { priced: formatInteger(view.pricedModels), total: formatInteger(view.models.length) })),
                )
                : null,
            )
            : h('div', { className: 'tl-composition' },
              totalAll > 0 ? h('div', {
                className: 'tl-stackBar',
                role: 'img',
                'aria-label': categories.filter(category => category.tokens > 0)
                  .map(category => category.label + ' ' + formatPercent(category.tokens, totalAll)).join(', '),
              }, ...categories.filter(category => category.tokens > 0).map(category => h('span', {
                key: category.key,
                className: 'tl-seg ' + category.dot,
                style: { flexGrow: category.tokens, flexBasis: 0 },
              }))) : null,
              h('div', { className: 'tl-catGrid' },
                h('div', { className: 'tl-catHead' },
                  h('span', null, t('table.category')),
                  h('span', { className: 'tl-num' }, t('table.tokens')),
                  h('span', { className: 'tl-num tl-catShare' }, t('table.share')),
                  h('span', { className: 'tl-num' }, t('table.estimatedCost')),
                ),
                ...categories.map(category => h('div', { key: category.key, className: 'tl-catRow' },
                  h('span', { className: 'tl-catName' },
                    h('span', { className: 'tl-dot ' + category.dot, 'aria-hidden': true }),
                    category.label,
                  ),
                  h('span', { className: 'tl-num', title: formatInteger(category.tokens) }, formatSectionTokens(category.tokens)),
                  h('span', { className: 'tl-num tl-catShare' }, formatPercent(category.tokens, totalAll)),
                  h('span', { className: 'tl-num' }, view.pricedModels > 0 ? formatCost(category.cost) : '—'),
                )),
                h('div', { className: 'tl-catRow' },
                  h('span', { className: 'tl-strong' }, t('table.totalRow')),
                  h('span', { className: 'tl-num tl-strong', title: formatInteger(totalAll) }, formatSectionTokens(totalAll)),
                  h('span', { className: 'tl-num tl-catShare' }, totalAll > 0 ? '100%' : '—'),
                  h('span', { className: 'tl-num tl-strong' }, view.pricedModels > 0 ? formatCost(view.totalCost) : '—'),
                ),
              ),
            ),
        );

        const modelsTable = h('section', { className: 'tl-card', 'aria-label': t('section.models') },
          h('div', { className: 'tl-cardHead' },
            h('div', null,
              h('h2', { className: 'tl-cardTitle' }, t('section.models')),
              h('p', { className: 'tl-cardHint' }, t('section.modelsHint')),
            ),
            h('span', { className: 'tl-chip' }, formatInteger(view.models.length)),
          ),
          h('div', { className: 'tl-tableWrap' },
            h('table', { className: 'tl-table tl-modelsTable', 'aria-label': t('section.models') },
              h('thead', null, h('tr', null,
                h('th', { scope: 'col' }, t('table.model')),
                h(Th, { label: t('table.estimatedCost'), num: true }),
                h(Th, { label: t('table.requests'), num: true, className: 'tl-col-requests' }),
                h(Th, { label: t('table.uncached'), num: true }),
                h(Th, { label: t('table.cacheRead'), num: true }),
                h(Th, { label: t('table.hitRate'), num: true, className: 'tl-col-hit' }),
                h(Th, { label: t('table.cacheWrite'), num: true, className: 'tl-col-cacheWrite' }),
                h(Th, { label: t('table.output'), num: true }),
                h(Th, { label: t('table.total'), num: true }),
                h(Th, { label: t('table.share'), num: true, className: 'tl-col-share' }),
              )),
              h('tbody', null,
                view.models.length === 0
                  ? h('tr', null, h('td', { className: 'tl-emptyRow', colSpan: 10 }, t('table.emptyModelsRange')))
                  : view.models.map(model => {
                    const share = totalAll > 0 ? model.totalTokens / totalAll * 100 : 0;
                    return h('tr', { key: model.key },
                      h('td', null, h('div', { className: 'tl-modelCell' },
                        h('span', { className: 'tl-provider', title: model.provider }, model.provider),
                        h('span', { className: 'tl-modelName', title: model.key }, model.model),
                      )),
                      h('td', { className: 'tl-num tl-strong' },
                        model.priced
                          ? (model.referenceApprox
                            ? h('div', { className: 'tl-costStack' },
                              h('span', null, formatCost(model.cost)),
                              h('span', { className: 'tl-tag is-warn', title: t('model.referenceApproxHint') }, t('model.referenceApprox')),
                            )
                            : formatCost(model.cost))
                          : h('span', { className: 'tl-tag is-warn' }, t('model.unpriced')),
                      ),
                      h('td', { className: 'tl-num tl-col-requests' }, formatInteger(model.requests)),
                      h('td', { className: 'tl-num', title: formatInteger(model.uncachedInputTokens) }, formatSectionTokens(model.uncachedInputTokens)),
                      h('td', { className: 'tl-num', title: formatInteger(model.cacheReadTokens) }, formatSectionTokens(model.cacheReadTokens)),
                      h('td', { className: 'tl-num tl-col-hit' },
                        model.hitRate === null
                          ? '—'
                          : h('div', { className: 'tl-shareCell', title: formatPercent(model.cacheReadTokens, model.inputTokens) },
                            h('span', { className: 'tl-miniTrack', 'aria-hidden': true },
                              h('span', { style: { width: Math.max(0, Math.min(100, model.hitRate)) + '%' } }),
                            ),
                            h('span', null, formatPercent(model.cacheReadTokens, model.inputTokens)),
                          ),
                      ),
                      h('td', { className: 'tl-num tl-col-cacheWrite', title: formatInteger(model.cacheWriteTokens) }, formatSectionTokens(model.cacheWriteTokens)),
                      h('td', { className: 'tl-num', title: formatInteger(model.outputTokens) }, formatSectionTokens(model.outputTokens)),
                      h('td', { className: 'tl-num tl-strong', title: formatInteger(model.totalTokens) }, formatSectionTokens(model.totalTokens)),
                      h('td', { className: 'tl-num tl-col-share' },
                        h('div', { className: 'tl-shareCell' },
                          h('span', { className: 'tl-miniTrack', 'aria-hidden': true },
                            h('span', { style: { width: Math.max(0, Math.min(100, share)) + '%' } }),
                          ),
                          h('span', null, formatPercent(model.totalTokens, totalAll)),
                        ),
                      ),
                    );
                  }),
              ),
            ),
          ),
        );

        const sessionSearchField = h('div', { className: 'tl-searchField', role: 'search' },
          h(SearchIcon, { size: 14 }),
          h('input', {
            type: 'text',
            className: 'tl-searchInput',
            value: sessionQuery,
            placeholder: t('session.searchPlaceholder'),
            'aria-label': t('session.searchAria'),
            autoComplete: 'off',
            spellCheck: false,
            onChange: event => setSessionQuery(event.target.value),
            onKeyDown: event => {
              if (event.key !== 'Escape' || !sessionQuery) return;
              if (typeof event.preventDefault === 'function') event.preventDefault();
              setSessionQuery('');
            },
          }),
          sessionQuery
            ? h('button', {
              type: 'button',
              className: 'tl-searchClear',
              'aria-label': t('session.searchClear'),
              title: t('session.searchClear'),
              onClick: () => setSessionQuery(''),
            }, h(CloseIcon, { size: 11 }))
            : null,
        );
        const sessionsTable = h('section', { className: 'tl-card', 'aria-label': t('section.sessions') },
          h('div', { className: 'tl-cardHead' },
            h('div', null,
              h('h2', { className: 'tl-cardTitle' }, t('section.sessions')),
              h('p', { className: 'tl-cardHint' }, t('section.sessionsHint')),
            ),
            h('div', { className: 'tl-headActions' },
              view.sessions.length > 0 ? sessionSearchField : null,
              h('span', { className: 'tl-chip' }, sessionSearchTokens.length > 0
                ? formatInteger(filteredSessions.length) + ' / ' + formatInteger(view.sessions.length)
                : formatInteger(view.sessions.length)),
              h('label', { className: 'tl-sortLabel' },
                h('span', { className: 'tl-filterLabel' }, t('sort.label')),
                h('select', {
                  className: 'tl-select',
                  value: sessionSort,
                  'aria-label': t('sort.label'),
                  onChange: event => setSessionSort(event.target.value),
                },
                  h('option', { value: 'tokens' }, t('sort.tokens')),
                  h('option', { value: 'cost' }, t('sort.cost')),
                  h('option', { value: 'recent' }, t('sort.recent')),
                ),
              ),
            ),
          ),
          h('div', { className: 'tl-tableWrap' },
            h('table', { className: 'tl-table tl-sessionsTable', 'aria-label': t('section.sessions') },
              h('thead', null, h('tr', null,
                h('th', { scope: 'col' }, t('table.session')),
                h(Th, { label: t('table.estimatedCost'), num: true }),
                h(Th, { label: t('table.total'), num: true }),
                h(Th, { label: t('table.hitRate'), num: true, className: 'tl-col-hit' }),
                h(Th, { label: t('table.requests'), num: true, className: 'tl-col-requests' }),
                h(Th, { label: t('table.workspace'), className: 'tl-col-workspace' }),
                h(Th, { label: t('table.model'), className: 'tl-col-models' }),
                h(Th, { label: t('table.lastActive'), num: true }),
              )),
              h('tbody', null,
                sortedSessions.length === 0
                  ? h('tr', null, h('td', { className: 'tl-emptyRow', colSpan: 8 }, t('table.emptySessionsRange')))
                  : filteredSessions.length === 0
                    ? h('tr', null, h('td', { className: 'tl-emptyRow', colSpan: 8 }, t('session.searchEmpty', { query: sessionQueryText })))
                    : filteredSessions.map((session, index) => {
                    const badges = [];
                    if (session.live) badges.push({ cls: 'is-brand', text: t('badge.live') });
                    if (session.origin === 'subagent') badges.push({ cls: 'is-success', text: t('badge.subagent') });
                    else if (session.origin === 'side') badges.push({ cls: 'is-success', text: t('badge.side') });
                    else if (session.origin === 'rewind') badges.push({ cls: 'is-success', text: t('badge.rewind') });
                    else if (session.parentSession) badges.push({ cls: 'is-success', text: t('badge.branch') });
                    const modelText = session.models.length > 0
                      ? session.models[0].model + (session.models.length > 1 ? ' +' + (session.models.length - 1) : '')
                      : '—';
                    const modelTitle = session.models.map(model => model.key).join('\n');
                    const sessionTitle = session.title || t('session.untitled') + ' · ' + shortId(session.id);
                    return h('tr', {
                      key: session.id || 'session-' + index,
                      className: 'tl-sessionRow' + (session.id ? ' is-clickable' : '') + (sessionDetailId === session.id ? ' is-active' : ''),
                      onClick: () => { if (session.id) openSessionDetail(session.id); },
                    },
                      h('td', null, h('div', { className: 'tl-sessionCell' },
                        h('div', { className: 'tl-sessionTitle' },
                          session.id
                            ? h('button', {
                              type: 'button',
                              className: 'tl-sessionTitleText tl-sessionLink',
                              title: session.id,
                              'aria-label': t('sessionDetail.openAria', { session: sessionTitle }),
                              onClick: event => {
                                if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                                openSessionDetail(session.id);
                              },
                            }, sessionTitle, h(ChevronRightIcon, { size: 13 }))
                            : h('span', { className: 'tl-sessionTitleText' }, sessionTitle),
                          ...badges.map(badge => h('span', { key: badge.text, className: 'tl-tag ' + badge.cls }, badge.text)),
                        ),
                        h('span', { className: 'tl-subtle' }, shortId(session.id)),
                      )),
                      h('td', { className: 'tl-num' },
                        session.models.length === 0
                          ? h('span', { className: 'tl-muted' }, '—')
                          : session.pricedCount > 0
                            ? h('div', { className: 'tl-costStack' },
                              h('span', { className: 'tl-strong' }, formatCost(session.cost)),
                              session.unpricedCount > 0 ? h('span', { className: 'tl-tag is-warn' }, t('model.someUnpriced')) : null,
                              session.referenceApproxCount > 0
                                ? h('span', { className: 'tl-tag is-warn', title: t('model.referenceApproxHint') }, t('model.referenceApprox'))
                                : null,
                            )
                            : h('span', { className: 'tl-tag is-warn' }, t('model.unpriced')),
                      ),
                      h('td', { className: 'tl-num tl-strong', title: formatInteger(session.totalTokens) }, formatSectionTokens(session.totalTokens)),
                      h('td', { className: 'tl-num tl-col-hit' },
                        session.hitRate === null
                          ? '—'
                          : h('div', { className: 'tl-shareCell', title: formatPercent(session.cacheReadTokens, session.inputTokens) },
                            h('span', { className: 'tl-miniTrack', 'aria-hidden': true },
                              h('span', { style: { width: Math.max(0, Math.min(100, session.hitRate)) + '%' } }),
                            ),
                            h('span', null, formatPercent(session.cacheReadTokens, session.inputTokens)),
                          ),
                      ),
                      h('td', { className: 'tl-num tl-col-requests' }, formatInteger(session.requests)),
                      h('td', { className: 'tl-col-workspace', title: session.cwd || undefined }, session.workspace || t('session.noWorkspace')),
                      h('td', { className: 'tl-col-models', title: modelTitle || undefined }, modelText),
                      h('td', { className: 'tl-num' }, formatTime(session.lastActiveAt, locale, false)),
                    );
                  }),
              ),
            ),
          ),
        );

        const pricingActions = [];
        if (notice) {
          pricingActions.push(h('span', {
            key: 'notice',
            className: 'tl-notice' + (notice.tone === 'error' ? ' is-error' : ''),
            role: 'status',
          }, notice.text));
        }
        if (overrideCount > 0) {
          if (confirmReset) {
            pricingActions.push(
              h('span', { key: 'confirm-text', className: 'tl-confirmText' }, t('pricing.resetConfirm', { count: overrideCount })),
              h('button', { key: 'confirm-yes', type: 'button', className: 'tl-btn', onClick: handleReset }, t('pricing.resetYes')),
              h('button', {
                key: 'confirm-no',
                ref: confirmCancelRef,
                type: 'button',
                className: 'tl-btn',
                onClick: () => {
                  setConfirmReset(false);
                  window.requestAnimationFrame(() => {
                    if (resetButtonRef.current && typeof resetButtonRef.current.focus === 'function') {
                      resetButtonRef.current.focus();
                    }
                  });
                },
              }, t('pricing.cancel')),
            );
          } else {
            pricingActions.push(h('button', {
              key: 'reset',
              ref: resetButtonRef,
              type: 'button',
              className: 'tl-btn',
              onClick: () => setConfirmReset(true),
            }, t('pricing.reset')));
          }
        }
        const pricingPane = h('div', { className: 'tl-tabPane tl-settingsPane tl-pricingPane' },
          h('p', { className: 'tl-optionNote' }, t('pricing.description')),
          pricingActions.length > 0 ? h('div', { className: 'tl-pricingPaneActions' }, ...pricingActions) : null,
          view.pricingModels.length === 0
            ? h('p', { className: 'tl-optionNote' }, t('pricing.empty'))
            : h(PricingEditor, {
              key: 'pricing-editor-' + pricingRevision,
              models: view.pricingModels,
              overrides,
              t,
              onSave: handleSave,
              onCancel: () => setPricingRevision(revision => revision + 1),
            }),
          h('p', { className: 'tl-optionNote' }, t('pricing.savedHint')),
        );
        const settingsTabDefs = [
          { id: 'appearance', label: t('settings.tab.appearance'), icon: h(PaletteIcon, { size: 14 }) },
          { id: 'overview', label: t('settings.tab.overview'), icon: h(GridIcon, { size: 14 }) },
          { id: 'units', label: t('settings.tab.units'), icon: h(ScaleIcon, { size: 14 }) },
          { id: 'metrics', label: t('settings.tab.metrics'), icon: h(GaugeIcon, { size: 14 }) },
          { id: 'sections', label: t('settings.tab.sections'), icon: h(LayersIcon, { size: 14 }) },
          { id: 'pricing', label: t('settings.tab.pricing'), icon: h(CostIcon, { size: 14 }) },
        ];
        const settingsPanes = {
          appearance: appearancePane,
          overview: overviewPane,
          units: unitsPane,
          metrics: metricsPane,
          sections: sectionsPane,
          pricing: pricingPane,
        };
        const activeSettingsPane = settingsPanes[settingsTab] || appearancePane;

        function selectSettingsTab(id) {
          setSettingsTab(id);
          setConfirmReset(false);
        }

        function handleSettingsTabKeyDown(event, index) {
          let nextIndex = null;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % settingsTabDefs.length;
          else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + settingsTabDefs.length) % settingsTabDefs.length;
          else if (event.key === 'Home') nextIndex = 0;
          else if (event.key === 'End') nextIndex = settingsTabDefs.length - 1;
          if (nextIndex === null) return;
          if (typeof event.preventDefault === 'function') event.preventDefault();
          const nextId = settingsTabDefs[nextIndex].id;
          selectSettingsTab(nextId);
          window.requestAnimationFrame(() => {
            const node = document.getElementById('tl-settings-tab-' + nextId);
            if (node && typeof node.focus === 'function') node.focus();
          });
        }

        settingsPanel = settingsOpen ? h('section', {
          id: 'tl-settings-panel',
          className: 'tl-displayPanel tl-settingsPanel',
          role: 'region',
          'aria-label': t('settings.title'),
        },
          h('div', { className: 'tl-displayHead' },
            h('div', null,
              h('h2', { className: 'tl-displayTitle' }, t('settings.title')),
              h('p', { className: 'tl-displayHint' }, t('settings.hint')),
            ),
            h('button', { type: 'button', className: 'tl-btn tl-btnSmall', onClick: closeSettings }, t('display.close')),
          ),
          h('div', { className: 'tl-settingsTabs', role: 'tablist', 'aria-label': t('settings.title') },
            ...settingsTabDefs.map((tab, index) => h('button', {
              key: tab.id,
              type: 'button',
              role: 'tab',
              id: 'tl-settings-tab-' + tab.id,
              'aria-selected': settingsTab === tab.id,
              'aria-controls': 'tl-settings-pane',
              className: 'tl-settingsTab' + (settingsTab === tab.id ? ' is-active' : ''),
              tabIndex: settingsTab === tab.id ? 0 : -1,
              onClick: () => selectSettingsTab(tab.id),
              onKeyDown: event => handleSettingsTabKeyDown(event, index),
            }, tab.icon, h('span', null, tab.label))),
          ),
          h('div', {
            key: settingsTab,
            id: 'tl-settings-pane',
            className: 'tl-settingsPaneWrap',
            role: 'tabpanel',
            'aria-labelledby': 'tl-settings-tab-' + settingsTab,
          }, activeSettingsPane),
          h('div', { className: 'tl-settingsFooter' },
            h('div', { className: 'tl-settingsFooterText' },
              h('span', { className: 'tl-settingsFooterIcon', 'aria-hidden': true }, h(HelpIcon, { size: 15 })),
              h('div', null,
                h('strong', { className: 'tl-settingsFooterTitle' }, t('settings.replayTourTitle')),
                h('span', { className: 'tl-settingsFooterHint' }, t('settings.replayTourHint')),
              ),
            ),
            h('button', {
              type: 'button',
              className: 'tl-btn tl-btnSmall tl-replayTourBtn',
              onClick: () => startTour(),
            }, h(HelpIcon, { size: 13 }), t('settings.replayTour')),
          ),
        ) : null;

        const pageTabs = [
          { id: 'overview', label: t('page.nav.overview'), icon: h(GridIcon, { size: 15 }) },
          { id: 'trend', label: t('page.nav.trend'), icon: h(TrendIcon, { size: 15 }), count: view.series.length },
          { id: 'models', label: t('page.nav.models'), icon: h(CubeIcon, { size: 15 }), count: view.models.length },
          { id: 'sessions', label: t('page.nav.sessions'), icon: h(SessionsIcon, { size: 15 }), count: view.sessions.length },
          { id: 'all', label: t('page.nav.all'), icon: h(ListIcon, { size: 15 }) },
        ];

        function handlePageKeyDown(event, index) {
          let nextIndex = null;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % pageTabs.length;
          else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + pageTabs.length) % pageTabs.length;
          else if (event.key === 'Home') nextIndex = 0;
          else if (event.key === 'End') nextIndex = pageTabs.length - 1;
          if (nextIndex === null) return;
          if (typeof event.preventDefault === 'function') event.preventDefault();
          const nextId = pageTabs[nextIndex].id;
          goToPage(nextId);
          window.requestAnimationFrame(() => {
            const node = document.getElementById('tl-page-tab-' + nextId);
            if (node && typeof node.focus === 'function') node.focus();
          });
        }

        const pageNav = h('div', { className: 'tl-pageNav', role: 'tablist', 'aria-label': t('page.nav.label') },
          ...pageTabs.map((tab, index) => h('button', {
            key: tab.id,
            type: 'button',
            role: 'tab',
            id: 'tl-page-tab-' + tab.id,
            'aria-selected': activePage === tab.id,
            'aria-controls': 'tl-page-body',
            className: 'tl-pageTab' + (activePage === tab.id ? ' is-active' : ''),
            tabIndex: activePage === tab.id ? 0 : -1,
            onClick: () => goToPage(tab.id),
            onKeyDown: event => handlePageKeyDown(event, index),
          },
            tab.icon,
            h('span', null, tab.label),
            typeof tab.count === 'number' ? h('span', { className: 'tl-pageCount' }, formatInteger(tab.count)) : null,
          )),
        );

        const recentSessionName = session => session.title || t('session.untitled') + ' · ' + shortId(session.id);
        const buildRecentSessionsCard = (formatTokenFn, options = {}) => {
          const { key = 'recent-sessions', detailStyle = false } = options;
          const initialOf = session => {
            const title = String(session.title || '').trim();
            return title ? Array.from(title)[0].toUpperCase() : '#';
          };
          const recentSessions = [...view.sessions]
            .sort((a, b) => (Number(b.lastActiveAt) || 0) - (Number(a.lastActiveAt) || 0))
            .slice(0, 6);
          const rows = recentSessions.map((session, index) => {
            const badges = [];
            if (session.live) badges.push({ cls: 'is-brand', text: t('badge.live') });
            if (session.origin === 'subagent') badges.push({ cls: 'is-success', text: t('badge.subagent') });
            else if (session.origin === 'side') badges.push({ cls: 'is-success', text: t('badge.side') });
            else if (session.origin === 'rewind') badges.push({ cls: 'is-success', text: t('badge.rewind') });
            else if (session.parentSession) badges.push({ cls: 'is-success', text: t('badge.branch') });
            const modelText = session.models.length > 0
              ? session.models[0].model + (session.models.length > 1 ? ' +' + (session.models.length - 1) : '')
              : '—';
            const recentOpenable = typeof session.id === 'string' && session.id.length > 0;
            return h('div', {
              key: session.id || 'recent-' + index,
              className: 'tl-recentRow' + (session.live ? ' is-live' : '') + (recentOpenable ? ' is-clickable' : ''),
              role: recentOpenable ? 'button' : undefined,
              tabIndex: recentOpenable ? 0 : undefined,
              'aria-label': recentOpenable ? t('sessionDetail.openAria', { session: recentSessionName(session) }) : undefined,
              onClick: recentOpenable ? () => openSessionDetail(session.id) : undefined,
              onKeyDown: recentOpenable ? event => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                if (typeof event.preventDefault === 'function') event.preventDefault();
                openSessionDetail(session.id);
              } : undefined,
            },
              h('span', { className: 'tl-recentAvatar is-' + (index % 4), 'aria-hidden': true }, initialOf(session)),
              h('div', { className: 'tl-recentMain' },
                h('div', { className: 'tl-recentTitleLine' },
                  h('span', { className: 'tl-recentTitle', title: session.id || undefined }, recentSessionName(session)),
                  ...badges.map(badge => h('span', { key: badge.text, className: 'tl-tag ' + badge.cls }, badge.text)),
                ),
                h('div', { className: 'tl-recentMeta' },
                  h('span', { className: 'tl-recentModel', title: session.models.map(model => model.key).join('\n') || undefined }, modelText),
                  h('span', { className: 'tl-recentDot', 'aria-hidden': true }),
                  h('span', {
                    className: 'tl-recentTime',
                    title: t('table.lastActive') + ': ' + formatTime(session.lastActiveAt, locale, true),
                  }, formatTime(session.lastActiveAt, locale, false)),
                ),
              ),
              h('div', { className: 'tl-recentFigures' },
                h('span', { className: 'tl-recentTokens', title: formatInteger(session.totalTokens) + ' ' + tokenUnit }, formatTokenFn(session.totalTokens)),
                h('span', { className: 'tl-recentRequests' }, formatInteger(session.requests) + ' ' + t('table.requests')),
              ),
            );
          });
          return h('section', {
            key,
            className: 'tl-card tl-recentCard' + (detailStyle ? ' tl-detailCard' : ''),
            'aria-label': t('detail.recentSessions'),
          },
            h('div', { className: 'tl-cardHead' },
              h('div', { className: 'tl-recentHeadText' },
                h('span', { className: 'tl-recentHeadIcon', 'aria-hidden': true }, h(ClockIcon, { size: 16 })),
                h('div', null,
                  h('h2', { className: 'tl-cardTitle' }, t('detail.recentSessions')),
                  h('p', { className: 'tl-cardHint' }, t('detail.recentSessionsHint')),
                ),
              ),
              h('div', { className: 'tl-headActions' },
                h('span', { className: 'tl-chip' }, formatInteger(view.sessions.length)),
                h('button', { type: 'button', className: 'tl-btn tl-btnSmall', onClick: () => goToPage('sessions') },
                  t('detail.viewAllSessions'), h(ChevronRightIcon, { size: 13 })),
              ),
            ),
            rows.length === 0
              ? h('p', { className: 'tl-recentEmpty' }, t('detail.noSessions'))
              : h('div', { className: 'tl-recentList' }, ...rows),
          );
        };

        const categoryDonutColors = {
          uncached: 'var(--tl-accent)',
          cacheRead: 'var(--dsw-alias-state-success-primary)',
          cacheWrite: 'var(--dsw-alias-state-warn-primary)',
          output: 'var(--dsw-alias-state-idle-primary)',
        };
        const trendSegments = categories.map(cat => ({
          key: cat.key,
          label: cat.label,
          value: cat.tokens,
          color: categoryDonutColors[cat.key] || 'var(--dsw-alias-label-secondary)',
          exactTitle: formatInteger(cat.tokens) + ' ' + tokenUnit,
        }));
        const trendDonutCard = h('section', { className: 'tl-card tl-donutCard', 'aria-label': t('donut.trendTitle') },
          h('div', { className: 'tl-cardHead' },
            h('div', { className: 'tl-donutHead' },
              h('span', { className: 'tl-donutHeadIcon', 'aria-hidden': true }, h(PieIcon, { size: 17 })),
              h('div', null,
                h('h2', { className: 'tl-cardTitle' }, t('donut.trendTitle')),
                h('p', { className: 'tl-cardHint' }, t('donut.trendHint')),
              ),
            ),
          ),
          totalAll > 0
            ? h(DonutChart, {
              segments: trendSegments,
              total: totalAll,
              centerLabel: t('stats.tokens'),
              formatValue: formatTokens,
              formatShare: value => formatPercent(value, totalAll),
              t,
              ariaLabel: t('donut.trendTitle') + ' · ' + formatTokens(totalAll),
            })
            : h('div', { className: 'tl-donutEmpty' }, h(PieIcon, { size: 26 }), h('span', null, t('donut.empty'))),
          totalAll > 0
            ? h('div', { className: 'tl-donutNotes' },
              h('span', { className: 'tl-donutNote' },
                h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                t('donut.hitRateNote', { percent: cacheShare === null ? '—' : cacheHitText }),
              ),
              h('span', { className: 'tl-donutNote' },
                h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                t('donut.outputNote', { percent: formatPercent(view.totals.outputTokens, totalAll) }),
              ),
            )
            : null,
        );

        const modelDonutColors = [
          'var(--tl-accent)',
          'var(--dsw-alias-state-success-primary)',
          'var(--dsw-alias-state-warn-primary)',
          'color-mix(in srgb, var(--tl-accent) 55%, var(--dsw-alias-state-success-primary))',
          'color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-state-success-primary))',
          'color-mix(in srgb, var(--tl-accent) 45%, var(--dsw-alias-state-warn-primary))',
        ];
        const activeModels = [...view.models]
          .filter(model => model.totalTokens > 0)
          .sort((a, b) => b.totalTokens - a.totalTokens);
        const topDonutModels = activeModels.slice(0, 6);
        const restDonutModels = activeModels.slice(6);
        const modelSegments = topDonutModels.map((model, index) => ({
          key: model.key,
          label: model.model,
          title: model.key,
          sub: model.provider,
          value: model.totalTokens,
          color: modelDonutColors[index % modelDonutColors.length],
          exactTitle: formatInteger(model.totalTokens) + ' ' + tokenUnit,
        }));
        if (restDonutModels.length > 0) {
          const restTokens = restDonutModels.reduce((sum, model) => sum + model.totalTokens, 0);
          modelSegments.push({
            key: '__others__',
            label: t('donut.others', { count: formatInteger(restDonutModels.length) }),
            sub: null,
            value: restTokens,
            color: 'var(--dsw-alias-label-secondary)',
            exactTitle: formatInteger(restTokens) + ' ' + tokenUnit,
          });
        }
        const modelDonutTotal = modelSegments.reduce((sum, segment) => sum + segment.value, 0);
        const top3Share = activeModels.length > 0
          ? formatPercent(activeModels.slice(0, 3).reduce((sum, model) => sum + model.totalTokens, 0), modelDonutTotal)
          : '—';
        const modelDonutCard = h('section', { className: 'tl-card tl-donutCard', 'aria-label': t('donut.modelTitle') },
          h('div', { className: 'tl-cardHead' },
            h('div', { className: 'tl-donutHead' },
              h('span', { className: 'tl-donutHeadIcon', 'aria-hidden': true }, h(PieIcon, { size: 17 })),
              h('div', null,
                h('h2', { className: 'tl-cardTitle' }, t('donut.modelTitle')),
                h('p', { className: 'tl-cardHint' }, t('donut.modelHint')),
              ),
            ),
          ),
          modelDonutTotal > 0 && modelSegments.length > 0
            ? h(DonutChart, {
              segments: modelSegments,
              total: modelDonutTotal,
              centerLabel: t('stats.tokens'),
              formatValue: formatTokens,
              formatShare: value => formatPercent(value, modelDonutTotal),
              t,
              ariaLabel: t('donut.modelTitle') + ' · ' + formatTokens(modelDonutTotal),
            })
            : h('div', { className: 'tl-donutEmpty' }, h(PieIcon, { size: 26 }), h('span', null, t('donut.empty'))),
          modelDonutTotal > 0 && modelSegments.length > 0
            ? h('div', { className: 'tl-donutNotes' },
              h('span', { className: 'tl-donutNote' },
                h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                t('donut.top3Note', { percent: top3Share }),
              ),
              h('span', { className: 'tl-donutNote' }, t('donut.modelsCountNote', { count: formatInteger(activeModels.length) })),
              h('span', { className: 'tl-donutNote' }, t('donut.pricedNote', { priced: formatInteger(view.pricedModels), total: formatInteger(view.models.length) })),
            )
            : null,
        );

        const sessionDonutColors = [
          'var(--tl-accent)',
          'var(--dsw-alias-state-success-primary)',
          'var(--dsw-alias-state-warn-primary)',
          'color-mix(in srgb, var(--tl-accent) 55%, var(--dsw-alias-state-success-primary))',
          'color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-state-success-primary))',
          'color-mix(in srgb, var(--tl-accent) 45%, var(--dsw-alias-state-warn-primary))',
        ];
        const activeSessions = [...view.sessions]
          .filter(session => session.totalTokens > 0)
          .sort((a, b) => b.totalTokens - a.totalTokens);
        const topDonutSessions = activeSessions.slice(0, 6);
        const restDonutSessions = activeSessions.slice(6);
        const sessionSegments = topDonutSessions.map((session, index) => ({
          key: session.id || 'session-' + index,
          label: recentSessionName(session),
          title: session.id || recentSessionName(session),
          sub: shortId(session.id),
          value: session.totalTokens,
          color: sessionDonutColors[index % sessionDonutColors.length],
          exactTitle: formatInteger(session.totalTokens) + ' ' + tokenUnit,
        }));
        if (restDonutSessions.length > 0) {
          const restSessionTokens = restDonutSessions.reduce((sum, session) => sum + session.totalTokens, 0);
          sessionSegments.push({
            key: '__others_sessions__',
            label: t('donut.sessionOthers', { count: formatInteger(restDonutSessions.length) }),
            sub: null,
            value: restSessionTokens,
            color: 'var(--dsw-alias-label-secondary)',
            exactTitle: formatInteger(restSessionTokens) + ' ' + tokenUnit,
          });
        }
        const sessionDonutTotal = sessionSegments.reduce((sum, segment) => sum + segment.value, 0);
        const topSessionShare = activeSessions.length > 0 ? formatPercent(activeSessions[0].totalTokens, sessionDonutTotal) : '—';
        const sessionDonutCard = h('section', { className: 'tl-card tl-donutCard tl-sessionDonutCard', 'aria-label': t('donut.sessionTitle') },
          h('div', { className: 'tl-cardHead' },
            h('div', { className: 'tl-donutHead' },
              h('span', { className: 'tl-donutHeadIcon', 'aria-hidden': true }, h(PieIcon, { size: 17 })),
              h('div', null,
                h('h2', { className: 'tl-cardTitle' }, t('donut.sessionTitle')),
                h('p', { className: 'tl-cardHint' }, t('donut.sessionHint')),
              ),
            ),
          ),
          sessionDonutTotal > 0 && sessionSegments.length > 0
            ? h(DonutChart, {
              segments: sessionSegments,
              total: sessionDonutTotal,
              centerLabel: t('stats.tokens'),
              formatValue: formatTokens,
              formatShare: value => formatPercent(value, sessionDonutTotal),
              t,
              ariaLabel: t('donut.sessionTitle') + ' · ' + formatTokens(sessionDonutTotal),
            })
            : h('div', { className: 'tl-donutEmpty' }, h(PieIcon, { size: 26 }), h('span', null, t('donut.empty'))),
          sessionDonutTotal > 0 && sessionSegments.length > 0
            ? h('div', { className: 'tl-donutNotes' },
              h('span', { className: 'tl-donutNote' },
                h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                t('donut.sessionTopNote', { percent: topSessionShare }),
              ),
              h('span', { className: 'tl-donutNote' }, t('donut.sessionsCountNote', { count: formatInteger(activeSessions.length) })),
            )
            : null,
        );

        const buildSessionDetailNode = (session) => {
          const title = recentSessionName(session);
          const detail = session.detail && typeof session.detail === 'object' ? session.detail : {};
          const totals = session.totals && typeof session.totals === 'object' ? session.totals : {};
          const totalTokens = Number(session.totalTokens) || 0;
          const uncachedInput = Number(totals.uncachedInputTokens) || 0;
          const cacheRead = Number(totals.cacheReadTokens) || 0;
          const cacheWrite = Number(totals.cacheWriteTokens) || 0;
          const outputTokens = Number(totals.outputTokens) || 0;
          const sessionInput = uncachedInput + cacheRead + cacheWrite;
          const hitRateText = sessionInput > 0 ? formatPercent(cacheRead, sessionInput) : '—';
          const turns = Number.isFinite(detail.turns) ? detail.turns : null;
          const steps = Number.isFinite(detail.steps) ? detail.steps : null;
          const toolCalls = Number.isFinite(detail.toolCalls) ? detail.toolCalls : null;
          const peakContext = Number.isFinite(detail.peakContextTokens) ? detail.peakContextTokens : null;
          const contextTokens = Number.isFinite(detail.contextTokens) ? detail.contextTokens : null;
          const contextWindow = Number.isFinite(detail.contextWindow) && detail.contextWindow > 0 ? detail.contextWindow : null;
          const speedValue = Number(detail.outputTokensPerSec);
          const speedText = Number.isFinite(speedValue) && speedValue > 0
            ? speedValue.toLocaleString(isZh(locale) ? 'zh-CN' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' tok/s'
            : '—';
          const statTile = (key, label, value, hint, tone) => h('div', {
            key,
            className: 'tl-dstat tl-statEnter tl-sessionStat' + (tone ? ' tone-' + tone : ''),
          },
            h('span', { className: 'tl-dstatLabel' }, label),
            h('strong', { className: 'tl-dstatValue' }, value),
            hint ? h('span', { className: 'tl-dstatHint' }, hint) : null,
          );
          const badges = [];
          if (session.live) badges.push(h('span', { key: 'live', className: 'tl-tag is-brand' }, t('badge.live')));
          if (session.origin === 'subagent') badges.push(h('span', { key: 'subagent', className: 'tl-tag is-success' }, t('badge.subagent')));
          else if (session.origin === 'side') badges.push(h('span', { key: 'side', className: 'tl-tag is-success' }, t('badge.side')));
          else if (session.origin === 'rewind') badges.push(h('span', { key: 'rewind', className: 'tl-tag is-success' }, t('badge.rewind')));
          else if (session.parentSession) badges.push(h('span', { key: 'branch', className: 'tl-tag is-success' }, t('badge.branch')));

          const sessionBackLabel = activePage === 'sessions'
            ? t('sessionDetail.back')
            : t('sessionDetail.backToPage', { page: t('page.nav.' + activePage) });
          const hero = h('section', { id: 'tl-session-detail', className: 'tl-card tl-detailHero tl-sessionHero', 'aria-label': title },
            h('div', { className: 'tl-detailHeroTop' },
              h('button', {
                type: 'button',
                className: 'tl-btn tl-btnSmall tl-detailBack',
                onClick: closeSessionDetail,
                title: sessionBackLabel,
              }, h(ChevronLeftIcon, { size: 14 }), sessionBackLabel),
              h('span', { className: 'tl-detailCrumb' }, t('page.nav.' + activePage) + ' / ' + t('sessionDetail.title')),
              h('span', { className: 'tl-chip', title: rangeLabel }, t('filter.rangeSummary', { range: rangeLabel })),
            ),
            h('div', { className: 'tl-sessionHeroHead' },
              h('span', { className: 'tl-sessionHeroAvatar', 'aria-hidden': true }, Array.from(String(session.title || '').trim())[0] ? Array.from(String(session.title).trim())[0].toUpperCase() : '#'),
              h('div', { className: 'tl-sessionHeroText' },
                h('div', { className: 'tl-detailHeroLabel' }, t('sessionDetail.title')),
                h('h2', { id: 'tl-session-detail-title', className: 'tl-sessionHeroTitle', tabIndex: -1, title: session.id || undefined }, title),
                badges.length > 0 ? h('div', { className: 'tl-sessionHeroTags' }, ...badges) : null,
                h('div', { className: 'tl-sessionHeroMeta' },
                  h('span', { title: session.id || undefined }, shortId(session.id)),
                  h('span', { title: session.cwd || undefined }, session.workspace || t('session.noWorkspace')),
                  h('span', null, t('sessionDetail.lastActive') + ' ' + formatTime(session.lastActiveAt, locale, true)),
                  h('span', null, t('sessionDetail.createdAt') + ' ' + formatTime(session.createdAt, locale, true)),
                ),
              ),
            ),
          );

          const contextHint = contextTokens === null
            ? t('sessionDetail.noContextShort')
            : (contextWindow
              ? t('sessionDetail.contextWindowHint', { percent: formatPercent(contextTokens, contextWindow), window: formatTokens(contextWindow) })
              : t('sessionDetail.contextWindowUnknown'));
          const statsGrid = h('div', { className: 'tl-dstatGrid tl-sessionStats' },
            statTile('turns', t('sessionDetail.turns'), turns === null ? '—' : formatInteger(turns), t('sessionDetail.turnsHint'), 'brand'),
            statTile('steps', t('sessionDetail.steps'), steps === null ? '—' : formatInteger(steps), t('sessionDetail.stepsHint'), 'brand'),
            statTile('speed', t('sessionDetail.speed'), speedText, t('sessionDetail.speedHint'), 'success'),
            statTile('hitRate', t('sessionDetail.hitRate'), hitRateText, t('sessionDetail.hitRateHint'), 'warn'),
            statTile('context', t('sessionDetail.context'), contextTokens === null ? '—' : formatTokens(contextTokens), contextHint, 'brand'),
            statTile('tokens', t('sessionDetail.totalTokens'), formatTokens(totalTokens), t('sessionDetail.requestsHint', { count: formatInteger(session.requests || 0) }), null),
            statTile('tools', t('sessionDetail.toolCalls'), toolCalls === null ? '—' : formatInteger(toolCalls), t('sessionDetail.toolCallsHint'), null),
            statTile('cost', t('sessionDetail.cost'),
              session.models.length === 0 ? '—' : (session.pricedCount > 0 ? formatCost(session.cost) : t('sessionDetail.unpriced')),
              session.pricedCount > 0 && session.unpricedCount > 0 ? t('model.someUnpriced') : (session.pricedCount > 0 ? t('sessionDetail.costHint') : null),
              null),
          );

          const compSegments = [
            { key: 'uncached', label: t('category.uncached'), value: uncachedInput, color: 'var(--tl-accent)', exactTitle: formatInteger(uncachedInput) + ' ' + tokenUnit },
            { key: 'cacheRead', label: t('category.cacheRead'), value: cacheRead, color: 'var(--dsw-alias-state-success-primary)', exactTitle: formatInteger(cacheRead) + ' ' + tokenUnit },
            { key: 'cacheWrite', label: t('category.cacheWrite'), value: cacheWrite, color: 'var(--dsw-alias-state-warn-primary)', exactTitle: formatInteger(cacheWrite) + ' ' + tokenUnit },
            { key: 'output', label: t('category.output'), value: outputTokens, color: 'var(--dsw-alias-state-idle-primary)', exactTitle: formatInteger(outputTokens) + ' ' + tokenUnit },
          ];
          const compositionCard = h('section', { className: 'tl-card tl-donutCard tl-sessionChartCard', 'aria-label': t('sessionDetail.compositionTitle') },
            h('div', { className: 'tl-cardHead' },
              h('div', { className: 'tl-donutHead' },
                h('span', { className: 'tl-donutHeadIcon', 'aria-hidden': true }, h(PieIcon, { size: 17 })),
                h('div', null,
                  h('h2', { className: 'tl-cardTitle' }, t('sessionDetail.compositionTitle')),
                  h('p', { className: 'tl-cardHint' }, t('sessionDetail.compositionHint')),
                ),
              ),
            ),
            totalTokens > 0
              ? h(DonutChart, {
                segments: compSegments,
                total: totalTokens,
                centerLabel: t('stats.tokens'),
                formatValue: formatTokens,
                formatShare: value => formatPercent(value, totalTokens),
                t,
                ariaLabel: t('sessionDetail.compositionTitle') + ' · ' + formatTokens(totalTokens),
              })
              : h('div', { className: 'tl-donutEmpty' }, h(PieIcon, { size: 26 }), h('span', null, t('donut.empty'))),
            totalTokens > 0
              ? h('div', { className: 'tl-donutNotes' },
                h('span', { className: 'tl-donutNote' },
                  h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                  t('donut.hitRateNote', { percent: hitRateText }),
                ),
                h('span', { className: 'tl-donutNote' },
                  h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                  t('donut.outputNote', { percent: formatPercent(outputTokens, totalTokens) }),
                ),
              )
              : null,
          );

          const contextReady = contextTokens !== null && contextWindow !== null;
          const usedContext = contextReady ? Math.min(contextTokens, contextWindow) : 0;
          const freeContext = contextReady ? Math.max(0, contextWindow - usedContext) : 0;
          const contextSegments = contextReady
            ? [
              { key: 'used', label: t('sessionDetail.contextUsed'), value: usedContext, color: 'var(--tl-accent)', exactTitle: formatInteger(usedContext) + ' ' + tokenUnit },
              ...(freeContext > 0 ? [{ key: 'free', label: t('sessionDetail.contextFree'), value: freeContext, color: 'color-mix(in srgb, var(--dsw-alias-label-secondary) 30%, transparent)', exactTitle: formatInteger(freeContext) + ' ' + tokenUnit }] : []),
            ]
            : [];
          const contextCard = h('section', { className: 'tl-card tl-donutCard tl-sessionChartCard', 'aria-label': t('sessionDetail.contextTitle') },
            h('div', { className: 'tl-cardHead' },
              h('div', { className: 'tl-donutHead' },
                h('span', { className: 'tl-donutHeadIcon', 'aria-hidden': true }, h(DatabaseIcon, { size: 17 })),
                h('div', null,
                  h('h2', { className: 'tl-cardTitle' }, t('sessionDetail.contextTitle')),
                  h('p', { className: 'tl-cardHint' }, t('sessionDetail.contextHint')),
                ),
              ),
            ),
            contextReady
              ? h(DonutChart, {
                segments: contextSegments,
                total: contextWindow,
                centerLabel: t('sessionDetail.context'),
                centerValue: formatPercent(contextTokens, contextWindow),
                formatValue: formatTokens,
                formatShare: value => formatPercent(value, contextWindow),
                t,
                ariaLabel: t('sessionDetail.contextTitle') + ' · ' + formatPercent(contextTokens, contextWindow),
              })
              : h('div', { className: 'tl-donutEmpty' }, h(DatabaseIcon, { size: 26 }), h('span', null, t(contextTokens === null ? 'sessionDetail.noContext' : 'sessionDetail.contextWindowUnknown'))),
            contextReady
              ? h('div', { className: 'tl-donutNotes' },
                peakContext !== null ? h('span', { className: 'tl-donutNote' },
                  h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                  t('sessionDetail.peakContext', { value: formatTokens(peakContext) }),
                ) : null,
                h('span', { className: 'tl-donutNote' },
                  h('span', { className: 'tl-donutNoteDot', 'aria-hidden': true }),
                  t('sessionDetail.freeContext', { value: formatTokens(Math.max(0, contextWindow - contextTokens)) }),
                ),
              )
              : null,
          );

          const charts = h('div', { className: 'tl-sessionCharts' }, compositionCard, contextCard);
          const note = h('div', { className: 'tl-detailFormula tl-sessionNote' },
            h('span', { className: 'tl-detailFormulaIcon', 'aria-hidden': true }, h(InfoIcon, { size: 15 })),
            h('p', null, h('strong', null, t('sessionDetail.noteLabel')), t('sessionDetail.note')),
          );
          return h('div', { className: 'tl-metricDetail tl-sessionDetail' }, hero, statsGrid, charts, note);
        };
        const blockLabelOf = id => t(overviewLabelKeys[id] || ('module.' + id));
        const pageOrderOf = pageId => (Array.isArray(blockOrder[pageId]) ? blockOrder[pageId] : BLOCK_ORDER_DEFAULTS[pageId] || []);
        const setPageOrder = (pageId, nextOrder) => {
          updateDisplay({ blockOrder: { ...blockOrder, [pageId]: nextOrder } });
        };
        const moveBlockTo = (pageId, sourceId, targetId, placeAfter) => {
          const current = [...pageOrderOf(pageId)];
          if (sourceId === targetId || !current.includes(sourceId) || !current.includes(targetId)) return;
          const without = current.filter(id => id !== sourceId);
          const targetIndex = without.indexOf(targetId);
          if (targetIndex < 0) return;
          without.splice(targetIndex + (placeAfter ? 1 : 0), 0, sourceId);
          setPageOrder(pageId, without);
        };
        const moveBlockByStep = (pageId, blockId, step, visibleIds = []) => {
          const current = [...pageOrderOf(pageId)];
          const visible = visibleIds.filter(id => current.includes(id));
          const index = visible.indexOf(blockId);
          const nextIndex = index + step;
          if (index < 0 || nextIndex < 0 || nextIndex >= visible.length) return;
          const reordered = [...visible];
          reordered[index] = visible[nextIndex];
          reordered[nextIndex] = blockId;
          const visibleSet = new Set(visibleIds);
          const slots = [];
          current.forEach((id, i) => { if (visibleSet.has(id)) slots.push(i); });
          const next = [...current];
          slots.forEach((slot, k) => { next[slot] = reordered[k]; });
          setPageOrder(pageId, next);
        };
        const dropPlaceAfter = event => {
          const el = event && event.currentTarget;
          const rect = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
          return Boolean(rect && typeof event.clientY === 'number' && event.clientY > rect.top + rect.height / 2);
        };
        const handleBlockDragStart = (event, blockId) => {
          setDragBlockId(blockId);
          setDragOverBlock(null);
          if (!event) return;
          if (typeof event.stopPropagation === 'function') event.stopPropagation();
          if (event.dataTransfer) {
            try {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', blockId);
              const handleEl = event.currentTarget;
              const blockEl = handleEl && typeof handleEl.closest === 'function' ? handleEl.closest('.tl-block') : null;
              if (blockEl && typeof event.dataTransfer.setDragImage === 'function') {
                const rect = typeof blockEl.getBoundingClientRect === 'function' ? blockEl.getBoundingClientRect() : null;
                event.dataTransfer.setDragImage(blockEl, rect ? Math.round(rect.width / 2) : 24, 16);
              }
            } catch {}
          }
        };
        const handleBlockDragOver = (event, blockId) => {
          if (!dragBlockId || dragBlockId === blockId) return;
          if (event) {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            if (event.dataTransfer) {
              try { event.dataTransfer.dropEffect = 'move'; } catch {}
            }
          }
          const placeAfter = dropPlaceAfter(event);
          setDragOverBlock(prev => (prev && prev.id === blockId && prev.placeAfter === placeAfter) ? prev : { id: blockId, placeAfter });
        };
        const handleBlockDrop = (event, pageId, targetId) => {
          if (event && typeof event.preventDefault === 'function') event.preventDefault();
          let sourceId = dragBlockId;
          if (!sourceId && event && event.dataTransfer && typeof event.dataTransfer.getData === 'function') {
            try { sourceId = event.dataTransfer.getData('text/plain'); } catch {}
          }
          const placeAfter = dropPlaceAfter(event);
          setDragBlockId(null);
          setDragOverBlock(null);
          if (sourceId && sourceId !== targetId) moveBlockTo(pageId, sourceId, targetId, placeAfter);
        };
        const handleBlockDragEnd = () => {
          setDragBlockId(null);
          setDragOverBlock(null);
        };
        const wrapReorderableBlock = (pageId, blockId, node, visibleIds = []) => {
          const label = blockLabelOf(blockId);
          const isDragging = dragBlockId === blockId;
          const over = dragOverBlock && dragOverBlock.id === blockId ? dragOverBlock : null;
          return h('div', {
            key: 'block-' + pageId + '-' + blockId,
            className: 'tl-block tl-block-' + blockId + ' is-draggable' + (isDragging ? ' is-dragging' : '') + (over ? (over.placeAfter ? ' is-drag-over-after' : ' is-drag-over-before') : ''),
            'data-block-id': blockId,
            onDragOver: event => handleBlockDragOver(event, blockId),
            onDragEnter: event => handleBlockDragOver(event, blockId),
            onDrop: event => handleBlockDrop(event, pageId, blockId),
          },
            h('div', {
              className: 'tl-blockHandle',
              draggable: true,
              role: 'button',
              tabIndex: 0,
              title: t('block.dragHint'),
              'aria-label': t('block.dragHandleAria', { block: label }),
              onDragStart: event => handleBlockDragStart(event, blockId),
              onDragEnd: handleBlockDragEnd,
              onKeyDown: event => {
                if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
                if (typeof event.preventDefault === 'function') event.preventDefault();
                moveBlockByStep(pageId, blockId, event.key === 'ArrowUp' ? -1 : 1, visibleIds);
              },
            },
              h('span', { className: 'tl-blockGrip', 'aria-hidden': true }),
            ),
            node,
          );
        };

        let pageBlocks = [];
        if (activePage === 'trend') {
          const blocks = {
            trend: display.modules.trend ? chart : null,
            trendShare: display.modules.trend ? trendDonutCard : null,
            detail: display.modules.detail ? detailTable : null,
          };
          pageBlocks = pageOrderOf('trend').map(id => ({ id, node: blocks[id] || null }));
        } else if (activePage === 'models') {
          const blocks = {
            modelShare: display.modules.models ? modelDonutCard : null,
            breakdown: display.modules.breakdown ? breakdown : null,
            models: display.modules.models ? modelsTable : null,
          };
          pageBlocks = pageOrderOf('models').map(id => ({ id, node: blocks[id] || null }));
        } else if (activePage === 'sessions') {
          pageBlocks = display.modules.sessions
            ? [
              { id: 'sessionsDonut', node: sessionDonutCard },
              { id: 'sessions', node: sessionsTable },
            ]
            : [];
        } else if (activePage === 'overview') {
          const overview = display.overview || OVERVIEW_DEFAULTS;
          const overviewRecentCard = buildRecentSessionsCard(formatTokens, { key: 'overview-recent' });
          const blocks = {
            metrics: overview.metrics ? stats : null,
            trend: overview.trend && display.modules.trend ? chart : null,
            trendShare: overview.trendShare && display.modules.trend ? trendDonutCard : null,
            breakdown: overview.breakdown && display.modules.breakdown ? breakdown : null,
            modelShare: overview.modelShare && display.modules.models ? modelDonutCard : null,
            models: overview.models && display.modules.models ? modelsTable : null,
            sessions: overview.sessions && display.modules.sessions ? sessionsTable : null,
            detail: overview.detail && display.modules.detail ? detailTable : null,
            recent: overview.recent ? overviewRecentCard : null,
          };
          pageBlocks = pageOrderOf('overview').map(id => ({ id, node: blocks[id] || null }));
        } else {
          const blocks = {
            metrics: stats,
            trend: display.modules.trend ? chart : null,
            trendShare: display.modules.trend ? trendDonutCard : null,
            detail: display.modules.detail ? detailTable : null,
            breakdown: display.modules.breakdown ? breakdown : null,
            modelShare: display.modules.models ? modelDonutCard : null,
            models: display.modules.models ? modelsTable : null,
            sessions: display.modules.sessions ? sessionsTable : null,
          };
          pageBlocks = pageOrderOf('all').map(id => ({ id, node: blocks[id] || null }));
        }
        const visiblePageBlocks = pageBlocks.filter(block => block.node);
        const blocksReorderable = Object.hasOwn(BLOCK_ORDER_DEFAULTS, activePage) && visiblePageBlocks.length > 1 && !metricDetail;
        const visibleBlockIds = visiblePageBlocks.map(block => block.id);
        let pageNodes = visiblePageBlocks.map(block => blocksReorderable ? wrapReorderableBlock(activePage, block.id, block.node, visibleBlockIds) : block.node);
        pageNodes = pageNodes.filter(Boolean);

        let metricDetailNode = null;
        const activeMetric = metricDetail ? statCards.find(card => card.metricId === metricDetail) : null;
        if (activeMetric) {
          const fmtT = value => formatTokensFor(metricDetail, value);
          const dTotal = view.totals;
          const dModels = view.models;
          const dSessions = view.sessions;
          const dOutput = dTotal.outputTokens;
          const dOutputPerRequest = dTotal.requests > 0 ? dOutput / dTotal.requests : null;
          const dPeakRequests = view.series.reduce((best, point) => point.requests > (best ? best.requests : 0) ? point : best, null);
          const dAvgReqPerSession = dTotal.sessionCount > 0 ? dTotal.requests / dTotal.sessionCount : null;
          const dSeriesLabel = point => view.period.seriesKind === 'hour'
            ? (point.label || String(point.key).padStart(2, '0') + ':00')
            : (point.key || point.label);
          const dPct = (part, whole) => whole > 0 ? Math.max(0, Math.min(100, part / whole * 100)) : 0;
          const dPctText = (part, whole) => whole > 0 ? formatPercent(part, whole) : '—';
          const dOne = value => value === null || !Number.isFinite(value) ? '—' : value.toLocaleString(isZh(locale) ? 'zh-CN' : 'en-US', { maximumFractionDigits: 1 });
          const dBar = percent => h('span', { className: 'tl-miniTrack tl-detailTrack', 'aria-hidden': true },
            h('span', { style: { width: Math.max(0, Math.min(100, percent || 0)) + '%' } }),
          );
          const dShare = (percent, text) => h('div', { className: 'tl-shareCell' }, dBar(percent), h('span', null, text));
          const dModelCell = model => h('div', { className: 'tl-modelCell' },
            h('span', { className: 'tl-provider', title: model.provider }, model.provider),
            h('span', { className: 'tl-modelName', title: model.key }, model.model),
          );
          const dSessionName = session => session.title || t('session.untitled') + ' · ' + shortId(session.id);
          const dTile = (key, label, value, hint, tone, title) => ({ key, label, value, hint, tone, title });
          const dTiles = tiles => h('div', { className: 'tl-dstatGrid' },
            ...tiles.filter(Boolean).map((tile, index) => h('div', {
              key: tile.key || 'tile-' + index,
              className: 'tl-dstat tl-statEnter' + (tile.tone ? ' tone-' + tile.tone : ''),
              style: index > 0 ? { animationDelay: Math.min(index * 35, 280) + 'ms' } : undefined,
            },
              h('span', { className: 'tl-dstatLabel' }, tile.label),
              h('strong', { className: 'tl-dstatValue', title: tile.title || undefined }, tile.value),
              tile.hint ? h('span', { className: 'tl-dstatHint' }, tile.hint) : null,
            )),
          );
          const dTable = (key, title, hint, columns, rows, emptyText, scroll) => h('section', { key, className: 'tl-card tl-detailCard' },
            h('div', { className: 'tl-cardHead' },
              h('div', null,
                h('h2', { className: 'tl-cardTitle' }, title),
                hint ? h('p', { className: 'tl-cardHint' }, hint) : null,
              ),
              h('span', { className: 'tl-chip' }, formatInteger(rows.length)),
            ),
            h('div', { className: 'tl-tableWrap' + (scroll ? ' tl-scrollWrap' : '') },
              h('table', { className: 'tl-table tl-detailDataTable', 'aria-label': title },
                h('thead', null, h('tr', null, ...columns.map((col, i) => h(Th, {
                  key: 'h-' + i,
                  label: col.label,
                  num: col.num !== false,
                  className: col.className || '',
                })))),
                h('tbody', null,
                  rows.length === 0
                    ? h('tr', null, h('td', { className: 'tl-emptyRow', colSpan: columns.length }, emptyText || t('detail.noModels')))
                    : rows,
                ),
              ),
            ),
          );

          const dModelHitRows = [...dModels].sort((a, b) => (b.inputTokens || 0) - (a.inputTokens || 0)).map(model => h('tr', { key: model.key },
            h('td', null, dModelCell(model)),
            h('td', { className: 'tl-num', title: formatInteger(model.inputTokens) }, fmtT(model.inputTokens)),
            h('td', { className: 'tl-num', title: formatInteger(model.cacheReadTokens) }, fmtT(model.cacheReadTokens)),
            h('td', { className: 'tl-num' },
              model.hitRate === null ? '—' : dShare(model.hitRate, dPctText(model.cacheReadTokens, model.inputTokens))),
          ));
          const dSessionHitRows = [...dSessions].filter(session => session.inputTokens > 0)
            .sort((a, b) => b.inputTokens - a.inputTokens).slice(0, 12)
            .map((session, index) => h('tr', { key: session.id || 's-hit-' + index },
              h('td', { title: session.id || undefined }, dSessionName(session)),
              h('td', { className: 'tl-num', title: formatInteger(session.inputTokens) }, fmtT(session.inputTokens)),
              h('td', { className: 'tl-num', title: formatInteger(session.cacheReadTokens) }, fmtT(session.cacheReadTokens)),
              h('td', { className: 'tl-num' },
                session.hitRate === null ? '—' : dShare(session.hitRate, dPctText(session.cacheReadTokens, session.inputTokens))),
            ));
          const dSessionCacheRows = [...dSessions].filter(session => session.cacheReadTokens > 0)
            .sort((a, b) => b.cacheReadTokens - a.cacheReadTokens).slice(0, 12)
            .map((session, index) => h('tr', { key: session.id || 's-cache-' + index },
              h('td', { title: session.id || undefined }, dSessionName(session)),
              h('td', { className: 'tl-num', title: formatInteger(session.cacheReadTokens) }, fmtT(session.cacheReadTokens)),
              h('td', { className: 'tl-num', title: formatInteger(session.inputTokens) }, fmtT(session.inputTokens)),
              h('td', { className: 'tl-num' },
                session.hitRate === null ? '—' : dShare(session.hitRate, dPctText(session.cacheReadTokens, session.inputTokens))),
            ));

          const dSections = [];
          if (metricDetail === 'tokens') {
            dSections.push(dTiles([
              dTile('in', t('detail.inputTotal'), fmtT(inputTokens), t('detail.shareOfTotal', { percent: dPctText(inputTokens, totalAll) }), 'brand'),
              dTile('out', t('category.output'), fmtT(dOutput), t('detail.shareOfTotal', { percent: dPctText(dOutput, totalAll) }), 'warn'),
              dTile('read', t('category.cacheRead'), fmtT(cacheReadTokens), t('detail.shareOfInput', { percent: dPctText(cacheReadTokens, inputTokens) }), 'success'),
              dTile('write', t('category.cacheWrite'), fmtT(dTotal.cacheWriteTokens), t('detail.shareOfInput', { percent: dPctText(dTotal.cacheWriteTokens, inputTokens) }), 'brand'),
              dTile('uncached', t('category.uncached'), fmtT(dTotal.uncachedInputTokens), t('detail.shareOfInput', { percent: dPctText(dTotal.uncachedInputTokens, inputTokens) }), 'brand'),
            ]));
            dSections.push(breakdown);
            dSections.push(detailTable);
          } else if (metricDetail === 'cost') {
            dSections.push(dTiles([
              dTile('total', t('stats.cost'), activeMetric.value, costHint, 'brand', activeMetric.title),
              dTile('priced', t('detail.pricedModels'), formatInteger(view.pricedModels), t('detail.modelCoverage', { priced: formatInteger(view.pricedModels), total: formatInteger(dModels.length) }), 'success'),
              dTile('unpriced', t('detail.unpricedTokens'), fmtT(view.unpricedTokens), t('detail.shareOfTotal', { percent: dPctText(view.unpricedTokens, totalAll) }), 'warn'),
              dTile('saved', t('stats.cacheSaved'), view.pricedModels > 0 ? formatCost(view.cacheSavings) : '—', view.pricedModels > 0 ? t('stats.cacheSavedHint') : t('stats.cacheSavedHintNone'), 'success'),
            ]));
            const dCostTypeRows = categories.map(cat => h('tr', { key: cat.key },
              h('td', null, h('div', { className: 'tl-catName' },
                h('span', { className: 'tl-dot ' + cat.dot, 'aria-hidden': true }),
                h('span', null, cat.label),
              )),
              h('td', { className: 'tl-num', title: formatInteger(cat.tokens) }, fmtT(cat.tokens)),
              h('td', { className: 'tl-num tl-strong' }, view.pricedModels > 0 ? formatCost(cat.cost) : '—'),
              h('td', { className: 'tl-num' }, view.totalCost > 0 ? dShare(dPct(cat.cost, view.totalCost), dPctText(cat.cost, view.totalCost)) : '—'),
            ));
            const dCostModelRows = [...dModels].sort((a, b) => (b.cost || 0) - (a.cost || 0)).map(model => h('tr', { key: model.key },
              h('td', null, dModelCell(model)),
              h('td', { className: 'tl-num' },
                model.priced ? h('span', { className: 'tl-strong' }, formatCost(model.cost)) : h('span', { className: 'tl-tag is-warn' }, t('model.unpriced'))),
              h('td', { className: 'tl-num', title: formatInteger(model.totalTokens) }, fmtT(model.totalTokens)),
              h('td', { className: 'tl-num' }, model.priced && view.totalCost > 0 ? dShare(dPct(model.cost, view.totalCost), dPctText(model.cost, view.totalCost)) : '—'),
            ));
            dSections.push(dTable('d-cost-type', t('detail.costByType'), null, [
              { label: t('table.category'), num: false },
              { label: t('table.tokens') },
              { label: t('table.estimatedCost') },
              { label: t('detail.costShare') },
            ], dCostTypeRows, t('detail.noModels'), false));
            dSections.push(dTable('d-cost-model', t('detail.costByModel'), null, [
              { label: t('table.model'), num: false },
              { label: t('table.estimatedCost') },
              { label: t('table.total') },
              { label: t('detail.costShare') },
            ], dCostModelRows, t('detail.noModels'), true));
          } else if (metricDetail === 'hitRate') {
            dSections.push(dTiles([
              dTile('read', t('category.cacheRead'), fmtT(cacheReadTokens), t('detail.shareOfInput', { percent: dPctText(cacheReadTokens, inputTokens) }), 'success'),
              dTile('input', t('detail.inputTotal'), fmtT(inputTokens), t('detail.shareOfTotal', { percent: dPctText(inputTokens, totalAll) }), 'brand'),
              dTile('uncached', t('category.uncached'), fmtT(dTotal.uncachedInputTokens), t('detail.shareOfInput', { percent: dPctText(dTotal.uncachedInputTokens, inputTokens) }), 'brand'),
              dTile('write', t('category.cacheWrite'), fmtT(dTotal.cacheWriteTokens), t('detail.shareOfInput', { percent: dPctText(dTotal.cacheWriteTokens, inputTokens) }), 'warn'),
            ]));
            dSections.push(dTable('d-model-hit', t('detail.modelHitRate'), null, [
              { label: t('table.model'), num: false },
              { label: t('detail.inputTotal') },
              { label: t('table.cacheRead') },
              { label: t('table.hitRate') },
            ], dModelHitRows, t('detail.noModels'), true));
            dSections.push(dTable('d-session-hit', t('detail.sessionHitRate'), null, [
              { label: t('table.session'), num: false },
              { label: t('detail.inputTotal') },
              { label: t('table.cacheRead') },
              { label: t('table.hitRate') },
            ], dSessionHitRows, t('detail.noSessions'), true));
          } else if (metricDetail === 'sessions') {
            dSections.push(dTiles([
              dTile('active', t('detail.activeSessions'), formatInteger(dTotal.activeSessionCount), t('detail.shareOfTotal', { percent: dPctText(dTotal.activeSessionCount, dTotal.sessionCount) }), 'success'),
              dTile('requests', t('stats.requests'), formatInteger(dTotal.requests), t('stats.requestsHint', { avg: avgPerRequest === null ? '—' : fmtT(avgPerRequest) }), 'brand'),
              dTile('avg', t('stats.avgSession'), avgPerSession === null ? '—' : fmtT(avgPerSession), t('stats.avgSessionHint', { sessions: formatInteger(dTotal.sessionCount) }), 'brand'),
              dTile('models', t('detail.modelsUsed'), formatInteger(dTotal.modelCount), null, 'warn'),
            ]));
            dSections.push(sessionsTable);
          } else if (metricDetail === 'cacheRead') {
            dSections.push(dTiles([
              dTile('rate', t('stats.hitRate'), cacheHitText, cacheShare === null ? t('stats.hitHintEmpty') : t('stats.hitHint', { read: fmtT(cacheReadTokens), input: fmtT(inputTokens) }), 'brand'),
              dTile('input', t('detail.inputTotal'), fmtT(inputTokens), t('detail.shareOfTotal', { percent: dPctText(inputTokens, totalAll) }), 'success'),
              dTile('uncached', t('category.uncached'), fmtT(dTotal.uncachedInputTokens), t('detail.shareOfInput', { percent: dPctText(dTotal.uncachedInputTokens, inputTokens) }), 'brand'),
              dTile('saved', t('stats.cacheSaved'), view.pricedModels > 0 ? formatCost(view.cacheSavings) : '—', view.pricedModels > 0 ? t('stats.cacheSavedHint') : t('stats.cacheSavedHintNone'), 'success'),
            ]));
            dSections.push(dTable('d-model-cache', t('detail.modelCacheRead'), null, [
              { label: t('table.model'), num: false },
              { label: t('detail.inputTotal') },
              { label: t('table.cacheRead') },
              { label: t('table.hitRate') },
            ], dModelHitRows, t('detail.noModels'), true));
            dSections.push(dTable('d-session-cache', t('detail.sessionCacheRead'), null, [
              { label: t('table.session'), num: false },
              { label: t('table.cacheRead') },
              { label: t('detail.inputTotal') },
              { label: t('table.hitRate') },
            ], dSessionCacheRows, t('detail.noSessions'), true));
          } else if (metricDetail === 'requests') {
            dSections.push(dTiles([
              dTile('avg', t('stats.avgRequest'), avgPerRequest === null ? '—' : fmtT(avgPerRequest), t('stats.avgRequestHint', { requests: formatInteger(dTotal.requests) }), 'brand'),
              dTile('perSession', t('detail.requestsPerSession'), dOne(dAvgReqPerSession), t('detail.sessionCountHint', { count: formatInteger(dTotal.sessionCount) }), 'success'),
              dTile('peak', t('detail.peakRequests'), dPeakRequests ? formatInteger(dPeakRequests.requests) : '—', dPeakRequests ? dSeriesLabel(dPeakRequests) : t('detail.noPoints'), 'warn'),
              dTile('points', t('detail.activePoints'), formatInteger(view.series.filter(point => point.requests > 0).length), t('detail.pointsCountHint', { count: formatInteger(view.series.length) }), 'brand'),
            ]));
            const dRequestModelRows = [...dModels].sort((a, b) => b.requests - a.requests).map(model => h('tr', { key: model.key },
              h('td', null, dModelCell(model)),
              h('td', { className: 'tl-num', title: formatInteger(model.requests) }, formatInteger(model.requests)),
              h('td', { className: 'tl-num', title: model.requests > 0 ? formatInteger(Math.round(model.totalTokens / model.requests)) + ' ' + tokenUnit : undefined }, model.requests > 0 ? fmtT(model.totalTokens / model.requests) : '—'),
              h('td', { className: 'tl-num' }, dTotal.requests > 0 ? dShare(dPct(model.requests, dTotal.requests), dPctText(model.requests, dTotal.requests)) : '—'),
            ));
            dSections.push(dTable('d-model-requests', t('detail.requestsByModel'), null, [
              { label: t('table.model'), num: false },
              { label: t('table.requests') },
              { label: t('table.avgPerRequest') },
              { label: t('table.share') },
            ], dRequestModelRows, t('detail.noModels'), true));
            const dBusiestRows = [...view.series].filter(point => point.requests > 0)
              .sort((a, b) => (b.requests - a.requests) || (b.tokens - a.tokens)).slice(0, 10)
              .map((point, index) => h('tr', { key: point.key || 'busy-' + index },
                h('td', null, dSeriesLabel(point)),
                h('td', { className: 'tl-num' }, formatInteger(point.requests)),
                h('td', { className: 'tl-num', title: formatInteger(point.tokens) }, fmtT(point.tokens)),
                h('td', { className: 'tl-num' }, dTotal.requests > 0 ? dShare(dPct(point.requests, dTotal.requests), dPctText(point.requests, dTotal.requests)) : '—'),
              ));
            dSections.push(dTable('d-busiest', t('detail.busiestPoints'), null, [
              { label: t('detail.timePoint'), num: false },
              { label: t('table.requests') },
              { label: t('table.tokens') },
              { label: t('table.share') },
            ], dBusiestRows, t('detail.noPoints'), true));
          } else if (metricDetail === 'avgRequest') {
            dSections.push(dTiles([
              dTile('tokens', t('stats.tokens'), fmtT(totalAll), t('stats.tokensHint', { input: fmtT(inputTokens), output: fmtT(dOutput) }), 'brand'),
              dTile('requests', t('stats.requests'), formatInteger(dTotal.requests), null, 'success'),
              dTile('perSession', t('detail.requestsPerSession'), dOne(dAvgReqPerSession), t('detail.sessionCountHint', { count: formatInteger(dTotal.sessionCount) }), 'brand'),
            ]));
            const dMaxModelAvg = dModels.reduce((max, model) => Math.max(max, model.requests > 0 ? model.totalTokens / model.requests : 0), 0);
            const dModelAvgRows = [...dModels].filter(model => model.requests > 0)
              .sort((a, b) => (b.totalTokens / b.requests) - (a.totalTokens / a.requests))
              .map(model => {
                const avg = model.totalTokens / model.requests;
                return h('tr', { key: model.key },
                  h('td', null, dModelCell(model)),
                  h('td', { className: 'tl-num' }, formatInteger(model.requests)),
                  h('td', { className: 'tl-num', title: formatInteger(model.totalTokens) }, fmtT(model.totalTokens)),
                  h('td', { className: 'tl-num', title: formatInteger(Math.round(avg)) + ' ' + tokenUnit },
                    dShare(dMaxModelAvg > 0 ? avg / dMaxModelAvg * 100 : 0, fmtT(avg))),
                );
              });
            dSections.push(dTable('d-model-avg', t('detail.avgByModel'), null, [
              { label: t('table.model'), num: false },
              { label: t('table.requests') },
              { label: t('table.total') },
              { label: t('table.avgPerRequest') },
            ], dModelAvgRows, t('detail.noModels'), true));
            const dSessionAvgSource = [...dSessions].filter(session => session.requests > 0)
              .map(session => ({ session, avg: session.totalTokens / session.requests }));
            const dMaxSessionAvg = dSessionAvgSource.reduce((max, item) => Math.max(max, item.avg), 0);
            const dSessionAvgRows = dSessionAvgSource.sort((a, b) => b.avg - a.avg).slice(0, 12)
              .map((item, index) => h('tr', { key: item.session.id || 's-avg-' + index },
                h('td', { title: item.session.id || undefined }, dSessionName(item.session)),
                h('td', { className: 'tl-num' }, formatInteger(item.session.requests)),
                h('td', { className: 'tl-num', title: formatInteger(Math.round(item.avg)) + ' ' + tokenUnit },
                  dShare(dMaxSessionAvg > 0 ? item.avg / dMaxSessionAvg * 100 : 0, fmtT(item.avg))),
              ));
            dSections.push(dTable('d-session-avg', t('detail.avgBySession'), null, [
              { label: t('table.session'), num: false },
              { label: t('table.requests') },
              { label: t('table.avgPerRequest') },
            ], dSessionAvgRows, t('detail.noSessions'), true));
          } else if (metricDetail === 'avgSession') {
            dSections.push(dTiles([
              dTile('tokens', t('stats.tokens'), fmtT(totalAll), t('stats.tokensHint', { input: fmtT(inputTokens), output: fmtT(dOutput) }), 'brand'),
              dTile('sessions', t('stats.sessions'), formatInteger(dTotal.sessionCount), null, 'success'),
              dTile('requests', t('stats.requests'), formatInteger(dTotal.requests), null, 'warn'),
              dTile('perSession', t('detail.requestsPerSession'), dOne(dAvgReqPerSession), t('detail.sessionCountHint', { count: formatInteger(dTotal.sessionCount) }), 'brand'),
            ]));
            dSections.push(sessionsTable);
          } else if (metricDetail === 'peak') {
            dSections.push(dTiles([
              dTile('time', t('detail.peakTime'), peakPoint ? peakLabel : '—', peakPoint ? t(view.period.seriesKind === 'hour' ? 'stats.peakHintHour' : 'stats.peakHintDay', { label: peakLabel }) : t('stats.peakHintEmpty'), 'brand'),
              dTile('share', t('detail.peakShare'), peakPoint ? dPctText(peakPoint.tokens, totalAll) : '—', peakPoint ? fmtT(peakPoint.tokens) : null, 'warn'),
              dTile('requests', t('detail.peakRequestsAtPoint'), peakPoint ? formatInteger(peakPoint.requests) : '—', null, 'success'),
              dTile('avgPerPoint', t('detail.avgPerPoint'), view.series.length > 0 ? fmtT(totalAll / view.series.length) : '—', t('detail.pointsCountHint', { count: formatInteger(view.series.length) }), 'brand'),
            ]));
            const dPeakRows = [...view.series].filter(point => point.tokens > 0)
              .sort((a, b) => (b.tokens - a.tokens) || (b.requests - a.requests)).slice(0, 10)
              .map((point, index) => h('tr', { key: point.key || 'peak-' + index },
                h('td', { className: 'tl-strong' }, formatInteger(index + 1)),
                h('td', null, dSeriesLabel(point)),
                h('td', { className: 'tl-num tl-strong', title: formatInteger(point.tokens) }, fmtT(point.tokens)),
                h('td', { className: 'tl-num' }, formatInteger(point.requests)),
                h('td', { className: 'tl-num' }, totalAll > 0 ? dShare(dPct(point.tokens, totalAll), dPctText(point.tokens, totalAll)) : '—'),
              ));
            dSections.push(dTable('d-top-points', t('detail.topPoints'), null, [
              { label: t('detail.rank'), num: false },
              { label: t('detail.timePoint'), num: false },
              { label: t('table.tokens') },
              { label: t('table.requests') },
              { label: t('table.share') },
            ], dPeakRows, t('detail.noPoints'), true));
          } else if (metricDetail === 'outputShare') {
            dSections.push(dTiles([
              dTile('share', t('stats.outputShare'), activeMetric.value, activeMetric.hint, 'warn'),
              dTile('output', t('category.output'), fmtT(dOutput), t('detail.shareOfTotal', { percent: dPctText(dOutput, totalAll) }), 'brand'),
              dTile('perRequest', t('detail.outputPerRequest'), dOutputPerRequest === null ? '—' : fmtT(dOutputPerRequest), t('detail.requestsCountHint', { requests: formatInteger(dTotal.requests) }), 'brand'),
              dTile('requests', t('stats.requests'), formatInteger(dTotal.requests), null, 'success'),
            ]));
            const dOutputModelRows = [...dModels].sort((a, b) => b.outputTokens - a.outputTokens).map(model => h('tr', { key: model.key },
              h('td', null, dModelCell(model)),
              h('td', { className: 'tl-num', title: formatInteger(model.outputTokens) }, fmtT(model.outputTokens)),
              h('td', { className: 'tl-num', title: formatInteger(model.totalTokens) }, fmtT(model.totalTokens)),
              h('td', { className: 'tl-num' }, model.totalTokens > 0 ? dShare(dPct(model.outputTokens, model.totalTokens), dPctText(model.outputTokens, model.totalTokens)) : '—'),
            ));
            dSections.push(dTable('d-output-model', t('detail.modelOutput'), null, [
              { label: t('table.model'), num: false },
              { label: t('table.output') },
              { label: t('table.total') },
              { label: t('table.share') },
            ], dOutputModelRows, t('detail.noModels'), true));
          } else if (metricDetail === 'cacheSaved') {
            dSections.push(dTiles([
              dTile('saved', t('stats.cacheSaved'), activeMetric.value, activeMetric.hint, 'success'),
              dTile('read', t('stats.cacheRead'), fmtT(cacheReadTokens), cacheShare === null ? t('stats.hitHintEmpty') : t('stats.hitHint', { read: fmtT(cacheReadTokens), input: fmtT(inputTokens) }), 'brand'),
              dTile('priced', t('detail.pricedModels'), formatInteger(view.pricedModels), t('detail.modelCoverage', { priced: formatInteger(view.pricedModels), total: formatInteger(dModels.length) }), 'success'),
              dTile('unpriced', t('detail.unpricedTokens'), fmtT(view.unpricedTokens), t('detail.shareOfTotal', { percent: dPctText(view.unpricedTokens, totalAll) }), 'warn'),
            ]));
            const dSavedModels = [...dModels].map(model => {
              const diff = model.priced && model.rates ? Math.max(0, model.rates.input - model.rates.cacheRead) : null;
              const saved = diff === null ? null : model.cacheReadTokens * diff / 1e6;
              return { model, diff, saved };
            }).sort((a, b) => (b.saved || 0) - (a.saved || 0));
            const dSavedModelRows = dSavedModels.map(({ model, diff, saved }) => h('tr', { key: model.key },
              h('td', null, dModelCell(model)),
              h('td', { className: 'tl-num', title: formatInteger(model.cacheReadTokens) }, fmtT(model.cacheReadTokens)),
              h('td', { className: 'tl-num' }, diff === null ? '—' : formatCost(diff) + ' / M'),
              h('td', { className: 'tl-num tl-strong' },
                saved === null ? h('span', { className: 'tl-tag is-warn' }, t('model.unpriced')) : formatCost(saved)),
              h('td', { className: 'tl-num' },
                saved !== null && view.cacheSavings > 0 ? dShare(dPct(saved, view.cacheSavings), dPctText(saved, view.cacheSavings)) : '—'),
            ));
            dSections.push(dTable('d-saved-model', t('detail.savingsByModel'), null, [
              { label: t('table.model'), num: false },
              { label: t('table.cacheRead') },
              { label: t('detail.unitPriceDiff') },
              { label: t('detail.savings') },
              { label: t('detail.savingsShare') },
            ], dSavedModelRows, t('detail.noModels'), true));
          }

          const dFormulaKeys = {
            tokens: 'detail.formula.tokens',
            cost: 'detail.formula.cost',
            hitRate: 'detail.formula.hitRate',
            sessions: 'detail.formula.sessions',
            cacheRead: 'detail.formula.hitRate',
            requests: 'detail.formula.requests',
            avgRequest: 'detail.formula.avgRequest',
            avgSession: 'detail.formula.avgSession',
            peak: 'detail.formula.peak',
            outputShare: 'detail.formula.outputShare',
            cacheSaved: 'detail.formula.cacheSaved',
          };
          const dFormulaKey = dFormulaKeys[metricDetail];
          const dHero = h('section', { id: 'tl-metric-detail', className: 'tl-card tl-detailHero', 'aria-label': activeMetric.label },
            h('div', { className: 'tl-detailHeroTop' },
              h('button', {
                type: 'button',
                className: 'tl-btn tl-btnSmall tl-detailBack',
                onClick: closeMetricDetail,
                title: t('detail.backTitle', { page: t('page.nav.' + activePage) }),
              }, h(ChevronLeftIcon, { size: 14 }), t('detail.back')),
              h('span', { className: 'tl-detailCrumb' }, t('page.nav.' + activePage) + ' / ' + activeMetric.label),
              h('span', { className: 'tl-chip', title: rangeLabel }, t('filter.rangeSummary', { range: rangeLabel })),
            ),
            h('div', { className: 'tl-detailHeroMain' },
              h('span', {
                className: 'tl-detailHeroIcon' + (activeMetric.tone ? ' tone-' + activeMetric.tone : '') + (activeMetric.accent ? ' is-accent' : ''),
                'aria-hidden': true,
              }, h(activeMetric.icon, { size: 26 })),
              h('div', { className: 'tl-detailHeroText' },
                h('div', { className: 'tl-detailHeroLabel' }, activeMetric.label),
                h('div', { id: 'tl-metric-detail-title', className: 'tl-detailHeroValue', tabIndex: -1, title: activeMetric.title || undefined }, activeMetric.value),
                activeMetric.hint ? h('div', { className: 'tl-detailHeroHint' }, activeMetric.hint) : null,
                typeof activeMetric.progress === 'number'
                  ? h('div', {
                    className: 'tl-statBar tl-detailHeroBar',
                    role: 'progressbar',
                    'aria-label': activeMetric.label,
                    'aria-valuemin': 0,
                    'aria-valuemax': 100,
                    'aria-valuenow': Math.round(Math.max(0, Math.min(100, activeMetric.progress))),
                  }, h('span', { style: { width: Math.max(0, Math.min(100, activeMetric.progress)) + '%' } }))
                  : null,
              ),
            ),
          );
          const dRecentCard = buildRecentSessionsCard(fmtT, { key: 'd-recent', detailStyle: true });
          const dNodes = [dHero, ...dSections.filter(Boolean), dRecentCard];
          if (dFormulaKey) {
            dNodes.push(h('div', { className: 'tl-detailFormula' },
              h('span', { className: 'tl-detailFormulaIcon', 'aria-hidden': true }, h(InfoIcon, { size: 15 })),
              h('p', null, h('strong', null, t('detail.formulaLabel')), t(dFormulaKey)),
            ));
          }
          metricDetailNode = h('div', { className: 'tl-metricDetail' }, ...dNodes);
        }
        const activeSessionDetail = !metricDetail && sessionDetailId
          ? view.sessions.find(session => session.id === sessionDetailId) || null
          : null;
        if (metricDetailNode) {
          pageNodes = [metricDetailNode];
        } else if (activeSessionDetail) {
          pageNodes = [buildSessionDetailNode(activeSessionDetail)];
        } else if (pageNodes.length === 0) {
          pageNodes.push(h('section', { key: 'page-empty', className: 'tl-card tl-pageEmpty' },
            h('span', { className: 'tl-pageEmptyIcon', 'aria-hidden': true }, h(GridIcon, { size: 24 })),
            h('p', { className: 'tl-pageEmptyTitle' }, t('page.emptyTitle')),
            h('p', { className: 'tl-pageEmptyHint' }, t('page.emptyHint')),
            h('button', {
              type: 'button',
              className: 'tl-btn',
              onClick: () => {
                setSettingsOpen(true);
                setSettingsTab(activePage === 'overview' && !metricDetail ? 'overview' : 'sections');
                setConfirmReset(false);
              },
            }, h(SlidersIcon, { size: 14 }), t('page.emptyAction')),
          ));
        }

        const overviewCustomizeButton = activePage === 'overview' && !metricDetail && !activeSessionDetail
          ? h('button', {
            type: 'button',
            className: 'tl-btn tl-btnSmall tl-overviewCustomize',
            onClick: () => {
              setSettingsOpen(true);
              setSettingsTab('overview');
              setConfirmReset(false);
            },
          }, h(SlidersIcon, { size: 14 }), t('overview.customize'))
          : null;
        content = h(React.Fragment, null,
          overviewCustomizeButton ? h('div', { className: 'tl-pageNavRow' }, pageNav, overviewCustomizeButton) : pageNav,
          banners.length > 0 ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, ...banners) : null,
          h('div', {
            key: activePage + (metricDetail ? ':detail-' + metricDetail : '') + (activeSessionDetail ? ':session-' + activeSessionDetail.id : ''),
            id: 'tl-page-body',
            role: 'tabpanel',
            'aria-labelledby': 'tl-page-tab-' + activePage,
            className: 'tl-pageBody tl-tabPane',
          }, ...pageNodes),
          referenceNotice,
          h('footer', { className: 'tl-footer' },
            h('p', null, t('footer.source')),
            h('p', null, t('footer.reference')),
            h('p', null, t('footer.disclaimer')),
          ),
        );
      } else {
        content = null;
      }

      const rootClass = 'tl-root'
        + (display.density === 'compact' ? ' is-compact' : '')
        + (display.width === 'wide' ? ' is-wide' : '')
        + (display.theme && display.theme !== 'default' ? ' is-theme-' + display.theme : '')
        + ' is-bg-' + (BG_STYLE_OPTIONS.includes(display.bgStyle) ? display.bgStyle : 'theme')
        + ' is-glass-l' + Math.max(1, Math.min(5, Math.round(Number(display.glassLevel) || 3)))
        + ' is-liquid-l' + Math.max(1, Math.min(5, Math.round(Number(display.liquidLevel) || 3)))
        + ' is-motion-' + display.motion;
      const accentToken = ACCENT_TOKENS[display.accent] || ACCENT_TOKENS.brand;
      const bgIntensity = Math.max(0, Math.min(100, Number.isFinite(display.bgIntensity) ? display.bgIntensity : BG_DEFAULTS.bgIntensity));
      const mediaSrc = display.bgStyle === 'media'
        ? (display.bgMediaId ? bgMediaObjectUrl : (isPlayableBgMediaUrl(display.bgMediaUrl) ? String(display.bgMediaUrl).trim() : ''))
        : '';
      const rootStyle = { '--tl-accent': 'var(' + accentToken + ')', '--tl-bg-intensity': String(bgIntensity / 100) };
      if (display.bgColors === 'custom') {
        const bgA = display.bgPrimary || BG_DEFAULTS.bgPrimary;
        const bgB = display.bgSecondary || BG_DEFAULTS.bgSecondary;
        rootStyle['--tl-bg-1'] = bgA;
        rootStyle['--tl-bg-2'] = bgB;
        rootStyle['--tl-bg-3'] = 'color-mix(in srgb, ' + bgA + ' 50%, ' + bgB + ')';
        rootStyle['--tl-bg-4'] = 'color-mix(in srgb, ' + bgB + ' 65%, ' + bgA + ')';
      }
      const sponsorDialog = sponsorOpen ? h('div', {
        className: 'tl-sponsorOverlay',
        onClick: event => { if (event.target === event.currentTarget) setSponsorOpen(false); },
      },
        h('section', {
          id: 'tl-sponsor-dialog',
          className: 'tl-sponsorCard',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'tl-sponsor-title',
        },
          h('div', { className: 'tl-sponsorHead' },
            h('div', { className: 'tl-sponsorTitleWrap' },
              h('span', { className: 'tl-sponsorIcon', 'aria-hidden': true }, h(HeartIcon, { size: 18 })),
              h('h2', { id: 'tl-sponsor-title', className: 'tl-sponsorTitle' }, t('sponsor.title')),
            ),
            h('button', {
              type: 'button',
              ref: sponsorCloseRef,
              className: 'tl-iconBtn tl-sponsorClose',
              'aria-label': t('sponsor.close'),
              title: t('sponsor.close'),
              onClick: () => setSponsorOpen(false),
            }, h(CloseIcon, { size: 14 })),
          ),
          h('div', { className: 'tl-sponsorBody', id: 'tl-sponsor-content' },
            SPONSOR_CONTENT ? h('div', { className: 'tl-sponsorContent' }, SPONSOR_CONTENT) : h('p', { className: 'tl-sponsorEmpty' }, t('sponsor.empty')),
          ),
        ),
      ) : null;
      const activeTourStep = tourStep >= 0 && tourStep < tourSteps.length ? tourSteps[tourStep] : null;
      const tourOverlay = activeTourStep ? h('div', {
        className: 'tl-tourLayer',
        ref: tourLayerRef,
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('tour.label'),
        'data-tour-active': activeTourStep.id,
      },
        h('div', { className: 'tl-tourScrim', 'aria-hidden': true }),
        tourBox && tourBox.spotStyle ? h('div', { className: 'tl-tourSpot', 'aria-hidden': true, style: tourBox.spotStyle }) : null,
        h('div', {
          key: activeTourStep.id,
          className: 'tl-tourCard',
          style: tourBox && tourBox.cardStyle ? tourBox.cardStyle : { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' },
        },
          h('div', { className: 'tl-tourMeta' },
            h('span', { className: 'tl-tourDots', 'aria-hidden': true },
              ...tourSteps.map((stepItem, index) => h('span', {
                key: stepItem.id,
                className: 'tl-tourDot' + (index === tourStep ? ' is-active' : '') + (index < tourStep ? ' is-done' : ''),
              })),
            ),
            h('span', { className: 'tl-tourCount' }, String(tourStep + 1) + ' / ' + String(tourSteps.length)),
          ),
          h('h2', { className: 'tl-tourTitle' }, activeTourStep.title),
          h('p', { className: 'tl-tourBody' }, activeTourStep.body),
          h('div', { className: 'tl-tourActions' },
            h('button', { type: 'button', className: 'tl-tourSkip', onClick: finishTour }, t('tour.skip')),
            h('div', { className: 'tl-tourNav' },
              tourStep > 0 ? h('button', { type: 'button', className: 'tl-btn tl-btnSmall tl-tourPrev', onClick: () => goToTourStep(tourStep - 1) }, t('tour.prev')) : null,
              h('button', {
                type: 'button',
                ref: tourNextRef,
                className: 'tl-btn tl-btnSmall is-brand tl-tourNext',
                onClick: () => goToTourStep(tourStep + 1),
              }, tourStep === tourSteps.length - 1 ? t('tour.done') : t('tour.next')),
            ),
          ),
        ),
      ) : null;
      return h('div', {
        className: rootClass,
        style: rootStyle,
      },
        h('style', null, CSS),
        h('div', { className: 'tl-ambient', 'aria-hidden': true },
          h('span', { className: 'tl-ambientBlob is-1' }),
          h('span', { className: 'tl-ambientBlob is-2' }),
          h('span', { className: 'tl-ambientBlob is-3' }),
          h('span', { className: 'tl-ambientBlob is-4' }),
          h('span', { className: 'tl-ambientGrain' }),
        ),
        mediaSrc ? h('div', {
          className: 'tl-mediaBoard',
          'aria-hidden': true,
          style: { '--tl-media-opacity': String(bgIntensity / 100), '--tl-media-fit': display.bgMediaFit === 'contain' ? 'contain' : 'cover' },
        },
          display.bgMediaKind === 'video'
            ? h('video', { className: 'tl-mediaEl', src: mediaSrc, autoPlay: true, loop: true, muted: true, playsInline: true, preload: 'auto' })
            : h('img', { className: 'tl-mediaEl', src: mediaSrc, alt: '' }),
          h('span', { className: 'tl-mediaScrim' }),
        ) : null,
        h('div', { className: 'tl-inner' }, header, settingsPanel, toolbar, content),
        sponsorDialog,
        tourOverlay,
      );
    }

    function PricingEditor({ models, overrides, t, onSave, onCancel }) {
      const [draft, setDraft] = useState(() => {
        const next = {};
        for (const model of models) {
          const rates = effectiveRates(model, overrides);
          next[model.key] = rates
            ? {
              input: String(rates.input),
              cacheRead: String(rates.cacheRead),
              cacheWrite: String(rates.cacheWrite),
              output: String(rates.output),
            }
            : { input: '', cacheRead: '', cacheWrite: '', output: '' };
        }
        return next;
      });
      const [error, setError] = useState(null);
      const [invalid, setInvalid] = useState(() => new Set());
      const containerRef = useRef(null);

      useEffect(() => {
        setDraft((previous) => {
          let changed = false;
          const next = { ...previous };
          for (const model of models) {
            if (next[model.key]) continue;
            const rates = effectiveRates(model, overrides);
            next[model.key] = rates
              ? {
                input: String(rates.input),
                cacheRead: String(rates.cacheRead),
                cacheWrite: String(rates.cacheWrite),
                output: String(rates.output),
              }
              : { input: '', cacheRead: '', cacheWrite: '', output: '' };
            changed = true;
          }
          return changed ? next : previous;
        });
      }, [models, overrides]);

      function update(key, field, value) {
        setDraft(previous => ({
          ...previous,
          [key]: { ...(previous[key] || { input: '', cacheRead: '', cacheWrite: '', output: '' }), [field]: value },
        }));
        setInvalid((previous) => {
          const cell = key + ':' + field;
          if (!previous.has(cell)) return previous;
          const next = new Set(previous);
          next.delete(cell);
          return next;
        });
      }

      function handleSave() {
        const next = { ...overrides };
        const bad = new Set();
        for (const model of models) {
          const row = draft[model.key] || { input: '', cacheRead: '', cacheWrite: '', output: '' };
          const raw = RATE_FIELDS.map(field => String(row[field] ?? '').trim());
          const reference = defaultRatesFor(model.model);
          if (raw.every(value => value === '')) {
            if (reference) next[model.key] = { unpriced: true };
            else delete next[model.key];
            continue;
          }
          let rowBad = false;
          RATE_FIELDS.forEach((field, index) => {
            const text = raw[index];
            const number = text === '' ? Number.NaN : Number(text);
            if (text === '' || !Number.isFinite(number) || number < 0) {
              bad.add(model.key + ':' + field);
              rowBad = true;
            }
          });
          if (rowBad) continue;
          const desired = {
            input: Number(raw[0]),
            cacheRead: Number(raw[1]),
            cacheWrite: Number(raw[2]),
            output: Number(raw[3]),
          };
          if (reference && ratesEqual(desired, reference)) {
            delete next[model.key];
          } else {
            next[model.key] = desired;
          }
        }
        if (bad.size > 0) {
          setInvalid(bad);
          setError(t('pricing.saveError'));
          window.requestAnimationFrame(() => {
            const first = containerRef.current?.querySelector('input[aria-invalid="true"]');
            if (first && typeof first.focus === 'function') first.focus();
          });
          return;
        }
        setInvalid(new Set());
        setError(null);
        onSave(next);
      }

      return h('div', {
        className: 'tl-editor',
        ref: containerRef,
        role: 'region',
        'aria-label': t('pricing.title'),
        tabIndex: -1,
      },
        h('p', { className: 'tl-editorNote' }, t('pricing.unitNote')),
        h('div', { className: 'tl-tableWrap' },
          h('table', { className: 'tl-table tl-priceTable', 'aria-label': t('pricing.title') },
            h('thead', null, h('tr', null,
              h('th', { scope: 'col' }, t('pricing.columnModel')),
              ...RATE_FIELDS.map(field => h(Th, { key: field, label: t('pricing.' + field), num: true })),
            )),
            h('tbody', null, ...models.map(model => h('tr', { key: model.key },
              h('td', null, h('div', { className: 'tl-modelCell' },
                h('span', { className: 'tl-provider', title: model.provider }, model.provider),
                h('span', { className: 'tl-modelName', title: model.key }, model.model),
              )),
              ...RATE_FIELDS.map((field) => {
                const cell = model.key + ':' + field;
                const isInvalid = invalid.has(cell);
                return h('td', { key: field, className: 'tl-num' },
                  h('input', {
                    type: 'text',
                    inputMode: 'decimal',
                    className: 'tl-input' + (isInvalid ? ' is-invalid' : ''),
                    value: draft[model.key]?.[field] ?? '',
                    placeholder: '—',
                    'aria-label': model.provider + '/' + model.model + ' ' + t('pricing.' + field),
                    'aria-invalid': isInvalid ? 'true' : undefined,
                    'aria-describedby': isInvalid && error ? 'tl-pricing-error' : undefined,
                    onChange: event => update(model.key, field, event.target.value),
                  }),
                );
              }),
            ))),
          ),
        ),
        error ? h('p', { id: 'tl-pricing-error', className: 'tl-editorError', role: 'alert' }, error) : null,
        h('div', { className: 'tl-editorActions' },
          h('button', { type: 'button', className: 'tl-btn', onClick: onCancel }, t('pricing.cancel')),
          h('button', { type: 'button', className: 'tl-btn is-brand', onClick: handleSave }, t('pricing.save')),
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH }), 'token-ledger: dictionaries');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'token-ledger',
        }, () => h(UsagePage, { ctx })));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'token-ledger',
          order: 35,
          label: () => t('nav.label'),
        }, LedgerIcon));
      },
    };
  },
});
