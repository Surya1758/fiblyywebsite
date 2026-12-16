# Fibly website (preview)

Marketing and waitlist website for **Fibly**, a behavioural finance platform for Indian retail investors. Fibly watches over your portfolio and how you react to it, and connects you to a SEBI-registered investment adviser when a decision matters.

This repo holds the current team-review preview: a static site with no build step and no backend.

## Pages

The site is one HTML file with hash routing.

| Route | Page | Goal |
|---|---|---|
| `#home` | Home | Get visitors onto the waitlist |
| `#way` | The Fibly way | Brand story, the 23-second story video, and the philosophy |
| `#playground` | Finance Playground | 20 calculators, grouped into 5 sections |
| `#<calculator-slug>` | A single calculator | e.g. `#sip-calculator`, `#paisa-kahan-gaya` |
| `#resources` | Resources | Blogs, articles, reports and playbooks, grouped |
| `#read-<slug>` | Article page | Full-page reader with contents list, share links, tags, newer/older |
| `#book` | Book a call | 3-step form for a free 20-minute adviser call |
| `#claim-<CODE>` | Book a call, pre-filled | For QR codes (e.g. in hampers): fills in the referral code |

## Files

```
index.html       All markup and CSS (each section carries its own <style> block)
app.js           Router, waitlist, video, Why-Fibly chart, golden rectangle, resources, booking form
calc.js          Finance Playground: all 20 calculators, their FAQs and the list view
fibly-story.mp4  Story video, 1920x1080, 30 fps, loudness-normalised (-14 LUFS)
poster.jpg       Video poster frame
HANDOVER.md      Full project context. Read this before changing anything.
```

## Run it locally

No build needed. Serve the folder over HTTP so the video and scripts load:

```bash
python3 -m http.server 8000
# open http://localhost:8000/#home
```

Fonts load from Google Fonts (Plus Jakarta Sans), so you need to be online for the brand typeface.

## Calculators

| Group | Tools |
|---|---|
| Everyday money | Paisa Kahan Gaya? (50/30/20 budget), Kitna Jugaad Ready? (emergency fund), GST Jod-Tod |
| Investing | Panic Button Tax, SIP (with step-up), Lumpsum, SWP, Mutual fund returns (CAGR), XIRR |
| Goals | Goal planner, Retirement, Child education, Rent vs buy |
| Savings schemes | Sukanya Samriddhi, PPF, EPF, FD, RD |
| Tax and loans | Income tax FY 2026-27 (old vs new), EMI |

Each calculator has a fun Hinglish name plus its standard search name, 6–7 FAQs, a "How it's calculated" note, and related tools. Inputs are saved in the visitor's own browser (`localStorage`) only.

## Not production-ready yet

- **Forms:** the waitlist and booking forms do not send data anywhere. They need a backend; booking should use Calendly and Google Meet.
- **SEO:** hash routes (`#sip-calculator`) do not rank as separate pages. Production needs real URLs rendered on the server (WordPress or a framework). Every calculator already has its own title and description ready to move over.
- **Content:** articles are sample editorial content and need an author and qualified review.
- **Compliance:** adviser names and SEBI registration numbers still need adding, and all copy needs legal review against SEBI's advertising rules for investment advisers.
- **Rates:** PPF 7.1% and SSY 8.2% are the government-notified rates for Oct–Dec 2026. Tax slabs are FY 2026-27. EPF 8.25% is an assumption. All of these need checking every quarter.

See `HANDOVER.md` for brand rules, decisions made, and the open change list.

## Can I afford it? (car pages)

A separate section for car affordability, kept out of the blog feed. It's linked from the Playground (banner above the calculator groups) and the footer.

| Route | Page |
|---|---|
| `#can-i-afford` | Hub: five Tata cars, the 20-4-20 check |
| `#can-i-afford-tata-tiago` | Tata Tiago |
| `#can-i-afford-tata-punch` | Tata Punch |
| `#can-i-afford-tata-altroz` | Tata Altroz |
| `#can-i-afford-tata-nexon` | Tata Nexon |
| `#can-i-afford-tata-harrier` | Tata Harrier |

- `afford-data.js` holds all the content: prices, variants, the article text, the Fibly way line and FAQs for each car. Prices were last checked on 17 December 2026, Delhi. Refresh them and the derived numbers (EMI, total, salary needed) together.
- `afford.js` renders the hub and car pages, the calculator (EMI + fuel + upkeep vs take-home pay) and FAQPage JSON-LD.
- Defaults: 20% down, 5 years at 9%, 800 km a month. Verdict: comfortable if car costs ≤ 20% of take-home and all EMIs ≤ 40%; a stretch up to 30% / 50%.
- To add a car, add an object to `cars` in `afford-data.js`. Routing picks it up automatically.
