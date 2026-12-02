# M Fajar Ali — Portfolio

A single-page portfolio built with plain HTML, CSS and vanilla JavaScript. No build step, no
frameworks, no dependencies — open `index.html` and it runs.

## Structure

```
index.html                        the whole page
assets/
  css/style.css                   all styling + animation
  js/main.js                      preloader, reveals, cursor, tilt, counters, timeline
  fonts/*.woff2                   self-hosted Sora + JetBrains Mono (variable, latin subset)
  fajar.webp                      portrait
  shots/*.jpg                     project previews, captured from the live sites
  M-Fajar-Ali-Resume.pdf          the downloadable resume
```

## Performance

First paint does not wait on anything external — there are **zero third-party requests**. Measured
locally: `DOMContentLoaded` and `load` both at ~0.15s, preloader cleared at ~0.29s, 9 requests.

What makes it fast:

- **Fonts are self-hosted** (`assets/fonts/`), one variable `.woff2` per family, latin subset, 64KB
  for both, `preload`ed and `font-display: swap`. The earlier Google Fonts `<link>` was a
  render-blocking request to a third-party origin, and when it was slow the whole page waited.
- **The preloader waits for fonts and the portrait only** — never for `window.load`, which would
  also wait on every project screenshot. Hard cap of 900ms, plus an inline safety timeout in
  `index.html` that clears the overlay even if `main.js` never runs.
- **The portrait is 760×760 WebP, 33KB**, preloaded with `fetchpriority="high"`.
- **Project screenshots are `loading="lazy"`**, so none of them block first paint.
- **No `backdrop-filter` on the project cards** — only on the nav bar. Nine blurred surfaces
  repainting on scroll was costing real frame time.

If you add a new image, keep it lazy and keep it out of the critical path.

## Replacing the resume

`assets/M-Fajar-Ali-Resume.pdf` is linked from five places (nav, hero, mobile menu, and twice in
the contact section). Drop a new PDF in at the same path and every link follows.

## What's animated

| Thing | Where |
|---|---|
| Preloader with progress bar | `.preloader` |
| Hero headline, word-by-word mask reveal | `.hero__title .word` |
| Animated circuit background, drifting grid, floating orbs | `.bg-*` |
| Rotating rings + scan line on the portrait | `.portrait` |
| Custom trailing cursor | `#cursor` |
| Scroll progress bar + sticky nav + active section link | `#scrollProgress`, `.nav` |
| Scroll reveals with per-element stagger | `[data-reveal]` |
| Counting stats | `.count` |
| Infinite skills marquee (pauses on hover) | `.marquee` |
| 3D tilt + cursor spotlight on cards | `[data-tilt]` |
| Magnetic buttons | `.magnetic` |
| Project previews that scroll the captured page on hover | `.browser__view img` |
| Timeline with a progress line that fills as you scroll | `.timeline` |

Everything collapses gracefully under `prefers-reduced-motion: reduce`, and the hover-scroll
previews switch to a static crop on touch devices.

## Project previews

The images in `assets/shots/` are real screenshots of the live sites, captured at 1440px wide and
cropped to roughly three screens tall so the card can scroll through the page on hover.

Crowdline is the exception: its Shopify App Store listing is no longer public, so that card shows a
diagram of the multi-agent pipeline instead of a screenshot.

To re-capture a shot later, any headless-browser screenshot at 1280×2400 (or wider, same 1:1.875
ratio) dropped into `assets/shots/` with the same filename will work.

## Running it

Open `index.html` directly, or serve the folder:

```
python -m http.server 8777
```

## Deploying to GitHub Pages

The site lives at `https://fajaralim.github.io` once it's pushed to a repository named exactly
`<username>.github.io` on the `main` branch.

1. Create the repository on GitHub — **Public**, name it `fajarAliM.github.io`, and add no README,
   `.gitignore` or licence (this folder already has its own history).
2. Point this folder at it and push:

   ```
   git remote add origin https://github.com/fajarAliM/fajarAliM.github.io.git
   git push -u origin main
   ```
3. GitHub Pages turns itself on for a `<username>.github.io` repository. Check
   **Settings -> Pages**: Source should read *Deploy from a branch*, branch `main`, folder `/ (root)`.
4. First build takes a couple of minutes. Watch the **Actions** tab for the green tick, then open
   `https://fajaralim.github.io`.

Every later `git push` redeploys. If a change doesn't show up, it's almost always the browser cache —
hard-reload with Ctrl+Shift+R.

### Notes

- `.nojekyll` is committed so GitHub serves the folder verbatim instead of running it through Jekyll.
- Every asset path is relative and lower-case, which is what keeps it working on GitHub's
  case-sensitive servers. Keep new filenames lower-case.
- Commits in this repo are authored as `fajaralim678@gmail.com`. Add that address under
  **GitHub -> Settings -> Emails** so they attribute to the account.

## Other hosts

It's a plain static folder, so Netlify, Vercel or Cloudflare Pages will take it as-is: no build
command, publish directory `.`.
