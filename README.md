# Saragadam Kalyan — Link in Bio

Cinematic personal landing page with light/dark theme, staggered entrance motion (anime.js), and featured links.

## Live deployments

- Cloudflare Pages: https://kalyan-links.pages.dev/
- Firebase Hosting: https://kalyan-links.web.app/
- GitHub Pages: https://kalyan870.github.io/kalyan-links/

## Output screenshots

Desktop preview:

![Kalyan Links desktop screenshot](screenshots/kalyan-links-desktop.png)
[Open desktop PNG](screenshots/kalyan-links-desktop.png)

Mobile preview:

![Kalyan Links mobile screenshot](screenshots/kalyan-links-mobile.png)
[Open mobile PNG](screenshots/kalyan-links-mobile.png)

## Local preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy to Netlify

### Option A — Drag and drop
1. Zip this folder (or select the folder contents).
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
3. Drop the folder. Netlify gives you a live URL.

### Option B — Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=.
```

### Option C — Git
1. Push this folder to a GitHub repo.
2. In Netlify: **Add new site → Import an existing project**.
3. Build settings: leave build command empty; publish directory `.`
4. Deploy.
