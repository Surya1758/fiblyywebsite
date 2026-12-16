# Fibly: project handover

Read this before you change the site, and give it to any person or AI picking the work up. It records what Fibly is, the brand rules, what was built, the decisions behind it, and what's still open.

Last updated: 17 December 2026.

---

## 1. What Fibly is

**Fibly is a behavioural decision layer for Indian retail investors.** It sits between a person's portfolio and their next decision. It is not a broker, not a wealth manager and not a tips channel.

- **The problem:** India has crores of active retail investors (25–45, Tier 1–2 cities, ₹5–50 lakh invested). They have apps to buy with, but nobody on their side when markets move. They decide on noise: finfluencers, WhatsApp forwards, chatbots. The result is panic selling, stopped SIPs and quietly underperforming portfolios.
- **The insight:** investing assumes people are rational. Nobody is. The gap isn't knowledge. It's the moment between knowing and doing.
- **The product (from the concept note), four engines:**
  1. **FibScore:** a financial behaviour score, like CIBIL for behaviour. **Not live yet. Don't mention it on the site.**
  2. **Behavioural archetype:** a money personality from an onboarding questionnaire. It sets the tone of the alerts each person gets.
  3. **Portfolio monitoring:** weekly health checks, monthly reports, quarterly deep reviews. **Never daily.**
  4. **Market opportunity alerts:** 2–3 a week, curated by the RIA team. Not trading signals.
- **The human layer:** on-demand calls with SEBI-registered investment advisers (RIAs), booked via Calendly and held on Google Meet. Advisers get a brief before the call, and a summary is written after it.
- **Plans:** Free, then Premium (₹5,000/yr or ₹549/mo, 3 adviser calls a month). Free users can pay per call (₹499–999). There's a Smallcase add-on for Premium (₹1,999/yr). Don't publish pricing yet.
- **Target users:**
  - **Krishna:** 27, Bengaluru, ₹12 LPA, two SIPs, anxious at the end of every month.
  - **Ramaswamy:** 34, Chennai, two kids, parents back home, every rupee has five jobs.
- **Trust argument:** Fibly earns from subscriptions, not commissions. Its users choose between Fibly and Twitter, not Fibly and a wealth manager.

## 2. Brand rules (from the brand handover)

- **Typeface:** Plus Jakarta Sans (400/500/600/700). Tight negative tracking on headlines; tabular figures for all money.
- **Colours:**
  - Primary: Rise Violet `#5A3FF5` (violet scale 50–900).
  - Neutrals: Night Ink `#141417`.
  - Accents: Sky `#9CC2FF`, Orchid `#EDB6FB`.
  - Semantic: mint for growth, amber for attention, coral for errors only. **Never red for scores.**
- **Surfaces:** aurora gradient for hero moments, frost-glass cards with grain, the night gradient for dark sections. **One glow per view.**
- **Logo:** the Seed Spiral. A dot (the first good decision) with arcs in Fibonacci proportion 5 : 8 : 13. The same dot sits above the "i" in the lowercase wordmark. Logo SVGs: primary (dark text), on dark (white text, Violet-300 dot), reversed (white tile), mark only.
- **Voice:** a calm coach. Warm, direct, honest. Never guilt, never hype. Sentence case everywhere. Indian number format (₹12,48,300). Emoji only in celebrations.
- **Spelling:** **"adviser"**, as in SEBI's "Investment Adviser". Use "RIA" only on badges and legal text.
- **Tagline:** "Every good decision builds on the last." Brand essence: "Small decisions, compounding."
- **Compliance:** never imply guaranteed returns. Advice language is reserved for registered advisers. Show risk and registration disclosures wherever advice or performance appears. All copy needs legal review.

## 3. The website: structure and decisions

Five sections were agreed, each with one job:

1. **Home:** get visitors onto the waitlist.
2. **The Fibly way:** tell the brand story through the video and the philosophy.
3. **Finance Playground:** interactive calculators and tools.
4. **Resources:** blogs, articles, reports and playbooks.
5. **Book a call:** a motivating form for a free adviser call. It's for everyone; hamper QR codes just pre-fill a referral code.

### Home
- Hero: "You know what to do. Until the market drops." with an inline waitlist form and three sample product cards.
- "It's 11:20 pm. Your thumb is on 'Redeem'": an animated timeline alongside a phone mock-up. It plays through one bad evening: crash alerts, a red portfolio, a finfluencer, a chatbot that can't help, then Redeem, then "3 weeks later" the market is back.
- What Fibly is: it watches, it understands you, it brings in a human. "Not a broker / not a wealth manager / not a tips channel."
- "Follow the money. Ours comes from you." Comparison with trading apps, commission-based distributors, wealth managers and finfluencers.
- Who it's for (the two people), promo cards (Paisa Kahan Gaya, free adviser call), FAQ, and a closing waitlist band.

### The Fibly way
- The 23-second story video (dot → Fibonacci squares → spiral → logo → tagline).
- **Why "Fibly":** a chart card with two tabs:
  - *Habits · 1 year:* 1.01³⁶⁵ = 37.78 vs 0.99³⁶⁵ = 0.03.
  - *Money · 30 years:* ₹5,000/month SIP from 25 vs from 35, at an illustrative 12%.

  The steps on the left (1 · 1·2 · 3·5 · 8·13) move the chart's marker. Kept soft and minimal.
- **The mark:** a soft golden rectangle (squares 1–13, the spiral, "5 + 8 = 13" / "3 + 5 = 8" brackets) with the last three turns drawn bold, because those turns *are* the logo. Text beside it is deliberately short: one intro line plus Seed / 5 / 8 / 13 rows. Hovering a row highlights the squares.
- What we believe: six principles.

### Finance Playground
- The two featured cards use simple illustrations rather than charts:
  - *Paisa Kahan Gaya?:* chunky bars ending in a hatched red "vanished" bar.
  - *The Panic Button Tax:* a red "SELL ALL" button on a hazard-striped base, with "Wait. This click costs ₹1,12,000".
- The other 18 tools are grouped under numbered tilted tags (01 Everyday money … 05 Tax and loans), with a sticky group header and a coloured icon per group.
- Each calculator page has: inputs (sliders plus typed numbers), a dark result panel, a "Fibly take" line, "How it's calculated", "Try next", the "Got your number. Now what?" adviser card, and 6–7 FAQs.
- **Naming rule:** a fun Hinglish name plus the standard search name ("Chhota SIP, Bada Sapna" / "SIP calculator"), so pages can rank for both kinds of search.
- Defaults were checked: FY 2026-27 slabs are unchanged from FY 2025-26 (new regime nil up to ₹12L taxable after rebate, ₹75k standard deduction). PPF 7.1% and SSY 8.2% are the Oct–Dec 2026 rates. EPF 8.25% is an assumption. The GST rate options (3/5/18/40%) need verifying.

### Resources
- Grouped like the Playground: 01 Blogs, 02 Articles, 03 Reports (marked "coming soon"), 04 Playbooks. Cards carry topic tags.
- Each article opens as a full page with: an "On this page" contents list, share buttons (copy link, LinkedIn, X), topic tags that filter the list, and minimal Newer / Older links.

### Book a call
- Headline: "Talk it through before you decide."
- Three steps:
  1. Details, with an optional referral or hamper code.
  2. Topic (portfolio check-up, planning a goal, spreading risk, something else) and a free-text question.
  3. Day, time, language and consent.
- A `#claim-CODE` link pre-fills the code.

## 4. How the code is organised

- `index.html`: every section has its own `<style>` block directly above its markup. **Watch out for class-name clashes** across sections. Two have already caused bugs:
  - `.play`: the video button versus the timeline state. The video button's styles are now limited to `.film .play`.
  - `.done`: the phone pill versus the booking confirmation. The phone's styles are now limited to `.scn .done`.
- `app.js`: router (`route()`), page titles and descriptions (`META`), waitlist, video, the 11:20 timeline (`moments()`), Why-Fibly chart (`drawCompound()`), golden rectangle (`gold()`), resources (`RES`, `TAGS`, `openRead`), booking form.
- `calc.js`: `T` is the array of all 20 tools: `slug`, `name`, `std`, `cat`, `ins` (inputs), and `run(v)`, which returns `{big, words, kv, bars, stack, take}`. `FAQ` maps slug → [[question, answer]]. `GRP` holds the group descriptions and icons. `FV` holds the featured-card illustrations.
- The page was built as a Claude artifact. The small `self.claude?.hot` script at the end of `index.html` only keeps form fields filled during live reloads there, and does nothing elsewhere.

## 5. Open items and change list

### Brand handover fixes
- The primary button gradient used `#7A66FF`, which isn't a token. Add it to the violet scale, or start the gradient from violet-500 (the site does this).
- The lockup rule says "cap height ~60% of mark". It should say ascender height (~61%).
- The handover's top nav is missing Icons, Imagery and Open items.
- Body letter-spacing (−5/−6% at 14–16px) is still undecided. The site uses −1% for body text.
- Mark the outlined wordmark as done in the deliverables table.

### Logo files
- The i-dot gap is only ~10/300 units, so it merges into the stem below ~140px lockup width. Raise the minimum lockup (the handover says 80px) or make a small-size cut, and use the mark alone below that.
- App icon: needs a full-bleed square for iOS, Android adaptive layers (spiral at ~60% inside the safe zone) and a 1024 store version.
- All SVGs share the gradient id `fiblyGrad`. Give each file its own id.
- The lockup viewBox starts at `560 350`. Reset it to `0 0`.
- Still missing: an ink/mono lockup and a glyph-only file.

### Gaps between the handover and the concept note
- Score name: "FibScore" (concept note) vs "Fibly Score" (handover). Undecided, and it stays off the site until the score is live.
- The Behavioural Archetype engine has no visual design yet.
- Scope clash: the product tracks portfolios (CAS: stocks, MF, NPS, bonds), but brand copy and the video talk about spending and savings. Either add bank data to the scope or move the copy to portfolio behaviour.
- "Never daily" monitoring vs daily-style microcopy in the handover.
- Free users need a static or locked score state.
- The tier table only lists Free and Premium, though the text mentions "Mid".

### Video
- Done: the master with audio is now 1080p HD, loudness-normalised to −14 LUFS, and the full stop in the end card has been moved closer.
- To do: 9:16 and 1:1 cuts for Reels and Shorts. These need the original animation project, because cropping cuts off the moving Fibonacci grid.

### Website
- Home promo card still says "Got a Fibly hamper?". Proposed: make it general.
- Backend for the waitlist and booking (Calendly plus Google Meet), real URLs rendered on the server, a privacy policy, adviser details with SEBI registration numbers, and legal review.

## 6. Next planned work: "Can I afford X?" pages (SEO, GEO, AEO)

Car affordability pages (e.g. "Can I afford a Tata Nexon? What salary do I need?") with a calculator alongside. Agreed approach:

- **Not in the blog.** Give them their own section and content type, e.g. `/can-i-afford/cars/tata-nexon/`, linked from the Playground ("Can I afford it?") and from related calculators, with their own sitemap.
- **Page template:**
  1. A direct 40–60 word answer containing the number.
  2. A key-numbers table (on-road price, down payment, EMI, running costs, income needed).
  3. The calculator, pre-filled with that car.
  4. A short "How we calculate" note, identical on every page.
  5. Car-specific details (petrol vs EV costs, variants, insurance, resale).
  6. The Fibly Way block.
  7. 5–6 FAQs.
  8. A "Prices last checked" date with the source.
  9. The CTA: book a free call with a SEBI-registered investment adviser.
- **Avoid scaled-content penalties:**
  - Start with about 25 top cars plus 5–6 price bands (₹8L–₹25L).
  - Every page needs real data specific to that car.
  - Keep a page out of search until its data is complete.
  - No salary × car combination pages.
- **Technical:** real server-rendered URLs, structured data marking each page as an article with breadcrumbs and FAQs, and a visible reviewer.
- The same model can later extend to houses, phones, travel and weddings.

## 7. Source material used

- Fibly Brand & Design System Handover (HTML, v1.0)
- Fibly logo SVGs (primary, on dark, reversed, mark) and the 1024 app icon PNG
- Two logo-reveal videos. The version with audio is the master.
- Fibly Concept Note (17 pages, sections locked May 2026)
- An earlier team-review preview of the site (the one that was reviewed and replaced)
- References for the compounding visuals (1%-better curve, wealth-over-time curve), the golden rectangle, an article page layout, and the car-affordability SEO strategy note
