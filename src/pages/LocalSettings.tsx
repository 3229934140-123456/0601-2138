import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Music,
  Image,
  Monitor,
  Gamepad2,
  HardDrive,
  Download,
  Upload,
  Trash2,
  RotateCcw,
  BookOpen,
  Zap,
  Shield,
  Star,
  AlertTriangle,
  X,
  MonitorSpeaker,
  Sparkles,
  MonitorCog,
  Layers,
  ScreenShare,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { audioSystem } from '@/audio/AudioSystem';

type QualityLevel = 'low' | 'medium' | 'high';

function ToggleSwitch({
  enabled,
  onChange,
  label,
  icon,
}: {
  enabled: boolean;
  onChange: (v: boolean) => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        {icon && <span className="text-mine-gold-400">{icon}</span>}
        <span className="text-sm text-mine-brown-200">{label}</span>
      </div>
      <button
        onClick={() => {
          audioSystem.playClick();
          onChange(!enabled);
        }}
        className={`relative w-14 h-8 rounded border-4 border-mine-brown-950 transition-all duration-150
          ${enabled ? 'bg-mine-gold-600' : 'bg-mine-brown-700'}
        `}
      >
        <div
          className={`absolute top-0.5 w-5 h-5 rounded bg-mine-brown-950 transition-all duration-150 shadow-pixel-sm
            ${enabled ? 'left-7' : 'left-0.5'}
          `}
        />
      </button>
    </div>
  );
}

function VolumeSlider({
  label,
  value,
  onChange,
  disabled,
  icon,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  icon: React.ReactNode;
}) {
  const percent = Math.round(value * 100);
  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-2">
        <div className={`flex items-center gap-2 ${disabled ? 'opacity-50' : ''}`}>
          <span className="text-mine-gold-400">{icon}</span>
          <span className="text-sm text-mine-brown-200">{label}</span>
        </div>
        <span className={`font-pixel text-xs text-mine-gold-400 ${disabled ? 'opacity-50' : ''}`}>
          {percent}
        </span>
      </div>
      <div className="relative h-6 bg-mine-brown-900 border-4 border-mine-brown-950 rounded overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 ${disabled ? 'bg-mine-brown-600' : 'bg-mine-gold-600'}`}
          style={{ width: `${percent}%` }}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={percent}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <div
          className={`absolute top-0 bottom-0 w-4 bg-mine-brown-950 rounded-sm shadow-pixel-sm pointer-events-none
            ${disabled ? 'bg-mine-brown-700' : ''}
          `}
          style={{ left: `calc(${percent}% - 8px)` }}
        />
      </div>
    </div>
  );
}

function KeyBadge({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center min-w-[32px] h-8 px-2
      bg-mine-brown-700 border-4 border-mine-brown-950 shadow-pixel-sm
      font-pixel text-xs text-mine-gold-400 ${className}
    `}>
      {children}
    </span>
  );
}

function TipCard({ tip }: { tip: string }) {
  return (
    <div className="flex gap-2 p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded">
      <Star className="w-4 h-4 text-mine-gold-500 flex-shrink-0 mt-0.5" />
      <span className="text-xs text-mine-brown-200 leading-relaxed">{tip}</span>
    </div>
  );
}

export default function LocalSettings() {
  const navigate = useNavigate();
  const {
    settings,
    updateSettings,
    totalGamesPlayed,
    totalDistance,
    resetAll,
    saveGame,
  } = useGameStore();

  const [quality, setQuality] = useState<QualityLevel>(
    settings.highQuality ? 'high' : 'medium'
  );
  const [showResetModal, setShowResetModal] = useState(false);
  const [scanlines, setScanlines] = useState(true);
  const [crtVignette, setCrtVignette] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBgmToggle = (enabled: boolean) => {
    audioSystem.init();
    audioSystem.setEnabled('bgm', enabled);
    updateSettings({ bgmEnabled: enabled });
  };

  const handleBgmVolume = (volume: number) => {
    audioSystem.init();
    audioSystem.setVolume('bgm', volume);
    updateSettings({ bgmVolume: volume });
  };

  const handleSfxToggle = (enabled: boolean) => {
    audioSystem.init();
    audioSystem.setEnabled('sfx', enabled);
    updateSettings({ sfxEnabled: enabled });
  };

  const handleSfxVolume = (volume: number) => {
    audioSystem.init();
    audioSystem.setVolume('sfx', volume);
    updateSettings({ sfxVolume: volume });
  };

  const handleQualityChange = (q: QualityLevel) => {
    audioSystem.playClick();
    setQuality(q);
    updateSettings({ highQuality: q === 'high' });
  };

  const handleExportSave = () => {
    audioSystem.playClick();
    try {
      const raw = localStorage.getItem('minecart_adventure_save_v1');
      if (!raw) {
        alert('暂无存档数据可导出');
        return;
      }
      const data = JSON.parse(raw);
      const exportData = {
        ...data,
        exportedAt: new Date().toISOString(),
        version: 1,
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `minecart_save_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('导出存档失败');
    }
  };

  const handleImportSave = () => {
    audioSystem.playClick();
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        localStorage.setItem('minecart_adventure_save_v1', JSON.stringify(data));
        alert('存档导入成功！刷新页面以加载新存档');
        window.location.reload();
      } catch {
        alert('存档文件格式错误');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearSave = () => {
    audioSystem.playClick();
    setShowResetModal(true);
  };

  const confirmClearSave = () => {
    audioSystem.playClick();
    resetAll();
    setShowResetModal(false);
    setQuality('high');
    setScanlines(true);
    setCrtVignette(true);
  };

  const handleResetSettings = () => {
    audioSystem.playClick();
    audioSystem.init();
    audioSystem.setEnabled('bgm', true);
    audioSystem.setEnabled('sfx', true);
    audioSystem.setVolume('bgm', 0.7);
    audioSystem.setVolume('sfx', 0.8);
    updateSettings({
      bgmVolume: 0.7,
      sfxVolume: 0.8,
      bgmEnabled: true,
      sfxEnabled: true,
      screenShake: true,
      particleEffects: true,
      highQuality: true,
    });
    setQuality('high');
    setScanlines(true);
    setCrtVignette(true);
  };

  const getLastSaveTime = () => {
    try {
      const raw = localStorage.getItem('minecart_adventure_save_v1');
      if (!raw) return '暂无存档';
      const parsed = JSON.parse(raw);
      if (parsed.exportedAt) {
        return new Date(parsed.exportedAt).toLocaleString('zh-CN');
      }
      const data = parsed.highScores || [];
      if (data.length > 0) {
        const dates = data
          .map((r: any) => new Date(r.date).getTime())
          .filter((t: number) => !isNaN(t));
        if (dates.length > 0) {
          return new Date(Math.max(...dates)).toLocaleString('zh-CN');
        }
      }
      return '未知时间';
    } catch {
      return '未知';
    }
  };

  return (
    <div className="w-full h-screen bg-cave-pattern flex flex-col overflow-hidden">
      {scanlines && <div className="scanline-overlay" />}
      {crtVignette && <div className="crt-vignette" />}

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
          <MonitorCog className="w-6 h-6 text-mine-gold-400" />
          <h1 className="title-pixel text-lg md:text-xl">本地设置</h1>
        </div>

        <button
          onClick={() => {
            audioSystem.playClick();
            navigate('/story');
          }}
          className="pixel-btn !px-3 !py-2 flex items-center gap-1.5"
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden md:inline">剧情</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 relative z-10">
        <div className="max-w-2xl mx-auto space-y-5 pb-8">
          <div className="pixel-panel">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-4 border-mine-brown-600">
              <Volume2 className="w-5 h-5 text-mine-gold-400" />
              <h2 className="title-pixel text-sm">音效设置</h2>
            </div>

            <div className="space-y-1">
              <ToggleSwitch
                enabled={settings.bgmEnabled}
                onChange={handleBgmToggle}
                label="背景音乐"
                icon={<Music className="w-4 h-4" />}
              />
              <VolumeSlider
                label="BGM 音量"
                value={settings.bgmVolume}
                onChange={handleBgmVolume}
                disabled={!settings.bgmEnabled}
                icon={<Volume2 className="w-4 h-4" />}
              />
            </div>

            <div className="my-4 border-t-2 border-mine-brown-600" />

            <div className="space-y-1">
              <ToggleSwitch
                enabled={settings.sfxEnabled}
                onChange={handleSfxToggle}
                label="游戏音效"
                icon={<MonitorSpeaker className="w-4 h-4" />}
              />
              <VolumeSlider
                label="音效音量"
                value={settings.sfxVolume}
                onChange={handleSfxVolume}
                disabled={!settings.sfxEnabled}
                icon={<VolumeX className="w-4 h-4" />}
              />
            </div>
          </div>

          <div className="pixel-panel">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-4 border-mine-brown-600">
              <Image className="w-5 h-5 text-mine-gold-400" />
              <h2 className="title-pixel text-sm">画面设置</h2>
            </div>

            <div className="mb-4">
              <div className="text-sm text-mine-brown-200 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-mine-gold-400" />
                画面质量
              </div>
              <div className="flex gap-2">
                {(['low', 'medium', 'high'] as QualityLevel[]).map((q) => (
                  <button
                    key={q}
                    onClick={() => handleQualityChange(q)}
                    className={`flex-1 py-3 font-pixel text-xs border-4 transition-all duration-75
                      ${quality === q
                        ? 'bg-mine-gold-600 text-mine-brown-900 border-mine-brown-900 shadow-pixel'
                        : 'bg-mine-brown-700 text-mine-brown-300 border-mine-brown-800 hover:bg-mine-brown-600'
                      }
                    `}
                  >
                    {q === 'low' ? '低' : q === 'medium' ? '中' : '高'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <ToggleSwitch
                enabled={settings.screenShake}
                onChange={(v) => {
                  audioSystem.playClick();
                  updateSettings({ screenShake: v });
                }}
                label="屏幕震动"
                icon={<Zap className="w-4 h-4" />}
              />
              <ToggleSwitch
                enabled={settings.particleEffects}
                onChange={(v) => {
                  audioSystem.playClick();
                  updateSettings({ particleEffects: v });
                }}
                label="粒子特效"
                icon={<Sparkles className="w-4 h-4" />}
              />
              <ToggleSwitch
                enabled={scanlines}
                onChange={(v) => {
                  audioSystem.playClick();
                  setScanlines(v);
                }}
                label="扫描线效果"
                icon={<Monitor className="w-4 h-4" />}
              />
              <ToggleSwitch
                enabled={crtVignette}
                onChange={(v) => {
                  audioSystem.playClick();
                  setCrtVignette(v);
                }}
                label="CRT暗角效果"
                icon={<ScreenShare className="w-4 h-4" />}
              />
            </div>
          </div>

          <div className="pixel-panel">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-4 border-mine-brown-600">
              <Gamepad2 className="w-5 h-5 text-mine-gold-400" />
              <h2 className="title-pixel text-sm">操作说明</h2>
            </div>

            <div className="mb-5">
              <div className="text-sm text-mine-brown-200 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-mine-gold-500 rounded-sm" />
                键盘操作
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    <KeyBadge>←</KeyBadge>
                    <KeyBadge>→</KeyBadge>
                  </div>
                  <span className="text-xs text-mine-brown-200">切换轨道</span>
                </div>
                <div className="flex items-center gap-3">
                  <KeyBadge className="!min-w-[80px] !px-4">空格</KeyBadge>
                  <span className="text-xs text-mine-brown-200">跳跃</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    <KeyBadge>1</KeyBadge>
                    <KeyBadge>2</KeyBadge>
                    <KeyBadge>3</KeyBadge>
                    <KeyBadge>4</KeyBadge>
                  </div>
                  <span className="text-xs text-mine-brown-200">使用道具</span>
                </div>
                <div className="flex items-center gap-3">
                  <KeyBadge>ESC</KeyBadge>
                  <span className="text-xs text-mine-brown-200">暂停游戏</span>
                </div>
              </div>
            </div>

            <div className="mb-5">
              <div className="text-sm text-mine-brown-200 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-mine-gold-500 rounded-sm" />
                触屏操作
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded text-center">
                  <div className="text-2xl mb-1">👈</div>
                  <div className="text-[10px] text-mine-brown-300">左侧点击<br />左切换</div>
                </div>
                <div className="p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded text-center">
                  <div className="text-2xl mb-1">👆</div>
                  <div className="text-[10px] text-mine-brown-300">中部点击<br />跳跃</div>
                </div>
                <div className="p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded text-center">
                  <div className="text-2xl mb-1">👉</div>
                  <div className="text-[10px] text-mine-brown-300">右侧点击<br />右切换</div>
                </div>
              </div>
            </div>

            <div>
              <div className="text-sm text-mine-brown-200 mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-mine-gold-400" />
                游戏小技巧
              </div>
              <div className="space-y-2">
                <TipCard tip="遇到无法躲避的障碍物时，提前使用护盾道具可以免疫一次伤害！" />
                <TipCard tip="磁铁道具会自动吸附周围的金币和宝石，合理利用可以大幅提升得分。" />
                <TipCard tip="跳跃时机很重要，在空中也可以切换轨道，尝试组合操作完成高难度规避！" />
              </div>
            </div>
          </div>

          <div className="pixel-panel">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-4 border-mine-brown-600">
              <HardDrive className="w-5 h-5 text-mine-gold-400" />
              <h2 className="title-pixel text-sm">进度管理</h2>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-5">
              <div className="p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded text-center">
                <div className="text-[10px] text-mine-brown-400 mb-1">上次保存</div>
                <div className="font-pixel text-[10px] text-mine-gold-400 break-words">
                  {getLastSaveTime()}
                </div>
              </div>
              <div className="p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded text-center">
                <div className="text-[10px] text-mine-brown-400 mb-1">游戏局数</div>
                <div className="font-pixel text-sm text-mine-gold-400">
                  {totalGamesPlayed}
                </div>
              </div>
              <div className="p-3 bg-mine-brown-700/50 border-2 border-mine-brown-600 rounded text-center">
                <div className="text-[10px] text-mine-brown-400 mb-1">总距离</div>
                <div className="font-pixel text-sm text-mine-gold-400">
                  {(totalDistance / 1000).toFixed(1)}km
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={handleExportSave}
                className="pixel-btn !py-3 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span className="text-[11px]">导出存档</span>
              </button>
              <button
                onClick={handleImportSave}
                className="pixel-btn !py-3 flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span className="text-[11px]">导入存档</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={handleResetSettings}
                className="pixel-btn !py-3 flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="text-[11px]">重置设置</span>
              </button>
              <button
                onClick={handleClearSave}
                className="pixel-btn-danger !py-3 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-[11px]">清除存档</span>
              </button>
            </div>
          </div>

          <button
            onClick={() => {
              audioSystem.playClick();
              navigate('/story');
            }}
            className="w-full pixel-btn-primary !py-4 flex items-center justify-center gap-3 animate-glow"
          >
            <BookOpen className="w-5 h-5" />
            <span className="font-pixel text-sm">查看剧情故事</span>
          </button>
        </div>
      </div>

      {showResetModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="pixel-panel max-w-md w-full animate-pixel-enter">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="w-8 h-8 text-mine-danger flex-shrink-0" />
              <div>
                <h3 className="title-pixel text-sm text-mine-danger mb-2">
                  确认清除存档？
                </h3>
                <p className="text-xs text-mine-brown-300 leading-relaxed">
                  此操作将永久删除所有游戏进度，包括金币、解锁的关卡、矿车、成就和最高分记录。
                  <br />
                  <span className="text-mine-danger">此操作不可撤销！</span>
                </p>
              </div>
            </div>

            <div className="mb-4 p-3 bg-mine-danger/10 border-2 border-mine-danger rounded">
              <div className="flex items-center gap-2 text-mine-danger text-xs">
                <AlertTriangle className="w-4 h-4" />
                <span>建议先导出存档作为备份</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  audioSystem.playClick();
                  setShowResetModal(false);
                }}
                className="flex-1 pixel-btn !py-3"
              >
                <span className="flex items-center justify-center gap-2">
                  <X className="w-4 h-4" />
                  取消
                </span>
              </button>
              <button
                onClick={confirmClearSave}
                className="flex-1 pixel-btn-danger !py-3"
              >
                <span className="flex items-center justify-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  确认清除
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
