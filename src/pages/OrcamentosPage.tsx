import React, { useEffect, useState } from 'react';
import { Plus, CalendarPlus, X } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';

export const OrcamentosPage: React.FC = () => {
  const { clients, refreshTasks } = useApp();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ client_id: '', title: '', total_value: '', valid_until: '2026-12-30', notes: '' });
  const [msg, setMsg] = useState('');

  const load = async () => setBudgets(await api.getBudgets());
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createBudget({ ...form, total_value: Number(form.total_value) });
    setModalOpen(false);
    setForm({ client_id: '', title: '', total_value: '', valid_until: '2026-12-30', notes: '' });
    await load();
  };

  const handleConvert = async (id: number) => {
    const task = await api.convertBudgetToTask(id, '2026-12-04');
    await load();
    await refreshTasks();
    setMsg(`Orçamento aprovado e convertido em ${task.code}!`);
    setTimeout(() => setMsg(''), 3500);
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Orçamentos</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Propostas comerciais com conversão direta em Ordem de Serviço</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Orçamento
        </button>
      </div>

      {msg && (
        <div style={{ padding: '10px 14px', background: '#dcfce7', color: '#166534', borderRadius: 6, marginBottom: 12, fontWeight: 600 }}>
          {msg}
        </div>
      )}

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Título</th>
              <th>Cliente</th>
              <th>Validade</th>
              <th>Valor</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {budgets.map((b) => (
              <tr key={b.id}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{b.code}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{b.title}</div>
                  <div style={{ fontSize: 11.5, color: '#6b7280' }}>{b.notes}</div>
                </td>
                <td>{b.client_name || '—'}</td>
                <td>{b.valid_until}</td>
                <td style={{ fontWeight: 700 }}>R$ {Number(b.total_value).toFixed(2)}</td>
                <td>
                  <span className={`badge ${b.status === 'aprovado' ? 'badge-finalizada' : 'badge-em_andamento'}`}>
                    {b.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-purple" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => handleConvert(b.id)}>
                    <CalendarPlus size={13} /> Gerar OS
                  </button>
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
              <strong>Novo Orçamento</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Título do orçamento *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <select className="ir-select" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Cliente...</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input className="ir-input" type="number" step="0.01" required placeholder="Valor (R$)" value={form.total_value} onChange={(e) => setForm({ ...form, total_value: e.target.value })} />
                <input className="ir-input" type="date" value={form.valid_until} onChange={(e) => setForm({ ...form, valid_until: e.target.value })} />
              </div>
              <textarea className="ir-textarea" rows={2} placeholder="Observações..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-blue">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
