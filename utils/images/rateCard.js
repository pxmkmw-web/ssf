const { createCanvas, drawProgressBar } = require('../canvasUtils');

function seededPercent(seed, max = 100) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash % (max + 1);
}

function renderRateCard({ label, value, maxValue, color, targetName }) {
  const W = 920, H = 300;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = color;
  ctx.font = '700 40px sans-serif';
  ctx.fillText(label.toUpperCase(), 130, 130);

  const pct = value / maxValue;
  const barX = 60, barY = 155, barW = W - 120, barH = 40;
  drawProgressBar(ctx, barX, barY, barW, barH, pct, { bg: '#e2e2e2', fill: color, radius: barH / 2 });

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(targetName, barX + barW / 2, barY + 26);
  ctx.textAlign = 'left';

  const bubbleX = barX + barW * pct;
  ctx.beginPath();
  ctx.arc(bubbleX, 90, 45, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(pct <= 1 ? String(value) : `${value}%`, bubbleX, 96);
  ctx.textAlign = 'left';

  return canvas.toBuffer('image/png');
}

module.exports = { renderRateCard, seededPercent };
