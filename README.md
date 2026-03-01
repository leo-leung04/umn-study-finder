# UMN Study Finder

Find available study rooms across all University of Minnesota libraries in one place.

**Live site:** [umn-lib-studyspace-quickfilter.vercel.app](https://umn-lib-studyspace-quickfilter.vercel.app)

## Why

Booking a study room at UMN is tedious — you have to visit each library's separate LibCal page, pick filters, and manually scan a calendar grid. There's no way to compare availability across libraries at a glance.

UMN Study Finder solves this by aggregating real-time availability data from all 6 library locations into a single, filterable view.

## Features

- **All libraries in one view** — Walter, Health Sciences, Architecture, Wilson, Music, Magrath
- **Nearby library auto-select** — detects your location and pre-selects the closest library
- **Filter by date** — scrollable 14-day date picker
- **Filter by time** — quick presets (Morning / Afternoon / Evening / Night) or custom range
- **Filter by capacity** — Any, 1–4, 5–8, 9+
- **Filter by floor** — narrows results after initial search
- **Available time slots** — merged and color-coded (green for 1h+ blocks)
- **Smart reserve links** — "Reserve" deep-links to the exact room with your preferred start time pre-filled

## How It Works

The app scrapes UMN's LibCal accessible reservation pages (`umn.libcal.com/r/accessible/availability`) server-side, parses the HTML with Cheerio to extract room names, capacities, and available 30-minute time slots, then serves the structured data via a Next.js API route. Results are cached for 5 minutes to avoid excessive requests.

## Local Development

```bash
git clone https://github.com/leo-leung04/umn-study-finder.git
cd umn-study-finder
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- **Next.js 16** (App Router) — framework
- **Tailwind CSS v4** — styling
- **Cheerio** — HTML parsing
- **Vercel** — hosting

## Disclaimer

This is an unofficial tool not affiliated with the University of Minnesota Libraries. Availability data is sourced from public LibCal pages and may not always be up to date. Always confirm on the [official site](https://umn.libcal.com) before heading to a room.
