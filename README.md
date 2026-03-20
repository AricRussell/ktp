# Kill the Pillar

A card-based roguelite built with React. Build your deck, tame monsters, and topple the Pillar. Each run is unique.

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

## Setup

1. **Clone or download the repository**

   ```bash
   git clone https://github.com/AricRussell/ktp.git
   cd ktp
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

## Running locally

```bash
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Building for production

```bash
npm run build
```

The output goes to the `dist/` folder and can be served by any static file host.

To preview the production build locally:

```bash
npm run preview
```

## How to play

- **Map** — Choose a path. Hover over nodes to preview enemies and see what's ahead on that route.
- **Combat** — Click a card to play it. Attack cards require you to click an enemy to target when multiple are present. Skill and power cards play instantly.
- **Taming** — When an enemy drops below 25% HP, a **Tame** button appears. Taming adds the enemy as a companion (they act each turn automatically) but adds an unplayable **Bond** card to your deck and skips combat rewards.
- **Rest sites** — Choose to heal 30% HP, upgrade a card permanently, or dismiss a companion (which removes its Bond card).
- **Shops** — Spend gold on new cards.
