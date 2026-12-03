import React, { useEffect, useState } from 'react';
import { api } from '../api/client';

export const RelatoriosPage: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    api.getReportsSummary().then(setSummary).catch(() => {});
  }, []);

  if (!summary) {
    return <div style={{ padding: 24, color: '#6b7280' }}>Carregando indicadores do banco de dados...</div>;
  }

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Relatórios e Indicadores</h2>
        <p style={{ color: '#6b7280', fontSize: 12.5 }}>Dados consolidados em tempo real do SQLite</p>
      </div>

      {/* Status Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
        {summary.statusCounts.map((s: any) => (
          <div key={s.status} className="ir-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 11.5, color: '#6b7280', textTransform: 'uppercase' }}>{s.status.replace('_', ' ')}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ir-purple)', marginTop: 4 }}>{s.count}</div>
          </div>
        ))}
      </div>

      {/* Productivity Table */}
      <div className="ir-card" style={{ overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ir-border)', fontWeight: 700 }}>
          Produtividade por Colaborador
        </div>
        <table className="ir-table">
          <thead>
            <tr>
              <th>Colaborador</th>
              <th>Total de Tarefas</th>
              <th>Finalizadas</th>
              <th>KM Rodados</th>
              <th>Fotos Coletadas</th>
            </tr>
          </thead>
          <tbody>
            {summary.collabProductivity.map((c: any) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>{c.total_tasks}</td>
                <td style={{ color: '#10B981', fontWeight: 700 }}>{c.finished_tasks}</td>
                <td>{Number(c.total_km).toFixed(1)} km</td>
                <td>{c.total_photos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Types Breakdown */}
      <div className="ir-card" style={{ padding: 16 }}>
        <strong style={{ display: 'block', marginBottom: 10 }}>Distribuição por Tipo de Tarefa</strong>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {summary.typeCounts.map((t: any) => (
            <div key={t.task_type} style={{ padding: '10px 14px', borderRadius: 6, background: '#f8f9fc', border: '1px solid var(--ir-border)' }}>
              <div style={{ fontSize: 11.5, color: '#6b7280' }}>{t.task_type}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{t.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
