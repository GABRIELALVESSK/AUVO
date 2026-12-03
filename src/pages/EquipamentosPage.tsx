import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';

export const EquipamentosPage: React.FC = () => {
  const { equipments, clients, refreshAll } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    brand: '',
    model: '',
    serial_number: '',
    client_id: '',
    next_maintenance: '2027-01-15',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createEquipment(form);
    setModalOpen(false);
    setForm({ name: '', brand: '', model: '', serial_number: '', client_id: '', next_maintenance: '2027-01-15' });
    await refreshAll();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Equipamentos</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>{equipments.length} ativos vinculados aos clientes</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Equipamento
        </button>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Equipamento</th>
              <th>Marca / Modelo</th>
              <th>Cliente</th>
              <th>Próxima Manutenção</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {equipments.map((eq) => (
              <tr key={eq.id}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{eq.code}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{eq.name}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>SN: {eq.serial_number || '—'}</div>
                </td>
                <td>
                  {eq.brand} {eq.model}
                </td>
                <td>{eq.client_name || '—'}</td>
                <td>{eq.next_maintenance || '—'}</td>
                <td>
                  <span className={`badge ${eq.status === 'ativo' ? 'badge-finalizada' : 'badge-em_andamento'}`}>
                    {eq.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ color: '#EF4444', padding: 5 }}
                    onClick={async () => {
                      await api.deleteEquipment(eq.id);
                      await refreshAll();
                    }}
                  >
                    <Trash2 size={14} />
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
              <strong>Novo Equipamento</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do equipamento *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="Marca" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                <input className="ir-input" placeholder="Modelo" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="Nº de Série" value={form.serial_number} onChange={(e) => setForm({ ...form, serial_number: e.target.value })} />
                <select className="ir-select" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Cliente (opcional)</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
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
