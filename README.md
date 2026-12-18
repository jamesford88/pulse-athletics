# Pulse Athletics

A boutique fitness studio website. High-energy black and acid-lime design set in Anton and Inter.

> This is a demonstration website for a fictional business. Names, addresses, phone numbers and reviews are placeholders, and no forms send data anywhere.

## Features

- Animated heartbeat (ECG) line in the hero
- Seven-day class timetable with live spot counts and booking (saved in localStorage)
- Monthly/annual pricing toggle with animated prices
- Coach cards and a free-class sign-up form
- Fully responsive, from phone to wide desktop
- Respects `prefers-reduced-motion`
- No build step and no dependencies: plain HTML, CSS and JavaScript

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy with GitHub Pages

In the repository, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then save. The site will be live at `https://<your-username>.github.io/pulse-athletics/` within a minute or two.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and content |
| `style.css` | All styling and animation |
| `main.js` | Interactivity |
