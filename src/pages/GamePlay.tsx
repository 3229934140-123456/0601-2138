import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GameEngine } from '@/engine/GameEngine';
import type { GameResult, GameCallbacks, CartConfig, OreType, PowerUpType } from '@/engine/types';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS, CARTS } from '@/data/gameData';

const ORE_INFO: Record<OreType, { icon: string; name: string; color: string }> = {
  common: { icon: '🟤', name: '普通矿石', color: '#8B7355' },
  rare: { icon: '🔵', name: '稀有水晶', color: '#1E90FF' },
  epic: { icon: '🟢', name: '史诗宝石', color: '#50C878' },
  legendary: { icon: '💎', name: '传说钻石', color: '#E0115F' },
};

const POWERUP_INFO: Record<PowerUpType, { icon: string; name: string; key: string; itemId: string }> = {
  shield: { icon: '🛡', name: '护盾', key: '1', itemId: 'item_shield' },
  magnet: { icon: '🧲', name: '磁铁', key: '2', itemId: 'item_magnet' },
  health: { icon: '❤', name: '生命', key: '3', itemId: 'item_health' },
  slowmo: { icon: '⏱', name: '慢动作', key: '4', itemId: 'item_slowmo' },
};

interface HUDState {
  score: number;
  distance: number;
  health: number;
  maxHealth: number;
  timeRemaining: number;
  powerUpCooldowns: Record<PowerUpType, number>;
}

export default function GamePlay() {
  const { levelId = 'level_1' } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const replayCanvasRef = useRef<HTMLCanvasElement>(null);
  const replayAnimationRef = useRef<number>(0);

  const selectedCart = useGameStore((s) => s.selectedCart);
  const highScores = useGameStore((s) => s.highScores);
  const inventory = useGameStore((s) => s.inventory);
  const addScoreRecord = useGameStore((s) => s.addScoreRecord);
  const updateAchievementProgress = useGameStore((s) => s.updateAchievementProgress);
  const consumeItem = useGameStore((s) => s.useItem);

  const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  const cart = CARTS.find((c) => c.id === selectedCart) || CARTS[0];

  const cartConfig: CartConfig = useMemo(
    () => ({
      baseSpeed: cart.baseSpeed,
      maxSpeed: cart.maxSpeed,
      health: Math.ceil(cart.health / 25),
      colors: {
        body: cart.colors.primary,
        bodyDark: cart.colors.secondary,
        accent: cart.colors.accent,
        wheels: '#3D2914',
      },
    }),
    [cart.baseSpeed, cart.maxSpeed, cart.health, cart.colors.primary, cart.colors.secondary, cart.colors.accent]
  );

  const levelHighScore = highScores
    .filter((s) => s.levelId === levelId)
    .sort((a, b) => b.score - a.score)[0]?.score || 0;

  const [hud, setHud] = useState<HUDState>({
    score: 0,
    distance: 0,
    health: cartConfig.health,
    maxHealth: cartConfig.health,
    timeRemaining: level.isTimeLimited ? level.timeLimit : 0,
    powerUpCooldowns: { shield: 0, magnet: 0, health: 0, slowmo: 0 },
  });

  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);

  const handleGameEnd = useCallback(
    (result: GameResult) => {
      addScoreRecord({
        levelId: result.levelId,
        score: result.score,
        distance: result.distance,
        date: new Date().toISOString(),
        cartUsed: cart.id,
      });

      updateAchievementProgress('total_ores_collected', result.oresCollected);
      updateAchievementProgress('total_distance', result.distance);
      updateAchievementProgress('games_played', 1);
      updateAchievementProgress('items_used', result.powerUpsUsed);
      updateAchievementProgress('single_game_score', result.score);

      if (result.newHighScore) {
        updateAchievementProgress('high_score_achieved', 1);
      }
    },
    [addScoreRecord, updateAchievementProgress, cart.id]
  );

  const callbacks: GameCallbacks = useMemo(
    () => ({
      onScoreChange: (score) => setHud((h) => ({ ...h, score })),
      onDistanceChange: (distance) => setHud((h) => ({ ...h, distance })),
      onHealthChange: (health, maxHealth) => setHud((h) => ({ ...h, health, maxHealth })),
      onOreCollected: () => {},
      onPowerUpPickup: () => {},
      onGameOver: (result) => {
        setGameResult({ ...result, cartUsed: cart.id });
        setIsGameOver(true);
        handleGameEnd(result);
      },
      onPause: () => setIsPaused(true),
      onResume: () => setIsPaused(false),
    }),
    [cart.id, handleGameEnd]
  );

  const tryUsePowerUp = useCallback((type: PowerUpType) => {
    const info = POWERUP_INFO[type];
    if (consumeItem(info.itemId)) {
      engineRef.current?.usePowerUp(type);
    }
  }, [consumeItem]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const initialPowerUps = {
      shield: (inventory.item_shield || 0) > 0,
      magnet: (inventory.item_magnet || 0) > 0,
      slowmo: false,
    };

    const engine = new GameEngine(
      canvasRef.current,
      callbacks,
      cartConfig,
      levelId,
      level.isTimeLimited,
      level.timeLimit,
      levelHighScore,
      initialPowerUps
    );

    engineRef.current = engine;
    engine.start();

    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [levelId, level.isTimeLimited, level.timeLimit, cartConfig, levelHighScore, inventory, callbacks]);

  useEffect(() => {
    if (!level.isTimeLimited || isPaused || isGameOver || !engineRef.current) return;

    const interval = setInterval(() => {
      setHud((h) => {
        const remaining = Math.max(0, level.timeLimit - h.distance / 100);
        return { ...h, timeRemaining: remaining };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [level.isTimeLimited, level.timeLimit, isPaused, isGameOver, hud.distance]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!engineRef.current) return;

      if (e.key === 'Escape') {
        if (isGameOver) return;
        if (isPaused) {
          engineRef.current.resume();
        } else {
          engineRef.current.pause();
        }
        return;
      }

      if (isPaused || isGameOver) return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          engineRef.current.switchLane(-1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          engineRef.current.switchLane(1);
          break;
        case ' ':
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          engineRef.current.jump();
          break;
        case '1':
          tryUsePowerUp('shield');
          break;
        case '2':
          tryUsePowerUp('magnet');
          break;
        case '3':
          tryUsePowerUp('health');
          break;
        case '4':
          tryUsePowerUp('slowmo');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, isGameOver, tryUsePowerUp]);

  const handlePauseAction = (action: 'resume' | 'restart' | 'quit') => {
    if (action === 'resume') {
      engineRef.current?.resume();
    } else if (action === 'restart') {
      restartGame();
    } else if (action === 'quit') {
      navigate('/');
    }
  };

  const restartGame = () => {
    if (!canvasRef.current) return;
    cancelAnimationFrame(replayAnimationRef.current);
    setIsReplaying(false);
    setIsGameOver(false);
    setGameResult(null);
    setIsPaused(false);
    setHud({
      score: 0,
      distance: 0,
      health: cartConfig.health,
      maxHealth: cartConfig.health,
      timeRemaining: level.isTimeLimited ? level.timeLimit : 0,
      powerUpCooldowns: { shield: 0, magnet: 0, health: 0, slowmo: 0 },
    });

    if (engineRef.current) {
      engineRef.current.stop();
    }

    const initialPowerUps = {
      shield: (inventory.item_shield || 0) > 0,
      magnet: (inventory.item_magnet || 0) > 0,
      slowmo: false,
    };

    const engine = new GameEngine(
      canvasRef.current,
      callbacks,
      cartConfig,
      levelId,
      level.isTimeLimited,
      level.timeLimit,
      levelHighScore,
      initialPowerUps
    );
    engineRef.current = engine;
    engine.start();
  };

  const playReplay = () => {
    if (!gameResult || !replayCanvasRef.current || gameResult.replayData.length === 0) return;

    setIsReplaying(true);
    setReplayIndex(0);

    const replayCanvas = replayCanvasRef.current;
    const replayCtx = replayCanvas.getContext('2d')!;
    replayCtx.imageSmoothingEnabled = false;
    const frames = gameResult.replayData;

    const replayStep = () => {
      setReplayIndex((prev) => {
        const next = Math.min(prev + 1, frames.length - 1);
        const frame = frames[next];

        replayCtx.fillStyle = '#1a0f08';
        replayCtx.fillRect(0, 0, 960, 540);

        replayCtx.fillStyle = '#3D2914';
        replayCtx.fillRect(0, 140, 960, 390);

        replayCtx.strokeStyle = '#8B7355';
        replayCtx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const y = 140 + 130 * i + 65;
          replayCtx.beginPath();
          replayCtx.moveTo(0, y);
          replayCtx.lineTo(960, y);
          replayCtx.stroke();
        }

        const cartScreenX = 220;
        const laneY = 140 + 130 * frame.cartLane + 65;
        const jumpY = frame.isJumping ? -50 : 0;

        replayCtx.fillStyle = cartConfig.colors.body;
        replayCtx.fillRect(cartScreenX - 28, laneY - 10 + jumpY, 66, 44);
        replayCtx.fillStyle = cartConfig.colors.accent;
        replayCtx.fillRect(cartScreenX - 24, laneY - 6 + jumpY, 58, 4);

        replayCtx.fillStyle = '#1a1108';
        replayCtx.beginPath();
        replayCtx.arc(cartScreenX - 16, laneY + 34 + jumpY, 13, 0, Math.PI * 2);
        replayCtx.fill();
        replayCtx.beginPath();
        replayCtx.arc(cartScreenX + 18, laneY + 34 + jumpY, 13, 0, Math.PI * 2);
        replayCtx.fill();

        replayCtx.fillStyle = '#FFD700';
        replayCtx.fillRect(cartScreenX + 12, laneY - 28 + jumpY, 24, 22);

        replayCtx.fillStyle = '#e5c142';
        replayCtx.font = 'bold 20px monospace';
        replayCtx.textAlign = 'right';
        replayCtx.fillText(`分数: ${frame.score}`, 940, 40);
        replayCtx.fillText(`距离: ${Math.floor(frame.cartX)}m`, 940, 70);

        if (next >= frames.length - 1) {
          setIsReplaying(false);
          return next;
        }

        replayAnimationRef.current = requestAnimationFrame(replayStep);
        return next;
      });
    };

    replayAnimationRef.current = requestAnimationFrame(replayStep);
  };

  const stopReplay = () => {
    cancelAnimationFrame(replayAnimationRef.current);
    setIsReplaying(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const renderHearts = () => {
    const hearts = [];
    for (let i = 0; i < hud.maxHealth; i++) {
      hearts.push(
        <span
          key={i}
          className={`text-2xl ${i < hud.health ? 'text-mine-danger' : 'text-mine-brown-700'}`}
        >
          ❤
        </span>
      );
    }
    return hearts;
  };

  const getPowerUpCount = (type: PowerUpType) => {
    const info = POWERUP_INFO[type];
    return inventory[info.itemId] || 0;
  };

  return (
    <div className="w-full h-screen bg-mine-brown-950 flex items-center justify-center overflow-hidden">
      <div className="relative" style={{ width: 'min(100vw, calc(100vh * 16 / 9))', aspectRatio: '16 / 9' }}>
        <div className="absolute inset-0 flex flex-col bg-mine-brown-900 border-4 border-mine-brown-950 shadow-pixel">
          {/* HUD 顶部栏 */}
          <div className="flex items-center justify-between px-4 py-2 bg-mine-brown-800 border-b-4 border-mine-brown-950">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="title-pixel text-[10px]">{level.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-mine-gold-400 font-pixel text-[10px]">📍</span>
                <span className="text-mine-gold-400 font-pixel text-[10px]">{hud.distance}m</span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-mine-gold-400 text-[8px] font-pixel">得分</span>
              <span className="title-pixel text-xl" style={{ color: '#FFD700' }}>
                {hud.score.toLocaleString()}
              </span>
              {levelHighScore > 0 && (
                <span className="text-mine-brown-400 text-[8px] font-pixel">
                  最高: {levelHighScore.toLocaleString()}
                </span>
              )}
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1">{renderHearts()}</div>
              {level.isTimeLimited && (
                <div
                  className={`flex items-center gap-1 px-2 py-1 border-2 border-mine-brown-950 ${
                    hud.timeRemaining < 30 ? 'bg-mine-danger animate-blink' : 'bg-mine-brown-700'
                  }`}
                >
                  <span className="text-white font-pixel text-[10px]">⏱</span>
                  <span className="text-white font-pixel text-[10px]">{formatTime(hud.timeRemaining)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Canvas 游戏区 */}
          <div className="flex-1 relative overflow-hidden">
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              className="w-full h-full block"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="scanline-overlay" />
            <div className="crt-vignette" />

            {isReplaying && gameResult && (
              <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20">
                <div className="relative w-[80vw] max-w-[960px]">
                  <canvas
                    ref={replayCanvasRef}
                    width={960}
                    height={540}
                    className="border-4 border-mine-gold-500 shadow-pixel-gold w-full"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <div className="absolute top-2 left-2 bg-mine-brown-900/90 px-3 py-1 border-2 border-mine-gold-500">
                    <span className="text-mine-gold-400 font-pixel text-[10px]">📽 精彩回放中...</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-mine-brown-900/90 px-3 py-1 border-2 border-mine-gold-500">
                    <span className="text-mine-gold-400 font-pixel text-[10px]">
                      {replayIndex} / {gameResult.replayData.length}帧
                    </span>
                  </div>
                  <div className="absolute bottom-12 left-2 right-2 h-3 bg-mine-brown-950 border-2 border-mine-brown-600">
                    <div
                      className="h-full bg-mine-gold-500 transition-all duration-75"
                      style={{
                        width: `${gameResult.replayData.length > 0
                          ? (replayIndex / gameResult.replayData.length) * 100
                          : 0}%`,
                      }}
                    />
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-2">
                    <button onClick={stopReplay} className="pixel-btn text-[10px]">
                      关闭
                    </button>
                  </div>
                </div>
              </div>
            )}

            {isPaused && !isGameOver && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-30 animate-pixel-enter">
                <div className="pixel-panel w-80">
                  <h2 className="title-pixel text-lg text-center mb-6">⏸ 游戏暂停</h2>
                  <div className="flex flex-col gap-4">
                    <button onClick={() => handlePauseAction('resume')} className="pixel-btn-primary text-xs">
                      ▶ 继续游戏
                    </button>
                    <button onClick={() => handlePauseAction('restart')} className="pixel-btn text-xs">
                      🔁 重新开始
                    </button>
                    <button onClick={() => handlePauseAction('quit')} className="pixel-btn-danger text-xs">
                      🏠 返回菜单
                    </button>
                  </div>
                  <div className="pixel-divider" />
                  <div className="text-mine-brown-300 text-[10px] font-pixel text-center leading-relaxed">
                    <div>← → / A D : 切换轨道</div>
                    <div>空格 / ↑ / W : 跳跃</div>
                    <div>1 2 3 4 : 使用道具</div>
                    <div>ESC : 暂停/继续</div>
                  </div>
                </div>
              </div>
            )}

            {isGameOver && gameResult && (
              <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 overflow-auto py-4 animate-pixel-enter">
                <div className="pixel-panel w-[90%] max-w-md">
                  <div className="text-center mb-4">
                    {hud.timeRemaining <= 0 && level.isTimeLimited ? (
                      <>
                        <div className="text-4xl mb-2">⏱</div>
                        <h2 className="title-pixel text-lg">时间到！</h2>
                      </>
                    ) : (
                      <>
                        <div className="text-4xl mb-2">💥</div>
                        <h2 className="title-pixel text-lg">游戏结束</h2>
                      </>
                    )}
                  </div>

                  {gameResult.newHighScore && (
                    <div className="bg-mine-gold-600 border-4 border-mine-gold-400 p-2 mb-4 text-center animate-glow">
                      <span className="title-pixel text-sm text-mine-brown-950">✨ 新纪录！✨</span>
                    </div>
                  )}

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between items-center bg-mine-brown-700 p-2 border-2 border-mine-brown-950">
                      <span className="text-mine-gold-400 font-pixel text-[10px]">🏆 分数</span>
                      <span className="title-pixel text-sm">{gameResult.score.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center bg-mine-brown-700 p-2 border-2 border-mine-brown-950">
                      <span className="text-mine-gold-400 font-pixel text-[10px]">📍 距离</span>
                      <span className="text-mine-gold-400 font-pixel text-[10px]">{gameResult.distance}m</span>
                    </div>
                    <div className="flex justify-between items-center bg-mine-brown-700 p-2 border-2 border-mine-brown-950">
                      <span className="text-mine-gold-400 font-pixel text-[10px]">⛏ 收集矿石</span>
                      <span className="text-mine-gold-400 font-pixel text-[10px]">{gameResult.oresCollected}个</span>
                    </div>
                    <div className="flex justify-between items-center bg-mine-brown-700 p-2 border-2 border-mine-brown-950">
                      <span className="text-mine-gold-400 font-pixel text-[10px]">🏃 躲避障碍</span>
                      <span className="text-mine-gold-400 font-pixel text-[10px]">{gameResult.obstaclesAvoided}次</span>
                    </div>
                    <div className="flex justify-between items-center bg-mine-brown-700 p-2 border-2 border-mine-brown-950">
                      <span className="text-mine-gold-400 font-pixel text-[10px]">🎒 使用道具</span>
                      <span className="text-mine-gold-400 font-pixel text-[10px]">{gameResult.powerUpsUsed}次</span>
                    </div>
                  </div>

                  <div className="pixel-divider" />

                  <div className="mb-4">
                    <div className="text-mine-gold-400 font-pixel text-[10px] mb-2 text-center">矿石统计</div>
                    <div className="grid grid-cols-4 gap-2">
                      {(Object.keys(ORE_INFO) as OreType[]).map((type) => (
                        <div
                          key={type}
                          className="flex flex-col items-center p-2 bg-mine-brown-700 border-2 border-mine-brown-950"
                        >
                          <span className="text-xl">{ORE_INFO[type].icon}</span>
                          <span className="text-mine-gold-400 font-pixel text-[10px]">
                            {gameResult.oresByType[type]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button onClick={restartGame} className="pixel-btn-primary text-xs">
                      🔁 再来一局
                    </button>
                    <button
                      onClick={playReplay}
                      disabled={!gameResult.replayData || gameResult.replayData.length === 0}
                      className="pixel-btn text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      📽 精彩回放
                    </button>
                    <button onClick={() => navigate('/')} className="pixel-btn-danger text-xs">
                      🏠 返回菜单
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 底部控制区 */}
          <div className="px-4 py-3 bg-mine-brown-800 border-t-4 border-mine-brown-950">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  onTouchStart={(e) => {
                    e.preventDefault();
                    engineRef.current?.switchLane(-1);
                  }}
                  onClick={() => engineRef.current?.switchLane(-1)}
                  className="pixel-btn w-14 h-14 flex items-center justify-center text-2xl !px-0 !py-0"
                >
                  ◀
                </button>
                <button
                  onTouchStart={(e) => {
                    e.preventDefault();
                    engineRef.current?.jump();
                  }}
                  onClick={() => engineRef.current?.jump()}
                  className="pixel-btn-primary w-14 h-14 flex items-center justify-center text-2xl !px-0 !py-0"
                >
                  ▲
                </button>
                <button
                  onTouchStart={(e) => {
                    e.preventDefault();
                    engineRef.current?.switchLane(1);
                  }}
                  onClick={() => engineRef.current?.switchLane(1)}
                  className="pixel-btn w-14 h-14 flex items-center justify-center text-2xl !px-0 !py-0"
                >
                  ▶
                </button>
              </div>

              <div className="flex gap-2">
                {(['shield', 'magnet', 'health', 'slowmo'] as PowerUpType[]).map((type) => {
                  const info = POWERUP_INFO[type];
                  const count = getPowerUpCount(type);
                  return (
                    <button
                      key={type}
                      onTouchStart={(e) => {
                        e.preventDefault();
                        tryUsePowerUp(type);
                      }}
                      onClick={() => tryUsePowerUp(type)}
                      disabled={count <= 0}
                      className="pixel-btn w-14 h-14 flex flex-col items-center justify-center !px-0 !py-1 relative disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="text-xl leading-none">{info.icon}</span>
                      <span className="text-[8px] mt-1">{info.key}</span>
                      {count > 0 && (
                        <span className="absolute -top-1 -right-1 bg-mine-danger text-white text-[8px] font-pixel px-1.5 py-0.5 border-2 border-mine-brown-950 min-w-[18px] text-center">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 hidden sm:block">
              <div className="flex justify-center gap-4 text-mine-brown-400 text-[8px] font-pixel">
                <span>← → 切轨</span>
                <span>空格跳跃</span>
                <span>1/2/3/4 道具</span>
                <span>ESC 暂停</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
