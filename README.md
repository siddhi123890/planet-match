# 🪐 Planet Match — Discover Your Cosmic Identity

A personality quiz that matches you to a planet in our solar system based on your energy, social style, climate preference, ambition, and ideal environment.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## ✨ Features

- **5 Personality Questions** — each with 4 beautifully styled answer cards
- **8 Planet Outcomes** — Mercury through Neptune, each with a unique color theme
- **Real Astronomical Data** — fetched from the [Solar System OpenData API](https://api.le-systeme-solaire.net/)
- **Dynamic Moon Carousel** — real moon data (or fun facts for moonless planets)
- **Smooth Animations** — slide transitions, progress bar, orbiting dots, pulsing planet glow
- **Dark Space Theme** — CSS-only starfield, glassmorphism cards, gradient accents
- **Fully Responsive** — mobile-first with vertical moon stack on small screens
- **Accessible** — focus-visible states, ARIA labels, keyboard-navigable carousel

## 🚀 Quick Start

1. Clone the repo:
   ```bash
   git clone https://github.com/YOUR_USERNAME/planet-match.git
   cd planet-match
   ```

2. Open `index.html` in your browser — that's it! No build step needed.

3. *(Optional)* For live API data, get a free key at [api.le-systeme-solaire.net/generatekey.html](https://api.le-systeme-solaire.net/generatekey.html) and paste it in `app.js`:
   ```js
   const API_KEY = "your-key-here";
   ```

> **Note:** The app works perfectly without an API key — it uses rich hardcoded fallback data for all 8 planets.

## 🎮 How It Works

1. **Take the Quiz** — answer 5 questions about your personality
2. **Scoring Engine** — each answer awards weighted points to 2–3 planets
3. **Planet Match** — the planet with the highest tally is your cosmic match
4. **API Fetch** — real mass, gravity, radius, orbital period, and moon data
5. **Dynamic Theming** — the entire UI recolors to match your planet's palette

## 🎨 Planet Themes

| Planet | Accent Colors |
|--------|--------------|
| Mercury | Silver / Slate |
| Venus | Rose / Gold |
| Earth | Teal / Mint |
| Mars | Red / Orange |
| Jupiter | Gold / Amber |
| Saturn | Purple / Cyan |
| Uranus | Teal / Ice |
| Neptune | Indigo / Lavender |

## 📁 Project Structure

```
planet-match/
├── index.html      # Semantic HTML skeleton
├── styles.css      # Design system, animations, responsive
├── app.js          # Quiz engine, API integration, rendering
├── .gitignore
└── README.md
```

## 🛠 Tech Stack

- **HTML5** — semantic structure with ARIA attributes
- **CSS3** — custom properties, glassmorphism, keyframe animations, CSS-only starfield
- **Vanilla JavaScript** — IIFE closure, Fetch API, dynamic DOM rendering
- **Google Fonts** — Orbitron, Space Grotesk, Inter
- **Solar System OpenData API** — real astronomical data

## 📱 Responsive Design

- **Desktop** — full horizontal carousel with arrow navigation
- **Tablet (≤768px)** — adjusted typography and grid layouts
- **Mobile (≤600px)** — vertical moon card stack, compact UI, touch-friendly

## ♿ Accessibility

- `focus-visible` outlines on all interactive elements
- `aria-label` on carousel controls and navigation dots
- `role="progressbar"` with live `aria-valuenow`
- Keyboard navigation (Tab, Enter, Space) throughout
- Sufficient color contrast against dark background

## 📄 License

MIT — feel free to use, modify, and share.
