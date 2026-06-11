import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Trophy, MapPin, Calendar, Gauge, Medal } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS, CARTS } from '@/data/gameData';
import { audioSystem } from '@/audio/AudioSystem';

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return `${d.getFullYear()}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')}`;
  } catch {
    return '--';
  }
}

function PodiumCard({
  rank,
  score,
  date,
  cartName,
  cartColor,
  levelName,
}: {
  rank: number;
  score: number;
  date: string;
  cartName: string;
  cartColor: string;
  levelName?: string;
}) {
  const config = {
    1: {
      medal: '🥇',
      podiumColor: 'bg-mine-gold-500',
      borderColor: 'border-mine-gold-400',
      textColor: 'text-mine-gold-400',
      height: 'h-40',
      scale: 'scale-110',
    },
    2: {
      medal: '🥈',
      podiumColor: 'bg-mine-brown-400',
      borderColor: 'border-mine-brown-300',
      textColor: 'text-mine-brown-200',
      height: 'h-32',
      scale: 'scale-100',
    },
    3: {
      medal: '🥉',
      podiumColor: 'bg-mine-brown-500',
      borderColor: 'border-mine-brown-400',
      textColor: 'text-mine-brown-300',
      height: 'h-24',
      scale: 'scale-100',
    },
  }[rank]!;

  return (
    <div className={`flex flex-col items-center transition-transform ${config.scale}`}>
      <div className="text-5xl mb-2 animate-bounce-soft" style={{ animationDelay: `${rank * 0.1}s` }}>
        {config.medal}
      </div>
      <div className={`font-pixel text-2xl ${config.textColor} mb-1 pixel-text-shadow`}>
        {score.toLocaleString()}
      </div>
      <div className="text-[10px] text-mine-brown-300 mb-3 text-center">
        <div className="flex items-center justify-center gap-1 mb-0.5">
          <Calendar className="w-2.5 h-2.5" />
          <span>{formatDate(date)}</span>
        </div>
        <div className="flex items-center justify-center gap-1">
          <div
            className="w-3 h-3 rounded-sm border border-mine-brown-900"
            style={{ backgroundColor: cartColor }}
          />
          <span>{cartName}</span>
        </div>
        {levelName && (
          <div className="flex items-center justify-center gap-1 mt-0.5">
            <MapPin className="w-2.5 h-2.5" />
            <span>{levelName}</span>
          </div>
        )}
      </div>
      <div
        className={`w-24 ${config.height} ${config.podiumColor} border-4 ${config.borderColor} 
          rounded-t-lg shadow-pixel relative flex items-start justify-center pt-2`}
      >
        <span className="font-pixel text-3xl text-mine-brown-950">{rank}</span>
      </div>
    </div>
  );
}

function ScoreRow({
  rank,
  score,
  distance,
  date,
  cartName,
  cartColor,
  levelName,
}: {
  rank: number;
  score: number;
  distance: number;
  date: string;
  cartName: string;
  cartColor: string;
  levelName?: string;
}) {
  return (
    <div
      className="flex items-center gap-3 p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600
        hover:bg-mine-brown-600/50 hover:border-mine-gold-700 transition-all rounded"
    >
      <div
        className={`w-8 h-8 flex items-center justify-center font-pixel text-xs rounded
          ${rank === 4 ? 'bg-mine-gold-600 text-mine-brown-900' : 'bg-mine-brown-600 text-mine-gold-400'}
          border-2 border-mine-brown-900
        `}
      >
        {rank}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-pixel text-sm text-mine-gold-400">
          {score.toLocaleString()} 分
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[10px] text-mine-brown-300">
          <span className="flex items-center gap-1">
            <Gauge className="w-2.5 h-2.5" />
            {distance.toLocaleString()} m
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-2.5 h-2.5" />
            {formatDate(date)}
          </span>
          <span className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-sm border border-mine-brown-900"
              style={{ backgroundColor: cartColor }}
            />
            {cartName}
          </span>
          {levelName && (
            <span className="flex items-center gap-1">
              <MapPin className="w-2.5 h-2.5" />
              {levelName}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const navigate = useNavigate();
  const { highScores } = useGameStore();
  const [activeTab, setActiveTab] = useState<'total' | 'level'>('total');
  const [selectedLevelId, setSelectedLevelId] = useState<string>(LEVELS[0].id);
  const [levelDropdownOpen, setLevelDropdownOpen] = useState(false);

  const top10Total = useMemo(() => {
    return [...highScores].sort((a, b) => b.score - a.score).slice(0, 10);
  }, [highScores]);

  const top10ByLevel = useMemo(() => {
    return highScores
      .filter((s) => s.levelId === selectedLevelId)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [highScores, selectedLevelId]);

  const currentList = activeTab === 'total' ? top10Total : top10ByLevel;
  const top3 = currentList.slice(0, 3);
  const rest = currentList.slice(3, 10);

  const selectedLevel = LEVELS.find((l) => l.id === selectedLevelId) || LEVELS[0];

  const getCartInfo = (cartId: string) => {
    const cart = CARTS.find((c) => c.id === cartId);
    return {
      name: cart?.name || '未知矿车',
      color: cart?.colors.primary || '#555',
    };
  };

  const getLevelName = (levelId: string) => {
    return LEVELS.find((l) => l.id === levelId)?.name || '未知关卡';
  };

  return (
    <div className="w-full h-screen bg-cave-pattern flex flex-col overflow-hidden">
      <div className="scanline-overlay" />
      <div className="crt-vignette" />

      <header className="flex-shrink-0 bg-mine-brown-900 border-b-4 border-mine-brown-950 px-4 py-3 flex items-center justify-between relative z-10">
        <button
          onClick={() => {
            audioSystem.playClick();
            navigate(-1);
          }}
          className="pixel-btn !px-4 !py-2 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回</span>
        </button>

        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-mine-gold-400" />
          <h1 className="title-pixel text-lg md:text-2xl">排行榜</h1>
        </div>

        <div className="w-24" />
      </header>

      <div className="flex justify-center gap-1 py-4 relative z-10 px-4">
        <button
          onClick={() => {
            audioSystem.playClick();
            setActiveTab('total');
          }}
          className={`px-5 py-3 font-pixel text-xs border-4 transition-all duration-75 shadow-pixel-sm
            ${activeTab === 'total'
              ? 'bg-mine-gold-600 text-mine-brown-900 border-mine-brown-900 scale-105'
              : 'bg-mine-brown-700 text-mine-brown-300 border-mine-brown-800 hover:bg-mine-brown-600 hover:text-mine-gold-400'
            }
          `}
        >
          🏆 总分榜
        </button>
        <button
          onClick={() => {
            audioSystem.playClick();
            setActiveTab('level');
          }}
          className={`px-5 py-3 font-pixel text-xs border-4 transition-all duration-75 shadow-pixel-sm
            ${activeTab === 'level'
              ? 'bg-mine-gold-600 text-mine-brown-900 border-mine-brown-900 scale-105'
              : 'bg-mine-brown-700 text-mine-brown-300 border-mine-brown-800 hover:bg-mine-brown-600 hover:text-mine-gold-400'
            }
          `}
        >
          📍 各关卡榜
        </button>
      </div>

      {activeTab === 'level' && (
        <div className="flex justify-center px-4 pb-4 relative z-10">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => {
                audioSystem.playClick();
                setLevelDropdownOpen(!levelDropdownOpen);
              }}
              className="w-full pixel-btn !py-3 flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{selectedLevel.name}</span>
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${levelDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {levelDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-mine-brown-800 border-4 border-mine-brown-950 shadow-pixel z-50 max-h-64 overflow-y-auto">
                {LEVELS.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => {
                      audioSystem.playClick();
                      setSelectedLevelId(level.id);
                      setLevelDropdownOpen(false);
                    }}
                    className={`w-full p-3 text-left border-b-2 border-mine-brown-600 last:border-b-0 transition-colors
                      ${selectedLevelId === level.id ? 'bg-mine-gold-700' : 'hover:bg-mine-brown-700'}
                    `}
                  >
                    <div className="font-pixel text-xs text-mine-gold-400">{level.name}</div>
                    <div className="text-[10px] text-mine-brown-300 mt-1 flex items-center gap-2">
                      <span className="flex gap-0.5">
                        {Array.from({ length: level.difficulty }).map((_, i) => (
                          <span key={i} className="text-mine-gold-500">★</span>
                        ))}
                      </span>
                      <span>·</span>
                      <span>
                        {highScores.filter((s) => s.levelId === level.id).length} 条记录
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 pb-6 relative z-10">
        <div className="max-w-2xl mx-auto">
          {currentList.length === 0 ? (
            <div className="pixel-panel text-center py-16">
              <Medal className="w-16 h-16 text-mine-brown-500 mx-auto mb-4" />
              <div className="title-pixel text-base mb-2">暂无记录</div>
              <div className="text-sm text-mine-brown-300">
                {activeTab === 'total'
                  ? '开始游戏创造你的第一个记录吧！'
                  : `在「${selectedLevel.name}」中还没有成绩记录`
                }
              </div>
            </div>
          ) : (
            <>
              {top3.length > 0 && (
                <div className="pixel-panel mb-6">
                  <div className="flex items-end justify-center gap-4 md:gap-8 pt-6 pb-2">
                    {top3.length >= 2 && (
                      <div className="order-1">
                        <PodiumCard
                          rank={2}
                          score={top3[1].score}
                          date={top3[1].date}
                          cartName={getCartInfo(top3[1].cartUsed).name}
                          cartColor={getCartInfo(top3[1].cartUsed).color}
                          levelName={activeTab === 'total' ? getLevelName(top3[1].levelId) : undefined}
                        />
                      </div>
                    )}
                    {top3.length >= 1 && (
                      <div className="order-2 -mt-4">
                        <PodiumCard
                          rank={1}
                          score={top3[0].score}
                          date={top3[0].date}
                          cartName={getCartInfo(top3[0].cartUsed).name}
                          cartColor={getCartInfo(top3[0].cartUsed).color}
                          levelName={activeTab === 'total' ? getLevelName(top3[0].levelId) : undefined}
                        />
                      </div>
                    )}
                    {top3.length >= 3 && (
                      <div className="order-3">
                        <PodiumCard
                          rank={3}
                          score={top3[2].score}
                          date={top3[2].date}
                          cartName={getCartInfo(top3[2].cartUsed).name}
                          cartColor={getCartInfo(top3[2].cartUsed).color}
                          levelName={activeTab === 'total' ? getLevelName(top3[2].levelId) : undefined}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {rest.length > 0 && (
                <div className="space-y-2">
                  {rest.map((record, idx) => (
                    <ScoreRow
                      key={`${record.date}-${idx}`}
                      rank={idx + 4}
                      score={record.score}
                      distance={record.distance}
                      date={record.date}
                      cartName={getCartInfo(record.cartUsed).name}
                      cartColor={getCartInfo(record.cartUsed).color}
                      levelName={activeTab === 'total' ? getLevelName(record.levelId) : undefined}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
