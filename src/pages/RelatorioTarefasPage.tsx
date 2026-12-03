import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RelatorioTarefasPage: React.FC = () => {
  const { tasks, collaborators, clients, setSelectedTask } = useApp();
  const [collabFilter, setCollabFilter] = useState('todos');
  const [clientFilter, setClientFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (collabFilter !== 'todos' && String(t.collaborator_id) !== collabFilter) return false;
      if (clientFilter !== 'todos' && String(t.client_id) !== clientFilter) return false;
      if (statusFilter !== 'todos' && t.status !== statusFilter) return false;
      if (t.scheduled_date) {
        if (startDate && t.scheduled_date < startDate) return false;
        if (endDate && t.scheduled_date > endDate) return false;
      }
      if (
        search &&
        !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.code.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, collabFilter, clientFilter, statusFilter, startDate, endDate, search]);

  const totalKm = filtered.reduce((acc, t) => acc + Number(t.km_driven || 0), 0);
  const totalPhotos = filtered.reduce((acc, t) => acc + Number(t.photos_count || 0), 0);
  const totalFinished = filtered.filter((t) => t.status === 'finalizada').length;

  const exportCsv = () => {
    const headers = ['OS', 'Título', 'Cliente', 'Colaborador', 'Data', 'Hora', 'Status', 'KM', 'Fotos'];
    const rows = filtered.map((t) => [
      t.code,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(t.client_name || '').replace(/"/g, '""')}"`,
      `"${(t.collaborator_name || '').replace(/"/g, '""')}"`,
      t.scheduled_date || '',
      t.scheduled_time || '',
      t.status,
      t.km_driven || 0,
      t.photos_count || 0,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relatorio-tarefas-indique-rotas.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Relatório de Tarefas</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>Análise detalhada de ordens de serviço, check-ins, KM e evidências</p>
        </div>
        <button className="btn btn-purple" onClick={exportCsv}>
          <Download size={14} /> Exportar Relatório (CSV)
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 }}>
        <div className="ir-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Total Filtrado</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ir-purple)' }}>{filtered.length}</div>
        </div>
        <div className="ir-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Finalizadas</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#10B981' }}>{totalFinished}</div>
        </div>
        <div className="ir-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>KM Total Rodado</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{totalKm.toFixed(1)} km</div>
        </div>
        <div className="ir-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11.5, color: '#6b7280' }}>Fotos Coletadas</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{totalPhotos}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="ir-card" style={{ padding: 12, marginBottom: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: 9, top: 10 }} />
          <input className="ir-input" style={{ paddingLeft: 28 }} placeholder="Buscar OS ou título..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="ir-select" value={collabFilter} onChange={(e) => setCollabFilter(e.target.value)}>
          <option value="todos">Todos os colaboradores</option>
          {collaborators.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="ir-select" value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
          <option value="todos">Todos os clientes</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="ir-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="todos">Todos os status</option>
          <option value="finalizada">Finalizada</option>
          <option value="agendada">Agendada</option>
          <option value="em_andamento">Em andamento</option>
          <option value="atrasada">Atrasada</option>
          <option value="sem_agendamento">Sem agendamento</option>
        </select>
        <input type="date" className="ir-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <input type="date" className="ir-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>

      {/* Table */}
      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>OS</th>
              <th>Data / Hora</th>
              <th>Tarefa</th>
              <th>Cliente</th>
              <th>Colaborador</th>
              <th>KM</th>
              <th>Fotos</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} onClick={() => setSelectedTask(t)} style={{ cursor: 'pointer' }}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{t.code}</td>
                <td>{t.scheduled_date ? `${t.scheduled_date} ${t.scheduled_time || ''}` : 'Sem data'}</td>
                <td style={{ fontWeight: 600 }}>{t.title}</td>
                <td>{t.client_name || '—'}</td>
                <td>{t.collaborator_name || '—'}</td>
                <td>{Number(t.km_driven || 0).toFixed(1)} km</td>
                <td>{t.photos_count || 0}</td>
                <td>
                  <span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
