import { useState } from 'react';
import { postMessage } from '../api';

// Contact form: name, email, WhatsApp number, message.
// At least one of email / WhatsApp is required, so Asif can reply.
// Sends to the Python backend (POST /api/messages) when it is reachable;
// otherwise the message is kept in this browser's inbox (Edit Mode) and the
// visitor is told plainly that the backend is offline.
export default function ContactForm({
  backendReachable,
  onLocalMessage,
}: {
  backendReachable: boolean;
  onLocalMessage: (m: { name: string; contact: string; message: string; created_at: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setNote({ kind: 'err', text: 'Please fill in your name and message.' });
      return;
    }
    if (!email.trim() && !whatsapp.trim()) {
      setNote({
        kind: 'err',
        text: 'Please add your email or your WhatsApp number so Asif can reply.',
      });
      return;
    }
    setBusy(true);
    setNote(null);
    const contact = [email.trim(), whatsapp.trim()].filter(Boolean).join(' · ');
    const payload = { name: name.trim(), contact, message: message.trim() };
    try {
      await postMessage(payload);
      setNote({
        kind: 'ok',
        text: 'Message sent — Asif reads every message in his inbox.',
      });
      setName('');
      setEmail('');
      setWhatsapp('');
      setMessage('');
    } catch {
      // Backend offline: keep it locally so it is not lost.
      onLocalMessage({ ...payload, created_at: new Date().toISOString() });
      setNote({
        kind: 'ok',
        text: 'Backend is offline, so your message was saved in this browser instead — please also reach Asif again when the backend is back.',
      });
      setName('');
      setEmail('');
      setWhatsapp('');
      setMessage('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={send}>
      <div className="field">
        <label htmlFor="cf-name">Your name</label>
        <input id="cf-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="cf-email">Your email</label>
        <input
          id="cf-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div className="field">
        <label htmlFor="cf-whatsapp">Your WhatsApp number</label>
        <input
          id="cf-whatsapp"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="+92 3XX XXXXXXX"
        />
      </div>
      <div className="field">
        <label htmlFor="cf-message">Message</label>
        <textarea
          id="cf-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What do you want built?"
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? 'Sending…' : 'Send message'}
      </button>
      {note && <p className={`form-note ${note.kind}`}>{note.text}</p>}
      {!backendReachable && !note && (
        <p className="form-note muted">
          Backend is offline — messages are saved in this browser for now.
        </p>
      )}
    </form>
  );
}
