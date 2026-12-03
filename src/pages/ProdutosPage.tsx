import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/client';

export const ProdutosPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Materiais', stock_qty: '10', min_stock: '5', unit_price: '50' });

  const load = async () => setProducts(await api.getProducts());
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createProduct(form);
    setModalOpen(false);
    setForm({ name: '', category: 'Materiais', stock_qty: '10', min_stock: '5', unit_price: '50' });
    await load();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Produtos & Estoque</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Controle de peças e materiais com alerta de estoque mínimo</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Produto
        </button>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Estoque Atual</th>
              <th>Estoque Mínimo</th>
              <th>Preço Unitário</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const low = p.stock_qty <= p.min_stock;
              return (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{p.code}</td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>{p.category}</td>
                  <td>
                    <span className={`badge ${low ? 'badge-atrasada' : 'badge-finalizada'}`}>
                      {p.stock_qty} un {low ? '(Baixo)' : ''}
                    </span>
                  </td>
                  <td>{p.min_stock} un</td>
                  <td>R$ {Number(p.unit_price).toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-ghost" style={{ color: '#EF4444', padding: 5 }} onClick={async () => { await api.deleteProduct(p.id); await load(); }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="ir-backdrop" onClick={() => setModalOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Novo Produto</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do produto *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8 }}>
                <input className="ir-input" placeholder="Categoria" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <input className="ir-input" type="number" placeholder="Qtd" value={form.stock_qty} onChange={(e) => setForm({ ...form, stock_qty: e.target.value })} />
                <input className="ir-input" type="number" placeholder="Mínimo" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })} />
                <input className="ir-input" type="number" step="0.01" placeholder="R$" value={form.unit_price} onChange={(e) => setForm({ ...form, unit_price: e.target.value })} />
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
