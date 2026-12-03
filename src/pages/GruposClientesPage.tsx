import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X, FolderTree } from 'lucide-react';
import { api } from '../api/client';

export const GruposClientesPage: React.FC = () => {
  const [groups, setGroups] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#5C17D6' });

  const load = async () => setGroups(await api.getClientGroups());
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createClientGroup(form);
    setModalOpen(false);
    setForm({ name: '', description: '', color: '#5C17D6' });
    await load();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Gerenciar Grupos de Clientes</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Agrupamento de clientes por carteira, região ou perfil</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Grupo
        </button>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Cor</th>
              <th>Nome do Grupo</th>
              <th>Descrição</th>
              <th>Clientes Vinculados</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g.id}>
                <td>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      background: g.color,
                    }}
                  />
                </td>
                <td style={{ fontWeight: 700 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FolderTree size={14} color={g.color} /> {g.name}
                  </span>
                </td>
                <td style={{ color: '#4b5563' }}>{g.description}</td>
                <td>
                  <span className="badge badge-agendada">{g.total_clients || 0} clientes</span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ color: '#EF4444', padding: 5 }}
                    onClick={async () => {
                      await api.deleteClientGroup(g.id);
                      await load();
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
              <strong>Novo Grupo de Clientes</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do grupo *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="ir-input" placeholder="Descrição" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Cor:</label>
                <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-blue">Salvar Grupo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
