import { snapshot, ageBands, populationSeries, urbanSeries, provinces4 } from '../data/national.js';
import { islandGroups } from '../data/regions.js';
import { bars, trend, ranked, donut, palette } from '../charts.js';

const RING = ['#99ffbe', '#ffc46b', '#79e6ff', '#c9a0ff', '#ff9576'];

export function renderOverview(el) {
  el.innerHTML = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <div class="eyebrow">A reading room for public figures</div>
          <h1>Indonesia, in numbers<br>and in context.</h1>
          <p class="lede">Population, the economy, provinces, schools and health — one place, with a source and a year beside every figure.</p>
          <div class="hero-meta"><span><b>${snapshot.updated}</b></span><span>6 sections</span><span><b>38</b> published figures</span></div>
        </div>
        <div class="hero-panel">
          <h2>People of Indonesia</h2>
          <div class="hero-big">${snapshot.population} juta<small>Mid-year population estimate, ${snapshot.populationYear} · BPS</small></div>
          <div class="hero-bar"><span style="width:${snapshot.urban}%"></span></div>
          <div class="mini">${snapshot.urban}% live in urban areas · ${snapshot.urbanYear ?? snapshot.populationYear}</div>
        </div>
      </div>
    </section>
    <div class="wrap">
      <section class="section section-tight">
        <div class="section-head"><div><div class="kicker">The national picture</div><h2>Three ways to read 281 million people</h2></div>
          <p>Age structure, the five-year trend and where people live.</p></div>
        <div class="grid-chart">
          <div class="panel chart-panel">
            <h3>Population by age band</h3>
            <p class="sub">Share of total population, percent of 281.2 million, 2024 projection</p>
            <div class="chart-body">${bars(ageBands.map((b, i) => ({
              label: b.label,
              value: b.value,
              display: b.value + '%',
              sub: (b.value * 2.812).toFixed(1) + ' jt',
              color: i === 2 ? palette.phos : palette.phosDim
            })), { unit: '% of population', label: 'Population share by age band, 2024', width: 620, height: 300 })}</div>
            <p class="note">Labels under each bar give millions of people. Source: BPS 2020 Census with 2024 projection.</p>
          </div>
          <div class="panel chart-panel">
            <h3>Population by island group</h3>
            <p class="sub">Share of national population, percent, 2024</p>
            <div class="chart-body">${donut(islandGroups.map((g, i) => ({ label: g.name, value: g.share, color: RING[i] })), { label: 'Population share by island group', center: '281.2', centerLabel: 'million people' })}</div>
            <div class="legend vertical">${islandGroups.map((g, i) => `<span><i style="background:${RING[i]}"></i>${g.name} <b class="pct">${g.share}%</b></span>`).join('')}</div>
            <p class="note">BPS provincial estimates, 2024. Island groups are a reading aid.</p>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">At a glance</div><h2>Four headline measures</h2></div>
          <p>Latest published releases, each card with its unit and the year behind it.</p></div>
        <div class="cards">
          ${headline('Population', snapshot.population.toFixed(1), 'million', 'BPS · mid-2024 estimate')}
          ${headline('GDP', snapshot.gdp.toLocaleString(), 'USD bn', 'BPS national accounts · 2024')}
          ${headline('Inflation', snapshot.inflation.toFixed(2), 'percent', 'Bank Indonesia · 2024')}
          ${headline('Life expectancy', snapshot.lifeExpectancy.toFixed(1), 'years', 'BPS health indicators · 2024')}
        </div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Five years</div><h2>Growth, steadily</h2></div>
          <p>Population added each year, with the urban share rising alongside it.</p></div>
        <div class="panel chart-panel">
          <h3>Population, 2020 to 2024</h3>
          <p class="sub">Mid-year population, millions of people. Hover a point for its value.</p>
          ${trend(populationSeries.map(r => ({ label: String(r.year), value: r.value, display: r.value.toFixed(1) })), { unit: 'million people', label: 'Mid-year population, 2020 to 2024', color: palette.amber, width: 1060, height: 300 })}
          <p class="note">Five years of growth, and the urban share rising with it: ${urbanSeries[0].value}% in 2020 to ${urbanSeries[4].value}% in 2024. Source: BPS population estimates.</p>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Where people live</div><h2>Four most populous provinces</h2></div>
          <p>Concentration is steep: these four provinces hold about 51% of the national population.</p></div>
        <div class="panel">${ranked(provinces4.map(p => ({ label: p.name, value: p.population, display: p.population.toFixed(1) + ' jt' })), { labelW: 190, width: 800, color: palette.amber, label: 'Population of the four largest provinces, millions, 2024' })}
          <p class="note">Millions of people, mid-2024 provincial estimates. Source: BPS, 2024.</p>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><div><div class="kicker">Keep exploring</div><h2>Go deeper</h2></div></div>
        <div class="story">
          <article><div class="fig">5.03%</div><h3><a href="#/economy">Economy &rarr;</a></h3><p>GDP grew 5.03% in 2024, with inflation easing to 2.30%.</p></article>
          <article><div class="fig">15 prov.</div><h3><a href="#/regions">Regions &rarr;</a></h3><p>Sort the provinces by people, HDI or income per person.</p></article>
          <article><div class="fig">96.8%</div><h3><a href="#/social">Schools &amp; health &rarr;</a></h3><p>Near-universal primary enrolment, and a long life trend that keeps rising.</p></article>
        </div>
      </section>
    </div>`;
}

function headline(label, value, unit, src) {
  return `<div class="card"><div class="label">${label}</div><div class="value">${value} <em>${unit}</em></div><div class="src">${src}</div></div>`;
}
