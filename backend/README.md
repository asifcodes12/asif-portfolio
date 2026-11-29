# Asif Ali Butt — Portfolio Backend (Python + FastAPI)

Ye Asif Ali Butt ke portfolio (`asif-portfolio`, React frontend) ka **Python backend** hai.
Free hai — koi paid service nahi. Data **sirf asli** hai, kuch invent nahi kiya gaya.

This is the Python backend for Asif Ali Butt's portfolio (`asif-portfolio`, React frontend).
Free — no paid services. Data is **real only**, nothing invented.

## Asli data / Real data

| Cheez | Asli haal / Reality |
|---|---|
| Profile | Asif Ali Butt — AI Agent Builder & Web Developer, Founder & AI Engineer, Pakistan, "Available for projects" |
| Projects | **6** — JARVIS (Voice Assistant) + GitHub (asifcodes12) se 5: Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker, Todo App. Page par "6 Projects Built" asli count hai. / **6** — JARVIS + 5 from GitHub (asifcodes12). "6 Projects Built" is the real count. |
| Skills | **9 skills**, 3 groups: AI Systems (AI Agents, Voice Assistants STT+TTS, Automation & Web Control), Development (Python, React, Websites & Web Apps), Content (YouTube Channel Management, Video Production, Blogging & SEO) |
| Messages | Visitor contact-form messages (inbox). Shuru mein 1 message hai — jo live portfolio inbox mein tha, waisa ka waisa. / Starts with 1 message — copied verbatim from the live portfolio inbox. |

## Local run kaise karein / How to run locally

```bash
cd portfolio-backend

# 1. Virtual environment banao / Create a venv
python -m venv .venv

# Windows:
.venv\Scripts\activate
# Mac / Linux:
source .venv/bin/activate

# 2. Dependencies install karo / Install dependencies
pip install -r requirements.txt

# 3. Server chalao / Start the server
uvicorn main:app --reload

# Server: http://127.0.0.1:8000
# API docs (browser mein kholo): http://127.0.0.1:8000/docs
```

Pehli baar chalne par `portfolio.db` (SQLite) khud ban jayegi aur upar wale asli data se seed ho jayegi. Dobara chalane par purana data overwrite **nahi** hota — jo edits/messages save hue, woh rehte hain.
On first run `portfolio.db` (SQLite) is created and seeded with the real data above. Later runs do **not** overwrite saved edits/messages.

## Endpoints

| Method | URL | Kya karta hai / What it does |
|---|---|---|
| GET | `/` | Health check |
| GET | `/api/portfolio` | Profile + projects + grouped skills (+ `projects_count` = 6 real, `projects_display_count` = 6) |
| GET | `/api/projects` | Saare projects / All projects |
| POST | `/api/projects` | Naya project add karein / Add a project |
| PUT | `/api/projects/{id}` | Project edit karein / Edit a project |
| DELETE | `/api/projects/{id}` | Project delete karein / Delete a project |
| GET | `/api/messages` | Inbox messages (naye pehle / newest first) |
| POST | `/api/messages` | Contact form se message save karein / Save a contact-form message |
| GET | `/api/dashboard` | **Sirf asli stats** — project count, message count, skills count. `activity_7d` khaali list hai jab tak asli activity na ho; fake numbers nahi. / **Real stats only** — `activity_7d` is an empty list until real activity happens; no fake numbers. |
| POST | `/api/agent/demo` | Demo agent — sirf portfolio ke apne content se keyword jawab deta hai / Keyword answers from the portfolio's own content only |
| POST | `/api/agent/ask` | Asli AI agent — Groq (free, model `openai/gpt-oss-20b`) se jawab, sirf portfolio ke asli data se. `GROQ_API_KEY` env var chahiye; na ho ya Groq fail ho to keyword demo par gir jata hai aur `source` mein saaf likhta hai. / Real AI agent — answers via Groq (free) from the portfolio's real data only. Needs `GROQ_API_KEY`; falls back to the keyword demo and says so in `source`. |

Example:

```bash
curl http://127.0.0.1:8000/api/portfolio

curl -X POST http://127.0.0.1:8000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"name": "Ali", "contact": "ali@example.com", "message": "I need a website"}'

curl -X POST http://127.0.0.1:8000/api/agent/demo \
  -H "Content-Type: application/json" \
  -d '{"question": "What is JARVIS?"}'

# Asli AI agent (Groq free) — pehle key set karein:
# Windows (PowerShell):  $env:GROQ_API_KEY="gsk_..."
# Mac / Linux:           export GROQ_API_KEY="gsk_..."
# Key console.groq.com se free account par banti hai. Key chat mein
# kabhi share na karein — sirf apne PC par env var / .env file mein rakhein.
curl -X POST http://127.0.0.1:8000/api/agent/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Asif Ali Butt kaun hai?"}'
```

## React frontend kaise connect karein / How the React frontend calls it

Frontend mein API ka base URL ek jagah rakho, masalan `.env` file mein:

```
VITE_API_URL=http://127.0.0.1:8000
```

Phir fetch karo, masalan:

```js
const res = await fetch(`${import.meta.env.VITE_API_URL}/api/portfolio`);
const data = await res.json();
// data.profile, data.projects, data.skills, data.projects_count (6), data.projects_display_count (6)
```

Contact form submit:

```js
await fetch(`${import.meta.env.VITE_API_URL}/api/messages`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name, contact, message }),
});
```

Dashboard (asli stats):

```js
const res = await fetch(`${import.meta.env.VITE_API_URL}/api/dashboard`);
const stats = await res.json();
// stats.projects_count, stats.messages_count, stats.skills_count, stats.activity_7d ([])
```

> **Note:** Abhi React frontend (asif-portfolio artifact) is backend se connect **nahi** hai — woh apna purana data use kar raha hai. Frontend ko connect karna alag kaam hai, aur sirf Asif ke kehne par hoga. Is backend ko deploy/live bhi **nahi** kiya gaya.
> **Note:** The React frontend is **not** connected to this backend yet — it still uses its own data. Connecting it is separate work, only on Asif's say-so. Nothing here is deployed or live.

## Free deploy (baad mein / later)

Jab Asif kahe, free options: **Render** (free web service, `uvicorn main:app --host 0.0.0.0 --port $PORT`) ya **Railway** free trial. SQLite file usi server par rehta hai — free plan par server sone/restart hone par data reset ho sakta hai, is liye baad mein free Postgres (Render/Neon free tier) par jana behtar hoga. Live karne se pehle `main.py` mein CORS ko sirf apne frontend ke origin tak mehdood karo (abhi local dev ke liye `*` hai).
Free options when Asif asks: **Render** or **Railway**. SQLite lives on that server and can reset on free-plan restarts — moving to free Postgres later is better. Before going live, restrict CORS in `main.py` to your real frontend origin (it is `*` now for local dev only).

## Files

- `main.py` — poora backend: FastAPI app, SQLite, saare endpoints
- `requirements.txt` — fastapi, uvicorn, pydantic (Python 3.13 compatible)
- `portfolio.db` — pehli run par banta hai (ye file repo mein commit karne ki zaroorat nahi) / created on first run (no need to commit it)
