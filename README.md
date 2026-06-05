# Garden Companion

An AI-powered garden management tool built with Next.js 14, TypeScript, Tailwind CSS, Prisma (SQLite), and the Anthropic Claude API.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
```
Fill in your API keys:
- **ANTHROPIC_API_KEY** — get from [console.anthropic.com](https://console.anthropic.com)
- **GOOGLE_MAPS_API_KEY** — get from [console.cloud.google.com](https://console.cloud.google.com). Enable **Maps Static API** and **Geocoding API**.

### 3. Run the database migration
```bash
npx prisma migrate dev --name init
```

### 4. Start the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Garden Profile** — Enter your address to get a satellite view and USDA hardiness zone
- **Seed Inventory** — CRUD interface for seed packets with bulk comma-separated import
- **Weekend Planner** — AI-generated, prioritised task list for the weekend with check-off
- **Planting Calendar** — 12-month AI-powered sowing and harvest guide with companion planting
- **Harvest Tracker** — Log harvests, track readiness estimates via AI, visualise by month
- **Overwintering** — AI-generated winterisation checklist with progress tracking and custom tasks

## Architecture

- API keys are never exposed to the client — all AI and Maps calls go through Next.js API routes
- AI responses are cached in SQLite (keyed by prompt hash) — use the Regenerate button to refresh
- Optimistic UI updates for checklist toggles and task completions
