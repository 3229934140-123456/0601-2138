export type Lane = 0 | 1 | 2;

export type OreType = 'common' | 'rare' | 'epic' | 'legendary';
export type ObstacleType = 'cave_in' | 'bat' | 'rock' | 'spike';
export type PowerUpType = 'shield' | 'magnet' | 'health' | 'slowmo';

export interface Cart {
  x: number;
  y: number;
  displayY: number;
  lane: Lane;
  targetLane: Lane;
  laneTransition: number;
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
  slowmo: boolean;
  slowmoTimer: number;
}

export interface Ore {
  id: string;
  x: number;
  y: number;
  lane: Lane;
  type: OreType;
  value: number;
  collected: boolean;
  floatOffset: number;
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  lane: Lane;
  type: ObstacleType;
  width: number;
  height: number;
  canJumpOver: boolean;
  damage: number;
  isMoving?: boolean;
  movePattern?: 'vertical' | 'horizontal';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  baseY?: number;
}

export interface BoostPad {
  id: string;
  x: number;
  lane: Lane;
  width: number;
  boostMultiplier: number;
  duration: number;
  activated: boolean;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  lane: Lane;
  type: PowerUpType;
  collected: boolean;
  floatOffset: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'spark' | 'dust' | 'gem' | 'smoke' | 'fire';
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
}

export interface ReplayFrame {
  timestamp: number;
  cartX: number;
  cartY: number;
  cartLane: number;
  isJumping: boolean;
  speed: number;
  score: number;
  event?: string;
}

export interface GameResult {
  score: number;
  distance: number;
  oresCollected: number;
  oresByType: Record<OreType, number>;
  powerUpsUsed: number;
  obstaclesAvoided: number;
  cartUsed: string;
  levelId: string;
  timeSurvived: number;
  newHighScore: boolean;
  replayData: ReplayFrame[];
}

export interface GameCallbacks {
  onScoreChange: (score: number) => void;
  onDistanceChange: (distance: number) => void;
  onHealthChange: (health: number, maxHealth: number) => void;
  onOreCollected: (type: OreType, value: number) => void;
  onPowerUpPickup: (type: PowerUpType) => void;
  onGameOver: (result: GameResult) => void;
  onPause: () => void;
  onResume: () => void;
}

export interface CartConfig {
  baseSpeed: number;
  maxSpeed: number;
  health: number;
  colors: {
    body: string;
    bodyDark: string;
    accent: string;
    wheels: string;
  };
}
