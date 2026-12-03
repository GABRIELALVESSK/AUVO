import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { api } from '../api/client';
import type { ChatMessage } from '../types';

export const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [channel, setChannel] = useState('Operação Campo - Zona Sul');
  const [text, setText] = useState('');

  useEffect(() => {
    api.getChatMessages().then(setMessages).catch(() => {});
  }, []);

  const filtered = messages.filter((m) => m.channel_name === channel);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const msg = await api.sendChatMessage({
      channel_name: channel,
      sender_name: 'Gabriel (Gestor)',
      sender_role: 'Gestor',
      message: text.trim(),
    });
    setMessages((prev) => [...prev, msg]);
    setText('');
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>IndiqueChat — Comunicação Interna</h2>
      <div className="ir-card" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', height: 520, overflow: 'hidden' }}>
        <div style={{ borderRight: '1px solid var(--ir-border)', background: '#fafbfc', padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {['Operação Campo - Zona Sul', 'Suporte Indique Rotas'].map((ch) => (
            <button
              key={ch}
              onClick={() => setChannel(ch)}
              style={{
                padding: '9px 10px',
                borderRadius: 6,
                border: 'none',
                textAlign: 'left',
                fontWeight: channel === ch ? 700 : 500,
                background: channel === ch ? '#f0e8ff' : 'transparent',
                color: channel === ch ? 'var(--ir-purple)' : '#374151',
              }}
            >
              # {ch}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ir-border)', fontWeight: 700 }}>
            # {channel}
          </div>
          <div style={{ flex: 1, padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, background: '#f9fafb' }}>
            {filtered.map((m) => (
              <div key={m.id} className="ir-card" style={{ padding: '10px 12px', maxWidth: '75%' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ir-purple)' }}>
                  {m.sender_name} • <span style={{ color: '#9ca3af', fontWeight: 400 }}>{m.sender_role}</span>
                </div>
                <div style={{ marginTop: 4 }}>{m.message}</div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} style={{ padding: 12, borderTop: '1px solid var(--ir-border)', display: 'flex', gap: 8 }}>
            <input className="ir-input" placeholder="Digite sua mensagem..." value={text} onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="btn btn-purple"><Send size={14} /> Enviar</button>
          </form>
        </div>
      </div>
    </div>
  );
};
