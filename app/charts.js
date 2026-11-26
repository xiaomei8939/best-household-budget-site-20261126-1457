// Canvas charts for Hearth & Ledger, drawn with plain Canvas 2D — no library,
// so the first load stays tiny. Both charts redraw whenever the state changes.

function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = fitCanvas(canvas);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#9a9a8e';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    if (slice.value <= 0) continue;
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#1f4d3a';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`$${Math.round(total).toLocaleString('en-US')}`, cx, cy - 2);
  ctx.fillStyle = '#6b6a5e';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 18);
}

export function drawBars(canvas, rows, { valueLabel } = {}) {
  const { ctx, width, height } = fitCanvas(canvas);
  const padLeft = 56;
  const padBottom = 26;
  const padTop = 12;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const gap = 10;
  const barW = Math.max(8, (plotW - gap * (rows.length - 1)) / rows.length);
  ctx.clearRect(0, 0, width, height);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#6b6a5e';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i += 1) {
    const v = (max / 4) * i;
    const y = padTop + plotH - (v / max) * plotH;
    ctx.strokeStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
    ctx.fillText(`$${Math.round(v).toLocaleString('en-US')}`, padLeft - 6, y + 4);
  }
  rows.forEach((row, i) => {
    const x = padLeft + i * (barW + gap);
    const barH = (row.value / max) * plotH;
    ctx.fillStyle = row.color || '#2e6b4f';
    const y = padTop + plotH - barH;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#3d3a30';
    ctx.textAlign = 'center';
    ctx.fillText(row.label, x + barW / 2, height - 8);
    if (valueLabel) {
      ctx.fillStyle = '#1f4d3a';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText(valueLabel(row.value), x + barW / 2, y - 5);
      ctx.font = '11px system-ui, sans-serif';
    }
  });
}
