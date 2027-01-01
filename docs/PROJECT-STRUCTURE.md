# Project structure

This document explains where project files belong so the repository stays easy to understand and maintain.

## Main files

- `index.html`: the website's main page and page content.
- `README.md`: project overview, structure and basic deployment notes.
- `.gitignore`: prevents local and private files from being committed.

## Assets

- `assets/css/`: stylesheets, including responsive design rules.
- `assets/js/`: browser-side JavaScript for menus, learning activities and interface behavior.
- `assets/images/`: images owned by the project, such as logos, photos, illustrations and icons. Use clear, descriptive filenames.

## Future additions

Add new folders only when a real feature needs them. For example, server-side code, API routes, database configuration and authentication should be introduced as part of a planned backend architecture. Do not put secret keys or passwords in public frontend files.

## Vercel

The current site is a static website. It can be deployed from the repository root without a build step. When a backend or framework is introduced, update the deployment settings to match that architecture.
