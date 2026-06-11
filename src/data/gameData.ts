export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface Level {
  id: string;
  name: string;
  description: string;
  difficulty: Difficulty;
  unlockScore: number;
  isTimeLimited: boolean;
  timeLimit: number;
  bgColor: string;
  bestScorePreset: number;
}

export interface CartColorConfig {
  primary: string;
  secondary: string;
  accent: string;
}

export interface UnlockCondition {
  type: 'score' | 'level' | 'achievement' | 'coins' | 'default';
  value: number | string;
}

export interface Cart {
  id: string;
  name: string;
  description: string;
  price: number;
  baseSpeed: number;
  maxSpeed: number;
  health: number;
  unlockCondition: UnlockCondition;
  colors: CartColorConfig;
}

export interface SkinColors {
  body: string;
  frame: string;
  decoration: string;
}

export interface Skin {
  id: string;
  name: string;
  cartId: string;
  price: number;
  colors: SkinColors;
}

export type ItemEffectType = 'shield' | 'magnet' | 'health' | 'slowmo';

export interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  effect: ItemEffectType;
  duration: number;
}

export type AchievementCategory = 'adventure' | 'collection' | 'challenge' | 'special';

export interface AchievementReward {
  coins: number;
  diamonds: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  condition: string;
  threshold: number;
  reward: AchievementReward;
  iconEmoji: string;
}

export interface DailyTaskReward {
  coins: number;
  exp?: number;
}

export interface DailyTaskTemplate {
  id: string;
  description: string;
  target: number;
  reward: DailyTaskReward;
}

export const LEVELS: Level[] = [
  {
    id: 'level_1',
    name: '翡翠矿洞',
    description: '新手入门的浅绿矿道，熟悉基本操作',
    difficulty: 1,
    unlockScore: 0,
    isTimeLimited: false,
    timeLimit: 0,
    bgColor: '#1a472a',
    bestScorePreset: 5000,
  },
  {
    id: 'level_2',
    name: '水晶回廊',
    description: '闪烁的蓝色水晶遍布通道，注意躲避落石',
    difficulty: 1,
    unlockScore: 3000,
    isTimeLimited: false,
    timeLimit: 0,
    bgColor: '#1e3a5f',
    bestScorePreset: 12000,
  },
  {
    id: 'level_3',
    name: '熔岩深渊',
    description: '炽热的岩浆在两侧奔流，考验反应速度',
    difficulty: 2,
    unlockScore: 8000,
    isTimeLimited: true,
    timeLimit: 120,
    bgColor: '#5c1a1a',
    bestScorePreset: 25000,
  },
  {
    id: 'level_4',
    name: '冰封遗迹',
    description: '古老文明的冰封遗址，路面湿滑需小心',
    difficulty: 2,
    unlockScore: 18000,
    isTimeLimited: true,
    timeLimit: 150,
    bgColor: '#2c4a5e',
    bestScorePreset: 40000,
  },
  {
    id: 'level_5',
    name: '黄金迷城',
    description: '传说中的黄金矿脉，岔路口众多极易迷路',
    difficulty: 3,
    unlockScore: 32000,
    isTimeLimited: true,
    timeLimit: 180,
    bgColor: '#5c4a1a',
    bestScorePreset: 65000,
  },
  {
    id: 'level_6',
    name: '紫晶秘境',
    description: '神秘紫色光芒笼罩，障碍物会随机闪现',
    difficulty: 3,
    unlockScore: 52000,
    isTimeLimited: true,
    timeLimit: 160,
    bgColor: '#3d1a5c',
    bestScorePreset: 95000,
  },
  {
    id: 'level_7',
    name: '暗影裂谷',
    description: '伸手不见五指的深谷，仅靠矿灯照亮前路',
    difficulty: 4,
    unlockScore: 78000,
    isTimeLimited: true,
    timeLimit: 200,
    bgColor: '#1a1a2e',
    bestScorePreset: 140000,
  },
  {
    id: 'level_8',
    name: '地心终焉',
    description: '世界尽头的终极挑战，所有机关的集大成',
    difficulty: 5,
    unlockScore: 120000,
    isTimeLimited: true,
    timeLimit: 240,
    bgColor: '#2d0a0a',
    bestScorePreset: 250000,
  },
];

export const CARTS: Cart[] = [
  {
    id: 'cart_basic',
    name: '铁木矿车',
    description: '结实耐用的入门级矿车，性能均衡',
    price: 0,
    baseSpeed: 5,
    maxSpeed: 12,
    health: 100,
    unlockCondition: { type: 'default', value: 0 },
    colors: {
      primary: '#8B4513',
      secondary: '#A0522D',
      accent: '#DAA520',
    },
  },
  {
    id: 'cart_copper',
    name: '铜辉快车',
    description: '铜制外壳加速性能优异，适合冲刺',
    price: 5000,
    baseSpeed: 6,
    maxSpeed: 15,
    health: 90,
    unlockCondition: { type: 'score', value: 10000 },
    colors: {
      primary: '#B87333',
      secondary: '#CD853F',
      accent: '#FFD700',
    },
  },
  {
    id: 'cart_silver',
    name: '银月飞驰',
    description: '轻便的银质车身，过弯平稳顺滑',
    price: 15000,
    baseSpeed: 7,
    maxSpeed: 18,
    health: 85,
    unlockCondition: { type: 'level', value: 3 },
    colors: {
      primary: '#C0C0C0',
      secondary: '#E8E8E8',
      accent: '#87CEEB',
    },
  },
  {
    id: 'cart_gold',
    name: '黄金王者',
    description: '华丽的黄金装甲，防御力与速度兼备',
    price: 40000,
    baseSpeed: 8,
    maxSpeed: 20,
    health: 120,
    unlockCondition: { type: 'score', value: 60000 },
    colors: {
      primary: '#FFD700',
      secondary: '#FFEC8B',
      accent: '#FF6347',
    },
  },
  {
    id: 'cart_diamond',
    name: '钻石幻影',
    description: '传说级钻晶打造，各项属性巅峰造极',
    price: 100000,
    baseSpeed: 10,
    maxSpeed: 25,
    health: 150,
    unlockCondition: { type: 'achievement', value: 'ach_master_collector' },
    colors: {
      primary: '#B9F2FF',
      secondary: '#E0FFFF',
      accent: '#00CED1',
    },
  },
];

export const SKINS: Skin[] = [
  {
    id: 'skin_classic_brown',
    name: '经典棕',
    cartId: 'cart_basic',
    price: 0,
    colors: {
      body: '#8B4513',
      frame: '#654321',
      decoration: '#DAA520',
    },
  },
  {
    id: 'skin_forest_green',
    name: '森林绿',
    cartId: 'cart_basic',
    price: 2000,
    colors: {
      body: '#228B22',
      frame: '#006400',
      decoration: '#90EE90',
    },
  },
  {
    id: 'skin_ocean_blue',
    name: '深海蓝',
    cartId: 'cart_copper',
    price: 5000,
    colors: {
      body: '#1E90FF',
      frame: '#00008B',
      decoration: '#00BFFF',
    },
  },
  {
    id: 'skin_rose_gold',
    name: '玫瑰金',
    cartId: 'cart_silver',
    price: 12000,
    colors: {
      body: '#B76E79',
      frame: '#9E4E5C',
      decoration: '#F4C2C2',
    },
  },
  {
    id: 'skin_royal_purple',
    name: '皇家紫',
    cartId: 'cart_gold',
    price: 25000,
    colors: {
      body: '#800080',
      frame: '#4B0082',
      decoration: '#DDA0DD',
    },
  },
  {
    id: 'skin_rainbow',
    name: '彩虹幻彩',
    cartId: 'cart_diamond',
    price: 50000,
    colors: {
      body: '#FF69B4',
      frame: '#9400D3',
      decoration: '#00FFFF',
    },
  },
];

export const ITEMS: Item[] = [
  {
    id: 'item_shield',
    name: '护盾',
    description: '生成一层能量护盾，免疫一次碰撞伤害',
    price: 500,
    effect: 'shield',
    duration: 0,
  },
  {
    id: 'item_magnet',
    name: '磁铁',
    description: '自动吸附周围的金币和宝石，持续生效',
    price: 800,
    effect: 'magnet',
    duration: 15,
  },
  {
    id: 'item_health',
    name: '生命药水',
    description: '立即恢复50点生命值',
    price: 1200,
    effect: 'health',
    duration: 0,
  },
  {
    id: 'item_slowmo',
    name: '慢动作',
    description: '减缓时间流速，让所有障碍移动变慢',
    price: 1500,
    effect: 'slowmo',
    duration: 8,
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_first_ride',
    name: '初次启程',
    description: '完成第一局游戏',
    category: 'adventure',
    condition: 'games_played',
    threshold: 1,
    reward: { coins: 500, diamonds: 5 },
    iconEmoji: '🚂',
  },
  {
    id: 'ach_cave_explorer',
    name: '洞穴探险家',
    description: '累计探索5个不同关卡',
    category: 'adventure',
    condition: 'unique_levels_played',
    threshold: 5,
    reward: { coins: 2000, diamonds: 10 },
    iconEmoji: '🗺️',
  },
  {
    id: 'ach_deep_diver',
    name: '深渊潜行者',
    description: '解锁并通关熔岩深渊',
    category: 'adventure',
    condition: 'level_cleared',
    threshold: 3,
    reward: { coins: 5000, diamonds: 20 },
    iconEmoji: '🔥',
  },
  {
    id: 'ach_ice_conqueror',
    name: '冰封征服者',
    description: '通关冰封遗迹关卡',
    category: 'adventure',
    condition: 'level_cleared',
    threshold: 4,
    reward: { coins: 8000, diamonds: 25 },
    iconEmoji: '❄️',
  },
  {
    id: 'ach_core_reacher',
    name: '地心见证者',
    description: '通关地心终焉终极关卡',
    category: 'adventure',
    condition: 'level_cleared',
    threshold: 8,
    reward: { coins: 50000, diamonds: 100 },
    iconEmoji: '🌋',
  },
  {
    id: 'ach_coin_collector',
    name: '金币收集者',
    description: '累计收集10000枚金币',
    category: 'collection',
    condition: 'total_coins_collected',
    threshold: 10000,
    reward: { coins: 2000, diamonds: 10 },
    iconEmoji: '💰',
  },
  {
    id: 'ach_gem_lover',
    name: '宝石爱好者',
    description: '累计收集500颗宝石',
    category: 'collection',
    condition: 'total_gems_collected',
    threshold: 500,
    reward: { coins: 5000, diamonds: 20 },
    iconEmoji: '💎',
  },
  {
    id: 'ach_cart_enthusiast',
    name: '矿车发烧友',
    description: '解锁3辆不同的矿车',
    category: 'collection',
    condition: 'carts_unlocked',
    threshold: 3,
    reward: { coins: 8000, diamonds: 30 },
    iconEmoji: '🚃',
  },
  {
    id: 'ach_skin_trendsetter',
    name: '皮肤潮人',
    description: '拥有4种不同的皮肤',
    category: 'collection',
    condition: 'skins_owned',
    threshold: 4,
    reward: { coins: 10000, diamonds: 40 },
    iconEmoji: '🎨',
  },
  {
    id: 'ach_master_collector',
    name: '收藏大师',
    description: '解锁所有矿车',
    category: 'collection',
    condition: 'carts_unlocked',
    threshold: 5,
    reward: { coins: 30000, diamonds: 80 },
    iconEmoji: '👑',
  },
  {
    id: 'ach_score_10k',
    name: '万分俱乐部',
    description: '单局得分达到10000分',
    category: 'challenge',
    condition: 'single_game_score',
    threshold: 10000,
    reward: { coins: 1500, diamonds: 8 },
    iconEmoji: '🏆',
  },
  {
    id: 'ach_score_50k',
    name: '五万分达人',
    description: '单局得分达到50000分',
    category: 'challenge',
    condition: 'single_game_score',
    threshold: 50000,
    reward: { coins: 6000, diamonds: 25 },
    iconEmoji: '🎖️',
  },
  {
    id: 'ach_no_damage',
    name: '毫发无损',
    description: '不损失任何生命值通关任意关卡',
    category: 'challenge',
    condition: 'no_damage_clear',
    threshold: 1,
    reward: { coins: 10000, diamonds: 35 },
    iconEmoji: '🛡️',
  },
  {
    id: 'ach_perfect_timing',
    name: '完美时机',
    description: '在限时关卡中剩余时间大于60秒通关',
    category: 'challenge',
    condition: 'time_remaining_clear',
    threshold: 60,
    reward: { coins: 15000, diamonds: 50 },
    iconEmoji: '⏱️',
  },
  {
    id: 'ach_score_200k',
    name: '传奇纪录',
    description: '单局得分突破200000分',
    category: 'challenge',
    condition: 'single_game_score',
    threshold: 200000,
    reward: { coins: 40000, diamonds: 90 },
    iconEmoji: '🌟',
  },
  {
    id: 'ach_daily_streak_7',
    name: '坚持一周',
    description: '连续7天登录游戏',
    category: 'special',
    condition: 'login_streak',
    threshold: 7,
    reward: { coins: 3000, diamonds: 15 },
    iconEmoji: '📅',
  },
  {
    id: 'ach_daily_streak_30',
    name: '月度达人',
    description: '连续30天登录游戏',
    category: 'special',
    condition: 'login_streak',
    threshold: 30,
    reward: { coins: 20000, diamonds: 60 },
    iconEmoji: '🗓️',
  },
  {
    id: 'ach_item_master',
    name: '道具高手',
    description: '累计使用50次道具',
    category: 'special',
    condition: 'items_used',
    threshold: 50,
    reward: { coins: 4000, diamonds: 18 },
    iconEmoji: '🎒',
  },
  {
    id: 'ach_games_100',
    name: '百局常客',
    description: '累计完成100局游戏',
    category: 'special',
    condition: 'games_played',
    threshold: 100,
    reward: { coins: 15000, diamonds: 45 },
    iconEmoji: '🎮',
  },
  {
    id: 'ach_all_achievements',
    name: '全成就王者',
    description: '解锁全部19个成就',
    category: 'special',
    condition: 'achievements_unlocked',
    threshold: 19,
    reward: { coins: 100000, diamonds: 200 },
    iconEmoji: '🏅',
  },
];

export const DAILY_TASK_TEMPLATES: DailyTaskTemplate[] = [
  {
    id: 'daily_play_3',
    description: '进行3局游戏',
    target: 3,
    reward: { coins: 800, exp: 30 },
  },
  {
    id: 'daily_play_5',
    description: '进行5局游戏',
    target: 5,
    reward: { coins: 1500, exp: 50 },
  },
  {
    id: 'daily_score_5000',
    description: '单局得分达到5000分',
    target: 5000,
    reward: { coins: 1000, exp: 40 },
  },
  {
    id: 'daily_score_20000',
    description: '单局得分达到20000分',
    target: 20000,
    reward: { coins: 3000, exp: 80 },
  },
  {
    id: 'daily_collect_coins',
    description: '累计收集2000枚金币',
    target: 2000,
    reward: { coins: 1200, exp: 35 },
  },
  {
    id: 'daily_collect_gems',
    description: '累计收集50颗宝石',
    target: 50,
    reward: { coins: 2500, exp: 60 },
  },
  {
    id: 'daily_use_items',
    description: '使用3次道具',
    target: 3,
    reward: { coins: 800, exp: 25 },
  },
  {
    id: 'daily_clear_level_2',
    description: '通关第2关或更高关卡1次',
    target: 1,
    reward: { coins: 2000, exp: 50 },
  },
  {
    id: 'daily_clear_level_4',
    description: '通关第4关或更高关卡1次',
    target: 1,
    reward: { coins: 4000, exp: 90 },
  },
  {
    id: 'daily_no_damage',
    description: '完成1局不损失任何生命值的游戏',
    target: 1,
    reward: { coins: 5000, exp: 100 },
  },
];
