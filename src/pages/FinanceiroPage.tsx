import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import type { FinancialEntry } from '../types';

export const FinanceiroPage: React.FC = () => {
  const [entries, setEntries] = useState<FinancialEntry[]>([]);
  const [tab, setTab] = useState<'todos' | 'receita' | 'despesa' | 'reembolso_km'>('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'receita',
    description: '',
    category: 'Serviços',
    amount: '',
    due_date: '2026-12-15',
    payment_method: 'PIX',
  });

  const load = async () => {
    const data = await api.getFinancial();
    setEntries(data);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = entries.filter((e) => (tab === 'todos' ? true : e.type === tab));

  const totalReceitas = entries
    .filter((e) => e.type === 'receita')
    .reduce((acc, e) => acc + Number(e.amount), 0);
  const totalDespesas = entries
    .filter((e) => e.type !== 'receita')
    .reduce((acc, e) => acc + Number(e.amount), 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createFinancial({ ...form, amount: Number(form.amount) });
    setModalOpen(false);
    setForm({ type: 'receita', description: '', category: 'Serviços', amount: '', due_date: '2026-12-15', payment_method: 'PIX' });
    await load();
  };

  const markPaid = async (id: number) => {
    await api.updateFinancial(id, { status: 'pago' });
    await load();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Financeiro</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Faturamento, contas a pagar e reembolso de KM</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Lançamento
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 14 }}>
        <div className="ir-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Receitas Previstas</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#10B981', marginTop: 4 }}>
            R$ {totalReceitas.toFixed(2)}
          </div>
        </div>
        <div className="ir-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Despesas & Reembolsos KM</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#EF4444', marginTop: 4 }}>
            R$ {totalDespesas.toFixed(2)}
          </div>
        </div>
        <div className="ir-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Saldo Líquido</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ir-purple)', marginTop: 4 }}>
            R$ {(totalReceitas - totalDespesas).toFixed(2)}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div className="ir-segmented">
          <button className={tab === 'todos' ? 'active' : ''} onClick={() => setTab('todos')}>Todos</button>
          <button className={tab === 'receita' ? 'active' : ''} onClick={() => setTab('receita')}>Contas a Receber</button>
          <button className={tab === 'despesa' ? 'active' : ''} onClick={() => setTab('despesa')}>Despesas</button>
          <button className={tab === 'reembolso_km' ? 'active' : ''} onClick={() => setTab('reembolso_km')}>Reembolso de KM</button>
        </div>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Tipo</th>
              <th>Categoria</th>
              <th>Vencimento</th>
              <th>Valor</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => (
              <tr key={f.id}>
                <td style={{ fontWeight: 600 }}>{f.description}</td>
                <td style={{ textTransform: 'capitalize' }}>{f.type.replace('_', ' ')}</td>
                <td>{f.category}</td>
                <td>{f.due_date}</td>
                <td style={{ fontWeight: 700, color: f.type === 'receita' ? '#10B981' : '#EF4444' }}>
                  {f.type === 'receita' ? '+' : '-'} R$ {Number(f.amount).toFixed(2)}
                </td>
                <td>
                  <span className={`badge ${f.status === 'pago' ? 'badge-finalizada' : f.status === 'atrasado' ? 'badge-atrasada' : 'badge-em_andamento'}`}>
                    {f.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                  {f.status !== 'pago' && (
                    <button className="btn btn-ghost" style={{ color: '#10B981', padding: 5 }} onClick={() => markPaid(f.id)} title="Marcar como pago">
                      <CheckCircle size={15} />
                    </button>
                  )}
                  <button
                    className="btn btn-ghost"
                    style={{ color: '#EF4444', padding: 5 }}
                    onClick={async () => {
                      await api.deleteFinancial(f.id);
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
              <strong>Novo Lançamento Financeiro</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <select className="ir-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="receita">Receita</option>
                  <option value="despesa">Despesa</option>
                  <option value="reembolso_km">Reembolso KM</option>
                </select>
                <input className="ir-input" placeholder="Categoria" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <input className="ir-input" required placeholder="Descrição *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <input className="ir-input" type="number" step="0.01" required placeholder="Valor (R$) *" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                <input className="ir-input" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
                <select className="ir-select" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
                  <option value="PIX">PIX</option>
                  <option value="Boleto">Boleto</option>
                  <option value="Transferência">Transferência</option>
                  <option value="Cartão">Cartão</option>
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
