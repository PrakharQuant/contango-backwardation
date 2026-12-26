import Chart from 'chart.js/auto';
import {
  futuresPrice,
  equityFuturesPrice,
  regime,
  regimeFromPrices,
  rollYield,
  annualizedRollYield,
  totalReturn,
  workedExampleRollYield,
  convergencePath,
  riskPremium,
  generateCurve,
  formatPercent,
  formatPrice,
} from './math';

function renderKatex() {
  if (typeof (window as any).renderMathInElement === 'function') {
    (window as any).renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      throwOnError: false,
    });
  }
  // Render all elements with data-katex (block formulas and inline math)
  document.querySelectorAll('[data-katex]').forEach((el) => {
    const tex = el.getAttribute('data-katex') || '';
    const displayMode = el.classList.contains('formula');
    if ((window as any).katex) {
      (window as any).katex.render(tex, el, { displayMode, throwOnError: false });
    }
  });
}

function setupCurveExplorer() {
  const s0 = document.getElementById('s0') as HTMLInputElement;
  const r = document.getElementById('r') as HTMLInputElement;
  const u = document.getElementById('u') as HTMLInputElement;
  const y = document.getElementById('y') as HTMLInputElement;
  const t = document.getElementById('t') as HTMLInputElement;
  const s0Val = document.getElementById('s0-val')!;
  const rVal = document.getElementById('r-val')!;
  const uVal = document.getElementById('u-val')!;
  const yVal = document.getElementById('y-val')!;
  const tVal = document.getElementById('t-val')!;
  const f0Out = document.getElementById('f0-out')!;
  const badge = document.getElementById('regime-badge')!;
  const canvas = document.getElementById('curve-chart') as HTMLCanvasElement;

  let chart: Chart | null = null;

  function update() {
    const params = {
      S0: +s0.value,
      r: +r.value,
      u: +u.value,
      y: +y.value,
      T: +t.value,
    };
    s0Val.textContent = formatPrice(params.S0);
    rVal.textContent = formatPercent(params.r);
    uVal.textContent = formatPercent(params.u);
    yVal.textContent = formatPercent(params.y);
    tVal.textContent = params.T.toFixed(2) + ' y';

    const F0 = futuresPrice(params);
    const reg = regime(params);
    f0Out.textContent = formatPrice(F0);
    badge.textContent = reg;
    badge.className = 'badge ' + reg;

    const net = params.r + params.u - params.y;
    const curve = generateCurve(params.S0, net, Math.max(params.T * 1.5, 1), 24);

    if (chart) chart.destroy();
    chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: curve.map((p) => p.T.toFixed(2)),
        datasets: [
          {
            label: 'Futures price',
            data: curve.map((p) => p.F),
            borderColor: '#3b82f6',
            tension: 0.3,
            pointRadius: 0,
          },
          {
            label: 'Spot',
            data: curve.map(() => params.S0),
            borderColor: '#94a3b8',
            borderDash: [5, 5],
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        scales: {
          x: { title: { display: true, text: 'Time to maturity (years)' } },
          y: { title: { display: true, text: 'Price' } },
        },
      },
    });
  }

  [s0, r, u, y, t].forEach((el) => el.addEventListener('input', update));
  update();
}

function setupConvergence() {
  const f0 = document.getElementById('conv-f0') as HTMLInputElement;
  const est = document.getElementById('conv-est') as HTMLInputElement;
  const t = document.getElementById('conv-t') as HTMLInputElement;
  const f0Val = document.getElementById('conv-f0-val')!;
  const estVal = document.getElementById('conv-est-val')!;
  const tVal = document.getElementById('conv-t-val')!;
  const rpOut = document.getElementById('rp-out')!;
  const canvas = document.getElementById('convergence-chart') as HTMLCanvasElement;

  let chart: Chart | null = null;

  function update() {
    const F0 = +f0.value;
    const EST = +est.value;
    const T = +t.value;
    f0Val.textContent = formatPrice(F0);
    estVal.textContent = formatPrice(EST);
    tVal.textContent = T.toFixed(2) + ' y';

    const rp = riskPremium(EST, F0);
    rpOut.textContent = formatPrice(rp) + ' (' + formatPercent(rp / F0) + ')';

    const path = convergencePath(F0, EST, T, 30);

    if (chart) chart.destroy();
    chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: path.map((p) => p.t.toFixed(2)),
        datasets: [
          {
            label: 'Futures price',
            data: path.map((p) => p.futures),
            borderColor: '#3b82f6',
            fill: false,
            tension: 0.2,
            pointRadius: 0,
          },
          {
            label: 'E[S_T]',
            data: path.map(() => EST),
            borderColor: '#10b981',
            borderDash: [4, 4],
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        scales: {
          x: { title: { display: true, text: 'Time elapsed (years)' } },
          y: { title: { display: true, text: 'Price' } },
        },
      },
    });
  }

  [f0, est, t].forEach((el) => el.addEventListener('input', update));
  update();
}

function setupRoll() {
  const near = document.getElementById('f-near') as HTMLInputElement;
  const far = document.getElementById('f-far') as HTMLInputElement;
  const dt = document.getElementById('delta-t') as HTMLInputElement;
  const spot = document.getElementById('spot-ret') as HTMLInputElement;
  const coll = document.getElementById('collat') as HTMLInputElement;
  const nearVal = document.getElementById('f-near-val')!;
  const farVal = document.getElementById('f-far-val')!;
  const dtVal = document.getElementById('delta-t-val')!;
  const spotVal = document.getElementById('spot-ret-val')!;
  const collVal = document.getElementById('collat-val')!;
  const ryOut = document.getElementById('ry-out')!;
  const aryOut = document.getElementById('ary-out')!;
  const trOut = document.getElementById('tr-out')!;

  function update() {
    const Fn = +near.value;
    const Ff = +far.value;
    const deltaT = +dt.value;
    const spotR = +spot.value;
    const collY = +coll.value;

    nearVal.textContent = formatPrice(Fn);
    farVal.textContent = formatPrice(Ff);
    dtVal.textContent = (deltaT * 12).toFixed(1) + ' mo';
    spotVal.textContent = formatPercent(spotR);
    collVal.textContent = formatPercent(collY);

    const ry = rollYield(Fn, Ff);
    const ary = annualizedRollYield(Fn, Ff, deltaT);
    const tr = totalReturn(spotR, ry, collY);

    ryOut.textContent = formatPercent(ry);
    aryOut.textContent = formatPercent(ary);
    trOut.textContent = formatPercent(tr);
  }

  [near, far, dt, spot, coll].forEach((el) => el.addEventListener('input', update));
  update();

  // Worked example (computed)
  const worked = workedExampleRollYield();
  document.getElementById('worked-ry')!.textContent =
    `roll yield = (100 − 105) / 105 = ${formatPercent(worked)} per month.`;
}

function setupEquity() {
  const s0 = document.getElementById('eq-s0') as HTMLInputElement;
  const r = document.getElementById('eq-r') as HTMLInputElement;
  const q = document.getElementById('eq-q') as HTMLInputElement;
  const t = document.getElementById('eq-t') as HTMLInputElement;
  const s0Val = document.getElementById('eq-s0-val')!;
  const rVal = document.getElementById('eq-r-val')!;
  const qVal = document.getElementById('eq-q-val')!;
  const tVal = document.getElementById('eq-t-val')!;
  const f0Out = document.getElementById('eq-f0')!;
  const badge = document.getElementById('eq-regime')!;

  function update() {
    const params = { S0: +s0.value, r: +r.value, q: +q.value, T: +t.value };
    s0Val.textContent = formatPrice(params.S0, 0);
    rVal.textContent = formatPercent(params.r);
    qVal.textContent = formatPercent(params.q);
    tVal.textContent = params.T.toFixed(2) + ' y';

    const F0 = equityFuturesPrice(params);
    const reg = regimeFromPrices(F0, params.S0);
    f0Out.textContent = formatPrice(F0, 1);
    badge.textContent = reg;
    badge.className = 'badge ' + reg;
  }

  [s0, r, q, t].forEach((el) => el.addEventListener('input', update));
  update();
}

function setupQuiz() {
  const form = document.getElementById('quiz-form') as HTMLFormElement;
  const result = document.getElementById('quiz-result')!;
  const answers = { q1: 'neg', q2: 'a', q3: 'b', q4: 'a', q5: 'b' };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let score = 0;
    const data = new FormData(form);
    (Object.keys(answers) as (keyof typeof answers)[]).forEach((q) => {
      if (data.get(q) === answers[q]) score++;
    });
    result.textContent = `You scored ${score} / 5.`;
    result.style.color = score >= 4 ? 'var(--accent-2)' : 'var(--danger)';
  });
}

function setupPrint() {
  document.getElementById('print-btn')?.addEventListener('click', () => window.print());
}

document.addEventListener('DOMContentLoaded', () => {
  renderKatex();
  setupCurveExplorer();
  setupConvergence();
  setupRoll();
  setupEquity();
  setupQuiz();
  setupPrint();
});
