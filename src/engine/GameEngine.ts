import type {
  Lane, Ore, OreType, Obstacle, ObstacleType, BoostPad, PowerUp, PowerUpType,
  Particle, FloatingText, ReplayFrame, GameResult, GameCallbacks, CartConfig, Cart
} from './types';
import { audioSystem } from '@/audio/AudioSystem';

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const LANE_COUNT = 3;
const LANE_HEIGHT = 130;
const LANE_START_Y = 140;
const GROUND_Y = GAME_HEIGHT - 60;
const CART_SCREEN_X = 220;
const GRAVITY = 1400;
const JUMP_VELOCITY = -520;
const LANE_SWITCH_SPEED = 8;

const ORE_COLORS: Record<OreType, { fill: string; glow: string; value: number }> = {
  common: { fill: '#8B7355', glow: '#a07b47', value: 10 },
  rare: { fill: '#1E90FF', glow: '#4169E1', value: 30 },
  epic: { fill: '#50C878', glow: '#32CD32', value: 80 },
  legendary: { fill: '#E0115F', glow: '#FF1493', value: 200 },
};

const POWERUP_COLORS: Record<PowerUpType, { fill: string; icon: string }> = {
  shield: { fill: '#4169E1', icon: '🛡' },
  magnet: { fill: '#FF1493', icon: '🧲' },
  health: { fill: '#FF4444', icon: '❤' },
  slowmo: { fill: '#9B59B6', icon: '⏱' },
};

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: GameCallbacks;
  private cartConfig: CartConfig;
  private levelId: string;
  private isTimeLimited: boolean;
  private timeLimit: number;
  private highScore: number;

  private running = false;
  private paused = false;
  private animationId = 0;
  private lastTime = 0;
  private gameTime = 0;

  private cart!: Cart;
  private ores: Ore[] = [];
  private obstacles: Obstacle[] = [];
  private boostPads: BoostPad[] = [];
  private powerUps: PowerUp[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private replayFrames: ReplayFrame[] = [];

  private score = 0;
  private distance = 0;
  private cameraX = 0;
  private spawnCursorX = 0;
  private screenShake = 0;
  private difficultyFactor = 1;
  private obstaclesAvoided = 0;
  private powerUpsUsedCount = 0;
  private oresByType: Record<OreType, number> = {
    common: 0, rare: 0, epic: 0, legendary: 0,
  };
  private oresCollectedTotal = 0;

  private activeShieldItem = false;
  private activeMagnetItem = false;
  private activeSlowmoItem = false;

  private bgLayers: Array<{ offset: number; speed: number }> = [];
  private trackTileOffset = 0;
  private replayCaptureInterval = 0;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: GameCallbacks,
    cartConfig: CartConfig,
    levelId: string,
    isTimeLimited = false,
    timeLimit = 0,
    highScore = 0,
    initialPowerUps: { shield: boolean; magnet: boolean; slowmo: boolean } = { shield: false, magnet: false, slowmo: false }
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.callbacks = callbacks;
    this.cartConfig = cartConfig;
    this.levelId = levelId;
    this.isTimeLimited = isTimeLimited;
    this.timeLimit = timeLimit;
    this.highScore = highScore;
    this.activeShieldItem = initialPowerUps.shield;
    this.activeMagnetItem = initialPowerUps.magnet;
    this.activeSlowmoItem = initialPowerUps.slowmo;

    this.initCart();
    this.initBackgroundLayers();
  }

  private initCart(): void {
    this.cart = {
      x: 0,
      y: 0,
      displayY: LANE_START_Y + LANE_HEIGHT * 1,
      lane: 1,
      targetLane: 1,
      laneTransition: 0,
      speed: this.cartConfig.baseSpeed,
      baseSpeed: this.cartConfig.baseSpeed,
      maxSpeed: this.cartConfig.maxSpeed,
      isJumping: false,
      jumpVelocity: 0,
      jumpHeight: 0,
      health: this.cartConfig.health,
      maxHealth: this.cartConfig.health,
      invincible: false,
      invincibleTimer: 0,
      hasShield: this.activeShieldItem,
      shieldTimer: this.activeShieldItem ? 10 : 0,
      hasMagnet: this.activeMagnetItem,
      magnetTimer: this.activeMagnetItem ? 10 : 0,
      boosting: false,
      boostTimer: 0,
      slowmo: this.activeSlowmoItem,
      slowmoTimer: this.activeSlowmoItem ? 8 : 0,
    };
  }

  private initBackgroundLayers(): void {
    this.bgLayers = [
      { offset: 0, speed: 0.08 },
      { offset: 0, speed: 0.2 },
      { offset: 0, speed: 0.45 },
    ];
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    this.loop();
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.animationId);
  }

  pause(): void {
    if (!this.running || this.paused) return;
    this.paused = true;
    this.callbacks.onPause();
  }

  resume(): void {
    if (!this.running || !this.paused) return;
    this.paused = false;
    this.lastTime = performance.now();
    this.callbacks.onResume();
  }

  switchLane(direction: -1 | 1): void {
    if (!this.running || this.paused) return;
    const newLane = Math.max(0, Math.min(2, this.cart.targetLane + direction)) as Lane;
    if (newLane !== this.cart.targetLane) {
      this.cart.targetLane = newLane;
      this.cart.laneTransition = 0;
    }
  }

  jump(): void {
    if (!this.running || this.paused) return;
    if (!this.cart.isJumping) {
      this.cart.isJumping = true;
      this.cart.jumpVelocity = JUMP_VELOCITY;
      audioSystem.playJump();
      this.spawnDustParticles(CART_SCREEN_X, this.cart.displayY + 40, 8);
    }
  }

  private useShield(): void {
    this.cart.hasShield = true;
    this.cart.shieldTimer = 10;
    audioSystem.playPowerup();
    this.powerUpsUsedCount++;
  }

  private useMagnet(): void {
    this.cart.hasMagnet = true;
    this.cart.magnetTimer = 12;
    audioSystem.playPowerup();
    this.powerUpsUsedCount++;
  }

  private useSlowmo(): void {
    this.cart.slowmo = true;
    this.cart.slowmoTimer = 8;
    audioSystem.playPowerup();
    this.powerUpsUsedCount++;
  }

  private useHealth(): void {
    if (this.cart.health < this.cart.maxHealth) {
      this.cart.health = Math.min(this.cart.maxHealth, this.cart.health + 1);
      audioSystem.playPowerup();
      this.powerUpsUsedCount++;
      this.callbacks.onHealthChange(this.cart.health, this.cart.maxHealth);
      this.spawnFloatingText(CART_SCREEN_X, this.cart.displayY - 30, '+1 HP', '#4ADE80');
    }
  }

  usePowerUp(type: PowerUpType): void {
    if (!this.running || this.paused) return;
    switch (type) {
      case 'shield': this.useShield(); break;
      case 'magnet': this.useMagnet(); break;
      case 'slowmo': this.useSlowmo(); break;
      case 'health': this.useHealth(); break;
    }
  }

  private loop = (): void => {
    if (!this.running) return;

    const now = performance.now();
    let delta = (now - this.lastTime) / 1000;
    this.lastTime = now;
    delta = Math.min(delta, 0.05);

    if (!this.paused) {
      const timeScale = this.cart.slowmo ? 0.45 : 1;
      this.update(delta * timeScale);
    }
    this.render();

    this.animationId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.gameTime += dt;

    if (this.isTimeLimited && this.gameTime >= this.timeLimit) {
      this.endGame(true);
      return;
    }

    this.difficultyFactor = 1 + Math.min(1.5, this.distance / 5000);

    this.updateCart(dt);
    this.updateCameraAndSpeed(dt);
    this.updateEntities(dt);
    this.checkCollisions();
    this.spawnEntities();
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.updateTimers(dt);
    this.updateBackground(dt);

    this.replayCaptureInterval += dt;
    if (this.replayCaptureInterval >= 0.05) {
      this.replayCaptureInterval = 0;
      this.saveReplayFrame();
    }

    this.callbacks.onScoreChange(this.score);
    this.callbacks.onDistanceChange(Math.floor(this.distance));
  }

  private updateCart(dt: number): void {
    if (this.cart.lane !== this.cart.targetLane) {
      this.cart.laneTransition += dt * LANE_SWITCH_SPEED;
      if (this.cart.laneTransition >= 1) {
        this.cart.lane = this.cart.targetLane;
        this.cart.laneTransition = 0;
      }
    }

    const fromY = LANE_START_Y + LANE_HEIGHT * this.cart.lane;
    const toY = LANE_START_Y + LANE_HEIGHT * this.cart.targetLane;
    const laneProgress = this.easeInOutQuad(this.cart.laneTransition);
    const baseY = fromY + (toY - fromY) * laneProgress;

    if (this.cart.isJumping) {
      this.cart.jumpVelocity += GRAVITY * dt;
      this.cart.jumpHeight -= this.cart.jumpVelocity * dt;
      if (this.cart.jumpHeight <= 0) {
        this.cart.jumpHeight = 0;
        this.cart.isJumping = false;
        this.cart.jumpVelocity = 0;
        this.spawnDustParticles(CART_SCREEN_X, baseY + 40, 6);
      }
    }

    this.cart.displayY = baseY - this.cart.jumpHeight;
    this.cart.y = this.cart.displayY;
  }

  private updateCameraAndSpeed(dt: number): void {
    let targetSpeed = this.cart.baseSpeed;
    if (this.cart.boosting) {
      targetSpeed = this.cart.maxSpeed * 1.4;
    } else {
      targetSpeed = this.cart.baseSpeed + (this.cart.maxSpeed - this.cart.baseSpeed) * Math.min(1, this.distance / 3000);
    }
    targetSpeed *= this.difficultyFactor * 0.85;

    this.cart.speed += (targetSpeed - this.cart.speed) * Math.min(1, dt * 2);
    const dist = this.cart.speed * dt;
    this.distance += dist;
    this.cameraX += dist;
    this.score += Math.floor(dist * 0.1);
    this.trackTileOffset = (this.trackTileOffset + dist) % 80;
  }

  private updateEntities(dt: number): void {
    const magnetRange = this.cart.hasMagnet ? 200 : 0;

    for (const ore of this.ores) {
      if (ore.collected) continue;
      ore.floatOffset = Math.sin(this.gameTime * 4 + ore.x * 0.01) * 4;

      if (magnetRange > 0) {
        const dx = (this.cameraX + CART_SCREEN_X) - ore.x;
        const laneDiff = Math.abs(ore.lane - this.cart.targetLane);
        if (Math.abs(dx) < magnetRange && laneDiff <= 1) {
          ore.x += dx * dt * 6;
          const targetY = LANE_START_Y + LANE_HEIGHT * this.cart.targetLane;
          ore.y += (targetY - ore.y) * dt * 4;
        }
      }
    }

    for (const pu of this.powerUps) {
      if (pu.collected) continue;
      pu.floatOffset = Math.sin(this.gameTime * 3 + pu.x * 0.01) * 6;
    }

    for (const obs of this.obstacles) {
      if (obs.isMoving && obs.movePattern === 'vertical') {
        obs.movePhase = (obs.movePhase || 0) + dt * (obs.moveSpeed || 2);
        obs.y = (obs.baseY || obs.y) + Math.sin(obs.movePhase) * (obs.moveRange || 40);
      }
    }
  }

  private checkCollisions(): void {
    const cartWorldX = this.cameraX + CART_SCREEN_X;
    const cartLane = this.cart.targetLane;
    const cartJumpY = this.cart.jumpHeight;

    const cartBox = {
      x1: cartWorldX - 30,
      x2: cartWorldX + 38,
      y1: this.cart.displayY - 25,
      y2: this.cart.displayY + 35,
    };

    for (const ore of this.ores) {
      if (ore.collected) continue;
      if (ore.x < cartBox.x1 - 100) { ore.collected = true; continue; }
      if (ore.x > cartBox.x2 + 20) continue;

      const oreY = ore.y + ore.floatOffset;
      const dx = Math.abs(ore.x - cartWorldX);
      const sameLane = ore.lane === cartLane;
      const closeY = Math.abs(oreY - (LANE_START_Y + LANE_HEIGHT * cartLane)) < 70;

      if ((sameLane || (this.cart.hasMagnet && dx < 100)) && dx < 45 && closeY) {
        ore.collected = true;
        this.collectOre(ore);
      }
    }

    for (const pu of this.powerUps) {
      if (pu.collected) continue;
      if (pu.x < cartBox.x1 - 80) { pu.collected = true; continue; }
      if (pu.x > cartBox.x2 + 20) continue;

      if (pu.lane === cartLane) {
        const puY = pu.y + pu.floatOffset;
        if (Math.abs(pu.x - cartWorldX) < 50 && Math.abs(puY - this.cart.displayY) < 60) {
          pu.collected = true;
          this.pickupPowerUp(pu);
        }
      }
    }

    for (const bp of this.boostPads) {
      if (bp.activated) continue;
      if (bp.x < cartBox.x1 - 120) { bp.activated = true; continue; }
      if (bp.x > cartBox.x2 + 30) continue;
      if (bp.lane !== cartLane) continue;
      if (bp.x >= cartBox.x1 && bp.x <= cartBox.x2) {
        bp.activated = true;
        this.triggerBoost(bp);
      }
    }

    for (const obs of this.obstacles) {
      if (obs.x < cartBox.x1 - 150) {
        this.obstaclesAvoided++;
        (obs as any)._passed = true;
        continue;
      }
      if (obs.x > cartBox.x2 + 30) continue;
      if (obs.lane !== cartLane) continue;
      if ((obs as any)._hit) continue;

      const canJumpOver = obs.canJumpOver && cartJumpY > 35;
      if (canJumpOver) continue;

      const obsBox = {
        x1: obs.x - obs.width / 2,
        x2: obs.x + obs.width / 2,
        y1: obs.y - obs.height / 2,
        y2: obs.y + obs.height / 2,
      };

      if (cartBox.x2 > obsBox.x1 && cartBox.x1 < obsBox.x2 &&
          cartBox.y2 > obsBox.y1 && cartBox.y1 < obsBox.y2) {
        (obs as any)._hit = true;
        this.hitObstacle(obs);
      }
    }
  }

  private collectOre(ore: Ore): void {
    const info = ORE_COLORS[ore.type];
    const value = info.value;
    this.score += value;
    this.oresCollectedTotal++;
    this.oresByType[ore.type]++;
    audioSystem.playCollect();
    this.callbacks.onOreCollected(ore.type, value);
    this.spawnGemParticles(ore.x - this.cameraX, ore.y + ore.floatOffset, info.fill, 10);
    this.spawnFloatingText(CART_SCREEN_X + 20, this.cart.displayY - 30, `+${value}`, info.glow);
  }

  private pickupPowerUp(pu: PowerUp): void {
    this.callbacks.onPowerUpPickup(pu.type);
    const info = POWERUP_COLORS[pu.type];
    this.spawnGemParticles(pu.x - this.cameraX, pu.y + pu.floatOffset, info.fill, 14);
    this.spawnFloatingText(CART_SCREEN_X + 20, this.cart.displayY - 40, info.icon, info.fill);

    switch (pu.type) {
      case 'shield': this.useShield(); break;
      case 'magnet': this.useMagnet(); break;
      case 'slowmo': this.useSlowmo(); break;
      case 'health': this.useHealth(); break;
    }
  }

  private triggerBoost(bp: BoostPad): void {
    this.cart.boosting = true;
    this.cart.boostTimer = bp.duration;
    audioSystem.playBoost();
    this.screenShake = 0.2;
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: CART_SCREEN_X + Math.random() * 20 - 10,
        y: this.cart.displayY + Math.random() * 20,
        vx: 150 + Math.random() * 150,
        vy: Math.random() * 80 - 40,
        life: 0.6, maxLife: 0.6,
        color: ['#FFD700', '#FFA500', '#FF6347'][Math.floor(Math.random() * 3)],
        size: 4,
        type: 'fire',
      });
    }
  }

  private hitObstacle(obs: Obstacle): void {
    if (this.cart.invincible) return;

    if (this.cart.hasShield) {
      this.cart.hasShield = false;
      this.cart.shieldTimer = 0;
      this.cart.invincible = true;
      this.cart.invincibleTimer = 1.2;
      this.screenShake = 0.3;
      audioSystem.playHit();
      this.spawnFloatingText(CART_SCREEN_X, this.cart.displayY - 40, '护盾抵消!', '#4169E1');
      return;
    }

    this.cart.health -= obs.damage;
    this.cart.invincible = true;
    this.cart.invincibleTimer = 1.5;
    this.screenShake = 0.5;
    audioSystem.playHit();
    this.callbacks.onHealthChange(Math.max(0, this.cart.health), this.cart.maxHealth);
    this.spawnDustParticles(CART_SCREEN_X, this.cart.displayY, 15);
    this.spawnFloatingText(CART_SCREEN_X, this.cart.displayY - 40, `-${obs.damage}`, '#FF4444');

    if (this.cart.health <= 0) {
      this.endGame(false);
    }
  }

  private spawnEntities(): void {
    const spawnTarget = this.cameraX + GAME_WIDTH + 400;
    while (this.spawnCursorX < spawnTarget) {
      const gap = 160 + Math.random() * 160;
      this.spawnCursorX += gap;
      this.spawnEntityGroup(this.spawnCursorX);
    }

    this.cleanupEntities();
  }

  private spawnEntityGroup(x: number): void {
    const roll = Math.random();
    const difficulty = this.difficultyFactor;

    if (roll < 0.35) {
      this.spawnOreCluster(x);
    } else if (roll < 0.55) {
      this.spawnObstaclePattern(x, difficulty);
    } else if (roll < 0.68) {
      this.spawnOreCluster(x);
      this.spawnObstaclePattern(x + 80, difficulty);
    } else if (roll < 0.78) {
      this.spawnBoostPad(x);
    } else if (roll < 0.85) {
      this.spawnPowerUp(x);
    } else {
      this.spawnMixedGroup(x, difficulty);
    }
  }

  private spawnOreCluster(x: number): void {
    const count = 3 + Math.floor(Math.random() * 4);
    const lane = Math.floor(Math.random() * 3) as Lane;
    const patternRoll = Math.random();

    for (let i = 0; i < count; i++) {
      const ox = x + i * 36;
      let oLane = lane;
      let yOffset = 0;

      if (patternRoll < 0.3) {
        oLane = ((lane + i) % 3) as Lane;
      } else if (patternRoll < 0.6) {
        yOffset = Math.sin(i * 0.8) * 25;
      }

      let type: OreType = 'common';
      const tr = Math.random();
      if (tr < 0.03) type = 'legendary';
      else if (tr < 0.12) type = 'epic';
      else if (tr < 0.35) type = 'rare';

      const oreY = LANE_START_Y + LANE_HEIGHT * oLane + yOffset;
      this.ores.push({
        id: `ore_${ox}_${Math.random()}`,
        x: ox, y: oreY, lane: oLane, type,
        value: ORE_COLORS[type].value,
        collected: false,
        floatOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  private spawnObstaclePattern(x: number, difficulty: number): void {
    const types: ObstacleType[] = ['cave_in', 'bat', 'rock', 'spike'];
    const weights = [0.3, 0.3, 0.25, 0.15];
    const type = this.weightedPick(types, weights);
    const lane = Math.floor(Math.random() * 3) as Lane;

    const obs: Obstacle = this.createObstacle(type, x, lane);

    if (difficulty > 1.3 && type === 'bat' && Math.random() < 0.4) {
      obs.isMoving = true;
      obs.movePattern = 'vertical';
      obs.moveRange = 45;
      obs.moveSpeed = 2.5;
      obs.movePhase = Math.random() * Math.PI * 2;
      obs.baseY = obs.y;
    }

    this.obstacles.push(obs);

    if (difficulty > 1.2 && Math.random() < 0.35) {
      const otherLanes = [0, 1, 2].filter(l => l !== lane) as Lane[];
      const secondLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
      this.obstacles.push(this.createObstacle('rock', x + 50, secondLane));
    }
  }

  private createObstacle(type: ObstacleType, x: number, lane: Lane): Obstacle {
    const baseY = LANE_START_Y + LANE_HEIGHT * lane;
    switch (type) {
      case 'cave_in':
        return { id: `o_${x}_c_${Math.random()}`, x, y: baseY - 5, lane, type,
          width: 60, height: 45, canJumpOver: true, damage: 1 };
      case 'bat':
        return { id: `o_${x}_b_${Math.random()}`, x, y: baseY - 15, lane, type,
          width: 42, height: 32, canJumpOver: false, damage: 1 };
      case 'rock':
        return { id: `o_${x}_r_${Math.random()}`, x, y: baseY + 5, lane, type,
          width: 50, height: 38, canJumpOver: true, damage: 1 };
      case 'spike':
        return { id: `o_${x}_s_${Math.random()}`, x, y: baseY + 10, lane, type,
          width: 55, height: 28, canJumpOver: true, damage: 2 };
    }
  }

  private spawnBoostPad(x: number): void {
    const lane = Math.floor(Math.random() * 3) as Lane;
    this.boostPads.push({
      id: `bp_${x}_${Math.random()}`,
      x, lane, width: 90,
      boostMultiplier: 1.5, duration: 3.5, activated: false,
    });
  }

  private spawnPowerUp(x: number): void {
    const types: PowerUpType[] = ['shield', 'magnet', 'health', 'slowmo'];
    const weights = [0.3, 0.25, 0.3, 0.15];
    const type = this.weightedPick(types, weights);
    const lane = Math.floor(Math.random() * 3) as Lane;
    this.powerUps.push({
      id: `pu_${x}_${Math.random()}`,
      x, y: LANE_START_Y + LANE_HEIGHT * lane - 10,
      lane, type, collected: false,
      floatOffset: Math.random() * Math.PI * 2,
    });
  }

  private spawnMixedGroup(x: number, difficulty: number): void {
    const goodLane = Math.floor(Math.random() * 3) as Lane;
    const badLanes = [0, 1, 2].filter(l => l !== goodLane) as Lane[];
    const obsLane = badLanes[Math.floor(Math.random() * badLanes.length)];

    this.obstacles.push(this.createObstacle('rock', x, obsLane));
    this.ores.push({
      id: `mg_ore_${x}`, x: x + 10,
      y: LANE_START_Y + LANE_HEIGHT * goodLane,
      lane: goodLane, type: 'rare', value: ORE_COLORS.rare.value,
      collected: false, floatOffset: 0,
    });

    if (difficulty > 1.5) {
      const otherBad = badLanes.filter(l => l !== obsLane)[0];
      if (otherBad !== undefined) {
        this.obstacles.push(this.createObstacle('bat', x + 40, otherBad));
      }
    }
  }

  private cleanupEntities(): void {
    const threshold = this.cameraX - 300;
    this.ores = this.ores.filter(o => !o.collected || o.x > threshold);
    this.obstacles = this.obstacles.filter(o => !(o as any)._passed && !(o as any)._hit && o.x > threshold);
    this.boostPads = this.boostPads.filter(b => !b.activated || b.x > threshold);
    this.powerUps = this.powerUps.filter(p => !p.collected || p.x > threshold);

    if (this.ores.length > 150) this.ores = this.ores.slice(-120);
    if (this.obstacles.length > 80) this.obstacles = this.obstacles.slice(-60);
  }

  private updateTimers(dt: number): void {
    if (this.cart.invincible) {
      this.cart.invincibleTimer -= dt;
      if (this.cart.invincibleTimer <= 0) this.cart.invincible = false;
    }
    if (this.cart.hasShield) {
      this.cart.shieldTimer -= dt;
      if (this.cart.shieldTimer <= 0) this.cart.hasShield = false;
    }
    if (this.cart.hasMagnet) {
      this.cart.magnetTimer -= dt;
      if (this.cart.magnetTimer <= 0) this.cart.hasMagnet = false;
    }
    if (this.cart.boosting) {
      this.cart.boostTimer -= dt;
      if (this.cart.boostTimer <= 0) this.cart.boosting = false;
    }
    if (this.cart.slowmo) {
      this.cart.slowmoTimer -= dt;
      if (this.cart.slowmoTimer <= 0) this.cart.slowmo = false;
    }
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt);
  }

  private updateBackground(dt: number): void {
    for (const layer of this.bgLayers) {
      layer.offset = (layer.offset + this.cart.speed * layer.speed * dt) % GAME_WIDTH;
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'smoke' || p.type === 'dust') p.vy -= 80 * dt;
      if (p.type === 'spark' || p.type === 'gem') p.vy += 300 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy * dt;
      t.life -= dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private spawnDustParticles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y: y + 10,
        vx: -80 - Math.random() * 120,
        vy: -40 - Math.random() * 60,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        color: ['#8B7355', '#6b5542', '#a07b47'][Math.floor(Math.random() * 3)],
        size: 3 + Math.random() * 3,
        type: 'dust',
      });
    }
  }

  private spawnGemParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 160;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 100,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        color,
        size: 2 + Math.random() * 3,
        type: 'gem',
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0, vy: -45 });
  }

  private saveReplayFrame(): void {
    this.replayFrames.push({
      timestamp: this.gameTime,
      cartX: this.cameraX,
      cartY: this.cart.displayY,
      cartLane: this.cart.targetLane,
      isJumping: this.cart.isJumping,
      speed: this.cart.speed,
      score: this.score,
    });
    if (this.replayFrames.length > 2400) this.replayFrames.splice(0, 200);
  }

  private endGame(timeUp: boolean): void {
    this.running = false;
    cancelAnimationFrame(this.animationId);
    audioSystem.playGameOver();

    const newHighScore = this.score > this.highScore;
    const result: GameResult = {
      score: this.score,
      distance: Math.floor(this.distance),
      oresCollected: this.oresCollectedTotal,
      oresByType: { ...this.oresByType },
      powerUpsUsed: this.powerUpsUsedCount,
      obstaclesAvoided: this.obstaclesAvoided,
      cartUsed: '',
      levelId: this.levelId,
      timeSurvived: this.gameTime,
      newHighScore,
      replayData: this.replayFrames,
    };
    this.callbacks.onGameOver(result);
  }

  // ========= RENDERING =========

  private render(): void {
    const ctx = this.ctx;
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake * 16 : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake * 12 : 0;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(shakeX, shakeY);

    this.renderBackground();
    this.renderLanes();
    this.renderBoostPads();
    this.renderOres();
    this.renderPowerUps();
    this.renderObstacles();
    this.renderCart();
    this.renderParticles();
    this.renderFloatingTexts();
    this.renderForegroundEffects();

    ctx.restore();
  }

  private renderBackground(): void {
    const ctx = this.ctx;

    const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    grad.addColorStop(0, '#1a0f08');
    grad.addColorStop(0.4, '#2a1c0d');
    grad.addColorStop(0.8, '#3D2914');
    grad.addColorStop(1, '#523f34');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.renderStalactites();
    this.renderWoodSupports();
    this.renderLamps();
  }

  private renderStalactites(): void {
    const ctx = this.ctx;
    const off = this.bgLayers[1].offset;
    ctx.fillStyle = '#3D2914';
    for (let i = -1; i < 10; i++) {
      const x = (i * 140 - off) ;
      const h = 30 + ((i * 17) % 25);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 35, 0);
      ctx.lineTo(x + 17, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#2a1c0d';
    for (let i = -1; i < 12; i++) {
      const x = (i * 110 - this.bgLayers[0].offset * 0.7);
      const h = 20 + ((i * 31) % 20);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 25, 0);
      ctx.lineTo(x + 12, h);
      ctx.closePath();
      ctx.fill();
    }
  }

  private renderWoodSupports(): void {
    const ctx = this.ctx;
    const off = this.bgLayers[2].offset;

    for (let i = -1; i < 8; i++) {
      const x = (i * 200 - off);
      ctx.fillStyle = '#523f34';
      ctx.fillRect(x, 50, 8, 90);
      ctx.fillRect(x + 190, 50, 8, 90);
      ctx.fillRect(x - 10, 45, 218, 12);
      ctx.fillStyle = '#3D2914';
      ctx.fillRect(x, 135, 198, 6);
      for (let j = 0; j < 5; j++) {
        ctx.fillRect(x + 40 * j, 45, 4, 10);
      }
    }
  }

  private renderLamps(): void {
    const ctx = this.ctx;
    const off = this.bgLayers[1].offset;
    for (let i = -1; i < 6; i++) {
      const x = (i * 220 - off) + 100;
      ctx.fillStyle = '#523f34';
      ctx.fillRect(x - 2, 0, 4, 40);
      const flicker = 0.85 + Math.sin(this.gameTime * 6 + i) * 0.15;
      const glow = ctx.createRadialGradient(x, 55, 4, x, 55, 70);
      glow.addColorStop(0, `rgba(255,200,80,${0.55 * flicker})`);
      glow.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 70, 0, 140, 140);
      ctx.fillStyle = `rgba(255,220,120,${flicker})`;
      ctx.fillRect(x - 5, 42, 10, 14);
    }
  }

  private renderLanes(): void {
    const ctx = this.ctx;

    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const laneTop = LANE_START_Y + LANE_HEIGHT * lane;

      const bgGrad = ctx.createLinearGradient(0, laneTop, 0, laneTop + LANE_HEIGHT);
      if (lane === 0) { bgGrad.addColorStop(0, '#4a3520'); bgGrad.addColorStop(1, '#523f34'); }
      else if (lane === 1) { bgGrad.addColorStop(0, '#523f34'); bgGrad.addColorStop(1, '#6b5542'); }
      else { bgGrad.addColorStop(0, '#4a3520'); bgGrad.addColorStop(1, '#523f34'); }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, laneTop + 20, GAME_WIDTH, LANE_HEIGHT - 20);

      ctx.fillStyle = '#3D2914';
      ctx.fillRect(0, laneTop + 18, GAME_WIDTH, 4);
      ctx.fillRect(0, laneTop + LANE_HEIGHT + 2, GAME_WIDTH, 4);

      const railOff = this.trackTileOffset;
      for (let i = -1; i < 15; i++) {
        const tx = i * 80 - railOff;
        ctx.fillStyle = '#6b5542';
        ctx.fillRect(tx, laneTop + 25, 36, 6);
        ctx.fillRect(tx, laneTop + LANE_HEIGHT - 14, 36, 6);
        ctx.fillStyle = '#2a1c0d';
        ctx.fillRect(tx + 2, laneTop + 31, 32, 2);
        ctx.fillRect(tx + 2, laneTop + LANE_HEIGHT - 10, 32, 2);
      }

      ctx.strokeStyle = '#8B7355';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, laneTop + 38); ctx.lineTo(GAME_WIDTH, laneTop + 38);
      ctx.moveTo(0, laneTop + LANE_HEIGHT - 2); ctx.lineTo(GAME_WIDTH, laneTop + LANE_HEIGHT - 2);
      ctx.stroke();
      ctx.strokeStyle = '#523f34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, laneTop + 41); ctx.lineTo(GAME_WIDTH, laneTop + 41);
      ctx.moveTo(0, laneTop + LANE_HEIGHT - 5); ctx.lineTo(GAME_WIDTH, laneTop + LANE_HEIGHT - 5);
      ctx.stroke();
    }
  }

  private renderBoostPads(): void {
    const ctx = this.ctx;
    for (const bp of this.boostPads) {
      const sx = bp.x - this.cameraX;
      if (sx < -200 || sx > GAME_WIDTH + 100) continue;
      const y = LANE_START_Y + LANE_HEIGHT * bp.lane + 40;

      const pulse = 0.7 + Math.sin(this.gameTime * 8) * 0.3;
      ctx.fillStyle = `rgba(255,215,0,${0.3 * pulse})`;
      ctx.fillRect(sx - bp.width / 2, y - 18, bp.width, 28);

      ctx.fillStyle = bp.activated ? '#FF6347' : '#FFD700';
      ctx.fillRect(sx - bp.width / 2, y - 6, bp.width, 10);
      ctx.fillStyle = '#FFA500';
      ctx.fillRect(sx - bp.width / 2, y - 6, bp.width, 3);

      ctx.fillStyle = bp.activated ? '#FF4444' : '#FFFFFF';
      for (let i = 0; i < 5; i++) {
        const ax = sx - bp.width / 2 + 10 + i * 18;
        const t = (this.gameTime * 3 + i * 0.3) % 1;
        ctx.globalAlpha = 1 - t;
        ctx.fillRect(ax - 6 * t, y - 3, 5, 4);
      }
      ctx.globalAlpha = 1;
    }
  }

  private renderOres(): void {
    const ctx = this.ctx;
    for (const ore of this.ores) {
      if (ore.collected) continue;
      const sx = ore.x - this.cameraX;
      if (sx < -60 || sx > GAME_WIDTH + 60) continue;
      const sy = ore.y + ore.floatOffset;
      const info = ORE_COLORS[ore.type];

      ctx.fillStyle = `${info.glow}33`;
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = info.fill;
      const sz = ore.type === 'legendary' ? 16 : ore.type === 'epic' ? 14 : ore.type === 'rare' ? 13 : 12;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sz);
      ctx.lineTo(sx + sz * 0.8, sy - sz * 0.3);
      ctx.lineTo(sx + sz * 0.6, sy + sz);
      ctx.lineTo(sx - sz * 0.6, sy + sz);
      ctx.lineTo(sx - sz * 0.8, sy - sz * 0.3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = info.glow;
      ctx.beginPath();
      ctx.moveTo(sx - sz * 0.2, sy - sz * 0.8);
      ctx.lineTo(sx + sz * 0.2, sy - sz * 0.2);
      ctx.lineTo(sx, sy - sz * 0.3);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#2a1c0d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sz);
      ctx.lineTo(sx + sz * 0.8, sy - sz * 0.3);
      ctx.lineTo(sx + sz * 0.6, sy + sz);
      ctx.lineTo(sx - sz * 0.6, sy + sz);
      ctx.lineTo(sx - sz * 0.8, sy - sz * 0.3);
      ctx.closePath();
      ctx.stroke();
    }
  }

  private renderPowerUps(): void {
    const ctx = this.ctx;
    for (const pu of this.powerUps) {
      if (pu.collected) continue;
      const sx = pu.x - this.cameraX;
      if (sx < -60 || sx > GAME_WIDTH + 60) continue;
      const sy = pu.y + pu.floatOffset;
      const info = POWERUP_COLORS[pu.type];

      ctx.fillStyle = `${info.fill}44`;
      ctx.beginPath();
      ctx.arc(sx, sy, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = info.fill;
      ctx.fillRect(sx - 16, sy - 16, 32, 32);
      ctx.fillStyle = '#FFFFFF33';
      ctx.fillRect(sx - 14, sy - 14, 28, 4);
      ctx.strokeStyle = '#1a1108';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx - 16, sy - 16, 32, 32);

      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(info.icon, sx, sy + 1);
    }
  }

  private renderObstacles(): void {
    const ctx = this.ctx;
    for (const obs of this.obstacles) {
      const sx = obs.x - this.cameraX;
      if (sx < -100 || sx > GAME_WIDTH + 100) continue;

      switch (obs.type) {
        case 'cave_in': this.renderCaveIn(sx, obs.y); break;
        case 'bat': this.renderBat(sx, obs.y); break;
        case 'rock': this.renderRock(sx, obs.y); break;
        case 'spike': this.renderSpike(sx, obs.y); break;
      }
    }
  }

  private renderCaveIn(x: number, y: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#523f34';
    ctx.fillRect(x - 28, y - 20, 56, 38);
    ctx.fillStyle = '#6b5542';
    ctx.fillRect(x - 25, y - 17, 22, 16);
    ctx.fillRect(x + 2, y - 14, 20, 14);
    ctx.fillStyle = '#3D2914';
    ctx.fillRect(x - 28, y + 14, 56, 6);
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(x - 22, y - 12, 4, 4);
    ctx.fillRect(x + 8, y - 6, 4, 4);
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 28, y - 20, 56, 40);
  }

  private renderBat(x: number, y: number): void {
    const ctx = this.ctx;
    const flap = Math.sin(this.gameTime * 12) * 8;
    ctx.fillStyle = '#2a1c0d';
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3D2914';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 10);
    ctx.lineTo(x - 28, y - 6 - flap);
    ctx.lineTo(x - 18, y + 2);
    ctx.lineTo(x - 4, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 10);
    ctx.lineTo(x + 28, y - 6 - flap);
    ctx.lineTo(x + 18, y + 2);
    ctx.lineTo(x + 4, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FF4444';
    ctx.fillRect(x - 5, y - 5, 3, 3);
    ctx.fillRect(x + 2, y - 5, 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 4, y + 4, 2, 4);
    ctx.fillRect(x + 2, y + 4, 2, 4);
  }

  private renderRock(x: number, y: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#6b5542';
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8B7355';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 5, 10, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3D2914';
    ctx.beginPath();
    ctx.ellipse(x + 5, y + 7, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  private renderSpike(x: number, y: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#523f34';
    ctx.fillRect(x - 26, y + 4, 52, 10);
    const count = 5;
    for (let i = 0; i < count; i++) {
      const sx = x - 22 + i * 11;
      ctx.fillStyle = '#8899AA';
      ctx.beginPath();
      ctx.moveTo(sx, y + 6);
      ctx.lineTo(sx + 5, y - 16);
      ctx.lineTo(sx + 10, y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#CCDDEE';
      ctx.beginPath();
      ctx.moveTo(sx + 1, y + 4);
      ctx.lineTo(sx + 5, y - 14);
      ctx.lineTo(sx + 5, y + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < count; i++) {
      const sx = x - 22 + i * 11;
      ctx.beginPath();
      ctx.moveTo(sx, y + 6);
      ctx.lineTo(sx + 5, y - 16);
      ctx.lineTo(sx + 10, y + 6);
      ctx.closePath();
      ctx.stroke();
    }
  }

  private renderCart(): void {
    const ctx = this.ctx;
    const x = CART_SCREEN_X;
    const y = this.cart.displayY;
    const colors = this.cartConfig.colors;

    if (this.cart.invincible && Math.floor(this.gameTime * 16) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }

    if (this.cart.hasShield) {
      const pulse = 0.6 + Math.sin(this.gameTime * 5) * 0.2;
      ctx.strokeStyle = `rgba(65,105,225,${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + 5, y + 5, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(65,105,225,${0.12 * pulse})`;
      ctx.fill();
    }

    if (this.cart.hasMagnet) {
      ctx.strokeStyle = `rgba(255,20,147,${0.4 + Math.sin(this.gameTime * 4) * 0.2})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(x + 5, y + 5, 80, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (this.cart.boosting) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = `rgba(255,${160 - i * 30},0,${0.5 - i * 0.1})`;
        ctx.fillRect(x - 40 - i * 14, y + 12 - i * 3, 18, 8 + i * 4);
      }
    }

    if (this.cart.slowmo) {
      ctx.fillStyle = `rgba(155,89,182,${0.1 + Math.sin(this.gameTime * 3) * 0.05})`;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    const lampGlow = ctx.createRadialGradient(x + 36, y - 8, 3, x + 36, y - 8, 140);
    lampGlow.addColorStop(0, 'rgba(255,220,140,0.25)');
    lampGlow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(x - 20, y - 120, 200, 240);

    ctx.fillStyle = colors.bodyDark;
    ctx.fillRect(x - 28, y - 10, 66, 44);
    ctx.fillStyle = colors.body;
    ctx.fillRect(x - 26, y - 8, 62, 34);
    ctx.fillStyle = colors.bodyDark;
    ctx.fillRect(x - 26, y + 20, 62, 6);

    ctx.fillStyle = colors.accent;
    ctx.fillRect(x - 24, y - 6, 58, 4);
    ctx.fillStyle = colors.bodyDark;
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x - 22 + i * 13, y - 2, 2, 18);
    }

    ctx.fillStyle = '#1a1108';
    ctx.fillRect(x + 12, y - 28, 24, 22);
    ctx.fillStyle = '#FFD700';
    const lf = 0.8 + Math.sin(this.gameTime * 8) * 0.2;
    ctx.fillStyle = `rgba(255,230,150,${lf})`;
    ctx.fillRect(x + 14, y - 26, 20, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 16, y - 24, 6, 5);
    ctx.fillStyle = '#1a1108';
    ctx.fillRect(x + 34, y - 20, 8, 4);

    ctx.fillStyle = colors.bodyDark;
    ctx.fillRect(x - 30, y + 14, 8, 16);

    const wheelSpin = (this.cameraX * 0.3) % 8;
    const drawWheel = (wx: number, wy: number) => {
      ctx.fillStyle = '#1a1108';
      ctx.beginPath(); ctx.arc(wx, wy, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colors.wheels;
      ctx.beginPath(); ctx.arc(wx, wy, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3D2914';
      ctx.beginPath(); ctx.arc(wx, wy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1108';
      for (let s = 0; s < 4; s++) {
        const a = (s * Math.PI / 2) + wheelSpin * 0.2;
        ctx.fillRect(wx + Math.cos(a) * 2 - 1, wy + Math.sin(a) * 2 - 5, 2, 10);
      }
    };
    drawWheel(x - 16, y + 34);
    drawWheel(x + 18, y + 34);

    if (this.cart.isJumping) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(x + 2, LANE_START_Y + LANE_HEIGHT * this.cart.targetLane + 50,
        30 - this.cart.jumpHeight * 0.03, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  private renderParticles(): void {
    const ctx = this.ctx;
    for (const p of this.particles) {
      const alpha = Math.min(1, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.type === 'spark' || p.type === 'gem') {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  private renderFloatingTexts(): void {
    const ctx = this.ctx;
    ctx.font = 'bold 16px "VT323", monospace';
    ctx.textAlign = 'center';
    for (const t of this.floatingTexts) {
      const alpha = Math.min(1, t.life / t.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#000';
      ctx.fillText(t.text, t.x + 2, t.y + 2);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  private renderForegroundEffects(): void {
    if (this.gameTime < 0.6) {
      const a = 1 - this.gameTime / 0.6;
      this.ctx.fillStyle = `rgba(0,0,0,${a})`;
      this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
  }

  // ========= UTIL =========

  private weightedPick<T>(items: T[], weights: number[]): T {
    const total = weights.reduce((s, w) => s + w, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  private easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
}

export { GAME_WIDTH, GAME_HEIGHT, LANE_START_Y, LANE_HEIGHT };
