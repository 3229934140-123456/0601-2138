import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { ACHIEVEMENTS, type Achievement, type AchievementCategory } from '@/data/gameData';
import { useGameStore } from '@/store/useGameStore';

type TabKey = 'all' | AchievementCategory;

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'all', label: '全部', icon: '📋' },
  { key: 'adventure', label: '探险', icon: '🏔' },
  { key: 'collection', label: '收集', icon: '💎' },
  { key: 'challenge', label: '挑战', icon: '⚔' },
  { key: 'special', label: '特殊', icon: '✨' },
];

const CATEGORY_LABELS: Record<AchievementCategory, { label: string; color: string }> = {
  adventure: { label: '探险', color: 'bg-mine-gem-blue' },
  collection: { label: '收集', color: 'bg-mine-gem-green' },
  challenge: { label: '挑战', color: 'bg-mine-danger' },
  special: { label: '特殊', color: 'bg-mine-gem-purple' },
};

const CATEGORY_BG: Record<AchievementCategory, string> = {
  adventure: 'linear-gradient(135deg, #1e3a5f 0%, #2c5282 50%, #1a365d 100%)',
  collection: 'linear-gradient(135deg, #22543d 0%, #276749 50%, #1c4532 100%)',
  challenge: 'linear-gradient(135deg, #742a2a 0%, #9b2c2c 50%, #5c1a1a 100%)',
  special: 'linear-gradient(135deg, #44337a 0%, #553c9a 50%, #322659 100%)',
};

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  }
  return num.toLocaleString();
}

function getConditionHint(condition: string, threshold: number): string {
  const hints: Record<string, (t: number) => string> = {
    games_played: (t) => `进行 ${t} 局游戏`,
    unique_levels_played: (t) => `探索 ${t} 个不同关卡`,
    level_cleared: (t) => `通关第 ${t} 关`,
    total_coins_collected: (t) => `累计收集 ${formatNumber(t)} 枚金币`,
    total_gems_collected: (t) => `累计收集 ${t} 颗宝石`,
    carts_unlocked: (t) => `解锁 ${t} 辆矿车`,
    skins_owned: (t) => `拥有 ${t} 种皮肤`,
    single_game_score: (t) => `单局得分达到 ${formatNumber(t)} 分`,
    no_damage_clear: () => '不损失生命值通关任意关卡',
    time_remaining_clear: (t) => `限时关卡剩余 ${t} 秒以上通关`,
    login_streak: (t) => `连续登录 ${t} 天`,
    items_used: (t) => `累计使用 ${t} 次道具`,
    achievements_unlocked: (t) => `解锁 ${t} 个成就`,
  };
  const hintFn = hints[condition];
  return hintFn ? hintFn(threshold) : '完成特定条件';
}

export default function AchievementGallery() {
  const navigate = useNavigate();
  const { unlockedAchievements, achievementProgress, initGame } = useGameStore();
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  initGame();

  const totalCount = ACHIEVEMENTS.length;
  const unlockedCount = unlockedAchievements.length;
  const totalPercent = Math.floor((unlockedCount / totalCount) * 100);

  const filteredAchievements = useMemo(() => {
    if (activeTab === 'all') return ACHIEVEMENTS;
    return ACHIEVEMENTS.filter((a) => a.category === activeTab);
  }, [activeTab]);

  const tabCounts = useMemo(() => {
    const counts: Record<TabKey, number> = {
      all: ACHIEVEMENTS.length,
      adventure: 0,
      collection: 0,
      challenge: 0,
      special: 0,
    };
    ACHIEVEMENTS.forEach((a) => {
      counts[a.category]++;
    });
    return counts;
  }, []);

  const handleBack = () => {
    navigate(-1);
  };

  const handleCardClick = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
  };

  const renderBadge = (achievement: Achievement, size: 'sm' | 'lg' = 'sm') => {
    const isUnlocked = unlockedAchievements.includes(achievement.id);

    const sizeClasses = size === 'sm' ? 'w-20 h-20' : 'w-32 h-32';
    const emojiSize = size === 'sm' ? 'text-5xl' : 'text-7xl';

    return (
      <div className="relative">
        <div
          className={`${sizeClasses} flex items-center justify-center border-4 relative overflow-hidden ${
            isUnlocked
              ? 'animate-glow'
              : ''
          }`}
          style={{
            background: isUnlocked
              ? CATEGORY_BG[achievement.category]
              : 'linear-gradient(135deg, #4a4a4a 0%, #666 50%, #3d3d3d 100%)',
            borderColor: isUnlocked ? '#C9A227' : '#555',
            boxShadow: isUnlocked
              ? '0 0 20px rgba(201, 162, 39, 0.5), inset 2px 2px 0px rgba(255,255,255,0.2), inset -2px -2px 0px rgba(0,0,0,0.4)'
              : 'inset 2px 2px 0px rgba(255,255,255,0.1), inset -2px -2px 0px rgba(0,0,0,0.3)',
          }}
        >
          {isUnlocked ? (
            <span className={`${emojiSize} select-none`} style={{ filter: 'drop-shadow(2px 2px 0px rgba(0,0,0,0.5))' }}>
              {achievement.iconEmoji}
            </span>
          ) : (
            <div className="relative">
              <span className={`${emojiSize} select-none opacity-30 grayscale`}>
                {achievement.iconEmoji}
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`${size === 'sm' ? 'text-4xl' : 'text-5xl'} text-gray-400`}>❓</span>
              </div>
            </div>
          )}

          {!isUnlocked && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <span className={`${size === 'sm' ? 'text-3xl' : 'text-5xl'}`}>🔒</span>
            </div>
          )}

          {isUnlocked && (
            <div
              className="absolute -top-1 -right-1 w-7 h-7 bg-mine-success border-2 border-mine-brown-950 flex items-center justify-center shadow-pixel-sm"
              style={{ zIndex: 10 }}
            >
              <span className="text-white text-sm font-bold">✓</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCard = (achievement: Achievement) => {
    const isUnlocked = unlockedAchievements.includes(achievement.id);
    const progress = achievementProgress[achievement.id] || 0;
    const progressPercent = Math.min(100, Math.floor((progress / achievement.threshold) * 100));
    const hasProgress = !isUnlocked && progress > 0;
    const isSelected = selectedAchievement?.id === achievement.id;

    return (
      <div
        key={achievement.id}
        onClick={() => handleCardClick(achievement)}
        className={`pixel-card cursor-pointer flex flex-col items-center gap-3 ${
          isSelected
            ? 'border-mine-gold-400 -translate-y-1 scale-[1.02]'
            : ''
        } ${isUnlocked ? 'bg-mine-brown-700' : 'bg-mine-brown-800'}`}
      >
        {renderBadge(achievement, 'sm')}

        <div className="w-full text-center">
          <h3
            className={`font-pixel text-xs mb-1 ${
              isUnlocked ? 'text-mine-gold-400' : 'text-mine-brown-400'
            } pixel-text-shadow`}
          >
            {achievement.name}
          </h3>
          <p
            className={`text-[12px] leading-tight font-mono line-clamp-2 ${
              isUnlocked ? 'text-mine-brown-100' : 'text-mine-brown-500'
            }`}
          >
            {achievement.description}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2">
          <div className="flex items-center justify-center gap-3">
            {achievement.reward.coins > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-lg">💰</span>
                <span
                  className={`font-pixel text-[10px] ${
                    isUnlocked ? 'text-mine-gold-400' : 'text-mine-brown-500'
                  }`}
                >
                  {formatNumber(achievement.reward.coins)}
                </span>
              </div>
            )}
            {achievement.reward.diamonds > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-lg">💎</span>
                <span
                  className={`font-pixel text-[10px] ${
                    isUnlocked ? 'text-mine-gem-cyan' : 'text-mine-brown-500'
                  }`}
                >
                  {achievement.reward.diamonds}
                </span>
              </div>
            )}
          </div>

          {hasProgress && (
            <div className="relative h-4 bg-mine-brown-950 border-2 border-mine-brown-800">
              <div
                className="h-full bg-mine-brown-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-pixel text-[8px] text-white pixel-text-shadow">
                  {formatNumber(progress)} / {formatNumber(achievement.threshold)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderDetailPanel = () => {
    if (!selectedAchievement) {
      return (
        <div className="pixel-panel h-full flex flex-col items-center justify-center">
          <div className="text-8xl mb-6 opacity-30">🏆</div>
          <h3 className="title-pixel text-lg mb-4">成就详情</h3>
          <p className="font-mono text-mine-brown-300 text-center text-sm">
            点击左侧任意成就卡片
            <br />
            查看详细信息
          </p>
        </div>
      );
    }

    const achievement = selectedAchievement;
    const isUnlocked = unlockedAchievements.includes(achievement.id);
    const progress = achievementProgress[achievement.id] || 0;
    const progressPercent = Math.min(100, Math.floor((progress / achievement.threshold) * 100));
    const catInfo = CATEGORY_LABELS[achievement.category];

    return (
      <div className="pixel-panel h-full flex flex-col animate-pixel-enter">
        <div className="flex flex-col items-center mb-6">
          {renderBadge(achievement, 'lg')}

          <h2
            className={`title-pixel text-xl mt-5 mb-3 ${
              isUnlocked ? 'text-mine-gold-400' : 'text-mine-brown-400'
            }`}
          >
            {achievement.name}
          </h2>

          <div className="flex items-center gap-2">
            <span
              className={`${catInfo.color} px-3 py-1 border-2 border-mine-brown-950 font-pixel text-[10px] text-white shadow-pixel-sm`}
            >
              {catInfo.label}
            </span>
            {isUnlocked && (
              <span className="bg-mine-success px-3 py-1 border-2 border-mine-brown-950 font-pixel text-[10px] text-white shadow-pixel-sm">
                ✓ 已解锁
              </span>
            )}
          </div>
        </div>

        <div className="pixel-divider" />

        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2">
          <div>
            <h4 className="font-pixel text-xs text-mine-gold-400 mb-2 pixel-text-shadow">
              📖 成就描述
            </h4>
            <p className="font-mono text-sm text-mine-brown-100 leading-relaxed bg-mine-brown-900 border-2 border-mine-brown-800 p-3">
              {achievement.description}
            </p>
          </div>

          <div>
            <h4 className="font-pixel text-xs text-mine-gold-400 mb-2 pixel-text-shadow">
              🎁 奖励内容
            </h4>
            <div className="bg-mine-brown-900 border-2 border-mine-brown-800 p-3 flex items-center gap-6">
              {achievement.reward.coins > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-3xl">💰</span>
                  <div>
                    <div className="font-pixel text-lg text-mine-gold-400">
                      {achievement.reward.coins.toLocaleString()}
                    </div>
                    <div className="font-mono text-[10px] text-mine-brown-400">金币</div>
                  </div>
                </div>
              )}
              {achievement.reward.diamonds > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-3xl">💎</span>
                  <div>
                    <div className="font-pixel text-lg text-mine-gem-cyan">
                      {achievement.reward.diamonds}
                    </div>
                    <div className="font-mono text-[10px] text-mine-brown-400">钻石</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-pixel text-xs text-mine-gold-400 mb-2 pixel-text-shadow">
              📊 解锁进度
            </h4>
            <div className="bg-mine-brown-900 border-2 border-mine-brown-800 p-4">
              {isUnlocked ? (
                <div className="flex items-center justify-center gap-3 py-2">
                  <span className="text-4xl">🎉</span>
                  <span className="font-pixel text-sm text-mine-success pixel-text-shadow">
                    ✓ 已解锁
                  </span>
                </div>
              ) : (
                <>
                  <div className="relative h-6 bg-mine-brown-950 border-2 border-mine-brown-800 mb-2">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${progressPercent}%`,
                        background: `linear-gradient(90deg, #8B7355 0%, #a07b47 50%, #C9A227 100%)`,
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-pixel text-[10px] text-white pixel-text-shadow">
                        {formatNumber(progress)} / {formatNumber(achievement.threshold)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs text-mine-brown-300">
                      完成度
                    </span>
                    <span className="font-pixel text-xs text-mine-gold-400">
                      {progressPercent}%
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {!isUnlocked && (
            <div>
              <h4 className="font-pixel text-xs text-mine-gold-400 mb-2 pixel-text-shadow">
                💡 如何解锁
              </h4>
              <div className="bg-mine-brown-900 border-2 border-mine-danger p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🔍</span>
                  <div>
                    <p className="font-mono text-sm text-mine-brown-100 mb-2">
                      {getConditionHint(achievement.condition, achievement.threshold)}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-mine-brown-950 border border-mine-brown-800">
                        <div
                          className="h-full bg-mine-danger transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <span className="font-pixel text-[10px] text-mine-danger">
                        {progressPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full bg-cave-pattern overflow-hidden">
      <div className="scanline-overlay" />
      <div className="crt-vignette" />

      <div className="relative z-10 w-full h-full flex flex-col p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBack}
            className="pixel-btn flex items-center gap-2 !px-4 !py-2"
          >
            <ChevronLeft size={20} />
            <span className="text-xs">返回</span>
          </button>

          <div className="flex items-center gap-4">
            <span className="text-3xl animate-float">🏆</span>
            <h1
              className="title-pixel text-2xl tracking-wider"
              style={{
                textShadow:
                  '0 0 10px rgba(229, 193, 66, 0.8), 0 0 20px rgba(229, 193, 66, 0.5), 2px 2px 0px rgba(0,0,0,0.9)',
              }}
            >
              成就图鉴
            </h1>
            <span className="text-3xl animate-float" style={{ animationDelay: '0.3s' }}>
              🏆
            </span>
          </div>

          <div className="w-72" />
        </div>

        <div className="pixel-panel mb-6 !py-4 !px-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📊</span>
              <span className="font-pixel text-xs text-mine-gold-400 pixel-text-shadow">
                总进度
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-pixel text-sm text-mine-success">
                {unlockedCount}
              </span>
              <span className="font-pixel text-sm text-mine-brown-400">/</span>
              <span className="font-pixel text-sm text-mine-brown-300">
                {totalCount}
              </span>
              <span className="font-mono text-xs text-mine-brown-400 ml-2">已解锁</span>
            </div>
          </div>
          <div className="relative h-7 bg-mine-brown-950 border-4 border-mine-brown-900 overflow-hidden">
            <div
              className="h-full transition-all duration-700"
              style={{
                width: `${totalPercent}%`,
                background: `linear-gradient(90deg, #4ADE80 0%, #50C878 25%, #e5c142 50%, #00CED1 75%, #9B59B6 100%)`,
                boxShadow: '0 0 10px rgba(229, 193, 66, 0.5)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent 0px, transparent 12px, rgba(255,255,255,0.1) 12px, rgba(255,255,255,0.1) 24px)',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-pixel text-xs text-white pixel-text-shadow">
                {totalPercent}% 完成
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = tabCounts[tab.key];
            const unlockedInTab =
              tab.key === 'all'
                ? unlockedCount
                : ACHIEVEMENTS.filter(
                    (a) => a.category === tab.key && unlockedAchievements.includes(a.id)
                  ).length;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-5 py-3 font-pixel text-xs border-4 shadow-pixel-sm transition-all ${
                  isActive
                    ? 'bg-mine-gold-600 text-mine-brown-900 border-mine-brown-800 -translate-y-1'
                    : 'bg-mine-brown-700 text-mine-brown-200 border-mine-brown-900 hover:bg-mine-brown-600 hover:text-mine-gold-400'
                }`}
              >
                <span className="mr-1">{tab.icon}</span>
                {tab.label}
                <span
                  className={`ml-2 px-2 py-0.5 text-[10px] border-2 ${
                    isActive
                      ? 'bg-mine-brown-900 text-mine-gold-400 border-mine-brown-950'
                      : 'bg-mine-brown-900 text-mine-brown-300 border-mine-brown-950'
                  }`}
                >
                  {unlockedInTab}/{count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 flex gap-6 min-h-0">
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="grid grid-cols-4 gap-5 pb-4">
              {filteredAchievements.map(renderCard)}
            </div>
          </div>

          <div className="w-96 flex-shrink-0">
            <div className="h-full sticky top-0">{renderDetailPanel()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
