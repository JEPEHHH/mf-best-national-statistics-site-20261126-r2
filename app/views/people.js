import { ageBands, populationSeries, urbanSeries } from '../data/national.js';
import { bars, trend, ranked, donut, palette } from '../charts.js';

export function renderPeople(el) {
  el.innerHTML = `
    <div class="wrap page-title">
      <div class="eyebrow">People · 2024 snapshot</div>
      <h1>Who lives here</h1>
      <p class="intro">Five years of population growth, a largely young age structure, and a country that is becoming more urban every year. Every chart below is built from the figures in its caption.</p>
    </div>
    <div class="wrap">
      <div class="cards">
        ${fact('281.2', 'Population', 'million', 'Mid-2024 estimate · BPS')}
        ${fact('67.3', 'Working age', 'percent, 15–64', '2024 projection · BPS')}
        ${fact('57.3', 'Urban', 'percent', 'Up from 53.7% in 2020 · BPS')}
        ${fact('30.2', 'Median age', 'years', '2024 estimate · BPS')}
      </div>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Long view</div><h2>Population and cities</h2></div>
          <p>Choose a series. The axis unit and the source year sit beside every chart.</p></div>
        <div class="controls" id="peopleControls">
          <button class="chip on" data-pick="pop">Population</button>
          <button class="chip" data-pick="urban">Urban share</button>
          <button class="chip" data-pick="growth">Year-on-year change</button>
        </div>
        <div class="panel chart-panel"><h3 id="peopleChartTitle">Population, mid-year</h3><p class="sub" id="peopleChartSub">Millions, 2020–2024 · BPS</p><div id="peopleChart"></div></div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Structure</div><h2>Five age bands</h2></div>
          <p>The share by age tells a different story from the total: a large working-age core and a small but growing older group.</p></div>
        <div class="grid-2">
          <div class="panel"><h3>Share of total population</h3><p class="sub">Percent, 2024</p>${bars(ageBands.map((b, i) => ({ label: b.label, value: b.value, display: b.value + '%' })), { unit: '% of population', color: palette.phosMid, width: 620, label: 'Share of population by age band, 2024' })}<p class="note">BPS 2020 Census with 2024 projection.</p></div>
          <div class="panel"><h3>Dependency at a glance</h3><p class="sub">Every 100 people aged 15–64 support roughly 49 others</p>
            <div class="donut-row">
              ${donut([{ label: '15–64', value: 67.3, color: palette.phosMid }, { label: '0–14', value: 24.2, color: palette.danger }, { label: '65+', value: 8.5, color: palette.amber }], { label: 'Age structure shares', center: '49', centerLabel: 'per 100 workers' })}
              <div class="legend vertical"><span><i style="background:${palette.phosMid}"></i>Working age <b class="pct">67.3%</b></span><span><i style="background:${palette.danger}"></i>Children <b class="pct">24.2%</b></span><span><i style="background:${palette.amber}"></i>Older <b class="pct">8.5%</b></span></div>
            </div>
            <p class="note">Calculated from the same BPS age-band shares. Ratios are rounded.</p>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Concentration</div><h2>Four populous provinces</h2></div></div>
        <div class="panel">${ranked([
          { label: 'Jawa Barat', value: 50.8, display: '50.8 juta' },
          { label: 'Jawa Timur', value: 41.1, display: '41.1 juta' },
          { label: 'Jawa Tengah', value: 37.8, display: '37.8 juta' },
          { label: 'Sumatera Utara', value: 15.6, display: '15.6 juta' }
        ], { labelW: 190, width: 800, color: palette.amber, label: 'Population of four provinces, millions, 2024' })}
        <p class="note">Together these four provinces hold about 52% of the national population. BPS provincial estimates, 2024.</p></div>
      </section>
      <p class="note" style="padding:24px 0 8px">See the <a href="#/sources">Sources page</a> for release names and years behind every figure.</p>
    </div>`;

  const host = el.querySelector('#peopleChart');
  const title = el.querySelector('#peopleChartTitle');
  const sub = el.querySelector('#peopleChartSub');
  const chips = [...el.querySelectorAll('[data-pick]')];
  function draw(pick) {
    let rows;
    if (pick === 'pop') {
      rows = populationSeries.map(r => ({ label: String(r.year), value: r.value, display: r.value.toFixed(1) }));
      title.textContent = 'Population, mid-year'; sub.textContent = 'Millions, 2020–2024 · BPS';
      host.innerHTML = trend(rows, { unit: 'million people', color: palette.amber, width: 1060, label: 'Mid-year population, millions, 2020 to 2024' });
    } else if (pick === 'urban') {
      rows = urbanSeries.map(r => ({ label: String(r.year), value: r.value, display: r.value.toFixed(1) + '%' }));
      title.textContent = 'Urban share'; sub.textContent = 'Percent of population, 2020–2024 · BPS';
      host.innerHTML = bars(rows, { unit: '% of population', color: palette.phosMid, width: 1060, label: 'Urban share of population, percent, 2020 to 2024' });
    } else {
      rows = populationSeries.slice(1).map((r, i) => ({ label: String(r.year), value: +(r.value - populationSeries[i].value).toFixed(1), display: '+' + (r.value - populationSeries[i].value).toFixed(1) }));
      title.textContent = 'Year-on-year increase'; sub.textContent = 'Millions added each year, 2021–2024 · BPS';
      host.innerHTML = bars(rows, { unit: 'million people added', color: palette.amber, width: 1060, label: 'People added each year, millions, 2021 to 2024' });
    }
    chips.forEach(c => c.classList.toggle('on', c.dataset.pick === pick));
  }
  chips.forEach(c => c.addEventListener('click', () => draw(c.dataset.pick)));
  draw('pop');
}

function fact(value, label, unit, src) {
  return `<div class="card"><div class="label">${label}</div><div class="value">${value} <em>${unit}</em></div><div class="src">${src}</div></div>`;
}
