# Equilibrium — Equal Stack Sum Game

An interactive greedy algorithm video game built with React, TypeScript, Tailwind CSS, and Vite. Balance three weighted cargo stacks from the top to achieve the maximum possible equal sum.

## Game Modes

- **Campaign (10 Levels):** Starts with Sample Input 0 (output `5`) and Sample Input 1 (output `0`), then progresses through tie-breaking, heavy top anchors, zero-sum traps, and master balance puzzles.
- **Arcade Rush:** Endless procedurally generated waves with a countdown timer, combo streaks, and local high-score tracking.
- **Algorithm Lab:** Step forward and backward through the synchronized Java `Solution.java` greedy loop, watch `i`, `j`, `k` pointers and sums live, and load custom 6-line stdin test cases up to `10^4` elements per stack.
- **Main Screen QR Code:** Scan directly from any phone camera, enlarge for classroom projectors, edit the link, copy, or download as SVG.

## Keyboard Controls

- `1` / `2` / `3` — Pop top box from Stack 1, 2, or 3
- `Z` — Undo last move
- `H` — Highlight optimal greedy stack
- `Space` — Auto-step greedy move (or step forward in Algorithm Lab)
- `R` — Reset current level

## Local Development

```bash
npm install
npm run dev
```

## Build & Verify

```bash
npm run lint
npm run build
```

## Deploy to GitHub Pages

This repository includes `.github/workflows/deploy.yml` configured for GitHub Pages.

1. Push all files to the `main` branch.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow builds `dist/` and deploys automatically to `https://<username>.github.io/<repo>/`.
