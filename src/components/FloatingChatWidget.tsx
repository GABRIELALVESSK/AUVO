import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { api } from '../api/client';
import type { ChatMessage } from '../types';

export const FloatingChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (open) {
      api.getChatMessages().then(setMessages).catch(() => {});
    }
  }, [open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const msg = await api.sendChatMessage({
      channel_name: 'Operação Campo - Zona Sul',
      sender_name: 'Gabriel (Gestor)',
      sender_role: 'Gestor',
      message: text.trim(),
    });
    setMessages((prev) => [...prev, msg]);
    setText('');
  };

  return (
    <>
      {open && (
        <div
          className="ir-card"
          style={{
            position: 'fixed',
            right: 20,
            bottom: 80,
            width: 340,
            height: 410,
            zIndex: 75,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 14px 36px rgba(0,0,0,0.2)',
          }}
        >
          <div
            style={{
              background: 'var(--ir-purple)',
              color: '#fff',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>IndiqueChat • Equipe</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Canal Operação Campo</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', color: '#fff', padding: 2 }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ flex: 1, padding: 12, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, background: '#f9fafb' }}>
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  background: m.sender_role === 'Gestor' ? '#f0e8ff' : '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 8,
                  padding: '7px 10px',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#5C17D6' }}>{m.sender_name}</div>
                <div style={{ fontSize: 12.5, marginTop: 2 }}>{m.message}</div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            style={{ padding: 10, borderTop: '1px solid var(--ir-border)', display: 'flex', gap: 6, background: '#fff' }}
          >
            <input
              className="ir-input"
              placeholder="Mensagem para a equipe..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="btn btn-purple" style={{ padding: '7px 11px' }}>
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      <button
        className="ir-fab-chat"
        onClick={() => setOpen((v) => !v)}
        title="IndiqueChat / Suporte"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </>
  );
};
