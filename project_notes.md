# rafter-sfs-technical — Project Notes

## Session: Apr 8, 2026

### Current Status
Project is **live and deployed**. All tasks complete. ✅

---

## What Was Done

### 1. Project Setup
- Created `D:\dev\rafter-sfs-technical` directory
- Based on existing `rafter-sfs-viewer5` codebase (React + Vite + Tailwind + PDF.js + page-flip)
- Reinitialized git with a clean history (fresh `git init`, single initial commit)

### 2. PDF Source Updated
- **Old PDF:** `AutoForm_CEE_ZEE_Pro_10%20Features.pdf`
- **New PDF:** `Technical%20Cut%20Sheets_CEE%20ZEE%20Roll%20Forming.pdf`
- Both `PDF_URL` and `PDF_DOWNLOAD_URL` in `PdfSpreadViewer.jsx` updated
- Download filename changed to `Technical-Cut-Sheets-CEE-ZEE-Roll-Forming.pdf`

### 3. Branding / Config Updates
- **Page title:** "Rafter Rollforming — Technical Cut Sheets CEE ZEE Roll Forming"
- **Package name:** `rafter-sfs-technical` (was `hayes-sfs-viewer`)
- **Loading text:** "Loading document…" (was "Loading proposal…")
- **Favicon:** Rafter AllWhite logo (Supabase)
- **Splash logo:** Rafter Rollforming Color (Supabase)

### 4. GitHub Repository
- Installed GitHub CLI (`gh`) via `winget`
- Authenticated as `mobiaus` via device flow
- Created new public repo: **https://github.com/mobiaus/rafter-sfs-technical**
- Pushed initial commit to `origin/master`

### 5. Netlify Deployment
- Unlinked old site (`rafter-sfs-viewer10`)
- Created new Netlify site: **rafter-sfs-technical**
- Deployed `dist/` to production via `netlify deploy --prod`
- **Live URL:** https://rafter-sfs-technical.netlify.app
- **Admin:** https://app.netlify.com/projects/rafter-sfs-technical

---

## Architecture Summary

### Tech Stack
- React 18 + Vite 5
- pdfjs-dist 4.4.168 (PDF rendering)
- page-flip 2.0.7 (flip animation — used by FlipBook component, not active viewer)
- Tailwind CSS 3.4.14
- Netlify (hosting, COOP/COEP headers for SharedArrayBuffer)

### Active Viewer: PdfSpreadViewer.jsx
- Streams PDF from Supabase cloud URL
- Single-page rendering via PDF.js canvas
- Features: fullscreen toggle (F key), arrow key nav, touch swipe, download button, page dots, prev/next
- Loading screen with Rafter logo and progress bar

### App Flow
1. `SplashScreen` — Rafter logo on grey bg, 2.2s fade → transition
2. `PdfSpreadViewer` — Loading progress → full PDF viewer

### Netlify Headers (netlify.toml)
- `Cross-Origin-Embedder-Policy: credentialless` (all routes)
- `Cross-Origin-Opener-Policy: same-origin` (all routes)
- `Cache-Control: public, max-age=31536000, immutable` (assets)

---

## Key Files
```
D:\dev\rafter-sfs-technical\
  index.html                             — page title, favicon
  netlify.toml                           — build config, COOP/COEP headers
  package.json                           — deps, scripts
  vite.config.js                         — React plugin, optimizeDeps
  tailwind.config.js                     — content paths
  src/
    main.jsx                             — React entry point
    App.jsx                              — splash → viewer routing
    index.css                            — Tailwind + global styles
    components/
      SplashScreen.jsx                   — Rafter logo splash (2.2s)
      PdfSpreadViewer.jsx                — main PDF viewer (active)
      FlipBook.jsx                       — page-flip viewer (unused, legacy)
      PdfLoader.jsx                      — PDF→JPEG hook (unused, legacy)
      LoadingScreen.jsx                  — loading component (unused)
  public/
    cmaps/                               — 150+ PDF font character maps
    Hayes-SFS-Proposal-v3/v4/v5.pdf      — legacy PDFs (not used)
    hayes-sfs-logo*.png/svg              — legacy logos (not used)
```

---

## Cloud Assets (Supabase)
| Asset | URL |
|-------|-----|
| PDF | `public-assets/Technical%20Cut%20Sheets_CEE%20ZEE%20Roll%20Forming.pdf` |
| Favicon | `public-assets/Rafter-AllWhite_500x500.png` |
| Splash Logo | `public-assets/Rafter-Rollforming-Color.png` |
| CMap CDN | `https://unpkg.com/pdfjs-dist@4.4.168/cmaps/` |

---

## Next Steps (if needed)
1. Connect GitHub repo to Netlify for auto-deploy on push (requires Netlify UI → Build & deploy → Link to Git)
2. Clean up legacy files from `public/` (old Hayes PDFs, logos) to reduce repo size
3. Remove unused components (`FlipBook.jsx`, `PdfLoader.jsx`, `LoadingScreen.jsx`) if not needed
