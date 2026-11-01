# Muscle Timer UI

Vite + React project with Vike static prerendering. The application is deployed under `/muscle-timer/`.

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
```

The production build writes static pages and assets to `dist/client/`. The dashboard is `dist/client/index.html`; the timer settings page is `dist/client/setting/index.html`. Deploy the contents of `dist/client/` at the `/muscle-timer/` URL prefix.

Vike page files live in `pages/`. The shared layout keeps the existing React Router behavior and loads Bootstrap's browser-only script after hydration. The AdSense loader remains inside the dashboard page component, while saved workout data is loaded after hydration so each visitor's local storage is respected.
