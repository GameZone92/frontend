import { useEffect, useRef, useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { Ico } from './Art';

// Local-only chat drawer (no backend). Messages live for the session.
export default function ChatPanel({ open, onClose }) {
  const { user } = useWallet();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight);
  }, [messages]);

  function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setMessages((m) => [...m, { id: crypto.randomUUID(), name: user?.name ?? 'Guest', body, at: Date.now() }]);
    setText('');
  }

  return (
    <aside className={`chat ${open ? 'is-open' : ''}`} aria-label="Chat" aria-hidden={!open}>
      <header className="chat__head">
        <b><Ico name="chat" size={18} /> Chat</b>
        <button className="icon-btn" onClick={onClose} aria-label="Close chat">
          <Ico name="close" size={18} />
        </button>
      </header>
      <div className="chat__list" ref={listRef}>
        {messages.length === 0 ? (
          <p className="chat__empty muted">Be the first to say hi.</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="chat__msg">
              <span className="chat__name">{m.name}</span>
              <p>{m.body}</p>
            </div>
          ))
        )}
      </div>
      <p className="chat__rules muted small">Be respectful. No harassment, hate speech or personal attacks.</p>
      <form className="chat__form" onSubmit={send}>
        <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Say something…" maxLength={200} tabIndex={open ? 0 : -1} />
        <button className="btn btn--primary" type="submit" aria-label="Send" tabIndex={open ? 0 : -1}>
          <Ico name="send" size={18} />
        </button>
      </form>
    </aside>
  );
}
