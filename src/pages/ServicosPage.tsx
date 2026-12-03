import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';

export const ServicosPage: React.FC = () => {
  const { services, refreshAll } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Vistoria',
    default_duration_min: '60',
    price: '250',
    description: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createService(form);
    setModalOpen(false);
    setForm({ name: '', category: 'Vistoria', default_duration_min: '60', price: '250', description: '' });
    await refreshAll();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Tipos de Tarefa / Serviços</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Catálogo de serviços e SLAs padrão</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Serviço
        </button>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Serviço</th>
              <th>Categoria</th>
              <th>Duração Padrão</th>
              <th>Valor Base</th>
              <th>Descrição</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td>{s.category}</td>
                <td>{s.default_duration_min} min</td>
                <td>R$ {Number(s.price).toFixed(2)}</td>
                <td style={{ color: '#6b7280' }}>{s.description}</td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ color: '#EF4444', padding: 5 }}
                    onClick={async () => {
                      await api.deleteService(s.id);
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
              <strong>Novo Serviço</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do serviço *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="Categoria" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <input className="ir-input" type="number" placeholder="Duração (min)" value={form.default_duration_min} onChange={(e) => setForm({ ...form, default_duration_min: e.target.value })} />
                <input className="ir-input" type="number" step="0.01" placeholder="Valor (R$)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <textarea className="ir-textarea" rows={2} placeholder="Descrição" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
