# PartyKit — Throw a House Party Without the Chaos

A single-file web app that plans a house party end to end: guest list with
RSVPs, food & drink quantities worked out per person, a party budget, a
day-before / day-of run sheet, games, music vibes and plain-language hosting
guides. No backend, no signup — everything is saved on your device.

**Live:** https://abhiramunni.github.io/partykit/

## What it does

- **Live countdown** to the party (days / hours / minutes / seconds, ticking).
- **Guest list** — RSVP status cycles Going → Maybe → Can't make it, diet
  (veg / non-veg), plus-ones, notes. The confirmed headcount feeds the food
  calculator automatically.
- **Food & drink calculator** — sliders for guests, party length and veg
  share. Per-person maths: 250 g snacks per person; drinks 500 ml per person
  per hour for the first 2 hours, then 250 ml an hour; 500 g ice per person;
  2 cups and 2 plates per person. Outputs quantities, bottle counts and a
  copy-ready shopping list, plus a rough cost (₹150 food + ₹60 drinks pp).
- **Party budget** — 5 categories (Food, Drinks, Decor, Music, Misc) with
  planned vs spent, a progress ring and per-head cost. One-tap "Log ₹500
  spent" per category.
- **Party timeline** — 12 jobs in the order they happen (5 day-before, 7
  party-day), each with a plain-words "why". Progress ring in the stats.
- **Games & music** — 6 games with player counts, times and how-to-play;
  4 playlist vibes (Christmas Classics, Bollywood Dance, Chill Acoustic,
  Lo-fi Evening) with a now-playing card.
- **Guides** — 6 plain-language hosting guides (food per person, drinks
  without waste, veg split, last-minute guests, neighbours & noise,
  the 30-minute cleanup).
- **Settings** — edit party name / date / time / place / budget, copy a
  plain-text party summary for WhatsApp, remove the sample party, or erase
  everything (two-tap).

## The numbers (seeded sample party)

- Christmas House Party — Friday, 25 December 2026, 7:00 PM, Home, BTM Layout.
- 7 invited: 4 going (Arjun +1, Nikhil, Sneha, Adil), 2 maybe, 1 can't →
  6 confirmed people (2 veg, 4 non-veg).
- Calculator defaults (6 people, 4 hours, 33% veg): 1.5 kg snacks
  (0.5 kg veg, 1.0 kg non-veg), 9.0 L drinks (5.4 L soft = 3 × 2 L bottles,
  3.6 L water = 2 × 2 L bottles), 3.0 kg ice, 12 cups & plates, ~₹1,260.
- Budget: ₹2,700 spent of ₹7,000 planned (₹8,000 total) — 34% spent,
  ₹450 a head so far, ₹1,167 a head planned.
- Run sheet: 3 of 12 jobs done (25%).

## Tech

- One self-contained `index.html` (HTML + CSS + JS, localStorage only).
- Two AI-generated warm-editorial photos (`partykit-hero.webp`,
  `partykit-flatlay.webp`) referenced from the repo root.
- Fraunces + Inter, warm editorial palette (ivory paper, espresso ink,
  bronze / amber / terracotta). Cinematic fairy-light intro with tap-to-skip
  (quick version on return visits), 3-step onboarding coach, Ken Burns
  drift on photos, `prefers-reduced-motion` respected.

## Files

- `index.html` — the app (publish version; photos are repo-root files).
- `README.md` — this file.
- `LICENSE` — MIT.
- `qa-test.js` — headless jsdom QA (run with node).
