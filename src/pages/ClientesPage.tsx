import React, { useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';

export const ClientesPage: React.FC = () => {
  const { clients, refreshAll } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    cnpj_cpf: '',
    segment: 'Condomínio Residencial',
    address: '',
    neighborhood: '',
    contact_name: '',
    phone: '',
    email: '',
  });

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.address || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.neighborhood || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createClient(form);
    setModalOpen(false);
    setForm({
      name: '',
      cnpj_cpf: '',
      segment: 'Condomínio Residencial',
      address: '',
      neighborhood: '',
      contact_name: '',
      phone: '',
      email: '',
    });
    await refreshAll();
  };

  const handleDelete = async (id: number) => {
    await api.deleteClient(id);
    await refreshAll();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Clientes</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>{filtered.length} clientes cadastrados no banco</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Cliente
        </button>
      </div>

      <div className="ir-card" style={{ padding: 12, marginBottom: 12 }}>
        <div style={{ position: 'relative', maxWidth: 380 }}>
          <Search size={15} color="#9ca3af" style={{ position: 'absolute', left: 10, top: 9 }} />
          <input
            className="ir-input"
            style={{ paddingLeft: 32 }}
            placeholder="Buscar cliente, endereço ou bairro..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Nome / Condomínio</th>
              <th>Segmento</th>
              <th>Endereço</th>
              <th>Contato</th>
              <th>OS / Equip.</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>
                  <div style={{ fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{c.cnpj_cpf}</div>
                </td>
                <td>{c.segment}</td>
                <td>
                  <div>{c.address}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>
                    {c.neighborhood} • {c.city}/{c.state}
                  </div>
                </td>
                <td>
                  <div>{c.contact_name}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{c.phone}</div>
                </td>
                <td>
                  <span className="badge badge-agendada">{c.total_tasks || 0} OS</span>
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
              <strong>Novo Cliente</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do Cliente / Imóvel *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="CNPJ / CPF" value={form.cnpj_cpf} onChange={(e) => setForm({ ...form, cnpj_cpf: e.target.value })} />
                <input className="ir-input" placeholder="Segmento" value={form.segment} onChange={(e) => setForm({ ...form, segment: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <input className="ir-input" required placeholder="Endereço completo *" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                <input className="ir-input" placeholder="Bairro" value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="ir-input" placeholder="Nome do contato" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
                <input className="ir-input" placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-blue">Salvar Cliente</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
