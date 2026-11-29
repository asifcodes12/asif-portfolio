import { useEffect, useMemo, useState } from 'react';
import { PHOTO_DATA_URI } from './photo';
import NeuronBackground from './components/NeuronBackground';
import DemoChat from './components/DemoChat';
import ContactForm from './components/ContactForm';
import {
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  SERVICES,
  buildCvText,
  type Project,
  type SkillGroup,
} from './data';
import {
  DEFAULT_API_BASE,
  fetchDashboard,
  fetchMessages,
  fetchPortfolio,
  getApiBase,
  setApiBase,
  skillGroupsFromRecord,
  type DashboardResponse,
  type InboxMessage,
} from './api';

const EDITS_KEY = 'asif-portfolio-edits-v1';
const LOCAL_INBOX_KEY = 'asif-portfolio-local-inbox-v1';

interface Edits {
  profile?: typeof PROFILE;
  projects?: Project[];
}

function loadEdits(): Edits {
  try {
    return JSON.parse(localStorage.getItem(EDITS_KEY) || '{}') as Edits;
  } catch {
    return {};
  }
}

function loadLocalInbox(): InboxMessage[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_INBOX_KEY) || '[]') as InboxMessage[];
  } catch {
    return [];
  }
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Sample shape for the Agent Activity chart, shown when there is no
// real activity data yet.
const SAMPLE_ACTIVITY_7D = [12, 18, 9, 22, 16, 7, 14];

// Accepts the backend's activity_7d only when it is 7 real, non-negative
// numbers (or objects carrying a count/value). Anything else -> null, and
// the chart falls back to the sample above.
function parseActivity7d(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length !== 7) return null;
  const nums = raw.map((v) => {
    if (typeof v === 'number') return v;
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      const n = o.count ?? o.value ?? o.messages;
      return typeof n === 'number' ? n : NaN;
    }
    return NaN;
  });
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return null;
  return nums;
}

function useClock(): string {
  const [now, setNow] = useState('');
  useEffect(() => {
    const update = () =>
      setNow(
        new Date().toLocaleTimeString('en-PK', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
        }),
      );
    update();
    const t = setInterval(update, 20000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8">
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </svg>
  );
}

function BotIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8">
      <rect x="4" y="8" width="16" height="12" rx="2.5" />
      <path d="M12 8V4M12 4h.01M9 13h.01M15 13h.01M9 16.5h6" />
    </svg>
  );
}

function ServiceIcon({ kind }: { kind: string }) {
  return (
    <span className="service-icon">
      {kind === 'globe' ? <GlobeIcon /> : kind === 'phone' ? <PhoneIcon /> : <BotIcon />}
    </span>
  );
}

export default function App() {
  const edits = useMemo(loadEdits, []);
  const [profile, setProfile] = useState(edits.profile || PROFILE);
  const [projects, setProjects] = useState<Project[]>(edits.projects || PROJECTS);
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(SKILL_GROUPS);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [backendReachable, setBackendReachable] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [apiBase, setApiBaseInput] = useState(getApiBase());
  const [inbox, setInbox] = useState<InboxMessage[]>([]);
  const [localInbox, setLocalInbox] = useState<InboxMessage[]>(loadLocalInbox);
  const [photoMissing, setPhotoMissing] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    category: '',
    stack: '',
    description: '',
    link: '',
  });
  const clock = useClock();

  // Edit Mode is owner-only: it only exists when the page is opened with
  // ?edit=1. Plain visitors never see the button or the edit UI.
  const isOwner = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('edit') === '1';
    } catch {
      return false;
    }
  }, []);

  // Load live data from the Python backend when it is reachable; otherwise
  // the built-in data above stays on screen.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [portfolio, dash] = await Promise.all([fetchPortfolio(), fetchDashboard()]);
        if (cancelled) return;
        setBackendReachable(true);
        if (!edits.profile) {
          setProfile((p) => ({ ...p, ...portfolio.profile, experience: p.experience }));
        }
        if (!edits.projects) setProjects(portfolio.projects);
        setSkillGroups(skillGroupsFromRecord(portfolio.skills));
        setDashboard(dash);
        try {
          const msgs = await fetchMessages();
          if (!cancelled) setInbox(msgs.messages);
        } catch {
          // inbox is optional; the rest already loaded
        }
      } catch {
        if (!cancelled) setBackendReachable(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistEdits = (nextProfile: typeof PROFILE, nextProjects: Project[]) => {
    try {
      localStorage.setItem(
        EDITS_KEY,
        JSON.stringify({ profile: nextProfile, projects: nextProjects }),
      );
    } catch {
      // storage unavailable — edits stay for this visit only
    }
  };

  const updateProfile = (patch: Partial<typeof PROFILE>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    persistEdits(next, projects);
  };

  const addProject = () => {
    if (!newProject.title.trim()) return;
    const next: Project = {
      id: Math.max(0, ...projects.map((p) => p.id)) + 1,
      title: newProject.title.trim(),
      category: newProject.category.trim() || 'Project',
      stack: newProject.stack.trim(),
      description: newProject.description.trim(),
      status: 'done',
      link: newProject.link.trim(),
    };
    const list = [...projects, next];
    setProjects(list);
    persistEdits(profile, list);
    setNewProject({ title: '', category: '', stack: '', description: '', link: '' });
  };

  const deleteProject = (id: number) => {
    const list = projects.filter((p) => p.id !== id);
    setProjects(list);
    persistEdits(profile, list);
  };

  const addLocalMessage = (m: {
    name: string;
    contact: string;
    message: string;
    created_at: string;
  }) => {
    const item: InboxMessage = { id: Date.now(), ...m, is_read: 0 };
    const list = [item, ...localInbox];
    setLocalInbox(list);
    try {
      localStorage.setItem(LOCAL_INBOX_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const downloadCv = () => {
    const blob = new Blob([buildCvText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Asif-Ali-Butt-CV.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const skillsCount = skillGroups.reduce((n, g) => n + g.skills.length, 0);
  const messagesCount = backendReachable
    ? dashboard?.messages_count ?? inbox.length
    : undefined;

  // Real 7-day activity only when the backend is reachable AND returns 7
  // real values; otherwise the chart shows the sample shape.
  const realActivity = backendReachable
    ? parseActivity7d(dashboard?.activity_7d)
    : null;
  const chartValues = realActivity ?? SAMPLE_ACTIVITY_7D;
  const chartMax = Math.max(...chartValues, 1);

  // Trading-line clock: re-reads the browser clock every 60s so the
  // line tip creeps forward while the page stays open.
  const [chartNow, setChartNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setChartNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  // Combined bar + line chart geometry — one shared coordinate system
  // (viewBox 0 0 320 112, baseline y=88). Each weekday gets one slot;
  // all 7 bars stay fully filled and visible at all times. The LINE is
  // a thin trading-style zigzag: it enters from the left edge (before
  // Monday), zigzags up and down across the day tops, and stops at
  // TODAY. Today's weekday and the fraction of the day already passed
  // come fresh from the browser clock on every render (never
  // hardcoded), so the tip creeps slowly forward as time passes and
  // moves to the next day at midnight.
  const CHART_BASE = 88;
  const SLOT = 320 / 7;
  const BAR_W = 22;
  const chartBars = chartValues.map((v, i) => {
    const h = Math.max(5, (v / chartMax) * 72);
    const cx = SLOT * (i + 0.5);
    return { x: cx - BAR_W / 2, y: CHART_BASE - h, w: BAR_W, h, cx, cy: CHART_BASE - h };
  });
  const todayIndex = (chartNow.getDay() + 6) % 7; // Mon = 0 ... Sun = 6
  const dayFraction = (chartNow.getHours() + chartNow.getMinutes() / 60) / 24;
  // Zigzag helper: a peak/valley around a base y, clamped inside the
  // chart area (y grows downward, so "up" subtracts).
  const zigY = (base: number, up: boolean) =>
    Math.min(84, Math.max(10, base + (up ? -13 : 13)));
  // Build the zigzag points: enter at the left edge, pass through each
  // day top up to today, with a peak/valley halfway between days.
  const linePts: { x: number; y: number }[] = [];
  linePts.push({ x: 0, y: zigY(chartBars[0].cy, false) });
  linePts.push({
    x: chartBars[0].cx / 2,
    y: zigY((linePts[0].y + chartBars[0].cy) / 2, true),
  });
  for (let i = 0; i <= todayIndex; i++) {
    if (i > 0) {
      const midX = (chartBars[i - 1].cx + chartBars[i].cx) / 2;
      const midY = zigY((chartBars[i - 1].cy + chartBars[i].cy) / 2, i % 2 === 0);
      linePts.push({ x: midX, y: midY });
    }
    linePts.push({ x: chartBars[i].cx, y: chartBars[i].cy });
  }
  // The tip creeps from today's bar centre toward the next day as the
  // day passes; on Sunday it creeps toward the right edge instead.
  const nextCy =
    todayIndex < 6 ? chartBars[todayIndex + 1].cy : chartBars[todayIndex].cy;
  const tipX = Math.min(chartBars[todayIndex].cx + dayFraction * SLOT, 319);
  const tipY =
    chartBars[todayIndex].cy + (nextCy - chartBars[todayIndex].cy) * dayFraction;
  if (dayFraction > 0.001) linePts.push({ x: tipX, y: tipY });
  const linePath = linePts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const tip = linePts[linePts.length - 1];

  // Dense neuron network drawn BEHIND the chart (inside the same SVG,
  // so it can never cover the bars, line, dot or labels). Seeded RNG so
  // the network is stable across renders. ~30 nodes, linked when close —
  // lots of visible lines filling the gaps between the bars, slightly
  // brighter than the page background so they read clearly.
  const chartNeurons = useMemo(() => {
    let seed = 20261130;
    const rnd = () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const nodes = Array.from({ length: 30 }, () => ({
      x: 4 + rnd() * 312,
      y: 6 + rnd() * 80,
      r: 1.5 + rnd() * 1.1,
    }));
    const links: { x1: number; y1: number; x2: number; y2: number; a: number }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < 62) {
          links.push({
            x1: nodes[i].x,
            y1: nodes[i].y,
            x2: nodes[j].x,
            y2: nodes[j].y,
            a: (1 - d / 62) * 0.55,
          });
        }
      }
    }
    return { nodes, links };
  }, []);

  return (
    <div className="page">
      <NeuronBackground />
      <div className="content">
        <nav className="nav">
          <div className="nav-links">
            <a href="#projects">Projects</a>
            <a href="#about">About</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="nav-actions">
            <a className="btn btn-primary btn-small" href="#contact">
              Hire Me
            </a>
            {isOwner && (
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => setEditMode((v) => !v)}
                aria-pressed={editMode}
              >
                {editMode ? 'Editing: on' : 'Edit Mode'}
              </button>
            )}
          </div>
        </nav>
        <div className="circuit-line" />
        {isOwner && editMode && (
          <div className="edit-banner">
            Edit Mode is on. Changes you make here are saved in this browser.
            Visitors see the clean portfolio — use the backend (Edit Mode → API
            base URL) to make changes that stick for everyone.
          </div>
        )}

        <header className="hero" id="top">
          <div>
            <p className="hero-eyebrow">{profile.role}</p>
            <h2 className="glass-name hero-name">{profile.name}</h2>
            <h1>I build websites, apps and AI agents</h1>
            <p className="hero-sub">{profile.tagline}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#projects">
                View My Work
              </a>
              <button className="btn btn-outline" type="button" onClick={downloadCv}>
                Download CV
              </button>
            </div>
            <div className="pills">
              <span className="pill">
                <b>{projects.length} Projects Built</b>
              </span>
              <span className="pill">{profile.experience}</span>
              <span className="pill">{profile.availability}</span>
            </div>
            {backendReachable && (
              <div className="status-strip">
                <span className="dot" />
                Backend connected — showing live data
                <time>{clock} PKT</time>
              </div>
            )}
          </div>
          <div className="hero-photo-wrap">
            <div className="photo-frame">
              {photoMissing ? (
                <div className="photo-fallback">AB</div>
              ) : (
                <img
                  src={PHOTO_DATA_URI}
                  alt="Asif Ali Butt"
                  onError={() => setPhotoMissing(true)}
                />
              )}
            </div>
            <p className="photo-caption">Founder &amp; AI Engineer</p>
          </div>
        </header>

        <section>
          <div className="grid-2">
            <div className="panel">
              <h3>AI Agent Dashboard</h3>
              {backendReachable && <p className="panel-sub">Live • Updated now</p>}
              <div className="stat-row">
                <div className="stat">
                  <div className="num">{projects.length}</div>
                  <div className="lbl">Projects</div>
                </div>
                <div className="stat">
                  <div className="num">{skillsCount}</div>
                  <div className="lbl">Skills</div>
                </div>
                <div className="stat">
                  <div className="num">
                    {messagesCount === undefined ? '—' : messagesCount}
                  </div>
                  <div className="lbl">Messages</div>
                </div>
              </div>
              <div className="activity-chart">
                <div className="chart-head">
                  <span>Agent Activity</span>
                  <span className="chart-badge live">● Live</span>
                </div>
                <div className="combo-chart">
                  <svg viewBox="0 0 320 112" role="img" aria-label="Agent activity Monday to Sunday">
                    <defs>
                      <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6ea8ff" />
                        <stop offset="100%" stopColor="#2f7bff" />
                      </linearGradient>
                    </defs>
                    <g aria-hidden="true">
                      {chartNeurons.links.map((l, i) => (
                        <line
                          key={i}
                          x1={l.x1}
                          y1={l.y1}
                          x2={l.x2}
                          y2={l.y2}
                          stroke={`rgba(110, 168, 255, ${l.a.toFixed(2)})`}
                          strokeWidth="1"
                        />
                      ))}
                      {chartNeurons.nodes.map((n, i) => (
                        <circle
                          key={i}
                          cx={n.x}
                          cy={n.y}
                          r={n.r}
                          fill="rgba(150, 195, 255, 0.9)"
                        />
                      ))}
                    </g>
                    {[26, 50, 74].map((y) => (
                      <line key={y} x1="0" y1={y} x2="320" y2={y} className="combo-grid" />
                    ))}
                    <line x1="0" y1="88" x2="320" y2="88" className="combo-base" />
                    {chartBars.map((b, i) => (
                      <rect
                        key={WEEKDAYS[i]}
                        x={b.x}
                        y={b.y}
                        width={b.w}
                        height={b.h}
                        rx="3"
                        fill="url(#barFill)"
                        className="combo-bar"
                      >
                        <title>{`${WEEKDAYS[i]}: ${chartValues[i]}`}</title>
                      </rect>
                    ))}
                    <path
                      className="line-path"
                      d={linePath}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      className="line-pulse"
                      cx={tip.x}
                      cy={tip.y}
                      r="7"
                      fill="#3ddc97"
                    />
                    <circle
                      cx={tip.x}
                      cy={tip.y}
                      r="4"
                      fill="#ff3b30"
                      stroke="#0b101d"
                      strokeWidth="1.5"
                    />
                    {WEEKDAYS.map((d, i) => (
                      <text
                        key={d}
                        x={SLOT * (i + 0.5)}
                        y="104"
                        textAnchor="middle"
                        className="combo-day"
                      >
                        {d}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>
            </div>
            <div className="service-cards">
              {SERVICES.map((s) => (
                <div className="service-card" key={s.title}>
                  <h4>
                    <ServiceIcon kind={s.icon} />
                    {s.title}
                  </h4>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="projects">
          <h2 className="section-title">Projects</h2>
          <p className="section-sub">
            {projects.length} selected projects — AI agents, dashboards and web
            apps, built end to end with React and Python.
          </p>
          <div className="project-grid">
            {projects.map((p) => (
              <article className="project-card" key={p.id}>
                <span className="project-cat">{p.category}</span>
                <h4>{p.title}</h4>
                <p>{p.description}</p>
                <span className="project-stack">{p.stack}</span>
                <div className="project-foot">
                  <span className="status-badge">
                    {p.status === 'building' ? 'Building' : 'Done'}
                  </span>
                  {p.link ? (
                    <a
                      className="project-link"
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub →
                    </a>
                  ) : (
                    <span />
                  )}
                  {editMode && (
                    <button
                      className="btn btn-ghost btn-small"
                      type="button"
                      onClick={() => deleteProject(p.id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <DemoChat backendReachable={backendReachable} />
        </section>

        <section id="about">
          <h2 className="section-title">About</h2>
          <p className="about-text">{profile.about}</p>
        </section>

        <section id="experience">
          <h2 className="section-title">Experience &amp; Skills</h2>
          <p className="section-sub">
            {profile.experience} building websites, apps and AI agents. Based in{' '}
            {profile.location}.
          </p>
          <div className="skill-grid">
            {skillGroups.map((g) => (
              <div className="skill-group panel" key={g.group}>
                <h4>{g.group}</h4>
                <div className="skill-chips">
                  {g.skills.map((s) => (
                    <span className="chip" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact">
          <h2 className="section-title">Contact</h2>
          <p className="section-sub">
            Tell me what you want built — and your WhatsApp number, so I can
            reach you there.
          </p>
          <div className="contact-grid">
            <div className="contact-info panel">
              <h3 style={{ marginTop: 0 }}>Let&apos;s build it</h3>
              <p>
                I am {profile.availability.toLowerCase()}. Send your project
                details through the form, with your WhatsApp number, and I will
                get back to you.
              </p>
              <p>
                GitHub:{' '}
                <a href={PROFILE.github} target="_blank" rel="noreferrer">
                  github.com/asifcodes12
                </a>
              </p>
              <p style={{ marginBottom: 0 }}>
                Location: {profile.location} · Working online, worldwide.
              </p>
            </div>
            <div className="panel">
              <ContactForm onLocalMessage={addLocalMessage} />
            </div>
          </div>
        </section>

        {isOwner && editMode && (
          <section>
            <div className="edit-panel">
              <h3>Edit portfolio</h3>
              <div className="edit-grid">
                <div className="field">
                  <label htmlFor="ed-name">Name</label>
                  <input
                    id="ed-name"
                    value={profile.name}
                    onChange={(e) => updateProfile({ name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ed-role">Role</label>
                  <input
                    id="ed-role"
                    value={profile.role}
                    onChange={(e) => updateProfile({ role: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ed-tagline">Tagline</label>
                  <input
                    id="ed-tagline"
                    value={profile.tagline}
                    onChange={(e) => updateProfile({ tagline: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ed-exp">Experience</label>
                  <input
                    id="ed-exp"
                    value={profile.experience}
                    onChange={(e) => updateProfile({ experience: e.target.value })}
                  />
                </div>
              </div>
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor="ed-about">About</label>
                <textarea
                  id="ed-about"
                  value={profile.about}
                  onChange={(e) => updateProfile({ about: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-api">Backend API base URL</label>
                <input
                  id="ed-api"
                  value={apiBase}
                  onChange={(e) => setApiBaseInput(e.target.value)}
                  placeholder={DEFAULT_API_BASE}
                />
              </div>
              <div className="edit-row">
                <button
                  className="btn btn-primary btn-small"
                  type="button"
                  onClick={() => {
                    setApiBase(apiBase || DEFAULT_API_BASE);
                    window.location.reload();
                  }}
                >
                  Save API URL &amp; reload
                </button>
                <button
                  className="btn btn-ghost btn-small"
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem(EDITS_KEY);
                    } catch {
                      // ignore
                    }
                    window.location.reload();
                  }}
                >
                  Reset my edits
                </button>
              </div>

              <h3 style={{ marginTop: 26 }}>Add a project</h3>
              <div className="edit-grid">
                <div className="field">
                  <label htmlFor="np-title">Title</label>
                  <input
                    id="np-title"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="np-cat">Category</label>
                  <input
                    id="np-cat"
                    value={newProject.category}
                    onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="np-stack">Stack</label>
                  <input
                    id="np-stack"
                    value={newProject.stack}
                    onChange={(e) => setNewProject({ ...newProject, stack: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="np-link">Link</label>
                  <input
                    id="np-link"
                    value={newProject.link}
                    onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="np-desc">Description</label>
                <textarea
                  id="np-desc"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                />
              </div>
              <button className="btn btn-primary btn-small" type="button" onClick={addProject}>
                + Add project
              </button>

              <h3 style={{ marginTop: 26 }}>Inbox</h3>
              <p className="panel-sub" style={{ margin: 0 }}>
                {backendReachable
                  ? 'Messages from the backend inbox.'
                  : 'Messages saved in this browser.'}
              </p>
              <div className="inbox-list">
                {(backendReachable ? inbox : localInbox).length === 0 ? (
                  <p className="form-note muted">No messages yet.</p>
                ) : (
                  (backendReachable ? inbox : localInbox).map((m) => (
                    <div className="inbox-item" key={m.id}>
                      <div className="meta">
                        {m.name} · {m.contact} ·{' '}
                        {new Date(m.created_at).toLocaleString()}
                      </div>
                      {m.message}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        <footer>
          <span>© 2026 — {profile.role}</span>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            github.com/asifcodes12
          </a>
        </footer>
      </div>
    </div>
  );
}
