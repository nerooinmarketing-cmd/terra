<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/307870c5-faa9-42ca-a1bd-4c6c0cb4d68b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy on Netlify

This repo is configured for Netlify static hosting plus **serverless functions** for `/api/health` and `/api/translate` (Gemini). The Express server in `server.ts` is only for local development.

1. Push the project to Git and **Import** it in the [Netlify UI](https://app.netlify.com/), or use the CLI.
2. Build settings are read from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Under **Site configuration → Environment variables**, add:
   - `GEMINI_API_KEY` — same key you use locally for translations.
4. Deploy. Client-side Firebase config stays in `firebase-applet-config.json` as in the original app.

**Local dev closer to production:** after `npm install`, run `npx netlify dev` so Vite and Netlify Functions share one origin (proxy). Alternatively keep using `npm run dev` (Express on port 3000 with the API built in).
