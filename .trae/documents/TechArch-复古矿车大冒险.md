# 复古矿车大冒险 - 技术架构文档

## 1. 架构设计
```mermaid
graph TD
    A["用户界面层 (React)"] --> B["状态管理层 (Zustand)"]
    A --> C["游戏引擎层 (Canvas 2D)"]
    C --> B
    B --> D["本地存储层 (localStorage)"]
    A --> E["UI组件库 (自定义像素组件)"]
    C --> F["物理碰撞系统"]
    C --> G["实体管理系统"]
    C --> H["粒子特效系统"]
    C --> I["音频播放系统"]
    G --> F
    F --> G
```

## 2. 技术说明

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式方案**: TailwindCSS 3 + 自定义CSS变量(像素主题)
- **状态管理**: Zustand (轻量级状态管理，适合游戏状态)
- **游戏渲染**: HTML5 Canvas 2D + 自定义渲染循环(requestAnimationFrame)
- **本地存储**: localStorage (游戏进度、设置、排行榜)
- **音频系统**: Web Audio API (8-bit音效合成)
- **动画系统**: CSS Animation + Canvas帧动画 + requestAnimationFrame

## 3. 路由定义
| 路由路径 | 页面组件 | 页面用途 |
|----------|----------|----------|
| `/` | MainMenu | 主菜单界面 |
| `/levels` | LevelSelect | 关卡选择界面 |
| `/game/:levelId` | GamePlay | 矿车驾驶游戏界面 |
| `/shop` | ItemShop | 道具商店界面 |
| `/achievements` | AchievementGallery | 成就图鉴界面 |
| `/leaderboard` | Leaderboard | 排行榜界面 |
| `/settings` | LocalSettings | 本地设置界面 |
| `/story` | StoryView | 像素剧情界面 |

## 4. 核心数据模型

### 4.1 游戏状态 Store
```typescript
interface GameState {
  // 玩家数据
  coins: number;
  diamonds: number;
  unlockedLevels: string[];
  unlockedCarts: string[];
  selectedCart: string;
  ownedSkins: string[];
  selectedSkin: string;
  inventory: Record<string, number>;
  
  // 成就数据
  unlockedAchievements: string[];
  achievementProgress: Record<string, number>;
  
  // 排行榜数据
  highScores: Array<{
    levelId: string;
    score: number;
    distance: number;
    date: string;
    cartUsed: string;
  }>;
  
  // 设置数据
  settings: {
    bgmVolume: number;
    sfxVolume: number;
    bgmEnabled: boolean;
    sfxEnabled: boolean;
    screenShake: boolean;
    particleEffects: boolean;
    highQuality: boolean;
  };
  
  // 每日任务
  dailyTasks: Array<{
    id: string;
    description: string;
    target: number;
    progress: number;
    reward: { type: 'coins' | 'diamonds'; amount: number };
    completed: boolean;
    claimed: boolean;
  }>;
  lastDailyReset: string;
  
  // 游戏回放
  recentReplays: Array<{
    id: string;
    levelId: string;
    score: number;
    recordedAt: string;
    replayData: ReplayFrame[];
  }>;
}
```

### 4.2 游戏实体定义
```typescript
// 矿车实体
interface Cart {
  id: string;
  name: string;
  x: number;
  y: number;
  lane: 0 | 1 | 2;
  targetLane: 0 | 1 | 2;
  speed: number;
  baseSpeed: number;
  maxSpeed: number;
  isJumping: boolean;
  jumpVelocity: number;
  jumpHeight: number;
  health: number;
  maxHealth: number;
  invincible: boolean;
  invincibleTimer: number;
  hasShield: boolean;
  shieldTimer: number;
  hasMagnet: boolean;
  magnetTimer: number;
  boosting: boolean;
  boostTimer: number;
}

// 矿石实体
interface Ore {
  id: string;
  x: number;
  y: number;
  lane: 0 | 1 | 2;
  type: 'common' | 'rare' | 'epic' | 'legendary';
  value: number;
  collected: boolean;
}

// 障碍物实体
interface Obstacle {
  id: string;
  x: number;
  y: number;
  lane: 0 | 1 | 2;
  type: 'cave_in' | 'bat' | 'rock' | 'spike';
  width: number;
  height: number;
  canJumpOver: boolean;
  damage: number;
  isMoving?: boolean;
  movePattern?: 'vertical' | 'horizontal';
  moveRange?: number;
  moveSpeed?: number;
}

// 加速带实体
interface BoostPad {
  id: string;
  x: number;
  lane: 0 | 1 | 2;
  width: number;
  boostMultiplier: number;
  duration: number;
  activated: boolean;
}

// 道具实体
interface PowerUp {
  id: string;
  x: number;
  y: number;
  lane: 0 | 1 | 2;
  type: 'shield' | 'magnet' | 'health' | 'slowmo';
  collected: boolean;
}

// 回放帧
interface ReplayFrame {
  timestamp: number;
  cartX: number;
  cartY: number;
  cartLane: number;
  isJumping: boolean;
  speed: number;
  score: number;
  event?: string;
}
```

## 5. 游戏引擎核心模块

### 5.1 游戏主循环
```typescript
class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  cart: Cart;
  entities: EntityManager;
  physics: PhysicsSystem;
  particles: ParticleSystem;
  audio: AudioSystem;
  running: boolean;
  lastTime: number;
  score: number;
  distance: number;
  cameraX: number;
  speedMultiplier: number;
  
  update(deltaTime: number): void;
  render(): void;
  handleInput(action: InputAction): void;
  spawnEntities(): void;
  checkCollisions(): void;
  saveReplayFrame(): void;
  gameOver(): void;
}
```

### 5.2 物理碰撞系统
- AABB碰撞检测算法
- 三轨道位置映射计算
- 跳跃重力模拟
- 车道切换插值运动
- 速度/加速度/摩擦系数计算

### 5.3 实体生成系统
- 基于距离的程序化生成
- 难度曲线动态调整
- 矿石/障碍物/道具随机权重
- 模式化障碍序列预设

## 6. 本地存储结构

localStorage key: `minecart_adventure_save_v1`

数据持久化策略:
- 游戏状态变更后3秒防抖自动保存
- 设置变更即时保存
- 游戏结算后保存排行榜
- 每日任务按日期自动重置

## 7. 音频系统设计

使用 Web Audio API 合成 8-bit 风格音效:
- BGM: 循环播放的芯片音乐(使用OscillatorNode序列)
- SFX: 收集(方波高音)、跳跃(方波滑升)、碰撞(噪声)、道具(三角波和弦)
- 所有音效支持音量单独控制和开关

## 8. 性能优化策略

- Canvas 离屏渲染静态背景层
- 对象池模式复用游戏实体
- 视口裁剪优化渲染范围
- requestAnimationFrame 帧率自适应
- 粒子数量上限控制
- 低画质模式禁用非必要特效
