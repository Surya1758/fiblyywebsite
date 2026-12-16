{
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Page meta (titles for each view) ---------- */
const META = {
  home: ['Fibly · Your next money decision, guided not guessed', 'Fibly watches over your portfolio and how you react to it, and puts a SEBI-registered investment adviser one tap away. Join the waitlist.'],
  way: ['The Fibly way · Small decisions, compounding', 'The story and philosophy behind Fibly: why every money decision is an emotional one, and how small, steady decisions compound.'],
  playground: ['Finance Playground · 20 free money calculators | Fibly', 'Free SIP, EMI, income tax, PPF, EPF, FD, RD, SWP, XIRR, retirement and budget calculators, plus quirky tools like Paisa Kahan Gaya and the Panic Button Tax.'],
  resources: ['Resources · Blogs, articles, reports and playbooks | Fibly', 'Plain-language reading on money, markets and how we decide under pressure.'],
  book: ['Book a free call with an adviser · Fibly', 'Book a free 20-minute call with a SEBI-registered investment adviser. Bring the money question you keep putting off.']
};
const setMeta = (t, d) => { document.title = t; document.querySelector('meta[name=description]').setAttribute('content', d); };

/* ---------- Router ---------- */
const pages = [...document.querySelectorAll('.page')];
function show(name) {
  pages.forEach(p => p.hidden = p.dataset.page !== name);
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === (name === 'afford' ? 'playground' : name)));
  $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
}
let last = null;
const isPb = h => !!h && h.startsWith('read-') && RES.some(x => x.slug === h.slice(5) && x.type === 'playbook');
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const P = window.FiblyCalc;
  let page = 'home', scrollTo = null;
  if (['way', 'playground', 'resources', 'book', 'home'].includes(h)) page = h;
  else if (h === 'join') { page = 'home'; scrollTo = 'join'; }
  else if (P && P.has(h)) page = 'playground';
  else if (window.FiblyAfford && window.FiblyAfford.has(h)) page = 'afford';
  else if (h.startsWith('claim-')) page = 'book';
  else if (h.startsWith('read-')) page = 'resources';
  show(page); if (!isPb(h) && $('pbDlg').open) $('pbDlg').close();
  const [t, d] = page === 'afford' ? window.FiblyAfford.route(h) : META[page]; setMeta(t, d);
  if (page === 'playground' && P) P.route(h);
  if (page === 'book') applyCode(h.startsWith('claim-') ? h.slice(6) : null);
  if (page === 'resources') openRead(h.startsWith('read-') ? h.slice(5) : null);
  if (scrollTo) requestAnimationFrame(() => $(scrollTo).scrollIntoView({ block: 'start' }));
  else if (last !== h && !isPb(h) && !(h === 'resources' && isPb(last))) window.scrollTo(0, 0);
  last = h;
}
addEventListener('hashchange', route);
document.querySelectorAll('.soc a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

/* ---------- Menu ---------- */
$('menuBtn').addEventListener('click', () => {
  const open = !$('nav').classList.contains('open');
  $('nav').classList.toggle('open', open); $('menuBtn').setAttribute('aria-expanded', String(open));
});
addEventListener('keydown', e => { if (e.key === 'Escape') { $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); } });

/* ---------- Waitlist ---------- */
document.querySelectorAll('[data-wl]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const i = f.querySelector('input');
  if (!i.value.trim() || !i.checkValidity()) { i.setCustomValidity('Please enter a valid email address.'); i.reportValidity(); i.setCustomValidity(''); return; }
  document.querySelectorAll('[data-wl]').forEach(x => { x.hidden = true; x.reset(); x.nextElementSibling.hidden = false; });
  f.nextElementSibling.focus({ preventScroll: true });
}));

/* ---------- Film ---------- */
const film = $('film'), playBtn = $('playBtn');
playBtn.addEventListener('click', () => { playBtn.hidden = true; film.play().catch(() => { film.muted = true; film.play().catch(() => {}); }); });
film.addEventListener('play', () => playBtn.hidden = true);
film.addEventListener('ended', () => { playBtn.hidden = false; });

/* ---------- The 11:20 pm phone demo ---------- */
(function moments() {
  const ph = $('phone'); if (!ph) return;
  const sc = [...ph.querySelectorAll('.scn')], li = [...document.querySelectorAll('#tlMoments li')], T = ['3:30', '9:45', '10:30', '11:00', '11:20'], D = [5400, 4200, 4000, 3800, 7600];
  let k = 0, vis = false, hold = false;
  const set = i => { k = i; sc.forEach((s, j) => s.classList.toggle('on', j === i)); li.forEach((l, j) => { l.classList.toggle('on', j === i); l.classList.toggle('past', j < i); }); $('phT').textContent = T[i]; ph.classList.toggle('dk', i === 0); };
  const loop = () => setTimeout(() => { if (vis && !hold) set((k + 1) % sc.length); loop(); }, D[k]);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { $('tlMoments').classList.add('play'); loop(); }
  li.forEach((l, i) => { const go = () => { hold = true; set(i); }; l.addEventListener('click', go); l.addEventListener('mouseenter', go); l.addEventListener('focus', go); l.addEventListener('mouseleave', () => hold = false); l.addEventListener('blur', () => hold = false); });
  new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting), { threshold: .3 }).observe(ph);
  set(0);
})();

/* ---------- Why Fibly: the sequence (golden rectangle), 1% habits, and SIP early vs late ---------- */
(function drawCompound() {
  const svg = $('cmpSvg'), read = $('cmpRead'), eq = $('cmpEq'), steps = $('fibSteps'), note = $('cmpNote');
  const sip = y => y <= 0 ? 0 : 5000 * ((Math.pow(1.01, 12 * y) - 1) / .01) * 1.01;
  const L = v => v >= 1e7 ? '₹' + (v / 1e7).toFixed(2) + ' Cr' : v >= 1e5 ? '₹' + (v / 1e5).toFixed(1) + ' L' : '₹' + Math.round(v).toLocaleString('en-IN');
  const M = {
    h: { T: 365, up: t => Math.pow(1.01, t), dn: t => Math.pow(.99, t), max: 40, base: 1, x: '1 year', y: 'Better or worse', at: [1, 30, 180, 365], note: 'Drag across the chart, or tap a step on the left.',
      eq: '<div class="up"><span>1% better every day</span><b>1.01<sup>365</sup> = <i>37.78</i></b></div><div class="dn"><span>1% worse every day</span><b>0.99<sup>365</sup> = <i>0.03</i></b></div>',
      read: t => `<span>Day <b>${Math.round(t)}</b></span><span>1% better: <b>${Math.pow(1.01, t).toFixed(2)}×</b></span><span>1% worse: <b>${Math.pow(.99, t).toFixed(2)}×</b></span>` },
    m: { T: 30, up: sip, dn: t => sip(t - 10), max: 1.9e7, base: null, x: '30 years', y: 'Wealth', at: [1, 5, 15, 30], note: 'Drag across the chart, or tap a step on the left.',
      eq: `<div class="up"><span>₹5,000 a month from age 25</span><b><i>${L(sip(30))}</i> at 55</b></div><div class="dn"><span>Same SIP, started at 35</span><b><i>${L(sip(20))}</i> at 55</b></div>`,
      read: t => `<span>Year <b>${Math.round(t)}</b></span><span>From 25: <b>${L(sip(t))}</b></span><span>From 35: <b>${L(sip(t - 10))}</b></span>` }
  };
  /* golden rectangle: true tiling, rotated so 13 sits on the left like the classic drawing */
  const FS = [1, 1, 2, 3, 5, 8, 13], DIRS = [3, 0, 1, 2, 3, 0, 1];
  const FILL = ['#F3F1FF', '#F3F1FF', '#FFF1D6', '#D9F7EA', '#DCE9FF', '#F8E2FF', '#F3F1FF'], LINE = ['#CCC5FF', '#CCC5FF', '#F2C77E', '#8FDDBE', '#9CC2FF', '#EDB6FB', '#CCC5FF'], INK = ['#4A2FE0', '#4A2FE0', '#9A5B00', '#0B7A57', '#2A5FD0', '#9D3DC2', '#4A2FE0'];
  const SEQ = (() => {
    let x0 = 0, y0 = 0, x1 = 0, y1 = 0; const sq = [];
    FS.forEach((s, i) => { let x = 0, y = 0; if (i) { const d = DIRS[i]; if (d === 0) { x = x1; y = y0; } if (d === 1) { x = x0; y = y0 - s; } if (d === 2) { x = x0 - s; y = y0; } if (d === 3) { x = x0; y = y1; } } sq.push({ x, y, s, d: DIRS[i] }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + s); y1 = Math.max(y1, y + s); });
    const ends = ({ x, y, s, d }) => d === 3 ? [[x, y], [x + s, y + s]] : d === 0 ? [[x, y + s], [x + s, y]] : d === 1 ? [[x + s, y + s], [x, y]] : [[x + s, y], [x, y + s]];
    const R = ([x, y]) => [y, -x];
    let path = '', mark = ''; sq.forEach((q, i) => { const [a, b] = ends(q).map(R); path += (i ? '' : `M${a[0]} ${a[1]}`) + `A${q.s} ${q.s} 0 0 0 ${b[0]} ${b[1]}`; if (i >= 4) mark += (i === 4 ? `M${a[0]} ${a[1]}` : '') + `A${q.s} ${q.s} 0 0 0 ${b[0]} ${b[1]}`; });
    const rs = sq.map(q => ({ x: q.y, y: -q.x - q.s, s: q.s }));
    const bx0 = Math.min(...rs.map(r => r.x)), by0 = Math.min(...rs.map(r => r.y)), bx1 = Math.max(...rs.map(r => r.x + r.s)), by1 = Math.max(...rs.map(r => r.y + r.s));
    return { rs, path, mark, bx0, by0, bx1, by1, seed: R([0, 0]) };
  })();
  /* golden rectangle lives in the mark section */
  (function gold() {
    const gs = $('goldSvg'), gr = $('goldRead'); if (!gs) return;
    const { rs, path, mark, bx0, by0, bx1, by1, seed } = SEQ, p = .5, by = by1 + 1.1;
    gs.setAttribute('viewBox', `${bx0 - p} ${by0 - p} ${bx1 - bx0 + 2 * p} ${by1 - by0 + 3.4}`);
    const g13 = rs[6], restX = g13.x === bx0 ? g13.x + 13 : bx0;
    const brk = (x, w, lab) => `<path class="gbr" d="M${x + .1} ${by - .3}V${by}H${x + w - .1}V${by - .3}"/><text class="gbl" x="${x + w / 2}" y="${by + 1.05}" text-anchor="middle" style="font-size:.78px">${lab}</text>`;
    gs.innerHTML = rs.map((r, i) => `<g class="gsq" data-i="${i}"><rect x="${r.x}" y="${r.y}" width="${r.s}" height="${r.s}" rx="${Math.min(.35, r.s * .06)}" fill="${FILL[i]}" stroke="${LINE[i]}" stroke-width=".05"/><text class="gn" x="${r.x + r.s / 2}" y="${r.y + r.s / 2}" dominant-baseline="central" text-anchor="middle" style="font-size:${Math.min(.34 + r.s * .13, 2)}px;fill:${INK[i]}">${r.s}</text></g>`).join('')
      + `<path class="gsp" d="${path}"/><path class="gmk" id="gMk" d="${mark}"/><circle cx="${seed[0]}" cy="${seed[1]}" r=".3" fill="#5A3FF5"/>`
      + brk(g13.x, 13, '5 + 8 = 13') + brk(restX, 8, '3 + 5 = 8');
    const base = gr.innerHTML;
    const glit = ids => {
      gs.classList.toggle('focus', !!ids);
      gs.querySelectorAll('.gsq').forEach(g => g.classList.toggle('lit', !!ids && ids.includes(+g.dataset.i)));
      const top = ids && Math.max(...ids);
      gr.innerHTML = !ids ? base : top >= 2 ? `<b>${FS[top]}</b> is built from <b>${FS[top - 2]} + ${FS[top - 1]}</b>, the two squares before it.` : 'It starts with <b>1</b>: one small decision, the seed.';
    };
    gs.querySelectorAll('.gsq').forEach(g => { const i = +g.dataset.i, on = () => glit(i >= 2 ? [i, i - 1, i - 2] : [i]); g.addEventListener('mouseenter', on); g.addEventListener('click', on); g.addEventListener('mouseleave', () => glit(null)); });
    const K = { s: [0], 5: [4, 3, 2], 8: [5, 4, 3], 13: [6, 5, 4] };
    document.querySelectorAll('.mkl [data-k]').forEach(li => { const on = () => glit(K[li.dataset.k]), off = () => glit(null); li.addEventListener('mouseenter', on); li.addEventListener('focus', on); li.addEventListener('click', on); li.addEventListener('mouseleave', off); li.addEventListener('blur', off); });
    const mk = $('gMk');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const len = mk.getTotalLength(); mk.style.strokeDasharray = len; mk.style.strokeDashoffset = len;
      const io2 = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { mk.style.transition = 'stroke-dashoffset 2.4s cubic-bezier(.2,.8,.2,1)'; mk.style.strokeDashoffset = 0; io2.disconnect(); } }), { threshold: .2 });
      io2.observe(gs);
    }
  })();
  let mode = 'h', W = 0, H = 0, scrub = null;
  const P = { l: 22, r: 14, t: 14, b: 30 };
  const X = t => P.l + t / M[mode].T * (W - P.l - P.r), Y = v => H - P.b - Math.min(v, M[mode].max) / M[mode].max * (H - P.t - P.b);
  const path = f => { const m = M[mode]; let d = ''; for (let k = 0; k <= 120; k++) { const t = m.T * k / 120; d += (k ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); } return d; };
  function draw(animate) {
    W = svg.clientWidth; H = svg.clientHeight; if (!W) return;
    const m = M[mode]; eq.innerHTML = m.eq; note.textContent = m.note;
    svg.classList.remove('seq', 'focus');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const up = path(m.up);
    svg.innerHTML = '<defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B7BFF" stop-opacity=".22"/><stop offset="1" stop-color="#8B7BFF" stop-opacity="0"/></linearGradient></defs>'
      + (m.base ? `<line class="base" x1="${P.l}" x2="${W - P.r}" y1="${Y(1)}" y2="${Y(1)}"/><text x="${P.l - 6}" y="${Y(1) + 4}" text-anchor="end">1</text>` : '')
      + `<path class="ax" d="M${P.l} ${H - P.b} H${W - P.r}"/>`
      + `<text x="${W - P.r}" y="${H - 8}" text-anchor="end">${m.x}</text><text x="${P.l}" y="${P.t + 4}">${m.y}</text>`
      + `<path class="area" id="arP" d="${up}L${X(m.T)} ${Y(0)}L${X(0)} ${Y(0)}Z"/><path class="cd" id="cdP" d="${path(m.dn)}"/><path class="cu" id="cuP" d="${up}"/>`
      + `<g id="scr" style="display:none"><line class="sc" id="scL" y1="${P.t}" y2="${H - P.b}"/><circle class="dd" id="scD" r="5"/><circle class="du" id="scU" r="6"/></g>`;
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ['cuP', 'cdP'].forEach(id => { const p = $(id), len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.2,.8,.2,1)'; p.style.strokeDashoffset = 0; });
      const a = $('arP'); a.style.opacity = 0; a.getBoundingClientRect(); a.style.transition = 'opacity 1.2s 1s'; a.style.opacity = 1;
    }
    setScrub(scrub ?? m.T);
  }
  function setScrub(t) {
    if (mode === 'f') return;
    const m = M[mode]; t = Math.max(0, Math.min(m.T, t)); scrub = t;
    const g = $('scr'); if (!g) return; g.style.display = '';
    $('scL').setAttribute('x1', X(t)); $('scL').setAttribute('x2', X(t));
    $('scU').setAttribute('cx', X(t)); $('scU').setAttribute('cy', Y(m.up(t)));
    $('scD').setAttribute('cx', X(t)); $('scD').setAttribute('cy', Y(m.dn(t)));
    read.innerHTML = m.read(t);
  }
  const fromEv = e => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left - P.l) / (r.width - P.l - P.r) * M[mode].T; };
  svg.addEventListener('pointermove', e => setScrub(fromEv(e)));
  svg.addEventListener('pointerdown', e => setScrub(fromEv(e)));
  $('cmp').querySelector('.seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.m === mode) return; mode = b.dataset.m; scrub = null; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(true); });
  steps.querySelectorAll('li').forEach((li, k) => {
    const go = () => { setScrub(M[mode].at[k]); steps.querySelectorAll('li').forEach(x => x.classList.toggle('on', x === li)); };
    li.addEventListener('mouseenter', go); li.addEventListener('focus', go); li.addEventListener('click', go);
  });
  eq.innerHTML = M.h.eq;
  let seen = false;
  new ResizeObserver(() => { if (seen) draw(false); }).observe(svg);
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !seen) { seen = true; draw(true); io.disconnect(); } }), { threshold: .05 });
  io.observe(svg);
})();

/* ---------- Resources ---------- */
const RES = [
  { slug: 'sip-feels-small', hook: 'Flat, then steep.', type: 'blog', title: 'Why your SIP feels smaller than it really is', time: '4 min read', ex: 'Compounding is quiet for years, then suddenly loud. Here\'s why the first five years feel like nothing is happening.', body: `<p>If you've been running a ₹5,000 SIP for two years, you've probably opened the app and thought: is that all? It's a normal feeling, and it's mostly a maths illusion.</p><h3>The first years are mostly your own money</h3><p>Early on, almost everything in your account is what you put in. Growth is a percentage of a small pile, so it looks tiny in rupees even when the rate is healthy.</p><h3>Later years are mostly growth</h3><p>Stretch the same SIP to fifteen or twenty years and the picture flips. A large share of the final value can come from growth on growth, not from new contributions. The curve is flat, then steep.</p><h3>What this means for behaviour</h3><p>The moment people most often stop a SIP is early, when it feels pointless, or during a fall, when it feels scary. Both are exactly when staying consistent tends to matter most. Try our <a href="#sip-calculator">SIP calculator</a> and slide the years up to see the curve bend.</p>` },
  { slug: '11pm-check', hook: 'Not tonight.', type: 'blog', title: 'The 11 pm portfolio check, and why to skip it', time: '3 min read', ex: 'Late-night checking turns a long-term plan into a short-term mood. A few small habits help.', body: `<p>Tired brains are worse at risk. Checking your portfolio late at night, after a red day, is a reliable way to turn a long-term plan into a short-term feeling.</p><h3>Three small habits</h3><ul><li>Pick one fixed day a week to look, and leave the app alone otherwise.</li><li>Before acting on a worry, write it down as a question: "Has my goal or timeline changed?"</li><li>Sleep on any sell decision. If it still makes sense in the morning, it'll still make sense with an adviser.</li></ul><p>None of this is about ignoring your money. It's about choosing when you think about it.</p>` },
  { slug: 'panic-selling-cost', hook: 'Two decisions, not one.', type: 'article', title: 'Panic selling: what a three-week exit can really cost', time: '6 min read', ex: 'Selling in a fall locks in the loss. Getting back in late can quietly cost even more.', body: `<p>Markets fall. Then, often, they recover. The cost of panic selling isn't just the fall you locked in. It's the part of the rebound you missed while you waited for things to "feel safe".</p><h3>Two decisions, not one</h3><p>Exiting is one decision. Re-entering is a second, and it's usually harder, because prices are higher than where you sold. Many investors end up buying back after a large share of the recovery has already happened.</p><h3>Putting a number on it</h3><p>Our <a href="#panic-button-tax">Panic Button Tax</a> calculator lets you model a fall, a rebound, and how late you came back. The gap between staying and switching is often bigger than people expect.</p><h3>What helps</h3><p>A plan written before the fall, an emergency fund so you never have to sell in a hurry, and someone to talk to before you press the button.</p>` },
  { slug: 'who-gets-paid-first', hook: 'Pay yourself first.', type: 'article', title: 'Rent, EMI, SIP: who gets paid first?', time: '5 min read', ex: 'The order you pay things in shapes your month more than the amounts do.', body: `<p>Most of us pay ourselves last: rent, bills, EMIs, food, weekend plans, and whatever's left goes into savings. Often that's nothing.</p><h3>Flip the order</h3><p>Set your SIP date one or two days after payday, so investing happens before spending does. Then budget the rest.</p><h3>A simple split to start from</h3><p>A common rule of thumb is 50/30/20: about half on needs, a third on wants and a fifth on saving and investing. It isn't perfect for every city or family, but it's a useful mirror. See how you compare with <a href="#paisa-kahan-gaya">Paisa Kahan Gaya?</a></p>` },
  { slug: 'knowing-doing-gap', hook: 'Knowing isn\'t doing.', type: 'report', title: 'The knowing–doing gap: how Indian investors decide under pressure', time: 'Research in progress', ex: 'A study of what investors do when markets move, and what they wish they had done.', soon: true,
    qs: ['What do investors actually do in the first 48 hours after a fall?', 'When do SIPs get paused, and do they ever restart?', 'Who do people turn to at 11 pm: friends, finfluencers, apps or an adviser?', 'Looking back, what do they wish they had done instead?'],
    how: [['Who', 'Retail investors aged 25–45 across Indian cities'], ['How', 'A short survey, then one-to-one interviews'], ['Sample', 'To be confirmed']],
    try: 'see what a panicked exit can cost with the <a href="#panic-button-tax">Panic Button Tax</a>.' },
  { slug: 'where-salary-goes', hook: '₹12 LPA, unpacked.', type: 'report', title: 'Where does a ₹12 LPA salary actually go?', time: 'Coming soon', ex: 'Spending, saving and investing patterns of young salaried investors in Tier 1 and 2 cities.', soon: true,
    qs: ['How does a ₹12 LPA take-home really split between needs, wants and saving?', 'How much slips through untracked every month?', 'How different do Tier 1 and Tier 2 cities look?', 'Where does saving start to slip: rent, EMIs or lifestyle?'],
    how: [['Who', 'Young salaried earners around ₹12 LPA, Tier 1 and 2 cities'], ['How', 'A survey plus a month of spending diaries'], ['Sample', 'To be confirmed']],
    try: 'check your own month with <a href="#paisa-kahan-gaya">Paisa Kahan Gaya?</a>' },
  { slug: 'adviser-checklist', hook: 'Ten minutes. A better call.', type: 'playbook', title: 'Before you talk to an adviser: a 6-point checklist', time: 'Interactive checklist', ex: 'Ten minutes of preparation makes a twenty-minute call far more useful.', body: `<p>Tick these off before your call. Your ticks stay only while this page is open.</p><div class="chk"><label><input type="checkbox"> Write down the one question you most want answered.</label><label><input type="checkbox"> Have a current list of your investments, or your consolidated account statement (CAS).</label><label><input type="checkbox"> Note your goals and roughly when you'll need the money.</label><label><input type="checkbox"> List recent changes: income, job, family, loans, big expenses.</label><label><input type="checkbox"> Be honest about what makes you nervous about investing.</label><label><input type="checkbox"> Ask about the adviser's SEBI registration, fees and any conflicts of interest.</label></div><p>Ready? <a href="#book">Book your free call</a>.</p>` },
  { slug: 'market-fell-plan', hook: 'Breathe. Then decide.', type: 'playbook', title: 'The market fell 10%. A five-step calm-down plan', time: '5 steps', ex: 'What to do (and not do) in the first 48 hours after a big fall.', body: `<ol><li><b>Don't decide tonight.</b> Give it 24 hours.</li><li><b>Check your emergency fund.</b> If it covers your needs, you don't have to sell anything in a hurry.</li><li><b>Re-read your goal.</b> If you need this money in 10 years, a bad month is a small part of the story.</li><li><b>Separate the feeling from the facts.</b> Has your life changed, or just the price?</li><li><b>Talk before you act.</b> A short call with an adviser costs less than a rushed exit.</li></ol>` },
  { slug: 'insurance-vs-investment', hook: 'Cover is not a return.', type: 'article', title: 'Insurance or investment? Why mixing the two can cost you', time: '5 min read', ex: 'Policies that promise both protection and returns often do neither as well as you think.', body: `<p>Many Indian families hold a policy bought years ago that's meant to both protect and grow money. It's worth understanding what you actually have.</p><h3>Ask three questions</h3><ul><li>How much cover does my family get if something happens to me?</li><li>What return is the savings part really earning, after charges?</li><li>What would happen if I stopped paying?</li></ul><p>The answers can be surprising. This is a good topic to bring to a fee-only adviser, who doesn't earn a commission either way.</p>` }
];
const RT = { all: 'All', blog: 'Blogs', article: 'Articles', report: 'Reports', playbook: 'Playbooks' };
const RG = { blog: 'Short, honest reads on money habits. Five minutes or less.', article: 'Deeper explainers on the decisions that cost people the most.', report: 'Research on how Indian investors really decide under pressure.', playbook: 'Checklists and step-by-step plans you can use today.' };
const TAGS = { 'sip-feels-small': ['SIPs', 'compounding', 'habits'], '11pm-check': ['habits', 'behaviour', 'markets'], 'panic-selling-cost': ['market falls', 'behaviour', 'returns'], 'who-gets-paid-first': ['budgeting', 'SIPs', 'habits'], 'knowing-doing-gap': ['behaviour', 'research'], 'where-salary-goes': ['budgeting', 'research'], 'adviser-checklist': ['advisers', 'planning'], 'market-fell-plan': ['market falls', 'behaviour', 'emergency fund'], 'insurance-vs-investment': ['insurance', 'planning'] };
RES.forEach(r => r.tags = TAGS[r.slug] || []);
let rf = 'all';
$('resCats').innerHTML = Object.entries(RT).map(([k, v]) => `<button type="button" data-rf="${k}" aria-pressed="${k === 'all'}">${v}</button>`).join('');
const rpBody = r => `<h3>What we're asking</h3><ol class="rp-q">${r.qs.map((q, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(q)}</span></li>`).join('')}</ol><h3>How we're doing it</h3><div class="rp-m">${r.how.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div><div class="rp-get"><h3>Get it the day it's out</h3><p>One email when the report is published. Nothing else.</p><form class="wl" novalidate><label for="rpMail" style="position:absolute;left:-9999px">Email address</label><input id="rpMail" type="email" placeholder="Your email address" autocomplete="email" required maxlength="254"><button class="btn p" type="submit">Send me the report</button></form><div class="wl-ok" hidden tabindex="-1"><span class="tick"><svg><use href="#i-check"/></svg></span><span><b>You're on the list.</b>We'll send it the day it's published.</span></div></div><p class="rp-try">While you wait, ${r.try}</p>`;
const rcard = r => `<a href="#read-${r.slug}" class="rc"><div class="cover cv-${r.type}"><span>${RT[r.type].slice(0, -1)}</span><b>${esc(r.hook)}</b></div><div class="body"><span class="meta">${esc(r.time)}</span><h3>${esc(r.title)}</h3><p>${esc(r.ex)}</p>${r.soon ? '<span class="chip c-a soon">Coming soon</span>' : `<span class="tg">${r.tags.map(t => `<span>${esc(t)}</span>`).join('')}</span>`}</div></a>`;
function drawRes() {
  const q = $('resSearch').value.trim().toLowerCase();
  const list = RES.filter(r => (rf === 'all' || r.type === rf) && (!q || (r.title + ' ' + r.ex + ' ' + r.tags.join(' ')).toLowerCase().includes(q)));
  $('resGrid').innerHTML = Object.keys(RG).map((k, i) => { const g = list.filter(r => r.type === k); if (!g.length) return ''; return `<section class="grp" aria-labelledby="rg-${k}"><div class="ghead"><span class="tag"><b>${String(i + 1).padStart(2, '0')}</b><span id="rg-${k}">${RT[k]}</span></span><p>${esc(RG[k])}</p><small>${g.length} ${g.length > 1 ? 'pieces' : 'piece'}</small></div><div class="gcards">${g.map(rcard).join('')}</div></section>`; }).join('');
  $('resNone').hidden = list.length > 0;
}
$('resCats').addEventListener('click', e => { const b = e.target.closest('[data-rf]'); if (!b) return; rf = b.dataset.rf; $('resCats').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawRes(); });
$('resSearch').addEventListener('input', drawRes);
drawRes();
function openRead(slug) {
  const r = slug ? RES.find(x => x.slug === slug) : null;
  const pd = $('pbDlg');
  if (r && r.type === 'playbook') {
    $('resList').hidden = false; $('resRead').hidden = true;
    $('pbType').textContent = 'Playbook · ' + r.time;
    $('pbTags').innerHTML = r.tags.map(t => `<span>${esc(t)}</span>`).join('');
    $('pbTitle').textContent = r.title; $('pbEx').textContent = r.ex; $('pbBody').innerHTML = r.body; pbCount();
    if (!pd.open) pd.showModal(); pd.scrollTop = 0;
    setMeta(r.title + ' | Fibly', r.ex); return;
  }
  if (pd.open) pd.close();
  $('resList').hidden = !!r; $('resRead').hidden = !r;
  if (!r) return;
  const lab = RT[r.type].slice(0, -1);
  $('rdCover').className = 'cover art-cover cv-' + r.type;
  $('rdCover').innerHTML = `<span>${lab}</span><b>${esc(r.hook)}</b>`;
  $('rdType').textContent = lab + ' · ' + r.time;
  $('rdTitle').textContent = r.title; $('rdEx').textContent = r.ex;
  $('rdBody').innerHTML = r.soon ? rpBody(r) : r.body;
  document.querySelector('#resRead .pn').hidden = !!r.soon;
  /* on this page */
  const hs = [...$('rdBody').querySelectorAll('h3')];
  hs.forEach((h, k) => h.id = 'sec-' + (k + 1));
  $('rdTitle').id = 'rdTitle';
  const toc = [['rdTitle', 'Introduction'], ...hs.map(h => [h.id, h.textContent])];
  $('rdToc').style.visibility = toc.length > 1 ? '' : 'hidden';
  $('rdTocL').innerHTML = toc.map(([id, t], k) => `<li><a href="#" data-to="${id}" class="${k ? '' : 'on'}">${esc(t)}</a></li>`).join('');
  tocObs.disconnect(); [$('rdTitle'), ...hs].forEach(h => tocObs.observe(h));
  /* share */
  const url = location.href, txt = r.title + ' | Fibly';
  $('rdLi').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);
  $('rdX').href = 'https://x.com/intent/post?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(txt);
  $('rdCopy').dataset.url = url;
  /* topics */
  $('rdTags').innerHTML = r.tags.map(t => `<button type="button" data-tag="${esc(t)}">${esc(t)}</button>`).join('');
  /* newer / older */
  const live = RES.filter(x => !x.soon), at = live.indexOf(r), pv = live[at - 1], nx = live[at + 1];
  [['rdPrev', pv], ['rdNext', nx]].forEach(([id, x]) => { const el = $(id); el.hidden = !x; if (x) { el.href = '#read-' + x.slug; el.querySelector('b').textContent = x.title; } });
  const ok = x => x !== r && !x.soon;
  $('rdMore').innerHTML = RES.filter(x => ok(x) && x.type === r.type).concat(RES.filter(x => ok(x) && x.type !== r.type)).slice(0, 3).map(rcard).join('');
  setMeta(r.title + ' | Fibly', r.ex);
}

function pbCount() {
  const c = [...$('pbBody').querySelectorAll('.chk input')], d = c.filter(x => x.checked).length, all = c.length && d === c.length;
  $('pbProg').hidden = !c.length; if (!c.length) return;
  $('pbN').textContent = all ? 'All set. You\'re ready for your call.' : `${d} of ${c.length} done`;
  $('pbBar').style.width = d / c.length * 100 + '%'; $('pbProg').classList.toggle('ok', !!all);
}
$('pbBody').addEventListener('change', pbCount);
$('pbX').addEventListener('click', () => $('pbDlg').close());
$('pbDlg').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$('pbDlg').addEventListener('close', () => { if (isPb(decodeURIComponent(location.hash.slice(1)))) { history.replaceState(null, '', '#resources'); last = 'resources'; setMeta(...META.resources); } });
$('rdBody').addEventListener('submit', e => {
  const f = e.target.closest('.wl'); if (!f) return; e.preventDefault();
  const i = f.querySelector('input');
  if (!i.value.trim() || !i.checkValidity()) { i.setCustomValidity('Please enter a valid email address.'); i.reportValidity(); i.setCustomValidity(''); return; }
  f.hidden = true; f.nextElementSibling.hidden = false; f.nextElementSibling.focus({ preventScroll: true });
});
const tocObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $('rdTocL').querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.to === en.target.id)); }), { rootMargin: '-20% 0px -65% 0px' });
$('rdTocL').addEventListener('click', e => { const a = e.target.closest('[data-to]'); if (!a) return; e.preventDefault(); $(a.dataset.to).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
$('rdTags').addEventListener('click', e => { const b = e.target.closest('[data-tag]'); if (!b) return; rf = 'all'; $('resCats').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.rf === 'all'))); $('resSearch').value = b.dataset.tag; drawRes(); location.hash = 'resources'; });
$('rdCopy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(b.dataset.url || location.href); b.classList.add('ok'); b.setAttribute('aria-label', 'Link copied'); setTimeout(() => { b.classList.remove('ok'); b.setAttribute('aria-label', 'Copy link'); }, 1600); } catch (_) { b.setAttribute('aria-label', 'Copy failed'); } });

/* ---------- Book a call ---------- */
let step = 1, day = null, slot = null;
const bf = $('bookForm');
function applyCode(c) {
  if (c) $('bCode').value = c.toUpperCase();
  $('codeOk').hidden = !/^[A-Z0-9-]{4,16}$/.test($('bCode').value.trim().toUpperCase());
}
$('bCode').addEventListener('input', () => applyCode(null));
const fmtDay = d => d.toLocaleDateString('en-IN', { weekday: 'short' });
const fmtDate = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
(function buildDays() {
  const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
  while (out.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); }
  $('days').innerHTML = out.map((x, i) => `<button type="button" data-day="${i}" data-label="${fmtDay(x)}, ${fmtDate(x)}" aria-pressed="false">${fmtDay(x)}<small>${fmtDate(x)}</small></button>`).join('');
  $('slots').innerHTML = ['10:00 am', '11:30 am', '1:00 pm', '4:30 pm', '6:00 pm', '7:30 pm', '8:30 pm'].map(s => `<button type="button" data-slot="${s}" aria-pressed="false">${s}</button>`).join('');
})();
$('days').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; day = b.dataset.label; $('days').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
$('slots').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; slot = b.dataset.slot; $('slots').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
function setStep(n) {
  step = n;
  bf.querySelectorAll('.step').forEach(s => s.hidden = Number(s.dataset.step) !== n);
  document.querySelectorAll('.prog i').forEach((i, k) => i.classList.toggle('on', k < n));
  $('bBack').hidden = n === 1; $('bNext').textContent = n === 3 ? 'Confirm my free call' : 'Continue'; $('bErr').textContent = '';
}
function check(n) {
  if (n === 1) {
    if (!$('bName').value.trim()) return ['bName', 'Please add your name.'];
    if (!/^[6-9]\d{9}$/.test($('bPhone').value.trim())) return ['bPhone', 'Please enter a 10-digit Indian mobile number.'];
    if (!$('bEmail').value.trim() || !$('bEmail').checkValidity()) return ['bEmail', 'Please enter a valid email address.'];
  }
  if (n === 3) {
    if (!day) return [null, 'Pick a day for your call.'];
    if (!slot) return [null, 'Pick a time for your call.'];
    if (!$('bOk').checked) return ['bOk', 'Please tick the box so we can contact you about the call.'];
  }
  return null;
}
$('bBack').addEventListener('click', () => setStep(step - 1));
bf.addEventListener('submit', e => {
  e.preventDefault();
  const bad = check(step);
  if (bad) { $('bErr').textContent = bad[1]; if (bad[0]) $(bad[0]).focus(); return; }
  if (step < 3) { setStep(step + 1); bf.querySelector(`.step[data-step="${step}"] h2`).scrollIntoView({ block: 'nearest' }); return; }
  const topic = bf.querySelector('input[name=topic]:checked').value;
  const rows = [['Name', $('bName').value.trim()], ['When', `${day}, ${slot} IST`], ['Topic', topic], ['Language', $('bLang').value], ['Referral code', $('bCode').value.trim().toUpperCase() || 'Not added']];
  $('bSum').innerHTML = rows.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('');
  bf.hidden = true; document.querySelector('.prog').hidden = true; $('bDone').hidden = false; $('bDone').focus();
  bf.reset(); day = slot = null;
  $('days').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); $('slots').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
});

route();
}
