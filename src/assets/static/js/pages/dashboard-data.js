const DATA_URL = 'assets/static/data/data.json';

const $ = (id) => document.getElementById(id);
const el = (tag, cls = '', text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;   // safe: no innerHTML with data
  return n;
};
const img = (src, alt = '', cls = '') => {
  const i = el('img', cls);
  i.src = src;
  i.alt = alt;
  return i;
};

async function loadData() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`Could not load data (${res.status})`);
  return res.json();
}

function renderStore(s) {
  $('store-user').textContent = s.user;
  $('store-name').textContent = s.name;
  $('store-avatar').src = s.avatar;
}

function renderKpis(kpis) {
  $('kpi-row').replaceChildren(...kpis.map(k => {
    const col = el('div', 'col-6 col-lg-3 col-md-6');
    const card = el('div', 'card'), body = el('div', 'card-body px-4 py-4-5');
    const row = el('div', 'row');
    const left = el('div', 'col-md-4 col-lg-12 col-xl-12 col-xxl-5 d-flex justify-content-start');
    const icon = el('div', `stats-icon ${k.color} mb-2`);
    icon.append(el('i', k.icon));
    left.append(icon);
    const right = el('div', 'col-md-8 col-lg-12 col-xl-12 col-xxl-7');
    const up = Number(k.trend ?? 0) >= 0;
    right.append(
      el('h6', 'text-muted font-semibold', k.title),
      el('h6', 'font-extrabold mb-0', `${k.prefix ?? ''}${Number(k.value ?? 0).toLocaleString('en-IN')}`),
      el('small', up ? 'text-success' : 'text-danger', `${up ? '▲' : '▼'} ${Math.abs(Number(k.trend ?? 0))}%`)
    );
    row.append(left, right); body.append(row); card.append(body); col.append(card);
    return col;
  }));
}

function renderRegions(regions) {
  const box = $('region-list');
  box.replaceChildren();
  regions.forEach((r, i) => {
    const item = el('div', 'mb-3');
    const head = el('div', 'd-flex justify-content-between align-items-center mb-1');
    const name = el('h5', 'mb-0', r.name);
    name.style.borderLeft = `10px solid ${r.color}`; name.style.paddingLeft = '10px';
    head.append(name, el('h5', 'mb-0', Number(r.total ?? 0).toLocaleString('en-IN')));
    const chart = el('div'); chart.id = `chart-region-${i}`;
    item.append(head, chart);
    box.append(item);
    new ApexCharts(chart, {
      chart: { type: 'area', height: 80, sparkline: { enabled: true } },
      series: [{ name: r.name, data: r.trend }], colors: [r.color], stroke: { width: 2, curve: 'smooth' }
    }).render();
  });
}

function renderOrders(orders) {
  const badge = { Paid: 'success', Pending: 'warning', Failed: 'danger' };
  const rows = orders.map(o => {
    const tr = el('tr');
    const td1 = el('td', 'col-3'), wrap = el('div', 'd-flex align-items-center');
    const av = el('div', 'avatar avatar-md'); av.append(img(o.avatar, o.customer));
    wrap.append(av, el('p', 'font-bold ms-3 mb-0', o.customer)); td1.append(wrap);
    const td4 = el('td'); td4.append(el('span', `badge bg-${badge[o.status] ?? 'secondary'}`, o.status));
    tr.append(td1, el('td', '', o.category), el('td', '', `₹${Number(o.amount ?? 0).toLocaleString('en-IN')}`), td4);
    return tr;
  });
  $('orders-body').replaceChildren(...(rows.length ? rows : [(() => {
    const tr = el('tr'), td = el('td', 'text-center text-muted', 'No orders found'); td.colSpan = 4; tr.append(td); return tr;
  })()]));
}

function renderTopCustomers(list) {
  $('top-customers').replaceChildren(...list.map(c => {
    const row = el('div', 'recent-message d-flex px-4 py-3');
    const av = el('div', 'avatar avatar-lg'); av.append(img(c.avatar, c.name));
    const name = el('div', 'name ms-4');
    name.append(el('h5', 'mb-1', c.name), el('h6', 'text-muted mb-0', c.handle));
    row.append(av, name); return row;
  }));
}

function renderCharts(d) {
  new ApexCharts($('chart-revenue'), {
    chart: { type: 'area', height: 300, toolbar: { show: false } },
    colors: ['#435ebe'],
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2 },
    series: d.revenueChart.series, xaxis: { categories: d.revenueChart.labels }
  }).render();
  new ApexCharts($('chart-category'), {
    chart: { type: 'donut', height: 300 },
    colors: ['#435ebe', '#55c6e8', '#198754'],
    legend: { position: 'bottom' },
    series: d.categoryChart.series, labels: d.categoryChart.labels
  }).render();
}

function setupFilters(orders) {
  const apply = () => {
    const q = $('order-search').value.trim().toLowerCase();
    const st = $('order-status').value;
    renderOrders(orders.filter(o =>
      (!q || (o.customer ?? '').toLowerCase().includes(q)) && (!st || o.status === st)));
  };
  $('order-search').addEventListener('input', apply);
  $('order-status').addEventListener('change', apply);
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const d = await loadData();
    renderStore(d.store);
    renderKpis(d.kpis);
    renderOrders(d.orders);
    renderTopCustomers(d.topCustomers);
    setupFilters(d.orders);

    if (typeof ApexCharts === 'undefined') {
      const msg = 'ApexCharts failed to load. Check assets/extensions/apexcharts/apexcharts.min.js';
      console.error(msg);
      $('chart-revenue').replaceChildren(el('div', 'alert alert-warning mb-0', msg));
      return;
    }
    renderCharts(d);
    renderRegions(d.regions);
  } catch (err) {
    $('kpi-row').replaceChildren(el('div', 'alert alert-danger', err.message));
  }
});