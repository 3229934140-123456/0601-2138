import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  content: string;
  align: 'left' | 'right';
  drawScene: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

const CHAPTERS: Chapter[] = [
  {
    id: 1,
    title: '第1章',
    subtitle: '平凡的老矿工',
    content:
      '在群山环抱的小镇边缘，有一位名叫老杰克的矿工。他经营着祖传三代的矿洞，日复一日，年复一年，在昏暗的矿道中挥舞着锄头。岁月在他脸上刻下了深深的皱纹，手上布满了厚厚的老茧。他挖出的矿石平凡无奇——只是些普通的铁矿和煤矿，仅够维持温饱。但老杰克从不抱怨，每当夕阳西下，他总会坐在矿洞口，抽着烟斗，望着远方的山峦，眼中闪烁着某种难以言说的期待。',
    align: 'right',
    drawScene: drawMinerScene,
  },
  {
    id: 2,
    title: '第2章',
    subtitle: '神秘的地图',
    content:
      '这天，杰克像往常一样深入矿道。突然，他的锄头碰到了一块异样的岩壁——它比周围的岩石更松软。杰克用力挖开，发现了一个尘封已久的铁盒。铁盒锈迹斑斑，锁已经腐朽。他轻轻撬开，里面躺着一卷泛黄的羊皮纸。杰克小心翼翼地展开，那是一张古老的矿洞地图！上面用红色墨水标注着一条蜿蜒曲折的路线，通往地心深处，而地图的尽头，画着一颗光芒四射的七彩宝石，旁边写着四个大字——"地心宝藏"。杰克的手颤抖了，这是他做梦都不敢想的奇遇！',
    align: 'left',
    drawScene: drawMapScene,
  },
  {
    id: 3,
    title: '第3章',
    subtitle: '改装矿车',
    content:
      '杰克一夜未眠。天刚亮，他便做出了决定——他要去寻找传说中的宝藏！他取出了积攒多年的积蓄，那是用布袋装着的、叮当作响的金币。他来到小镇上最好的铁匠铺，让铁匠给矿车加装了厚重的铁板装甲，足以抵御落石的撞击。他又购买了强力的磁铁护盾，能够吸附飞来的尖刺和碎片。最后，他给矿车换上了崭新的合金车轮，能在最崎岖的轨道上飞驰。改装完成的矿车威风凛凛，就像一位披挂上阵的战士。杰克拍了拍矿车，目光坚定："老伙计，接下来就看我们的了！"',
    align: 'right',
    drawScene: drawMinecartScene,
  },
  {
    id: 4,
    title: '第4章',
    subtitle: '危险的矿道',
    content:
      '矿车轰隆隆地驶入废弃的深层矿道。这里早已被遗忘了数十年，空气中弥漫着霉味和尘土。轨道两旁的岩壁上，裂缝中渗出水珠，滴答作响。突然，前方传来一阵巨响——塌方！巨大的岩石从头顶砸落，杰克猛拉操纵杆，矿车以惊人的速度擦着岩石冲过！紧接着，黑暗中传来尖锐的叫声，一群受惊的蝙蝠扑面而来，磁铁护盾嗡嗡作响，将它们一一弹开。轨道越来越陡，矿车的速度越来越快，前方出现了密密麻麻的尖刺陷阱！杰克咬紧牙关，紧握方向盘，在千钧一发之际左右闪避，一次次与死神擦肩而过。矿车如同一颗流星，在黑暗的矿道中划破夜空，勇往直前！',
    align: 'left',
    drawScene: drawTunnelScene,
  },
  {
    id: 5,
    title: '第5章',
    subtitle: '传说的宝石',
    content:
      '矿车终于停了下来。杰克跳下车，眼前的景象让他屏住了呼吸——这是一个巨大的地下洞穴，穹顶高耸，洞壁上镶嵌着无数闪烁的宝石！红色的红宝石如火焰般燃烧，蓝色的蓝宝石如海洋般深邃，绿色的祖母绿如森林般生机盎然，紫色的紫水晶如梦境般神秘，还有那传说中的七彩宝石，在洞顶最中央散发着彩虹般的光芒，将整个洞穴映照得如同童话世界。洞穴的地面上，散落着大大小小的金块和钻石，在光芒中熠熠生辉。杰克跪倒在地，泪水夺眶而出。他知道，这不仅仅是财富——这是他一生梦想的终点，也是他生命中最辉煌的时刻。',
    align: 'right',
    drawScene: drawGemScene,
  },
  {
    id: 6,
    title: '第6章',
    subtitle: '伟大的冒险',
    content:
      '当老杰克满载宝石凯旋而归时，整个小镇沸腾了！人们涌上街头，欢呼着将这位传奇的矿工高高抛起。消息传遍了群山，传遍了王国。杰克成为了名副其实的大富翁，但他并没有忘记那些帮助过他的人——他为小镇修建了学校和医院，帮助贫困的家庭，为每一位矿工兄弟改善了装备。然而，每当夜深人静时，杰克总会站在那座古老的矿洞口，手中紧握着那张泛黄的地图，望向更深的山峦。因为他知道，在这片广袤的大地之下，还有无数未被发现的秘密，还有更加壮丽的冒险，在等待着下一位勇敢的探险者……而你，是否已经做好准备，开启属于自己的伟大冒险？',
    align: 'left',
    drawScene: drawVictoryScene,
  },
];

function drawPixel(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
}

function drawMinerScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const px = Math.floor(Math.min(w, h) / 28);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  ctx.fillStyle = '#1a1108';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 60; i++) {
    const rx = (i * 37) % w;
    const ry = (i * 23) % h;
    const rs = (i % 3) + 1;
    drawPixel(ctx, rx, ry, rs, ['#8B7355', '#6b5542', '#523f34'][i % 3]);
  }

  for (let i = 0; i < 8; i++) {
    const tx = 40 + i * px * 2;
    drawPixel(ctx, tx, h - px * 6, px, '#6b5542');
    drawPixel(ctx, tx, h - px * 5, px, '#523f34');
  }

  const mx = cx - px * 3;
  const my = cy - px * 4;

  drawPixel(ctx, mx + px * 2, my, px, '#e5c142');
  drawPixel(ctx, mx + px * 3, my, px, '#e5c142');
  drawPixel(ctx, mx + px * 4, my, px, '#e5c142');
  drawPixel(ctx, mx + px * 1, my + px, px, '#e5c142');
  drawPixel(ctx, mx + px * 2, my + px, px, '#FFD700');
  drawPixel(ctx, mx + px * 3, my + px, px, '#FFD700');
  drawPixel(ctx, mx + px * 4, my + px, px, '#FFD700');
  drawPixel(ctx, mx + px * 5, my + px, px, '#e5c142');

  drawPixel(ctx, mx + px * 2, my + px * 2, px, '#F5C6A5');
  drawPixel(ctx, mx + px * 3, my + px * 2, px, '#F5C6A5');
  drawPixel(ctx, mx + px * 4, my + px * 2, px, '#F5C6A5');
  drawPixel(ctx, mx + px * 2, my + px * 3, px, '#F5C6A5');
  drawPixel(ctx, mx + px * 3, my + px * 3, px, '#D4A373');
  drawPixel(ctx, mx + px * 4, my + px * 3, px, '#F5C6A5');

  drawPixel(ctx, mx + px * 2, my + px * 2, px, '#1a1108');
  drawPixel(ctx, mx + px * 4, my + px * 2, px, '#1a1108');

  drawPixel(ctx, mx + px * 2, my + px * 4, px, '#523f34');
  drawPixel(ctx, mx + px * 3, my + px * 4, px, '#523f34');
  drawPixel(ctx, mx + px * 4, my + px * 4, px, '#523f34');
  drawPixel(ctx, mx + px * 1, my + px * 5, px, '#8B7355');
  drawPixel(ctx, mx + px * 2, my + px * 5, px, '#6b5542');
  drawPixel(ctx, mx + px * 3, my + px * 5, px, '#6b5542');
  drawPixel(ctx, mx + px * 4, my + px * 5, px, '#6b5542');
  drawPixel(ctx, mx + px * 5, my + px * 5, px, '#8B7355');

  drawPixel(ctx, mx + px * 2, my + px * 6, px, '#3D2914');
  drawPixel(ctx, mx + px * 3, my + px * 6, px, '#3D2914');
  drawPixel(ctx, mx + px * 4, my + px * 6, px, '#3D2914');
  drawPixel(ctx, mx + px * 2, my + px * 7, px, '#2a1c0d');
  drawPixel(ctx, mx + px * 4, my + px * 7, px, '#2a1c0d');

  const hx = mx + px * 7;
  drawPixel(ctx, hx, my + px * 2, px, '#8B7355');
  drawPixel(ctx, hx + px, my + px * 3, px, '#8B7355');
  drawPixel(ctx, hx + px * 2, my + px * 4, px, '#8B7355');
  drawPixel(ctx, hx + px * 3, my + px * 2, px, '#C0C0C0');
  drawPixel(ctx, hx + px * 4, my + px * 2, px, '#A9A9A9');
  drawPixel(ctx, hx + px * 3, my + px * 3, px, '#A9A9A9');
  drawPixel(ctx, hx + px * 4, my + px * 3, px, '#808080');
  drawPixel(ctx, hx + px * 3, my + px * 4, px, '#808080');
  drawPixel(ctx, hx + px * 4, my + px * 4, px, '#696969');

  for (let i = 0; i < 3; i++) {
    drawPixel(ctx, cx - px * 8 + i * px, h - px * 4, px, '#C9A227');
    drawPixel(ctx, cx + px * 7 - i * px, h - px * 5, px, '#C9A227');
  }

  drawPixel(ctx, cx - px * 10, h - px * 10, px * 2, '#FFD700');
  drawPixel(ctx, cx - px * 9, h - px * 11, px, '#FFFFFF');
}

function drawMapScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const px = Math.floor(Math.min(w, h) / 30);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  ctx.fillStyle = '#2a1c0d';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 40; i++) {
    const rx = (i * 41) % w;
    const ry = (i * 29) % h;
    drawPixel(ctx, rx, ry, 1 + (i % 2), '#3D2914');
  }

  const mapW = px * 18;
  const mapH = px * 14;
  const mapX = cx - Math.floor(mapW / 2);
  const mapY = cy - Math.floor(mapH / 2);

  for (let y = 0; y < mapH; y += px) {
    for (let x = 0; x < mapW; x += px) {
      const n = (x + y) % (px * 3);
      const c = n < px ? '#D2B48C' : n < px * 2 ? '#C4A574' : '#B8956A';
      drawPixel(ctx, mapX + x, mapY + y, px, c);
    }
  }

  for (let i = 0; i < 20; i++) {
    const ax = mapX + ((i * 13) % mapW);
    const ay = mapY + ((i * 17) % mapH);
    drawPixel(ctx, ax, ay, px / 2, '#8B7355');
  }

  drawPixel(ctx, mapX, mapY, px, '#8B4513');
  drawPixel(ctx, mapX + mapW - px, mapY, px, '#8B4513');
  drawPixel(ctx, mapX, mapY + mapH - px, px, '#8B4513');
  drawPixel(ctx, mapX + mapW - px, mapY + mapH - px, px, '#8B4513');

  const startX = mapX + px * 3;
  const startY = mapY + mapH - px * 3;
  drawPixel(ctx, startX, startY, px, '#FF4444');
  drawPixel(ctx, startX - px, startY, px, '#8B0000');
  drawPixel(ctx, startX + px, startY, px, '#8B0000');
  drawPixel(ctx, startX, startY - px, px, '#8B0000');
  drawPixel(ctx, startX, startY + px, px, '#8B0000');

  const gemX = mapX + mapW - px * 4;
  const gemY = mapY + px * 3;

  const colors = ['#FF0000', '#FF8C00', '#FFD700', '#00FF00', '#00CED1', '#1E90FF', '#9B59B6'];
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const gx = gemX + Math.floor(Math.cos(angle) * px * 1.5);
    const gy = gemY + Math.floor(Math.sin(angle) * px * 1.5);
    drawPixel(ctx, gx, gy, px / 2, colors[i]);
  }
  drawPixel(ctx, gemX, gemY, px * 1.5, '#FFFFFF');
  drawPixel(ctx, gemX - px / 2, gemY - px / 2, px, '#FFD700');

  const pathPoints = [
    [startX + px, startY - px],
    [startX + px * 2, startY - px * 2],
    [startX + px * 4, startY - px * 3],
    [startX + px * 5, startY - px * 5],
    [startX + px * 7, startY - px * 6],
    [startX + px * 9, startY - px * 5],
    [startX + px * 10, startY - px * 7],
    [startX + px * 12, startY - px * 8],
    [gemX - px, gemY + px],
  ];
  for (const [px1, py1] of pathPoints) {
    drawPixel(ctx, px1, py1, px / 1.5, '#C9A227');
    drawPixel(ctx, px1 + px / 3, py1, px / 3, '#e5c142');
  }

  drawPixel(ctx, mapX + px * 2, mapY + px, px, '#523f34');
  drawPixel(ctx, mapX + px * 3, mapY + px, px, '#523f34');
  drawPixel(ctx, mapX + px * 4, mapY + px, px, '#523f34');
  drawPixel(ctx, mapX + px * 2, mapY + px * 2, px, '#523f34');
  drawPixel(ctx, mapX + px * 4, mapY + px * 2, px, '#523f34');
}

function drawMinecartScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const px = Math.floor(Math.min(w, h) / 28);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  ctx.fillStyle = '#1a1108';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 50; i++) {
    const rx = (i * 31) % w;
    const ry = (i * 19) % h;
    drawPixel(ctx, rx, ry, 1 + (i % 3), '#3D2914');
  }

  for (let i = 0; i < 25; i++) {
    const tx = i * px * 1.5;
    drawPixel(ctx, tx, h - px * 3, px, '#6b5542');
    drawPixel(ctx, tx, h - px * 2, px, '#523f34');
    drawPixel(ctx, tx, h - px, px, '#3D2914');
  }

  const cartX = cx - px * 7;
  const cartY = cy - px * 2;

  drawPixel(ctx, cartX, cartY + px * 4, px, '#808080');
  drawPixel(ctx, cartX + px, cartY + px * 4, px, '#696969');
  drawPixel(ctx, cartX + px * 2, cartY + px * 4, px, '#A9A9A9');
  drawPixel(ctx, cartX + px * 3, cartY + px * 4, px, '#808080');
  drawPixel(ctx, cartX + px * 4, cartY + px * 4, px, '#696969');
  drawPixel(ctx, cartX + px * 5, cartY + px * 4, px, '#A9A9A9');
  drawPixel(ctx, cartX + px * 6, cartY + px * 4, px, '#808080');
  drawPixel(ctx, cartX + px * 7, cartY + px * 4, px, '#696969');
  drawPixel(ctx, cartX + px * 8, cartY + px * 4, px, '#A9A9A9');
  drawPixel(ctx, cartX + px * 9, cartY + px * 4, px, '#808080');

  drawPixel(ctx, cartX + px * 2, cartY + px * 5, px, '#C0C0C0');
  drawPixel(ctx, cartX + px * 3, cartY + px * 5, px, '#808080');
  drawPixel(ctx, cartX + px * 2, cartY + px * 6, px, '#808080');
  drawPixel(ctx, cartX + px * 3, cartY + px * 6, px, '#696969');

  drawPixel(ctx, cartX + px * 7, cartY + px * 5, px, '#C0C0C0');
  drawPixel(ctx, cartX + px * 8, cartY + px * 5, px, '#808080');
  drawPixel(ctx, cartX + px * 7, cartY + px * 6, px, '#808080');
  drawPixel(ctx, cartX + px * 8, cartY + px * 6, px, '#696969');

  drawPixel(ctx, cartX + px, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 2, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 3, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 4, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 5, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 6, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 7, cartY + px, px, '#FF4444');
  drawPixel(ctx, cartX + px * 8, cartY + px, px, '#FF4444');

  for (let y = px * 2; y <= px * 3; y += px) {
    for (let x = px; x <= px * 8; x += px) {
      drawPixel(ctx, cartX + x, cartY + y, px, '#CC0000');
    }
  }

  drawPixel(ctx, cartX, cartY + px * 2, px, '#FFD700');
  drawPixel(ctx, cartX, cartY + px * 3, px, '#FFD700');
  drawPixel(ctx, cartX + px * 9, cartY + px * 2, px, '#FFD700');
  drawPixel(ctx, cartX + px * 9, cartY + px * 3, px, '#FFD700');

  drawPixel(ctx, cartX + px * 4, cartY, px, '#e5c142');
  drawPixel(ctx, cartX + px * 5, cartY, px, '#e5c142');
  drawPixel(ctx, cartX + px * 4, cartY - px, px, '#F5C6A5');
  drawPixel(ctx, cartX + px * 5, cartY - px, px, '#F5C6A5');
  drawPixel(ctx, cartX + px * 4, cartY - px, px / 2, '#1a1108');
  drawPixel(ctx, cartX + px * 5 + px / 2, cartY - px, px / 2, '#1a1108');

  const shieldX = cartX + px * 9 + px;
  const shieldY = cartY + px * 2;
  drawPixel(ctx, shieldX, shieldY, px, '#00CED1');
  drawPixel(ctx, shieldX + px, shieldY - px, px, '#00CED1');
  drawPixel(ctx, shieldX + px, shieldY + px, px, '#00CED1');
  drawPixel(ctx, shieldX + px * 2, shieldY, px, '#00CED1');
  drawPixel(ctx, shieldX + px, shieldY, px, '#E0FFFF');

  const sparks = [[20, -60], [30, -40], [50, -50], [10, -30], [40, -70]];
  for (const [sx, sy] of sparks) {
    drawPixel(ctx, cartX - sx, cartY + sy, px / 2, '#FFD700');
    drawPixel(ctx, cartX - sx + px / 2, cartY + sy + px / 2, px / 3, '#FF6600');
  }
}

function drawTunnelScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const px = Math.floor(Math.min(w, h) / 30);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  ctx.fillStyle = '#0a0604';
  ctx.fillRect(0, 0, w, h);

  const tunnelColors = ['#3D2914', '#2a1c0d', '#1a1108'];
  for (let layer = 0; layer < 3; layer++) {
    const shrink = layer * 6 * px;
    const col = tunnelColors[layer];
    for (let y = 0; y < h; y += px) {
      const perspective = Math.abs(cy - y) / cy;
      const widthOffset = shrink * perspective;
      for (let x = 0; x < w; x += px) {
        if (x < widthOffset || x > w - widthOffset) {
          drawPixel(ctx, x, y, px, col);
        }
      }
    }
  }

  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const beamY = h * (0.1 + t * 0.8);
    const widthScale = 1 - Math.abs(0.5 - t) * 1.5;
    const beamW = Math.floor(px * 2 * widthScale);
    const beamLeft = cx - Math.floor((w * 0.35) * widthScale);
    const beamRight = cx + Math.floor((w * 0.35) * widthScale) - beamW;

    for (let x = beamLeft; x < beamLeft + beamW; x += px / 2) {
      drawPixel(ctx, x, beamY, px / 2, '#523f34');
    }
    for (let x = beamRight; x < beamRight + beamW; x += px / 2) {
      drawPixel(ctx, x, beamY, px / 2, '#523f34');
    }
    for (let x = beamLeft + beamW; x < beamRight; x += px / 2) {
      drawPixel(ctx, x, beamY, px / 4, '#6b5542');
    }
  }

  for (let i = 0; i < 30; i++) {
    const speed = (i % 5) + 3;
    const sx = cx + ((i * 17) % (w / 2)) - w / 4;
    const sy = (i * 37) % h;
    const ssize = (i % 3) + 1;
    ctx.globalAlpha = 0.3 + (i % 5) * 0.1;
    drawPixel(ctx, sx, sy, ssize, ['#C0C0C0', '#A9A9A9', '#FFFFFF'][i % 3]);
  }
  ctx.globalAlpha = 1;

  const spikes = [
    [w * 0.2, h - px * 6],
    [w * 0.25, h - px * 7],
    [w * 0.75, h - px * 6],
    [w * 0.8, h - px * 7],
    [w * 0.85, h - px * 5],
  ];
  for (const [sx, sy] of spikes) {
    for (let i = 0; i < 3; i++) {
      drawPixel(ctx, sx + i * px, sy + px * 2, px, '#696969');
      drawPixel(ctx, sx + i * px, sy + px, px, '#808080');
      drawPixel(ctx, sx + i * px, sy, px, '#C0C0C0');
      drawPixel(ctx, sx + i * px + px / 2, sy - px / 2, px / 2, '#E8E8E8');
    }
  }

  const cartX = cx - px * 4;
  const cartY = h - px * 10;
  const cartOffsetX = Math.sin(Date.now() / 100) * px;

  for (let y = px * 2; y <= px * 4; y += px) {
    for (let x = px; x <= px * 6; x += px) {
      drawPixel(ctx, cartX + cartOffsetX + x, cartY + y, px, '#FF4444');
    }
  }
  drawPixel(ctx, cartX + cartOffsetX + px * 2, cartY + px * 5, px * 2, '#2a1c0d');
  drawPixel(ctx, cartX + cartOffsetX + px * 5, cartY + px * 5, px * 2, '#2a1c0d');

  const batColors = ['#2a1c0d', '#1a1108', '#3D2914'];
  const bats = [[w * 0.3, h * 0.2], [w * 0.7, h * 0.25], [w * 0.5, h * 0.15], [w * 0.2, h * 0.3]];
  for (let bi = 0; bi < bats.length; bi++) {
    const [bx, by] = bats[bi];
    const flap = Math.sin(Date.now() / 80 + bi) > 0 ? 1 : -1;
    const c = batColors[bi % 3];
    drawPixel(ctx, bx, by, px, c);
    drawPixel(ctx, bx - px, by + flap * px, px, c);
    drawPixel(ctx, bx + px, by + flap * px, px, c);
    drawPixel(ctx, bx - px * 2, by + flap * px * 2, px / 1.5, c);
    drawPixel(ctx, bx + px * 2, by + flap * px * 2, px / 1.5, c);
    drawPixel(ctx, bx - px / 2, by, px / 3, '#FF0000');
    drawPixel(ctx, bx + px / 2, by, px / 3, '#FF0000');
  }

  for (let i = 0; i < 8; i++) {
    const fx = cx + (i - 4) * px * 2;
    const fy = cy + Math.sin(i + Date.now() / 150) * px;
    drawPixel(ctx, fx, fy, px / 2, i % 2 ? '#FF6600' : '#FFD700');
    drawPixel(ctx, fx - px / 2, fy + px / 2, px / 3, '#FF3300');
  }
}

function drawGemScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const px = Math.floor(Math.min(w, h) / 28);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) / 1.2);
  bgGrad.addColorStop(0, '#2a1c0d');
  bgGrad.addColorStop(1, '#0a0604');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  for (let side = 0; side < 2; side++) {
    const startX = side === 0 ? 0 : w - px * 6;
    for (let y = 0; y < h; y += px) {
      for (let x = 0; x < px * 6; x += px) {
        const shade = (x + y) % (px * 2) < px ? '#3D2914' : '#2a1c0d';
        drawPixel(ctx, startX + x, y, px, shade);
      }
    }
  }

  const gemPositions = [
    { x: w * 0.15, y: h * 0.25, c: '#FF0000', size: 1.5 },
    { x: w * 0.12, y: h * 0.5, c: '#1E90FF', size: 1.2 },
    { x: w * 0.18, y: h * 0.75, c: '#50C878', size: 1.4 },
    { x: w * 0.85, y: h * 0.3, c: '#9B59B6', size: 1.3 },
    { x: w * 0.88, y: h * 0.6, c: '#00CED1', size: 1.5 },
    { x: w * 0.82, y: h * 0.85, c: '#E0115F', size: 1.2 },
  ];

  for (const g of gemPositions) {
    const s = px * g.size;
    const t = Date.now() / 500 + g.x;
    const glow = 0.3 + Math.sin(t) * 0.2;
    ctx.globalAlpha = glow;
    ctx.fillStyle = g.c;
    ctx.fillRect(g.x - s * 2, g.y - s * 2, s * 4, s * 4);
    ctx.globalAlpha = 1;

    drawPixel(ctx, g.x, g.y - s, s, g.c);
    drawPixel(ctx, g.x - s, g.y, s, g.c);
    drawPixel(ctx, g.x, g.y, s, '#FFFFFF');
    drawPixel(ctx, g.x + s, g.y, s, g.c);
    drawPixel(ctx, g.x, g.y + s, s, g.c);
    drawPixel(ctx, g.x - s / 2, g.y - s / 2, s / 2, '#FFFFFF');
  }

  for (let i = 0; i < 25; i++) {
    const bx = px * 5 + (i * 23) % (w - px * 10);
    const by = h - px * 2 - ((i * 17) % (px * 3));
    const size = ((i % 3) + 1) * px / 2;
    const shade = i % 3;
    drawPixel(ctx, bx, by, size, ['#FFD700', '#C9A227', '#B8860B'][shade]);
    if (shade === 0) {
      drawPixel(ctx, bx + size / 4, by + size / 4, size / 2, '#FFFF99');
    }
  }

  const mainGemX = cx;
  const mainGemY = cy - px * 3;
  const mainSize = px * 2.5;
  const rainbow = ['#FF0000', '#FF8C00', '#FFD700', '#00FF00', '#00CED1', '#1E90FF', '#9B59B6'];

  for (let r = 0; r < 8; r++) {
    const pulse = Math.sin(Date.now() / 300 + r) * 0.5 + 0.5;
    ctx.globalAlpha = 0.08 + pulse * 0.08;
    ctx.fillStyle = rainbow[r % 7];
    const radius = mainSize * (2 + r * 0.7);
    ctx.fillRect(mainGemX - radius, mainGemY - radius, radius * 2, radius * 2);
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + Date.now() / 1000;
    const dist = mainSize * 1.3;
    const gx = mainGemX + Math.cos(angle) * dist;
    const gy = mainGemY + Math.sin(angle) * dist;
    drawPixel(ctx, gx - px / 2, gy - px / 2, px, rainbow[i]);
  }

  drawPixel(ctx, mainGemX, mainGemY - mainSize, mainSize, '#FFFFFF');
  drawPixel(ctx, mainGemX - mainSize, mainGemY, mainSize, '#FF0000');
  drawPixel(ctx, mainGemX - mainSize / 2, mainGemY - mainSize / 2, mainSize, '#FFD700');
  drawPixel(ctx, mainGemX + mainSize / 2, mainGemY - mainSize / 2, mainSize, '#00FF00');
  drawPixel(ctx, mainGemX, mainGemY, mainSize, '#FFFFFF');
  drawPixel(ctx, mainGemX - mainSize / 2, mainGemY + mainSize / 2, mainSize, '#00CED1');
  drawPixel(ctx, mainGemX + mainSize / 2, mainGemY + mainSize / 2, mainSize, '#9B59B6');
  drawPixel(ctx, mainGemX + mainSize, mainGemY, mainSize, '#1E90FF');
  drawPixel(ctx, mainGemX, mainGemY + mainSize, mainSize, '#E0115F');

  for (let i = 0; i < 15; i++) {
    const tx = px * 5 + (i * 37) % (w - px * 10);
    const ty = px * 3 + (i * 29) % (h / 2);
    const twinkle = Math.sin(Date.now() / 200 + i) > 0.5;
    if (twinkle) {
      drawPixel(ctx, tx, ty, px / 2, '#FFFFFF');
      drawPixel(ctx, tx + px / 2, ty + px / 2, px / 3, '#FFFF99');
    }
  }
}

function drawVictoryScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const px = Math.floor(Math.min(w, h) / 30);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#FF8C00');
  skyGrad.addColorStop(0.3, '#FF6347');
  skyGrad.addColorStop(0.6, '#FFD700');
  skyGrad.addColorStop(1, '#FFA500');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  const sunX = w * 0.8;
  const sunY = h * 0.2;
  for (let r = 5; r > 0; r--) {
    ctx.globalAlpha = 0.1 * r;
    ctx.fillStyle = '#FFFF99';
    const size = px * r * 2;
    ctx.fillRect(sunX - size, sunY - size, size * 2, size * 2);
  }
  ctx.globalAlpha = 1;
  for (let y = -3; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) {
      if (x * x + y * y <= 9) {
        drawPixel(ctx, sunX + x * px, sunY + y * px, px, x * x + y * y <= 4 ? '#FFFF00' : '#FFD700');
      }
    }
  }

  for (let i = 0; i < 5; i++) {
    const cx2 = w * (0.15 + i * 0.18);
    const cy2 = h * (0.1 + (i % 2) * 0.05);
    const cloud = [[0,0],[1,0],[2,0],[3,0],[4,0],[-1,1],[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[0,2],[1,2],[2,2],[3,2]];
    for (const [dx, dy] of cloud) {
      drawPixel(ctx, cx2 + dx * px, cy2 + dy * px, px, '#FFFFFF');
    }
  }

  const mountainColors = ['#8B7355', '#6b5542', '#523f34'];
  for (let m = 0; m < 3; m++) {
    const mh = h * (0.35 + m * 0.05);
    const mw = w / 3;
    const mx = mw * m - mw / 4;
    for (let y = 0; y < mh; y += px) {
      const widthRatio = 1 - y / mh;
      const rowW = Math.floor(mw * widthRatio);
      for (let x = 0; x < rowW; x += px) {
        drawPixel(ctx, mx + (mw - rowW) / 2 + x, h - mh + y, px, mountainColors[m]);
      }
    }
    const snowH = Math.floor(mh * 0.15);
    for (let y = 0; y < snowH; y += px) {
      const widthRatio = 1 - y / mh;
      const rowW = Math.floor(mw * widthRatio);
      for (let x = 0; x < rowW; x += px) {
        drawPixel(ctx, mx + (mw - rowW) / 2 + x, h - mh + y, px, '#FFFFFF');
      }
    }
  }

  for (let x = 0; x < w; x += px) {
    const grassY = h - px * 4;
    drawPixel(ctx, x, grassY, px, '#228B22');
    drawPixel(ctx, x, grassY + px, px, '#1e7b1e');
    drawPixel(ctx, x, grassY + px * 2, px, '#523f34');
    drawPixel(ctx, x, grassY + px * 3, px, '#3D2914');
  }
  for (let i = 0; i < 30; i++) {
    const gx = (i * 41) % w;
    drawPixel(ctx, gx, h - px * 5, px / 2, '#32CD32');
    drawPixel(ctx, gx + px / 3, h - px * 5 - px / 2, px / 3, '#32CD32');
  }

  const townsfolk = [
    { x: w * 0.15, color: '#87CEEB', flag: '#FF0000' },
    { x: w * 0.25, color: '#FF69B4', flag: '#FFFFFF' },
    { x: w * 0.35, color: '#98FB98', flag: '#0000FF' },
    { x: w * 0.65, color: '#DDA0DD', flag: '#FF0000' },
    { x: w * 0.75, color: '#F0E68C', flag: '#00FF00' },
    { x: w * 0.85, color: '#87CEEB', flag: '#FFD700' },
  ];
  for (const tf of townsfolk) {
    const ty = h - px * 7;
    drawPixel(ctx, tf.x, ty - px, px, '#F5C6A5');
    drawPixel(ctx, tf.x - px / 2, ty - px, px / 2, '#1a1108');
    drawPixel(ctx, tf.x + px / 2, ty - px, px / 2, '#1a1108');
    drawPixel(ctx, tf.x - px / 2, ty, px * 1.5, tf.color);
    drawPixel(ctx, tf.x - px / 2, ty + px * 1.5, px / 2, '#2a1c0d');
    drawPixel(ctx, tf.x + px / 2, ty + px * 1.5, px / 2, '#2a1c0d');

    drawPixel(ctx, tf.x + px, ty - px * 3, px / 2, '#8B4513');
    for (let k = 0; k < 4; k++) {
      drawPixel(ctx, tf.x + px, ty - px * 3 + k * px / 2, px / 3, '#8B4513');
    }
    drawPixel(ctx, tf.x + px + px / 2, ty - px * 3, px, tf.flag);
    drawPixel(ctx, tf.x + px + px / 2, ty - px * 3 - px / 2, px / 2, tf.flag);
  }

  const heroX = cx;
  const heroY = h - px * 9;
  const float = Math.sin(Date.now() / 300) * px / 2;

  for (let r = 4; r > 0; r--) {
    ctx.globalAlpha = 0.08 * r;
    ctx.fillStyle = '#FFD700';
    const rs = px * r * 2.5;
    ctx.fillRect(heroX - rs, heroY - rs + float, rs * 2, rs * 2);
  }
  ctx.globalAlpha = 1;

  drawPixel(ctx, heroX - px, heroY - px * 3 + float, px, '#FFD700');
  drawPixel(ctx, heroX, heroY - px * 3 + float, px, '#FFD700');
  drawPixel(ctx, heroX + px, heroY - px * 3 + float, px, '#FFD700');
  drawPixel(ctx, heroX - px * 2, heroY - px * 2 + float, px, '#FFD700');
  drawPixel(ctx, heroX + px * 2, heroY - px * 2 + float, px, '#FFD700');
  drawPixel(ctx, heroX - px * 2, heroY - px * 1.5 + float, px / 2, '#FF0000');
  drawPixel(ctx, heroX + px * 2, heroY - px * 1.5 + float, px / 2, '#FF0000');

  drawPixel(ctx, heroX - px, heroY - px * 2 + float, px, '#F5C6A5');
  drawPixel(ctx, heroX, heroY - px * 2 + float, px, '#F5C6A5');
  drawPixel(ctx, heroX + px, heroY - px * 2 + float, px, '#F5C6A5');
  drawPixel(ctx, heroX - px, heroY - px + float, px, '#F5C6A5');
  drawPixel(ctx, heroX, heroY - px + float, px, '#D4A373');
  drawPixel(ctx, heroX + px, heroY - px + float, px, '#F5C6A5');
  drawPixel(ctx, heroX - px, heroY - px * 2 + float, px / 2, '#1a1108');
  drawPixel(ctx, heroX + px, heroY - px * 2 + float, px / 2, '#1a1108');
  drawPixel(ctx, heroX - px / 2, heroY - px + float, px, '#FFFFFF');
  drawPixel(ctx, heroX + px / 2, heroY - px + float, px, '#FFFFFF');

  drawPixel(ctx, heroX - px * 1.5, heroY + float, px * 3, '#8B0000');
  drawPixel(ctx, heroX - px * 2, heroY + px + float, px * 4, '#B22222');
  drawPixel(ctx, heroX - px * 1.5, heroY + px * 2 + float, px * 3, '#8B0000');
  drawPixel(ctx, heroX - px * 0.5, heroY + px * 0.5 + float, px, '#FFD700');
  drawPixel(ctx, heroX, heroY + px + float, px, '#FFD700');

  drawPixel(ctx, heroX - px * 1.5, heroY + px * 2.5 + float, px, '#2a1c0d');
  drawPixel(ctx, heroX + px * 0.5, heroY + px * 2.5 + float, px, '#2a1c0d');
  drawPixel(ctx, heroX - px * 1.5, heroY + px * 3.5 + float, px, '#1a1108');
  drawPixel(ctx, heroX + px * 0.5, heroY + px * 3.5 + float, px, '#1a1108');

  drawPixel(ctx, heroX + px * 2, heroY - px + float, px * 1.5, '#00CED1');
  drawPixel(ctx, heroX + px * 2.5, heroY - px * 1.5 + float, px, '#1E90FF');
  drawPixel(ctx, heroX + px * 3, heroY + px + float, px * 1.5, '#FF0000');
  drawPixel(ctx, heroX + px * 3.5, heroY + px * 0.5 + float, px, '#E0115F');

  const confettiColors = ['#FF0000', '#FFD700', '#00FF00', '#1E90FF', '#9B59B6', '#FF69B4'];
  for (let i = 0; i < 50; i++) {
    const cx3 = (i * 53) % w;
    const cy3 = ((i * 31 + Date.now() / 5) % (h * 0.6));
    drawPixel(ctx, cx3, cy3, px / 2, confettiColors[i % confettiColors.length]);
  }
}

export default function StoryView() {
  const navigate = useNavigate();
  const [currentChapter, setCurrentChapter] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const animRefs = useRef<number[]>([]);
  const typeIntervalRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chapter = CHAPTERS[currentChapter];
    setDisplayedText('');
    setIsTyping(true);

    if (typeIntervalRef.current) {
      clearInterval(typeIntervalRef.current);
    }

    let index = 0;
    typeIntervalRef.current = window.setInterval(() => {
      if (index < chapter.content.length) {
        setDisplayedText(chapter.content.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        if (typeIntervalRef.current) {
          clearInterval(typeIntervalRef.current);
        }
      }
    }, 30);

    return () => {
      if (typeIntervalRef.current) {
        clearInterval(typeIntervalRef.current);
      }
    };
  }, [currentChapter]);

  useEffect(() => {
    canvasRefs.current.forEach((canvas, idx) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const draw = () => {
        const w = canvas.width;
        const h = canvas.height;
        ctx.imageSmoothingEnabled = false;
        CHAPTERS[idx].drawScene(ctx, w, h);
        animRefs.current[idx] = requestAnimationFrame(draw);
      };

      animRefs.current[idx] = requestAnimationFrame(draw);
    });

    return () => {
      animRefs.current.forEach((id) => cancelAnimationFrame(id));
    };
  }, []);

  const handleNext = () => {
    if (isTyping) {
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
      setDisplayedText(CHAPTERS[currentChapter].content);
      setIsTyping(false);
      return;
    }

    if (currentChapter < CHAPTERS.length - 1) {
      setCurrentChapter(currentChapter + 1);
      setTimeout(() => {
        const chapterEl = document.getElementById(`chapter-${currentChapter + 1}`);
        chapterEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  };

  const handleBack = () => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    navigate('/');
  };

  const handleStart = () => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    navigate('/levels');
  };

  const chapter = CHAPTERS[currentChapter];

  return (
    <div className="relative w-full h-full bg-cave-pattern overflow-hidden">
      <div className="scanline-overlay" />
      <div className="crt-vignette" />

      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-8 py-5 bg-mine-brown-900/80 border-b-4 border-mine-brown-950 backdrop-blur-sm">
        <button
          onClick={handleBack}
          className="pixel-btn flex items-center gap-2 !py-3 !px-5 hover:scale-[1.02] transition-transform"
        >
          <span className="text-lg">◀</span>
          <span className="text-[10px]">返回</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-3xl animate-blink select-none">📜</span>
          <h1
            className="title-pixel text-lg md:text-xl lg:text-2xl tracking-wider"
            style={{
              textShadow:
                '0 0 10px rgba(229, 193, 66, 0.8), 0 0 20px rgba(229, 193, 66, 0.5), 2px 2px 0px rgba(0,0,0,0.9)',
            }}
          >
            像素剧情 · 矿洞传说
          </h1>
          <span className="text-3xl animate-blink select-none">⛏️</span>
        </div>

        <div className="flex items-center gap-2">
          {CHAPTERS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentChapter(idx)}
              className={`w-4 h-4 border-2 transition-all ${
                idx === currentChapter
                  ? 'bg-mine-gold-400 border-mine-gold-600 shadow-pixel-sm animate-glow'
                  : idx < currentChapter
                  ? 'bg-mine-gem-green border-mine-brown-800'
                  : 'bg-mine-brown-700 border-mine-brown-900 hover:bg-mine-brown-600'
              }`}
            />
          ))}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="absolute inset-0 overflow-y-auto pt-24 pb-40 px-4 md:px-12 lg:px-24"
      >
        <div className="max-w-6xl mx-auto flex flex-col gap-8">
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === currentChapter;
            return (
              <div
                key={ch.id}
                id={`chapter-${idx}`}
                className={`pixel-panel transition-all duration-500 ${
                  isActive ? 'border-mine-gold-500 shadow-pixel-gold scale-[1.01]' : 'opacity-60'
                }`}
                style={{
                  animation: isActive ? 'pixelEnter 0.5s ease-out' : 'none',
                }}
              >
                <div className="mb-6 pb-4 border-b-4 border-mine-brown-600 flex items-center justify-between">
                  <div className="flex items-baseline gap-4">
                    <span
                      className="title-pixel text-3xl md:text-4xl"
                      style={{
                        color: '#e5c142',
                        textShadow:
                          '0 0 15px rgba(229, 193, 66, 0.7), 3px 3px 0px rgba(0,0,0,0.8)',
                      }}
                    >
                      {ch.title}
                    </span>
                    <span
                      className="title-pixel text-xl md:text-2xl"
                      style={{
                        color: '#FFD700',
                        textShadow:
                          '0 0 12px rgba(255, 215, 0, 0.6), 2px 2px 0px rgba(0,0,0,0.8)',
                      }}
                    >
                      《{ch.subtitle}》
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-3 h-3 border border-mine-brown-900 ${
                          i < (isActive && displayedText.length ? Math.ceil((displayedText.length / ch.content.length) * 6) : isActive ? 0 : idx > i ? 6 : 0)
                            ? 'bg-mine-gold-400'
                            : 'bg-mine-brown-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div
                  className={`flex flex-col gap-6 ${
                    ch.align === 'right' ? 'md:flex-row-reverse' : 'md:flex-row'
                  }`}
                >
                  <div className="flex-1 flex items-center justify-center">
                    <div className="relative w-full max-w-md aspect-[4/3] border-4 border-mine-brown-950 shadow-pixel overflow-hidden bg-mine-brown-900">
                      <div className="absolute inset-0 border-2 border-mine-brown-600 pointer-events-none m-1" />
                      <canvas
                        ref={(el) => {
                          canvasRefs.current[idx] = el;
                        }}
                        width={320}
                        height={240}
                        className="w-full h-full"
                        style={{ imageRendering: 'pixelated' }}
                      />
                      {!isActive && (
                        <div className="absolute inset-0 bg-mine-brown-900/70 flex items-center justify-center">
                          <span className="title-pixel text-sm text-mine-brown-400">
                            {idx < currentChapter ? '✓ 已读' : '🔒 未解锁'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div
                      className="relative bg-mine-brown-900 border-4 border-mine-brown-950 p-5 shadow-pixel-sm min-h-[200px]"
                    >
                      <div className="absolute -top-2 -left-2 w-4 h-4 border-t-4 border-l-4 border-mine-gold-500" />
                      <div className="absolute -top-2 -right-2 w-4 h-4 border-t-4 border-r-4 border-mine-gold-500" />
                      <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-4 border-l-4 border-mine-gold-500" />
                      <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-4 border-r-4 border-mine-gold-500" />

                      <p className="font-pixel text-xs md:text-sm leading-loose text-mine-brown-100 whitespace-pre-wrap">
                        {idx === currentChapter ? (
                          <>
                            {displayedText}
                            {isTyping && (
                              <span className="inline-block w-3 h-5 ml-1 bg-mine-gold-400 animate-blink align-middle" />
                            )}
                          </>
                        ) : (
                          <span className="text-mine-brown-400">
                            {idx < currentChapter
                              ? ch.content.slice(0, 50) + '...（点击章节标题可重新阅读）'
                              : '................'}
                          </span>
                        )}
                      </p>
                    </div>

                    {isActive && (
                      <div className="flex justify-end mt-4">
                        {currentChapter < CHAPTERS.length - 1 ? (
                          <button
                            onClick={handleNext}
                            className="pixel-btn-primary flex items-center gap-3 !py-4 !px-6 hover:scale-105 transition-transform animate-pulse"
                          >
                            <span className="text-xs">
                              {isTyping ? '跳过动画' : '继续下一章'}
                            </span>
                            <span className="text-xl">▶</span>
                          </button>
                        ) : (
                          <button
                            onClick={handleNext}
                            className="pixel-btn-primary flex items-center gap-3 !py-4 !px-6 hover:scale-105 transition-transform"
                          >
                            <span className="text-xs">
                              {isTyping ? '跳过动画' : '✓ 完成阅读'}
                            </span>
                            <span className="text-xl">🏆</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-30 bg-mine-brown-900/90 border-t-4 border-mine-brown-950 backdrop-blur-sm px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={handleBack}
            className="pixel-btn flex items-center gap-3 !py-4 !px-6 hover:scale-[1.02] transition-transform"
          >
            <span className="text-xl">🏠</span>
            <span className="text-xs">返回主菜单</span>
          </button>

          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 mb-1">
              {CHAPTERS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 w-12 transition-all ${
                    idx < currentChapter
                      ? 'bg-mine-gem-green'
                      : idx === currentChapter
                      ? 'bg-mine-gold-500 animate-glow'
                      : 'bg-mine-brown-700'
                  }`}
                />
              ))}
            </div>
            <span className="font-pixel text-[10px] text-mine-brown-400 pixel-text-shadow">
              第 {currentChapter + 1} / {CHAPTERS.length} 章 · {chapter.subtitle}
            </span>
          </div>

          <button
            onClick={handleStart}
            className="pixel-btn-primary flex items-center gap-3 !py-4 !px-6 hover:scale-[1.02] transition-transform animate-glow"
            style={{
              boxShadow:
                '0 0 20px rgba(201, 162, 39, 0.6), 4px 4px 0px rgba(0,0,0,0.5)',
            }}
          >
            <span className="text-xs">开启冒险</span>
            <span className="text-xl">🎮</span>
          </button>
        </div>
      </div>
    </div>
  );
}
