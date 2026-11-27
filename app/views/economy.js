import { gdpSeries, growthSeries, inflationSeries, sectors, trade } from '../data/economy.js';
import { bars, trend, ranked, donut, palette } from '../charts.js';

export function renderEconomy(el) {
  el.innerHTML = `
    <div class="wrap page-title">
      <div class="eyebrow">Economy · 2024 snapshot</div>
      <h1>Output, prices and trade</h1>
      <p class="intro">Growth held near 5% for a third straight year while inflation eased. This page puts the national accounts, the price series and the make-up of output next to each other.</p>
    </div>
    <div class="wrap">
      <div class="cards">
        ${f('1,403', 'GDP', 'USD billion', 'Nominal, 2024 · BPS national accounts')}
        ${f('5.03', 'Real growth', 'percent', '2024 · BPS national accounts')}
        ${f('2.30', 'Inflation', 'percent', '2024 · Bank Indonesia')}
        ${f('28.9', 'Trade surplus', 'USD billion', 'Exports minus imports, 2024 · BPS')}
      </div>
      <section class="section">
        <div class="section-head"><div><div class="kicker">The long series</div><h2>Growth and prices</h2></div>
          <p>Switch between the level of output, the pace of growth and consumer prices. Each switch redraws the chart from local data.</p></div>
        <div class="controls" id="econControls">
          <button class="chip on" data-econ="gdp">GDP level</button>
          <button class="chip" data-econ="growth">Real growth</button>
          <button class="chip" data-econ="inflation">Inflation</button>
        </div>
        <div class="panel chart-panel"><h3 id="econTitle">Gross domestic product</h3><p class="sub" id="econSub">USD billion, nominal, 2019–2024</p><div id="econChart"></div></div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Where output comes from</div><h2>Six sector shares</h2></div>
          <p>Manufacturing is the single largest sector; services and other activities together make up nearly a third of GDP.</p></div>
        <div class="grid-chart">
          <div class="panel"><h3>Value added by sector</h3><p class="sub">Percent of GDP, 2024</p>${ranked(sectors.map(s => ({ label: s.label, value: s.value, display: s.value.toFixed(1) + '%' })), { labelW: 175, width: 720, color: palette.amber, label: 'Sector share of GDP, percent, 2024' })}<p class="note">BPS national accounts, 2024. Shares are rounded to one decimal.</p></div>
          <div class="panel"><h3>The big three</h3><p class="sub">A simplified grouping of the same shares</p>
            <div class="donut-row">
              ${donut([
                { label: 'Manufacturing', value: 18.6, color: palette.danger },
                { label: 'Trade & transport', value: 17.8, color: palette.phosMid },
                { label: 'Other activities', value: 63.6, color: palette.amber }
              ], { label: 'Grouped sector shares', center: '36.4%', centerLabel: 'goods & trade' })}
              <div class="legend vertical"><span><i style="background:${palette.danger}"></i>Manufacturing <b class="pct">18.6%</b></span><span><i style="background:${palette.phosMid}"></i>Trade &amp; transport <b class="pct">17.8%</b></span><span><i style="background:${palette.amber}"></i>All other <b class="pct">63.6%</b></span></div>
            </div>
            <p class="note">Grouped from the BPS sector table; percentages rounded.</p>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">External accounts</div><h2>Trade in 2024</h2></div>
          <p>Exports exceeded imports by about USD 29 billion. Destination shares show where the exports went.</p></div>
        <div class="grid-2">
          <div class="panel"><h3>Exports and imports</h3><p class="sub">USD billion, 2024</p>
            ${bars([{ label: 'Exports', value: trade.exports, display: '261.6' }, { label: 'Imports', value: trade.imports, display: '232.7' }], { unit: 'USD billion', color: palette.phosMid, width: 560, height: 280, label: 'Exports and imports, USD billion, 2024' })}
            <p class="note">BPS trade statistics, 2024.</p>
          </div>
          <div class="panel"><h3>Top export destinations</h3><p class="sub">Share of exports, percent, 2024</p>
            ${ranked(trade.partners.map(p => ({ label: p.name, value: p.value, display: p.value.toFixed(1) + '%' })), { labelW: 150, color: palette.amber, label: 'Top export destinations, share of exports, 2024' })}
          </div>
        </div>
      </section>
      <p class="note" style="padding:24px 0 8px">All releases are named on the <a href="#/sources">Sources page</a>.</p>
    </div>`;

  const host = el.querySelector('#econChart');
  const title = el.querySelector('#econTitle');
  const sub = el.querySelector('#econSub');
  const chips = [...el.querySelectorAll('[data-econ]')];
  function draw(pick) {
    if (pick === 'gdp') {
      host.innerHTML = trend(gdpSeries.map(r => ({ label: String(r.year), value: r.value, display: String(r.value) })), { unit: 'USD billion', color: palette.phos, width: 1060, label: 'Nominal GDP, USD billion, 2019 to 2024' });
      title.textContent = 'Gross domestic product'; sub.textContent = 'USD billion, nominal, 2019–2024';
    } else if (pick === 'growth') {
      host.innerHTML = bars(growthSeries.map(r => ({ label: String(r.year), value: r.value, display: r.value.toFixed(2) + '%' })), { unit: 'percent change', color: palette.phosMid, zero: true, width: 1060, label: 'Real GDP growth, percent per year, 2019 to 2024' });
      title.textContent = 'Real GDP growth'; sub.textContent = 'Percent per year, 2019–2024';
    } else {
      host.innerHTML = bars(inflationSeries.map(r => ({ label: String(r.year), value: r.value, display: r.value.toFixed(2) + '%' })), { unit: 'percent a year', color: palette.amber, width: 1060, label: 'Consumer price inflation, percent a year, 2020 to 2024' });
      title.textContent = 'Consumer price inflation'; sub.textContent = 'Annual average, percent, 2020–2024';
    }
    chips.forEach(c => c.classList.toggle('on', c.dataset.econ === pick));
  }
  chips.forEach(c => c.addEventListener('click', () => draw(c.dataset.econ)));
  draw('gdp');
}

function f(value, label, unit, src) {
  return `<div class="card"><div class="label">${label}</div><div class="value">${value} <em>${unit}</em></div><div class="src">${src}</div></div>`;
}
