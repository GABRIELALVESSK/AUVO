import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import type { DeskTicket } from '../types';

export const DeskPage: React.FC = () => {
  const { clients } = useApp();
  const [tickets, setTickets] = useState<DeskTicket[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ subject: '', client_id: '', priority: 'media', channel: 'Portal', description: '' });

  const load = async () => setTickets(await api.getDeskTickets());
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createDeskTicket(form);
    setModalOpen(false);
    setForm({ subject: '', client_id: '', priority: 'media', channel: 'Portal', description: '' });
    await load();
  };

  const changeStatus = async (id: number, status: string) => {
    await api.updateDeskTicket(id, { status });
    await load();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>IndiqueDesk — Chamados</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Central de solicitações de clientes e portal de atendimento</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Abrir Chamado
        </button>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Protocolo</th>
              <th>Assunto</th>
              <th>Cliente</th>
              <th>Canal</th>
              <th>Prioridade</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((tk) => (
              <tr key={tk.id}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{tk.code}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{tk.subject}</div>
                  <div style={{ fontSize: 11.5, color: '#6b7280' }}>{tk.description}</div>
                </td>
                <td>{tk.client_name || '—'}</td>
                <td>{tk.channel}</td>
                <td style={{ textTransform: 'capitalize' }}>{tk.priority}</td>
                <td>
                  <select
                    className="ir-select"
                    style={{ width: 150, padding: '4px 8px' }}
                    value={tk.status}
                    onChange={(e) => changeStatus(tk.id, e.target.value)}
                  >
                    <option value="aberto">Aberto</option>
                    <option value="em_atendimento">Em atendimento</option>
                    <option value="resolvido">Resolvido</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="ir-backdrop" onClick={() => setModalOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Novo Chamado IndiqueDesk</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Assunto *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <select className="ir-select" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Cliente...</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select className="ir-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </select>
                <select className="ir-select" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                  <option value="Portal">Portal</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="E-mail">E-mail</option>
                </select>
              </div>
              <textarea className="ir-textarea" rows={3} placeholder="Descrição do chamado..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-blue">Criar Chamado</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
