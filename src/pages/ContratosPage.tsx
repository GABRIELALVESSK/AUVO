import React, { useEffect, useState } from 'react';
import { Plus, CalendarPlus, X } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';

export const ContratosPage: React.FC = () => {
  const { clients, refreshTasks } = useApp();
  const [contracts, setContracts] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ client_id: '', title: '', frequency: 'mensal', monthly_value: '', next_visit_date: '2026-12-20' });
  const [msg, setMsg] = useState('');

  const load = async () => setContracts(await api.getContracts());
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createContract({ ...form, monthly_value: Number(form.monthly_value) });
    setModalOpen(false);
    setForm({ client_id: '', title: '', frequency: 'mensal', monthly_value: '', next_visit_date: '2026-12-20' });
    await load();
  };

  const handleGenerate = async (id: number) => {
    const task = await api.generateContractTask(id);
    await refreshTasks();
    setMsg(`Visita preventiva ${task.code} agendada na Agenda!`);
    setTimeout(() => setMsg(''), 3500);
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Contratos & Planos Preventivos (PMOC)</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Controle de contratos recorrentes e geração automática de visitas</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Contrato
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
              <th>Contrato</th>
              <th>Cliente</th>
              <th>Frequência</th>
              <th>Próxima Visita</th>
              <th>Valor Mensal</th>
              <th style={{ textAlign: 'right' }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{c.code}</td>
                <td style={{ fontWeight: 600 }}>{c.title}</td>
                <td>{c.client_name || '—'}</td>
                <td style={{ textTransform: 'capitalize' }}>{c.frequency}</td>
                <td>{c.next_visit_date}</td>
                <td style={{ fontWeight: 700 }}>R$ {Number(c.monthly_value).toFixed(2)}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-purple" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => handleGenerate(c.id)}>
                    <CalendarPlus size={13} /> Gerar OS Preventiva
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
              <strong>Novo Contrato Recorrente</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do contrato *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <select className="ir-select" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Cliente...</option>
                  {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.name}</option>)}
                </select>
                <select className="ir-select" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                  <option value="mensal">Mensal</option>
                  <option value="trimestral">Trimestral</option>
                  <option value="semestral">Semestral</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" type="number" step="0.01" required placeholder="Valor mensal (R$)" value={form.monthly_value} onChange={(e) => setForm({ ...form, monthly_value: e.target.value })} />
                <input className="ir-input" type="date" value={form.next_visit_date} onChange={(e) => setForm({ ...form, next_visit_date: e.target.value })} />
              </div>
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
