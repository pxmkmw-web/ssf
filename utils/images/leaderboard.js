const { createCanvas, roundRect, drawCircleAvatar } = require('../canvasUtils');

const MEDALS = ['#ffd54f', '#c7c7c7', '#c07a3e'];

async function renderMoneyLeaderboard(entries, { title = 'MONEY TOP', subtitle = 'Wealthiest users', you } = {}) {
  return renderLeaderboardCard({
    title,
    subtitle,
    sections: [{ label: null, entries: entries.map((e) => ({ ...e, valueText: `$${formatMoney(e.value)}` })) }],
    you: you ? { ...you, valueText: `$${formatMoney(you.value)}` } : null,
  });
}

async function renderLevelLeaderboard({ textEntries, voiceEntries }) {
  return renderLeaderboardCard({
    title: 'LEADERBOARD',
    subtitle: 'All-Time · Text & Voice',
    sections: [
      { label: 'TEXT LEADERBOARD', entries: textEntries.map((e) => ({ ...e, valueText: `Lvl ${e.value}` })) },
      { label: 'VOICE LEADERBOARD', entries: voiceEntries.map((e) => ({ ...e, valueText: `Lvl ${e.value}` })) },
    ],
  });
}

async function renderLeaderboardCard({ title, subtitle, sections, you }) {
  const W = 620;
  let rowCount = sections.reduce((sum, s) => sum + s.entries.length + (s.label ? 1 : 0), 0);
  const H = 170 + rowCount * 46 + (you ? 70 : 20);

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#2a1240');
  bgGrad.addColorStop(1, '#160a24');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // gold border
  roundRect(ctx, 12, 12, W - 24, H - 24, 20);
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // title pill
  const pillW = 220, pillH = 40;
  const pillX = W / 2 - pillW / 2;
  roundRect(ctx, pillX, 40, pillW, pillH, 20);
  const pillGrad = ctx.createLinearGradient(pillX, 0, pillX + pillW, 0);
  pillGrad.addColorStop(0, '#e0428e');
  pillGrad.addColorStop(1, '#f0668f');
  ctx.fillStyle = pillGrad;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, 65);

  ctx.fillStyle = '#b7a8c9';
  ctx.font = '400 12px sans-serif';
  ctx.fillText(subtitle, W / 2, 100);
  ctx.textAlign = 'left';

  let y = 130;
  for (const section of sections) {
    if (section.label) {
      ctx.fillStyle = '#8f80a8';
      ctx.font = '600 11px sans-serif';
      ctx.fillText(section.label, 40, y);
      y += 22;
    }
    for (let i = 0; i < section.entries.length; i++) {
      await drawRow(ctx, 40, y, W - 80, i + 1, section.entries[i]);
      y += 46;
    }
    y += 10;
  }

  if (you) {
    ctx.strokeStyle = '#3a2d55';
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(W - 40, y);
    ctx.stroke();
    y += 20;
    ctx.fillStyle = '#8f80a8';
    ctx.font = '600 11px sans-serif';
    ctx.fillText('YOUR RANKING', 40, y);
    y += 24;
    roundRect(ctx, 40, y - 18, W - 80, 44, 10);
    ctx.fillStyle = '#241a38';
    ctx.fill();
    await drawRow(ctx, 40, y, W - 80, you.rank, you, true);
  }

  return canvas.toBuffer('image/png');
}

async function drawRow(ctx, x, y, w, rank, entry, isYou = false) {
  // rank badge
  if (rank <= 3 && !isYou) {
    ctx.beginPath();
    ctx.arc(x + 14, y - 6, 14, 0, Math.PI * 2);
    ctx.fillStyle = MEDALS[rank - 1];
    ctx.fill();
    ctx.fillStyle = '#160a24';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(rank), x + 14, y - 1);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#8f80a8';
    ctx.font = '600 14px sans-serif';
    ctx.fillText(String(rank), x + 6, y - 1);
  }

  if (entry.avatarURL) {
    await drawCircleAvatar(ctx, entry.avatarURL, x + 34, y - 20, 32);
  }

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '600 15px sans-serif';
  ctx.fillText(entry.name, x + 80, y);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(entry.valueText, x + w, y);
  ctx.textAlign = 'left';
}

function formatMoney(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

module.exports = { renderMoneyLeaderboard, renderLevelLeaderboard };
