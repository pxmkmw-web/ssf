const { createCanvas, drawPanel, roundRect, wrapText } = require('../canvasUtils');
const { categories } = require('../../data/commandRegistry');
const config = require('../../config');

const WIDTH = 1000;
const CARD_H = 92;
const GAP = 14;
const COLS = 3;
const SIDEBAR_W = 56;
const PAD = 24;

function drawHeader(ctx, title, subtitle, badgeText, badgeColor) {
  ctx.fillStyle = config.canvas.bg;
  ctx.fillRect(0, 0, WIDTH, 96);

  // Logo mark
  const grad = ctx.createLinearGradient(24, 20, 64, 60);
  grad.addColorStop(0, '#6e5bf0');
  grad.addColorStop(1, '#3f8cf3');
  roundRect(ctx, 24, 20, 40, 40, 10);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('K', 44, 42);

  ctx.textAlign = 'left';
  ctx.fillStyle = config.canvas.text;
  ctx.font = '500 22px sans-serif';
  ctx.fillText(title, 78, 34);
  ctx.fillStyle = config.canvas.subtext;
  ctx.font = '400 13px sans-serif';
  ctx.fillText(subtitle, 78, 56);

  if (badgeText) {
    ctx.font = '500 12px sans-serif';
    const tw = ctx.measureText(badgeText).width;
    const bw = tw + 24;
    roundRect(ctx, WIDTH - bw - 24, 30, bw, 26, 13);
    ctx.fillStyle = badgeColor || '#181b22';
    ctx.fill();
    ctx.fillStyle = '#f4f4f6';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, WIDTH - bw / 2 - 24, 44);
    ctx.textAlign = 'left';
  }
}

function drawSidebar(ctx, activeIcon) {
  const keys = Object.keys(categories);
  ctx.fillStyle = config.canvas.panel;
  ctx.fillRect(0, 96, SIDEBAR_W, 10000);
  ctx.strokeStyle = config.canvas.border;
  ctx.beginPath();
  ctx.moveTo(SIDEBAR_W, 96);
  ctx.lineTo(SIDEBAR_W, 10000);
  ctx.stroke();

  let y = 116;
  // Home icon
  drawIconSlot(ctx, 12, y, 'H', activeIcon === 'home');
  y += 42;
  for (const key of keys) {
    drawIconSlot(ctx, 12, y, categories[key].label[0], activeIcon === key);
    y += 42;
  }
}

function drawIconSlot(ctx, x, y, letter, active) {
  roundRect(ctx, x, y, 32, 32, 9);
  ctx.fillStyle = active ? '#f4f4f6' : '#1c2029';
  ctx.fill();
  ctx.fillStyle = active ? '#0d0f14' : '#7a7f8c';
  ctx.font = '600 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, x + 16, y + 17);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawFooter(ctx, y, text) {
  ctx.fillStyle = config.canvas.subtext;
  ctx.font = '400 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, WIDTH / 2, y);
  ctx.textAlign = 'left';
}

/** Renders the home page: grid of all categories */
function renderHomePanel() {
  const keys = Object.keys(categories);
  const rows = Math.ceil(keys.length / COLS);
  const contentTop = 96 + 76;
  const height = contentTop + rows * (CARD_H + GAP) + 60;

  const canvas = createCanvas(WIDTH, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = config.canvas.bg;
  ctx.fillRect(0, 0, WIDTH, height);

  drawHeader(ctx, 'Kyro', 'Command Help', 'Kyro v1.0.0', '#181b22');
  drawSidebar(ctx, 'home');

  // Info bar
  const infoX = SIDEBAR_W + PAD;
  const infoW = WIDTH - infoX - PAD;
  drawPanel(ctx, infoX, 108, infoW, 40, { fill: config.canvas.panel, radius: 10 });
  ctx.fillStyle = config.canvas.subtext;
  ctx.font = '400 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Use ".help [category]" to jump straight to a category', infoX + infoW / 2, 133);
  ctx.textAlign = 'left';

  const gridX = infoX;
  const cardW = (infoW - GAP * (COLS - 1)) / COLS;
  let idx = 0;
  for (const key of keys) {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const x = gridX + col * (cardW + GAP);
    const y = contentTop + row * (CARD_H + GAP);
    const cat = categories[key];

    drawPanel(ctx, x, y, cardW, CARD_H, { fill: config.canvas.panel, radius: 12 });

    // icon chip
    roundRect(ctx, x + 14, y + 14, 30, 30, 8);
    ctx.fillStyle = cat.colorBg;
    ctx.fill();
    ctx.fillStyle = cat.color;
    ctx.font = '600 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat.label[0], x + 29, y + 30);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = config.canvas.text;
    ctx.font = '500 15px sans-serif';
    ctx.fillText(cat.label, x + 56, y + 27);
    ctx.fillStyle = config.canvas.subtext;
    ctx.font = '400 12px sans-serif';
    ctx.fillText(`${cat.commands.length} commands`, x + 56, y + 46);

    idx++;
  }

  return canvas.toBuffer('image/png');
}

/** Renders a single category page with paginated command cards */
function renderCategoryPanel(categoryKey, page = 1, perPage = 9) {
  const cat = categories[categoryKey];
  if (!cat) return renderHomePanel();

  const totalPages = Math.max(1, Math.ceil(cat.commands.length / perPage));
  const pageCommands = cat.commands.slice((page - 1) * perPage, page * perPage);
  const rows = Math.ceil(pageCommands.length / COLS);
  const contentTop = 96 + 76;
  const height = contentTop + Math.max(rows, 1) * (CARD_H + GAP) + 70;

  const canvas = createCanvas(WIDTH, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = config.canvas.bg;
  ctx.fillRect(0, 0, WIDTH, height);

  drawHeader(ctx, cat.label, 'Commands', `${cat.commands.length} commands`, cat.colorBg);
  drawSidebar(ctx, categoryKey);

  const infoX = SIDEBAR_W + PAD;
  const infoW = WIDTH - infoX - PAD;
  drawPanel(ctx, infoX, 108, infoW, 40, { fill: config.canvas.panel, radius: 10 });
  ctx.fillStyle = config.canvas.subtext;
  ctx.font = '400 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Use ".help ${categoryKey} [command]" for detailed information`, infoX + infoW / 2, 133);
  ctx.textAlign = 'left';

  const gridX = infoX;
  const cardW = (infoW - GAP * (COLS - 1)) / COLS;
  pageCommands.forEach((cmd, idx) => {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const x = gridX + col * (cardW + GAP);
    const y = contentTop + row * (CARD_H + GAP);

    drawPanel(ctx, x, y, cardW, CARD_H, { fill: config.canvas.panel, radius: 10 });
    ctx.fillStyle = config.canvas.text;
    ctx.font = '600 14px sans-serif';
    ctx.fillText(cmd.name, x + 14, y + 30);

    ctx.fillStyle = config.canvas.subtext;
    ctx.font = '400 12px sans-serif';
    const lines = wrapText(ctx, cmd.desc, cardW - 28).slice(0, 2);
    lines.forEach((line, i) => ctx.fillText(line, x + 14, y + 50 + i * 16));
  });

  drawFooter(ctx, height - 26, `Page ${page}/${totalPages} · Use buttons below to navigate`);

  return { buffer: canvas.toBuffer('image/png'), totalPages };
}

module.exports = { renderHomePanel, renderCategoryPanel, WIDTH };
