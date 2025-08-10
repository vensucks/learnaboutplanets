# Planet News — GitHub Pages Template

This template provides a simple interactive 3D menu of the planets using **Three.js**. Click a planet to fetch recent news related to that planet (via NewsAPI).

## How to use

1. **Download** this repo and unzip.
2. Put your NewsAPI API key into `script.js`:
```js
const NEWSAPI_KEY = 'YOUR_KEY_HERE';
```
3. Create a GitHub repo (e.g. `planet-news`) and push the folder contents.
4. On GitHub, go to **Settings → Pages**, set the branch to `main` and folder to `/ (root)`.
5. Wait a minute — site will be published at `https://<your-username>.github.io/<repo-name>/`.

## Notes & Next steps
- This project includes simple placeholder planet textures in `textures/` as PNGs.
- For higher-fidelity visuals, replace textures with real planetary maps.
- Consider using a server-side proxy if your NewsAPI key must be kept secret (GitHub Pages is static).
- If you prefer scientific papers, integrate Semantic Scholar or Europe PMC APIs.

Enjoy — drop me a message if you want me to push this to a GitHub repo for you or add extra features!
