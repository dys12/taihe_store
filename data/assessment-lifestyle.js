// 生活习惯：每道问题只有一个稳定 ID；重复参考图不重复录入。
module.exports = [
  {
    id: 'alcoholFrequency', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '你平均每周饮酒多少？', hint: '1份酒精=1两白酒', errorMessage: '请选择每周饮酒量',
    options: [
      { value: 'upTo3', label: '≤3份酒精' }, { value: '4to6', label: '4-6份酒精' },
      { value: 'over6', label: '6份以上酒精' }, { value: 'none', label: '完全不喝酒' }
    ],
    reference: { lines: ['1两白酒（50ml）≈1/4瓶红酒（150ml）≈1瓶啤酒（500ml）'] }
  },
  {
    id: 'smoking', stageId: 'lifestyle', type: 'choice', layout: 'binary',
    title: '你抽烟吗？', errorMessage: '请选择是否抽烟',
    options: [{ value: 'yes', label: '是', symbol: '✓' }, { value: 'no', label: '否', symbol: '×' }]
  },
  {
    id: 'secondhandSmoke', stageId: 'lifestyle', type: 'choice', layout: 'binary',
    title: '你是否常常吸入二手烟？', errorMessage: '请选择是否常常吸入二手烟',
    options: [{ value: 'yes', label: '是', symbol: '✓' }, { value: 'no', label: '否', symbol: '×' }]
  },
  {
    id: 'screenTime', stageId: 'lifestyle', type: 'choice', layout: 'binary',
    title: '你每天使用电脑或手机超过3小时吗？', errorMessage: '请选择每天使用屏幕的情况',
    options: [{ value: 'yes', label: '是', symbol: '✓' }, { value: 'no', label: '否', symbol: '×' }]
  },
  {
    id: 'sunProtection', stageId: 'lifestyle', type: 'choice', layout: 'binary',
    title: '日常是否涂抹防晒霜或遮阳伞等来保护你的皮肤？', errorMessage: '请选择日常防晒情况',
    options: [{ value: 'yes', label: '是', symbol: '✓' }, { value: 'no', label: '否', symbol: '×' }]
  },
  {
    id: 'sleepHours', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '你每天晚上通常睡几个小时？', errorMessage: '请选择每晚睡眠时长',
    options: [{ value: 'under5', label: '＜5小时' }, { value: '5to7', label: '5-7小时' }, { value: 'over7', label: '7小时以上' }]
  },
  {
    id: 'sedentaryHours', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '你每天处于静坐状态有多久？', errorMessage: '请选择每天静坐时长',
    options: [{ value: 'upTo6', label: '≤6小时' }, { value: 'over6', label: '＞6小时' }]
  },
  {
    id: 'exerciseFrequency', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每周健身或运动几次？', hint: '单次运动时间达45分钟以上', errorMessage: '请选择每周运动次数',
    options: [{ value: 'rarely', label: '几乎不运动' }, { value: '1to2', label: '1-2次' }, { value: '3to4', label: '3-4次' }, { value: '5plus', label: '5-6次或更多' }]
  },
  {
    id: 'eatingHabits', stageId: 'lifestyle', type: 'multiple', layout: 'two-column',
    title: '你饮食习惯更符合哪些描述？', hint: '多选', minSelections: 1, errorMessage: '请选择你的饮食习惯',
    options: [
      { value: 'breakfast', label: '每天吃早餐' }, { value: 'takeout', label: '每周外卖或外食超过5次' },
      { value: 'homeBalanced', label: '在家吃饭注重膳食搭配' }, { value: 'regularMeals', label: '三餐时间规律' },
      { value: 'irregularMeals', label: '饮食不规律' }, { value: 'lateSnacks', label: '爱吃夜宵' },
      { value: 'oily', label: '饮食油腻' }, { value: 'none', label: '以上都不符合', exclusive: true }
    ]
  },
  {
    id: 'seafoodServings', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每周吃几份鱼或海鲜？', errorMessage: '请选择每周鱼或海鲜摄入量',
    options: [{ value: 'rarely', label: '几乎不吃' }, { value: '1to2', label: '1-2份' }, { value: '3to4', label: '3-4份' }, { value: '5plus', label: '5份及以上' }],
    reference: { lines: ['1份鱼≈2/3个掌心大小（50g）'] }
  },
  {
    id: 'eggServings', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每周吃几个鸡蛋？', errorMessage: '请选择每周鸡蛋摄入量',
    options: [{ value: 'rarely', label: '几乎不吃' }, { value: '1to2', label: '1-2个' }, { value: '3to4', label: '3-4个' }, { value: '5plus', label: '5个及以上' }]
  },
  {
    id: 'meatServings', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每周吃几份肉类？', errorMessage: '请选择每周肉类摄入量',
    options: [{ value: 'rarely', label: '几乎不吃' }, { value: '1to2', label: '1-2份' }, { value: '3to4', label: '3-4份' }, { value: '5plus', label: '5份及以上' }],
    reference: { lines: ['1份肉≈2/3个掌心大小（50g）'] }
  },
  {
    id: 'stapleServings', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每天吃几份主食？', hint: '如：白米饭、面条、土豆、紫薯、红薯、小米、玉米等', errorMessage: '请选择每天主食摄入量',
    options: [{ value: 'rarely', label: '几乎不吃' }, { value: '1', label: '1份' }, { value: '2', label: '2份' }, { value: '3plus', label: '3份或者更多' }],
    reference: { lines: ['1份主食≈大半碗米饭（120g）'] }
  },
  {
    id: 'fruitServings', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每天吃几份水果？', errorMessage: '请选择每天水果摄入量',
    options: [{ value: '0to1', label: '0-1份' }, { value: '2to3', label: '2-3份' }, { value: '4plus', label: '4份或以上' }],
    reference: { lines: ['1份水果≈半个苹果（100g）'] }
  },
  {
    id: 'vegetableServings', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每天吃几份蔬菜？', errorMessage: '请选择每天蔬菜摄入量',
    options: [{ value: '0to1', label: '0-1份' }, { value: '2to3', label: '2-3份' }, { value: '4plus', label: '4份或以上' }],
    reference: { lines: ['1份蔬菜≈半盘熟的蔬菜（100g）'] }
  },
  {
    id: 'waterIntake', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '每天饮水量是？', errorMessage: '请选择每天饮水量',
    options: [{ value: 'upTo1', label: '1瓶或更少' }, { value: '2to3', label: '2瓶-3瓶' }, { value: 'over3', label: '3瓶以上' }],
    reference: { lines: ['1瓶≈1瓶矿泉水（500ml）'] }
  },
  {
    id: 'usualDrinks', stageId: 'lifestyle', type: 'multiple', layout: 'two-column',
    title: '以下饮料中平时爱喝的是？', hint: '建议最多3项', minSelections: 1, maxSelections: 3,
    errorMessage: '请选择1–3项常喝的饮料', selectionLimitMessage: '最多选择3项饮料',
    options: [
      { value: 'water', label: '白水' }, { value: 'unsweetenedTea', label: '无糖茶' },
      { value: 'coffee', label: '咖啡' }, { value: 'cola', label: '可乐' },
      { value: 'milkTea', label: '奶茶' }, { value: 'juice', label: '果汁' },
      { value: 'sports', label: '运动饮料' }, { value: 'otherSoda', label: '其他碳酸饮料' },
      { value: 'otherSugary', label: '其他含糖饮料' }
    ]
  },
  {
    id: 'sweetFrequency', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '你通常每周吃几次甜食？', hint: '如：冰激凌、巧克力、蛋糕、饼干等', errorMessage: '请选择每周吃甜食的次数',
    options: [{ value: 'rarely', label: '几乎不吃' }, { value: '1to2', label: '1-2次' }, { value: '3to4', label: '3-4次' }, { value: '5plus', label: '5次及以上' }]
  },
  {
    id: 'friedFoodFrequency', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '你每周吃几次油炸食品？', hint: '如：薯条、炸鸡等', errorMessage: '请选择每周吃油炸食品的次数',
    options: [{ value: 'rarely', label: '几乎不吃' }, { value: '1to2', label: '1-2次' }, { value: '3to4', label: '3-4次' }, { value: '5plus', label: '5次及以上' }]
  },
  {
    id: 'dairyIntake', stageId: 'lifestyle', type: 'choice', layout: 'pills',
    title: '平均每天喝多少牛奶或酸奶？', errorMessage: '请选择每天奶制品摄入量',
    options: [{ value: 'under1', label: '1份以下或几乎不喝' }, { value: '1to2', label: '1份-2份' }, { value: 'over2', label: '2份以上' }],
    reference: { lines: ['1份牛奶≈1杯牛奶（250ml/杯）', '1份酸奶≈2盒酸奶（125ml/盒）'] }
  },
  {
    id: 'intenseTraining', stageId: 'lifestyle', type: 'choice', layout: 'binary',
    title: '目前在准备高强度运动吗？', hint: '如：马拉松、越野跑、障碍赛等', errorMessage: '请选择是否在准备高强度运动',
    options: [{ value: 'yes', label: '是', symbol: '✓' }, { value: 'no', label: '否', symbol: '×' }]
  },
  {
    id: 'doctorIronAdvice', stageId: 'lifestyle', type: 'choice', layout: 'binary',
    title: '医生有告诉过你需要补铁吗？', hint: '请谨遵医嘱，如实回答，避免过量服用', errorMessage: '请选择医生是否告知需要补铁',
    options: [{ value: 'yes', label: '是', symbol: '✓' }, { value: 'no', label: '否', symbol: '×' }]
  },
  {
    id: 'medicalConditions', stageId: 'lifestyle', type: 'multiple', layout: 'two-column',
    title: '你有以下问题吗？', hint: '多选', minSelections: 1, errorMessage: '请选择目前的健康情况',
    options: [
      { value: 'kidney', label: '严重肾脏疾病' }, { value: 'gastrointestinal', label: '严重胃肠疾病' },
      { value: 'liver', label: '严重肝功异常' }, { value: 'gallbladder', label: '胆囊疾病' },
      { value: 'thyroid', label: '甲状腺疾病' }, { value: 'diabetes', label: '糖尿病' },
      { value: 'hypotension', label: '低血压' }, { value: 'gout', label: '痛风' },
      { value: 'hormoneSensitive', label: '激素敏感疾病' }, { value: 'chemotherapy', label: '正在化疗' },
      { value: 'none', label: '没有以上情况', exclusive: true }
    ]
  },
  {
    id: 'medications', stageId: 'lifestyle', type: 'multiple', layout: 'two-column',
    title: '你在使用以下药物吗？', hint: '多选', minSelections: 1, errorMessage: '请选择目前使用的药物',
    options: [
      { value: 'anticoagulant', label: '抗凝血剂' }, { value: 'sleeping', label: '安眠药' },
      { value: 'lipidLowering', label: '降血脂药' }, { value: 'antidiabetic', label: '抗糖尿病药' },
      { value: 'antidepressant', label: '抗抑郁药' }, { value: 'antihypertensive', label: '降血压药' },
      { value: 'anticonvulsant', label: '抗惊厥药' }, { value: 'none', label: '以上都没有', exclusive: true }
    ]
  },
  {
    id: 'foodAllergies', stageId: 'lifestyle', type: 'multiple', layout: 'two-column',
    title: '你对以下食物过敏吗？', hint: '多选', minSelections: 1, errorMessage: '请选择食物过敏情况',
    options: [
      { value: 'egg', label: '鸡蛋' }, { value: 'dairy', label: '牛奶等乳制品' },
      { value: 'seafood', label: '鱼虾蟹等海鲜' }, { value: 'nuts', label: '坚果' },
      { value: 'soy', label: '大豆及豆制品' }, { value: 'wheat', label: '小麦' },
      { value: 'shellfish', label: '贝类' }, { value: 'peanut', label: '花生' },
      { value: 'none', label: '以上都没有', exclusive: true }
    ]
  },
  {
    id: 'dietaryPatterns', stageId: 'lifestyle', type: 'multiple', layout: 'pills',
    title: '你是？', hint: '多选', minSelections: 1, errorMessage: '请选择适合你的饮食方式',
    options: [
      { value: 'glutenFree', label: '无麸质饮食者' }, { value: 'vegan', label: '严格素食者' },
      { value: 'vegetarian', label: '素食者' }, { value: 'ketogenic', label: '生酮饮食者' },
      { value: 'none', label: '以上都不是', exclusive: true }
    ]
  }
]
