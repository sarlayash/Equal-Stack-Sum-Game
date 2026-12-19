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

## Install as an App (iPhone, iPad & MacBook)

Equilibrium is an offline-ready Progressive Web App (PWA) that works across Apple, Android, and Windows devices.

### iPhone & iPad (Safari)
1. Open the app URL in **Safari** (if opened from LinkedIn, WhatsApp, or Instagram, choose **Open in Safari** first).
2. Tap the **Share** icon (bottom toolbar on iPhone, top toolbar on iPad).
3. Scroll down and tap **Add to Home Screen**, then tap **Add**.
4. **Audio tip:** Flip off the side **Silent / Ring switch** to hear game chimes.
5. **Voice tip:** For Hindi or English voiceover, download voices in *Settings → Accessibility → Spoken Content → Voices*.
6. **Downloads:** Certificates (PNG) and 30s intro videos save directly to **Files → Downloads**.

### MacBook (macOS)
- **Safari (macOS Sonoma or newer):** Click **File → Add to Dock…** (or **Share → Add to Dock**), then click **Add** to run Equilibrium as a standalone Dock app.
- **Chrome / Edge:** Click the **Install** icon on the right side of the address bar (or menu → *Save and share → Install page as app…*).
- **Exported Videos:** Safari exports **MP4** (QuickTime-ready); Chrome/Edge exports **WebM**.

### Android & Windows PC
- Open in **Chrome** or **Edge**, tap the menu (**⋮**) or address-bar install icon, and choose **Install app** / **Add to Home screen**.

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
