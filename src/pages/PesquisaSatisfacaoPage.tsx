import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '../api/client';

export const PesquisaSatisfacaoPage: React.FC = () => {
  const [surveys, setSurveys] = useState<any[]>([]);

  useEffect(() => {
    api.getSurveys().then(setSurveys).catch(() => {});
  }, []);

  const avg = surveys.length
    ? (surveys.reduce((acc, s) => acc + Number(s.score), 0) / surveys.length).toFixed(1)
    : '5.0';

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Pesquisa de Satisfação</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Avaliações dos clientes após a conclusão das Ordens de Serviço</p>
        </div>
        <div className="ir-card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Star size={18} fill="#F59E0B" color="#F59E0B" />
          <strong style={{ fontSize: 16 }}>{avg} / 5.0</strong>
          <span style={{ color: '#6b7280', fontSize: 12 }}>({surveys.length} respostas)</span>
        </div>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>OS</th>
              <th>Cliente</th>
              <th>Colaborador</th>
              <th>Nota</th>
              <th>Comentário</th>
            </tr>
          </thead>
          <tbody>
            {surveys.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{s.task_code || '—'}</td>
                <td style={{ fontWeight: 600 }}>{s.client_name || '—'}</td>
                <td>{s.collaborator_name || '—'}</td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, color: '#D97706' }}>
                    <Star size={13} fill="#F59E0B" color="#F59E0B" /> {s.score}/5
                  </span>
                </td>
                <td>{s.comment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
