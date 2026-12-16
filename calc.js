{
'use strict';
/* ================= helpers ================= */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => (n < 0 ? '−' : '') + '₹' + Math.round(Math.abs(n)).toLocaleString('en-IN');
const words = n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; if (a >= 1e7) return s + '₹' + (a / 1e7).toFixed(a >= 1e9 ? 0 : 2) + ' crore'; if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(2) + ' lakh'; if (a >= 1e3) return s + '₹' + (a / 1e3).toFixed(1) + ' thousand'; return s + '₹' + Math.round(a); };
const pct = (n, d = 1) => (Number.isFinite(n) ? (n * 100).toFixed(d) : '—') + '%';
const C = { v: '#8B7BFF', s: '#9CC2FF', o: '#D06CF0', m: '#1DB887', c: '#F0605D', a: '#F2A93B', w: '#E6E2FF' };
const annuityDue = (r, m) => r === 0 ? m : ((Math.pow(1 + r, m) - 1) / r) * (1 + r);
const sipFor = (target, annual, years) => { const r = annual / 1200, m = Math.round(years * 12); return m > 0 ? target / annuityDue(r, m) : target; };
const fmtDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };

/* input builders: n(id,label,min,max,step,value,pre,suf) */
const n = (id, l, min, max, step, v, pre = '', suf = '') => ({ t: 'n', id, l, min, max, step, v, pre, suf });
const seg = (id, l, opts, v) => ({ t: 'seg', id, l, opts, v });
const rupee = (id, l, min, max, step, v) => n(id, l, min, max, step, v, '₹');
const perc = (id, l, min, max, step, v) => n(id, l, min, max, step, v, '', '%');
const yrs = (id, l, min, max, step, v) => n(id, l, min, max, step, v, '', ' yrs');

/* ================= the tools ================= */
const T = [
{ slug: 'paisa-kahan-gaya', name: 'Paisa Kahan Gaya?', std: 'Monthly budget calculator · 50/30/20 rule', cat: 'everyday', feat: 1,
  blurb: 'Put in your salary and what you spend. See where it went, and how much simply vanished.',
  intro: 'A budget calculator built around the 50/30/20 rule: roughly half your take-home pay on needs, 30% on wants and 20% on saving and investing. Fill in what you can name, and the gap between your salary and your list is the money that went "pata nahi kahan".',
  how: ['Needs = rent or home EMI, groceries and bills, commute, and loan or credit card repayments.', 'Wants = eating out, ordering in, shopping and subscriptions.', 'Saving = SIPs, RDs and anything else you put away.', 'Vanished = take-home pay minus everything you listed.', 'The 50/30/20 split is a rule of thumb, not a target for every city or family.'],
  ins: [rupee('inc', 'Monthly take-home pay', 10000, 500000, 1000, 75000), rupee('rent', 'Rent or home EMI', 0, 200000, 500, 20000), rupee('bills', 'Groceries, utilities and bills', 0, 100000, 500, 12000), rupee('travel', 'Commute and fuel', 0, 50000, 500, 4000), rupee('emi', 'Other EMIs and card repayments', 0, 200000, 500, 5000), rupee('food', 'Eating out and ordering in', 0, 100000, 500, 8000), rupee('shop', 'Shopping and subscriptions', 0, 100000, 500, 6000), rupee('inv', 'SIPs and savings', 0, 200000, 500, 8000)],
  run(v) {
    const needs = v.rent + v.bills + v.travel + v.emi, wants = v.food + v.shop, save = v.inv, listed = needs + wants + save, gone = v.inc - listed, I = v.inc || 1;
    const big = gone >= 0 ? ['Vanished without a trace, every month', gone] : ['You\'ve listed more than you earn', gone];
    const want = v.food >= v.shop ? ['eating out and ordering in', v.food] : ['shopping and subscriptions', v.shop];
    let take;
    if (gone < 0) take = `<b>You're spending ${inr(-gone)} more than you earn.</b> That gap is coming from savings, a credit card or a loan. Start with ${want[0]}, your biggest want at ${inr(want[1])} a month.`;
    else if (gone / I > .1) take = `<b>Paisa yahin gaya.</b> ${inr(gone)} a month, ${pct(gone / I, 0)} of your pay, isn't on your list. That's ${words(gone * 12)} a year. Track it for one month and you'll find it.`;
    else take = `<b>Nicely accounted for.</b> Only ${pct(gone / I, 0)} of your pay is unexplained.`;
    if (gone >= 0 && save / I < .2) take += ` You're putting away ${pct(save / I, 0)}. Getting to 20% means finding ${inr(.2 * I - save)} more a month.`;
    else if (gone >= 0) take += ` Saving ${pct(save / I, 0)} of your income puts you at or above the 20% mark. Respect.`;
    return { big, words: gone >= 0 ? words(gone * 12) + ' a year' : '',
      bars: [['Needs', needs / I, .5, C.v], ['Wants', wants / I, .3, C.o], ['Saving', save / I, .2, C.m], ['Vanished', Math.max(gone, 0) / I, 0, C.c]],
      barNote: 'White line marks the 50 / 30 / 20 guide',
      kv: [['Needs', inr(needs)], ['Wants', inr(wants)], ['Saving and investing', inr(save)], ['Unaccounted', inr(gone)]], take };
  } },
{ slug: 'panic-button-tax', name: 'The Panic Button Tax', std: 'Cost of panic selling calculator', cat: 'investing', feat: 2,
  blurb: 'What does selling in a fall and coming back late really cost? Put a number on it.',
  intro: 'Panic selling is two decisions: selling after a fall, then buying back after prices have already recovered. This calculator compares staying invested with selling at the bottom and re-entering later.',
  how: ['Your portfolio falls by the fall percentage and you sell at the bottom.', 'The market then rises by the rebound percentage from the bottom.', 'You get back in after the market has already risen by your chosen amount, so your money buys fewer units.', 'Panic Button Tax = value if you stayed − value if you sold and came back.', 'Excludes capital gains tax and exit loads, which make selling cost even more.'],
  ins: [rupee('pv', 'Portfolio before the fall', 10000, 10000000, 10000, 500000), perc('d', 'How far the market fell', 5, 60, 1, 20), perc('g', 'Rebound from the bottom', 5, 150, 1, 40), perc('r', 'How far it had risen when you got back in', 0, 150, 1, 25)],
  run(v) {
    const d = v.d / 100, g = v.g / 100, r = Math.min(v.r, v.g) / 100, bottom = v.pv * (1 - d), stay = bottom * (1 + g), sold = bottom * (1 + g) / (1 + r), cost = stay - sold, be = 1 / (1 - d) - 1;
    return { big: ['Your Panic Button Tax', cost], words: pct(cost / stay, 1) + ' of what you could have had',
      bars: [['Stayed invested', stay / Math.max(stay, v.pv), 0, C.m, inr(stay)], ['Sold and came back late', sold / Math.max(stay, v.pv), 0, C.c, inr(sold)]],
      kv: [['Value at the bottom', inr(bottom)], ['Rise needed just to break even', pct(be, 0)], ['Value if you stayed', inr(stay)], ['Value if you sold and returned', inr(sold)]],
      take: `<b>A ${v.d}% fall needs a ${pct(be, 0)} rise just to get back to even.</b> ${v.r > v.g ? 'You can\'t miss more of the rebound than happened, so we capped it. ' : ''}Waiting for it to "feel safe" before going back in cost ${inr(cost)} here.` };
  } },
{ slug: 'sip-calculator', name: 'Chhota SIP, Bada Sapna', std: 'SIP calculator with step-up', cat: 'investing',
  blurb: 'See what a monthly SIP could grow to, with an optional yearly step-up.',
  intro: 'A systematic investment plan (SIP) calculator. Enter a monthly amount, an assumed annual return and a time period to estimate the future value. Add a yearly step-up to see the effect of raising your SIP as your salary grows.',
  how: ['Contributions are made at the start of each month.', 'Monthly rate = annual return ÷ 12, compounded monthly.', 'Step-up raises the monthly amount once a year by the chosen percentage.', 'Returns are assumed constant. Real mutual fund returns vary and can be negative.'],
  ins: [rupee('m', 'Monthly SIP', 500, 500000, 500, 10000), perc('ret', 'Expected annual return', 1, 30, .5, 12), yrs('y', 'Time period', 1, 40, 1, 15), perc('up', 'Yearly step-up', 0, 25, 1, 0)],
  run(v) {
    const sim = Y => { let bal = 0, inv = 0, m = v.m; const r = v.ret / 1200; for (let i = 0; i < Y * 12; i++) { if (i && i % 12 === 0) m *= 1 + v.up / 100; bal = (bal + m) * (1 + r); inv += m; } return [bal, inv]; };
    const [fv, inv] = sim(v.y), late = v.y > 5 ? sim(v.y - 5)[0] : null, gain = fv - inv;
    return { big: ['Estimated value', fv], words: words(fv),
      stack: [['Invested', inv, C.s], ['Growth', gain, C.v]],
      kv: [['Total invested', inr(inv)], ['Estimated growth', inr(gain)], ['Growth share of final value', pct(gain / fv, 0)]],
      take: late ? `<b>Starting five years later</b> with the same SIP would leave you with about ${words(late)}, ${words(fv - late)} less. The most powerful input here is time.` : `<b>Growth is ${pct(gain / fv, 0)} of the final value.</b> Slide the years up and watch that share climb.` };
  } },
{ slug: 'goal-planner', name: 'Sapna Kitne Ka?', std: 'Goal planner · SIP needed for a goal', cat: 'goals',
  blurb: 'A car, a wedding, a trip. Find the monthly SIP that gets you there.',
  intro: 'A goal-based SIP calculator. Enter what your goal costs today and when you need it. We adjust for inflation, credit any savings you already have, and work out the monthly SIP needed.',
  how: ['Future cost = today\'s cost × (1 + inflation) ^ years.', 'Existing savings grow at the expected return.', 'SIP needed covers the gap, with contributions at the start of each month.'],
  ins: [rupee('cost', 'Goal cost today', 10000, 50000000, 10000, 1000000), yrs('y', 'Years to goal', 1, 30, 1, 7), perc('inf', 'Inflation', 0, 12, .5, 6), perc('ret', 'Expected annual return', 1, 20, .5, 11), rupee('have', 'Already saved for it', 0, 50000000, 10000, 100000)],
  run(v) {
    const fc = v.cost * Math.pow(1 + v.inf / 100, v.y), fh = v.have * Math.pow(1 + v.ret / 100, v.y), gap = Math.max(0, fc - fh), sip = sipFor(gap, v.ret, v.y);
    return { big: ['Monthly SIP needed', sip], words: gap === 0 ? 'Your savings already cover it' : 'for ' + v.y + ' years',
      kv: [['Goal cost in ' + v.y + ' years', inr(fc)], ['Your savings will grow to', inr(fh)], ['Gap to fill', inr(gap)]],
      take: `<b>Inflation turns today's ${words(v.cost)} into ${words(fc)}.</b> ${gap === 0 ? 'What you have already covers it at these assumptions.' : `A SIP of ${inr(sip)} a month closes the gap.`}` };
  } },
{ slug: 'lumpsum-calculator', name: 'Ek Baar Ka Daav', std: 'Lumpsum calculator', cat: 'investing',
  blurb: 'Invest once, then let time work. See the future value of a one-time investment.',
  intro: 'A lumpsum investment calculator. Enter a one-time amount, an expected annual return and a time period to estimate its future value with annual compounding.',
  how: ['Future value = amount × (1 + annual return) ^ years.', 'Rule of 72: money roughly doubles every 72 ÷ return years.', 'Returns are assumed constant and are not guaranteed.'],
  ins: [rupee('p', 'One-time investment', 1000, 50000000, 5000, 100000), perc('ret', 'Expected annual return', 1, 30, .5, 12), yrs('y', 'Time period', 1, 40, 1, 10)],
  run(v) {
    const fv = v.p * Math.pow(1 + v.ret / 100, v.y);
    return { big: ['Estimated value', fv], words: words(fv), stack: [['Invested', v.p, C.s], ['Growth', fv - v.p, C.v]],
      kv: [['Invested', inr(v.p)], ['Growth', inr(fv - v.p)], ['Multiple', (fv / v.p).toFixed(2) + '×']],
      take: `<b>Your money multiplies ${(fv / v.p).toFixed(1)}×.</b> At ${v.ret}% it doubles roughly every ${(72 / v.ret).toFixed(1)} years.` };
  } },
{ slug: 'swp-calculator', name: 'Apni Pension Khud', std: 'SWP calculator · systematic withdrawal plan', cat: 'investing',
  blurb: 'Draw a monthly income from your corpus. See how long it lasts.',
  intro: 'A systematic withdrawal plan (SWP) calculator. Start with a corpus, withdraw a fixed amount each month, and see what\'s left, or when the money runs out.',
  how: ['Each month the balance grows at the monthly rate (annual return ÷ 12), then the withdrawal is taken.', 'If the balance can\'t cover a withdrawal, the plan has run out.', 'Taxes on withdrawals are not included.'],
  ins: [rupee('c', 'Starting corpus', 100000, 100000000, 50000, 2500000), rupee('w', 'Monthly withdrawal', 1000, 1000000, 1000, 20000), perc('ret', 'Expected annual return', 1, 15, .5, 8), yrs('y', 'Withdraw for', 1, 40, 1, 20)],
  run(v) {
    const r = v.ret / 1200; let bal = v.c, out = 0, ranOut = null;
    for (let i = 1; i <= v.y * 12; i++) { bal *= 1 + r; if (bal < v.w) { out += bal; bal = 0; ranOut = i; break; } bal -= v.w; out += v.w; }
    const safe = v.c * r;
    return { big: ranOut ? ['Money runs out in', null, `${Math.floor(ranOut / 12)} yrs ${ranOut % 12} mo`] : ['Balance after ' + v.y + ' years', bal], words: ranOut ? 'before the ' + v.y + '-year mark' : words(bal),
      kv: [['Total withdrawn', inr(out)], ['Final balance', inr(bal)], ['Withdrawal that leaves the corpus intact', inr(safe) + '/mo']],
      take: ranOut ? `<b>The corpus doesn't last.</b> Try a smaller withdrawal: around ${inr(safe)} a month would only use the growth.` : `<b>Your corpus outlives the plan.</b> Withdrawing up to about ${inr(safe)} a month keeps the starting amount intact at this return.` };
  } },
{ slug: 'mutual-fund-returns-calculator', name: 'Fund Ne Kitna Diya?', std: 'Mutual fund returns calculator · CAGR', cat: 'investing',
  blurb: 'Bought once, worth more now? Get your absolute and annualised return.',
  intro: 'A mutual fund returns calculator for one-time investments. Enter what you invested, what it\'s worth now and how long you\'ve held it to get the absolute return and the CAGR (compound annual growth rate).',
  how: ['Absolute return = (current value ÷ invested) − 1.', 'CAGR = (current value ÷ invested) ^ (1 ÷ years) − 1.', 'For SIPs or several purchases, use the XIRR calculator instead.'],
  ins: [rupee('inv', 'Amount invested', 1000, 50000000, 1000, 100000), rupee('cur', 'Current value', 0, 100000000, 1000, 165000), yrs('y', 'Holding period', .5, 30, .5, 4)],
  run(v) {
    const abs = v.cur / v.inv - 1, cagr = v.cur > 0 ? Math.pow(v.cur / v.inv, 1 / v.y) - 1 : -1;
    return { big: ['Annualised return (CAGR)', null, pct(cagr)], words: 'over ' + v.y + ' years',
      kv: [['Absolute return', pct(abs)], ['Gain or loss', inr(v.cur - v.inv)], ['CAGR', pct(cagr)]],
      take: `<b>An absolute ${pct(abs, 0)} sounds bigger than it is over ${v.y} years.</b> Annualised, it's ${pct(cagr)} a year, which is the number to compare with an FD or an index.` };
  } },
{ slug: 'xirr-calculator', name: 'Asli Return Kitna?', std: 'XIRR calculator', cat: 'investing', xirr: true,
  blurb: 'Money in at different dates? XIRR gives you the one honest annual return.',
  intro: 'An XIRR calculator for investments made on different dates, like SIPs, top-ups and partial withdrawals. Add each cash flow with its date, then the current value. XIRR is the annual rate that makes them all add up.',
  how: ['Investments count as money out, withdrawals and the current value as money in.', 'XIRR solves for the rate r where the sum of each amount ÷ (1 + r) ^ (days ÷ 365) equals zero.', 'Needs at least one investment and a later value.'],
  ins: [rupee('cur', 'Current value', 0, 100000000, 1000, 190000)],
  run(v, rows) {
    const today = fmtDate(new Date()), flows = rows.filter(x => x.date && x.amt > 0).map(x => ({ t: dayNum(x.date), a: x.type === 'w' ? x.amt : -x.amt }));
    if (!flows.length) return { big: ['XIRR', null, '—'], take: 'Add at least one investment with a date.' };
    flows.push({ t: dayNum(today), a: v.cur });
    const t0 = Math.min(...flows.map(f => f.t)), f = r => flows.reduce((s, x) => s + x.a / Math.pow(1 + r, (x.t - t0) / 365), 0);
    let lo = -.9999, hi = 10, flo = f(lo), fhi = f(hi), x = NaN;
    if (flo * fhi < 0) { for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2, fm = f(mid); if (flo * fm <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; } } x = (lo + hi) / 2; }
    const inv = rows.filter(r => r.type !== 'w').reduce((s, r) => s + (r.amt || 0), 0), wd = rows.filter(r => r.type === 'w').reduce((s, r) => s + (r.amt || 0), 0);
    return { big: ['Your XIRR', null, Number.isFinite(x) ? pct(x) : 'Can\'t solve'], words: 'annualised, valued today',
      kv: [['Total invested', inr(inv)], ['Total withdrawn', inr(wd)], ['Current value', inr(v.cur)], ['Net gain', inr(v.cur + wd - inv)]],
      take: Number.isFinite(x) ? `<b>XIRR accounts for when each rupee went in.</b> Money added last month hasn't had time to grow, so XIRR is the fairest single number for a SIP.` : 'Check your dates and amounts: the flows need at least one investment and a positive value later.' };
  } },
{ slug: 'emergency-fund-calculator', name: 'Kitna Jugaad Ready?', std: 'Emergency fund calculator', cat: 'everyday',
  blurb: 'Job loss, hospital bill, family emergency. How many months are you covered for?',
  intro: 'An emergency fund calculator. Enter your essential monthly expenses and what you have set aside in safe, easy-to-access places. We suggest a target based on your income stability and dependents.',
  how: ['Start from 6 months of essential expenses.', 'Add 3 months if your income is variable, and 1 month per dependent, up to 12 months.', 'Count only money you can reach within a few days: savings, liquid funds, sweep FDs.', 'This is a rule of thumb, not a personal recommendation.'],
  ins: [rupee('exp', 'Essential monthly expenses', 5000, 500000, 1000, 40000), seg('dep', 'People who depend on you', [[0, 'None'], [1, '1'], [2, '2'], [3, '3+']], 1), seg('job', 'Your income is', [[0, 'Stable, salaried'], [1, 'Variable or business']], 0), rupee('have', 'Emergency savings now', 0, 10000000, 5000, 150000)],
  run(v) {
    const months = Math.min(12, 6 + (v.job ? 3 : 0) + v.dep), target = months * v.exp, cov = v.have / v.exp, gap = Math.max(0, target - v.have);
    return { big: ['You\'re covered for', null, cov.toFixed(1) + ' months'], words: 'Suggested: ' + months + ' months',
      bars: [['Covered', Math.min(cov / months, 1), 0, cov >= months ? C.m : C.a, cov.toFixed(1) + ' of ' + months + ' months']],
      kv: [['Suggested emergency fund', inr(target)], ['You have', inr(v.have)], ['Shortfall', inr(gap)]],
      take: gap === 0 ? `<b>Full jugaad.</b> You can ride out ${cov.toFixed(1)} months without touching your investments, which is exactly what lets you stay calm in a market fall.` : `<b>${cov.toFixed(1)} of ${months} months ready.</b> Setting aside ${inr(gap / 12)} a month would close the gap in a year.` };
  } },
{ slug: 'retirement-calculator', name: 'Retire Kab, Kaise?', std: 'Retirement calculator · corpus and SIP needed', cat: 'goals',
  blurb: 'How big a corpus do you need, and what SIP gets you there?',
  intro: 'A retirement planning calculator. It inflates your current monthly expenses to your retirement year, works out the corpus needed to fund them for the rest of your life, and the monthly SIP that builds it.',
  how: ['Expense at retirement = today\'s monthly expense × 12 × (1 + inflation) ^ years to retirement.', 'Corpus = present value of those expenses rising with inflation each year, discounted at the post-retirement return.', 'Your current savings grow at the pre-retirement return. The SIP fills the rest.'],
  ins: [n('age', 'Your age', 18, 60, 1, 30, '', ' yrs'), n('ret', 'Retire at', 35, 75, 1, 55, '', ' yrs'), n('life', 'Plan until age', 60, 100, 1, 85, '', ' yrs'), rupee('exp', 'Monthly expenses today', 5000, 1000000, 1000, 50000), perc('inf', 'Inflation', 2, 12, .5, 6), perc('pre', 'Return before retirement', 4, 16, .5, 11), perc('post', 'Return after retirement', 3, 12, .5, 7), rupee('have', 'Retirement savings now', 0, 100000000, 10000, 500000)],
  run(v) {
    const yrsTo = Math.max(1, v.ret - v.age), N = Math.max(1, v.life - v.ret), E = v.exp * 12 * Math.pow(1 + v.inf / 100, yrsTo), rr = (1 + v.post / 100) / (1 + v.inf / 100) - 1;
    const corpus = Math.abs(rr) < 1e-9 ? E * N : E * (1 - Math.pow(1 + rr, -N)) / rr * (1 + rr);
    const fh = v.have * Math.pow(1 + v.pre / 100, yrsTo), gap = Math.max(0, corpus - fh), sip = sipFor(gap, v.pre, yrsTo);
    const late = yrsTo > 5 ? sipFor(Math.max(0, corpus - v.have * Math.pow(1 + v.pre / 100, yrsTo - 5)), v.pre, yrsTo - 5) : null;
    return { big: ['Retirement corpus needed', corpus], words: words(corpus) + ' at age ' + v.ret,
      kv: [['Monthly expenses at retirement', inr(E / 12)], ['Your savings will grow to', inr(fh)], ['Monthly SIP needed from now', inr(sip)]],
      take: late ? `<b>Wait five years and the SIP jumps to ${inr(late)} a month,</b> ${(late / Math.max(sip, 1)).toFixed(1)}× today's number. Early beats big.` : `<b>Close to retirement,</b> the plan leans on what you've saved so far.` };
  } },
{ slug: 'child-education-calculator', name: 'Padhai Ka Fund', std: 'Child education planner', cat: 'goals',
  blurb: 'Engineering, medicine, a degree abroad. What will it cost by then, and what SIP covers it?',
  intro: 'A child education planning calculator. Education costs tend to rise faster than general inflation. Enter today\'s cost of the course, your child\'s age and when they\'ll start, to see the future cost and the SIP needed.',
  how: ['Future cost = today\'s cost × (1 + education inflation) ^ years.', 'Existing savings grow at the expected return.', 'SIP needed covers the gap, with contributions at the start of each month.'],
  ins: [rupee('cost', 'Course cost today', 100000, 50000000, 50000, 2500000), n('age', 'Child\'s age now', 0, 17, 1, 4, '', ' yrs'), n('start', 'Course starts at age', 15, 25, 1, 18, '', ' yrs'), perc('inf', 'Education inflation', 3, 15, .5, 10), perc('ret', 'Expected annual return', 4, 16, .5, 11), rupee('have', 'Saved for it already', 0, 50000000, 10000, 0)],
  run(v) {
    const y = Math.max(1, v.start - v.age), fc = v.cost * Math.pow(1 + v.inf / 100, y), fh = v.have * Math.pow(1 + v.ret / 100, y), gap = Math.max(0, fc - fh), sip = sipFor(gap, v.ret, y);
    return { big: ['Monthly SIP needed', sip], words: 'for ' + y + ' years',
      kv: [['Cost when the course starts', inr(fc)], ['Your savings will grow to', inr(fh)], ['Gap to fill', inr(gap)]],
      take: `<b>Today's ${words(v.cost)} course costs about ${words(fc)} in ${y} years</b> at ${v.inf}% education inflation. Starting now gives compounding ${y} years to help.` };
  } },
{ slug: 'sukanya-samriddhi-yojana-calculator', name: 'Beti Ka Bhavishya', std: 'Sukanya Samriddhi Yojana (SSY) calculator', cat: 'schemes',
  blurb: 'Estimate the maturity value of a Sukanya Samriddhi account for your daughter.',
  intro: 'A Sukanya Samriddhi Yojana calculator. An SSY account can be opened for a girl child up to age 10. Deposits are made for 15 years and the account matures 21 years after opening. The default rate is the government-notified 8.2% for October to December 2026; rates are reviewed every quarter.',
  how: ['Yearly deposit between ₹250 and ₹1.5 lakh, made at the start of each year for 15 years.', 'Interest compounds yearly. No deposits from year 16 to 21.', 'Assumes the rate stays the same for 21 years, which it won\'t exactly.'],
  ins: [rupee('dep', 'Yearly deposit', 250, 150000, 250, 150000), n('age', 'Daughter\'s age now', 0, 10, 1, 2, '', ' yrs'), perc('rate', 'Interest rate', 5, 10, .1, 8.2)],
  run(v) {
    let bal = 0; for (let y = 1; y <= 21; y++) { if (y <= 15) bal += v.dep; bal *= 1 + v.rate / 100; }
    const put = v.dep * 15, yr = new Date().getFullYear() + 21;
    return { big: ['Maturity value', bal], words: words(bal) + ' in ' + yr, stack: [['Deposited', put, C.s], ['Interest', bal - put, C.o]],
      kv: [['Total deposited (15 years)', inr(put)], ['Interest earned', inr(bal - put)], ['Matures when she turns', (v.age + 21) + '']],
      take: `<b>You deposit for 15 years; it keeps growing for 6 more.</b> Those last six years add interest without a single extra rupee from you.` };
  } },
{ slug: 'ppf-calculator', name: 'Lambi Race Ka Ghoda', std: 'PPF calculator · Public Provident Fund', cat: 'schemes',
  blurb: 'Slow, steady, government-backed. See your PPF maturity value.',
  intro: 'A Public Provident Fund (PPF) calculator. PPF has a 15-year term that can be extended in blocks of 5 years. The default rate is 7.1%, the government-notified rate for October to December 2026; it\'s reviewed every quarter.',
  how: ['Yearly deposit between ₹500 and ₹1.5 lakh, made at the start of each year.', 'Interest compounds yearly.', 'Assumes the rate stays the same for the whole period.'],
  ins: [rupee('dep', 'Yearly deposit', 500, 150000, 500, 150000), seg('y', 'Term', [[15, '15 yrs'], [20, '20 yrs'], [25, '25 yrs'], [30, '30 yrs']], 15), perc('rate', 'Interest rate', 5, 10, .1, 7.1)],
  run(v) {
    let bal = 0; for (let i = 0; i < v.y; i++) bal = (bal + v.dep) * (1 + v.rate / 100);
    const put = v.dep * v.y;
    return { big: ['Maturity value', bal], words: words(bal), stack: [['Deposited', put, C.s], ['Interest', bal - put, C.v]],
      kv: [['Total deposited', inr(put)], ['Interest earned', inr(bal - put)], ['Multiple', (bal / put).toFixed(2) + '×']],
      take: `<b>The ghoda speeds up late.</b> Extending from 15 to 25 years at this rate turns ${words(put)} of deposits into far more than the first 15 years alone. Try the term buttons.` };
  } },
{ slug: 'epf-calculator', name: 'PF Ka Pitara', std: 'EPF calculator · Employees\' Provident Fund', cat: 'schemes',
  blurb: 'The PF quietly building from every payslip. Estimate it at retirement.',
  intro: 'An Employees\' Provident Fund (EPF) calculator. You contribute 12% of basic pay plus DA, and your employer puts 3.67% into EPF (the rest of their 12% goes to the pension scheme). The 8.25% default interest rate is an assumption: check the latest rate declared by EPFO.',
  how: ['Monthly EPF contribution = basic + DA × (12% + 3.67%).', 'Interest accrues monthly and is credited once a year.', 'Salary rises once a year by the growth rate.', 'Ignores the wage ceiling, pension (EPS) and withdrawals.'],
  ins: [rupee('basic', 'Monthly basic + DA', 5000, 500000, 1000, 30000), n('age', 'Your age', 18, 57, 1, 28, '', ' yrs'), n('ret', 'Retirement age', 45, 60, 1, 58, '', ' yrs'), perc('g', 'Yearly salary growth', 0, 15, .5, 6), perc('rate', 'EPF interest rate', 6, 10, .05, 8.25), rupee('have', 'Current EPF balance', 0, 10000000, 5000, 100000)],
  run(v) {
    let bal = v.have, b = v.basic, you = 0, emp = 0; const Y = Math.max(0, v.ret - v.age), r = v.rate / 1200;
    for (let y = 0; y < Y; y++) { let int = 0; for (let m = 0; m < 12; m++) { bal += b * .12 + b * .0367; you += b * .12; emp += b * .0367; int += bal * r; } bal += int; b *= 1 + v.g / 100; }
    return { big: ['EPF at retirement', bal], words: words(bal) + ' at age ' + v.ret, stack: [['Current balance', v.have, C.w], ['Your share', you, C.s], ['Employer share', emp, C.o], ['Interest', Math.max(0, bal - v.have - you - emp), C.v]],
      kv: [['You contribute', inr(you)], ['Your employer contributes', inr(emp)], ['Interest earned', inr(bal - v.have - you - emp)]],
      take: `<b>Interest does most of the heavy lifting.</b> Withdrawing PF when you switch jobs resets this compounding. Transferring it keeps the pitara growing.` };
  } },
{ slug: 'fd-calculator', name: 'Fixed Hai Boss', std: 'FD calculator · fixed deposit', cat: 'schemes',
  blurb: 'Safe and simple. See what your fixed deposit pays at maturity.',
  intro: 'A fixed deposit (FD) calculator. Enter the amount, the bank\'s interest rate and the tenure. Most Indian banks compound FD interest quarterly.',
  how: ['Maturity = principal × (1 + rate ÷ n) ^ (n × years), where n is compounding periods per year.', 'Effective annual yield = (1 + rate ÷ n) ^ n − 1.', 'Interest is taxable at your slab rate; tax is not deducted here.'],
  ins: [rupee('p', 'Deposit amount', 1000, 50000000, 1000, 100000), perc('rate', 'Interest rate', 3, 10, .05, 7), yrs('y', 'Tenure', .25, 10, .25, 3), seg('nc', 'Compounding', [[12, 'Monthly'], [4, 'Quarterly'], [2, 'Half-yearly'], [1, 'Yearly']], 4)],
  run(v) {
    const A = v.p * Math.pow(1 + v.rate / 100 / v.nc, v.nc * v.y), eff = Math.pow(1 + v.rate / 100 / v.nc, v.nc) - 1;
    return { big: ['Maturity value', A], words: words(A), stack: [['Deposit', v.p, C.s], ['Interest', A - v.p, C.v]],
      kv: [['Interest earned', inr(A - v.p)], ['Effective annual yield', pct(eff, 2)]],
      take: `<b>${v.rate}% quoted is ${pct(eff, 2)} effective</b> thanks to compounding. Remember FD interest is taxed at your slab rate, so the post-tax return is lower.` };
  } },
{ slug: 'rd-calculator', name: 'Har Mahine Thoda', std: 'RD calculator · recurring deposit', cat: 'schemes',
  blurb: 'A little every month in a recurring deposit. See the maturity amount.',
  intro: 'A recurring deposit (RD) calculator. Enter your monthly deposit, interest rate and tenure. The calculation uses quarterly compounding, which most Indian banks follow.',
  how: ['Each instalment earns interest for the months remaining until maturity.', 'Maturity = sum of each instalment × (1 + rate ÷ 4) ^ (months remaining ÷ 3).', 'Banks may round slightly differently. Interest is taxable.'],
  ins: [rupee('m', 'Monthly deposit', 100, 500000, 100, 5000), perc('rate', 'Interest rate', 3, 10, .05, 6.8), n('mo', 'Tenure', 6, 120, 3, 36, '', ' months')],
  run(v) {
    let A = 0; for (let k = 1; k <= v.mo; k++) A += v.m * Math.pow(1 + v.rate / 400, k / 3);
    const put = v.m * v.mo;
    return { big: ['Maturity value', A], words: words(A), stack: [['Deposited', put, C.s], ['Interest', A - put, C.v]],
      kv: [['Total deposited', inr(put)], ['Interest earned', inr(A - put)]],
      take: `<b>Har mahine thoda adds up to ${words(A)}.</b> The habit matters more than the rate: an RD is a good first step if investing still feels big.` };
  } },
{ slug: 'emi-calculator', name: 'EMI Ka Asli Bill', std: 'EMI calculator · home, car and personal loans', cat: 'tax',
  blurb: 'Your EMI, and the total you\'ll really pay the bank.',
  intro: 'A loan EMI calculator for home loans, car loans and personal loans. Enter the loan amount, interest rate and tenure to get your monthly EMI, total interest and total repayment.',
  how: ['EMI = P × r × (1 + r) ^ n ÷ ((1 + r) ^ n − 1), where r is the monthly rate and n the number of months.', 'Assumes a fixed rate for the full tenure. Processing fees are not included.'],
  ins: [rupee('p', 'Loan amount', 10000, 100000000, 10000, 3000000), perc('rate', 'Interest rate', 5, 24, .05, 8.5), yrs('y', 'Tenure', 1, 30, 1, 20)],
  run(v) {
    const r = v.rate / 1200, m = v.y * 12, emi = v.p * r * Math.pow(1 + r, m) / (Math.pow(1 + r, m) - 1), tot = emi * m;
    return { big: ['Monthly EMI', emi], words: 'for ' + m + ' months', stack: [['Principal', v.p, C.s], ['Interest', tot - v.p, C.c]],
      kv: [['Total interest', inr(tot - v.p)], ['Total repayment', inr(tot)], ['Interest as a share of the loan', pct((tot - v.p) / v.p, 0)]],
      take: `<b>The asli bill is ${words(tot)},</b> not ${words(v.p)}. You pay ${pct((tot - v.p) / v.p, 0)} of the loan again as interest. Shorter tenures and early part-payments cut this the most.` };
  } },
{ slug: 'income-tax-calculator', name: 'Tax Kitna Katega?', std: 'Income tax calculator FY 2026-27 · old vs new regime', cat: 'tax',
  blurb: 'Old regime or new? Compare your tax for FY 2026-27 in seconds.',
  intro: 'An income tax calculator for FY 2026-27 (AY 2027-28) comparing the new and old regimes. Budget 2026 kept the slabs unchanged: under the new regime income up to ₹12 lakh is effectively tax-free after the rebate, and salaried people get a ₹75,000 standard deduction.',
  how: ['New regime slabs: up to ₹4L nil, ₹4–8L 5%, ₹8–12L 10%, ₹12–16L 15%, ₹16–20L 20%, ₹20–24L 25%, above ₹24L 30%. Rebate makes tax nil up to ₹12L taxable income, with marginal relief just above.', 'Old regime slabs: up to ₹2.5L nil, ₹2.5–5L 5%, ₹5–10L 20%, above ₹10L 30%. Rebate makes tax nil up to ₹5L.', 'Standard deduction for salaried: ₹75,000 (new), ₹50,000 (old). Surcharge above ₹50L and 4% cess included.', 'For resident individuals under 60. Excludes capital gains taxed at special rates and surcharge marginal relief.'],
  ins: [rupee('inc', 'Annual income', 0, 10000000, 10000, 1500000), seg('sal', 'Salaried?', [[1, 'Yes'], [0, 'No']], 1), rupee('ded', 'Old-regime deductions (80C, 80D, HRA, home loan…)', 0, 1000000, 5000, 200000)],
  run(v) {
    const slab = (ti, S) => S.reduce((t, [lo, hi, r]) => t + Math.max(0, Math.min(ti, hi) - lo) * r, 0);
    const NEW = [[400000, 800000, .05], [800000, 1200000, .1], [1200000, 1600000, .15], [1600000, 2000000, .2], [2000000, 2400000, .25], [2400000, Infinity, .3]];
    const OLD = [[250000, 500000, .05], [500000, 1000000, .2], [1000000, Infinity, .3]];
    const sur = (ti, tax, cap) => { const r = ti > 5e7 ? (cap ? .25 : .37) : ti > 2e7 ? .25 : ti > 1e7 ? .15 : ti > 5e6 ? .1 : 0; return tax * r; };
    const tiN = Math.max(0, v.inc - (v.sal ? 75000 : 0)); let tN = slab(tiN, NEW); if (tiN <= 1200000) tN = 0; else tN = Math.min(tN, tiN - 1200000); tN = (tN + sur(tiN, tN, 1)) * 1.04;
    const tiO = Math.max(0, v.inc - (v.sal ? 50000 : 0) - v.ded); let tO = slab(tiO, OLD); if (tiO <= 500000) tO = 0; tO = (tO + sur(tiO, tO, 0)) * 1.04;
    const best = tN <= tO ? 'new' : 'old', lo = Math.min(tN, tO), hi = Math.max(tN, tO), mx = Math.max(hi, 1);
    return { big: ['Tax payable under the ' + best + ' regime', lo], words: v.inc ? pct(lo / v.inc, 1) + ' of your income' : '',
      bars: [['New regime', tN / mx, 0, best === 'new' ? C.m : C.v, inr(tN)], ['Old regime', tO / mx, 0, best === 'old' ? C.m : C.v, inr(tO)]],
      kv: [['Taxable income, new regime', inr(tiN)], ['Taxable income, old regime', inr(tiO)], ['You save with the ' + best + ' regime', inr(hi - lo)]],
      take: hi - lo < 1 ? '<b>It\'s a tie.</b> Both regimes cost the same at these numbers.' : `<b>The ${best} regime saves you ${inr(hi - lo)}.</b> ${best === 'new' ? 'You\'d need more deductions for the old regime to win.' : 'Your deductions are doing real work.'} Confirm with your tax filer before choosing.` };
  } },
{ slug: 'gst-calculator', name: 'GST Jod-Tod', std: 'GST calculator · add or remove GST', cat: 'everyday',
  blurb: 'Add GST to a price, or pull it out of an inclusive bill. CGST and SGST split included.',
  intro: 'A GST calculator. Add GST to a base price, or work backwards from a GST-inclusive price. For sales within a state GST splits equally into CGST and SGST; between states it\'s charged as IGST. Check the current rate for your item, as rates are set by the GST Council.',
  how: ['Add GST: GST = price × rate; total = price + GST.', 'Remove GST: base = inclusive price ÷ (1 + rate); GST = inclusive price − base.'],
  ins: [rupee('amt', 'Amount', 1, 100000000, 100, 10000), seg('rate', 'GST rate', [[3, '3%'], [5, '5%'], [18, '18%'], [40, '40%']], 18), seg('mode', 'I want to', [[0, 'Add GST'], [1, 'Remove GST']], 0)],
  run(v) {
    const r = v.rate / 100, base = v.mode ? v.amt / (1 + r) : v.amt, gst = base * r, tot = base + gst;
    return { big: [v.mode ? 'Price before GST' : 'Total with GST', v.mode ? base : tot], words: 'GST of ' + inr(gst),
      kv: [['Base price', inr(base)], ['CGST (' + v.rate / 2 + '%)', inr(gst / 2)], ['SGST (' + v.rate / 2 + '%)', inr(gst / 2)], ['Or IGST (' + v.rate + '%), inter-state', inr(gst)], ['Total', inr(tot)]],
      take: `<b>${v.mode ? 'Out of your ' + inr(v.amt) + ', ' + inr(gst) + ' is tax.' : inr(gst) + ' of tax on a ' + inr(v.amt) + ' price.'}</b> Inside a state that's split half and half between the centre and the state.` };
  } },
{ slug: 'rent-vs-buy-calculator', name: 'Kiraya Ya Apna Ghar?', std: 'Rent vs buy calculator', cat: 'goals',
  blurb: 'The great Indian debate, in numbers. Who\'s richer after the loan ends?',
  intro: 'A rent vs buy calculator. It compares buying a home with a loan against renting the same home and investing the difference. Both paths spend the same each month; the question is who has more at the end of the loan tenure.',
  how: ['Buyer pays a down payment plus 7% for stamp duty and registration, then the EMI.', 'Renter invests that same upfront amount, plus the monthly difference between the EMI and rent (or draws down if rent is higher).', 'Buyer\'s wealth = home value at the end. Renter\'s wealth = investment value.', 'Maintenance, property tax, home loan tax benefits and moving costs are not included.'],
  ins: [rupee('price', 'Home price', 1000000, 100000000, 100000, 8000000), perc('down', 'Down payment', 10, 90, 1, 20), perc('rate', 'Home loan rate', 6, 14, .05, 8.5), yrs('y', 'Loan tenure', 5, 30, 1, 20), rupee('rent', 'Monthly rent for a similar home', 2000, 500000, 1000, 22000), perc('ru', 'Yearly rent increase', 0, 12, .5, 5), perc('ap', 'Yearly home price growth', 0, 12, .5, 7), perc('ir', 'Return on invested savings', 2, 16, .5, 10)],
  run(v) {
    const loan = v.price * (1 - v.down / 100), r = v.rate / 1200, m = v.y * 12, emi = loan * r * Math.pow(1 + r, m) / (Math.pow(1 + r, m) - 1), up = v.price * v.down / 100 + v.price * .07;
    let corp = up; const ir = v.ir / 1200;
    for (let i = 0; i < m; i++) { const rent = v.rent * Math.pow(1 + v.ru / 100, Math.floor(i / 12)); corp = corp * (1 + ir) + (emi - rent); }
    const home = v.price * Math.pow(1 + v.ap / 100, v.y), win = home >= corp ? 'Buying' : 'Renting and investing', mx = Math.max(home, corp, 1);
    return { big: [win + ' comes out ahead by', Math.abs(home - corp)], words: 'after ' + v.y + ' years',
      bars: [['Buy: home value', Math.max(home, 0) / mx, 0, C.v, inr(home)], ['Rent: investments', Math.max(corp, 0) / mx, 0, C.o, inr(corp)]],
      kv: [['Monthly EMI', inr(emi)], ['Upfront cost of buying', inr(up)], ['Rent in the final year', inr(v.rent * Math.pow(1 + v.ru / 100, v.y - 1))]],
      take: `<b>${win} wins here, but it's close to the assumptions.</b> Nudge home price growth or investment return by 1% and watch it flip. The other half of the answer isn't maths: stability, flexibility, and how disciplined you'd really be with the difference.` };
  } }
];

const CATS = { all: 'All tools', everyday: 'Everyday money', investing: 'Investing', goals: 'Goals', schemes: 'Savings schemes', tax: 'Tax and loans' };
const BY = Object.fromEntries(T.map(t => [t.slug, t]));
const KEY = 'fibly-calc-v1';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) {} };

/* ================= list view ================= */
let cat = 'all';
$('pgCats').innerHTML = Object.entries(CATS).map(([k, v]) => `<button type="button" data-c="${k}" aria-pressed="${k === 'all'}">${v}</button>`).join('');
const GRP = { everyday: ['Where your salary goes, and how ready you are for surprises.', 'c-ev', '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M16 12h2"/>'], investing: ['SIPs, lumpsums, withdrawals, and what your returns really are.', 'c-in', '<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>'], goals: ['Price the big things: a home, a child\'s education, retirement.', 'c-go', '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>'], schemes: ['PPF, Sukanya, EPF, FDs and RDs: the safe, slow builders.', 'c-sc', '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'], tax: ['Tax, GST and loans, so nothing at year-end surprises you.', 'c-tx', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'] };
const ICO = {
  'emergency-fund-calculator': '<path d="M3 12a9 9 0 0 1 18 0H3z"/><path d="M12 12v6.5a2 2 0 0 1-4 0"/>',
  'gst-calculator': '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  'sip-calculator': '<path d="M4 20h16"/><path d="M6 16v-2M10 16v-5M14 16v-8M18 16V5"/>',
  'lumpsum-calculator': '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  'swp-calculator': '<rect x="4" y="4" width="16" height="6" rx="2"/><path d="M12 13v7M9 17l3 3 3-3"/>',
  'xirr-calculator': '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  'retirement-calculator': '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 6v2M5.5 9.5l1.4 1.4M18.5 9.5l-1.4 1.4"/>',
  'child-education-calculator': '<path d="M2.5 9L12 5l9.5 4L12 13z"/><path d="M6.5 11v4.5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V11"/><path d="M21.5 9v5"/>',
  'rent-vs-buy-calculator': '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  'sukanya-samriddhi-yojana-calculator': '<path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>',
  'epf-calculator': '<rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17"/>',
  'fd-calculator': '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  'rd-calculator': '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>',
  'emi-calculator': '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'
};
const FV = {
  hero1: `<div class="fvc" aria-hidden="true"><i style="height:62%"></i><i style="height:40%"></i><i class="o" style="height:30%"></i><i style="height:52%"></i><i style="height:22%"></i><i class="gone" style="height:80%"></i></div>`,
  hero2: `<div class="fvpb" aria-hidden="true"><span class="pbq">Wait. This click costs<b>₹1,12,000</b></span><svg viewBox="0 0 240 150"><defs><pattern id="hz" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="14" fill="#F2A93B"/><rect x="7" width="7" height="14" fill="#141417"/></pattern></defs><ellipse cx="120" cy="132" rx="104" ry="14" fill="#26157A" opacity=".18"/><path d="M20 104v14c0 14 45 26 100 26s100-12 100-26v-14z" fill="#141417"/><ellipse cx="120" cy="104" rx="100" ry="26" fill="#2A2A33"/><ellipse cx="120" cy="104" rx="86" ry="21" fill="url(#hz)"/><ellipse cx="120" cy="104" rx="66" ry="15" fill="#141417"/><g class="dome"><path d="M62 66v34c0 11 26 19 58 19s58-8 58-19V66z" fill="#B42F2C"/><ellipse cx="120" cy="66" rx="58" ry="18" fill="#F0605D"/><ellipse cx="102" cy="60" rx="26" ry="6" fill="#fff" opacity=".35"/><text x="120" y="72" text-anchor="middle" transform="matrix(1 0 0 .62 0 27.4)">SELL ALL</text></g></svg></div>`

};
/* per-calculator FAQs: slug -> [[question, answer], ...] */
const FAQ = {"paisa-kahan-gaya": [["What is the 50/30/20 rule?","It splits your take-home pay into roughly 50% for needs (rent, groceries, bills, EMIs), 30% for wants (eating out, shopping, trips) and 20% for saving and investing. It's a starting point, not a law."],["Does 50/30/20 work in expensive Indian cities?","Often not exactly. Rent in Mumbai or Bengaluru can take 35–40% on its own. If needs run over 50%, try to protect the 20% savings and squeeze wants instead."],["What counts as a need and what counts as a want?","A need is something you'd still pay for in a tough month: rent, food at home, utilities, commute, loan repayments. A want is anything you could pause for a month without real harm."],["Why is there money I can't account for?","Small UPI payments, cash, delivery fees and auto-renewing subscriptions slip through memory. Tracking every spend for just one month usually reveals where it goes."],["Are EMIs needs or wants?","We count them as needs because you must pay them. But if EMIs are high because of gadgets or lifestyle purchases, that's worth noting next time you borrow."],["How much should I save each month?","20% of take-home pay is a common target. If that feels out of reach, start with 10% and raise it by 1–2% every time your salary goes up."],["Is my data saved anywhere?","No. Everything you type stays in your browser. Fibly doesn't see or store it."]],"panic-button-tax": [["What is the 'panic button tax'?","It's our name for the money you lose by selling during a market fall and buying back after prices have already recovered. It isn't a real tax, just a very real cost."],["Why does a fall need a bigger rise to recover?","Losses and gains work on different bases. A 20% fall takes ₹100 to ₹80, and getting back to ₹100 needs a 25% rise from ₹80."],["Does this include taxes and exit loads?","No. Selling can also trigger capital gains tax and exit loads, which make the real cost of panic selling higher than shown here."],["Isn't it sensible to sell before things get worse?","Sometimes there are good reasons to sell, like a changed goal or a fund that no longer fits. Selling just because prices fell usually locks in a loss and makes the comeback harder."],["How do people usually get back in too late?","They wait for things to 'feel safe'. By the time headlines calm down, markets have often already recovered a large part of the fall."],["What can I do instead of panicking?","Keep an emergency fund so you never need to sell in a hurry, write down your plan before a fall happens, and talk to an adviser before acting."],["Are the numbers real market data?","No. You choose the fall, the rebound and how late you came back. It's a what-if model, not a prediction."]],"sip-calculator": [["What is a SIP?","A Systematic Investment Plan is a fixed amount invested in a mutual fund at regular intervals, usually monthly. It builds the habit and spreads your purchases across market ups and downs."],["Are SIP returns guaranteed?","No. Mutual fund returns depend on the market and can be negative in some years. The return you enter here is an assumption, not a promise."],["What is a step-up SIP?","It raises your SIP amount by a fixed percentage each year, usually in line with your salary hikes. Even a 5–10% yearly step-up can change the final amount a lot."],["What happens if I miss a SIP instalment?","Usually nothing dramatic. The instalment is skipped, though some funds stop the SIP after a few consecutive misses. Your existing units stay invested."],["Should I stop my SIP when markets fall?","Falls are when your SIP buys more units for the same money. Stopping then often hurts long-term results. Talk to an adviser if your situation has changed."],["How is this calculated?","We assume you invest at the start of each month and that returns compound monthly at your chosen annual rate divided by 12."],["Can I check the real return of my existing SIP?","Yes. Use the XIRR calculator, which accounts for each instalment's date."]],"goal-planner": [["Why does the goal cost more in future?","Because of inflation. Something that costs ₹10 lakh today may cost far more in 7 years, so we plan for the future price, not today's."],["What inflation rate should I use?","General inflation in India has often been around 5–6% a year. Some goals, like education or healthcare, tend to rise faster."],["What return should I assume?","Use a conservative figure that matches what you'll invest in. Equity funds may return more over long periods but swing a lot; debt and deposits are steadier but lower."],["What if my goal is less than 3 years away?","For short goals, stability matters more than growth. Many people prefer safer options like deposits or debt funds for money needed soon."],["Does this count money I've already saved?","Yes. Enter it in 'Already saved' and we grow it at your expected return before working out the gap."],["Can I plan for several goals at once?","Run the calculator once per goal and add up the SIPs. An adviser can help you prioritise if the total feels too high."]],"lumpsum-calculator": [["What is a lumpsum investment?","Investing a large amount in one go, for example a bonus or maturity proceeds, instead of spreading it out monthly."],["Is lumpsum better than SIP?","Neither is always better. Lumpsum puts all your money to work at once; a SIP spreads your entry over time and can feel easier in a volatile market."],["What is the rule of 72?","Divide 72 by the annual return to estimate how many years money takes to double. At 12%, that's about 6 years."],["Are the returns guaranteed?","No. The return is your assumption. Actual returns vary year to year and can be negative."],["Should I invest a big amount all at once?","Some people split a large sum into parts over a few months to reduce the regret of investing just before a fall. It's a comfort choice as much as a maths one."],["Does this include tax?","No. Taxes on gains depend on the type of investment and how long you hold it."]],"swp-calculator": [["What is an SWP?","A Systematic Withdrawal Plan lets you take a fixed amount from a mutual fund every month while the rest stays invested."],["Who uses SWPs?","Mostly retirees or anyone who wants a regular income from a lump sum, like a pension they create themselves."],["How long will my money last?","It depends on how much you withdraw versus what the remaining money earns. If withdrawals are bigger than the growth, the corpus shrinks and eventually runs out."],["What is a safe withdrawal amount?","Withdrawing less than the money earns keeps the starting amount intact. The calculator shows that figure for your inputs."],["Is SWP income taxed?","Each withdrawal is partly your original money and partly gains. Only the gains portion is taxed, based on the fund type and holding period."],["Does this account for inflation?","No. A fixed withdrawal buys less each year as prices rise, so many people increase it over time."]],"mutual-fund-returns-calculator": [["What is absolute return?","The total percentage gain or loss, with no adjustment for time. ₹1 lakh becoming ₹1.65 lakh is a 65% absolute return."],["What is CAGR?","Compound Annual Growth Rate is the steady yearly return that would take your money from start to end value over the same time."],["Why compare CAGR and not absolute return?","Absolute return ignores time. 65% over 4 years is very different from 65% over 10 years. CAGR makes them comparable."],["Can I use this for a SIP?","Not accurately. SIP money goes in at different dates, so use the XIRR calculator instead."],["Where do I find my current value?","In your fund house app, investing platform or your consolidated account statement (CAS)."],["Does this include dividends and taxes?","It uses the values you enter. Taxes are not deducted."]],"xirr-calculator": [["What is XIRR?","Extended Internal Rate of Return gives one annual return for money invested on different dates, like SIP instalments, top-ups and withdrawals."],["How is XIRR different from CAGR?","CAGR works for one investment and one end value. XIRR handles many cash flows at different dates."],["Why is my XIRR different from what my app shows as returns?","Apps often show absolute return. XIRR accounts for how long each rupee was invested, which usually gives a more honest picture."],["Can XIRR be negative?","Yes. If your current value is less than what you put in, XIRR will be negative."],["Should I enter withdrawals?","Yes. Mark them as 'Withdrew' so the calculation counts money that came back to you."],["Why does it say it can't solve?","XIRR needs at least one investment and a positive value later. Check that your dates and amounts make sense."]],"emergency-fund-calculator": [["What is an emergency fund?","Money kept aside, easy to reach, for surprises like job loss, medical bills or urgent repairs, so you don't have to borrow or sell investments."],["How many months should I keep?","Six months of essential expenses is a common starting point. More if your income is irregular or people depend on you."],["What counts as essential expenses?","Rent or EMI, groceries, utilities, insurance premiums, school fees and loan repayments. Not holidays or shopping."],["Where should I keep it?","Somewhere safe and quick to access, like a savings account, sweep-in FD or liquid fund. Not in stocks."],["Does health insurance replace an emergency fund?","No. Insurance covers hospital bills, but not lost income, deductibles or non-medical emergencies."],["Why does it matter for investing?","With an emergency fund, you never have to sell investments in a hurry during a market fall."]],"retirement-calculator": [["How much do I need to retire?","Enough to cover your expenses, which keep rising with inflation, for the rest of your life. This calculator estimates that corpus from your inputs."],["Why is the number so big?","Inflation. Expenses of ₹50,000 a month today could be several times higher in 25 years, and the money has to last decades."],["What return should I assume after retiring?","Usually lower than before, because most people shift to safer investments once they stop earning."],["Does this include EPF and PPF?","Add them to 'Retirement savings now' if they're meant for retirement. Use the EPF and PPF calculators to project them."],["What if the monthly SIP is too high?","Start with what you can, step it up yearly, consider retiring a little later, or plan for lower expenses after retirement."],["When should I start?","As early as possible. Starting five years later can make the required SIP much higher, as the calculator shows."],["Is this a full retirement plan?","No. It's a rough estimate. Healthcare, family needs and taxes can change the picture, which is where an adviser helps."]],"child-education-calculator": [["Why use a separate inflation rate for education?","Education costs in India have often risen faster than general prices. Many planners use 8–10% a year."],["Should I save for school fees here too?","This is built for one big future cost like a degree. For school fees, budget them as a regular expense or run the calculator once per stage."],["What if my child is already in their teens?","With few years left, focus on safety over growth, and consider education loans or scholarships as part of the plan."],["Can I use Sukanya Samriddhi for this?","For a daughter, SSY allows partial withdrawal for education after she turns 18. Use the SSY calculator to see what it could add."],["Does this include studying abroad?","Only if you enter that cost. Abroad costs also depend on exchange rates."],["What if I can't afford the SIP shown?","Start smaller and step it up with salary hikes. Every year of early investing helps."]],"sukanya-samriddhi-yojana-calculator": [["What is Sukanya Samriddhi Yojana?","A government-backed small savings scheme for a girl child, designed for her education and marriage expenses."],["Who can open an SSY account?","A parent or legal guardian can open one for a girl child below 10 years of age, at a post office or authorised bank."],["How much can I deposit?","Between ₹250 and ₹1.5 lakh in a financial year."],["How long do I need to deposit?","Deposits are made for 15 years from opening. The account matures 21 years after it was opened."],["What is the current interest rate?","The government notified 8.2% for October–December 2026. It is reviewed every quarter, so it can change."],["Can I withdraw early?","Up to 50% of the balance can be withdrawn for her education after she turns 18 or passes Class 10. Check the current scheme rules before you plan around it."],["Is it tax-free?","SSY has long had tax benefits on deposits and tax-free interest. Confirm the current treatment for your chosen tax regime."]],"ppf-calculator": [["What is PPF?","The Public Provident Fund is a government-backed long-term savings scheme with a 15-year term, available at post offices and banks."],["What is the current PPF interest rate?","7.1% a year for October–December 2026. The government reviews it every quarter."],["How much can I invest?","Between ₹500 and ₹1.5 lakh in a financial year."],["Can I extend PPF after 15 years?","Yes, in blocks of 5 years, with or without fresh deposits."],["Can I withdraw before 15 years?","Partial withdrawals are allowed after a few years, and loans against the balance are possible in the early years. Check current rules for the exact limits."],["Why deposit early in the financial year?","Interest is calculated on the lowest monthly balance, so depositing early (before the 5th of the month) earns more."]],"epf-calculator": [["How much goes into my EPF every month?","You contribute 12% of basic pay plus DA. Of your employer's 12%, part goes to the pension scheme (EPS) and the rest, often around 3.67%, goes to EPF."],["What is the EPF interest rate?","EPFO declares it each financial year. We use 8.25% as a default assumption; check the latest declared rate."],["Does this include my pension (EPS)?","No. This projects only the EPF balance, not the EPS pension."],["Should I withdraw EPF when I change jobs?","Transferring it to your new employer keeps the compounding going. Withdrawing early breaks it and may be taxed."],["Can I contribute more than 12%?","Yes, through the Voluntary Provident Fund (VPF), which earns the same rate as EPF."],["Why is my projection different from my passbook?","Actual salary changes, the wage ceiling and the yearly rate all affect it. This is an estimate."]],"fd-calculator": [["How is FD interest calculated?","Most banks compound interest quarterly. The calculator uses the compounding option you choose."],["What is the effective yield?","The actual annual return after compounding. It's a little higher than the quoted rate when interest compounds more than once a year."],["Is FD interest taxable?","Yes, at your income tax slab rate. Banks may also deduct TDS once interest crosses a yearly threshold."],["Is my FD safe?","Bank deposits are insured by DICGC up to ₹5 lakh per depositor per bank, including interest."],["Can I break an FD early?","Usually yes, with a small penalty on the interest rate. Some tax-saving FDs have a lock-in."],["FD or debt fund?","FDs give a fixed, known return. Debt funds can be more tax-efficient for some people but carry some market risk."]],"rd-calculator": [["What is a recurring deposit?","You deposit a fixed amount every month for a set period and earn a fixed interest rate, like an FD built up monthly."],["How is RD interest calculated?","Each instalment earns interest for the months left until maturity. Most banks compound quarterly."],["Is RD interest taxable?","Yes, at your income tax slab rate, and TDS may apply above a threshold."],["What if I miss an instalment?","Banks may charge a small penalty, and repeated misses can close the RD."],["RD or SIP?","An RD gives a fixed, safe return. A SIP in equity funds can grow more over the long term but goes up and down. Many people use an RD as a first saving habit."],["Can I break an RD early?","Usually yes, with a lower interest rate than promised."]],"emi-calculator": [["How is EMI calculated?","EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan, r the monthly rate and n the number of months."],["Why do I pay so much interest?","Early EMIs are mostly interest. Over a long tenure, total interest can exceed the loan amount itself."],["Is a longer tenure better?","It lowers the EMI but increases the total interest you pay. Choose the shortest tenure whose EMI you can comfortably manage."],["Does prepaying help?","Yes. Part-payments reduce the outstanding principal and cut total interest. Floating-rate home loans to individuals don't carry prepayment penalties."],["Does this include processing fees?","No. Fees, insurance and other charges are extra."],["How much EMI is too much?","Many lenders and planners suggest keeping all EMIs under about 40% of take-home pay."]],"income-tax-calculator": [["Which tax regime is better for me?","If you have large deductions like 80C, HRA and home loan interest, the old regime may win. Otherwise the new regime usually costs less. This calculator compares both."],["Is income up to ₹12 lakh really tax-free?","Under the new regime, a rebate makes tax nil if taxable income is ₹12 lakh or less. Salaried people also get a ₹75,000 standard deduction, so gross salary up to ₹12.75 lakh can work out tax-free."],["Did Budget 2026 change the slabs?","No. Slabs under both regimes stayed the same for FY 2026-27."],["Which deductions are allowed in the new regime?","Very few. The standard deduction for salaried people and the employer's NPS contribution are the main ones. 80C, 80D and HRA are not."],["Can I switch between regimes?","Salaried people without business income can choose each year when filing. Those with business income have stricter rules."],["What is cess and surcharge?","A 4% health and education cess applies on top of tax. Surcharge applies only above ₹50 lakh of income."],["Does this cover capital gains?","No. Gains on shares and mutual funds are taxed at special rates and aren't included here."]],"gst-calculator": [["How do I add GST to a price?","Multiply the price by the GST rate and add it. ₹10,000 at 18% becomes ₹11,800."],["How do I remove GST from an inclusive price?","Divide by (1 + rate). ₹11,800 ÷ 1.18 = ₹10,000, so the GST was ₹1,800."],["What are CGST, SGST and IGST?","Within a state, GST is split equally between the centre (CGST) and the state (SGST). Between states, it's charged as IGST."],["Which GST rate applies to my product?","It depends on the item or service, and rates are set by the GST Council. Check the latest rate for your category."],["Can I claim GST back?","Registered businesses can usually claim input tax credit. Individual consumers can't."],["Is this a tax filing tool?","No. It's a quick calculator for prices and bills."]],"rent-vs-buy-calculator": [["Is it better to rent or buy in India?","It depends on home prices, rent, loan rates and how disciplined you are with the money you'd otherwise put into a home. The calculator shows how close the call is."],["Why does renting sometimes come out ahead?","Rental yields in many Indian cities are low compared to home prices. If you invest the difference consistently, it can grow faster than the home's value."],["What costs are included?","The down payment, about 7% for stamp duty and registration, and EMIs. Maintenance, property tax and tax benefits are not."],["Does this account for home loan tax benefits?","No. Depending on your regime, interest and principal deductions can tilt the result towards buying."],["What matters besides money?","Stability, not having to move, flexibility to change cities, and peace of mind. These are real, even if they don't show in the numbers."],["What should I change to test the result?","Try home price growth and investment return 1–2% higher or lower. If the winner flips easily, it's a close call."]]};
const card = (t, cls = '') => `<a class="tool ${cls} ${GRP[t.cat][1]}" href="#${t.slug}">${cls ? '' : `<span class="tic"><svg viewBox="0 0 24 24">${ICO[t.slug] || GRP[t.cat][2]}</svg></span>`}<span class="std">${esc(t.std)}</span><h3>${esc(t.name)}</h3><p>${esc(t.blurb)}</p>${FV[cls] || ''}<span class="go">Open calculator <svg><use href="#i-arrow"/></svg></span></a>`;
function drawList() {
  const q = $('pgSearch').value.trim().toLowerCase();
  const list = T.filter(t => (cat === 'all' || t.cat === cat) && (!q || (t.name + ' ' + t.std + ' ' + t.blurb + ' ' + t.slug).toLowerCase().includes(q)));
  const showFeat = cat === 'all' && !q;
  $('pgFeat').hidden = !showFeat;
  $('pgFeat').innerHTML = showFeat ? card(BY['paisa-kahan-gaya'], 'hero1') + card(BY['panic-button-tax'], 'hero2') : '';
  const rest = list.filter(t => !(showFeat && t.feat));
  $('pgGrid').innerHTML = Object.keys(GRP).map((k, i) => { const g = rest.filter(t => t.cat === k); if (!g.length) return ''; return `<section class="grp" aria-labelledby="g-${k}"><div class="ghead"><span class="tag"><b>${String(i + 1).padStart(2, '0')}</b><span id="g-${k}">${esc(CATS[k])}</span></span><p>${esc(GRP[k][0])}</p><small>${g.length} tool${g.length > 1 ? 's' : ''}</small></div><div class="gcards">${g.map(t => card(t)).join('')}</div></section>`; }).join('');
  $('pgNone').hidden = list.length > 0;
}
$('pgCats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $('pgCats').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawList(); });
$('pgSearch').addEventListener('input', drawList);
drawList();

/* ================= tool view ================= */
let cur = null, vals = {}, rows = [];
const fmtIn = (x, i) => i.pre === '₹' ? Math.round(x).toLocaleString('en-IN') : String(+x.toFixed(4));
const parse = s => Number(String(s).replace(/[^0-9.\-]/g, ''));
function ctl(i) {
  if (i.t === 'seg') return `<div class="ctl"><div class="top"><span class="flabel" id="l-${i.id}" style="margin:0">${esc(i.l)}</span></div><div class="seg" role="group" aria-labelledby="l-${i.id}">${i.opts.map(([v, l]) => `<button type="button" data-seg="${i.id}" data-v="${v}" aria-pressed="${vals[i.id] == v}">${esc(l)}</button>`).join('')}</div></div>`;
  const p = (vals[i.id] - i.min) / (i.max - i.min) * 100;
  return `<div class="ctl"><div class="top"><label for="c-${i.id}">${esc(i.l)}</label><span class="num">${i.pre}<input id="c-${i.id}" data-n="${i.id}" inputmode="decimal" value="${fmtIn(vals[i.id], i)}" aria-label="${esc(i.l)}">${i.suf ? `<span style="white-space:nowrap">${i.suf}</span>` : ''}</span></div><input type="range" data-r="${i.id}" min="${i.min}" max="${i.max}" step="${i.step}" value="${vals[i.id]}" style="--p:${Math.max(0, Math.min(100, p))}%" aria-label="${esc(i.l)} slider"></div>`;
}
function xirrRows() {
  return `<div class="ctl"><span class="flabel">Cash flows</span><div class="rows-in" id="xRows">${rows.map((r, k) => `<div class="xr"><input type="date" data-x="${k}" data-f="date" value="${r.date}" aria-label="Date ${k + 1}"><input inputmode="decimal" data-x="${k}" data-f="amt" value="${Math.round(r.amt).toLocaleString('en-IN')}" aria-label="Amount ${k + 1}"><select data-x="${k}" data-f="type" aria-label="Type ${k + 1}"><option value="i" ${r.type !== 'w' ? 'selected' : ''}>Invested</option><option value="w" ${r.type === 'w' ? 'selected' : ''}>Withdrew</option></select><button type="button" data-del="${k}" aria-label="Remove row ${k + 1}">×</button></div>`).join('')}</div><button type="button" class="btn g" id="xAdd" style="margin-top:8px">+ Add a cash flow</button><p class="note-s">Current value is taken as of today.</p></div>`;
}
function openTool(t) {
  cur = t; const s = saved[t.slug] || {};
  vals = Object.fromEntries(t.ins.map(i => [i.id, s[i.id] ?? i.v]));
  if (t.xirr) { const d = new Date(), back = y => { const x = new Date(d); x.setFullYear(d.getFullYear() - y); return fmtDate(x); }; rows = s._rows || [{ date: back(3), amt: 50000, type: 'i' }, { date: back(2), amt: 50000, type: 'i' }, { date: back(1), amt: 50000, type: 'i' }]; }
  const rel = T.filter(x => x.cat === t.cat && x !== t).concat(T.filter(x => x.cat !== t.cat && x.feat && x !== t)).slice(0, 4);
  $('pgTool').innerHTML = `<a class="back" href="#playground"><svg><use href="#i-arrow"/></svg>All calculators</a>
  <header class="tvhead"><span class="std">${esc(t.std)}</span><h1>${esc(t.name)}</h1><p class="lead">${esc(t.blurb)}</p></header>
  <div class="calc"><div class="cin" id="cIn">${t.xirr ? xirrRows() : ''}${t.ins.map(ctl).join('')}<button type="button" class="btn g" id="cReset" style="justify-self:start">Reset to defaults</button></div><div class="cout" id="cOut" aria-live="polite"></div></div><a class="cmini" id="cMini" href="#cOut" hidden><span></span><b></b></a>
  <section class="about"><div><h2>About the ${esc(t.std.split(' · ')[0])}</h2><p>${esc(t.intro)}</p><h2 style="margin-top:28px;font-size:20px">How it's calculated</h2><ul>${t.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul><p class="fx">For illustration and education only. Results depend on the assumptions you enter, are not guaranteed, and are not investment, tax or legal advice.</p></div>
  <div><h2 style="font-size:20px">Try next</h2><div class="rel">${rel.map(r => `<a href="#${r.slug}"><span>${esc(r.name)}<small>${esc(r.std.split(' · ')[0])}</small></span><svg><use href="#i-arrow"/></svg></a>`).join('')}</div>
  <div class="nextc"><svg class="m" viewBox="0 0 48 48" aria-hidden="true"><use href="#mark"/></svg><h3>Got your number. Now what?</h3><p>A SEBI-registered adviser can tell you what it means for your plan. Twenty minutes, no sales pitch.</p><div class="acts"><a class="btn p" href="#book">Talk it through with an adviser</a><a class="btn l" href="#join">Join the waitlist</a></div></div></div></section>
  ${(FAQ[t.slug] || []).length ? `<section class="faq tfaq" aria-labelledby="tfq"><div><span class="kicker">Straight answers</span><h2 class="h2" id="tfq">Questions about the ${esc(t.std.split(' · ')[0])}</h2></div><div>${FAQ[t.slug].map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>` : ''}`;
  compute();
  miniObs.disconnect(); miniObs.observe($('cOut'));
  document.title = `${t.name} ${t.std.split(' · ')[0]} | Fibly Finance Playground`;
  document.querySelector('meta[name=description]').setAttribute('content', t.intro.slice(0, 155));
}
function compute() {
  const t = cur; let o;
  try { o = t.run(vals, rows); } catch (e) { o = { big: ['Result', null, '—'], take: 'Something in the inputs doesn\'t add up. Try other values.' }; }
  const [bl, bv, btxt] = o.big;
  const big = btxt ?? (Number.isFinite(bv) ? inr(bv) : '—');
  let h = `<div class="big"><small>${esc(bl)}</small><strong class="tnum">${esc(big)}</strong>${o.words ? `<div class="words">${esc(o.words)}</div>` : ''}</div>`;
  if (o.stack) { const tot = o.stack.reduce((s, x) => s + Math.max(0, x[1]), 0) || 1; h += `<div><div class="stackb">${o.stack.map(([, v, c]) => `<i style="width:${Math.max(0, v) / tot * 100}%;background:${c}"></i>`).join('')}</div><div class="legend">${o.stack.map(([l, v, c]) => `<span><i style="background:${c}"></i>${esc(l)} ${pct(Math.max(0, v) / tot, 0)}</span>`).join('')}</div></div>`; }
  if (o.bars) h += `<div class="bars">${o.bars.map(([l, f, mark, c, lab]) => `<div class="br"><div class="l"><span>${esc(l)}</span><b>${esc(lab ?? pct(f, 0))}</b></div><div class="t"><i style="width:${Math.max(0, Math.min(1, f)) * 100}%;background:${c}"></i>${mark ? `<u style="left:${mark * 100}%"></u>` : ''}</div></div>`).join('')}${o.barNote ? `<p class="note-s" style="color:var(--i400)">${esc(o.barNote)}</p>` : ''}</div>`;
  if (o.kv) h += `<div class="kv">${o.kv.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
  if (o.take) h += `<div class="take">${o.take}</div>`;
  $('cOut').innerHTML = h;
  $('cMini').firstChild.textContent = bl; $('cMini').lastChild.textContent = big;
  saved[t.slug] = { ...vals, ...(t.xirr ? { _rows: rows } : {}) }; persist();
}
const clampV = (i, x) => Math.min(i.max * 10, Math.max(i.min, x));
$('pgTool').addEventListener('input', e => {
  const el = e.target, t = cur; if (!t) return;
  if (el.dataset.r) { const i = t.ins.find(x => x.id === el.dataset.r); vals[i.id] = Number(el.value); el.style.setProperty('--p', ((vals[i.id] - i.min) / (i.max - i.min) * 100) + '%'); $('c-' + i.id).value = fmtIn(vals[i.id], i); compute(); }
  else if (el.dataset.n) { const i = t.ins.find(x => x.id === el.dataset.n), x = parse(el.value); if (el.value.trim() === '' || !Number.isFinite(x)) return; vals[i.id] = clampV(i, x); const r = el.closest('.ctl').querySelector('[type=range]'); r.value = Math.min(i.max, vals[i.id]); r.style.setProperty('--p', (Math.min(100, (vals[i.id] - i.min) / (i.max - i.min) * 100)) + '%'); compute(); }
  else if (el.dataset.x !== undefined) { const r = rows[+el.dataset.x]; r[el.dataset.f] = el.dataset.f === 'amt' ? parse(el.value) || 0 : el.value; compute(); }
});
$('pgTool').addEventListener('change', e => { const el = e.target; if (el.dataset.x !== undefined) { rows[+el.dataset.x][el.dataset.f] = el.dataset.f === 'amt' ? parse(el.value) || 0 : el.value; compute(); } if (el.dataset.n) { const i = cur.ins.find(x => x.id === el.dataset.n); el.value = fmtIn(vals[i.id], i); } });
$('pgTool').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !cur) return;
  if (b.dataset.seg) { vals[b.dataset.seg] = Number(b.dataset.v); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); compute(); }
  else if (b.dataset.del !== undefined) { rows.splice(+b.dataset.del, 1); redrawRows(); }
  else if (b.id === 'xAdd') { rows.push({ date: fmtDate(new Date()), amt: 10000, type: 'i' }); redrawRows(); }
  else if (b.id === 'cReset') { delete saved[cur.slug]; persist(); openTool(cur); }
});
function redrawRows() { const wrap = $('xRows').closest('.ctl'); wrap.outerHTML = xirrRows(); compute(); }

const miniObs = new IntersectionObserver(es => es.forEach(en => { const m = $('cMini'); if (m) m.hidden = en.isIntersecting || innerWidth > 960; }));
$('pgTool').addEventListener('click', e => { if (e.target.closest('#cMini')) { e.preventDefault(); $('cOut').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
window.FiblyCalc = {
  has: s => !!BY[s],
  route(h) {
    const t = BY[h];
    $('pgTop').hidden = !!t; $('pgList').hidden = !!t; $('pgTool').hidden = !t;
    if (t) openTool(t); else { cur = null; miniObs.disconnect(); }
  }
};
}
