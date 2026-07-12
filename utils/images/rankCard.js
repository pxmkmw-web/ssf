const { createCanvas, drawProgressBar, drawCircleAvatar } = require('../canvasUtils');
const config = require('../../config');

async function renderRankCard({ username, tag, avatarURL, guildIconURL, guildName,
  textLevel, textXp, textXpNeeded, textRank,
  voiceLevel, voiceXp, voiceXpNeeded, voiceRank }) {
  const W = 900, H = 260;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#151322');
  grad.addColorStop(1, '#1c1830');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // guild icon avatar circle top-left
  await drawCircleAvatar(ctx, guildIconURL || avatarURL, 30, 30, 70);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '600 24px sans-serif';
  ctx.fillText(guildName || 'Server', 120, 55);
  ctx.fillStyle = '#9298a4';
  ctx.font = '400 15px sans-serif';
  ctx.fillText(`@${tag || username}`, 120, 80);

  drawBarSection(ctx, 40, 130, W - 80, 'TEXT', textLevel, textXp, textXpNeeded, textRank, '#6e5bf0');
  drawBarSection(ctx, 40, 205, W - 80, 'VOICE', voiceLevel, voiceXp, voiceXpNeeded, voiceRank, '#2ecc71');

  return canvas.toBuffer('image/png');
}

function drawBarSection(ctx, x, y, w, label, level, xp, xpNeeded, rank, color) {
  ctx.fillStyle = '#c7cad2';
  ctx.font = '600 13px sans-serif';
  ctx.fillText(label, x, y - 8);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 18px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`LVL ${level}`, x + w, y - 8);
  ctx.textAlign = 'left';

  drawProgressBar(ctx, x, y, w, 16, xp / Math.max(1, xpNeeded), { bg: '#2a2740', fill: color, radius: 8 });

  ctx.fillStyle = '#9298a4';
  ctx.font = '400 12px sans-serif';
  ctx.fillText(`Rank #${rank}`, x, y + 34);
  ctx.textAlign = 'right';
  ctx.fillText(`${xp} / ${xpNeeded} XP`, x + w, y + 34);
  ctx.textAlign = 'left';
}

module.exports = { renderRankCard };
