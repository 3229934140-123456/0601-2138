import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/useGameStore';
import { audioSystem } from '@/audio/AudioSystem';

const NAV_ITEMS = [
  { icon: '🎮', label: '开始游戏', path: '/levels' },
  { icon: '📜', label: '像素剧情', path: '/story' },
  { icon: '🛒', label: '道具商店', path: '/shop' },
  { icon: '🏆', label: '成就图鉴', path: '/achievements' },
  { icon: '📊', label: '排行榜', path: '/leaderboard' },
  { icon: '⚙️', label: '本地设置', path: '/settings' },
];

export default function MainMenu() {
  const navigate = useNavigate();
  const { coins, diamonds, dailyTasks, initGame, claimDailyTask } = useGameStore();
  const audioInitialized = useRef(false);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handleFirstInteraction = () => {
    if (!audioInitialized.current) {
      audioInitialized.current = true;
      audioSystem.init();
      audioSystem.playBgm('menu');
    }
  };

  const handleNavClick = (path: string) => {
    handleFirstInteraction();
    audioSystem.playClick();
    navigate(path);
  };

  const handleClaim = (taskId: string) => {
    handleFirstInteraction();
    audioSystem.playClick();
    claimDailyTask(taskId);
  };

  return (
    <div
      className="relative w-full h-full bg-cave-pattern overflow-hidden"
      onMouseDown={handleFirstInteraction}
      onKeyDown={handleFirstInteraction}
    >
      <div className="scanline-overlay" />
      <div className="crt-vignette" />

      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-8 py-6">
        <div className="w-72" />

        <div className="flex items-center gap-4">
          <div className="text-4xl animate-blink select-none">⛏️</div>
          <h1
            className="title-pixel text-2xl md:text-3xl lg:text-4xl animate-glow tracking-wider"
            style={{
              textShadow:
                '0 0 10px rgba(229, 193, 66, 0.8), 0 0 20px rgba(229, 193, 66, 0.5), 2px 2px 0px rgba(0,0,0,0.9)',
            }}
          >
            复古矿车大冒险
          </h1>
          <div className="text-4xl animate-blink select-none">💡</div>
        </div>

        <div className="flex flex-col gap-2 items-end">
          <div className="flex items-center gap-2 bg-mine-brown-800 border-4 border-mine-brown-950 shadow-pixel px-4 py-2">
            <span className="text-2xl">💰</span>
            <span className="font-pixel text-xs text-mine-gold-400">
              {coins.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2 bg-mine-brown-800 border-4 border-mine-brown-950 shadow-pixel px-4 py-2">
            <span className="text-2xl">💎</span>
            <span className="font-pixel text-xs text-mine-gem-cyan">
              {diamonds.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 flex items-center justify-between px-16 pt-32 pb-40 z-10">
        <div className="flex flex-col gap-4 w-72">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.path}
              className="pixel-btn flex items-center gap-4 !py-5 !px-6 text-left hover:scale-[1.02] transition-transform"
              onClick={() => handleNavClick(item.path)}
              onMouseEnter={() => {
                handleFirstInteraction();
                audioSystem.playClick();
              }}
            >
              <span className="text-3xl">{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="pixel-panel w-96 animate-pixel-enter">
          <h2 className="title-pixel text-lg mb-6 text-center flex items-center justify-center gap-2">
            <span>📋</span> 今日任务
          </h2>
          <div className="flex flex-col gap-5">
            {dailyTasks.slice(0, 3).map((task) => {
              const percent = Math.min(
                100,
                Math.floor((task.progress / task.target) * 100)
              );
              const canClaim = task.progress >= task.target && !task.claimed;
              const isDone = task.claimed;

              return (
                <div
                  key={task.id}
                  className={`bg-mine-brown-900 border-4 ${
                    isDone
                      ? 'border-mine-success'
                      : canClaim
                      ? 'border-mine-gold-500 animate-pulse'
                      : 'border-mine-brown-950'
                  } p-4 shadow-pixel-sm`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-pixel text-[10px] text-mine-gold-400 mb-1">
                      {task.title}
                    </h3>
                    <div className="flex items-center gap-1">
                      <span className="text-lg">
                        {task.reward.type === 'coins' ? '💰' : '💎'}
                      </span>
                      <span
                        className={`font-pixel text-[10px] ${
                          task.reward.type === 'coins'
                            ? 'text-mine-gold-400'
                            : 'text-mine-gem-cyan'
                        }`}
                      >
                        +{task.reward.amount}
                      </span>
                    </div>
                  </div>
                  <p className="text-mine-brown-200 text-sm mb-3 font-mono">
                    {task.description}
                  </p>
                  <div className="relative h-5 bg-mine-brown-950 border-2 border-mine-brown-800 mb-3">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isDone
                          ? 'bg-mine-success'
                          : canClaim
                          ? 'bg-mine-gold-500'
                          : 'bg-mine-brown-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-pixel text-[9px] text-white pixel-text-shadow">
                        {task.progress} / {task.target}
                      </span>
                    </div>
                  </div>
                  <button
                    disabled={!canClaim}
                    onClick={() => handleClaim(task.id)}
                    className={`w-full py-2 font-pixel text-[10px] border-4 shadow-pixel-sm transition-all ${
                      isDone
                        ? 'bg-mine-brown-700 text-mine-brown-400 border-mine-brown-800 cursor-not-allowed'
                        : canClaim
                        ? 'bg-mine-gold-600 text-mine-brown-900 border-mine-brown-800 hover:bg-mine-gold-500 active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer'
                        : 'bg-mine-brown-700 text-mine-brown-400 border-mine-brown-800 cursor-not-allowed'
                    }`}
                  >
                    {isDone ? '✓ 已领取' : canClaim ? '🎁 领取奖励' : '进行中...'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 z-10 overflow-hidden">
        <div
          className="absolute bottom-8 left-0 right-0 h-1 bg-mine-brown-600"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #6b5542 0px, #6b5542 16px, #3D2914 16px, #3D2914 32px)',
          }}
        />
        <div
          className="absolute bottom-6 left-0 right-0 h-1 bg-mine-brown-700"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #523f34 0px, #523f34 16px, #2a1c0d 16px, #2a1c0d 32px)',
          }}
        />

        <div
          className="absolute bottom-10"
          style={{
            animation: 'minecart-ride 12s linear infinite',
          }}
        >
          <div className="relative w-24 h-16">
            <div className="absolute bottom-0 left-1 right-1 h-10 bg-mine-danger border-4 border-mine-brown-900" />
            <div className="absolute bottom-8 left-3 right-3 h-4 bg-mine-brown-500 border-2 border-mine-brown-900" />
            <div className="absolute bottom-10 left-5 w-3 h-3 bg-mine-gold-400 border border-mine-brown-900 animate-blink" />
            <div className="absolute bottom-10 right-5 w-3 h-3 bg-mine-gold-400 border border-mine-brown-900 animate-blink" />
            <div className="absolute bottom-11 left-8 right-8 h-2 bg-mine-danger border-2 border-mine-brown-900" />
            <div className="absolute -bottom-2 left-2 w-6 h-6 rounded-full bg-mine-brown-950 border-4 border-mine-brown-700" style={{ animation: 'wheel-spin 0.5s linear infinite' }} />
            <div className="absolute -bottom-2 right-2 w-6 h-6 rounded-full bg-mine-brown-950 border-4 border-mine-brown-700" style={{ animation: 'wheel-spin 0.5s linear infinite' }} />
            <div className="absolute bottom-12 right-0 w-4 h-6 bg-mine-gem-cyan border-2 border-mine-brown-900 animate-float" />
            <div className="absolute bottom-12 left-2 w-3 h-5 bg-mine-gold-400 border-2 border-mine-brown-900 animate-float" style={{ animationDelay: '0.2s' }} />
            <div className="absolute bottom-14 left-6 w-3 h-4 bg-mine-gem-green border-2 border-mine-brown-900 animate-float" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 right-6 z-20">
        <span className="font-pixel text-[10px] text-mine-brown-400 pixel-text-shadow">
          v1.0.0
        </span>
      </div>

      <style>{`
        @keyframes minecart-ride {
          0% {
            left: -200px;
          }
          45% {
            transform: translateY(0px);
          }
          47% {
            transform: translateY(-4px);
          }
          49% {
            transform: translateY(0px);
          }
          50% {
            left: 50%;
          }
          95% {
            transform: translateY(0px);
          }
          97% {
            transform: translateY(-4px);
          }
          99% {
            transform: translateY(0px);
          }
          100% {
            left: calc(100% + 200px);
          }
        }
        @keyframes wheel-spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
