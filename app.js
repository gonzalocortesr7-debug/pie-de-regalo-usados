/* eslint-disable */
const SEG = 'usados';
const ACCENT = '#A8324A';
const ACCENT_LIGHT = 'rgba(168, 50, 74, 0.15)';

const fmtMoney = (n) => {
  if (n >= 1e9) return '$' + (n/1e9).toFixed(2).replace('.', ',') + ' B';
  if (n >= 1e6) return '$' + Math.round(n/1e6).toLocaleString('es-CL') + ' MM';
  if (n >= 1e3) return '$' + Math.round(n/1e3).toLocaleString('es-CL') + ' K';
  return '$' + n.toLocaleString('es-CL');
};
const fmtMoneyFull = (n) => '$' + n.toLocaleString('es-CL');
const fmtNum = (n) => n.toLocaleString('es-CL');
const fmtPct = (n) => n.toFixed(2).replace('.', ',') + '%';
const fmtPct1 = (n) => n.toFixed(1).replace('.', ',') + '%';

Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
Chart.defaults.font.size = 11;
Chart.defaults.color = '#475569';
Chart.defaults.borderColor = '#E5E7EB';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.boxWidth = 8;
Chart.defaults.plugins.legend.labels.boxHeight = 8;

Chart.register(ChartDataLabels);
Chart.defaults.set('plugins.datalabels', { display: false });

const COLORS = {
  navy: '#1F3864',
  navyLight: '#3A5A8C',
  gold: '#C9974A',
  goldLight: '#E5C683',
  red: '#DC2626',
  green: '#16A34A',
  grey: '#94A3B8',
  greyLight: '#CBD5E1',
  accent: ACCENT,
  accentLight: ACCENT_LIGHT
};

let activeMonth = 'all';

document.querySelectorAll('.hero-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.view;
    document.querySelectorAll('.hero-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.querySelector(`.view[data-view="${target}"]`).classList.remove('hidden');
    setTimeout(() => {
      Object.values(window.charts || {}).forEach(c => c && c.resize && c.resize());
    }, 100);
  });
});

function applyFilters() {
  if (activeMonth === 'all') {
    const g = DATA.globals;
    document.getElementById('summaryCount').textContent = fmtNum(g.totalOpps);
    document.getElementById('summaryPie').textContent = fmtNum(g.oppsConPie);
    document.getElementById('summaryPen').textContent = g.pctPenetracion.toFixed(2).replace('.', ',') + '%';
    document.getElementById('k-opps').textContent = fmtNum(g.totalOpps);
    document.getElementById('k-opps-pie').textContent = fmtNum(g.oppsConPie);
    document.getElementById('k-pen-sub').textContent = g.pctPenetracion.toFixed(2).replace('.', ',') + '% del total';
    document.getElementById('k-monto-pie').textContent = fmtMoney(g.montoPie);
    document.getElementById('k-monto-fact').textContent = fmtMoney(g.montoFactura);
    document.getElementById('k-pie-avg').textContent = fmtMoney(g.pieAvg);
    document.getElementById('k-fact-avg').textContent = fmtMoney(g.facturaAvgConPie);
    document.getElementById('k-pct-cp').textContent = g.pctPieFacturaConPie.toFixed(2).replace('.', ',') + '%';
    document.getElementById('k-pct-tot').textContent = g.pctPieFactura.toFixed(2).replace('.', ',') + '%';
  } else {
    const m = DATA.mensual[parseInt(activeMonth)];
    document.getElementById('summaryCount').textContent = fmtNum(m.totalOpps);
    document.getElementById('summaryPie').textContent = fmtNum(m.oppsConPie);
    document.getElementById('summaryPen').textContent = m.pctPenetracion.toFixed(2).replace('.', ',') + '%';
    document.getElementById('k-opps').textContent = fmtNum(m.totalOpps);
    document.getElementById('k-opps-pie').textContent = fmtNum(m.oppsConPie);
    document.getElementById('k-pen-sub').textContent = m.pctPenetracion.toFixed(2).replace('.', ',') + '% en ' + m.mes;
    document.getElementById('k-monto-pie').textContent = fmtMoney(m.montoPie);
    document.getElementById('k-monto-fact').textContent = fmtMoney(m.montoFactura);
    document.getElementById('k-pie-avg').textContent = fmtMoney(m.pieAvg);
    document.getElementById('k-fact-avg').textContent = fmtMoney(m.facturaAvgConPie);
    document.getElementById('k-pct-cp').textContent = m.pctPieFacturaConPie.toFixed(2).replace('.', ',') + '%';
    document.getElementById('k-pct-tot').textContent = m.pctPieFactura.toFixed(2).replace('.', ',') + '%';
  }

  if (typeof rerenderSuc === 'function') rerenderSuc();
  if (typeof rerenderResp === 'function') rerenderResp();
  if (typeof renderRatioDist === 'function') renderRatioDist();
  if (typeof renderHeatmap === 'function') renderHeatmap();
  if (typeof renderTercio === 'function') renderTercio();
}

document.querySelectorAll('.chip[data-month]').forEach(c => {
  c.addEventListener('click', () => {
    document.querySelectorAll('.chip[data-month]').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
    activeMonth = c.dataset.month;
    applyFilters();
  });
});
document.getElementById('resetFilters').addEventListener('click', () => {
  document.querySelectorAll('.chip[data-month]').forEach(x => x.classList.remove('active'));
  document.querySelector('.chip[data-month="all"]').classList.add('active');
  activeMonth = 'all';
  applyFilters();
});

window.charts = {};
const monthNames = DATA.mensual.map(m => m.mes);

function renderEvol(view = 'volPen') {
  if (window.charts.evol) window.charts.evol.destroy();
  const ctx = document.getElementById('chartEvol').getContext('2d');
  let cfg;
  if (view === 'volPen') {
    cfg = {
      type: 'bar',
      data: {
        labels: monthNames,
        datasets: [
          { type: 'bar', label: 'Opp. totales', data: DATA.mensual.map(m => m.totalOpps),
            backgroundColor: COLORS.greyLight, borderRadius: 4, yAxisID: 'y',
            datalabels: { display: true, anchor: 'end', align: 'end', offset: 2, color: '#475569', font: { size: 10, weight: 600 }, formatter: (v) => fmtNum(v) } },
          { type: 'bar', label: 'Con Regalo PIE', data: DATA.mensual.map(m => m.oppsConPie),
            backgroundColor: COLORS.accent, borderRadius: 4, yAxisID: 'y',
            datalabels: { display: true, anchor: 'end', align: 'end', offset: 2, color: COLORS.accent, font: { size: 10, weight: 700 }, formatter: (v) => fmtNum(v) } },
          { type: 'line', label: '% Penetración', data: DATA.mensual.map(m => m.pctPenetracion),
            borderColor: COLORS.navy, backgroundColor: COLORS.navy, borderWidth: 2, tension: 0.3,
            yAxisID: 'y1', pointRadius: 5, pointBackgroundColor: COLORS.navy,
            datalabels: { display: true, anchor: 'end', align: 'top', offset: 6, color: 'white', backgroundColor: COLORS.navy, borderRadius: 3, padding: { top: 2, bottom: 2, left: 5, right: 5 }, font: { size: 10, weight: 700 }, formatter: (v) => v.toFixed(1).replace('.', ',') + '%' } }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        layout: { padding: { top: 24 } },
        scales: {
          y: { position: 'left', title: { display: true, text: 'Oportunidades' }, beginAtZero: true },
          y1: { position: 'right', title: { display: true, text: '% Penetración' }, beginAtZero: true, grid: { display: false }, ticks: { callback: v => v + '%' } }
        },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { callbacks: { label: (ctx) => {
            if (ctx.dataset.yAxisID === 'y1') return `${ctx.dataset.label}: ${ctx.raw.toFixed(2).replace('.', ',')}%`;
            return `${ctx.dataset.label}: ${fmtNum(ctx.raw)}`;
          } } }
        }
      }
    };
  } else if (view === 'monto') {
    cfg = {
      type: 'bar',
      data: { labels: monthNames, datasets: [{ label: 'Monto Regalo PIE', data: DATA.mensual.map(m => m.montoPie), backgroundColor: COLORS.accent, borderRadius: 4 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        layout: { padding: { top: 28 } },
        scales: { y: { beginAtZero: true, ticks: { callback: v => fmtMoney(v) } } },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${fmtMoneyFull(ctx.raw)}` } },
          datalabels: { display: true, anchor: 'end', align: 'end', offset: 4, color: COLORS.accent, font: { size: 11, weight: 700 }, formatter: (v) => fmtMoney(v) }
        }
      }
    };
  } else if (view === 'ratio') {
    cfg = {
      type: 'line',
      data: { labels: monthNames, datasets: [{ label: '% PIE / Factura del segmento', data: DATA.mensual.map(m => m.pctPieFactura), borderColor: COLORS.accent, backgroundColor: COLORS.accentLight, borderWidth: 2, tension: 0.3, fill: true, pointRadius: 5, pointBackgroundColor: COLORS.accent }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        layout: { padding: { top: 28 } },
        scales: { y: { beginAtZero: true, ticks: { callback: v => v.toFixed(2).replace('.', ',') + '%' } } },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.raw.toFixed(3).replace('.', ',')}%` } },
          datalabels: { display: true, anchor: 'end', align: 'top', offset: 8, color: 'white', backgroundColor: COLORS.accent, borderRadius: 3, padding: { top: 2, bottom: 2, left: 5, right: 5 }, font: { size: 10, weight: 700 }, formatter: (v) => v.toFixed(2).replace('.', ',') + '%' }
        }
      }
    };
  }
  window.charts.evol = new Chart(ctx, cfg);
}
renderEvol();
document.querySelectorAll('#evolTabs .subtab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('#evolTabs .subtab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    renderEvol(t.dataset.chart);
  });
});

function renderRatioDist() {
  const ctx = document.getElementById('chartRatioDist').getContext('2d');
  if (window.charts.ratio) window.charts.ratio.destroy();
  const monthIdx = activeMonth === 'all' ? null : parseInt(activeMonth);
  const key = monthIdx === null ? 'all' : `m${monthIdx}`;
  const buckets = DATA.ratioBucketsMonthly?.[key] || [];
  const total = buckets.reduce((s, b) => s + b.count, 0);
  window.charts.ratio = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: buckets.map(b => b.bucket),
      datasets: [{
        label: 'Cantidad de oportunidades',
        data: buckets.map(b => b.count),
        backgroundColor: buckets.map((b, i) => i <= 1 ? COLORS.greyLight : i === 2 ? COLORS.accentLight : COLORS.accent),
        borderRadius: 4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      layout: { padding: { top: 28 } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'N° oportunidades' } }, x: { title: { display: true, text: '% PIE / Monto factura' } } },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => {
          const pct = total ? (ctx.raw / total * 100).toFixed(1).replace('.', ',') : 0;
          return `${ctx.label}: ${fmtNum(ctx.raw)} oportunidades (${pct}%)`;
        } } },
        datalabels: {
          display: (ctx) => ctx.dataset.data[ctx.dataIndex] > 0,
          anchor: 'end', align: 'end', offset: 4,
          color: '#0F172A', font: { size: 11, weight: 700 },
          formatter: (v) => {
            const pct = total ? (v / total * 100).toFixed(1).replace('.', ',') : 0;
            return `${fmtNum(v)}\n${pct}%`;
          },
          textAlign: 'center', lineHeight: 1.2
        }
      }
    }
  });
}
renderRatioDist();

function projectEntity(entity, monthIdx) {
  const data = monthIdx === null ? entity.total : entity.months[monthIdx];
  return {
    name: entity.name,
    oppsTotal: data.oppsTotal,
    oppsConPie: data.oppsConPie,
    montoPie: data.montoPie,
    montoFactura: data.montoFactura,
    montoFacturaConPie: data.montoFacturaConPie,
    pctPenetracion: data.oppsTotal > 0 ? data.oppsConPie / data.oppsTotal * 100 : 0,
    pctPieFactura: data.montoFacturaConPie > 0 ? data.montoPie / data.montoFacturaConPie * 100 : 0,
    pieAvg: data.oppsConPie > 0 ? Math.round(data.montoPie / data.oppsConPie) : 0,
    _totalOpps: entity.total.oppsTotal,
  };
}

function getBenchmark(metric) {
  const monthIdx = activeMonth === 'all' ? null : parseInt(activeMonth);
  const ref = monthIdx === null ? DATA.globals : DATA.mensual[monthIdx];
  if (metric === 'pctPenetracion') return ref.pctPenetracion;
  if (metric === 'pctPieFactura') return ref.pctPieFacturaConPie;
  if (metric === 'montoPie') return ref.montoPie;
  return null;
}

function computeMedian(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

const PROBLEM_METRICS = ['montoPie', 'pctPenetracion', 'pctPieFactura'];

function formatMetricValue(metric, value) {
  if (metric === 'montoPie') return fmtMoney(value);
  return value.toFixed(2).replace('.', ',') + '%';
}

function metricLabel(metric) {
  if (metric === 'montoPie') return 'Monto PIE';
  if (metric === 'pctPenetracion') return '% Penetración';
  if (metric === 'pctPieFactura') return '% PIE / Factura';
  return metric;
}

function renderRankingTable(tbodyId, entities, sortBy = 'montoPie', searchTerm = '', warningBannerId = null, headerIds = {}) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return 0;

  const monthIdx = activeMonth === 'all' ? null : parseInt(activeMonth);
  let projected = entities.map(e => projectEntity(e, monthIdx));

  if (monthIdx !== null) projected = projected.filter(d => d.oppsTotal > 0);
  if (sortBy === 'pctPieFactura') projected = projected.filter(d => d.oppsConPie > 0);

  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    projected = projected.filter(d => d.name.toLowerCase().includes(q));
  }

  projected.sort((a, b) => b[sortBy] - a[sortBy]);
  const max = projected.length ? Math.max(...projected.map(d => d[sortBy])) : 0;

  const isProblemMetric = PROBLEM_METRICS.includes(sortBy);
  const median = isProblemMetric ? computeMedian(projected.map(d => d[sortBy])) : null;
  const benchmark = isProblemMetric ? getBenchmark(sortBy) : null;

  if (warningBannerId) {
    const banner = document.getElementById(warningBannerId);
    if (banner) {
      if (isProblemMetric && projected.length > 0) {
        banner.classList.add('active');
        const txtSpan = banner.querySelector('.warning-banner-text');
        if (txtSpan) {
          const lbl = metricLabel(sortBy);
          const medianStr = formatMetricValue(sortBy, median);
          const benchStr = benchmark !== null ? formatMetricValue(sortBy, benchmark) : null;
          const benchPart = benchStr ? ` Promedio del segmento: ${benchStr}.` : '';
          txtSpan.textContent = `tienen ${lbl} sobre la mediana del ranking actual (${medianStr}) — requieren mayor revisión.${benchPart}`;
        }
      } else {
        banner.classList.remove('active');
      }
    }
  }

  if (headerIds.pen) {
    const thPen = document.getElementById(headerIds.pen);
    const thPie = document.getElementById(headerIds.pie);
    if (thPen) {
      thPen.classList.toggle('metric-sorting', sortBy === 'pctPenetracion');
      thPen.classList.toggle('metric-warning', sortBy === 'pctPenetracion');
    }
    if (thPie) {
      thPie.classList.toggle('metric-sorting', sortBy === 'pctPieFactura');
      thPie.classList.toggle('metric-warning', sortBy === 'pctPieFactura');
    }
  }

  tbody.innerHTML = projected.map((d, i) => {
    const w = max > 0 ? (d[sortBy] / max * 100).toFixed(1) : 0;
    const rankCls = i < 3 ? `rank-${i+1}` : '';
    const metaText = sortBy === 'pctPenetracion'
      ? `${d.pctPenetracion.toFixed(1).replace('.', ',')}% de ${fmtNum(d.oppsTotal)} ops`
      : sortBy === 'pctPieFactura'
      ? `${d.pctPieFactura.toFixed(2).replace('.', ',')}% del valor factura`
      : `${fmtMoney(d.montoPie)} en ${fmtNum(d.oppsConPie)} ops`;

    const isProblem = isProblemMetric && d[sortBy] > median;
    const rowClass = isProblem ? 'row-problem' : '';
    const penActive = sortBy === 'pctPenetracion' ? 'metric-active' : '';
    const pieActive = sortBy === 'pctPieFactura' ? 'metric-active' : '';

    return `
      <tr class="${rowClass}">
        <td class="rank ${rankCls}">${(i+1).toString().padStart(2, '0')}</td>
        <td><strong>${d.name}</strong></td>
        <td class="bar-cell">
          <div class="bar-cell-inner">
            <div class="bar-track"><div class="bar-fill" style="width: ${w}%"></div></div>
            <div class="bar-cell-meta">${metaText}</div>
          </div>
        </td>
        <td class="right mono">${fmtMoney(d.montoPie)}</td>
        <td class="right mono" style="color: var(--text-soft);">${fmtNum(d.oppsConPie)} / ${fmtNum(d.oppsTotal)}</td>
        <td class="right mono ${penActive}">${d.pctPenetracion.toFixed(1).replace('.', ',')}%</td>
        <td class="right mono ${pieActive}" style="${pieActive ? '' : 'color: var(--text-soft);'}">${d.pctPieFactura.toFixed(2).replace('.', ',')}%</td>
        <td class="right mono">${fmtMoney(d.pieAvg)}</td>
      </tr>
    `;
  }).join('');
  return projected.length;
}

let sucSort = 'montoPie';
let sucSearch = '';
function rerenderSuc() {
  const count = renderRankingTable('sucTbody', DATA.sucursales, sucSort, sucSearch, 'sucWarning', {pen: 'sucThPen', pie: 'sucThPie'});
  document.getElementById('sucRowCount').textContent = `${count} de ${DATA.sucursales.length} sucursales`;
}
rerenderSuc();
document.querySelectorAll('#sucSortTabs .subtab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('#sucSortTabs .subtab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    sucSort = t.dataset.sort;
    rerenderSuc();
  });
});
document.getElementById('sucSearch').addEventListener('input', (e) => {
  sucSearch = e.target.value;
  rerenderSuc();
});
document.getElementById('suc-threshold').textContent = DATA.thresholds.sucursal;

let respSort = 'montoPie';
let respSearch = '';
function rerenderResp() {
  const count = renderRankingTable('respTbody', DATA.responsables, respSort, respSearch, 'respWarning', {pen: 'respThPen', pie: 'respThPie'});
  document.getElementById('respRowCount').textContent = `${count} de ${DATA.responsables.length} responsables`;
}
rerenderResp();
document.querySelectorAll('#respSortTabs .subtab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('#respSortTabs .subtab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    respSort = t.dataset.sort;
    rerenderResp();
  });
});
document.getElementById('respSearch').addEventListener('input', (e) => {
  respSearch = e.target.value;
  rerenderResp();
});
document.getElementById('resp-threshold').textContent = DATA.thresholds.responsable;

function renderHeatmap() {
  const wrap = document.getElementById('heatmap');
  const allMonths = [
    { key: 'enero', label: 'Enero' },
    { key: 'febrero', label: 'Febrero' },
    { key: 'marzo', label: 'Marzo' }
  ];

  const monthIdx = activeMonth === 'all' ? null : parseInt(activeMonth);
  const months = monthIdx !== null ? [allMonths[monthIdx]] : allMonths;

  let allCounts = [];
  months.forEach(m => (DATA.heatmap?.[m.key] || []).forEach(d => allCounts.push(d.trans)));
  const maxCount = Math.max(...allCounts, 1);

  function intensity(value) {
    if (value === 0) return 0;
    const r = value / maxCount;
    if (r < 0.1) return 1;
    if (r < 0.3) return 2;
    if (r < 0.55) return 3;
    if (r < 0.85) return 4;
    return 5;
  }

  let html = '<div class="heatmap-header"><div></div>';
  for (let d = 1; d <= 31; d++) {
    const show = d === 1 || d === 31 || d % 5 === 0;
    html += `<div style="opacity: ${show ? 0.8 : 0.3}">${d}</div>`;
  }
  html += '</div>';

  months.forEach(m => {
    html += '<div class="heatmap-row">';
    html += `<div class="heatmap-row-label">${m.label}</div>`;
    (DATA.heatmap?.[m.key] || []).forEach(d => {
      const i = intensity(d.trans);
      const showText = d.trans > 0;
      html += `<div class="heat-cell" data-i="${i}">${showText ? d.trans : ''}<div class="tooltip">${m.label} ${d.day} · ${d.trans} trans · ${fmtMoney(d.monto)}</div></div>`;
    });
    html += '</div>';
  });
  wrap.innerHTML = html;
}

function renderTercio() {
  const grid = document.getElementById('tercioGrid');
  if (!grid || !DATA.tercioMonthly) return;
  const monthIdx = activeMonth === 'all' ? null : parseInt(activeMonth);
  const key = monthIdx === null ? 'all' : `m${monthIdx}`;
  const t = DATA.tercioMonthly[key];
  if (!t) { grid.innerHTML = ''; return; }
  const total = t.total_trans;
  const buckets = [
    { key: 'inicio', lbl: 'Días 1 – 10 · Inicio', data: t.inicio },
    { key: 'medio', lbl: 'Días 11 – 20 · Medio', data: t.medio },
    { key: 'cierre', lbl: 'Días 21 – 31 · Cierre', data: t.cierre, featured: true }
  ];
  const max = Math.max(...buckets.map(b => b.data.trans));
  grid.innerHTML = buckets.map(b => {
    const pct = total ? (b.data.trans / total * 100).toFixed(1) : '0,0';
    const featured = b.featured && b.data.trans === max && b.data.trans > 0;
    return `
      <div class="tercio${featured ? ' featured' : ''}">
        <div class="tercio-lbl">${b.lbl}</div>
        <div class="tercio-val">${pct.toString().replace('.', ',')}%</div>
        <div class="tercio-sub">${fmtNum(b.data.trans)} transacciones · ${fmtMoney(b.data.monto)}</div>
        <div class="tercio-bar"><div class="tercio-bar-fill" style="width: ${pct}%"></div></div>
      </div>
    `;
  }).join('');
}

renderHeatmap();
renderTercio();
