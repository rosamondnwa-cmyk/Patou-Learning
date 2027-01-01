# Patou Learning

**Practice freely. Speak with a tutor when you're ready.**

Patou Learning is an English-learning website for independent practice and personalized tutoring. The project is built as a lightweight, responsive website and is being prepared for deployment on Vercel.

## Project structure

```text
Patou-Learning/
├── index.html              # Main website page
├── assets/
│   ├── css/
│   │   └── style.css       # Website styles and responsive layouts
│   ├── js/
│   │   └── script.js       # Navigation, practice activities and interactions
│   └── images/             # Local photos, illustrations and graphics
├── docs/
│   └── PROJECT-STRUCTURE.md # Project organization and development notes
├── .gitignore              # Files Git should not track
└── README.md               # Project overview and setup notes
```

## Current website

- Responsive homepage and navigation.
- Free vocabulary, grammar and reading practice.
- A local learning progress preview.
- Information about tutoring, classroom options and lesson packages.

## Run locally

This is currently a static HTML, CSS and JavaScript project. Open `index.html` in a browser, or use a local development server for a more reliable preview.

## Deployment

The project is structured for a Vercel deployment from the GitHub repository.

- Framework preset: **Other**
- Build command: leave empty
- Output directory: leave as the project root (default)
- Install command: not required for the current static site

No backend, user authentication, payment processing, or live Zoom/Google Meet connection is active yet. Those features will need secure server-side services and configuration before they can be used.

## Development notes

- Keep page structure in `index.html`.
- Put styles in `assets/css/`.
- Put browser-side interactions in `assets/js/`.
- Put local image files in `assets/images/`.
- Never commit passwords, API keys, access tokens, or private environment files.
