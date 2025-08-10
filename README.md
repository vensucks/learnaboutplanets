# LearnAboutPlanets — Netlify-ready Template

This upgraded template includes:
- 3D interactive planet menu (Three.js)
- Local `facts.json` with planet facts
- Netlify serverless function `news-proxy` to securely call NewsAPI (keeps API key secret)
- Higher-res placeholder planet textures (generated)

## Quick setup (upload to your repo)

1. Download and unzip the provided folder.
2. Replace `textures/*.png` with higher-quality planet maps if you want (I included links in the Notes below).
3. Commit the files into your Git repo:
```bash
git clone https://github.com/vensucks/learnaboutplanets.git
cd learnaboutplanets
# copy files from the unzipped folder into this repo root (overwrite)
git add .
git commit -m "Upgrade: Netlify proxy, planet facts, improved UI and textures"
git push
```

## Deploy on Netlify (recommended for serverless function)

1. Go to https://app.netlify.com and "New site from Git" → connect your GitHub and pick `vensucks/learnaboutplanets`.
2. In the Netlify UI, go to **Site settings → Build & deploy → Environment → Environment variables** and add:
   - `NEWSAPI_KEY` = your NewsAPI key
3. Netlify Functions: place `news-proxy.js` under `netlify/functions/news-proxy.js` in the repo (that's included).
4. Build settings: if your site is static, you can set build command to empty and publish directory to the repo root `/`.
5. Deploy. The function endpoint will be available at `https://<your-site>.netlify.app/.netlify/functions/news-proxy`.
   Netlify also provides a developer-friendly local emulation via `netlify dev`.

## Local testing without Netlify
If you don't want to use Netlify, you can:
- Replace the fetch in `script.js` to hit NewsAPI directly (not recommended for public repos).
- Or run a small local proxy server (Node/Express) that sets NEWSAPI_KEY from env and forwards requests.

## Notes & Sources
- I generated placeholder planet textures in `textures/`. For real maps use NASA's planetary maps (public domain) — suggested sources:
  - NASA Planetary Photojournal: https://photojournal.jpl.nasa.gov/
  - USGS planetary maps: https://planetarymaps.usgs.gov/
- If you want, I can replace placeholders with actual NASA maps and update licensing notes.

Enjoy! If you'd like, I can also create a PR — to do that I'd need temporary access or for you to accept a fork & PR workflow.
