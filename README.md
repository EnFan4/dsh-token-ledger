# Token 账本（Token ledger）

在侧边栏添加一个全局的 **Token 账本** 面板，用来查看 DeepSeek Harness 中所有会话累计消耗的 Token，以及按模型单价估算出的费用。

面向 DeepSeek Harness `^0.3.0-rc.4` 的本地用量插件：数据只在本机读取与计算，不上传、不发起任何外部请求。

- **五个页面**：概览 / 趋势 / 模型 / 会话 / 全部，概览板块与指标卡都能拖动排序、自由开关。
- **看得更深**：会话搜索与三级详情面板、指标下钻、条形 / 圆环构成切换、时间与模型透视。
- **长得随你**：默认 / 深色 / 毛玻璃 / 液态玻璃四套主题，支持自定义背景板（含本地图片 / 视频）；独立「深色」模式使用哑光实体表面与高对比文字，不启用玻璃效果或背景板。
- **语言随你选**：页头右上角有一个 **English / 中文** 切换按钮，点击即可整页切换语言；中文界面下旁边再出现「简体 / 繁體」按钮。首次打开时在本地读取浏览器 / 操作系统的首选语言列表：第一首选语言是中文（包括 `zh-CN`、`zh-TW`、`zh-HK`、`zh-Hant` 等）就默认 **简体中文**，是其他任何语言就默认 **English**；自动默认不写入偏好。手动切换后以 `dsh.token-ledger.language.v1` 保存在当前浏览器，下次打开优先使用；English 与中文、简体与繁體即时切换，繁體切到 English 后再切回中文会恢复上次选择的繁體。日期、数字与「万 / 亿」「萬 / 億」等中文单位随语言同步，繁體界面使用 `Microsoft JhengHei` / `PingFang TC` 等字形。
- **上手不难**：首次打开有六步简明引导，右上角「?」或设置底部可随时重看。

![Token 账本界面预览](docs/preview.png)

> 详细功能见下方「功能」；安装方式见「安装」。

## 功能

- **全局汇总**：合并当前 Harness 认识的全部会话——不同工作区、子代理、分支、旁支以及仍驻留在内存中的会话——而不是只统计当前打开的一个会话。
- **二级页面导航**：面板顶部提供一排可切换的二级页面，减少长页面滚动——
  - **概览**（默认）：可自由组合的仪表盘，默认包含核心指标卡、消耗趋势折线图、Token 构成占比环形图、用量构成与近期使用的会话，还可按需开启时间明细、模型占比、模型明细、会话明细。
  - **趋势**：折线图、Token 构成占比环形图与时间明细表，专注按小时 / 按日期看变化与结构占比。
  - **模型**：模型用量占比环形图、用量构成与模型明细表，专注比较各模型用量、费用与缓存命中率。
  - **会话**：会话用量占比环形图与会话明细表（含排序）；点击任意会话可进入该会话的详细监测面板（三级页面）。
  - **全部**：按原顺序显示全部模块，适合通览或打印。
  标签带图标和数量徽标（趋势点数、模型数、会话数）；支持鼠标、键盘方向键 / Home / End 切换，当前标签有强调色高亮和底部指示条，切换时内容渐显上浮（遵循动效设置）。若某页对应的模块全部在设置中关闭，会显示空状态和「打开显示设置」快捷按钮。页头的日期范围、刷新与设置对所有页面通用，切换页面不会重新请求数据。
- **首次使用引导**：第一次打开账本（数据加载完成后约 0.7 秒）自动出现一份简短引导，带聚光高亮与步骤圆点，共 6 步：欢迎与用途 → 时间范围 → 页面导航 → 卡片排序与下钻 → 会话搜索与详情 → 外观设置。每步只有一两句文案；支持「跳过」「上一步」「下一步」，最后一步为「开始使用」。键盘可用 `→` / `←` 切换、`Esc` 跳过；引导层是模态对话框，点击遮罩不会误触底层界面。完成或跳过后写入 `dsh.token-ledger.onboarding.v1`，之后不再自动弹出；页头右上角新增「?」帮助按钮，设置面板底部也固定有「功能引导 · 再次查看引导」入口（任何设置标签页都可见），随时可手动重看；手动重看会先回到概览并收起设置与详情，在设置里点击则直接收起设置并开始引导。引导卡与聚光圈跟随主题、强调色与亮暗模式，聚光移动带缓动；动效关闭或系统「减少动态效果」时停用过渡与淡入。
- **版本号与版本中心**：页头右上角显示当前版本号（如 `v1.26.0`），点击打开二级面板，可查看当前版本、更新状态、自动更新开关、版本历史与「GitHub 仓库」链接。页面加载时自动向 **npm registry** 与 **GitHub Releases** 查询最新版本，之后每 30 分钟复查一次；开启自动更新（默认开启，偏好保存在 `dsh.token-ledger.auto-update.v1`）时，出现更高版本会在后台通过插件管理器自动热更新并热重启，不跳转页面，失败时保留当前版本并可重试。**关闭自动更新后**只提示新版本，页头强调色的「↑ v新版本」徽标变为可点击按钮：点击它才手动更新；此时「检查更新」只检查，不会自动安装。版本历史从首个可正常热更新的 `v1.26.0` 起列出已发布的稳定版本（排除预发布与已弃用版本），越靠上越新，列表区域固定最多显示 3 个版本，更多版本可用滚轮向下滚动查看。点击任意版本即可在面板内预览一行简洁的版本概览；点击更高版本会弹出「是否更新」确认面板，点击更低版本会弹出「是否回退版本」确认面板，当前版本只预览。确认更新后调用 DSH 插件管理器热更新；确认回退后由宿主接口卸载当前版本、精确安装所选旧版本并自动热重启，安装失败会自动恢复原版本。回退时会关闭自动更新以免立即升回（支持该开关的版本为 `v1.26.0` 及以上；回退到 `v1.26.0` 时面板会提示旧版不含开关、后续定时检查可能再次升级）。二级面板挂载在插件根级，不在页头的 `overflow: hidden` 或毛玻璃 `backdrop-filter` 裁剪区域内。
- **赞助与作者**：页头标题旁有作者 EnFan 的署名徽章；右上角「赞助」打开赞助支持弹窗，内含赞助图片、致谢文案与签名，底部居中显示一行稍显眼的小字免责声明；弹窗内文字加大加粗、对比度更高。支持 Esc、关闭按钮或点击遮罩关闭；弹窗打开期间不触发首次引导。
- **反馈入口**：页头右上角新增「反馈」按钮，打开「意见反馈」弹窗；弹窗内标题、说明、选项、输入框、环境信息和联系方式均加大字号与对比度，阅读更轻松。可选择反馈类型、填写内容，并编辑或取消附带环境信息（插件版本、界面语言、系统）；支持一键打开预填好的 GitHub Issue，或复制完整反馈内容；弹窗底部展示作者联系方式。
- **暗色玻璃质感**：在暗色模式下，毛玻璃主题使用深海军蓝底色、克制的冷色高光与更轻的描边，阴影更深、更有层次；液态玻璃主题使用烟熏蓝宝石底色与更淡的冷色光泽、细冷色边缘与分层黑色阴影，避免暗色下发灰或过亮。亮暗主题切换实时生效，五档通透度保留。
- **独立深色模式**：设置 →「外观」→「主题」新增「深色」，不跟随宿主亮暗，也不是玻璃主题的暗色变体。它使用石墨蓝黑画布（`#090d14`）、主表面（`#111824`）、抬升表面（`#182231`）与凹陷输入区（`#0c121c`）四层不透明哑光色阶，配 `#34465f` / `#587498` 清晰描边；标题改为纯色墨水，关闭环境光斑、侧边点阵、渐变面板与所有 `backdrop-filter`，版本中心、确认框、赞助与反馈弹窗都使用实体表面，不透明背景与输入控件不再叠透明材质。主文字 `#f4f7fc` 在画布 / 主表面 / 抬升表面上的对比度为 18.1 / 16.6 / 14.9:1，次文字 `#b6c4d8` 为 11.0 / 10.1 / 9.1:1。四种强调色在深色内单独重映射为更明亮的蓝 `#7cb7ff`、薄荷 `#5bd6a6`、琥珀 `#f4c45f`、玫瑰 `#ff8e9b`，保留原有选择；实体确认按钮使用深色底 + 白字，白字对比度至少 6.4:1。深色下背景板控件暂时隐藏，已保存的背景样式、图片 / 视频与颜色不会被删除，切回其他主题即恢复。
- **概览自定义**：概览页导航右侧有「自定义概览」按钮，点击直接打开设置中的「概览」标签。共有 9 个可独立开关的区块：数据检测卡、消耗趋势、Token 构成占比、用量构成、模型用量占比、模型明细、会话明细、时间明细、近期使用的会话。默认显示数据检测卡、消耗趋势、Token 构成占比、用量构成与近期使用的会话，其余默认关闭，可按需组合成自己的仪表盘；「恢复默认」一键还原显示内容与概览板块顺序。区块开关与全局「显示模块」是叠加关系：全局模块关闭时对应概览区块保持隐藏，设置卡片会以虚线边框和「所属模块已关闭」标记提示；数据检测卡与近期会话不受模块开关影响。概览偏好保存在同一显示设置键 `dsh.token-ledger.display.v1` 的 `overview` 字段中。
- **拖动排序**：在「概览」「趋势」「模型」「全部」页，每个可见板块内部顶部正中都有一个无文字的横向短横杠作为拖动手柄（嵌在板块内部，不占用板块外部空间，也不增加额外上方留白）：无边框、无底色、默认低对比，像卡片自带的一条细线；悬停或聚焦时横杠加宽并点亮为强调色，按下时进一步加宽。数据检测卡网格没有外层卡片，因此它的板块级横杠默认隐形，只有悬停该板块或键盘聚焦时才淡入，避免悬在卡片上方显得突兀。鼠标按住短横杠拖动即可，键盘聚焦后仍可用 ↑ / ↓ 排序。按住标签拖动到目标板块的上半区 / 下半区，会出现强调色插入指示线，松开后板块移动到对应位置；拖拽时源板块轻微缩小并降低不透明度，目标板块会让位微移，插入指示线从中心展开并带强调色光晕；松手后板块平滑回位。标签可被键盘聚焦，按 `↑` / `↓` 可在相邻可见板块间移动，无鼠标也能排序。顺序按页面分别保存在 `dsh.token-ledger.display.v1` 的 `blockOrder` 字段；隐藏的板块仍保留在内部顺序中，重新显示时按已保存的相对顺序插入。仅剩一个可见板块的页面（如「会话」）不显示拖动手柄；指标详情页保持固定分析布局。窗口尺寸变化、刷新或重开页面后顺序仍然生效。
- **指标卡内部排序**：数据检测块内的每张指标卡顶部正中还有一条更小的短横杠（视觉 `18×3px`，点按区域 `40×14px`），无文字无边框。拖动它可单独调整各指标卡在板块内的顺序：经过目标卡片的左半区 / 右半区时，卡片左右轻微让位并在左侧 / 右侧显示强调色竖向插入指示线；聚焦手柄后可用 `←` `→` `↑` `↓` 方向键移动。卡片顺序保存在 `dsh.token-ledger.display.v1` 的 `metricOrder` 字段，与板块顺序 `blockOrder` 相互独立；隐藏的指标保留在内部顺序中，重新开启时按已保存相对顺序排列。设置 →「数据检测」列表会按当前卡片顺序展示，点「恢复默认」会同时还原默认开关、单位覆盖与卡片顺序；只启用一张指标卡时不显示卡片手柄。
- **指标详情页**：点击「总 Token」及任意其他数据检测卡（估算费用、缓存命中率、会话数、缓存读取、请求次数、平均每请求、平均每会话、峰值消耗、输出占比、缓存节省估算）会打开该指标的详细二级页面。卡片作为可聚焦的按钮，带右箭头提示和悬停反馈，支持 Enter / 空格键激活；详情页顶部有返回按钮、面包屑与当前时间范围，随后是该指标的关键数字瓦片、按模型 / 会话 / 时间点的透视表、**近期使用的会话**和统计口径说明。例如总 Token 展示输入 / 输出 / 缓存构成与逐点明细，费用展示按 Token 类别和按模型的费用占比，命中率展示各模型与会话的命中排行，峰值展示消耗最高的时间点。**近期使用的会话**卡片按最后活动时间排出最近 6 个会话，显示标题、模型、活跃 / 子代理等徽标、Token、请求数和最后活动时间；右上角「查看全部会话」可跳到完整会话页。打开详情后顶部二级页面标签仍可用，点击任意标签即退出详情；若在设置中关闭了当前指标卡，详情页也会自动关闭并回到原页面。
- **Token 明细**：按服务商上报的 usage 拆分为未命中输入、缓存读取、缓存写入和输出。缓存命中率（缓存读取 / 全部输入）以独立指标卡突出显示并带进度条，同时在模型表与会话表中逐行显示。
- **费用估算**：按模型列出估算费用，并把费用拆成输入、缓存读取、缓存写入和输出四项；顶部显示全局估算合计。
- **按模型与按会话**：可按模型比较用量（含缓存命中率、用量占比），也可按会话查看标题、工作区、模型、Token、缓存命中率、费用和最后活动时间。
- **时间视图**：查看范围可切换「单日 / 7 日汇总 / 30 日汇总 / 全部」。单日看所选日期当天；7 日和 30 日以所选日期为结束日（含当天，分别覆盖 7 个和 30 个自然日）；「全部」保留原有全量视图。支持前一天 / 后一天步进、日期选择和「今天」快捷回到当天。
- **日期折线图**：单日按小时展示所选日期的消耗曲线，7 日 / 30 日 / 全部按天展示；可在 Token 与请求次数之间切换。折线带渐变面积、网格、坐标刻度与悬停 / 点按明细。
- **圆形占比图**：**趋势**页提供「Token 构成占比」环形图，按未命中输入、缓存读取、缓存写入、输出四类展示占比，并在下方给出缓存命中率与输出占比提示；**模型**页提供「模型用量占比」环形图，按模型展示 Token 占比，超过 6 个模型时其余自动合并为「其他」，并附前 3 名合计占比、模型数量与已定价模型进度；**会话**页新增「会话用量占比」环形图，按会话展示 Token 占比，超过 6 个会话时其余合并为「其他」，图例以会话名称为主、会话短 ID 为副，并附最大会话占比与会话总数提示。所有环形图都支持悬停 / 点按扇区或图例高亮对应项，圆环中心实时显示总量或当前项的百分比与名称；图例列出颜色、名称、Token 数与占比。「全部」页也会包含趋势与模型两张图；无数据时显示空态。
- **概览同步会话详情**：概览页的「近期使用的会话」卡片每一行现在都可点击或键盘聚焦（Enter / 空格）打开同一套会话详情监测面板；若在设置 →「概览」中开启了「会话明细」，该表格的会话行 / 标题与会话搜索也完全同步可用。概览打开详情时页签仍保持「概览」选中，面包屑显示「概览 / 会话详情」，返回按钮变为「返回概览」，返回后回到概览（包括原滚动位置上的搜索词与过滤结果），「自定义概览」按钮在详情期间隐藏；「全部」页的会话明细表同样支持进入详情。
- **会话搜索**：会话明细表右上角内嵌一个与卡片风格融合的搜索框（低对比圆角胶囊、图标与占位提示随主题 / 毛玻璃 / 液态玻璃自动适配，聚焦时轻微展开并点亮强调色描边与柔和光晕），可按会话标题、会话 ID、工作区、完整路径或模型（key / 模型名 / 提供商）实时过滤，不区分大小写；多个关键词用空格分隔时按「同时满足」匹配。搜索时计数徽标显示「匹配数 / 总数」，无匹配时表格内显示「没有找到匹配…」的空态。搜索框带清除按钮（有内容时出现），聚焦后按 Esc 也可清空；只过滤会话明细表，不影响上方会话占比环形图与页头统计。搜索词在打开某条会话详情再返回后保留，在会话页、概览与全部页的会话明细表中均可用。
- **会话详情面板**：在「会话」页点击任意会话行或会话标题即可打开该会话的三级详情面板（再次点击「会话」标签或面板内「返回会话列表」回到列表）。面板顶部是返回按钮、面包屑、当前时间范围、会话标题、状态标签（进行中 / 子代理 / 旁支 / 分支）、短 ID、工作区、最后活动与创建时间；下方为八项监测瓦片：**轮数**（`turn/start` 去重计数）、**步数**（`(turn, step)` 去重计数）、**生成速度 tok/s**（输出 Token ÷ 有流式计时的已结算调用总耗时）、**缓存命中率**、**上下文占用**（最新一次服务商上报的提示词侧用量：未命中输入 + 缓存读取 + 缓存写入，并给出占窗口比例与窗口大小）、**总 Token**（附请求次数）、**工具调用**（`tool/call` 次数）、**估算费用**（按当前模型单价）。监测项按当前时间范围统计，并排除 fork 继承的前缀事件；日志缺少生命周期事件时回退为已结算样本的去重轮 / 步数，缺少流式计时时速度显示 `—` 而不猜测。面板内嵌两张环形图：**Token 构成**（未命中输入 / 缓存读取 / 缓存写入 / 输出，中心显示总量，附缓存命中率与输出占比）与**上下文窗口占用**（已占用 + 剩余，中心显示占用百分比，附峰值占用与窗口剩余）；无窗口容量记录时显示「未记录上下文窗口」空态。圆环沿用悬停 / 点按高亮与中心读数交互，底部附统计口径说明。
- **时间明细表**：新增折线图对应的逐点明细——单日为各小时、其他范围为各日期，列出 Token、请求次数、平均每请求 Token 与占比；默认按时间倒序（最新在前），可在明细表右上角切换「倒序 / 正序」。明细表默认显示，可在设置中关闭；用量构成、按模型、按会话等模块也都可以单独显隐。
- **视图小选项**：会话列表可按总 Token、估算费用或最后活动时间排序；统计卡、模型表、会话表与折线图都跟随当前所选时间范围。
- **统一「设置」面板与二级分页**：页头只保留一个「设置」按钮，打开后按用途规划为六个带图标的二级标签页，支持鼠标和方向键 / Home / End 切换——**外观**（主题、背景板、强调色、布局密度、页面宽度、动效强度，附实时配色预览条）、**概览**（9 个概览区块的独立开关与恢复默认）、**单位与小数**（全局 Token 单位：自动 / 原始 / K / M / B / 万 / 亿；小数位：自动 / 0–4 位，并提供前往按指标设置单位的引导卡片）、**数据检测**（每张指标卡一行：图标、名称、口径说明、独立单位选择与开关，另有「恢复默认」）、**显示模块**（模块开关卡片网格、图标与「恢复默认」）和**单价设置**（模型单价编辑与恢复参考价）。设置保存在当前浏览器（键 `dsh.token-ledger.display.v1`），只改变显示方式，不改动原始日志或计费口径。
- **每个数据检测项可单独设置单位**：在「设置 → 数据检测」中，11 个指标各自都有一个单位下拉框（跟随全局 / 自动 / 原始 / K / M / B / 万 / 亿）。选择「跟随全局」时使用「单位与小数」页的全局单位；选择具体单位后，该指标卡的数值、提示文案以及点击进入的指标详情页中的 Token 数字都改用这个单位。例如可以把「总 Token」设为万，而其他指标继续使用全局的 M。小数位仍由全局设置统一控制。旧版保存的显示设置会自动为每个指标补上「跟随全局」，不会丢失已有自定义。
- **动效与图标**：设置面板展开、标签切换、卡片 / 统计卡出现和悬停时可播放渐显、上浮与轻微抬升动画；动效强度可选「丰富 / 轻柔 / 关闭」，并自动尊重系统「减少动态效果」设置。新增齿轮（设置）、信息与关闭（提示条）等图标，统计卡、标签页和按钮使用更圆润的图标语言。
- **整体视觉升级**：页头改为带强调色径向光晕与渐变描边的圆角横幅，标题使用强调色渐变文字；背景叠加三处柔和的强调色径向光；工具栏、二级页面导航与卡片增加渐变层次、轻量阴影和悬停描边；每张卡片标题前加入强调色竖条（带图标徽章的卡片除外），统计卡顶部加入按语义区分的强调色细线，强调按钮使用渐变与柔和投影。内容区在标准宽度下由 1160px 放宽到 1320px、宽屏模式放宽到 1640px；视口宽度达到 1500px 时，内容两侧会浮现柔和渐隐的点阵纹理与强调色 / 成功 / 警告色光晕，让留白不再空旷。整体配色仍完全跟随所选强调色与主题亮暗。
- **主题（默认 / 深色 / 毛玻璃 / 液态玻璃）**：设置 →「外观」→「主题」四档可选。**默认**保留原有渐变界面；**深色**为独立于宿主亮暗的哑光实体主题，使用固定高对比色板、不透明表面与清晰描边，关闭渐变、光斑和背景模糊，并暂时隐藏背景板控件（不删除已保存设置）；**毛玻璃**为厚重磨砂（默认 3 档：`30px` 模糊 + `185%` 饱和度，卡片底色 52%→30%，设置面板 78%→64%）；**液态玻璃**为清透水晶玻璃（默认 3 档：`11px` 模糊 + `215%` 饱和度 + `107%` 亮度 + `105%` 对比度，卡片底色仅 28%→8%，设置面板 62%→42%，新增底部环境反光层、更细的白色 / 强调色外缘与多层接触 / 环境 / 辉光阴影，悬停以 `0.46s cubic-bezier(0.16, 1, 0.3, 1)` 平滑过渡阴影与镜面高光）。选中毛玻璃或液态玻璃后，「主题」下方会出现对应的**通透度 1–5 档**：毛玻璃 1 档最厚实（底色 72%→56%，`34px` 模糊）→ 5 档最通透（30%→14%，`22px` 模糊）；液态玻璃 1 档最厚实（50%→32%，`17px` 模糊）→ 5 档最通透（14%→2%，`6px` 模糊、`230%` 饱和度）。两套档位独立保存在 `glassLevel` / `liquidLevel`（默认 3，旧配置自动回退）。两者均覆盖页头、工具栏、导航、卡片、统计卡、设置面板、列表行与控件，跟随亮暗主题、强调色与自定义背景板；动效关闭或系统「减少动态效果」时停止漂浮、呼吸与悬停过渡。
- **用量与费用构成切换**：概览（以及「模型」「全部」页）的「用量与费用构成」卡片右上角新增「条形 / 圆环」分段切换。「条形」保留原有堆叠条 + 分类明细表（类别、Token、占比、估算费用）；「圆环」改为环形图展示四类 Token 占比（未命中输入 / 缓存读取 / 缓存写入 / 输出），图例列出颜色、类别名称、Token 数与占比，并在名称下方显示该类别的估算费用，底部提示估算总费用与已定价模型覆盖数（未定价时不显示费用）；悬停 / 点按扇区或图例可高亮并在中心显示对应百分比与名称；无用量时显示空态。选择保存在 `dsh.token-ledger.display.v1` 的 `breakdownView` 字段（`bars` / `donut`，默认 `bars`，旧配置自动使用 `bars`），并在所有出现该卡片的页面生效。
- **背景板自定义（含外部图片 / 视频）**：设置 →「外观」→「背景板」自定义账本内部的整块背景（仍无法透出桌面）。**样式六档**：跟随主题、极光、柔光渐变、点阵、纯色、**图片 / 视频**。选择「图片 / 视频」后，可点击「选择图片 / 视频」从本地选择媒体（Blob 存入浏览器 IndexedDB，单文件上限 300 MB，刷新后自动恢复），或在「媒体链接」粘贴 `http(s)` 图片 / 视频直链或 `data:image/video` 链接；按扩展名自动识别图片或视频，也可手动用「媒体类型」切换，另有「填充方式」铺满裁切 / 完整适应。**强度**同时控制媒体不透明度（媒体层附带 22%–32% 主题底色柔和遮罩保证可读）；「清除媒体」会删除本地 Blob 并回到跟随主题。其余样式下，**配色**可选跟随主题或自定义双色（主色 / 辅色取色器，自动派生两档混色），强度控制氛围层与光斑显隐；纯色按强度的 40% 混合到底色。媒体元数据保存在 `dsh.token-ledger.display.v1` 的 `bgMediaKind`、`bgMediaUrl`、`bgMediaName`、`bgMediaId`、`bgMediaFit`，背景设置保存在 `bgStyle`、`bgColors`、`bgPrimary`、`bgSecondary`、`bgIntensity`；旧配置自动使用跟随主题与 100% 强度。
- **可开关的数据检测项**：设置 →「数据检测」可独立开关 11 张统计卡：总 Token、估算费用、缓存命中率、会话数（以上默认开启），以及缓存读取、请求次数、平均每请求、平均每会话、峰值消耗、输出占比、缓存节省估算（以上默认关闭，可按需开启）。每行显示该指标的用途说明与单独单位设置；「恢复默认」可还原默认开关与全部单位覆盖。「显示模块」可开关消耗趋势、时间明细、用量构成、模型明细、会话明细和第三方代估提示。
- **可编辑单价**：点页头「设置」→「单价设置」，直接在面板内以人民币元 / 百万 Token 为单位修改所有已记录模型的四项单价（不受当前日期范围限制）。每项都需填写大于等于 0 的数字，四项全部留空表示未定价；只保存与参考价不同的模型。「保存单价」立即生效并重算所有会话；「取消」丢弃未保存修改；点「恢复参考价」并确认可回到内置参考价。设置面板打开期间时间范围控件会暂时禁用，避免范围切换丢失草稿。
- **未定价透明**：没有单价的模型（例如图像生成模型）仍会统计 Token，但会明确标记为「未定价」且不计入费用；页面会提示未定价模型的数量和 Token 占比。
- **第三方代估标记**：名称含 DeepSeek Flash/Pro/Chat 的模型若来自第三方渠道且未自定义单价，会按 DeepSeek 官方参考价代估并标注「代估」；相关提示位于页面下方，右侧带关闭按钮，关闭后不再显示；如需重新显示，可在「设置 → 显示模块 → 第三方代估提示」重新开启。
- **自动更新**：面板打开时每 15 秒自动刷新，也可点「刷新」强制重新读取全部会话日志。

## 数据与口径

- 会话来源：`ctx.sessionQuery.listSessions()` 返回的完整逻辑会话集合；驻留在内存中的会话优先读取内存里的事件日志，冷会话读取持久化日志。
- 只统计每个会话自己的事件（`seq >= inheritedEventCount`），不会把分支/子会话继承来的历史前缀重复计入总数。
- 每个采样按 `tokenUsage` 投影的规则折叠：同一轮、同一步的 `assistant/attempt` 流式用量会被最终的 `assistant/message` 用量替换；`llm/retry-started` 之后的另一次尝试会单独计入。
- 总 Token = 未命中输入 + 缓存读取 + 缓存写入 + 输出。`reasoningTokens` 已包含在服务商上报的输出中，不再重复相加。
- 分叉发生在步骤中途时，子会话只计入相对继承前缀新增的用量（增量按桶取非负差），不会重复计算父会话已经记录的尝试。
- 标题生成等直接调用模型、但没有在会话日志中记录 usage 的事件不参与统计。
- 费用 = Σ(该类 Token 数 × 对应单价) ÷ 1,000,000；单价单位为人民币元 / 百万 Token。参考价来自 DeepSeek 官方文档的列表价（高峰时段，2026-12-23 查阅：https://api-docs.deepseek.com/zh-cn/quick_start/pricing/ ），仅作为估算基准，不代表第三方渠道或实际账单。
- 时间归属：每个最终结算的请求样本按事件时间戳（`assistant/message` 的结算时间；重试尝试按各自时间）计入浏览器所在时区的自然日 / 小时；单日边界为本地 00:00 至次日 00:00。Host 优先使用浏览器上报的 IANA 时区名（如 `Asia/Shanghai`）逐日期计算本地零点与小时，因此会正确跟随夏令时；若时区名不可用则回退到浏览器当前数值偏移。没有可用时间戳的样本在「全部」中仍计入总量，但不进入日期/小时图表与定时范围。折线图、统计卡、模型表、会话表使用同一批过滤后的样本，因此各视图合计一致。

## 安装

要求：DeepSeek Harness `^0.3.0-rc.4`。本插件为纯 JavaScript，无构建步骤。

**一键安装（Windows PowerShell）**

在 PowerShell 中粘贴这一行：

```powershell
irm https://github.com/EnFan4/dsh-token-ledger/releases/download/v1.26.0/install.ps1 | iex
```

脚本会自动完成全部步骤：定位 `desktop` profile（或 `DSH_PROFILE` 指定的 profile）→ 调用 DSH 自带的 Node / pnpm 从 **npm registry** 安装 `@enfan/dsh-token-ledger@1.26.0` → 启用 bundle → 校验安装结果。如果检测到旧版 GitHub 安装 `@local/token-ledger`，会先自动卸载旧包并移除旧 bundle 条目，再安装并启用新版。它会信任系统证书库以兼容本地加速器 / 代理，遇到网络抖动最多重试 3 次，并在修改前把 profile 的 `package.json` 与 `pnpm-lock.yaml` 备份到 `%TEMP%\dsh-token-ledger-install-<时间>`。已安装且启用时重复执行不会做任何改动。**从 npm 安装不需要 Git。** 安装完成后刷新或重新打开 Harness，侧边栏即可看到「Token 账本」。

给其他 profile 安装时先设置 `$env:DSH_PROFILE='web'` 再执行；安装其他版本可设置 `$env:TOKEN_LEDGER_VERSION='1.25.1'`。脚本源码见 [`install.ps1`](install.ps1)。

**从 npm 安装（手动）**

在 Harness 的 **插件（Plugins）** 页选择 **添加插件** 并填入 `@enfan/dsh-token-ledger`；或在终端将 npm 包加为 profile 依赖：

```powershell
dsh plugin --profile <你的 profile> add @enfan/dsh-token-ledger
```

安装后在插件页启用 `@enfan/dsh-token-ledger`（或通过 `plugin_manager` 的 `install_bundle` 一步完成）。安装后无需重启，侧边栏会出现「Token 账本」入口。

**从 GitHub 源码安装（备选）**

在插件页填入本仓库地址，或使用固定标签：

```powershell
dsh plugin --profile <你的 profile> add github:EnFan4/dsh-token-ledger#v1.26.0
```

也可以使用 Release 中的 `.tgz` 包或完整 Git 地址（从 GitHub 安装需要本机有 Git）。安装后同样启用 bundle `@enfan/dsh-token-ledger`。

**从本机目录安装**

在 Harness 的 **插件（Plugins）** 页选择 **添加插件**，然后选择本目录；或者用 `plugin_manager` 的 `install_bundle` 安装本目录的绝对路径。

**开发与测试**

需要 Node.js 24+：

```powershell
node --test test/aggregate.test.mjs test/host.test.mjs
```

## 隐私与限制

- Host 端只读取本机 Harness 的会话数据，通过仅 owner 可访问的 `/api/token-ledger/summary` 返回聚合结果；不调用外部网络，不发送模型请求。
- 单价覆盖值保存在浏览器的 `localStorage`（键 `dsh.token-ledger.pricing.v1`），不会上传，也不会跨浏览器同步。
- 显示设置保存在浏览器的 `localStorage`（键 `dsh.token-ledger.display.v1`），不会上传；若浏览器禁用存储，设置只在当前页面生效并在面板上方提示。
- 费用是估算值。服务商价格、峰谷时段、渠道折扣和赠送余额都可能导致实际扣费不同，请以服务商账单为准。
- 当前界面语言支持中文与英文；其他语言回退到英文。
- 依赖 DSH `^0.3.0-rc.4`。

## English

Token ledger adds a global sidebar panel that totals provider-reported token usage across every session in this Harness (all workspaces, subagents, branches, side sessions, and live sessions) and estimates cost from editable per-model prices.

- Date views: switch between Day, 7-day, 30-day, and All time. Day covers the selected calendar date; 7-day and 30-day end on the selected date (inclusive). Use the previous / next arrows, the date picker, or Today. A line chart shows the selected day by hour or the selected range by day, with a Token / Requests metric toggle and hover or tap details. Session rows can be sorted by total tokens, estimated cost, or last activity.
- Page navigation: a row of sub-pages at the top of the panel keeps the page short — **Overview** (default: customizable dashboard with metric cards, trend chart, token-composition donut, breakdown, and recently used sessions), **Trends** (chart, token-composition donut, and time detail table), **Models** (model-share donut, breakdown, and model table), **Sessions** (session table only, with sorting), and **All** (every module plus both donuts in the original order). Tabs carry icons and count badges (trend points, models, sessions), support mouse and arrow / Home / End keys, highlight the current page with an accent underline, and animate the page body in on switch according to the motion setting. If every module on a page is hidden in Settings, an empty state offers a shortcut button to open display settings. The shared date range, refresh, and Settings controls stay visible across pages, and switching pages does not refetch data.
- **First-use guided tour**: on first open (about 0.7 s after data loads) a short six-step tour appears with a spotlight highlight and progress dots: welcome & purpose → time range → page navigation → reordering & drill-down → session search & details → appearance. Each step is only one or two sentences, with Skip / Back / Next and a final Get started button. Use `→` / `←` to move and `Esc` to skip; the overlay is a modal dialog and clicks on the scrim never reach the page beneath. Finishing or skipping stores `dsh.token-ledger.onboarding.v1`, so it does not auto-open again; a new “?” help button at the top-right replays it any time, and a persistent Feature guide · Replay guide row at the bottom of the Settings panel (visible on every settings tab) offers the same entry; replay returns to Overview and closes Settings or details first, and clicking it inside Settings closes the panel and starts the guide right away. The card and spotlight follow the theme, accent colour, and light / dark mode; the spotlight eases between targets, and transitions / fade-in are disabled when motion is off or reduced motion is requested.
- **Version badge & version center**: the top-right header shows the current version (for example `v1.26.0`). Clicking it opens a secondary panel with the current version, update status, an auto-update switch, version history, and a GitHub repository link. On mount the plugin queries **npm registry** and **GitHub Releases**, then re-checks every 30 minutes. With auto-update on (the default, persisted in `dsh.token-ledger.auto-update.v1`), a higher version triggers a background hot update through the plugin manager followed by an automatic client hot-restart without leaving the page; failures keep the current version and can be retried. **With auto-update off**, checks only report the new version and the highlighted “↑ vX.Y.Z” header badge becomes a button — click it to update manually; Check for updates only checks and does not install. Version history lists published stable releases from `v1.26.0`, the first version with working hot updates (prereleases and deprecated versions excluded), newest first. The list viewport shows at most 3 versions at once; scroll down with the mouse wheel for older ones. Clicking any version previews a concise one-line release overview in the panel; clicking a newer version opens an Update? confirmation, while clicking an older version opens a Roll back? confirmation. The current version only previews. Confirming an update calls DSH's plugin manager; confirming a rollback asks the Host endpoint to remove the current version, install the exact older version, and hot-restart automatically; a failed install restores the previous version. Rollback turns auto-update off to prevent an immediate upgrade back (versions from `v1.26.0` onward honor the switch; when rolling back to `v1.26.0` the panel warns that this older version lacks the switch and a later scheduled check may upgrade again). The secondary panel and confirmation dialog are mounted at plugin root, outside the header's `overflow: hidden` and frosted/liquid `backdrop-filter` clipping context.
- **Sponsor & author**: an EnFan author badge sits beside the header title; the Sponsor button opens a dialog with the sponsor image, thank-you note, and signature, plus a slightly more visible small disclaimer centered at the bottom. Dialog text is larger, bolder, and higher-contrast. Escape, the close button, or clicking the backdrop dismisses it; the first-use tour waits while it is open.
- **Feedback entry**: a Feedback button in the top-right header opens a dialog whose title, hints, options, inputs, environment details, and contact details use larger type and stronger contrast for easier reading. Users choose a feedback type, enter a message, and edit or exclude environment details (plugin version, interface language, OS); they can open a prefilled GitHub issue or copy the complete feedback text. Author contact details appear at the bottom of the dialog.
- **Dark-mode glass**: in dark mode, frosted glass uses a deep navy base with restrained cool highlights, lighter rims, and deeper layered shadows; liquid glass uses a smoky sapphire tint with softer cool sheen, fine dimmed edges, and layered black shadows instead of washed-out grey or overly bright panels. Light/dark switches apply immediately and all five transparency levels remain.
- Overview customization: a Customize overview button beside the page tabs opens the Overview tab in Settings. Nine blocks can be toggled independently: metric cards, trend chart, token-composition donut, breakdown, model-share donut, model table, session table, time detail table, and recently used sessions. By default Overview shows metric cards, the trend chart, the token-composition donut, breakdown, and recently used sessions; the remaining blocks are off and can be combined freely. Reset to defaults restores this layout and the overview block order. Overview switches combine with the global module switches: when a global module is off, its overview blocks stay hidden and their setting cards are dashed with a Module is off tag; metric cards and recent sessions are unaffected. Overview preferences persist under the `overview` field of `dsh.token-ledger.display.v1`.
- Drag to reorder: on Overview, Trends, Models, and All, every visible block has a minimal, text-free horizontal bar centered inside its top edge as the drag handle (inside the block, taking no external space and adding no extra top padding): borderless and background-free by default, like a subtle built-in line; on hover or focus the bar widens and turns accent-coloured, and it widens further while pressed. Because the metric-card grid has no outer card, its block-level handle stays invisible at rest and fades in only when the block is hovered or keyboard-focused, so it never looks like a stray dash above the cards. Drag the bar with the mouse; keyboard focus still supports ↑ / ↓ reordering. Drag the tab onto the upper or lower half of another block; an accent insertion line marks the drop position, the dragged block scales down slightly and dims, the target block nudges aside, and the insertion line expands from its centre with an accent glow before release; the block then settles smoothly back into place. Tabs are keyboard-focusable: press ↑ / ↓ to move a block across adjacent visible blocks. Order is saved per page under `blockOrder` in `dsh.token-ledger.display.v1`; hidden blocks remain in the stored order and reappear in their saved relative position. Pages with a single visible block (such as Sessions) show no drag handle, and metric detail pages keep their fixed analysis layout. Order survives resizing, refreshes, and reopening the panel.
- Reorder metric cards within the block: each enabled metric card has an even smaller horizontal bar centered at its top (18×3px visual, 40×14px hit area), text-free and borderless. Drag it to reorder cards inside the metrics block: over the left or right half of a target card, the cards nudge sideways and an accent vertical insertion line appears on the left or right; with the handle focused, use ← → ↑ ↓ to move. Card order is saved under `metricOrder` in `dsh.token-ledger.display.v1`, independent of the block order `blockOrder`; hidden metrics stay in the stored order and reappear in their saved relative position. The Settings → Metric cards list follows the current card order, and Reset to defaults restores switches, unit overrides, and card order together. No card handle is shown when only one metric card is enabled.
- Donut share charts: **Trends** adds a **Token composition** ring split into uncached input, cache read, cache write, and output, with cache hit rate and output share notes below; **Models** adds a **Token share by model** ring that groups anything beyond the top 6 models as Others, with top-3 share, model count, and priced-model coverage; **Sessions** adds a **Token share by session** ring showing each session's token share, grouping anything beyond the top 6 sessions as Others, with session names as labels, short session IDs as sublabels, plus largest-session share and session-count notes notes. Hover or tap a slice or legend row to highlight it; the ring centre switches between the total and the active item's percentage and name. Legends list colour, name, token count, and share. Both charts also appear on All, and show an empty state when there is no data.
- Metric detail pages: clicking Total tokens or any other metric card (Estimated cost, Cache hit rate, Sessions, Cache read, Requests, Avg / request, Avg / session, Peak usage, Output share, Est. cache savings) opens a detailed secondary page for that metric. Cards are focusable buttons with a chevron affordance, hover feedback, and Enter / Space activation. The detail page has a back button, breadcrumb, and current range chip, followed by key-number tiles, model / session / time-point breakdown tables, **recently used sessions**, and a note on how the metric is calculated. For example Total tokens shows input / output / cache composition and point-by-point detail, Estimated cost shows cost share by token type and by model, Cache hit rate ranks models and sessions, and Peak usage lists the highest-usage time points. The recently-used-sessions card lists the 6 most recently active sessions with title, model, live / subagent badges, tokens, requests, and last activity; its View all sessions button jumps to the full Sessions page. The top-level page tabs stay usable and clicking any of them leaves the detail view; disabling the current metric card in Settings closes its detail page and returns to the previous page.
- **Session detail from Overview**: every row in the Overview **Recently used sessions** card is now clickable and keyboard-focusable (Enter / Space) and opens the same session detail monitoring panel. If Session table is enabled under Settings → Overview, its rows, titles, and session search work there too. Opening a detail from Overview keeps the Overview tab selected, labels the breadcrumb Overview / Session details, and turns the back button into Back to Overview; returning restores Overview with the query and filtered rows intact, and the Customize overview button is hidden while the detail is open. The session table on the All page supports the same detail view.
- **Session search**: an inline search field sits in the session table header, styled to blend with the card (low-contrast rounded capsule with icon and placeholder that follow the theme, frosted glass, and liquid glass, expanding slightly with an accent rim and soft glow on focus). It filters sessions live by title, session ID, workspace, full path, or model (key / model name / provider), case-insensitively; multiple space-separated keywords must all match. While searching, the count chip shows matched / total, and a no-match row appears when nothing matches. A clear button appears when there is text, and Escape clears the field; only the session table is filtered — the session donut and header stats are unchanged. The query survives opening a session detail and coming back, and the field is available in the session tables on the Sessions, Overview, and All pages.
- **Session detail panel**: on the **Sessions** page, click any session row or title to open that session's third-level detail panel (click the Sessions tab again or use Back to sessions to return). The panel starts with a back button, breadcrumb, current range, session title, status tags (live / subagent / side / rewind / branch), short ID, workspace, last-active and created times; below are eight monitoring tiles: **Turns** (distinct `turn/start`), **Steps** (distinct `(turn, step)`), **Output speed tok/s** (output tokens ÷ summed duration of settled attempts with timed streams), **Cache hit rate**, **Context used** (newest provider-reported prompt-side usage: uncached input + cache read + cache write, plus share and size of the window), **Total tokens** (with request count), **Tool calls** (`tool/call` count), and **Estimated cost** (current rates). Monitoring facts follow the selected range and exclude fork-inherited prefix events; without lifecycle events the counts fall back to distinct identifiers on settled samples, and without stream timing the speed shows `—` instead of guessing. Two rings sit inside the panel: **Token composition** (uncached input / cache read / cache write / output, total in the centre, with cache hit rate and output share notes) and **Context window usage** (used + remaining, centre shows the used percentage, with peak usage and remaining window notes); when no capacity was recorded it shows a Context window not recorded empty state. Both keep hover / tap highlighting and centre readouts, followed by a short measurement note.
- Time detail table: point-by-point values behind the chart — hours for a single day, dates for other ranges — with tokens, requests, average tokens per request, and share. Rows are newest-first by default and can be switched between newest-first and oldest-first from the table header. It can be hidden in Settings, along with the trend chart, breakdown, model table, session table, and proxy price notice.
- Cache hit rate: cache read ÷ total input is shown prominently on its own progress-bar card and as a per-model and per-session column.
- Unified Settings panel with secondary tabs: the header has a single Settings button that opens six icon-labelled secondary tabs, switchable by mouse or arrow / Home / End keys — **Appearance** (theme, backdrop, accent colour, density, page width, motion strength, with a live accent preview strip), **Overview** (nine independent overview block switches plus Reset to defaults), **Units & decimals** (global token unit: Auto / Raw / K / M / B / 万 / 亿; decimals: Auto / 0–4, plus a callout linking to per-metric units), **Metric cards** (one row per card with icon, name, description, its own unit select, and a switch; plus Reset to defaults), **Sections** (module toggle cards in a grid, with icons and Reset to defaults), and **Unit prices** (model price editor and reset to reference prices). Settings persist in this browser under `dsh.token-ledger.display.v1`. Cards, chart axes/readouts/totals/peaks, category breakdown, time detail, model table, and session table use the selected units; tooltips and table cells still carry exact counts. Auto uses 万/亿 in Chinese and K/M/B in English; explicit M/B units keep meaningful precision for small values.
- Per-metric units: in Settings → Metric cards, each of the 11 metrics has its own unit dropdown (Follow global / Auto / Raw / K / M / B / 万 / 亿). Follow global uses the global unit from Units & decimals; a specific choice applies that unit to the metric card, its hint, and all token figures on that metric's detail page. For example Total tokens can display in 万 while everything else stays in M. Decimals remain global. Existing stored display settings are upgraded automatically with Follow global for every metric.
- Motion and icons: the settings panel expands with a fade/slide, tab panes cross-fade, and cards, stat cards, and banners animate in and lift slightly on hover. Motion strength can be set to Full, Subtle, or Off and also respects the system reduced-motion preference. A gear for Settings plus info and close icons for notices extend the rounded icon set.
- Overall visual upgrade: the header is a rounded banner with accent radial glow and a gradient border, and the title uses an accent gradient; the page background layers three soft accent radials; toolbars, page navigation, and cards gain gradient depth, light shadows, and hover borders; card titles get a small accent bar (cards with an icon badge excepted), stat cards get a semantic accent line along the top, and brand buttons use a gradient with a soft shadow. The content column widens from 1160px to 1320px in standard mode and to 1640px in wide mode; from a 1500px viewport upward, softly fading dot-matrix textures and accent / success / warning glows appear on both sides of the content so the margins no longer feel empty. All colours still follow the selected accent and light / dark theme.
- **Themes (Default / Frosted glass / Liquid glass)**: choose under Settings → Appearance → Theme. **Default** keeps the gradient look. **Frosted glass** is a heavy frosted material (default level 3: `30px` blur + `185%` saturation, card fill 52%→30%, Settings panel 78%→64%). **Liquid glass** is clear crystal glass (default level 3: `11px` blur + `215%` saturation + `107%` brightness + `105%` contrast, card fill just 28%→8%, Settings panel 62%→42%, with an added bottom bounce-light layer, finer white / accent rims, layered contact / ambient / glow shadows, and `0.46s cubic-bezier(0.16, 1, 0.3, 1)` hover transitions for shadow and specular highlights). Selecting Frosted or Liquid reveals a matching **1–5 transparency level**: Frosted level 1 is densest (fill 72%→56%, `34px` blur) through level 5 clearest (30%→14%, `22px` blur); Liquid level 1 is densest (50%→32%, `17px` blur) through level 5 clearest (14%→2%, `6px` blur, `230%` saturation). The two levels persist independently as `glassLevel` / `liquidLevel` (default 3, legacy settings fall back). Both cover the header, toolbar, navigation, cards, stat cards, Settings panel, list rows, and controls, follow light / dark, accent and custom backdrop, and stop drift, breathing and hover transitions under motion-off or reduced-motion settings.
- **Usage & cost breakdown toggle**: the Usage and cost breakdown card on Overview (and also on Models and All) now has a Bars / Donut segmented switch in its header. **Bars** keeps the existing stacked bar plus category table (category, tokens, share, estimated cost). **Donut** shows the four token categories (uncached input / cache read / cache write / output) as a ring: the legend lists colour, category, token count and share, with each category's estimated cost beneath its name, and notes below report the estimated total cost and priced-model coverage (cost omitted when nothing is priced). Hovering or tapping a slice or legend row highlights it and shows its percentage and name in the centre; an empty state appears when there is no usage. The choice persists in `dsh.token-ledger.display.v1` under `breakdownView` (`bars` / `donut`, default `bars`; legacy settings fall back to `bars`) and applies on every page that shows this card.
- **Customisable backdrop (external image / video)**: Settings → Appearance → Backdrop customizes the whole internal backdrop (still not the desktop). **Six styles**: Theme, Aurora, Soft gradient, Dot grid, Solid tint, and **Image / video**. With Image / video, click Choose image / video to pick a local file (stored as a Blob in browser IndexedDB, up to 300 MB per file, restored after reload), or paste an `http(s)` direct image / video URL or `data:image/video` URL into Media URL; the kind is detected from the extension and can also be switched manually via Media type, with Cover / Contain fit options. **Strength** also controls media opacity (the media layer carries a soft 22%–32% theme-base scrim for readability); Clear media deletes the local Blob and returns to Theme style. For the other styles, Palette follows the theme or uses a custom duo (primary / secondary colour pickers with two derived mixes), and strength controls ambient layers and blobs; Solid tint scales to 40% of strength. Media metadata persists under `bgMediaKind`, `bgMediaUrl`, `bgMediaName`, `bgMediaId`, `bgMediaFit`, and backdrop settings under `bgStyle`, `bgColors`, `bgPrimary`, `bgSecondary`, `bgIntensity` in `dsh.token-ledger.display.v1`; existing settings default to Theme style and 100% strength.
- Metric cards: toggle 11 cards independently — Total tokens, Estimated cost, Cache hit rate, Sessions (on by default), plus Cache read, Requests, Avg / request, Avg / session, Peak usage, Output share, and Est. cache savings (off by default). Each row explains what the metric measures, offers its own unit override, and Reset to defaults restores the default switches and clears all unit overrides.
- Time attribution: each finalized usage sample is placed in the viewer's local timezone by its event timestamp; the chart, stats, model table, and session table all derive from the same filtered samples.
- Token buckets: uncached input, cache read, cache write, and output. Reasoning tokens are part of provider output and are not added again.
- Cost: tokens × price per million tokens, in CNY. Defaults follow DeepSeek official CNY list prices at peak hours (consulted 2026-12-23); third-party channel prices can be overridden in the panel. Unpriced models count toward tokens but not cost.
- Third-party models with DeepSeek Flash/Pro/Chat names use the official reference price as a clearly marked proxy ("Proxy") until overridden; the notice near the bottom tells you how many models are proxied and has a dismiss button. Re-enable it at any time under Settings → Sections → Proxy price notice. Open Settings → Unit prices to edit prices directly; Enter a value in every field, or leave all four empty to mark a model unpriced. Saving only stores models that differ from their reference price; Cancel discards the draft, and Reset to reference prices remains available.
- Fork-inherited prefixes are excluded from a child's totals; streaming attempt usage is replaced by the settled message usage for the same turn and step; retried attempts count separately.
- Prices are stored in this browser's `localStorage` under `dsh.token-ledger.pricing.v1` and never uploaded. No external network or model calls are made.
- Calls without recorded usage (such as session-title generation) are not included. Cost is an estimate, not a bill.

## Installation

Requires DeepSeek Harness `^0.3.0-rc.4`. No build step; plain JavaScript.

**One-line install (Windows PowerShell)**

Paste this into PowerShell:

```powershell
irm https://github.com/EnFan4/dsh-token-ledger/releases/download/v1.26.0/install.ps1 | iex
```

The script locates the `desktop` profile (or the one named by `DSH_PROFILE`), uses DSH's bundled Node / pnpm to install `@enfan/dsh-token-ledger@1.26.0` from the **npm registry**, enables its bundle, and verifies the result. If the older GitHub install `@local/token-ledger` is detected, the script removes that legacy package and bundle entry first, then installs and enables the new package. It trusts the system certificate store (so local accelerators / proxies work), retries up to 3 times on network hiccups, and backs up the profile's `package.json` and `pnpm-lock.yaml` to `%TEMP%\dsh-token-ledger-install-<timestamp>` before changing anything. Re-running when the plugin is already installed and enabled changes nothing. **Installing from npm does not require Git.** Refresh or reopen Harness after installing and **Token ledger** appears in the sidebar.

For another profile set `$env:DSH_PROFILE='web'` first; for another version set `$env:TOKEN_LEDGER_VERSION='1.25.1'`. Source: [`install.ps1`](install.ps1).

**From npm (manual)**

Use **Plugins → Add plugin** with `@enfan/dsh-token-ledger`, or add the npm package to your profile:

```powershell
dsh plugin --profile <your-profile> add @enfan/dsh-token-ledger
```

Then enable `@enfan/dsh-token-ledger` on the Plugins page (or let `plugin_manager` `install_bundle` do both). No restart is needed; **Token ledger** appears in the sidebar.

**From GitHub source (alternative)**

Use the repository URL in **Plugins → Add plugin**, or pin the release tag:

```powershell
dsh plugin --profile <your-profile> add github:EnFan4/dsh-token-ledger#v1.26.0
```

A Release `.tgz` asset or the full Git URL works too (GitHub installs need Git on the machine). After installing, enable bundle `@enfan/dsh-token-ledger`.

**From a local checkout**

Use **Plugins → Add plugin** and choose this directory, or call `plugin_manager` `install_bundle` with the absolute path.

**Development**

Requires Node.js 24+:

```powershell
node --test test/aggregate.test.mjs test/host.test.mjs
```
