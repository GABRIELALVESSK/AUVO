import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';

export const ColaboradoresPage: React.FC = () => {
  const { collaborators, refreshAll } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: 'Vistoriador',
    email: '',
    phone: '',
    km_rate: '1.45',
    avatar_color: '#5C17D6',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createCollaborator({ ...form, km_rate: Number(form.km_rate) });
    setModalOpen(false);
    setForm({ name: '', role: 'Vistoriador', email: '', phone: '', km_rate: '1.45', avatar_color: '#5C17D6' });
    await refreshAll();
  };

  const handleDelete = async (id: number) => {
    await api.deleteCollaborator(id);
    await refreshAll();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Colaboradores</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>{collaborators.length} técnicos e vistoriadores</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Colaborador
        </button>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Colaborador</th>
              <th>Cargo</th>
              <th>Contato</th>
              <th>GPS / Bateria</th>
              <th>Valor KM</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {collaborators.map((c) => (
              <tr key={c.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: c.avatar_color,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 11,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {c.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td>{c.role}</td>
                <td>
                  <div>{c.email}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{c.phone}</div>
                </td>
                <td>
                  {c.gps_active ? 'GPS Ativo' : 'Offline'} • {c.battery_level}%
                </td>
                <td>R$ {Number(c.km_rate).toFixed(2)}/km</td>
                <td>
                  <span className="badge badge-agendada">{c.status.replace('_', ' ')}</span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-ghost" style={{ color: '#EF4444', padding: 5 }} onClick={() => handleDelete(c.id)}>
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
              <strong>Novo Colaborador</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome completo *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="Cargo" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
                <input className="ir-input" type="number" step="0.05" placeholder="Valor/KM (R$)" value={form.km_rate} onChange={(e) => setForm({ ...form, km_rate: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input className="ir-input" placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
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
