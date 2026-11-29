# Asif Ali Butt — Portfolio Frontend (React + Vite)

This is the frontend of Asif Ali Butt's portfolio — AI Agent Builder & Web
Developer. Black AI-Dashboard design, built with React + Vite + TypeScript.
No paid services, no API keys in this code.

It talks to the Python backend in `../backend/` (FastAPI) when that backend
is running, and falls back to the built-in real data when it is not.

## What's inside

- `src/App.tsx` — the whole page: nav, hero, AI Agent Dashboard, projects,
  demo chat, About, skills, contact, Edit Mode, inbox
- `src/data.ts` — the real portfolio data: 6 projects, 9 skills, profile
- `src/knowledge.ts` — the demo agent's hidden knowledge (34 Q&As in English
  and Roman Urdu). Nothing in this file is shown on the page.
- `src/api.ts` — the backend client (default `http://127.0.0.1:8000`)
- `src/components/DemoChat.tsx` — "Try the agent, live". When the backend is
  reachable it calls `POST /api/agent/ask` (Groq, label "Live AI (Groq)");
  otherwise it answers from the built-in knowledge (label "Demo answers").
- `src/components/ContactForm.tsx` — name, email, WhatsApp number, message.
  At least one of email / WhatsApp is required. Sends to `POST /api/messages`
  when the backend is reachable, otherwise saves in the browser.
- `src/components/NeuronBackground.tsx` — subtle connected neuron-network
  canvas background (light, slow, text stays readable).

## Run locally

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
```

To connect the backend, run it first (`cd ../backend && uvicorn main:app`)
and set `GROQ_API_KEY` on that machine if you want the live AI agent.
The API base URL can be changed on the page itself (Edit Mode → Backend API
base URL). Default is `http://127.0.0.1:8000`.

## Hero photo

The photo **is** in this repo — embedded as a base64 data URI in
`src/photo.ts` (source portrait 960x1715, 66 KB). The frame shows the real
photo with a cover crop, face/upper-body focus (`object-position:
center 20%`), never stretched, never cutting the face. The "AB" initials
only appear if the embedded photo fails to load.

## Deploy on Vercel (free)

1. Open [vercel.com](https://vercel.com) → **Add New… → Project** →
   **Import** the `asif-portfolio` repository.
2. **Root Directory:** `frontend` (important — the repo also holds `backend/`).
3. Framework is detected as **Vite**. Build Command `npm run build`,
   Output Directory `dist` (already set in `vercel.json`).
4. **Deploy.** Every push to `main` redeploys automatically.

The live site is a static frontend. The Python backend is **not** hosted by
Vercel — for the live AI agent and the contact inbox, host the backend
separately (for example Render free tier: `uvicorn main:app --host 0.0.0.0
--port $PORT`, with `GROQ_API_KEY` set in Render's environment variables),
then set that URL as the API base in Edit Mode. Until then the site works
fully on its built-in data, and the demo chat answers from its hidden
knowledge with the honest "Demo answers" label.
