{
'use strict';
/* ================= "Can I afford it?" — car affordability hub + pages ================= */
const D = window.FIBLY_AFFORD; if (!D) throw new Error('afford-data.js missing');
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => (n < 0 ? '−' : '') + '₹' + Math.round(Math.abs(n)).toLocaleString('en-IN');
const lakh = n => { const a = Math.abs(n); return a >= 1e5 ? '₹' + (a / 1e5).toFixed(a >= 1e7 ? 0 : 2).replace(/\.?0+$/, '') + ' lakh' : inr(n); };
const pct = (x, d = 0) => (Number.isFinite(x) ? (x * 100).toFixed(d) : '—') + '%';
const emiOf = (P, a, y) => { const r = a / 1200, n = y * 12; if (P <= 0) return 0; if (r === 0) return P / n; const f = Math.pow(1 + r, n); return P * r * f / (f - 1); };
const BY = Object.fromEntries(D.cars.map(c => [c.slug, c]));
const PFX = 'can-i-afford';
const KEY = 'fibly-afford-v1';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) {} };

const CAR_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 12h17v4.5h-17z"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/></svg>';
const ARW = '<svg><use href="#i-arrow"/></svg>';
const MARK = '<svg class="m" viewBox="0 0 48 48" aria-hidden="true"><use href="#mark"/></svg>';

/* the shared money rules */
const RULE = [
  ['20%', 'down, at least', 'Pay a fifth of the on-road price yourself. A smaller loan means less interest, and you never owe more than the car is worth.'],
  ['4 yrs', 'loan, ideally', 'Five at most. Longer loans shrink the EMI but stretch the interest, and you may still be paying when you want to change cars.'],
  ['20%', 'of take-home, max', 'EMI, fuel, insurance and servicing together. Keep all your EMIs, car included, under about 40% of pay.']
];
const WAY = 'Every money decision is an emotional one, and a new car is about as emotional as it gets. The showroom is designed around how the car makes you feel. We\'d like you to walk in knowing what it costs you, month after month, and what that same money could have become. Buying a car isn\'t a bad decision. Buying more car than your salary can carry usually is.';

/* ---------- the calculator model ---------- */
function model(c, v) {
  const down = v.price * v.dp / 100, loan = Math.max(0, v.price - down);
  const emi = emiOf(loan, v.rate, v.ten), interest = emi * v.ten * 12 - loan;
  const fuel = v.mil > 0 ? v.km / v.mil * v.fp : 0, total = emi + fuel + v.up;
  const share = v.pay > 0 ? total / v.pay : Infinity, allEmi = v.pay > 0 ? (emi + v.oth) / v.pay : Infinity;
  const comfy = total / .2, verdict = share <= .2 && allEmi <= .4 ? 0 : share <= .3 && allEmi <= .5 ? 1 : 2;
  return { down, loan, emi, interest, fuel, total, share, allEmi, comfy, verdict };
}
const VERDICT = [['Comfortable', 'mint'], ['A stretch', 'amb'], ['Not yet', 'cor']];

/* ---------- hub ---------- */
function hub() {
  const cards = D.cars.map(c => {
    const pop = c.variants[1][1], m = model(c, defaults(c));
    return `<a class="afrow" data-q="${esc((c.model + ' ' + c.seg + ' ' + c.quirky + ' ' + c.fuelName).toLowerCase())}" href="#${PFX}-${c.slug}" aria-label="Can I afford a ${esc(c.model)}?"><span><b>${esc(c.model)}</b><small>${esc(c.seg)} · ${esc(c.range.replace(/ lakh/g, 'L'))} ex-showroom</small></span><span class="afc"><b>${inr(Math.round(m.comfy / 1000) * 1000)}/mo</b><small>take-home for comfort</small></span>${ARW}</a>`;
  }).join('');
  return `<section class="afhero" aria-labelledby="h-af"><div class="wrap">
    <nav class="crumb" aria-label="Breadcrumb"><a href="#playground">Finance Playground</a><span>/</span><span aria-current="page">Can I afford it?</span></nav>
    <span class="kicker">Can I afford it?</span><h1 id="h-af">The honest car maths, before the showroom.</h1>
    <p class="lead">Pick a car to see what it really costs each month, and the salary that makes it comfortable.</p>
    <div class="inp search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#9494A0" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="afSearch" type="search" placeholder="Search: Nexon, SUV, hatchback…" aria-label="Search cars" aria-controls="afList"></div>
    <p class="afchk">Prices last checked ${esc(D.checked)} · Delhi on-road estimates · loan rate ${D.rate}% by default</p><img class="afcar" src="car-hero.png" width="294" height="228" alt="Rear view of a purple Tata sedan"></div></section>
  <div class="wrap afhub"><div class="aflist" id="afList" role="list">${cards}</div><p class="none" id="afNone" hidden>No car matches that yet. Try "SUV", "hatchback" or a model name, or use the <a href="#emi-calculator">EMI calculator</a>.</p>
  <section class="afrule" aria-labelledby="h-rule"><div class="afrh"><div><span class="kicker">How we work it out</span><h2 class="h2" id="h-rule">The 20-4-20 check</h2></div><p class="lead">How every number above is worked out. Three checks, in this order. A guide, not a law.</p></div>
    <div class="rtiles">${RULE.map(([a, b, t], k) => `<div class="rtile"><em>${String(k + 1).padStart(2, '0')}</em><b>${a}</b><span>${b}</span><i class="rm" aria-hidden="true"><u style="width:${[20, 80, 20][k]}%"></u></i><p>${t}</p></div>`).join('')}</div></section>
  <section class="afnext"><div>${MARK}<h2>More cars coming soon</h2><p>We're starting with five Tatas. Want a car checked that isn't here yet? Run the numbers in the EMI calculator for now, or talk it through with an adviser.</p></div><div class="acts"><a class="btn l" href="#emi-calculator">EMI calculator</a><a class="btn p" href="#book">Book a free call</a></div></section></div>`;
}
const defaults = c => ({ v: 1, price: c.variants[1][1], dp: 20, rate: D.rate, ten: 5, pay: c.pay, oth: 0, km: 800, mil: c.mileage, fp: c.fuel, up: c.upkeep });

/* ---------- inputs ---------- */
let cur = null, vals = {};
const IN = c => [
  { id: 'price', l: 'On-road price', min: 300000, max: 4000000, step: 10000, pre: '₹' },
  { id: 'dp', l: 'Down payment', min: 0, max: 100, step: 1, suf: '%' },
  { id: 'rate', l: 'Loan interest rate', min: 6, max: 16, step: .05, suf: '%' },
  { id: 'pay', l: 'Your monthly take-home pay', min: 20000, max: 1000000, step: 1000, pre: '₹' },
  { id: 'oth', l: 'Other EMIs you already pay', min: 0, max: 300000, step: 500, pre: '₹' },
  { id: 'km', l: 'Kilometres a month', min: 100, max: 5000, step: 50, suf: ' km' },
  { id: 'mil', l: 'Real-world mileage', min: 5, max: 35, step: .5, suf: ' km/l' },
  { id: 'fp', l: c.fuelName + ' price per litre', min: 50, max: 150, step: 1, pre: '₹' },
  { id: 'up', l: 'Insurance and service, per month', min: 0, max: 30000, step: 100, pre: '₹' }
];
const fmtIn = (x, i) => i.pre === '₹' ? Math.round(x).toLocaleString('en-IN') : String(+(+x).toFixed(2));
const parse = s => Number(String(s).replace(/[^0-9.\-]/g, ''));
function ctl(i) {
  const p = Math.max(0, Math.min(100, (vals[i.id] - i.min) / (i.max - i.min) * 100));
  return `<div class="ctl"><div class="top"><label for="a-${i.id}">${esc(i.l)}</label><span class="num">${i.pre || ''}<input id="a-${i.id}" data-an="${i.id}" inputmode="decimal" value="${fmtIn(vals[i.id], i)}">${i.suf ? `<span style="white-space:nowrap">${i.suf}</span>` : ''}</span></div><input type="range" data-ar="${i.id}" min="${i.min}" max="${i.max}" step="${i.step}" value="${Math.min(i.max, vals[i.id])}" style="--p:${p}%" aria-label="${esc(i.l)} slider"></div>`;
}
const seg = (id, label, opts) => `<div class="ctl"><div class="top"><span class="flabel" id="al-${id}" style="margin:0">${esc(label)}</span></div><div class="seg afv" role="group" aria-labelledby="al-${id}" style="--n:${opts.length}">${opts.map(([v, l]) => `<button type="button" data-aseg="${id}" data-v="${v}" aria-pressed="${vals[id] == v}">${l}</button>`).join('')}</div></div>`;

function carPage(c) {
  const ins = IN(c);
  const others = D.cars.filter(x => x !== c);
  return `<div class="wrap afpage">
  <nav class="crumb" aria-label="Breadcrumb"><a href="#playground">Finance Playground</a><span>/</span><a href="#${PFX}">Can I afford it?</a><span>/</span><span aria-current="page">${esc(c.model)}</span></nav>
  <div class="afintro"><header class="tvhead afhead"><span class="std">${esc(c.quirky)} · Car affordability calculator</span><h1>Can I afford a ${esc(c.model)}?</h1>
   <div class="afans"><span class="afq">Short answer</span><p>${c.answer}</p><small>Prices last checked ${esc(D.checked)}. Ex-showroom ${esc(c.range)}; on-road ${esc(c.onroadRange)} in Delhi. Your city will differ.</small></div></header>
  <section class="afkey" aria-labelledby="h-key"><h2 id="h-key">${esc(c.model)} cost at a glance</h2><table><tbody>${c.table.map(([k, v], i) => `<tr${i === c.table.length - 1 ? ' class="hl"' : ''}><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table><p class="note-s">Popular variant, 20% down, 5-year loan at ${D.rate}%, 800 km a month. Estimates, not quotes.</p></section></div>
  <section aria-labelledby="h-calc" class="afcalc"><h2 class="h2" id="h-calc">Check it on your salary</h2><p class="lead" style="max-width:640px;margin:10px 0 28px">Pick a variant, change anything that doesn't match your life, and see where you land. Nothing you type leaves your browser.</p>
   <div class="calc"><div class="cin" id="aIn">${seg('v', 'Variant', c.variants.map(([l], k) => [k, esc(l.split(' · ')[0]) + `<small>${esc(l.split(' · ')[1] || '')}</small>`]))}${ins.slice(0, 3).map(ctl).join('')}${seg('ten', 'Loan tenure', [[3, '3 yrs'], [4, '4 yrs'], [5, '5 yrs'], [7, '7 yrs']])}${ins.slice(3).map(ctl).join('')}<button type="button" class="btn g" id="aReset" style="justify-self:start">Reset to defaults</button></div><div class="cout" id="aOut" aria-live="polite"></div></div>
  </section>
  <div class="afart"><article class="afbody">${c.body.map(([h, b], i) => `<section aria-labelledby="ab-${i}"><h2 id="ab-${i}">${esc(h)}</h2>${b}</section>`).join('')}</article>
   <aside class="afside"><div class="afsticky"><h2>Other cars</h2><div class="rel">${others.map(o => `<a href="#${PFX}-${o.slug}"><span>${esc(o.model)}<small>${esc(o.seg)} · ${esc(o.range.split(' to ')[0])} onwards</small></span>${ARW}</a>`).join('')}</div>
   <h2 style="margin-top:28px">Related calculators</h2><div class="rel"><a href="#emi-calculator"><span>EMI calculator<small>Any loan, any tenure</small></span>${ARW}</a><a href="#goal-planner"><span>Sapna Kitne Ka?<small>Save up for the down payment</small></span>${ARW}</a><a href="#emergency-fund-calculator"><span>Emergency fund<small>Keep this safe before you buy</small></span>${ARW}</a></div></div></aside></div>
  </div>
  <section class="sec dark round afway" aria-labelledby="h-afw"><div class="wrap"><div class="awg"><div><span class="kicker">The Fibly way</span><h2 class="h2" id="h-afw">Buy the car. Keep the habit.</h2><p class="lead">${WAY}</p></div>
   <div class="awnum"><span class="kicker" style="margin-bottom:8px">The top-variant question</span><p>${c.way}</p><small>Assumes a steady 12% a year, which real investments won't deliver in a straight line. Illustration only.</small></div></div>
   <div class="rtiles dk">${RULE.map(([a, b, t]) => `<div class="rtile"><b>${a}</b><span>${b}</span><p>${t}</p></div>`).join('')}</div></div></section>
  <div class="wrap"><section class="faq tfaq" aria-labelledby="h-aff"><div><span class="kicker">Straight answers</span><h2 class="h2" id="h-aff">${esc(c.short)} money questions</h2></div><div>${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
  <section class="afnext"><div>${MARK}<h2>Got your number. Now what?</h2><p>A SEBI-registered investment adviser can look at the car alongside your SIPs, loans and goals. Twenty minutes, free, no sales pitch.</p></div><div class="acts"><a class="btn p" href="#book">Book a free call</a><a class="btn l" href="#${PFX}">See all cars</a></div></section>
  <p class="fx afdis">For illustration and education only. Prices, loan rates and running costs are estimates that change often and vary by city, dealer and lender. Not investment, tax, lending or legal advice. Fibly is not affiliated with Tata Motors.</p></div>`;
}

function compute() {
  const c = cur, m = model(c, vals), [vl, vc] = VERDICT[m.verdict];
  const cap = x => Math.max(0, Math.min(1, x));
  let take;
  if (m.verdict === 0) take = `<b>This works.</b> The ${esc(c.short)} costs you ${inr(m.total)} a month, ${pct(m.share)} of your take-home. That leaves room to keep your SIPs running.`;
  else if (m.verdict === 1) take = `<b>Doable, but you'll feel it.</b> At ${pct(m.share)} of take-home, the car takes most of your spare money. A comfortable fit needs about ${inr(Math.round(m.comfy / 1000) * 1000)} a month, or a cheaper variant.`;
  else take = `<b>Not yet.</b> ${m.allEmi > .5 ? `All your EMIs together would be ${pct(m.allEmi)} of take-home.` : `The car would take ${pct(m.share)} of your take-home.`} To make it comfortable, aim for about ${inr(Math.round(m.comfy / 1000) * 1000)} a month in take-home, a bigger down payment or a lower variant.`;
  if (vals.dp < 20) take += ` Your down payment is under 20%, so you're borrowing more than we'd like.`;
  if (vals.ten > 5) take += ` A ${vals.ten}-year loan adds ${inr(m.interest - (emiOf(m.loan, vals.rate, 5) * 60 - m.loan))} in interest compared with five years.`;
  $('aOut').innerHTML = `<div class="big"><small>Your verdict on the ${esc(c.model)}</small><strong class="tnum afv-${vc}">${vl}</strong><div class="words">Car costs ${pct(m.share)} of take-home · comfortable from ${inr(Math.round(m.comfy / 1000) * 1000)}/mo</div></div>
   <div class="bars"><div class="br"><div class="l"><span>Car costs vs take-home (guide 20%)</span><b>${pct(m.share)}</b></div><div class="t"><i style="width:${cap(m.share) * 100}%;background:#8B7BFF"></i><u style="left:20%"></u></div></div>
   <div class="br"><div class="l"><span>All EMIs vs take-home (guide 40%)</span><b>${pct(m.allEmi)}</b></div><div class="t"><i style="width:${cap(m.allEmi) * 100}%;background:#D06CF0"></i><u style="left:40%"></u></div></div>
   <div class="br"><div class="l"><span>Down payment (guide 20% or more)</span><b>${pct(vals.dp / 100)}</b></div><div class="t"><i style="width:${cap(vals.dp / 100) * 100}%;background:#1DB887"></i><u style="left:20%"></u></div></div></div>
   <div class="kv"><div><span>Down payment</span><b>${inr(m.down)}</b></div><div><span>Loan amount</span><b>${inr(m.loan)}</b></div><div><span>EMI for ${vals.ten} years</span><b>${inr(m.emi)}</b></div><div><span>Fuel a month</span><b>${inr(m.fuel)}</b></div><div><span>Insurance and service a month</span><b>${inr(vals.up)}</b></div><div><span>Total monthly cost</span><b>${inr(m.total)}</b></div><div><span>Interest over the loan</span><b>${inr(m.interest)}</b></div></div>
   <div class="take">${take}</div><div class="cta-mini"><a class="btn p" href="#book">Talk it through with an adviser</a></div>`;
  saved[c.slug] = { ...vals }; persist();
}

function setLd(c) {
  let s = $('afLd'); if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'afLd'; document.head.appendChild(s); }
  s.textContent = c ? JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) : '';
}

function open(slug) {
  const c = BY[slug], root = $('afRoot');
  if (!c) { cur = null; root.innerHTML = hub(); setLd(null); return ['Can I afford it? Car affordability calculators for Tata cars | Fibly', 'How much salary do you need for a Tata Tiago, Punch, Altroz, Nexon or Harrier? See the real monthly cost of each car and check it against your take-home pay.']; }
  cur = c; vals = { ...defaults(c), ...(saved[c.slug] || {}) };
  root.innerHTML = carPage(c); compute(); setLd(c);
  return c.meta;
}

const syncVariant = () => { const k = cur.variants.findIndex(([, p]) => p === vals.price); vals.v = k; $('aIn').querySelectorAll('[data-aseg="v"]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === k))); };
const setRange = (id, x) => { const i = IN(cur).find(q => q.id === id), r = $('aIn').querySelector(`[data-ar="${id}"]`); r.value = Math.min(i.max, x); r.style.setProperty('--p', Math.max(0, Math.min(100, (x - i.min) / (i.max - i.min) * 100)) + '%'); $('a-' + id).value = fmtIn(x, i); };
document.addEventListener('input', e => {
  const el = e.target; if (!cur || !el.closest('#aIn')) return;
  if (el.dataset.ar) { vals[el.dataset.ar] = Number(el.value); setRange(el.dataset.ar, vals[el.dataset.ar]); }
  else if (el.dataset.an) { const i = IN(cur).find(q => q.id === el.dataset.an), x = parse(el.value); if (el.value.trim() === '' || !Number.isFinite(x)) return; vals[i.id] = Math.max(i.min, Math.min(i.max * 10, x)); const r = el.closest('.ctl').querySelector('[type=range]'); r.value = Math.min(i.max, vals[i.id]); r.style.setProperty('--p', Math.max(0, Math.min(100, (vals[i.id] - i.min) / (i.max - i.min) * 100)) + '%'); }
  else return;
  if (el.dataset.ar === 'price' || el.dataset.an === 'price') syncVariant();
  compute();
});
document.addEventListener('input', e => {
  if (e.target.id !== 'afSearch') return;
  const q = e.target.value.trim().toLowerCase(); let n = 0;
  document.querySelectorAll('#afList .afrow').forEach(a => { const ok = !q || q.split(/\s+/).every(w => a.dataset.q.includes(w)); a.hidden = !ok; if (ok) n++; });
  $('afNone').hidden = n > 0;
});
document.addEventListener('change', e => { const el = e.target; if (cur && el.dataset.an && el.closest('#aIn')) { const i = IN(cur).find(q => q.id === el.dataset.an); el.value = fmtIn(vals[i.id], i); } });
document.addEventListener('click', e => {
  if (!cur) return; const b = e.target.closest('#aIn button'); if (!b) return;
  if (b.dataset.aseg === 'v') { vals.price = cur.variants[+b.dataset.v][1]; setRange('price', vals.price); syncVariant(); compute(); }
  else if (b.dataset.aseg === 'ten') { vals.ten = Number(b.dataset.v); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); compute(); }
  else if (b.id === 'aReset') { delete saved[cur.slug]; persist(); open(cur.slug); }
});

window.FiblyAfford = {
  has: h => h === PFX || (h.startsWith(PFX + '-') && !!BY[h.slice(PFX.length + 1)]),
  route: h => open(h === PFX ? null : h.slice(PFX.length + 1))
};
}
