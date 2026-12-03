import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { api } from '../api/client';

export const QuestionariosPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', task_type: 'Vistoria', questionsText: 'Fotos da fachada\nAssinatura do responsável' });

  const load = async () => setItems(await api.getQuestionnaires());
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const questions = form.questionsText.split('\n').map((q) => q.trim()).filter(Boolean);
    await api.createQuestionnaire({ name: form.name, task_type: form.task_type, questions });
    setModalOpen(false);
    setForm({ name: '', task_type: 'Vistoria', questionsText: '' });
    await load();
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Questionários & Checklists</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Formulários obrigatórios preenchidos pelo técnico no aplicativo</p>
        </div>
        <button className="btn btn-blue" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Novo Questionário
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
        {items.map((q) => {
          let qs: string[] = [];
          try { qs = JSON.parse(q.questions_json || '[]'); } catch { qs = []; }
          return (
            <div key={q.id} className="ir-card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 14 }}>{q.name}</strong>
                <span className="badge badge-agendada">{q.task_type}</span>
              </div>
              <ul style={{ paddingLeft: 18, color: '#4b5563', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {qs.map((item, idx) => <li key={idx}>{item}</li>)}
              </ul>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="ir-backdrop" onClick={() => setModalOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Novo Questionário</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="ir-input" required placeholder="Nome do questionário *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <select className="ir-select" value={form.task_type} onChange={(e) => setForm({ ...form, task_type: e.target.value })}>
                <option value="Vistoria">Vistoria</option>
                <option value="Manutenção">Manutenção</option>
                <option value="Inspeção">Inspeção</option>
              </select>
              <textarea className="ir-textarea" rows={4} placeholder="Uma pergunta por linha..." value={form.questionsText} onChange={(e) => setForm({ ...form, questionsText: e.target.value })} />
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
