const { createCanvas, drawPanel, drawCircleAvatar } = require('../canvasUtils');

async function renderStatsCard({ username, tag, avatarURL, messages, voiceTimeText, invites,
  createdAt, joinedAt, rankMessages, rankVoice,
  msgToday, msg7d, msg14d, voiceToday, voice7d, voice14d,
  topChannel, topChannelCount, statusText }) {
  const W = 900, H = 520;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, W, H);

  await drawCircleAvatar(ctx, avatarURL, 30, 24, 56);
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 20px sans-serif';
  ctx.fillText(username, 98, 48);
  ctx.fillStyle = '#7a7f8c';
  ctx.font = '400 13px sans-serif';
  ctx.fillText(`@${tag}`, 98, 68);

  // top stat chips
  const chips = [
    ['Messages', String(messages)],
    ['Voice Time', voiceTimeText],
    ['Invites', String(invites)],
    ['Created', createdAt],
    ['Joined', joinedAt],
  ];
  const chipW = 152, chipGap = 6, chipStartX = W - (chipW * chips.length + chipGap * (chips.length - 1)) - 24;
  chips.forEach(([label, val], i) => {
    const x = chipStartX + i * (chipW + chipGap);
    drawPanel(ctx, x, 18, chipW, 56, { fill: '#14161c', radius: 10 });
    ctx.fillStyle = '#7a7f8c';
    ctx.font = '400 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label.toUpperCase(), x + chipW / 2, 36);
    ctx.fillStyle = '#f4f4f6';
    ctx.font = '700 15px sans-serif';
    ctx.fillText(val, x + chipW / 2, 58);
    ctx.textAlign = 'left';
  });

  // Server rank box
  drawPanel(ctx, 24, 100, 270, 140, { fill: '#14161c', radius: 10 });
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('🏆 Server Rank', 40, 128);
  labelValueRow(ctx, 40, 160, 'Messages', `#${rankMessages}`);
  labelValueRow(ctx, 40, 195, 'Voice', `#${rankVoice}`);

  // Messages box
  drawPanel(ctx, 310, 100, 270, 140, { fill: '#14161c', radius: 10 });
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('💬 Messages', 326, 128);
  labelValueRow(ctx, 326, 155, 'Today', `${msgToday} messages`);
  labelValueRow(ctx, 326, 180, '7d', `${msg7d} messages`);
  labelValueRow(ctx, 326, 205, '14d', `${msg14d} messages`);

  // Voice activity box
  drawPanel(ctx, 596, 100, 280, 140, { fill: '#14161c', radius: 10 });
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('🎙️ Voice Activity', 612, 128);
  labelValueRow(ctx, 612, 155, 'Today', voiceToday);
  labelValueRow(ctx, 612, 180, '7d', voice7d);
  labelValueRow(ctx, 612, 205, '14d', voice14d);

  // Top channels box
  drawPanel(ctx, 24, 258, 420, 150, { fill: '#14161c', radius: 10 });
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('Top Channels & Applications', 40, 286);
  ctx.fillStyle = '#c7cad2';
  ctx.font = '400 13px sans-serif';
  ctx.fillText(`# ${topChannel}`, 40, 316);
  ctx.fillStyle = '#7a7f8c';
  ctx.textAlign = 'right';
  ctx.fillText(`${topChannelCount} messages`, 424, 316);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c7cad2';
  ctx.fillText('🖥️ Custom Status', 40, 344);
  ctx.fillStyle = '#7a7f8c';
  ctx.textAlign = 'right';
  ctx.fillText(statusText, 424, 344);
  ctx.textAlign = 'left';

  // Charts box (simple line placeholder)
  drawPanel(ctx, 456, 258, 420, 150, { fill: '#14161c', radius: 10 });
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('Charts', 472, 286);
  drawSimpleLine(ctx, 472, 300, 380, 90, '#2ecc71');

  ctx.fillStyle = '#7a7f8c';
  ctx.font = '400 11px sans-serif';
  ctx.fillText('Server Lookback: Last 14 days — Timezone: UTC', 24, H - 20);
  ctx.textAlign = 'right';
  ctx.fillText('Powered by Kyro Stats', W - 24, H - 20);
  ctx.textAlign = 'left';

  return canvas.toBuffer('image/png');
}

function labelValueRow(ctx, x, y, label, value) {
  ctx.fillStyle = '#7a7f8c';
  ctx.font = '400 12px sans-serif';
  ctx.fillText(label, x, y);
  ctx.fillStyle = '#f4f4f6';
  ctx.font = '600 13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(value, x + 236, y);
  ctx.textAlign = 'left';
}

function drawSimpleLine(ctx, x, y, w, h, color) {
  const points = 12;
  ctx.beginPath();
  for (let i = 0; i < points; i++) {
    const px = x + (w / (points - 1)) * i;
    const py = y + h - Math.random() * h * 0.8 - h * 0.1;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

module.exports = { renderStatsCard };
