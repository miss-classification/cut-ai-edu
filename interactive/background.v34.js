// CUT! background chapter (v34): ways to get long-tail data, and online vs offline test-time scaling.
// No network calls, no dependencies.
(() => {
  const root = document.getElementById('background');
  if (!root) return;
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));

  // Shared tab helper: marks the selected button and calls render(key).
  function tabs(buttons, attr, render, role = 'aria-selected') {
    buttons.forEach((b) => b.addEventListener('click', () => {
      buttons.forEach((o) => o.setAttribute(role, String(o === b)));
      render(b.dataset[attr]);
    }));
    buttons.forEach((b) => b.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const i = buttons.indexOf(b) + (e.key === 'ArrowRight' ? 1 : -1);
      const next = buttons[(i + buttons.length) % buttons.length];
      next.focus(); next.click(); e.preventDefault();
    }));
    const start = buttons.find((b) => b.getAttribute(role) === 'true') || buttons[0];
    render(start.dataset[attr]);
  }


  /* ---------- 0. Key terms ---------- */
  const TERMS = [
    ['Inference', 'Using a trained model to produce an output from new inputs. “Test time” means the same thing.'],
    ['Test-time scaling', 'Spending more compute during inference, for example by generating more candidates or reasoning longer, instead of training a bigger model.'],
    ['Pretrained model', 'A model someone else has already trained, at great cost, to have general skills like understanding images or generating video. You put it to work on your task by giving it inputs and prompts, without necessarily training or fine-tuning it yourself.'],
    ['Seed', 'A number that fixes the random starting noise. Change the seed and the model produces a different output.'],
    ['Take', 'One generated clip. As in filmmaking, you shoot several takes and keep the best.'],
    ['Best-of-N', 'Generate N candidates, score them, and keep the highest-ranked one that passes every check.'],
    ['Verifier', 'Anything that judges a candidate against stated criteria: a person, a script, or a model.'],
    ['Gate', 'A pass-or-fail requirement checked before ranking. A take that fails a gate is rejected, whatever its other scores.'],
    ['Abstain', 'Keep no candidate, because none passes the gates.'],
    ['VLM', 'Vision-language model. It reads images or video frames plus a text question, and answers in text.'],
  ];
  const termBox = $('.bg34-terms'), termDef = $('.bg34-term-def');
  if (termBox) {
    termBox.innerHTML = TERMS.map(([t], k) => `<button type="button" role="tab" aria-selected="${k === 0}" data-term="${k}">${t}</button>`).join('');
    tabs($$('.bg34-terms button'), 'term', (k) => { const [t, d] = TERMS[+k]; termDef.innerHTML = `<b>${t}.</b> ${d}`; });
  }

  /* ---------- 1. Ways to get tail data ---------- */
  const SOURCES = [
    { r: [3, 1, 2, 1], text: 'You get real sensors and real physics, but fog arrives on its own schedule, often far from the road you need. Every rare clip also requires manual labeling.' },
    { r: [3, 2, 3, 1], text: 'Rain machines, glare lamps, and foam pedestrians are repeatable and safe. However, a closed track cannot recreate dense fog over a busy city intersection.' },
    { r: [1, 3, 3, 3], text: 'A physics formula for how fog scatters light can add fog to clear frames instantly and precisely. It changes only pixel brightness, so it cannot add wet roads, reflections, spray, or snow settling on surfaces.' },
    { r: [2, 3, 3, 2.5], hi: true, text: '<b>An emerging approach.</b> A <b>video generative model</b> learns how scenes look and move from large amounts of footage, then produces new frames. Give it a real drive (guided by the drive’s edge map) plus a text prompt describing the weather, and it restages the same street in fog, rain, or snow. Each random seed produces a different <i>take</i> (one generated clip), and some takes will be wrong. <b>That is why this lesson needs a verifier.</b>' },
  ];

  // One small illustration per data source (decorative; the text carries the meaning).
  // A 31-day month starting on a Wednesday: c = clear, r = rain, f = fog (seen elsewhere).
  const DAYS = 'ccrcccccccrccccccrccccfcccrcccc';
  const LEAD = 2, TRAIL = 35 - LEAD - DAYS.length;
  const VIZ = [
    () => `<div class="sv sv-wait" aria-hidden="true"><div class="wallcal">
        <div class="rings"><i></i><i></i></div>
        <div class="month"><b>JULY</b><span>test-route log</span></div>
        <div class="wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<span>${d}</span>`).join('')}</div>
        <div class="days">${'<i class="pad"></i>'.repeat(LEAD)}${DAYS.split('').map((c, k) => `<i class="d ${c}" style="--i:${k}"><small>${k + 1}</small><u></u>${c === 'f' ? '<em>fog · 200 km away</em>' : ''}</i>`).join('')}${'<i class="pad"></i>'.repeat(TRAIL)}</div>
      </div><p class="cap"><span><u class="c"></u>clear</span><span><u class="r"></u>rain</span><span><u class="f"></u>fog</span><b>Fog on your test route this month: 0 days</b></p></div>`,
    () => `<div class="sv sv-trackwrap" aria-hidden="true"><svg class="sv-track" viewBox="0 0 320 180">
        <defs><pattern id="svRain" width="6" height="8" patternUnits="userSpaceOnUse"><line x1="4" y1="0" x2="2" y2="8" stroke="#8fc8ff" stroke-width="1"><animateTransform attributeName="transform" type="translate" from="0 -8" to="0 8" dur=".5s" repeatCount="indefinite"/></line></pattern></defs>
        <rect x="0" y="0" width="320" height="180" fill="#0c1a12"/>
        <path id="svOval" d="M70 40 H250 A50 50 0 0 1 250 140 H70 A50 50 0 0 1 70 40Z" fill="none" stroke="#3a4650" stroke-width="18"/>
        <path d="M70 40 H250 A50 50 0 0 1 250 140 H70 A50 50 0 0 1 70 40Z" fill="none" stroke="#e8e2c4" stroke-width="1" stroke-dasharray="6 6" opacity=".5"/>
        <rect x="96" y="22" width="60" height="36" fill="url(#svRain)"/><text x="126" y="15" text-anchor="middle">rain rig</text>
        <polygon points="300,90 238,122 238,158" fill="#ffd27a" opacity=".25"><animate attributeName="opacity" values=".1;.45;.1" dur="2s" repeatCount="indefinite"/></polygon><circle cx="302" cy="90" r="6" fill="#ffd27a"/><text x="296" y="76" text-anchor="end">glare lamp</text>
        <g><circle cx="0" cy="-10" r="3.5" fill="#f3c39a"/><rect x="-3" y="-6" width="6" height="11" rx="2" fill="#f3c39a"/><animateTransform attributeName="transform" type="translate" values="160 128;160 152;160 128" dur="3.2s" repeatCount="indefinite"/></g>
        <text x="160" y="174" text-anchor="middle">foam pedestrian</text>
        <g><rect x="-8" y="-5" width="16" height="10" rx="3" fill="#7ee7e1"/><animateMotion dur="5s" repeatCount="indefinite" rotate="auto"><mpath href="#svOval"/></animateMotion></g>
        <text x="160" y="94" text-anchor="middle" class="big">same loop, every lap</text>
      </svg></div>`,
    () => `<div class="sv sv-physics" aria-hidden="true"><div class="frame2"><i class="clear"></i><i class="fogged"></i><b class="wipe"></b></div><p class="formula">I = J·t + A·(1 − t),&nbsp; t = e<sup>−βd</sup></p><p class="chips"><span class="y">✓ haze</span><span class="n">✕ wet road</span><span class="n">✕ reflections</span><span class="n">✕ snow on cars</span></p></div>`,
    () => `<div class="sv sv-gen" aria-hidden="true">
        <div class="ins">
          <figure><img src="studio-media/source.jpg" alt=""><figcaption>real drive (video input)</figcaption></figure>
          <div class="promptbox"><small>TEXT PROMPT</small><p><span>…Moderate fog fills the street: distant buildings are softened…</span><span>…Steady rain falls across the street: the road is dark and wet…</span><span>…Light-to-moderate snow falls across the street…</span></p></div>
        </div>
        <i class="arr">→</i>
        <figure class="out"><img src="media/posters/take-01.jpg" alt=""><img src="studio-media/rain-01.jpg" alt=""><img src="studio-media/snow-01.jpg" alt=""><figcaption><span>output video: fog</span><span>output video: rain</span><span>output video: snow</span></figcaption></figure>
      </div>`,
  ];
  const AXES = ['Realism', 'Control over conditions', 'Safety', 'Cheap per rare clip'];
  const dots = (n) => '<i class="on"></i>'.repeat(Math.floor(n)) + (n % 1 ? '<i class="half"></i>' : '') + '<i></i>'.repeat(3 - Math.ceil(n));
  const srcPanel = $('.bg34-source-panel');
  tabs($$('.bg34-sources button'), 'src', (i) => {
    const s = SOURCES[+i];
    srcPanel.className = 'bg34-source-panel' + (s.hi ? ' hi' : '');
    srcPanel.innerHTML = `<div class="sv-wrap">${VIZ[+i]()}</div><div class="sv-copy"><div class="bg34-ratings">${AXES.map((a, k) => `<p><span>${a}</span><b aria-label="${s.r[k]} of 3">${dots(s.r[k])}</b></p>`).join('')}</div><p>${s.text}</p></div><small>Illustrations are simplified. Ratings are the authors’ qualitative judgments, not measurements.</small>`;
    syncMotion();
  });
  function syncMotion() {
    const p = document.documentElement.classList.contains('motion-paused');
    const v = srcPanel.querySelector('video');
    if (v) { v.muted = true; if (p) v.pause(); else v.play().catch(() => {}); }
    const svg = srcPanel.querySelector('svg.sv-track');
    if (svg) { if (p) svg.pauseAnimations(); else svg.unpauseAnimations(); }
  }
  new MutationObserver(syncMotion).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* ---------- 2. Online vs offline ---------- */
  const pipe = $('.bg34-pipe');
  tabs($$('.bg34-mode button'), 'mode', (m) => {
    pipe.dataset.mode = m;
    const fac = document.querySelector('.bg34-factory');
    if (fac) fac.hidden = m !== 'offline';
  }, 'aria-checked');
})();

// ---------- Animated figures: fleet log (01) and data factory (02) ----------
(() => {
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduce.matches || html.classList.contains('motion-paused');
  const onScreen = (el, cb) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { threshold: 0.2 }).observe(el);
  };

  /* ----- Fleet log ----- */
  const fleet = document.querySelector('.bg34-fleet');
  if (fleet) {
    // Illustrative shares of miles by condition (not real fleet statistics).
    const COND = [
      { k: 'clear', name: 'Clear day', p: 0.76 },
      { k: 'rain', name: 'Rain', p: 0.13 },
      { k: 'night', name: 'Night', p: 0.09 },
      { k: 'fog', name: 'Dense fog', p: 0.016, rare: true },
      { k: 'snow', name: 'Snow at dawn', p: 0.004, rare: true },
    ];
    // Filmstrip: 30 frames, mostly clear, with exactly one fog and one snow frame.
    const seq = 'cccrcccncccccrcfcccnccrcccccsc'.split('').map((c) => ({ c: 'clear', r: 'rain', n: 'night', f: 'fog', s: 'snow' }[c]));
    const frame = (k) => `<span class="frame ${k}${k === 'fog' || k === 'snow' ? ' rare' : ''}">${k === 'fog' ? '<em>FOG</em>' : k === 'snow' ? '<em>SNOW</em>' : ''}</span>`;
    const track = fleet.querySelector('.bg34-tape-track');
    track.innerHTML = seq.map(frame).join('') + seq.map(frame).join('');
    const tally = fleet.querySelector('.bg34-tally');
    tally.innerHTML = COND.map((c) => `<p class="${c.rare ? 'rare' : ''}"><span>${c.name}</span><i><b data-k="${c.k}"></b></i><span data-n="${c.k}">0 mi</span></p>`).join('');
    const milesEl = fleet.querySelector('#fleetMiles');
    const counts = Object.fromEntries(COND.map((c) => [c.k, 0]));
    let miles = 0, visible = false;
    const speed = 10; // fixed pace: fast enough to watch the tallies diverge
    const poisson = (l) => { if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * (Math.random() * 2 - 1) * 1.2)); let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; };
    const fmt = (n) => n.toLocaleString('en-US');
    const render = () => {
      milesEl.textContent = fmt(miles);
      const max = Math.max(1, counts.clear);
      COND.forEach((c) => {
        tally.querySelector(`b[data-k="${c.k}"]`).style.width = (counts[c.k] / max * 100).toFixed(2) + '%';
        const share = miles ? (counts[c.k] / miles * 100) : 0;
        tally.querySelector(`[data-n="${c.k}"]`).textContent = `${fmt(counts[c.k])} mi · ${share.toFixed(1)}%`;
      });
    };
    const tick = () => {
      if (!visible || paused()) return;
      const add = 6 * speed;
      miles += add;
      let assigned = 0;
      COND.slice(1).forEach((c) => { const n = poisson(add * c.p); counts[c.k] += n; assigned += n; });
      counts.clear += Math.max(0, add - assigned);
      render();
    };
    render();
    setInterval(tick, 120);
    onScreen(fleet, (v) => { visible = v; });
    track.style.setProperty('--tape', '22s');
  }

  /* ----- Data factory ----- */
  const fac = document.querySelector('.bg34-factory');
  if (fac) {
    const VERDICT = [
      [true, '✓ keep'], [false, '✕ fog too light'], [true, '✓ keep'], [false, '✕ warped street'],
      [true, '✓ keep'], [false, '✕ invented object'], [true, '✓ keep'], [false, '✕ flicker'],
    ];
    const rows = [...fac.querySelectorAll('.bg34-row')];
    rows.forEach((r, i) => {
      const [ok, txt] = VERDICT[i];
      r.classList.add(ok ? 'keep' : 'reject');
      const v = r.querySelector('.verdict'); v.textContent = txt; v.classList.add(ok ? 'ok' : 'bad');
    });
    const keepers = rows.filter((r) => r.classList.contains('keep'));
    fac.querySelector('.stack').innerHTML = keepers.map((r) => `<span class="take ${[...r.querySelector('.take').classList].join(' ')}"><i class="img"></i><i class="fog"></i></span>`).join('');
    const STEPS = [
      ['Start: one recorded drive and one request', 1400],
      ['1 · Fan out: the same request goes to 8 GPUs running generator A, each with a different seed', 1600],
      ['2 · Spend compute: each copy of generator A makes its own take in parallel', 2000],
      ['3 · Eight takes appear. Same drive, same prompt, different results', 1700],
      ['4 · Verify: judge B checks each take against gates before anything is kept', 2600],
      ['5 · Keep the good takes. Later they train driving model C', 3600],
    ];
    const label = fac.querySelector('.bg34-factory-step');
    const kept = fac.querySelector('.kept');
    const meter = fac.querySelector('.bg34-meter2 em');
    const toggle = fac.querySelector('[data-act="toggle"]');
    let stage = 0, timer = null, playing = !paused(), visible = false;
    const show = (s, snap = false) => {
      if (snap) { fac.classList.add('snap'); requestAnimationFrame(() => requestAnimationFrame(() => fac.classList.remove('snap'))); }
      stage = s; fac.dataset.stage = String(s);
      label.textContent = STEPS[s][0];
      kept.textContent = s >= 5 ? String(keepers.length) : '0';
      meter.textContent = s >= 2 ? '8 × one take' : '0 × one take';
    };
    const schedule = () => {
      clearTimeout(timer);
      if (!playing || !visible || paused()) return;
      timer = setTimeout(() => { show(stage === STEPS.length - 1 ? 0 : stage + 1, stage === STEPS.length - 1); schedule(); }, STEPS[stage][1]);
    };
    const setPlaying = (p) => { playing = p; toggle.textContent = p ? 'Pause' : 'Play'; toggle.setAttribute('aria-pressed', String(!p)); schedule(); };
    toggle.addEventListener('click', () => setPlaying(!playing));
    fac.querySelector('[data-act="step"]').addEventListener('click', () => { setPlaying(false); show(stage === STEPS.length - 1 ? 0 : stage + 1, stage === STEPS.length - 1); });
    if (paused()) { show(STEPS.length - 1); setPlaying(false); } else show(0);
    onScreen(fac, (v) => { visible = v; schedule(); });
    new MutationObserver(() => { if (paused()) setPlaying(false); }).observe(html, { attributes: true, attributeFilter: ['class'] });
  }
})();
