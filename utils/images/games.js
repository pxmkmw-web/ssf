const { createCanvas, roundRect } = require('../canvasUtils');

/** Mines grid: cells is array of {revealed, isBomb, exploded} for 5x5 (25 cells) */
function renderMinesGrid(cells, size = 5) {
  const cellSize = 90, gap = 6, pad = 20;
  const W = pad * 2 + size * cellSize + (size - 1) * gap;
  const H = W;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0e2430';
  roundRect(ctx, 0, 0, W, H, 16);
  ctx.fill();

  cells.forEach((cell, i) => {
    const col = i % size, row = Math.floor(i / size);
    const x = pad + col * (cellSize + gap);
    const y = pad + row * (cellSize + gap);
    roundRect(ctx, x, y, cellSize, cellSize, 10);
    ctx.fillStyle = cell.exploded ? '#5a1a1a' : '#173142';
    ctx.fill();

    ctx.font = '40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (cell.exploded) {
      ctx.fillStyle = '#ff5c5c';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('BOOM!', x + cellSize / 2, y + cellSize / 2);
    } else if (cell.revealed) {
      ctx.fillText(cell.isBomb ? '💣' : '💎', x + cellSize / 2, y + cellSize / 2);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  });

  return canvas.toBuffer('image/png');
}

/** Tower: rows (bottom = row 0) of 3 tiles each; result overlay optional */
function renderTowerGrid(rows, revealedRows = [], resultOverlay = null) {
  const cols = 3, cellW = 100, cellH = 46, gap = 6, pad = 20;
  const W = pad * 2 + cols * cellW + (cols - 1) * gap;
  const H = pad * 2 + rows * cellH + (rows - 1) * gap + 30;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0e1e2e';
  roundRect(ctx, 0, 0, W, H, 20);
  ctx.fill();

  for (let r = 0; r < rows; r++) {
    const y = H - pad - (r + 1) * cellH - r * gap;
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + gap);
      roundRect(ctx, x, y, cellW, cellH, 8);
      const rowData = revealedRows[r];
      let fill = '#1c3348';
      let glyph = '';
      if (rowData && rowData[c] !== undefined) {
        fill = rowData[c] === 'bomb' ? '#5a1a1a' : '#173142';
        glyph = rowData[c] === 'bomb' ? '💣' : '💎';
      }
      ctx.fillStyle = fill;
      ctx.fill();
      if (glyph) {
        ctx.font = '20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(glyph, x + cellW / 2, y + cellH / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }
  }

  if (resultOverlay) {
    const { multiplier, amountText, positive } = resultOverlay;
    const boxW = 160, boxH = 70;
    const boxX = W / 2 - boxW / 2, boxY = H / 2 - boxH / 2;
    roundRect(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.fillStyle = '#0e1e2e';
    ctx.fill();
    ctx.strokeStyle = positive ? '#2ecc71' : '#e74c3c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = positive ? '#2ecc71' : '#e74c3c';
    ctx.font = '700 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(multiplier, W / 2, boxY + 30);
    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = '#f4f4f6';
    ctx.fillText(amountText, W / 2, boxY + 52);
    ctx.textAlign = 'left';
  }

  return canvas.toBuffer('image/png');
}

/** Limbo/crash-style multiplier reveal card */
function renderMultiplierCard({ history = [], resultMultiplier, targetMultiplier, won, amountText }) {
  const W = 800, H = 400;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, W, H);

  let hx = 30;
  ctx.font = '600 12px sans-serif';
  history.slice(-10).forEach((h) => {
    const text = `${h.toFixed(2)}x`;
    const w = ctx.measureText(text).width + 20;
    roundRect(ctx, hx, 24, w, 26, 13);
    ctx.fillStyle = h >= 2 ? '#1f7a4a' : '#2d3444';
    ctx.fill();
    ctx.fillStyle = h >= 2 ? '#7cf0a8' : '#c7cad2';
    ctx.textAlign = 'center';
    ctx.fillText(text, hx + w / 2, 41);
    ctx.textAlign = 'left';
    hx += w + 10;
  });

  const color = won ? '#3ddc84' : '#ff5c5c';
  ctx.fillStyle = color;
  ctx.font = '700 90px sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = color;
  ctx.shadowBlur = 30;
  ctx.fillText(`${resultMultiplier.toFixed(2)}x`, W / 2, 200);
  ctx.shadowBlur = 0;

  ctx.font = '600 22px sans-serif';
  ctx.fillText(amountText, W / 2, 245);

  const barW = 600, barX = W / 2 - barW / 2, barY = 280;
  roundRect(ctx, barX, barY, barW, 14, 7);
  ctx.fillStyle = '#232838';
  ctx.fill();
  const pct = Math.min(1, resultMultiplier / Math.max(targetMultiplier, resultMultiplier));
  roundRect(ctx, barX, barY, barW * pct, 14, 7);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.fillStyle = '#9298a4';
  ctx.font = '600 15px sans-serif';
  ctx.fillText(`TARGET: ${targetMultiplier.toFixed(2)}x`, W / 2, 330);
  ctx.textAlign = 'left';

  return canvas.toBuffer('image/png');
}

/** Coinflip result card */
function renderCoinflipCard({ result, won, amountText }) {
  const W = 500, H = 320;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, W, H);

  const color = won ? '#3ddc84' : '#ff5c5c';
  ctx.beginPath();
  ctx.arc(W / 2, 130, 70, 0, Math.PI * 2);
  const grad = ctx.createLinearGradient(W / 2 - 70, 60, W / 2 + 70, 200);
  grad.addColorStop(0, '#f5c542');
  grad.addColorStop(1, '#c9932a');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#3a2a08';
  ctx.font = '700 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(result === 'heads' ? 'H' : 'T', W / 2, 130);
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = color;
  ctx.font = '700 26px sans-serif';
  ctx.fillText(result.toUpperCase(), W / 2, 235);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '600 16px sans-serif';
  ctx.fillText(amountText, W / 2, 265);
  ctx.textAlign = 'left';

  return canvas.toBuffer('image/png');
}

/** Luckyspin wheel result */
function renderLuckySpinWheel(segments, winningIndex) {
  const W = 600, H = 600;
  const cx = W / 2, cy = H / 2, r = 260;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0505';
  ctx.fillRect(0, 0, W, H);

  const anglePer = (Math.PI * 2) / segments.length;
  const rotation = -winningIndex * anglePer - anglePer / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  segments.forEach((seg, i) => {
    const start = i * anglePer;
    const end = start + anglePer;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, start, end);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#c0392b' : '#1c1c24';
    ctx.fill();
    ctx.strokeStyle = '#c9a24b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.rotate(start + anglePer / 2);
    ctx.translate(r * 0.65, 0);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#f4f4f6';
    ctx.font = '700 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${seg}`, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#000000';
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#f5c542';
  ctx.font = '30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', cx, cy);
  ctx.textBaseline = 'alphabetic';

  ctx.beginPath();
  ctx.moveTo(cx + r + 20, cy);
  ctx.lineTo(cx + r - 5, cy - 15);
  ctx.lineTo(cx + r - 5, cy + 15);
  ctx.closePath();
  ctx.fillStyle = '#e74c3c';
  ctx.fill();

  return canvas.toBuffer('image/png');
}

/** GuessBox card */
function renderGuessBoxCard(chosenIndex, winningIndex, eliminated) {
  const W = 560, H = 220;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0d0f14';
  roundRect(ctx, 0, 0, W, H, 14);
  ctx.fill();

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GUESS THE BOX', W / 2, 40);
  ctx.fillStyle = '#f5b642';
  ctx.font = '600 12px sans-serif';
  ctx.fillText('CHOOSE ONE TO WIN YOUR BET!', W / 2, 60);

  const boxSize = 90, gap = 30, startX = W / 2 - (boxSize * 3 + gap * 2) / 2;
  for (let i = 0; i < 3; i++) {
    const x = startX + i * (boxSize + gap);
    const y = 80;
    roundRect(ctx, x, y, boxSize, boxSize, 10);
    ctx.fillStyle = '#1a1c24';
    ctx.fill();
    let stroke = '#3a3d47';
    let glyph = '❓';
    if (i === chosenIndex) {
      stroke = eliminated ? '#e74c3c' : '#2ecc71';
      glyph = eliminated ? '❌' : '💰';
    } else if (i === winningIndex && eliminated) {
      stroke = '#2ecc71';
      glyph = '💰';
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x + boxSize / 2, y + boxSize / 2);
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#9298a4';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`BOX #${i + 1}`, x + boxSize / 2, y + boxSize + 18);
  }
  ctx.textAlign = 'left';

  return canvas.toBuffer('image/png');
}

module.exports = {
  renderMinesGrid,
  renderTowerGrid,
  renderMultiplierCard,
  renderCoinflipCard,
  renderLuckySpinWheel,
  renderGuessBoxCard,
};
