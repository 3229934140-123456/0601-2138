import { create } from 'zustand';

const STORAGE_KEY = 'minecart_adventure_save_v1';

type Currency = 'coins' | 'diamonds';

interface ScoreRecord {
  levelId: string;
  score: number;
  distance: number;
  date: string;
  cartUsed: string;
}

interface Settings {
  bgmVolume: number;
  sfxVolume: number;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  screenShake: boolean;
  particleEffects: boolean;
  highQuality: boolean;
}

interface DailyTask {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  reward: { type: Currency; amount: number };
  claimed: boolean;
}

interface Replay {
  id: string;
  levelId: string;
  score: number;
  distance: number;
  date: string;
  cartUsed: string;
  dataUrl: string;
}

interface GameState {
  coins: number;
  diamonds: number;

  unlockedLevels: string[];
  unlockedCarts: string[];
  ownedSkins: string[];

  selectedCart: string;
  selectedSkin: string;

  inventory: Record<string, number>;

  unlockedAchievements: string[];
  achievementProgress: Record<string, number>;

  highScores: ScoreRecord[];

  settings: Settings;

  dailyTasks: DailyTask[];
  lastDailyReset: string;

  recentReplays: Replay[];

  totalOresCollected: number;
  totalDistance: number;
  totalGamesPlayed: number;

  initGame: () => void;
  saveGame: () => void;
  purchaseItem: (itemId: string, price: number, currency?: Currency) => boolean;
  useItem: (itemId: string) => boolean;
  unlockLevel: (levelId: string) => void;
  unlockCart: (cartId: string, price: number) => boolean;
  purchaseSkin: (skinId: string, price: number) => boolean;
  selectCart: (cartId: string) => void;
  selectSkin: (skinId: string) => void;
  addScoreRecord: (record: ScoreRecord) => void;
  unlockAchievement: (achievementId: string) => void;
  updateAchievementProgress: (achievementId: string, amount: number) => void;
  updateSettings: (partial: Partial<Settings>) => void;
  resetAll: () => void;
  claimDailyTask: (taskId: string) => boolean;
  addReplay: (replay: Replay) => void;
}

const DAILY_TASK_POOL: Omit<DailyTask, 'progress' | 'claimed'>[] = [
  {
    id: 'collect_ores_100',
    title: '收集矿石',
    description: '在游戏中收集100个矿石',
    target: 100,
    reward: { type: 'coins', amount: 200 },
  },
  {
    id: 'run_distance_5000',
    title: '长途旅行',
    description: '累计行驶5000米距离',
    target: 5000,
    reward: { type: 'coins', amount: 300 },
  },
  {
    id: 'play_3_games',
    title: '日常打卡',
    description: '进行3局游戏',
    target: 3,
    reward: { type: 'coins', amount: 150 },
  },
  {
    id: 'score_5000',
    title: '高分挑战',
    description: '单局获得5000分',
    target: 5000,
    reward: { type: 'diamonds', amount: 5 },
  },
  {
    id: 'use_shield_3',
    title: '安全第一',
    description: '使用3次护盾道具',
    target: 3,
    reward: { type: 'coins', amount: 100 },
  },
  {
    id: 'collect_gems_20',
    title: '宝石猎人',
    description: '收集20个宝石',
    target: 20,
    reward: { type: 'diamonds', amount: 3 },
  },
];

function generateDailyTasks(): DailyTask[] {
  const shuffled = [...DAILY_TASK_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map((t) => ({
    ...t,
    progress: 0,
    claimed: false,
  }));
}

const DEFAULT_SETTINGS: Settings = {
  bgmVolume: 0.7,
  sfxVolume: 0.8,
  bgmEnabled: true,
  sfxEnabled: true,
  screenShake: true,
  particleEffects: true,
  highQuality: true,
};

function getInitialState() {
  return {
    coins: 500,
    diamonds: 0,

    unlockedLevels: ['level_1'],
    unlockedCarts: ['cart_basic'],
    ownedSkins: ['skin_default'],

    selectedCart: 'cart_basic',
    selectedSkin: 'skin_default',

    inventory: {
      item_shield: 3,
      item_magnet: 3,
    },

    unlockedAchievements: [],
    achievementProgress: {},

    highScores: [],

    settings: { ...DEFAULT_SETTINGS },

    dailyTasks: generateDailyTasks(),
    lastDailyReset: new Date().toDateString(),

    recentReplays: [],

    totalOresCollected: 0,
    totalDistance: 0,
    totalGamesPlayed: 0,
  };
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export const useGameStore = create<GameState>((set, get) => ({
  ...getInitialState(),

  initGame: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const today = new Date().toDateString();

        if (parsed.lastDailyReset !== today) {
          parsed.dailyTasks = generateDailyTasks();
          parsed.lastDailyReset = today;
        }

        const initial = getInitialState();
        set({
          ...initial,
          ...parsed,
          settings: { ...initial.settings, ...(parsed.settings || {}) },
        });
      } else {
        set(getInitialState());
      }
    } catch {
      set(getInitialState());
    }
  },

  saveGame: () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const state = get();
      const {
        initGame: _i,
        saveGame: _s,
        purchaseItem: _p,
        useItem: _u,
        unlockLevel: _ul,
        unlockCart: _uc,
        purchaseSkin: _ps,
        selectCart: _sc,
        selectSkin: _ss,
        addScoreRecord: _a,
        unlockAchievement: _ua,
        updateAchievementProgress: _up,
        updateSettings: _us,
        resetAll: _r,
        claimDailyTask: _c,
        addReplay: _ar,
        ...persistable
      } = state;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
      } catch {
        // ignore
      }
    }, 3000);
  },

  purchaseItem: (itemId, price, currency = 'coins') => {
    const state = get();
    const balance = currency === 'coins' ? state.coins : state.diamonds;
    if (balance < price) return false;

    set({
      [currency]: balance - price,
      inventory: {
        ...state.inventory,
        [itemId]: (state.inventory[itemId] || 0) + 1,
      },
    } as Partial<GameState>);
    get().saveGame();
    return true;
  },

  useItem: (itemId) => {
    const state = get();
    const count = state.inventory[itemId] || 0;
    if (count <= 0) return false;

    set({
      inventory: {
        ...state.inventory,
        [itemId]: count - 1,
      },
    });
    get().saveGame();
    return true;
  },

  unlockLevel: (levelId) => {
    const state = get();
    if (state.unlockedLevels.includes(levelId)) return;
    set({
      unlockedLevels: [...state.unlockedLevels, levelId],
    });
    get().saveGame();
  },

  unlockCart: (cartId, price) => {
    const state = get();
    if (state.unlockedCarts.includes(cartId)) return false;
    if (state.coins < price) return false;

    set({
      coins: state.coins - price,
      unlockedCarts: [...state.unlockedCarts, cartId],
    });
    get().saveGame();
    return true;
  },

  purchaseSkin: (skinId, price) => {
    const state = get();
    if (state.ownedSkins.includes(skinId)) return false;
    if (state.diamonds < price) return false;

    set({
      diamonds: state.diamonds - price,
      ownedSkins: [...state.ownedSkins, skinId],
    });
    get().saveGame();
    return true;
  },

  selectCart: (cartId) => {
    const state = get();
    if (!state.unlockedCarts.includes(cartId)) return;
    set({ selectedCart: cartId });
    get().saveGame();
  },

  selectSkin: (skinId) => {
    const state = get();
    if (!state.ownedSkins.includes(skinId)) return;
    set({ selectedSkin: skinId });
    get().saveGame();
  },

  addScoreRecord: (record) => {
    const state = get();
    const scores = [...state.highScores, record]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    set({ highScores: scores });
    get().saveGame();
  },

  unlockAchievement: (achievementId) => {
    const state = get();
    if (state.unlockedAchievements.includes(achievementId)) return;
    set({
      unlockedAchievements: [...state.unlockedAchievements, achievementId],
    });
    get().saveGame();
  },

  updateAchievementProgress: (achievementId, amount) => {
    const state = get();
    const current = state.achievementProgress[achievementId] || 0;
    set({
      achievementProgress: {
        ...state.achievementProgress,
        [achievementId]: current + amount,
      },
    });
    get().saveGame();
  },

  updateSettings: (partial) => {
    const state = get();
    set({
      settings: { ...state.settings, ...partial },
    });
    if (saveTimer) clearTimeout(saveTimer);
    const {
      initGame: _i,
      saveGame: _s,
      purchaseItem: _p,
      useItem: _u,
      unlockLevel: _ul,
      unlockCart: _uc,
      purchaseSkin: _ps,
      selectCart: _sc,
      selectSkin: _ss,
      addScoreRecord: _a,
      unlockAchievement: _ua,
      updateAchievementProgress: _up,
      updateSettings: _us,
      resetAll: _r,
      claimDailyTask: _c,
      addReplay: _ar,
      ...persistable
    } = get();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore
    }
  },

  resetAll: () => {
    localStorage.removeItem(STORAGE_KEY);
    set(getInitialState());
  },

  claimDailyTask: (taskId) => {
    const state = get();
    const task = state.dailyTasks.find((t) => t.id === taskId);
    if (!task || task.claimed || task.progress < task.target) return false;

    const reward = task.reward;
    set({
      [reward.type]: (state[reward.type] as number) + reward.amount,
      dailyTasks: state.dailyTasks.map((t) =>
        t.id === taskId ? { ...t, claimed: true } : t,
      ),
    } as Partial<GameState>);
    get().saveGame();
    return true;
  },

  addReplay: (replay) => {
    const state = get();
    const replays = [replay, ...state.recentReplays].slice(0, 10);
    set({ recentReplays: replays });
    get().saveGame();
  },
}));
