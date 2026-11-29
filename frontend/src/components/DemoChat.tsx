import { useRef, useState } from 'react';
import { askAgent, askAgentDemo } from '../api';
import {
  EXTRA_EN,
  EXTRA_RU,
  GREETINGS_EN,
  GREETINGS_RU,
  KNOWLEDGE_EN,
  KNOWLEDGE_RU,
  type KnowledgeEntry,
} from '../knowledge';

// "Try the agent, live" — the chat box is the only thing visible on the
// page. No suggested questions, no FAQ list. All knowledge below is hidden.
// Behaviour:
//  - backend reachable  -> POST /api/agent/ask, label "Live AI (Groq)"
//    (or "Demo answers" when the backend itself says it fell back)
//  - backend unreachable -> built-in keyword answers, label "Demo answers"
// The agent only answers from the portfolio's own facts.

const ENGLISH_WORDS = new Set([
  'who', 'what', 'how', 'can', 'you', 'your', 'do', 'does', 'is', 'are',
  'the', 'a', 'an', 'for', 'my', 'me', 'i', 'build', 'website', 'app',
  'project', 'price', 'cost', 'time', 'long', 'much', 'where', 'work',
  'team', 'alone', 'experience', 'skills', 'contact', 'payment', 'demo',
]);

const RU_DEFAULT =
  'I can only answer from Asif\'s own portfolio: his JARVIS voice assistant, his AI agent / website / app work, his skills, and how to hire him. Try asking about JARVIS, his skills, or his projects — or send him a message through the contact form.';
const EN_DEFAULT =
  'I can only answer from Asif\'s own portfolio: his JARVIS voice assistant, his AI agent / website / app work, his skills, and how to hire him. Try asking about JARVIS, his skills, or his projects — or send him a message through the contact form.';

function isEnglish(question: string): boolean {
  const words = new Set(question.trim().toLowerCase().split(/\s+/));
  if (!words.size) return true;
  let hits = 0;
  for (const w of words) if (ENGLISH_WORDS.has(w)) hits++;
  return hits >= 2;
}

function normalizeText(s: string): string {
  return ` ${s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

function greetingAnswer(question: string): string | null {
  // Greetings are matched on whole words only, so "hi" never fires inside
  // "this" / "his" / "chahiye" / "nahi" and "hey" never fires inside "they".
  const q = normalizeText(question);
  const list = isEnglish(question) ? GREETINGS_EN : GREETINGS_RU;
  for (const entry of list) {
    if (entry.keys.some((k) => q.includes(normalizeText(k)))) return entry.answer;
  }
  return null;
}

export function localAnswer(question: string): string {
  const greet = greetingAnswer(question);
  if (greet) return greet;
  const q = question.trim().toLowerCase();
  const english = isEnglish(question);
  // Extra pairs first: they are more specific than the general list.
  const lists: KnowledgeEntry[][] = english
    ? [EXTRA_EN, KNOWLEDGE_EN]
    : [EXTRA_RU, KNOWLEDGE_RU];
  for (const list of lists) {
    for (const entry of list) {
      if (entry.keys.some((k) => q.includes(k))) return entry.answer;
    }
  }
  return english ? EN_DEFAULT : RU_DEFAULT;
}

interface Msg {
  from: 'user' | 'agent' | 'system';
  text: string;
}

export default function DemoChat({ backendReachable }: { backendReachable: boolean }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: 'system',
      text: 'Ask me about Asif — his work, projects, skills, or how to hire him.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<'live' | 'demo' | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const scrollDown = () => {
    requestAnimationFrame(() => {
      const el = logRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    setInput('');
    setBusy(true);
    setMessages((m) => [...m, { from: 'user', text: question }]);
    scrollDown();

    let answer: string;
    let live = false;
    if (backendReachable) {
      try {
        const res = await askAgent(question);
        answer = res.answer;
        live = res.source.toLowerCase().startsWith('groq');
        if (!live) {
          // Backend fell back to its keyword demo; keep its answer, label demo.
          answer = res.answer;
        }
      } catch {
        try {
          const res = await askAgentDemo(question);
          answer = res.answer;
        } catch {
          answer = localAnswer(question);
        }
        live = false;
      }
    } else {
      answer = localAnswer(question);
    }
    setSource(live ? 'live' : 'demo');
    setMessages((m) => [...m, { from: 'agent', text: answer }]);
    setBusy(false);
    scrollDown();
  };

  return (
    <div className="panel chat-panel">
      <h3>Try the agent, live</h3>
      <p className="panel-sub">
        Ask about Asif&apos;s work, projects, skills, or hiring him — in English or Roman Urdu.
      </p>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.from}`}>
            {m.text}
          </div>
        ))}
        {busy && <div className="chat-msg agent">Thinking…</div>}
      </div>
      <form className="chat-form" onSubmit={send}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something…"
          aria-label="Ask the agent"
        />
        <button className="btn btn-primary" type="submit" disabled={busy}>
          Send
        </button>
      </form>
      <p className="chat-source">
        {source === 'live' ? (
          <>
            Source: <b>Live AI (Groq)</b> — answering from Asif&apos;s portfolio data.
          </>
        ) : source === 'demo' ? (
          <>
            Source: <b className="demo">Demo answers</b> — built-in answers from the
            portfolio. Connect the backend for the live AI agent.
          </>
        ) : (
          'Answers come only from Asif\u2019s portfolio — no invented clients, prices or results.'
        )}
      </p>
    </div>
  );
}
