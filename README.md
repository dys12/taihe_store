# NUTRIPACKS 橘袋 · 小程序仿制 Demo

照着真机截图复刻的微信小程序，**原生实现**（WXML / WXSS / JS，无构建步骤）。
当前已实现：首页、产品浏览、本地购物车和健康测评四阶段：基本信息 → 生活习惯 → 健康目标 → 生成问卷（含包装姓名与本地保存）。原“你的需求”部分已移除，真实后台提交及报告待接入。

## 跑起来

1. 打开**微信开发者工具**
2. 导入项目 → 目录选到本文件夹（`demo`）
3. AppID 已在 `project.config.json` 里配好
4. 编译即可

不需要 `npm install`，没有构建流程。

## 产品标签配置

九款饮品在 `data/products.js` 维护：`constitution` 为适合体质，`benefit` 为日常养护作用文案，`subtitle` 为口味（产品副名）。体质与副名保留《九体九饮配方10.6》中“九体九饮产品总表”的原文；作用结合“包装卡片文案”概括，不将原料营养关联写成产品功效。

`utils/product-presentation.js` 统一生成“适合体质 → 作用 → 口味”的标签与搜索文本；商品页、购物车共用 `components/product-tags`，沿用横向灰色圆角小标签，空间不足时自动换行，完整副名允许换行；界面仅显示标签内容，字段标题保留在无障碍说明中。修改字段即可同步两页，无需分别维护展示文案。原有虚构的口味、颜色、功效和促销标签已移除。

`utils/cart-catalog.js` 用商品ID更新已有购物车的名称及三项描述，清理旧标签，保留数量、勾选状态和价格。未知历史商品保留其原数据。相关验证运行：

```bash
node --test scripts/tests/product-presentation.test.js scripts/tests/product-pages.test.js scripts/tests/cart-catalog.test.js
```

## 健康测评配置与维护

配置入口是 `data/assessment.js`。品牌标题、主色、阶段名称、缓冲时长及图片、按钮文案、题目顺序、选项、单位、校验规则和显示条件均在此维护。配置不包含函数，后续可由后台接口提供同结构的数据；当前尚未接入后台接口。

- 女性：性别 → 特殊生理状态 → 年龄 → 体重 → 身高，共 5 题。
- 男性：性别 → 年龄 → 体重 → 身高，共 4 题。
- `visibleWhen: { questionId: 'gender', equals: 'female' }` 控制条件题。稳定的题目 `id` 用于答案和进度绑定，修改文案无需修改 `id`。
- `type: 'choice'` 使用配置中的单选选项；`type: 'multiple'` 支持多选，通过 `minSelections`、`maxSelections`、`selectionLimitMessage` 控制数量；`type: 'number'` 使用 `unit`、`placeholder`、`maxLength`、`minExclusive` 和 `errorMessage`。`type: 'text'` 使用 `minLength`、`maxLength`、`placeholder` 和 `errorMessage` 校验文字；`layout: 'package-name'` 展示包装姓名输入。同类型题目增减或调整顺序无需修改页面模板。
- 顶部进度条和百分比统计整份问卷实际可见、已确认的题目；女性36题、男性35题。`overallProgress` 为实际比例，`progressText` 为四舍五入后的展示；`progress` 为阶段内部的完成比例。增减题目或改变显示条件会自动重算，删除的需求题不再计入分母或完成数。输入题须通过校验并确认，重新输入会撤销该题完成标记。最终姓名在保存成功后才确认并达到100%，保存失败不会显示完成。返回上一题保留其他已确认答案。
- 生活习惯独立配置在 `data/assessment-lifestyle.js`：28张参考图去重为26题，鱼或海鲜、防晒两组重复截图各只保留一个问题。20道单选（含6道圆形是非题）和6道多选共用现有题目组件；上一题可直接返回身高。
- 每个阶段完成后，缓冲页深绿色标记滑向下一阶段，再自动进入相应题目：基本信息 → 生活习惯 → 健康目标 → 生成问卷。动画在首次渲染完成后启动，隐藏或卸载页面会取消定时跳转。空阶段仍展示待补充信息与返回修改入口。
- 多选项的 `exclusive: true` 表示“以上都没有”等互斥项，选择后清空其他项，选择具体项时清除互斥项。饮品题最多选3项，其他生活习惯多选题不额外限制数量。`layout: 'two-column'` 为双列选项，`layout: 'binary'` 为圆形是非选项，`reference.lines` 保存份量文字说明，`reference.image` 可替换为配套图片。
- 健康目标在 `data/assessment-other.js` 配置，稳定阶段ID仍为 `other` 以兼容草稿：服用补剂的预期时间（单选）→品牌考虑因素（多选）→营养师服务（多选）→了解渠道（单选），共4题。服务题“以上都需要”与具体选项互斥；“其他”只作为选项保存。此阶段结束后经过独立的“生成问卷”缓冲页。
- 生成问卷在 `data/assessment-generation.js` 配置，阶段ID为 `generation`，包含从原最后一页移来的本草名输入。题目ID `packageName` 保持不变，包装品牌为十六本草，名称当前限制1–12个字，可修改配置；`packaging` 中的文案、`image` 包装背景图均可替换，当前使用CSS预览。上一题可返回了解渠道。

职责划分：`utils/assessment-flow.js` 管理流程，`utils/assessment-progress.js` 计算进度，`utils/assessment-view.js` 生成题目页面数据，`utils/assessment-stage.js` 生成缓冲页数据及返回修改的目标阶段，`utils/assessment-navigation.js` 解析有效阶段与旧入口，`services/assessment-storage.js` 保存本地草稿。`components/assessment-stages`、`assessment-progress`、`assessment-question` 负责展示和事件，可独立替换。新一轮从首页开始定制会重新初始化草稿；返回修改及重新打开答题页会保留当前草稿。

答案校验独立于 `utils/assessment-answers.js`。原需求题及其专项分支接口已移除。旧草稿恢复时过滤 `healthGoals` 等已删除题目及 `needs` 暂缓标记，保留仍有效的答案、完成标记与包装名。`stageAliases: { needs: 'lifestyle' }` 让旧需求入口进入生活习惯。题目顺序、ID与阶段归属统一由配置驱动。

最终保存由 `utils/assessment-submission.js` 校验并组装快照，包含 `schemaVersion`、`brandTitle`、`answers`、`questionIds`、`deferredStages`。漏答时定位第一道未完成题，不丢失姓名。`services/assessment-submission.js` 当前将快照独立保存到本机 `assessment-submission-v1`，返回 `status: 'saved-local'`，页面明确展示“问卷已保存到本机”，不表示服务器已收件或报告已生成。`loadSubmission` 可读取最新记录；开始新问卷不会删除旧保存记录。接入服务器时替换提交适配器并增加对应结果文案；保存文案及错误提示在 `assessment.js` 的 `submission` 配置维护。提交中防重复点击，失败保留草稿并允许重试。

运行测试（无需安装依赖；测试位于已排除打包的 `scripts/` 下）：

```bash
node --test scripts/tests/assessment-progress.test.js scripts/tests/assessment-flow.test.js scripts/tests/assessment-components.test.js scripts/tests/assessment-navigation.test.js scripts/tests/assessment-structure.test.js scripts/tests/assessment-lifestyle.test.js scripts/tests/assessment-other.test.js scripts/tests/assessment-question.test.js
```

## 在手机浏览器下载 PPG 手表安装包

安装包必须使用 `.apk` 扩展名；原始文件名 `手表ppg测量.apk.1` 会被手机浏览器当成未知文件，Android 安装器也不会自动识别。
项目根目录的 `手表ppg测量.apk` 已改为标准扩展名，并设置了 Android APK 的下载 MIME 类型。

在电脑上运行下面的命令：

```bash
python3 scripts/serve_apk.py
```

确保手机和电脑连接同一个 Wi-Fi，然后在手机浏览器打开脚本打印的“手机打开”地址，点击“下载 APK”。如果浏览器提示安全风险，确认下载后从下载列表打开安装包；这是 Android 对浏览器安装未知来源应用的系统提示。

## 视觉规范

当前品牌主题采用**白底极简 + 深绿点缀**，深绿用于 CTA、区块标记、选中态，不做大面积铺色。

| 用途 | 色值 |
|---|---|
| 主色（深绿） | `#006B5B` |
| CTA 渐变 | `linear-gradient(135deg, #148573, #004D40)` |
| 浅绿 / 加深浅绿 | `#EDF6F2` / `#DDEEE6` |
| 禁用色 | `#A7C8BE` |
| 正文 | `#1F1F1F` |
| 次要文字 | `#8C8C8C` |
| 分割线 | `#EAEAEA` |
| 页面底 | `#FFFFFF` |

主题配置由 `data/theme.js` 与 `styles/theme.wxss` 成对维护，前者以小程序支持的 CommonJS 模块供业务JS读取，后者提供 `--brand-*` 变量供页面及组件使用。`scripts/tests/theme.test.js` 检查两处色值及 `app.json` 的 `tabBar.selectedColor` 一致。图标脚本读取该导航选中色。问卷配置的 `accentColor`、问卷组件默认强调色已读取主题；原生 tabBar 和选中图标也已使用同一深绿。运行时不直接 `require` JSON；`scripts/tests/miniprogram-modules.test.js` 用仅支持JS的模块加载检查防止这类兼容问题。

“我的”页面保留局部配色：仅头像（含右下二维码徽标）和 Lv.0 等级椭圆使用绿系。Lv.0 为浅绿底、深绿文字与1rpx细内描边，原尺寸不变；邀请、评价、优惠券等其他区域维持原色。

原生购物车红色角标已改为导航标签中的数量，例如 `购物车·1`、`购物车·99+`，空车显示 `购物车`。`app.updateCartIndicator()` 在启动及购物车保存后更新标签，数量仍按商品件数累计。

尺寸：设计稿宽 **750rpx**，内容左右边距统一 **48rpx**。

### 区块标题的固定套路

每个主要区块都是同一个结构（见 [app.wxss](app.wxss) 的 `.sec-head`）：

```
▌ 深绿竖条（贴屏幕左边缘，10×60rpx）
   PROMOS              ← 英文全大写，58rpx / weight 800
   活动专区             ← 中文副标题，28rpx
   ────────────────    ← 细横线 #EAEAEA
```

真实用户评价那一区的标题用 `.sec-en-sm`（38rpx），右侧配 `.sec-aside`（「全部评价 ›」）。

## 目录结构

```
demo/
├── app.js                      全局逻辑：状态栏/导航栏高度
├── app.json                    页面注册 + tabBar
├── app.wxss                    全局样式（设计变量、区块标题、按钮）
├── data/
│   ├── home.js                 首页轮播、活动、评价
│   ├── home-renewal.js         焕新区域文案、独立图片和位置尺寸
│   ├── customer-snapshots.js   用户案例、产品文案、标签和图片路径
│   └── theme.js               小程序可直接加载的品牌主题色模块
├── styles/theme.wxss          与主题JSON同步的CSS变量
├── components/
│   ├── home-renewal/           焕新区域标题与图文定位
│   ├── renewal-feature/        单个卖点的照片与文案
│   ├── renewal-package/        中央包装的原生文字与底图
│   ├── customer-snapshots/     案例区标题、背景和横滑容器
│   └── customer-snapshot-card/ 单张案例及四条产品展示
├── pages/
│   ├── index/                  首页 ★
│   ├── product/                产品（占位）
│   ├── report/                 报告（占位）
│   ├── cart/                   购物车（占位）
│   └── mine/                   我的（占位）
├── images/tab/                 tabBar 图标（脚本生成）
└── scripts/
    ├── gen_tabbar_icons.py     重新生成 tabBar 图标
    └── preview_home.py         旧版首页独立 HTML 预览，未同步新组件
```

## 首页版式核对

当前首页请在微信开发者工具中编译核对，并切换小屏与常用机型检查图片、文案和按钮。`scripts/preview_home.py` 仍是旧版独立拼接的 HTML 预览，未同步 `home-renewal` 与 `customer-snapshots` 组件，不能用来确认当前焕新和用户案例区域的准确版式；它不参与小程序运行。历史预览产物应放在项目外，避免缓存文件进入代码包。

### 版式上有两处是写死高度的

`swiper` 的每一项高度必须写死，所以下面几个值和内容条数是绑定的：

| 选择器 | 值 | 绑定 |
|---|---|---|
| `.snapshots-swiper` / `.snapshot-card` | 1072rpx / 最小1020rpx | 一张案例卡含 **6 个症状标签 + 4 条产品**，两侧各留30rpx |
| `.reviews` / `.review` | 1136rpx / 1096rpx | 评价文字最多 **约 4 行** |

案例在 `data/customer-snapshots.js` 维护，高度分别在两个案例组件的 WXSS 中调整；评价仍在 `data/home.js` 维护。增加项目或加长文案后若超出，须同步调整对应轮播高度，避免卡片底部被裁切。

## 首页结构

自上而下：

| 区块 | 说明 |
|---|---|
| 导航栏 | 白底，左边文字 logo，右边黑描边胶囊「开始AI定制 ›」。**固定在顶部**，滚动时不随页面上移 |
| 首屏轮播 | **整屏大图**（通栏满宽），文字做在图里，左右滑切换 |
| 首屏通栏 | 「一日一袋 \| 顺丰派送」+ 深绿 CTA「开始定制 ›」+「橘币抵现金」标签 + 下滑箭头（贴在 tabBar 上沿） |
| **PROMOS** | 活动专区横滑卡片（橙 / 绿）+ 三个快捷入口（关注公众号 / 邀请返现金 / 添加健康管家） |
| **AWAKEN RENEWAL** | 关注公众号等快捷入口下方：中央包装 + 五个独立照片与原生文字卖点 |
| 即刻定制 | 保留问卷入口和权威量表说明；其下旧的重复 AWAKEN 区块已移除 |
| **CUSTOMER SNAPSHOTS** | 浅薄荷背景、双行深绿标题与叶片背景；男士A、女士A两张横滑案例，含照片头像、6项症状、Ta的本草和4款独立产品图文 |
| 真实用户评价 | 评价横滑卡 + 分页点 + 「查看真实评价1w+」 |
| 悬浮 | 右侧「55橘币 返现」徽章 + 回到顶部 |

### 首屏轮播图怎么给

首屏是**整屏大图**，文案（品牌、大标题、卖点）全部做在图里，小程序这边不再写文字。
图下面是「一日一袋 | 顺丰派送」+「开始定制」按钮，再下面是下滑箭头，**这两块高度固定**，
剩下的高度全给图——所以代码里没有写死图片高度，是图自己撑满剩余空间。

| 项 | 值 |
|---|---|
| 放哪 | `images/hero/`，文件名 `hero-1.jpg` / `hero-2.jpg`（加图就往后编号） |
| 可见宽度 | **750rpx**（通栏满宽，左右不留白） |
| 渲染模式 | `mode="widthFix"` + 外层 `overflow:hidden`：图按原比例缩到满宽，**顶部对齐，多出来的从下边裁掉** |
| 参考比例 | **3 : 4** 竖图 |
| 建议导出 | **900 × 1200 px**（最宽的屏 430px 的 2 倍图），单张压到 150KB 以内 |

> 首屏这块是从**固定导航栏的下沿**开始算的：导航栏 `position: fixed` 脱离文档流后，
> [pages/index/index.wxml](pages/index/index.wxml) 的 `.page` 用 `padding-top: {{navHeight}}px`
> 把位置补回来（`navHeight = statusBarHeight + navBarHeight`）。
> 改这两个值时三处要同时对得上，否则首屏会被压到状态栏底下。

**为什么是从下边裁**：`aspectFill` 是居中裁，小屏上会把图顶的品牌和标题切掉。
顶部对齐 + 下裁则任何机型都先保住图顶，先丢图底的桌面和产品。

**图给多高合适**：整块首屏的高度由 JS 按「导航栏下方 → tabBar 上方」算出来
（见 [app.js](app.js) 的 `firstScreenHeight`），这样箭头才正好落在 tabBar 上沿。
文案 + 按钮 + 箭头那两块固定占 **276rpx**，剩下的才是图这块框。各机型实测（3:4 的图）：

| 机型 | 图这块框多高 | 3:4 的图占多高 | 结果 |
|---|---|---|---|
| iPhone SE / 8 | 415px | 500px | 图比框高 85px，**从底下裁掉**（约图高的 17%） |
| iPhone 13 mini | 496px | 500px | 基本正好（裁 4px） |
| iPhone 14 | 526px | 520px | 差 6px，底部一条极窄白缝 |
| iPhone 14 Pro Max | 592px | 573px | 差 19px，同上 |

差的那几 px 落在图下方本来就是白底的文案区里，肉眼看不出来，可以不管。
想彻底消掉就按 **1 : 1.75** 给图（例如 780 × 1365），长屏也填满；代价是 SE 上裁得更多。

**加/减轮播片** → 改 [data/home.js](data/home.js) 的 `heroSlides`，一项一张图：

```js
const heroSlides = [
  { id: 'h1', image: '/images/hero/hero-1.jpg' },
  { id: 'h2', image: '/images/hero/hero-2.jpg' },
  { id: 'h3', image: '/images/hero/hero-3.jpg' }   // 加一行就多一屏
]
```

> 换图不用改代码：文件名保持一致，直接覆盖 `images/hero/` 下的文件即可。
> 文件名换了（比如多了 `hero-4`）才需要到这个数组里加一行。

**放素材的原图**：设计稿导出的 PNG（1728 × 2304 那种，单张 3MB+）**不要留在 `images/hero/` 里**——
主包上限 2MB，两张就爆了。项目里现有的两张源图已经在
[project.config.json](project.config.json) 的 `packOptions.ignore` 里排除掉，不会被打包，
但更稳妥的做法是源图放到 `demo/` 外面，`images/hero/` 只留压好的 jpg。

### 图片体积

小程序主包上限 **2MB**。首屏大图最容易吃满，建议单张压到 **150KB 以内**（WebP 或高质量 JPEG），
别直接扔设计稿导出的 PNG。

产品图和活动图已经做过一轮压缩：压缩图在 `images/products-compressed/` 和
`images/promos/*.jpg`，代码引用一律指压缩图。**原件已移到项目外面的
`../素材原图/`**（products 大图 + 两个 promo PNG）——大图不进项目目录，
代码包就天然不会超限，也不依赖 `packOptions.ignore`。
新增素材先放进 `../素材原图/`，再跑 `python3 scripts/compress_images.py`
（细节见脚本开头注释），别把 3000px 的摄影图直接放进代码包。

## 改造指引

**换轮播 / 活动 / 评价** → 改 [data/home.js](data/home.js)。焕新区域单独在 [data/home-renewal.js](data/home-renewal.js) 维护；用户案例在 [data/customer-snapshots.js](data/customer-snapshots.js) 维护，页面不用重复保存文案或坐标。

### 首页焕新区域

`data/home-renewal.js` 是新区域的配置入口：`heading`、`subtitle` 控制区块标题；`center` 控制中央包装；`features` 控制五个卖点。`components/home-renewal` 只负责标题和画布定位，`components/renewal-feature` 只展示单个照片、标题及副文案，`components/renewal-package` 展示原生品牌、日期、标题、说明和包装底图。组件仅接收展示数据；首页「即刻定制」仍由 `onAssess` 进入问卷。

六张素材分别保存，照片不包含标题或副文案，可直接覆盖同名文件，也可修改对应配置的 `image` 路径：

| 位置 | 配置项 | 当前图片路径 |
|---|---|---|
| 九种体质 | `features` 中 `id: 'constitution'` | `images/home-renewal/constitution.jpg` |
| 氧化抗衰 | `features` 中 `id: 'oxidation'` | `images/home-renewal/oxidation.jpg` |
| 气血阴阳 | `features` 中 `id: 'balance'` | `images/home-renewal/balance.jpg` |
| 增强免疫力 | `features` 中 `id: 'immunity'` | `images/home-renewal/immunity.jpg` |
| 十二脏腑 | `features` 中 `id: 'organs'` | `images/home-renewal/organs.jpg` |
| 中央包装底图 | `center.image` | `images/home-renewal/package-landscape.jpg` |

卖点的 `title`、`subtitle`、`imageAlt` 以及包装的 `brandTitle`、`dateLines`、`titleLines`、`subtitle` 均可单独修改。包装文字由原生组件渲染，无需重做图片。

画布按全宽 **750rpx** 设计，`canvasHeight` 使用 **rpx**；每项的 `x`、`y`、`width` 分别为画布宽度、画布高度、画布宽度的**百分比**。中央包装的 `height`、`artHeight` 与卖点的 `imageHeight` 使用 **rpx**。修改位置或长文案后，在微信开发者工具检查相邻内容是否重叠；旧的 `needs`、`steps`、`benefits` 及 `.orbit` / `.flow` 坐标不再用于此区域。

### 用户案例区域

`data/customer-snapshots.js` 单独维护案例展示：`headingLines`、`subtitle` 和 `backgroundImage` 控制标题区，`icons` 是“Ta的本草”右侧五个独立图标，`cases` 按顺序展示男士A与女士A。每项案例的 `avatar`、`name`、`meta`、`symptoms` 及四项产品 `items` 都可替换；产品名称 `name`、说明 `sub`、三个标签 `tags` 与照片 `image` 分开保存，修改文字无需重做照片。

`components/customer-snapshots` 只负责标题、背景、横滑容器和提示；`components/customer-snapshot-card` 只负责一张案例的头像、症状、方案标题、图标与产品行。CTA 留在首页外层，“定制我的本草”仍进入问卷。产品行右侧箭头为展示元素，尚未配置产品详情导航。

以下15张独立素材位于 `images/customer-snapshots/`，可覆盖同名文件或修改配置中的对应路径：

| 素材 | 文件路径 |
|---|---|
| 标题区叶片背景 | `images/customer-snapshots/header-botanical.jpg` |
| 两张案例共用头像 | `images/customer-snapshots/avatar-leaf.jpg` |
| 草本图标 | `images/customer-snapshots/icon-leaf.jpg` |
| 平衡图标 | `images/customer-snapshots/icon-balance.jpg` |
| 火焰图标 | `images/customer-snapshots/icon-fire.jpg` |
| 防护图标 | `images/customer-snapshots/icon-shield.jpg` |
| 爱心图标 | `images/customer-snapshots/icon-heart.jpg` |
| 男士参芪饮 | `images/customer-snapshots/male-ginseng.jpg` |
| 男士口服液 | `images/customer-snapshots/male-tonic.jpg` |
| 男士维生素C | `images/customer-snapshots/male-vitamin-c.jpg` |
| 男士泡脚包 | `images/customer-snapshots/male-footbath.jpg` |
| 女士玫瑰阿胶饮 | `images/customer-snapshots/female-rose.jpg` |
| 女士蔓越莓益生菌 | `images/customer-snapshots/female-cranberry.jpg` |
| 女士维生素E | `images/customer-snapshots/female-vitamin-e.jpg` |
| 女士泡脚包 | `images/customer-snapshots/female-footbath.jpg` |

卡片宽度按750rpx页面两侧各留30rpx计算，为690rpx。图片、图标和文字不合并为整页截图；修改症状数量、产品行数或较长标签后，请按上文高度说明在微信开发者工具核对两张案例及其底部。

**换品牌名** → 页面里现在用的是「**十六本草**」（和首屏广告图上的字样一致），全项目搜这四个字：
导航栏 logo、`data/home-renewal.js` 的中央包装文案、用户评价中的 CSS 营养袋、
[app.json](app.json) 的 `navigationBarTitleText`、[pages/index/index.js](pages/index/index.js) 的两个分享标题。
字号是按 4 个字的品牌名调的（`.nav-logo` 36rpx、`.sachet-brand` 20~24rpx），
换成字数差很多的品牌名要回头看下会不会挤出容器。

> 「橘袋」「橘币」还有几处**没有**改，它们是产品概念不是品牌字样：
> 「橘币抵现金」、[pages/mine/index.wxml](pages/mine/index.wxml) 的说明文字。首页悬浮返现标识已改为「55本草币」，评价正文及用户年限标记已统一改为「本草」。
> 要不要一起换，看你新品牌的产品叫什么。

**换主色** → 同步修改 [data/theme.js](data/theme.js) 与 [styles/theme.wxss](styles/theme.wxss)，并保持 [app.json](app.json) 的 `tabBar.selectedColor` 与主题主色一致；问卷配置及组件默认强调色会读取JS主题模块。更新后重新生成 tabBar 图标，再运行主题一致性及模块加载测试：

**换 tabBar 图标** → [scripts/gen_tabbar_icons.py](scripts/gen_tabbar_icons.py) 的 `ACTIVE` 自动读取 `app.json` 中的 `tabBar.selectedColor`，选中色不再在脚本中单独维护。未选中颜色和线宽仍由脚本顶部的 `NORMAL` / `STROKE` 控制：

```bash
python3 scripts/gen_tabbar_icons.py
node --test scripts/tests/theme.test.js scripts/tests/miniprogram-modules.test.js
```

## 仍使用 CSS 占位的位置

首页首屏、活动、焕新和用户案例区域已使用独立图片；焕新区域六张素材、案例区域15张素材按上表替换。以下位置仍是 CSS 近似占位，后续可逐个更换：

| 位置 | 现在是什么 | 换成什么 |
|---|---|---|
| `.sachet` | 用 CSS 画的营养袋（品牌名 + Hello, xx + 二维码方块） | `<image>` 产品实拍 |
| `.review-avatar` | 渐变色圆 | 用户头像 |
| `.review-shot` | 淡色底 + CSS 营养袋 | 用户实拍图 |

## 待办（按优先级）

- [ ] 接入真实图片（见上表）
- [ ] AI 测评：真实后台提交与报告生成（四阶段问卷及本地保存已接通）
- [ ] 产品页：功能营养包 + AI 定制营养包列表
- [ ] 报告页：测评结果、我的橘袋方案
- [ ] 购物车与结算
- [ ] 我的：订单、橘币账户
- [ ] 企业微信导流（关注公众号 / 添加健康管家）
- [ ] 接口接入：`wx.request` 替换 `data/home.js`

## 说明

本项目仅用于**学习和技术交流**，版式与内容仿自「NUTRIPACKS 橘袋」小程序，不得用于商业用途。
「橘袋 / NUTRIPACKS」及相关商标归成都小橘袋健康科技有限公司所有。

界面上的品牌「**十六本草**」和首屏两张广告图是甲方自有素材，不属于上述商标。
