import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ITEMS, CARTS, SKINS, Cart, Skin, Item } from '@/data/gameData';
import { useGameStore } from '@/store/useGameStore';
import { audioSystem } from '@/audio/AudioSystem';

type TabType = 'items' | 'carts' | 'skins';

interface FloatMsg {
  id: number;
  text: string;
  type: 'success' | 'error';
  x: number;
  y: number;
}

const ITEM_EMOJIS: Record<string, string> = {
  item_shield: '🛡️',
  item_magnet: '🧲',
  item_health: '❤️',
  item_slowmo: '⏳',
};

const TAB_LABELS: Record<TabType, string> = {
  items: '消耗道具',
  carts: '矿车解锁',
  skins: '外观皮肤',
};

export default function ItemShop() {
  const navigate = useNavigate();
  const {
    coins,
    diamonds,
    inventory,
    unlockedCarts,
    ownedSkins,
    selectedCart,
    selectedSkin,
    purchaseItem,
    unlockCart,
    purchaseSkin,
    selectCart,
    selectSkin,
    initGame,
    saveGame,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<TabType>('items');
  const [floatMsgs, setFloatMsgs] = useState<FloatMsg[]>([]);
  const audioInitialized = useRef(false);
  const msgIdRef = useRef(0);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const ensureAudio = () => {
    if (!audioInitialized.current) {
      audioInitialized.current = true;
      audioSystem.init();
      audioSystem.playBgm('shop');
    }
  };

  const showFloatMsg = (text: string, type: 'success' | 'error', event?: React.MouseEvent) => {
    const id = ++msgIdRef.current;
    let x = 50;
    let y = 50;
    if (event) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      x = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
      y = (rect.top / window.innerHeight) * 100;
    }
    setFloatMsgs((prev) => [...prev, { id, text, type, x, y }]);
    setTimeout(() => {
      setFloatMsgs((prev) => prev.filter((m) => m.id !== id));
    }, 1200);
  };

  const handleTabChange = (tab: TabType) => {
    ensureAudio();
    audioSystem.playClick();
    setActiveTab(tab);
  };

  const handleBack = () => {
    ensureAudio();
    audioSystem.playClick();
    navigate(-1);
  };

  const handleRecharge = (type: 'coins' | 'diamonds', amount: number, e: React.MouseEvent) => {
    ensureAudio();
    audioSystem.playClick();
    audioSystem.playPowerup();
    const state = useGameStore.getState();
    if (type === 'coins') {
      useGameStore.setState({ coins: state.coins + amount });
      showFloatMsg(`+${amount} 💰`, 'success', e);
    } else {
      useGameStore.setState({ diamonds: state.diamonds + amount });
      showFloatMsg(`+${amount} 💎`, 'success', e);
    }
    saveGame();
  };

  const handlePurchaseItem = (item: Item, e: React.MouseEvent) => {
    ensureAudio();
    audioSystem.playClick();
    if (purchaseItem(item.id, item.price, 'coins')) {
      audioSystem.playCollect();
      showFloatMsg(`+1 ${item.name}`, 'success', e);
    } else {
      audioSystem.playHit();
      showFloatMsg('金币不足', 'error', e);
    }
  };

  const handleUnlockCart = (cart: Cart, e: React.MouseEvent) => {
    ensureAudio();
    audioSystem.playClick();
    if (unlockCart(cart.id, cart.price)) {
      audioSystem.playLevelUp();
      showFloatMsg(`解锁 ${cart.name} ✓`, 'success', e);
    } else {
      audioSystem.playHit();
      showFloatMsg('金币不足', 'error', e);
    }
  };

  const handleSelectCart = (cartId: string, e: React.MouseEvent) => {
    ensureAudio();
    audioSystem.playClick();
    selectCart(cartId);
    audioSystem.playCollect();
    const cart = CARTS.find((c) => c.id === cartId);
    if (cart) showFloatMsg(`使用 ${cart.name}`, 'success', e);
  };

  const handlePurchaseSkin = (skin: Skin, e: React.MouseEvent) => {
    ensureAudio();
    audioSystem.playClick();
    if (purchaseSkin(skin.id, skin.price)) {
      audioSystem.playLevelUp();
      showFloatMsg(`获得 ${skin.name} ✓`, 'success', e);
    } else {
      audioSystem.playHit();
      showFloatMsg('钻石不足', 'error', e);
    }
  };

  const handleSelectSkin = (skinId: string, e: React.MouseEvent) => {
    ensureAudio();
    audioSystem.playClick();
    selectSkin(skinId);
    audioSystem.playCollect();
    const skin = SKINS.find((s) => s.id === skinId);
    if (skin) showFloatMsg(`装备 ${skin.name}`, 'success', e);
  };

  const filteredSkins = SKINS.filter((s) => unlockedCarts.includes(s.cartId));

  return (
    <div
      className="relative w-full h-full bg-cave-pattern overflow-hidden"
      onMouseDown={ensureAudio}
      onKeyDown={ensureAudio}
    >
      <div className="scanline-overlay" />
      <div className="crt-vignette" />

      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-5">
        <button
          onClick={handleBack}
          className="pixel-btn !py-3 !px-5 flex items-center gap-3"
        >
          <span className="text-xl">←</span>
          <span>返回</span>
        </button>

        <h1 className="title-pixel text-xl md:text-2xl tracking-wider flex items-center gap-3">
          <span className="text-3xl">🛒</span>
          道具商店
          <span className="text-3xl">✨</span>
        </h1>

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

      <div className="absolute top-28 left-1/2 -translate-x-1/2 z-10 w-[92%] max-w-4xl">
        <div className="pixel-panel !p-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 px-2">
            <span className="text-2xl">💳</span>
            <div>
              <div className="title-pixel text-[10px] mb-1">模拟充值入口</div>
              <div className="font-mono text-mine-brown-300 text-xs">点击获取测试货币</div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={(e) => handleRecharge('coins', 10000, e)}
              className="pixel-btn-primary !py-2 !px-4 text-[10px]"
            >
              +10000 💰
            </button>
            <button
              onClick={(e) => handleRecharge('diamonds', 500, e)}
              className="pixel-btn !py-2 !px-4 text-[10px] bg-mine-gem-cyan text-mine-brown-950 border-mine-brown-800 hover:bg-cyan-300"
            >
              +500 💎
            </button>
          </div>
        </div>
      </div>

      <div className="absolute top-52 left-1/2 -translate-x-1/2 z-10 flex gap-4">
        {(Object.keys(TAB_LABELS) as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={`pixel-btn !py-4 !px-8 text-xs transition-all ${
              activeTab === tab
                ? 'bg-mine-gold-500 text-mine-brown-950 border-mine-gold-700 !shadow-pixel-gold'
                : ''
            }`}
          >
            {tab === 'items' && '🎁 '}
            {tab === 'carts' && '🚃 '}
            {tab === 'skins' && '🎨 '}
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>

      <div className="absolute inset-0 top-72 overflow-y-auto z-10 pb-16">
        <div className="max-w-6xl mx-auto px-8">
          {activeTab === 'items' && (
            <div className="grid grid-cols-3 gap-6 animate-pixel-enter">
              {ITEMS.map((item) => {
                const owned = inventory[item.id] || 0;
                return (
                  <div key={item.id} className="pixel-card relative">
                    <div className="absolute -top-2 -right-2 bg-mine-gold-500 text-mine-brown-950 font-pixel text-[10px] px-3 py-1 border-4 border-mine-brown-900 shadow-pixel-sm">
                      库存 x{owned}
                    </div>

                    <div className="flex flex-col items-center mb-4">
                      <div className="w-28 h-28 bg-mine-brown-900 border-4 border-mine-brown-950 flex items-center justify-center mb-4 shadow-pixel-inset">
                        <span className="text-6xl animate-float">{ITEM_EMOJIS[item.id] || '📦'}</span>
                      </div>
                      <h3 className="title-pixel text-sm mb-2">{item.name}</h3>
                      <p className="text-mine-brown-200 font-mono text-sm text-center leading-relaxed">
                        {item.description}
                      </p>
                      {item.duration > 0 && (
                        <div className="mt-2 font-pixel text-[10px] text-mine-gem-cyan">
                          ⏱ 持续 {item.duration}秒
                        </div>
                      )}
                    </div>

                    <div className="pixel-divider" />

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">💰</span>
                        <span className="font-pixel text-sm text-mine-gold-400">
                          {item.price.toLocaleString()}
                        </span>
                      </div>
                      <div className="font-pixel text-[10px] text-mine-brown-400">
                        金币购买
                      </div>
                    </div>

                    <button
                      onClick={(e) => handlePurchaseItem(item, e)}
                      className="w-full pixel-btn-primary text-xs"
                    >
                      🛒 购买
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'carts' && (
            <div className="grid grid-cols-3 gap-6 animate-pixel-enter">
              {CARTS.map((cart) => {
                const isUnlocked = unlockedCarts.includes(cart.id);
                const isSelected = selectedCart === cart.id;
                return (
                  <div
                    key={cart.id}
                    className={`pixel-card relative ${
                      isSelected
                        ? '!border-mine-gold-500 !shadow-pixel-gold ring-2 ring-mine-gold-400'
                        : ''
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute -top-3 -right-3 text-3xl animate-bounce-soft">
                        ✨
                      </div>
                    )}

                    <div className="flex flex-col items-center mb-4">
                      <CartCanvasPreview cart={cart} selected={isSelected} />
                      <h3 className="title-pixel text-sm mb-1 mt-3 flex items-center gap-2">
                        {cart.name}
                        {isSelected && <span className="text-mine-success">使用中</span>}
                      </h3>
                      <p className="text-mine-brown-200 font-mono text-sm text-center leading-relaxed mb-3">
                        {cart.description}
                      </p>

                      <div className="w-full space-y-2 mt-2">
                        <StatBar label="速度" value={cart.baseSpeed} max={12} color="bg-mine-gem-green" />
                        <StatBar label="最高速" value={cart.maxSpeed} max={30} color="bg-mine-gem-blue" />
                        <StatBar label="血量" value={cart.health} max={200} color="bg-mine-danger" />
                      </div>
                    </div>

                    <div className="pixel-divider" />

                    {isUnlocked ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-center gap-2 font-pixel text-sm text-mine-success">
                          <span>✓</span>
                          <span>已解锁</span>
                        </div>
                        {!isSelected ? (
                          <button
                            onClick={(e) => handleSelectCart(cart.id, e)}
                            className="w-full pixel-btn-primary text-xs"
                          >
                            ⭐ 设为当前
                          </button>
                        ) : (
                          <div className="w-full pixel-btn !cursor-default !bg-mine-brown-600 text-mine-brown-300 text-xs text-center">
                            ✓ 当前选中
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">💰</span>
                            <span className="font-pixel text-sm text-mine-gold-400">
                              {cart.price.toLocaleString()}
                            </span>
                          </div>
                          <UnlockBadge condition={cart.unlockCondition} />
                        </div>
                        <button
                          onClick={(e) => handleUnlockCart(cart, e)}
                          className="w-full pixel-btn-primary text-xs"
                        >
                          🔓 解锁购买
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'skins' && (
            <div className="grid grid-cols-3 gap-6 animate-pixel-enter">
              {filteredSkins.map((skin) => {
                const cart = CARTS.find((c) => c.id === skin.cartId)!;
                const isOwned = ownedSkins.includes(skin.id);
                const isSelected = selectedSkin === skin.id;
                return (
                  <div
                    key={skin.id}
                    className={`pixel-card relative ${
                      isSelected
                        ? '!border-mine-gem-purple !shadow-pixel-gold ring-2 ring-mine-gem-purple'
                        : ''
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute -top-3 -right-3 text-3xl animate-bounce-soft">
                        ✨
                      </div>
                    )}

                    <div className="flex flex-col items-center mb-4">
                      <SkinCanvasPreview skin={skin} />
                      <h3 className="title-pixel text-sm mb-1 mt-3 flex items-center gap-2">
                        {skin.name}
                        {isSelected && <span className="text-mine-gem-purple">使用中</span>}
                      </h3>
                      <div className="flex items-center gap-2 font-mono text-sm text-mine-brown-300 mb-3">
                        <span>🚃</span>
                        <span>{cart.name}</span>
                      </div>

                      <div className="flex gap-2">
                        <div
                          className="w-10 h-10 border-4 border-mine-brown-950 shadow-pixel-sm"
                          style={{ backgroundColor: skin.colors.body }}
                        />
                        <div
                          className="w-10 h-10 border-4 border-mine-brown-950 shadow-pixel-sm"
                          style={{ backgroundColor: skin.colors.frame }}
                        />
                        <div
                          className="w-10 h-10 border-4 border-mine-brown-950 shadow-pixel-sm"
                          style={{ backgroundColor: skin.colors.decoration }}
                        />
                      </div>
                      <div className="flex gap-2 mt-2">
                        <span className="font-pixel text-[9px] text-mine-brown-400">车身</span>
                        <span className="font-pixel text-[9px] text-mine-brown-400">边框</span>
                        <span className="font-pixel text-[9px] text-mine-brown-400">装饰</span>
                      </div>
                    </div>

                    <div className="pixel-divider" />

                    {isOwned ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-center gap-2 font-pixel text-sm text-mine-gem-purple">
                          <span>🎨</span>
                          <span>已拥有</span>
                        </div>
                        {!isSelected ? (
                          <button
                            onClick={(e) => handleSelectSkin(skin.id, e)}
                            className="w-full pixel-btn !bg-mine-gem-purple !text-white border-mine-brown-900 hover:!bg-purple-500 text-xs"
                          >
                            👕 装备
                          </button>
                        ) : (
                          <div className="w-full pixel-btn !cursor-default !bg-mine-brown-600 text-mine-brown-300 text-xs text-center">
                            ✓ 使用中
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">💎</span>
                            <span className="font-pixel text-sm text-mine-gem-cyan">
                              {skin.price.toLocaleString()}
                            </span>
                          </div>
                          <div className="font-pixel text-[10px] text-mine-brown-400">
                            钻石购买
                          </div>
                        </div>
                        <button
                          onClick={(e) => handlePurchaseSkin(skin, e)}
                          className="w-full pixel-btn !bg-mine-gem-cyan !text-mine-brown-950 border-mine-brown-800 hover:!bg-cyan-300 text-xs"
                        >
                          💎 购买皮肤
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredSkins.length === 0 && (
                <div className="col-span-3 text-center py-16">
                  <div className="text-6xl mb-4">🔒</div>
                  <div className="title-pixel text-sm text-mine-brown-400">
                    请先解锁矿车以查看对应皮肤
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {floatMsgs.map((msg) => (
        <div
          key={msg.id}
          className={`fixed z-50 font-pixel text-sm pointer-events-none pixel-text-shadow ${
            msg.type === 'success' ? 'text-mine-gold-400' : 'text-mine-danger'
          }`}
          style={{
            left: `${msg.x}%`,
            top: `${msg.y}%`,
            transform: 'translate(-50%, 0)',
            animation: 'floatUp 1.2s ease-out forwards',
          }}
        >
          {msg.text}
        </div>
      ))}

      <style>{`
        @keyframes floatUp {
          0% {
            opacity: 0;
            transform: translate(-50%, 20px) scale(0.8);
          }
          20% {
            opacity: 1;
            transform: translate(-50%, -10px) scale(1.1);
          }
          40% {
            transform: translate(-50%, -20px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -60px) scale(0.9);
          }
        }
      `}</style>
    </div>
  );
}

function StatBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <span className="font-pixel text-[9px] text-mine-brown-300 w-12">{label}</span>
      <div className="flex-1 h-4 bg-mine-brown-950 border-2 border-mine-brown-800 relative">
        <div
          className={`h-full transition-all duration-300 ${color}`}
          style={{ width: `${percent}%` }}
        />
        <span className="absolute inset-0 flex items-center justify-center font-pixel text-[8px] text-white pixel-text-shadow">
          {value}
        </span>
      </div>
    </div>
  );
}

function UnlockBadge({ condition }: { condition: Cart['unlockCondition'] }) {
  let label = '';
  switch (condition.type) {
    case 'score':
      label = `🏆 分数达到 ${Number(condition.value).toLocaleString()}`;
      break;
    case 'level':
      label = `🗺️ 通关第 ${condition.value} 关`;
      break;
    case 'achievement':
      label = '🏅 解锁对应成就';
      break;
    case 'default':
      label = '默认解锁';
      break;
    default:
      label = '';
  }
  if (!label) return null;
  return (
    <div className="font-pixel text-[9px] text-mine-brown-300 bg-mine-brown-900 px-2 py-1 border-2 border-mine-brown-800">
      {label}
    </div>
  );
}

function CartCanvasPreview({ cart, selected }: { cart: Cart; selected: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const W = 160;
    const H = 112;
    const scale = 4;
    const sw = W / scale;
    const sh = H / scale;

    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#1a1108';
    ctx.fillRect(0, 0, W, H);

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = '#2a1c0d';
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }

    const ox = 8;
    const oy = 10;

    drawPixel(ctx, ox + 6, oy + 14, 26, 8, cart.colors.primary, scale);
    drawPixel(ctx, ox + 4, oy + 12, 2, 10, cart.colors.secondary, scale);
    drawPixel(ctx, ox + 32, oy + 12, 2, 10, cart.colors.secondary, scale);

    drawPixel(ctx, ox + 8, oy + 6, 22, 8, cart.colors.secondary, scale);
    drawPixel(ctx, ox + 6, oy + 4, 2, 2, cart.colors.accent, scale);
    drawPixel(ctx, ox + 30, oy + 4, 2, 2, cart.colors.accent, scale);

    drawPixel(ctx, ox + 12, oy + 8, 6, 4, '#87CEEB', scale);
    drawPixel(ctx, ox + 22, oy + 8, 6, 4, '#87CEEB', scale);
    drawPixel(ctx, ox + 13, oy + 9, 4, 2, '#B0E0E6', scale);
    drawPixel(ctx, ox + 23, oy + 9, 4, 2, '#B0E0E6', scale);

    drawPixel(ctx, ox + 10, oy + 24, 18, 2, cart.colors.accent, scale);

    drawWheel(ctx, ox + 8, oy + 28, scale);
    drawWheel(ctx, ox + 26, oy + 28, scale);

    drawPixel(ctx, ox + 2, oy + 18, 3, 2, cart.colors.accent, scale);
    drawPixel(ctx, ox + 33, oy + 18, 3, 2, cart.colors.accent, scale);

    drawPixel(ctx, ox + 18, oy + 2, 2, 3, cart.colors.secondary, scale);
    drawPixel(ctx, ox + 16, oy, 6, 2, cart.colors.accent, scale);

    if (selected) {
      const t = Date.now() / 200;
      const alpha = 0.3 + Math.sin(t) * 0.2;
      ctx.strokeStyle = `rgba(229, 193, 66, ${alpha})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);
    }
  }, [cart, selected]);

  useEffect(() => {
    let raf: number;
    const loop = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx && selected) {
          const W = 160;
          const H = 112;
          ctx.clearRect(0, 0, W, H);
          const evt = new Event('force-redraw');
          canvas.dispatchEvent(evt);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    if (selected) {
      raf = requestAnimationFrame(loop);
    }
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [selected]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={160}
        height={112}
        className="border-4 border-mine-brown-950 shadow-pixel-inset"
        style={{ imageRendering: 'pixelated', width: 200, height: 140 }}
      />
      <MiniCartRedraw canvasRef={canvasRef} cart={cart} selected={selected} />
    </div>
  );
}

function MiniCartRedraw({
  canvasRef,
  cart,
  selected,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  cart: Cart;
  selected: boolean;
}) {
  useEffect(() => {
    let raf: number;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        raf = requestAnimationFrame(render);
        return;
      }

      ctx.imageSmoothingEnabled = false;

      const W = 160;
      const H = 112;
      const scale = 4;
      const sw = W / scale;
      const sh = H / scale;

      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#1a1108';
      ctx.fillRect(0, 0, W, H);

      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if ((x + y) % 2 === 0) {
            ctx.fillStyle = '#2a1c0d';
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }

      const ox = 8;
      const oy = 10;

      drawPixel(ctx, ox + 6, oy + 14, 26, 8, cart.colors.primary, scale);
      drawPixel(ctx, ox + 4, oy + 12, 2, 10, cart.colors.secondary, scale);
      drawPixel(ctx, ox + 32, oy + 12, 2, 10, cart.colors.secondary, scale);

      drawPixel(ctx, ox + 8, oy + 6, 22, 8, cart.colors.secondary, scale);
      drawPixel(ctx, ox + 6, oy + 4, 2, 2, cart.colors.accent, scale);
      drawPixel(ctx, ox + 30, oy + 4, 2, 2, cart.colors.accent, scale);

      drawPixel(ctx, ox + 12, oy + 8, 6, 4, '#87CEEB', scale);
      drawPixel(ctx, ox + 22, oy + 8, 6, 4, '#87CEEB', scale);
      drawPixel(ctx, ox + 13, oy + 9, 4, 2, '#B0E0E6', scale);
      drawPixel(ctx, ox + 23, oy + 9, 4, 2, '#B0E0E6', scale);

      drawPixel(ctx, ox + 10, oy + 24, 18, 2, cart.colors.accent, scale);

      drawWheel(ctx, ox + 8, oy + 28, scale);
      drawWheel(ctx, ox + 26, oy + 28, scale);

      drawPixel(ctx, ox + 2, oy + 18, 3, 2, cart.colors.accent, scale);
      drawPixel(ctx, ox + 33, oy + 18, 3, 2, cart.colors.accent, scale);

      drawPixel(ctx, ox + 18, oy + 2, 2, 3, cart.colors.secondary, scale);
      drawPixel(ctx, ox + 16, oy, 6, 2, cart.colors.accent, scale);

      if (selected) {
        const t = Date.now() / 200;
        const alpha = 0.3 + Math.sin(t) * 0.2;
        ctx.strokeStyle = `rgba(229, 193, 66, ${alpha})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, W - 4, H - 4);
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [canvasRef, cart, selected]);

  return null;
}

function SkinCanvasPreview({ skin }: { skin: Skin }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf: number;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        raf = requestAnimationFrame(render);
        return;
      }

      ctx.imageSmoothingEnabled = false;

      const W = 160;
      const H = 112;
      const scale = 4;
      const sw = W / scale;
      const sh = H / scale;

      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#1a1108';
      ctx.fillRect(0, 0, W, H);

      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if ((x + y) % 2 === 0) {
            ctx.fillStyle = '#2a1c0d';
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }

      const ox = 8;
      const oy = 10;

      drawPixel(ctx, ox + 6, oy + 14, 26, 8, skin.colors.body, scale);
      drawPixel(ctx, ox + 4, oy + 12, 2, 10, skin.colors.frame, scale);
      drawPixel(ctx, ox + 32, oy + 12, 2, 10, skin.colors.frame, scale);

      drawPixel(ctx, ox + 8, oy + 6, 22, 8, skin.colors.frame, scale);
      drawPixel(ctx, ox + 6, oy + 4, 2, 2, skin.colors.decoration, scale);
      drawPixel(ctx, ox + 30, oy + 4, 2, 2, skin.colors.decoration, scale);

      drawPixel(ctx, ox + 12, oy + 8, 6, 4, '#87CEEB', scale);
      drawPixel(ctx, ox + 22, oy + 8, 6, 4, '#87CEEB', scale);
      drawPixel(ctx, ox + 13, oy + 9, 4, 2, '#B0E0E6', scale);
      drawPixel(ctx, ox + 23, oy + 9, 4, 2, '#B0E0E6', scale);

      drawPixel(ctx, ox + 10, oy + 24, 18, 2, skin.colors.decoration, scale);

      drawWheel(ctx, ox + 8, oy + 28, scale);
      drawWheel(ctx, ox + 26, oy + 28, scale);

      drawPixel(ctx, ox + 2, oy + 18, 3, 2, skin.colors.decoration, scale);
      drawPixel(ctx, ox + 33, oy + 18, 3, 2, skin.colors.decoration, scale);

      drawPixel(ctx, ox + 18, oy + 2, 2, 3, skin.colors.frame, scale);
      drawPixel(ctx, ox + 16, oy, 6, 2, skin.colors.decoration, scale);

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skin]);

  return (
    <canvas
      ref={canvasRef}
      width={160}
      height={112}
      className="border-4 border-mine-brown-950 shadow-pixel-inset"
      style={{ imageRendering: 'pixelated', width: 200, height: 140 }}
    />
  );
}

function drawPixel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  scale: number
) {
  ctx.fillStyle = color;
  ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
}

function drawWheel(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  drawPixel(ctx, cx - 3, cy - 1, 7, 2, '#3D2914', scale);
  drawPixel(ctx, cx - 4, cy, 9, 1, '#2a1c0d', scale);
  drawPixel(ctx, cx - 2, cy - 3, 5, 2, '#3D2914', scale);
  drawPixel(ctx, cx - 2, cy + 1, 5, 2, '#3D2914', scale);
  drawPixel(ctx, cx - 1, cy - 4, 3, 1, '#2a1c0d', scale);
  drawPixel(ctx, cx - 1, cy + 3, 3, 1, '#2a1c0d', scale);
  drawPixel(ctx, cx - 1, cy - 1, 3, 2, '#6b5542', scale);
  drawPixel(ctx, cx, cy, 1, 1, '#8B7355', scale);
}
