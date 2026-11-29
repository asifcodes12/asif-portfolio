"""
Asif Ali Butt — Portfolio Backend (FastAPI + SQLite)
=====================================================
Free, no paid services. Data is REAL only:
  - Profile: Asif Ali Butt, AI Agent Builder & Web Developer
  - Projects: 6 real projects — JARVIS (Voice Assistant) + 5 from Asif's
    public GitHub (asifcodes12): Product Dashboard, Admin Dashboard,
    AI Chatbot Template, Expense Tracker, Todo App
  - Skills: 9 real skills, in 3 groups (AI Systems / Development / Content)
  - Messages: visitor contact-form messages from the inbox

The page shows "6 Projects Built" — the real count, driven by the project
list. No extra project cards are invented anywhere in this backend.

AI agent (Groq, free):
  POST /api/agent/ask answers from this portfolio's own data (profile +
  projects + skills from the database) via Groq's free API. It needs a
  GROQ_API_KEY environment variable — get the key from console.groq.com
  (free account) and set it before starting the server. Without the key,
  or if Groq fails, it falls back to the keyword demo answers and says so.
  The model is openai/gpt-oss-20b (free tier, verified 2026-11-29).

Run:
  python -m venv .venv
  .venv/bin/pip install -r requirements.txt   (Windows: .venv\\Scripts\\pip install -r requirements.txt)
  uvicorn main:app --reload
  Docs: http://127.0.0.1:8000/docs
"""

import json
import os
import re
import sqlite3
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "portfolio.db"

# Display count = real project count (6: JARVIS + 5 GitHub projects).
PROJECTS_DISPLAY_COUNT = 6

# Free Groq model for the demo agent (verified working 2026-11-29).
GROQ_MODEL = "openai/gpt-oss-20b"
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

app = FastAPI(
    title="Asif Ali Butt — Portfolio API",
    description="Real-data-only backend for the asif-portfolio React frontend.",
    version="1.0.0",
)

# Local dev: the React dev server (Vite :5173 / CRA :3000) and the hosted
# draft call this API. Lock this down to your real frontend origin before
# going live (see README.md).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------- models
class ProjectIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)
    category: str = Field(default="", max_length=120)
    stack: str = Field(default="", max_length=300)
    status: str = Field(default="building", max_length=50)
    link: str = Field(default="", max_length=500)


class ProjectOut(ProjectIn):
    id: int
    sort_order: int


class MessageIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    contact: str = Field(default="", max_length=200)
    message: str = Field(..., min_length=1, max_length=2000)


class MessageOut(MessageIn):
    id: int
    created_at: str
    is_read: int = 0


class DemoIn(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)


# ---------------------------------------------------------------- database
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create tables on first run and seed ONLY with the real portfolio data."""
    conn = get_db()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS profile (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            tagline TEXT NOT NULL,
            about TEXT NOT NULL,
            location TEXT NOT NULL,
            email TEXT NOT NULL DEFAULT '',
            availability TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT '',
            stack TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'building',
            link TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS skills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            group_name TEXT NOT NULL,
            name TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            contact TEXT NOT NULL DEFAULT '',
            message TEXT NOT NULL,
            created_at TEXT NOT NULL,
            is_read INTEGER NOT NULL DEFAULT 0
        );
        """
    )
    conn.commit()

    # Seed only when the tables are empty — never overwrite real edits.
    if cur.execute("SELECT COUNT(*) FROM profile").fetchone()[0] == 0:
        cur.execute(
            """INSERT INTO profile
               (id, name, role, tagline, about, location, email, availability)
               VALUES (1, ?, ?, ?, ?, ?, ?, ?)""",
            (
                "Asif Ali Butt",
                "AI Agent Builder & Web Developer",
                "I build AI agents, websites and web apps that do real work — "
                "not demos that sit on a shelf.",
                "I am Asif Ali Butt, a builder focused on practical AI. "
                "I create AI agents and voice assistants, and I build websites "
                "and web apps for clients — React on the front, Python doing "
                "the heavy lifting behind it. What I have actually built: "
                "JARVIS, a personal voice assistant that runs my whole computer "
                "by voice; a Product Inventory Dashboard; a multi-page Admin "
                "Dashboard; an AI Chatbot Template; an Expense Tracker; and a "
                "Todo App. I also write a blog about free AI tools for creators. "
                "If an idea can be automated, I would rather build the system "
                "that does it.",
                "Pakistan",
                "",
                "Available for projects",
            ),
        )
    if cur.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == 0:
        cur.execute(
            """INSERT INTO projects
               (title, description, category, stack, status, link, sort_order)
               VALUES (?, ?, ?, ?, ?, ?, 1)""",
            (
                "JARVIS — Voice Assistant",
                "A personal voice assistant that runs my whole computer by "
                "voice. It listens, shows the text on screen and speaks the "
                "reply at the same time. It opens YouTube and plays the exact "
                "video I name, searches, scrolls and clicks like a person, "
                "checks the weather and live cricket scores, and understands "
                "everyday Roman Urdu phrases by meaning, not just fixed commands.",
                "AI Agent · Voice",
                "Python · Speech Recognition · Edge TTS · Selenium",
                "building",
                "",
            ),
        )
        github_projects = [
            ("Product Dashboard",
             "Product Inventory Management Dashboard from Asif's public GitHub.",
             "Web App · Dashboard", "React · TypeScript", "done",
             "https://github.com/asifcodes12", 2),
            ("Admin Dashboard",
             "Multi-page Admin Dashboard from Asif's public GitHub.",
             "Web App · Dashboard", "React · TypeScript", "done",
             "https://github.com/asifcodes12", 3),
            ("AI Chatbot Template",
             "Chatbot template from Asif's public GitHub.",
             "AI Agent · Chatbot", "React · Vite · JavaScript", "done",
             "https://github.com/asifcodes12", 4),
            ("Expense Tracker",
             "Expense Tracker app from Asif's public GitHub.",
             "Web App", "React · JavaScript", "done",
             "https://github.com/asifcodes12", 5),
            ("Todo App",
             "Todo App from Asif's public GitHub.",
             "Web App", "React · JavaScript", "done",
             "https://github.com/asifcodes12", 6),
        ]
        cur.executemany(
            """INSERT INTO projects
               (title, description, category, stack, status, link, sort_order)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            github_projects,
        )
    if cur.execute("SELECT COUNT(*) FROM skills").fetchone()[0] == 0:
        skills = [
            ("AI Systems", "AI Agents"),
            ("AI Systems", "Voice Assistants (STT + TTS)"),
            ("AI Systems", "Automation & Web Control"),
            ("Development", "Python"),
            ("Development", "React"),
            ("Development", "Websites & Web Apps"),
            ("Content", "YouTube Channel Management"),
            ("Content", "Video Production"),
            ("Content", "Blogging & SEO"),
        ]
        cur.executemany(
            "INSERT INTO skills (group_name, name) VALUES (?, ?)", skills
        )
    if cur.execute("SELECT COUNT(*) FROM messages").fetchone()[0] == 0:
        # The one message already in the live portfolio inbox, copied verbatim
        # (it looks like a test message — kept as-is, nothing invented).
        cur.execute(
            """INSERT INTO messages (name, contact, message, created_at)
               VALUES (?, ?, ?, ?)""",
            ("bespiderman", "yywyw", "wpopow", "2026-11-29T17:19:29.482Z"),
        )
    conn.commit()
    conn.close()


@app.on_event("startup")
def on_startup():
    init_db()


def row_to_project(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "description": row["description"],
        "category": row["category"],
        "stack": row["stack"],
        "status": row["status"],
        "link": row["link"],
        "sort_order": row["sort_order"],
    }


def row_to_message(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "contact": row["contact"],
        "message": row["message"],
        "created_at": row["created_at"],
        "is_read": row["is_read"],
    }


# ---------------------------------------------------------------- endpoints
@app.get("/")
def root():
    return {"ok": True, "service": "asif-portfolio-backend", "docs": "/docs"}


@app.get("/api/portfolio")
def get_portfolio():
    """Profile + projects + grouped skills, all from the database."""
    conn = get_db()
    profile = dict(conn.execute("SELECT * FROM profile WHERE id = 1").fetchone())
    projects = [
        row_to_project(r)
        for r in conn.execute("SELECT * FROM projects ORDER BY sort_order, id")
    ]
    skills = {}
    for r in conn.execute("SELECT * FROM skills ORDER BY id"):
        skills.setdefault(r["group_name"], []).append(r["name"])
    conn.close()
    return {
        "profile": profile,
        "projects": projects,
        "skills": skills,
        "projects_count": len(projects),
        "projects_display_count": PROJECTS_DISPLAY_COUNT,
        "projects_display_note": (
            "Display number Asif asked to show on the page; "
            "projects_count is the real number of projects in the database."
        ),
        "skills_count": sum(len(v) for v in skills.values()),
    }


@app.get("/api/projects")
def list_projects():
    conn = get_db()
    projects = [
        row_to_project(r)
        for r in conn.execute("SELECT * FROM projects ORDER BY sort_order, id")
    ]
    conn.close()
    return {"projects": projects, "count": len(projects)}


@app.post("/api/projects", status_code=201)
def create_project(data: ProjectIn):
    conn = get_db()
    cur = conn.cursor()
    max_order = cur.execute(
        "SELECT COALESCE(MAX(sort_order), 0) FROM projects"
    ).fetchone()[0]
    cur.execute(
        """INSERT INTO projects
           (title, description, category, stack, status, link, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (data.title, data.description, data.category, data.stack,
         data.status, data.link, max_order + 1),
    )
    new_id = cur.lastrowid
    conn.commit()
    row = conn.execute("SELECT * FROM projects WHERE id = ?", (new_id,)).fetchone()
    conn.close()
    return row_to_project(row)


@app.put("/api/projects/{project_id}")
def update_project(project_id: int, data: ProjectIn):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        """UPDATE projects SET title=?, description=?, category=?,
           stack=?, status=?, link=? WHERE id=?""",
        (data.title, data.description, data.category, data.stack,
         data.status, data.link, project_id),
    )
    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
    conn.commit()
    row = conn.execute(
        "SELECT * FROM projects WHERE id = ?", (project_id,)
    ).fetchone()
    conn.close()
    return row_to_project(row)


@app.delete("/api/projects/{project_id}")
def delete_project(project_id: int):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM projects WHERE id = ?", (project_id,))
    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
    conn.commit()
    conn.close()
    return {"ok": True, "deleted_id": project_id}


@app.get("/api/messages")
def list_messages():
    conn = get_db()
    messages = [
        row_to_message(r)
        for r in conn.execute("SELECT * FROM messages ORDER BY id DESC")
    ]
    conn.close()
    return {"messages": messages, "count": len(messages)}


@app.post("/api/messages", status_code=201)
def create_message(data: MessageIn):
    conn = get_db()
    cur = conn.cursor()
    created_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    cur.execute(
        """INSERT INTO messages (name, contact, message, created_at)
           VALUES (?, ?, ?, ?)""",
        (data.name, data.contact, data.message, created_at),
    )
    new_id = cur.lastrowid
    conn.commit()
    row = conn.execute("SELECT * FROM messages WHERE id = ?", (new_id,)).fetchone()
    conn.close()
    return row_to_message(row)


@app.get("/api/dashboard")
def get_dashboard():
    """REAL stats only — counts straight from the database.
    No fake 7-day activity: activity_7d is an empty list until real
    activity is recorded, and every count is 0 when there is nothing yet."""
    conn = get_db()
    projects_count = conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0]
    messages_count = conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0]
    unread_count = conn.execute(
        "SELECT COUNT(*) FROM messages WHERE is_read = 0"
    ).fetchone()[0]
    skills_count = conn.execute("SELECT COUNT(*) FROM skills").fetchone()[0]
    conn.close()
    return {
        "projects_count": projects_count,
        "projects_display_count": PROJECTS_DISPLAY_COUNT,
        "messages_count": messages_count,
        "unread_messages": unread_count,
        "skills_count": skills_count,
        "activity_7d": [],
        "activity_note": (
            "No activity recorded yet — this list stays empty until real "
            "activity happens. No fake numbers are shown."
        ),
    }


# ------------------------------------------------------- demo agent (keyword)
# Answers come ONLY from this portfolio's own content — same rule as the
# existing demo on the page. No invented clients, prices, or results.
DEMO_ANSWERS = [
    (("jarvis", "voice assistant", "voice"),
     "JARVIS is Asif's personal voice assistant, built in Python. It listens, "
     "shows the text on screen and speaks the reply at the same time, opens "
     "YouTube and plays the exact video named, and understands everyday Roman "
     "Urdu phrases by meaning. Stack: Python, Speech Recognition, Edge TTS, "
     "Selenium. Status: building."),
    (("website", "web app", "web", "site"),
     "Asif builds custom, responsive websites and web apps — React on the "
     "front, Python doing the heavy lifting behind it. Use the contact form "
     "and tell him what you need; he replies from the inbox."),
    (("app",),
     "Asif builds apps and AI agents as well as websites — React frontend, "
     "Python backend. Tell him about your app idea through the contact form."),
    (("ai agent", "agent", "chatbot", "automation"),
     "Asif builds AI agents that do real work — voice assistants, chatbots "
     "and automation that control apps like a person would. His example is "
     "JARVIS, his own voice assistant."),
    (("skill", "stack", "tech", "python", "react"),
     "Skills: AI Agents, Voice Assistants (STT + TTS), Automation & Web "
     "Control; Python, React, Websites & Web Apps; YouTube Channel "
     "Management, Video Production, Blogging & SEO."),
    (("project", "kaam", "portfolio"),
     "There are 6 projects on the portfolio: JARVIS — Voice Assistant, "
     "Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense "
     "Tracker and Todo App. The last five are from Asif's public GitHub "
     "(asifcodes12)."),
    (("hire", "contact", "email", "price", "cost", "rate", "available"),
     "Asif is available for projects. Send a message through the contact "
     "form on this page and send your WhatsApp number too, so he can "
     "contact you on WhatsApp. He reads every message in his inbox. No "
     "prices are listed here; pricing depends on the job."),
    (("who", "about", "asif", "founder", "kaun"),
     "Asif Ali Butt is an AI Agent Builder & Web Developer from Pakistan, "
     "Founder & AI Engineer. He builds AI agents, websites and web apps, "
     "and runs his own projects: JARVIS, two YouTube channels, and a blog "
     "about free AI tools for creators."),
    (("experience", "saal", "year", "tajurba", "experience"),
     "Asif ko 1-2 saal ka experience hai websites, apps aur AI agents "
     "banane mein."),
    (("time", "kitna time", "how long", "deadline", "kab tak", "duration"),
     "Time kaam par depend karta hai — chhota kaam jaldi, bara kaam zyada "
     "time leta hai. Apne kaam ki details contact form se bhejo, Asif time "
     "bata dega."),
    (("location", "kahan", "where", "country", "pakistan", "lahore", "city"),
     "Asif Pakistan se hai. Wo clients ke liye online kaam karta hai — "
     "website, app ya AI agent kahin se bhi order kar sakte ho."),
    (("payment", "pay", "paisa", "fees", "advance", "charges"),
     "Payment ka tareeqa kaam tay hone par decide hota hai. Safe tareeqa "
     "trusted platform se payment hai. Apni details contact form se bhejo."),
    (("demo", "dekh", "sample", "example", "dikhao"),
     "Asif ke 6 projects portfolio par dekhe ja sakte hain: JARVIS — Voice "
     "Assistant, Product Dashboard, Admin Dashboard, AI Chatbot Template, "
     "Expense Tracker aur Todo App."),
    (("redesign", "purani", "old website", "update", "fix website"),
     "Haan, Asif purani website ko redesign aur behtar bhi kar sakta hai. "
     "Apni website ka link aur kya badalna hai, contact form se bhej do."),
    (("mobile", "phone", "responsive"),
     "Haan, Asif ki websites responsive hoti hain — mobile, tablet aur "
     "computer par theek chalti hain."),
    (("support", "after delivery", "delivery ke baad", "help after"),
     "Delivery ke baad bhi rabta kar sakte ho. Support kaam ke hisaab se "
     "tay hogi."),
    (("seo",),
     "Haan, Asif SEO bhi karta hai — Blogging & SEO uski skills mein hai."),
    (("github", "code", "source"),
     "Haan, Asif ka GitHub hai: github.com/asifcodes12 — wahan uske public "
     "projects dekhe ja sakte hain."),
    (("technolog", "stack", "tools", "language"),
     "Asif React aur Python use karta hai — React frontend, Python backend. "
     "AI agents ke liye Python, Speech Recognition, Edge TTS aur Selenium."),
    (("call", "meeting", "video call", "baat", "discuss"),
     "Haan, pehle baat ho sakti hai. Contact form se message bhejo aur apna "
     "WhatsApp number likh do, Asif WhatsApp par rabta karega."),
    (("team", "alone", "akela", "company"),
     "Asif akela bhi kaam karta hai aur team ke saath bhi — depends on your "
     "project."),
    (("start", "shuru", "need", "chahiye", "requirement"),
     "Shuru karne ke liye apne kaam ki details aur apna WhatsApp number "
     "contact form se bhej do — kya banana hai, aur kaisa chahiye."),
    (("store", "ecommerce", "e-commerce", "shop", "online store"),
     "Online store ke liye apni details contact form se bhej do, Asif dekh "
     "kar bata dega ke wo ye kaam kar sakta hai ya nahi."),
    (("small business", "startup", "chhota business", "big business", "bara business"),
     "Haan, Asif chhote businesses ke liye bhi kaam karta hai, startups ke "
     "liye bhi aur baron ke liye bhi — size matter nahi karta, jaisa bhi "
     "kaam ho kar leta hai."),
    (("youtube", "video", "blog", "seo", "channel"),
     "Asif also does YouTube channel management, video production, and "
     "blogging & SEO — he runs two YouTube channels and a blog about free "
     "AI tools for creators."),
]


# English version of the same answers — the agent replies in the language
# the visitor asks in. Same facts, nothing invented.
DEMO_ANSWERS_EN = [
    (("jarvis", "voice assistant", "voice"),
     "JARVIS is Asif's personal voice assistant, built in Python. It listens, "
     "shows the text on screen and speaks the reply at the same time, opens "
     "YouTube and plays the exact video named, and understands everyday Roman "
     "Urdu phrases by meaning. Stack: Python, Speech Recognition, Edge TTS, "
     "Selenium. Status: building."),
    (("website", "web app", "web", "site"),
     "Asif builds custom, responsive websites and web apps — React on the "
     "front, Python doing the heavy lifting behind it. Send your details "
     "through the contact form and your WhatsApp number, and he will reply."),
    (("app",),
     "Asif builds apps and AI agents as well as websites — React frontend, "
     "Python backend. Tell him about your app idea through the contact form."),
    (("ai agent", "agent", "chatbot", "automation"),
     "Asif builds AI agents that do real work — voice assistants, chatbots "
     "and automation that control apps like a person would. His example is "
     "JARVIS, his own voice assistant."),
    (("skill", "stack", "tech", "python", "react"),
     "Skills: AI Agents, Voice Assistants (STT + TTS), Automation & Web "
     "Control; Python, React, Websites & Web Apps; YouTube Channel "
     "Management, Video Production, Blogging & SEO."),
    (("project", "portfolio"),
     "There are 6 projects on the portfolio: JARVIS — Voice Assistant, "
     "Product Dashboard, Admin Dashboard, AI Chatbot Template, Expense "
     "Tracker and Todo App. The last five are from Asif's public GitHub "
     "(asifcodes12)."),
    (("hire", "contact", "email", "price", "cost", "rate", "available"),
     "Asif is available for projects. Send a message through the contact "
     "form on this page and send your WhatsApp number too, so he can "
     "contact you on WhatsApp. He reads every message in his inbox. No "
     "prices are listed here; pricing depends on the job."),
    (("who", "about", "asif", "founder"),
     "I am Asif Ali Butt, an AI Agent Builder & Web Developer from Pakistan, "
     "Founder & AI Engineer. I build AI agents, websites and web apps, and "
     "run my own projects: JARVIS, two YouTube channels, and a blog about "
     "free AI tools for creators."),
    (("youtube", "video", "blog", "seo", "channel"),
     "Asif also does YouTube channel management, video production, and "
     "blogging & SEO — he runs two YouTube channels and a blog about free "
     "AI tools for creators."),
    (("experience", "year", "years"),
     "I have 1-2 years of experience building websites, apps and AI agents."),
    (("time", "how long", "deadline", "duration"),
     "It depends on the work — a small job is fast, a bigger one takes "
     "longer. Send your details through the contact form and I will tell "
     "you the time."),
    (("location", "where", "country", "pakistan", "lahore", "city"),
     "I am from Pakistan and I work online, so you can order from anywhere."),
    (("payment", "pay", "fees", "advance", "charges"),
     "Payment is decided once the work is agreed, through a trusted platform "
     "for safe payment. Send your details through the contact form."),
    (("demo", "sample", "example"),
     "You can see all 6 of my projects on this portfolio: JARVIS — Voice "
     "Assistant, Product Dashboard, Admin Dashboard, AI Chatbot Template, "
     "Expense Tracker and Todo App."),
    (("redesign", "old website", "update", "fix website"),
     "Yes, I can redesign and improve your existing website. Send your "
     "website link and what you want changed through the contact form."),
    (("mobile", "phone", "responsive"),
     "Yes, my websites are responsive — they work on mobile, tablet and "
     "computer."),
    (("support", "after delivery"),
     "Yes, you can contact me after delivery too. Support depends on the "
     "work."),
    (("github", "code", "source"),
     "Yes, my GitHub is github.com/asifcodes12 — you can see my public "
     "projects there."),
    (("technolog", "tools", "language"),
     "I use React and Python — React on the front, Python on the back. For "
     "AI agents I use Python, Speech Recognition, Edge TTS and Selenium."),
    (("call", "meeting", "video call", "discuss"),
     "Yes, we can talk first. Send a message through the contact form and "
     "your WhatsApp number, and I will contact you on WhatsApp."),
    (("team", "alone", "company"),
     "I work alone and also with a team. Depends on your project."),
    (("start", "need", "requirement"),
     "To start, send your project details and your WhatsApp number through "
     "the contact form — what you want built and how you want it."),
    (("store", "ecommerce", "e-commerce", "shop", "online store"),
     "For an online store, send your details through the contact form and I "
     "will tell you after looking at it."),
    (("small business", "startup", "big business"),
     "Yes, I work for small businesses, startups and big businesses too — "
     "size does not matter, I take on whatever work comes."),
]


# Normal human greetings — added 2026-11-30 at the user's request
# ("hi, kaise ho, how are you" and friends). Same (keywords, answer) shape
# as DEMO_ANSWERS, EN + Roman Urdu. Hidden knowledge only: nothing here is
# shown on the page. Checked BEFORE the keyword lists, with whole-word
# matching, so "hi" never fires inside "this"/"his"/"chahiye" and "hey"
# never fires inside "they". "Who are you" is already covered by the
# "who"/"kaun" entries above, so it is not duplicated here.
GREETINGS = [
    (("hello", "hi", "hey", "salam", "assalam", "assalam-o-alaikum", "aoa",
      "salaam", "adab"),
     "Hello! Main Asif Ali Butt ka AI assistant hoon. Aap Asif ke kaam, "
     "projects ya skills ke baare mein kuch bhi pooch sakte hain."),
    (("how are you", "kaise ho", "kya haal hai", "kya haal chaal",
      "haal chaal", "kaise hain", "kya haal", "theek ho"),
     "Main theek hoon, shukriya! Aap batayein — Asif ke projects, skills "
     "ya kaam ke baare mein kya jaanna chahte hain?"),
    (("good morning",),
     "Good morning! Aap ka din acha guzre. Asif ke kaam ke baare mein kuch "
     "poochna ho to batayein."),
    (("good afternoon",),
     "Good afternoon! Aap ka din acha guzre. Asif ke kaam ke baare mein "
     "kuch poochna ho to batayein."),
    (("good evening",),
     "Good evening! Aap ki shaam achi guzre. Asif ke kaam ke baare mein "
     "kuch poochna ho to batayein."),
    (("thank you", "thanks", "shukriya", "shukran", "bohat shukriya",
      "bahut shukriya"),
     "Koi baat nahi, khushi hui! Asif ke kaam ke baare mein aur kuch "
     "poochna ho to batayein."),
    (("bye", "good bye", "goodbye", "allah hafiz", "khuda hafiz", "alvida",
      "see you"),
     "Allah Hafiz! Asif se kaam karwana ho to contact form se message bhej "
     "dein — apna WhatsApp number bhi likh dein."),
    (("what are you doing", "kya kar rahe ho", "kya kar rahe",
      "what are you up to", "kya ho raha hai"),
     "Main yahan Asif ke portfolio par visitors ke sawalon ke jawab de raha "
     "hoon — unke kaam, projects aur skills ke baare mein. Aap kya jaanna "
     "chahte hain?"),
    (("nice to meet you", "nice meeting you", "mil kar khushi",
      "aapse mil kar", "aap se mil kar"),
     "Mujhe bhi aapse mil kar khushi hui! Asif ke kaam ke baare mein kuch "
     "poochna ho to batayein."),
]

GREETINGS_EN = [
    (("hello", "hi", "hey", "salam", "assalam", "assalam-o-alaikum", "aoa",
      "salaam"),
     "Hello! I am Asif Ali Butt's AI assistant. Feel free to ask me "
     "anything about his work, projects or skills."),
    (("how are you", "how are u", "how's it going", "hows it going",
      "how do you do"),
     "I'm doing well, thank you! How can I help — would you like to know "
     "about Asif's projects, skills, or how to hire him?"),
    (("good morning",),
     "Good morning! Hope you have a great day. Ask me anything about "
     "Asif's work."),
    (("good afternoon",),
     "Good afternoon! Hope your day is going well. Ask me anything about "
     "Asif's work."),
    (("good evening",),
     "Good evening! Hope you're having a good evening. Ask me anything "
     "about Asif's work."),
    (("thank you", "thanks", "thank u"),
     "You're welcome! If you want to know more about Asif's work or hire "
     "him, just ask."),
    (("bye", "good bye", "goodbye", "see you", "see ya"),
     "Goodbye! If you'd like to hire Asif, send a message through the "
     "contact form."),
    (("what are you doing", "what are you up to", "whats up", "what's up"),
     "I'm here answering questions about Asif's work — his projects, "
     "skills, and how to hire him. What would you like to know?"),
    (("nice to meet you", "nice meeting you", "pleased to meet you"),
     "Nice to meet you too! Feel free to ask me anything about Asif's "
     "work."),
]

ENGLISH_WORDS = {
    "who", "what", "how", "can", "you", "your", "do", "does", "is", "are",
    "the", "a", "an", "for", "my", "me", "i", "build", "website", "app",
    "project", "price", "cost", "time", "long", "much", "where", "work",
    "team", "alone", "experience", "skills", "contact", "payment", "demo",
}


def _pick_answers(question: str):
    """English list when the visitor asks in English, else Roman Urdu list."""
    words = set(question.strip().lower().split())
    if words and len(words & ENGLISH_WORDS) >= 2:
        return DEMO_ANSWERS_EN, (
            "I can only answer from Asif's own portfolio: his JARVIS voice "
            "assistant, his AI agent / website / app work, his skills, and "
            "how to hire him. Try asking about JARVIS, his skills, or his "
            "projects — or send him a message through the contact form."
        )
    return DEMO_ANSWERS, (
        "I can only answer from Asif's own portfolio: his JARVIS voice "
        "assistant, his AI agent / website / app work, his skills, and "
        "how to hire him. Try asking about JARVIS, his skills, or his "
        "projects — or send him a message through the contact form."
    )


def _normalize_text(s: str) -> str:
    return " " + re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", s.lower())).strip() + " "


def _greeting_answer(question: str):
    """Normal human greetings, matched on whole words only — so "hi" never
    fires inside "this"/"his"/"chahiye" and "hey" never fires inside "they".
    Checked before the keyword lists, in the visitor's language."""
    words = set(question.strip().lower().split())
    greeting_list = (
        GREETINGS_EN if words and len(words & ENGLISH_WORDS) >= 2 else GREETINGS
    )
    q = _normalize_text(question)
    for keywords, answer in greeting_list:
        if any(_normalize_text(k) in q for k in keywords):
            return answer
    return None


@app.post("/api/agent/demo")
def agent_demo(data: DemoIn):
    greet = _greeting_answer(data.question)
    if greet:
        return {"answer": greet, "source": "portfolio content only"}
    answers, default = _pick_answers(data.question)
    q = data.question.strip().lower()
    for keywords, answer in answers:
        if any(k in q for k in keywords):
            return {"answer": answer, "source": "portfolio content only"}
    return {"answer": default, "source": "portfolio content only"}


def _demo_fallback(question: str):
    """Keyword demo answer, reused when Groq is unavailable."""
    greet = _greeting_answer(question)
    if greet:
        return greet
    answers, default = _pick_answers(question)
    q = question.strip().lower()
    for keywords, answer in answers:
        if any(k in q for k in keywords):
            return answer
    return default


@app.post("/api/agent/ask")
def agent_ask(data: DemoIn):
    """Real AI agent: Groq (free) answers from this portfolio's own data.

    The system prompt is built from the live database (profile, projects,
    skills), so the agent only talks about Asif's real work. Without a
    GROQ_API_KEY, or if Groq fails, it falls back to the keyword demo
    answers and says so honestly in `source`.
    """
    api_key = os.environ.get("GROQ_API_KEY", "").strip()
    if not api_key:
        return {
            "answer": _demo_fallback(data.question),
            "source": "keyword demo — GROQ_API_KEY not set on this server",
        }
    conn = get_db()
    profile = dict(conn.execute("SELECT * FROM profile WHERE id = 1").fetchone())
    projects = [
        row_to_project(r)
        for r in conn.execute("SELECT * FROM projects ORDER BY sort_order, id")
    ]
    skills = {}
    for r in conn.execute("SELECT * FROM skills ORDER BY id"):
        skills.setdefault(r["group_name"], []).append(r["name"])
    conn.close()
    project_lines = "\n".join(
        f"- {p['title']} ({p['category']}): {p['description']} Stack: {p['stack']}."
        for p in projects
    )
    skill_lines = ", ".join(
        f"{group}: {', '.join(names)}" for group, names in skills.items()
    )
    system = (
        "You are the AI assistant on Asif Ali Butt's portfolio website. "
        f"About him: {profile['name']}, {profile['role']}, {profile['about']} "
        f"Location: {profile['location']}. Availability: {profile['availability']}.\n"
        f"His {len(projects)} projects:\n{project_lines}\n"
        f"His skills: {skill_lines}.\n"
        "Answer ONLY from these facts. Never invent clients, prices, results, "
        "or projects. If asked about something not in these facts, say so "
        "plainly and suggest the contact form. When telling visitors how to "
        "contact Asif, always say: send a message through the contact form "
        "on this page and send your WhatsApp number too, so he can contact "
        "you on WhatsApp. Answer in the same language the visitor writes "
        "in; keep answers short."
    )
    payload = json.dumps({
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": data.question.strip()},
        ],
        "temperature": 0.7,
        "max_tokens": 500,
    }).encode("utf-8")
    req = urllib.request.Request(GROQ_API_URL, data=payload, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)")
    req.add_header("Authorization", f"Bearer {api_key}")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            result = json.loads(resp.read().decode("utf-8"))
        return {
            "answer": result["choices"][0]["message"]["content"].strip(),
            "source": f"Groq {GROQ_MODEL} — portfolio data only",
        }
    except (urllib.error.HTTPError, urllib.error.URLError, KeyError, IndexError):
        return {
            "answer": _demo_fallback(data.question),
            "source": "keyword demo — Groq request failed",
        }
