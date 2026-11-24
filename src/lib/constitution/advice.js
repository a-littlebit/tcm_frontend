/** 体质自检建议文案。判定在后端 tree.py，这里只按 advice_key 取文案。 */
export const ADVICE = {
  normal: {
    title: '正常脾胃',
    principle: '巩固养护，预防失调。维持脾胃升降功能，以饮食有节、起居有常、情志舒畅为总则。',
    diet: [
      '春季：芽苗菜（豆苗、香椿）+ 薏米粥，疏肝健脾',
      '夏季：冬瓜荷叶汤（冬瓜 200g + 荷叶 10g），防暑湿困脾',
      '秋季：山药百合粥（山药 50g + 百合 20g），润燥护胃',
      '冬季：当归生姜羊肉汤（羊肉 200g + 当归 10g + 生姜 5 片），温中散寒',
      '忌口：生冷、暴饮暴食、辛辣刺激'
    ],
    physio: [
      '每日按揉足三里、中脘各 5 分钟',
      '每周 1 次神阙穴艾灸',
      '快走 / 八段锦每日 30 分钟'
    ],
    taboo: ['23 点前入睡，勿过度思虑', '空调不低于 26℃，护住腹部', '戒烟酒，少饮浓茶咖啡']
  },
  mild: {
    title: '轻度失调（脾虚湿困 / 食滞初期）',
    principle: '健脾化湿、消食导滞。宜清淡易消化，少食多餐，避免滋腻。',
    diet: ['山药薏米粥健脾祛湿', '白萝卜、佛手、陈皮理气', '忌肥甘厚味、冷饮甜食'],
    physio: ['足三里、阴陵泉按揉', '每日快走 30 分钟至微微汗出'],
    taboo: ['避免久坐久卧', '晚餐不宜过饱']
  },
  moderate_spleen_cold: {
    title: '中度失调 · 脾胃虚寒',
    principle: '温中散寒、健脾益气。宜温热熟食，忌一切生冷。',
    diet: ['生姜红枣茶', '当归生姜羊肉汤（每周 1–2 次）', '忌冰饮、凉菜、寒凉水果'],
    physio: ['神阙、关元艾灸每周 2 次', '睡前热水泡脚'],
    taboo: ['避免空腹饮茶', '注意腹部保暖']
  },
  moderate_damp_heat: {
    // 实测不可达：唯一路径 A→C→G→N 最高 5 分。保留文案，不要当死代码删。
    title: '中度失调 · 湿热蕴脾',
    principle: '清热化湿、健脾和胃。',
    diet: ['薏苡仁、赤小豆、冬瓜', '忌辛辣油炸、酒类'],
    physio: ['适度有氧运动'],
    taboo: ['避免熬夜']
  },
  moderate_food_stagnation: {
    title: '中度失调 · 食滞胃脘',
    principle: '消食导滞、和胃降逆。宜七分饱，细嚼慢咽。',
    diet: ['山楂麦芽饮', '白萝卜、佛手', '忌暴饮暴食、油腻难化之物'],
    physio: ['饭后散步 20 分钟', '中脘穴顺时针按揉'],
    taboo: ['睡前 3 小时不进食']
  },
  moderate_general: {
    title: '中度失调',
    principle: '建议携带本报告至门诊，由医生结合四诊进一步辨证。',
    diet: ['饮食有节，清淡易消化'],
    physio: ['规律作息'],
    taboo: ['忌生冷油腻']
  },
  severe: {
    // 实测不可达：总分上限 6，>8 分支从未展示。保留以防阈值调整。
    title: '重度失调',
    principle: '建议尽快门诊就诊，由医生全面评估。',
    diet: [], physio: [], taboo: []
  },
  medical_referral: {
    title: '疑似器质性疾病',
    principle: '您的答卷提示可能存在需要医学检查的情况。本自检不能替代诊断，请尽快到正规医疗机构就诊。',
    diet: [], physio: [], taboo: []
  }
}

export function adviceFor(key) {
  if (ADVICE[key]) return ADVICE[key]
  console.warn(`[constitution] 未知的 advice_key: ${key}，回退到 mild`)
  return ADVICE.mild
}
