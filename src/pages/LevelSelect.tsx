import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Coins, ChevronDown, Clock, Trophy, Lock, Play } from 'lucide-react';
import { LEVELS, CARTS, Level } from '@/data/gameData';
import { useGameStore } from '@/store/useGameStore';
import { audioSystem } from '@/audio/AudioSystem';

function LevelThumbnail({ level, isLocked }: { level: Level; isLocked: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = level.bgColor;
    ctx.fillRect(0, 0, w, h);

    const accentColors: Record<string, string[]> = {
      'level_1': ['#2d5a3d', '#4a8b5c', '#90EE90', '#3CB371'],
      'level_2': ['#2c4a7a', '#4169E1', '#87CEEB', '#00BFFF'],
      'level_3': ['#7a1a1a', '#FF4500', '#FF6347', '#FFD700'],
      'level_4': ['#3a5c7a', '#5F9EA0', '#B0E0E6', '#ADD8E6'],
      'level_5': ['#7a6a1a', '#DAA520', '#FFD700', '#FFA500'],
      'level_6': ['#5a1a7a', '#9B59B6', '#DDA0DD', '#BA55D3'],
      'level_7': ['#2a2a4a', '#4a4a7a', '#696969', '#A9A9A9'],
      'level_8': ['#4a0a0a', '#8B0000', '#DC143C', '#FF0000'],
    };

    const colors = accentColors[level.id] || ['#555', '#777', '#999', '#bbb'];

    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 5; j++) {
        if (Math.random() > 0.7) {
          ctx.fillStyle = colors[0];
          const px = i * 30 + (j % 2) * 15 + Math.random() * 10;
          const py = j * 28 + 10;
          ctx.fillRect(px, py, 20, 16);
        }
      }
    }

    for (let i = 0; i < 15; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const colorIdx = Math.floor(Math.random() * colors.length);
      const size = 4 + Math.floor(Math.random() * 4);
      ctx.fillStyle = colors[colorIdx];
      ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
    }

    ctx.fillStyle = '#3D2914';
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillStyle = '#523f34';
    for (let i = 0; i < w; i += 20) {
      ctx.fillRect(i, h - 30, 2, 30);
    }

    ctx.fillStyle = '#1a1108';
    const trackY = h - 38;
    ctx.fillRect(0, trackY, w, 4);
    ctx.fillRect(0, trackY + 6, w, 4);
    ctx.fillStyle = '#8B7355';
    for (let i = 0; i < w; i += 16) {
      ctx.fillRect(i, trackY - 2, 10, 14);
    }

    ctx.fillStyle = '#8B4513';
    const cartX = w / 2 - 22;
    const cartY = trackY - 26;
    ctx.fillRect(cartX, cartY, 44, 20);
    ctx.fillStyle = '#A0522D';
    ctx.fillRect(cartX + 4, cartY + 4, 36, 8);
    ctx.fillStyle = '#1a1108';
    ctx.beginPath();
    ctx.arc(cartX + 10, cartY + 24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cartX + 34, cartY + 24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C9A227';
    ctx.fillRect(cartX + 6, cartY + 2, 8, 8);

    if (isLocked) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, w, h);
    }
  }, [level.id, level.bgColor, isLocked]);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={140}
      className="w-full rounded border-2 border-mine-brown-900"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

function Stars({ count, size = 'sm' }: { count: number; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'md' ? 'text-2xl' : 'text-base';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`${sizeClass} ${i <= count ? 'text-mine-gold-400' : 'text-mine-brown-600'}`}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function LevelSelect() {
  const navigate = useNavigate();
  const { coins, unlockedLevels, selectedCart, selectCart, unlockedCarts, highScores } = useGameStore();
  const [selectedLevelId, setSelectedLevelId] = useState<string>(LEVELS[0].id);
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false);

  const currentCart = CARTS.find((c) => c.id === selectedCart) || CARTS[0];
  const selectedLevel = LEVELS.find((l) => l.id === selectedLevelId) || LEVELS[0];
  const isLevelLocked = !unlockedLevels.includes(selectedLevel.id);

  const levelHighScores = highScores
    .filter((s) => s.levelId === selectedLevel.id)
    .sort((a, b) => b.score - a.score);
  const topScore = levelHighScores[0]?.score || 0;
  const top3 = levelHighScores.slice(0, 3);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    } catch {
      return '--';
    }
  };

  const handleStartGame = () => {
    if (isLevelLocked) return;
    audioSystem.init();
    audioSystem.stopBgm();
    audioSystem.playBgm('game');
    navigate(`/game/${selectedLevel.id}`);
  };

  return (
    <div className="w-full h-screen bg-cave-pattern flex flex-col overflow-hidden">
      <div className="scanline-overlay" />
      <div className="crt-vignette" />

      <header className="flex-shrink-0 bg-mine-brown-900 border-b-4 border-mine-brown-950 px-4 py-3 flex items-center justify-between relative z-10">
        <Link
          to="/"
          onClick={() => audioSystem.playClick()}
          className="pixel-btn !px-4 !py-2 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回</span>
        </Link>

        <div className="flex items-center gap-6">
          <h1 className="title-pixel text-lg md:text-2xl">选择关卡</h1>
          <div className="flex items-center gap-2 bg-mine-brown-800 border-2 border-mine-brown-950 px-4 py-2 rounded">
            <Coins className="w-5 h-5 text-mine-gold-400" />
            <span className="font-pixel text-sm text-mine-gold-400">{coins.toLocaleString()}</span>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => {
              audioSystem.playClick();
              setCartDropdownOpen(!cartDropdownOpen);
            }}
            className="pixel-btn !px-4 !py-2 flex items-center gap-2 min-w-[180px]"
          >
            <div
              className="w-6 h-6 rounded border-2 border-mine-brown-900"
              style={{ backgroundColor: currentCart.colors.primary }}
            />
            <span className="text-xs flex-1 text-left">{currentCart.name}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${cartDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {cartDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-mine-brown-800 border-4 border-mine-brown-950 shadow-pixel z-50 max-h-80 overflow-y-auto">
              {CARTS.map((cart) => {
                const isUnlocked = unlockedCarts.includes(cart.id);
                const isSelected = selectedCart === cart.id;
                return (
                  <button
                    key={cart.id}
                    disabled={!isUnlocked}
                    onClick={() => {
                      audioSystem.playClick();
                      if (isUnlocked) {
                        selectCart(cart.id);
                      }
                      setCartDropdownOpen(false);
                    }}
                    className={`w-full p-3 flex items-center gap-3 border-b-2 border-mine-brown-900 last:border-b-0 transition-colors
                      ${isSelected ? 'bg-mine-gold-700' : 'hover:bg-mine-brown-700'}
                      ${!isUnlocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                  >
                    <div
                      className="w-8 h-8 flex-shrink-0 rounded border-2 border-mine-brown-900"
                      style={{ backgroundColor: cart.colors.primary }}
                    />
                    <div className="flex-1 text-left">
                      <div className="font-pixel text-xs text-mine-gold-400">{cart.name}</div>
                      <div className="text-[10px] text-mine-brown-300 mt-1">
                        {isUnlocked ? (
                          <>速度 {cart.baseSpeed}  HP {cart.health}</>
                        ) : (
                          <span className="text-mine-danger flex items-center gap-1">
                            <Lock className="w-3 h-3" /> 未解锁
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 flex gap-4 p-4 overflow-hidden relative z-10">
        <div className="flex-1 pixel-panel overflow-hidden flex flex-col">
          <div className="mb-3 flex items-center justify-between flex-shrink-0">
            <h2 className="title-pixel text-sm">关卡列表</h2>
            <span className="text-xs text-mine-brown-300">← 左右滑动选择关卡 →</span>
          </div>
          <div className="flex-1 overflow-x-auto pb-4">
            <div className="flex gap-4 h-full min-h-0" style={{ width: 'max-content' }}>
              {LEVELS.map((level, idx) => {
                const locked = !unlockedLevels.includes(level.id);
                const levelScores = highScores.filter((s) => s.levelId === level.id);
                const best = levelScores.sort((a, b) => b.score - a.score)[0]?.score || 0;
                const isSelected = selectedLevelId === level.id;
                const prevLevelUnlocked = idx === 0 || unlockedLevels.includes(LEVELS[idx - 1].id);

                return (
                  <button
                    key={level.id}
                    onClick={() => {
                      audioSystem.playClick();
                      setSelectedLevelId(level.id);
                    }}
                    className={`pixel-card !p-0 flex-shrink-0 overflow-hidden transition-all duration-150
                      ${isSelected ? 'ring-4 ring-mine-gold-500 border-mine-gold-500 scale-105' : ''}
                      ${locked ? 'opacity-80' : ''}
                    `}
                    style={{ width: '260px' }}
                  >
                    <div className="relative">
                      <LevelThumbnail level={level} isLocked={locked} />
                      {locked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-mine-brown-900/90 border-2 border-mine-gold-600 rounded px-3 py-2 text-center">
                            <Lock className="w-8 h-8 text-mine-danger mx-auto mb-1" />
                            <div className="font-pixel text-[10px] text-mine-gold-400 whitespace-nowrap">
                              需 {level.unlockScore.toLocaleString()} 分
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="absolute top-2 left-2 bg-mine-brown-900/80 border border-mine-brown-600 px-2 py-0.5 rounded">
                        <span className="font-pixel text-[10px] text-mine-gold-400">第 {idx + 1} 关</span>
                      </div>
                      {level.isTimeLimited && (
                        <div className="absolute top-2 right-2 bg-mine-danger/90 border border-mine-brown-900 px-2 py-0.5 rounded flex items-center gap-1">
                          <Clock className="w-3 h-3 text-white" />
                          <span className="font-pixel text-[10px] text-white">{level.timeLimit}s</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-pixel text-xs text-mine-gold-400 flex-1 text-left">
                          {locked ? '???' : level.name}
                        </h3>
                      </div>

                      <Stars count={level.difficulty} />

                      <div className="mt-3 pt-3 border-t-2 border-mine-brown-600 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Trophy className="w-4 h-4 text-mine-gold-500" />
                          <span className="font-pixel text-[10px] text-mine-brown-300">
                            {locked ? '--' : best.toLocaleString()}
                          </span>
                        </div>
                        {locked ? (
                          <span className="text-[10px] text-mine-danger flex items-center gap-1">
                            <Lock className="w-3 h-3" /> 锁定
                          </span>
                        ) : (
                          <span className="text-[10px] text-mine-success">已解锁</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="w-80 flex-shrink-0 pixel-panel flex flex-col">
          <div className="mb-4 pb-4 border-b-4 border-mine-brown-600">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-mine-brown-300">当前选择</span>
                {selectedLevel.isTimeLimited && (
                  <div className="flex items-center gap-1 bg-mine-danger/30 border border-mine-danger px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3 text-mine-danger" />
                    <span className="font-pixel text-[10px] text-mine-danger">限时</span>
                  </div>
                )}
              </div>
            </div>
            <h2 className="title-pixel text-xl mb-2">
              {isLevelLocked ? '???' : selectedLevel.name}
            </h2>
            <p className="text-sm text-mine-brown-200 leading-relaxed">
              {isLevelLocked ? '解锁此关卡以查看详情...' : selectedLevel.description}
            </p>
          </div>

          <div className="mb-4 pb-4 border-b-2 border-mine-brown-600">
            <h3 className="font-pixel text-xs text-mine-gold-400 mb-2">难度等级</h3>
            <Stars count={selectedLevel.difficulty} size="md" />
            <div className="mt-2 flex gap-4 text-xs text-mine-brown-300">
              {selectedLevel.isTimeLimited && (
                <span>时限: {selectedLevel.timeLimit}秒</span>
              )}
              <span>解锁分: {selectedLevel.unlockScore.toLocaleString()}</span>
            </div>
          </div>

          <div className="mb-4 pb-4 border-b-2 border-mine-brown-600 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-pixel text-xs text-mine-gold-400">最佳成绩</h3>
              <div className="flex items-center gap-1">
                <Trophy className="w-4 h-4 text-mine-gold-500" />
                <span className="font-pixel text-sm text-mine-gold-400">
                  {topScore.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-mine-brown-300 mb-2">历史 TOP3</div>
              {top3.length === 0 ? (
                <div className="text-center py-6 text-mine-brown-400 text-sm">
                  暂无记录<br />
                  <span className="text-xs">开始游戏创造记录吧！</span>
                </div>
              ) : (
                top3.map((record, idx) => {
                  const cart = CARTS.find((c) => c.id === record.cartUsed);
                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-3 p-2 rounded border-2
                        ${idx === 0 ? 'bg-mine-gold-700/30 border-mine-gold-600' :
                          idx === 1 ? 'bg-mine-brown-600/30 border-mine-brown-500' :
                          'bg-mine-brown-700/30 border-mine-brown-600'}
                      `}
                    >
                      <div className={`w-7 h-7 flex items-center justify-center font-pixel text-xs rounded
                        ${idx === 0 ? 'bg-mine-gold-500 text-mine-brown-900' :
                          idx === 1 ? 'bg-mine-brown-400 text-mine-brown-900' :
                          'bg-mine-brown-500 text-mine-brown-200'}
                      `}>
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-pixel text-xs text-mine-gold-400">
                          {record.score.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-mine-brown-300 flex items-center gap-2 mt-0.5">
                          <span className="flex items-center gap-1">
                            <div
                              className="w-3 h-3 rounded-sm border border-mine-brown-900"
                              style={{ backgroundColor: cart?.colors.primary || '#555' }}
                            />
                            {cart?.name || '未知'}
                          </span>
                          <span>·</span>
                          <span>{formatDate(record.date)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            onClick={handleStartGame}
            disabled={isLevelLocked}
            className={`w-full py-4 flex items-center justify-center gap-3 font-pixel text-sm uppercase tracking-wider
              border-4 transition-all duration-75 shadow-pixel
              ${isLevelLocked
                ? 'bg-mine-brown-700 text-mine-brown-500 border-mine-brown-800 cursor-not-allowed'
                : 'pixel-btn-primary animate-glow hover:scale-105 active:scale-95 active:shadow-none'
              }
            `}
          >
            {isLevelLocked ? (
              <>
                <Lock className="w-5 h-5" />
                <span>关卡锁定 需{selectedLevel.unlockScore.toLocaleString()}分</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>开始游戏</span>
              </>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
}
