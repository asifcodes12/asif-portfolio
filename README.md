# Asif Ali Butt — Portfolio

**AI Agent Builder & Web Developer** from Pakistan. I build AI agents, websites and web apps that do real work — not demos that sit on a shelf.

## What is in this repo

- `backend/` — Python FastAPI backend (real data only): profile, 6 projects, 9 skills, contact-form messages, and the AI demo agent.
  - Projects: JARVIS (Python voice assistant) + 5 from public GitHub (`asifcodes12`): Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense Tracker, Todo App.
  - `POST /api/agent/ask` — the demo agent answers from the portfolio's own data via Groq's free model (`openai/gpt-oss-20b`). Needs a `GROQ_API_KEY` environment variable; without it, it falls back to keyword demo answers and says so.
  - See `backend/README.md` for how to run it locally.

## Frontend

The React frontend for this portfolio currently lives in Muse (the `asif-portfolio` web artifact) and is not in this repo yet. It will be added here so Vercel can deploy the full site from this repository.

## Links

- GitHub: https://github.com/asifcodes12
- Portfolio (Muse preview): ask Asif for the link until it is deployed on Vercel.
