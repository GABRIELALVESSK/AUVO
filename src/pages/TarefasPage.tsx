import React, { useState, useMemo } from 'react';
import { Plus, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TarefasPage: React.FC = () => {
  const { tasks, setSelectedTask, openNewTaskModal } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'todos' && t.status !== statusFilter) return false;
      if (
        search &&
        !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.code.toLowerCase().includes(search.toLowerCase()) &&
        !(t.client_name || '').toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, search, statusFilter]);

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Tarefas e Ordens de Serviço</h2>
          <p style={{ color: '#6b7280', fontSize: 12.5 }}>{filtered.length} ordens de serviço encontradas</p>
        </div>
        <button className="btn btn-blue" onClick={() => openNewTaskModal()}>
          <Plus size={15} /> Nova Tarefa
        </button>
      </div>

      <div className="ir-card" style={{ padding: 12, marginBottom: 12, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={15} color="#9ca3af" style={{ position: 'absolute', left: 10, top: 9 }} />
          <input
            className="ir-input"
            style={{ paddingLeft: 32 }}
            placeholder="Buscar por OS, título ou cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="ir-segmented">
          {[
            ['todos', 'Todas'],
            ['agendada', 'Agendadas'],
            ['em_andamento', 'Em andamento'],
            ['finalizada', 'Finalizadas'],
            ['atrasada', 'Atrasadas'],
            ['sem_agendamento', 'Sem agendamento'],
          ].map(([k, label]) => (
            <button key={k} className={statusFilter === k ? 'active' : ''} onClick={() => setStatusFilter(k)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="ir-card" style={{ overflow: 'hidden' }}>
        <table className="ir-table">
          <thead>
            <tr>
              <th>OS</th>
              <th>Título / Cliente</th>
              <th>Tipo</th>
              <th>Colaborador</th>
              <th>Data / Horário</th>
              <th>KM</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} onClick={() => setSelectedTask(t)} style={{ cursor: 'pointer' }}>
                <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{t.code}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{t.title}</div>
                  <div style={{ fontSize: 11.5, color: '#6b7280' }}>{t.client_name || 'Sem cliente'}</div>
                </td>
                <td>{t.task_type}</td>
                <td>{t.collaborator_name || '—'}</td>
                <td>
                  {t.scheduled_date ? `${t.scheduled_date} ${t.scheduled_time || ''}` : 'Sem agendamento'}
                </td>
                <td>{t.km_driven ? `${t.km_driven} km` : '—'}</td>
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
