// Hand-built SVG charts for NestLedger: a spending donut and the
// six-month trend. No chart library, no network — just arithmetic.

export function money(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function moneyShort(value) {
  if (Math.abs(value) >= 1000) return `$${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return money(value);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Donut of spending per category. slices: [{name, spent, color}]
export function donutChart(slices, size = 190) {
  const total = slices.reduce((sum, s) => sum + s.spent, 0);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = slices
    .filter((s) => s.spent > 0)
    .map((s) => {
      const fraction = total > 0 ? s.spent / total : 0;
      const dash = Math.max(0, fraction * circumference - 2);
      const ring = `<circle cx="95" cy="95" r="${radius}" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 95 95)"><title>${escapeHtml(s.name)}: ${money(s.spent)}</title></circle>`;
      offset += fraction * circumference;
      return ring;
    })
    .join('');
  return `<svg viewBox="0 0 190 190" width="${size}" height="${size}" role="img" aria-label="Spending by category, total ${money(total)}">
  <circle cx="95" cy="95" r="${radius}" fill="none" stroke="#eee5d2" stroke-width="26"></circle>
  ${rings}
  <text x="95" y="90" text-anchor="middle" font-size="15" fill="#5b6b63">Spent</text>
  <text x="95" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#1d2b26">${moneyShort(total)}</text>
</svg>`;
}

export function donutLegend(slices) {
  const total = slices.reduce((sum, s) => sum + s.spent, 0);
  const items = slices
    .filter((s) => s.spent > 0)
    .map((s) => {
      const pct = total > 0 ? Math.round((s.spent / total) * 100) : 0;
      return `<li><span class="swatch" style="background:${s.color}"></span><span class="name">${escapeHtml(s.name)}</span><span class="amt">${money(s.spent)}</span><span class="pct">${pct}%</span></li>`;
    })
    .join('');
  return `<ul class="legend">${items}</ul>`;
}

// Grouped bars: income vs spent per month, with the saved amount labelled.
export function trendChart(months, width = 520, height = 230) {
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent)), 1);
  const chartH = height - 52;
  const groupW = width / months.length;
  const barW = Math.min(26, groupW / 3);
  const parts = [];
  parts.push(`<line x1="8" y1="${chartH + 8}" x2="${width - 8}" y2="${chartH + 8}" stroke="#cbbfa3" stroke-width="1.5"></line>`);
  months.forEach((m, i) => {
    const cx = groupW * i + groupW / 2;
    const incomeH = (m.income / max) * chartH;
    const spentH = (m.spent / max) * chartH;
    parts.push(`<rect x="${(cx - barW - 3).toFixed(1)}" y="${(chartH + 8 - incomeH).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="4" fill="#0f766e"><title>${m.label} income ${money(m.income)}</title></rect>`);
    parts.push(`<rect x="${(cx + 3).toFixed(1)}" y="${(chartH + 8 - spentH).toFixed(1)}" width="${barW}" height="${spentH.toFixed(1)}" rx="4" fill="#ea580c"><title>${m.label} spent ${money(m.spent)}</title></rect>`);
    parts.push(`<text x="${cx}" y="${chartH + 28}" text-anchor="middle" font-size="14" font-weight="700" fill="#1d2b26">${m.label}</text>`);
    parts.push(`<text x="${cx}" y="${chartH + 46}" text-anchor="middle" font-size="12" fill="#7c4a03">saved ${moneyShort(m.saved)}</text>`);
    parts.push(`<text x="${(cx - barW / 2 - 3).toFixed(1)}" y="${(chartH + 2 - incomeH).toFixed(1)}" text-anchor="middle" font-size="11" fill="#0b5a54">${moneyShort(m.income)}</text>`);
    parts.push(`<text x="${(cx + barW / 2 + 3).toFixed(1)}" y="${(chartH + 2 - spentH).toFixed(1)}" text-anchor="middle" font-size="11" fill="#9a3412">${moneyShort(m.spent)}</text>`);
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Six-month trend of income, spending and saving">${parts.join('')}</svg>`;
}

export function progressClass(pct) {
  if (pct > 100) return 'over';
  if (pct >= 80) return 'near';
  return '';
}

export function progressBar(spent, limit) {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  const width = Math.min(100, Math.max(0, pct));
  return `<div class="bar" role="img" aria-label="${Math.round(pct)} percent of budget used"><span class="${progressClass(pct)}" style="width:${width.toFixed(1)}%"></span></div>`;
}
