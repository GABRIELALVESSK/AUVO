import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calendar as CalendarIcon,
  Play,
  Plus,
  Filter,
  Download,
  RefreshCw,
  Route,
  X,
  ArrowRightLeft,
  Upload,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Task } from '../types';

const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const WEEKDAYS = ['DOM.', 'SEG.', 'TER.', 'QUA.', 'QUI.', 'SEX.', 'SÁB.'];

const STATUS_DOT_COLOR: Record<string, string> = {
  finalizada: '#10B981',
  atrasada: '#EF4444',
  em_andamento: '#F59E0B',
  agendada: '#1E88E5',
  sem_agendamento: '#9CA3AF',
  cancelada: '#6B7280',
};

type ViewMode = 'lista' | 'calendario' | 'timeline' | 'mes';
type CalGranularity = 'mes' | 'semana' | 'dia';

export const PlanejamentoPage: React.FC = () => {
  const {
    tasks,
    unscheduledTasks,
    collaborators,
    setSelectedTask,
    openNewTaskModal,
    refreshTasks,
    deleteTask,
  } = useApp();

  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11);
  const [viewMode, setViewMode] = useState<ViewMode>('mes');
  const [calGranularity, setCalGranularity] = useState<CalGranularity>('mes');
  const [granularityMenuOpen, setGranularityMenuOpen] = useState(false);

  const [unscheduledOpen, setUnscheduledOpen] = useState(false);
  const [unscheduledSearch, setUnscheduledSearch] = useState('');
  const [selectedUnscheduledIds, setSelectedUnscheduledIds] = useState<number[]>([]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Bulk action modals
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({
    from_collaborator_id: 'todos',
    to_collaborator_id: '',
    start_date: '2026-12-01',
    end_date: '2026-12-31',
  });

  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [bulkDeleteForm, setBulkDeleteForm] = useState({
    start_date: '2026-12-01',
    end_date: '2026-12-31',
    status: 'todos',
  });

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState(
    'SOLAR PRINCESA F - Vistoria;Vistoria;2026-12-05;09:30;Av. Princesa Isabel, 320\nTOULON 1218 - Manutenção;Manutenção;2026-12-06;14:00;Rua Visconde de Pirajá, 1218'
  );

  const [toast, setToast] = useState('');
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // Filters
  const [filterCollab, setFilterCollab] = useState('todos');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [filterType, setFilterType] = useState('todos');
  const [filterSearch, setFilterSearch] = useState('');

  const [selectedDateStr, setSelectedDateStr] = useState('2026-12-03');
  const [dayModalDate, setDayModalDate] = useState<string | null>(null);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const filteredUnscheduled = useMemo(() => {
    return unscheduledTasks.filter((t) => {
      if (!unscheduledSearch) return true;
      const q = unscheduledSearch.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        (t.client_name || '').toLowerCase().includes(q)
      );
    });
  }, [unscheduledTasks, unscheduledSearch]);

  const scheduledTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (!t.scheduled_date || t.status === 'sem_agendamento') return false;
      if (filterCollab !== 'todos' && String(t.collaborator_id) !== filterCollab) return false;
      if (filterStatus !== 'todos' && t.status !== filterStatus) return false;
      if (filterType !== 'todos' && t.task_type !== filterType) return false;
      if (
        filterSearch &&
        !t.title.toLowerCase().includes(filterSearch.toLowerCase()) &&
        !t.code.toLowerCase().includes(filterSearch.toLowerCase()) &&
        !(t.client_name || '').toLowerCase().includes(filterSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, filterCollab, filterStatus, filterType, filterSearch]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startDow = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = startDow + daysInMonth > 35 ? 42 : 35;

    const cells: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(year, month, 1 - startDow + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      cells.push({
        dateStr: `${y}-${m}-${day}`,
        dayNum: d.getDate(),
        isCurrentMonth: d.getMonth() === month,
      });
    }
    return cells;
  }, [year, month]);

  const weekCells = useMemo(() => {
    const base = new Date(`${selectedDateStr}T12:00:00`);
    const dow = base.getDay();
    const list: { dateStr: string; dayNum: number; weekday: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() - dow + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      list.push({ dateStr: `${y}-${m}-${day}`, dayNum: d.getDate(), weekday: WEEKDAYS[i] });
    }
    return list;
  }, [selectedDateStr]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    for (const t of scheduledTasks) {
      if (!t.scheduled_date) continue;
      if (!map[t.scheduled_date]) map[t.scheduled_date] = [];
      map[t.scheduled_date].push(t);
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => (a.scheduled_time || '').localeCompare(b.scheduled_time || ''));
    }
    return map;
  }, [scheduledTasks]);

  const handleOptimizeRoute = async (taskIds?: number[]) => {
    setMoreActionsOpen(false);
    const res = await api.optimizeRoute({ date: selectedDateStr, task_ids: taskIds });
    setSelectedUnscheduledIds([]);
    await refreshTasks();
    showToast(`Roteirização concluída: ${res.updated} tarefa(s) distribuída(s) para ${res.date}.`);
  };

  const handleBulkTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.to_collaborator_id) return;
    const res = await api.bulkTransferTasks(transferForm);
    setTransferModalOpen(false);
    await refreshTasks();
    showToast(`${res.updated} tarefa(s) transferida(s) com sucesso.`);
  };

  const handleBulkDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.bulkDeleteTasks(bulkDeleteForm);
    setBulkDeleteModalOpen(false);
    await refreshTasks();
    showToast(`${res.deleted} tarefa(s) removida(s) do período.`);
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = importText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const items = lines.map((line) => {
      const [title, task_type, scheduled_date, scheduled_time, address] = line.split(';').map((s) => (s || '').trim());
      return { title, task_type, scheduled_date, scheduled_time, address };
    });
    const res = await api.importTasks(items);
    setImportModalOpen(false);
    await refreshTasks();
    showToast(`${res.created} tarefa(s) importada(s) para o banco de dados.`);
  };

  const exportCsv = () => {
    setMoreActionsOpen(false);
    const headers = ['Código', 'Título', 'Cliente', 'Colaborador', 'Data', 'Horário', 'Status'];
    const rows = scheduledTasks.map((t) => [
      t.code,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(t.client_name || '').replace(/"/g, '""')}"`,
      `"${(t.collaborator_name || '').replace(/"/g, '""')}"`,
      t.scheduled_date || '',
      t.scheduled_time || '',
      t.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `indique-rotas-agenda-${year}-${month + 1}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleUnscheduledSelect = (id: number) => {
    setSelectedUnscheduledIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div style={{ padding: '12px 16px 32px' }}>
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 62,
            right: 20,
            zIndex: 90,
            background: '#166534',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: 6,
            fontWeight: 600,
            boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
          }}
        >
          {toast}
        </div>
      )}

      {/* Unscheduled Tasks Accordion */}
      <div className="ir-card" style={{ marginBottom: 12, overflow: 'hidden' }}>
        <button
          onClick={() => setUnscheduledOpen((v) => !v)}
          style={{
            width: '100%',
            background: '#ffffff',
            border: 'none',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 13.5,
            fontWeight: 500,
            color: '#262933',
            textAlign: 'left',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {unscheduledOpen ? <ChevronDown size={16} color="#6b7280" /> : <ChevronRight size={16} color="#6b7280" />}
            <span>
              <strong>{unscheduledTasks.length}</strong> Tarefas sem agendamento
            </span>
          </span>
          <span style={{ fontSize: 11.5, color: '#6b7280' }}>
            Clique para filtrar, agendar ou roteirizar
          </span>
        </button>

        {unscheduledOpen && (
          <div style={{ borderTop: '1px solid var(--ir-border)', padding: 12, background: '#fafbfc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
              <input
                className="ir-input"
                style={{ maxWidth: 320 }}
                placeholder="Filtrar tarefas sem agendamento..."
                value={unscheduledSearch}
                onChange={(e) => setUnscheduledSearch(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-purple"
                  disabled={filteredUnscheduled.length === 0}
                  onClick={() =>
                    handleOptimizeRoute(
                      selectedUnscheduledIds.length > 0
                        ? selectedUnscheduledIds
                        : filteredUnscheduled.map((t) => t.id)
                    )
                  }
                >
                  <Route size={14} />{' '}
                  {selectedUnscheduledIds.length > 0
                    ? `Roteirizar Selecionadas (${selectedUnscheduledIds.length})`
                    : 'Roteirizar Todas'}
                </button>
              </div>
            </div>

            {filteredUnscheduled.length === 0 ? (
              <p style={{ color: '#6b7280', fontSize: 12.5 }}>Nenhuma tarefa sem agendamento encontrada.</p>
            ) : (
              <table className="ir-table" style={{ background: '#fff', borderRadius: 6, overflow: 'hidden' }}>
                <thead>
                  <tr>
                    <th style={{ width: 34 }}></th>
                    <th>Código</th>
                    <th>Tarefa</th>
                    <th>Cliente</th>
                    <th>Tipo</th>
                    <th>Prioridade</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUnscheduled.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedUnscheduledIds.includes(t.id)}
                          onChange={() => toggleUnscheduledSelect(t.id)}
                        />
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--ir-purple)' }}>{t.code}</td>
                      <td>{t.title}</td>
                      <td>{t.client_name || '—'}</td>
                      <td>{t.task_type}</td>
                      <td style={{ textTransform: 'capitalize' }}>{t.priority}</td>
                      <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                        <button
                          className="btn btn-blue"
                          style={{ padding: '4px 10px', fontSize: 11.5 }}
                          onClick={() =>
                            openNewTaskModal({
                              ...t,
                              scheduled_date: selectedDateStr,
                              scheduled_time: '09:00',
                              end_time: '10:00',
                            })
                          }
                        >
                          Agendar
                        </button>
                        <button
                          className="btn btn-ghost"
                          style={{ color: '#EF4444', padding: 4 }}
                          onClick={() => deleteTask(t.id)}
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Main Agenda Card */}
      <div className="ir-card" style={{ overflow: 'visible' }}>
        {/* Toolbar */}
        <div
          style={{
            padding: '12px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            borderBottom: '1px solid var(--ir-border)',
            background: '#ffffff',
          }}
        >
          {/* Left: Month Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'inline-flex', border: '1px solid var(--ir-border)', borderRadius: 5, overflow: 'hidden' }}>
              <button
                onClick={prevMonth}
                style={{ background: '#fff', border: 'none', padding: '5px 8px', borderRight: '1px solid var(--ir-border)' }}
                title="Mês anterior"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                onClick={nextMonth}
                style={{ background: '#fff', border: 'none', padding: '5px 8px' }}
                title="Próximo mês"
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <CalendarIcon size={16} color="#6b7280" style={{ marginLeft: 4 }} />
            <span style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>
              {MONTHS_PT[month]} {year}
            </span>
          </div>

          {/* Center: View Switcher */}
          <div style={{ position: 'relative' }}>
            <div className="ir-segmented">
              <button className={viewMode === 'lista' ? 'active' : ''} onClick={() => setViewMode('lista')}>
                Lista
              </button>
              <button className={viewMode === 'calendario' ? 'active' : ''} onClick={() => setViewMode('calendario')}>
                Calendário
              </button>
              <button className={viewMode === 'timeline' ? 'active' : ''} onClick={() => setViewMode('timeline')}>
                Linha do tempo
              </button>
              <button
                className={viewMode === 'mes' ? 'active' : ''}
                onClick={() => {
                  setViewMode('mes');
                  setGranularityMenuOpen((v) => !v);
                }}
              >
                {calGranularity === 'mes' ? 'Mês' : calGranularity === 'semana' ? 'Semana' : 'Dia'} <ChevronDown size={12} />
              </button>
            </div>
            {granularityMenuOpen && (
              <div className="ir-dropdown ir-dropdown-right" style={{ width: 130 }}>
                {(['mes', 'semana', 'dia'] as CalGranularity[]).map((g) => (
                  <button
                    key={g}
                    className="ir-dropdown-item"
                    onClick={() => {
                      setCalGranularity(g);
                      setViewMode('mes');
                      setGranularityMenuOpen(false);
                    }}
                  >
                    {g === 'mes' ? 'Mês' : g === 'semana' ? 'Semana' : 'Dia'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            <button className="btn btn-purple" onClick={() => setTutorialOpen(true)}>
              <Play size={13} fill="#fff" /> Tutorial
            </button>
            <button
              className="btn btn-blue"
              onClick={() => openNewTaskModal({ scheduled_date: selectedDateStr, scheduled_time: '09:00', end_time: '10:00' })}
            >
              <Plus size={14} /> Adicionar tarefa
            </button>
            <button className="btn btn-purple" onClick={() => setFiltersOpen((v) => !v)}>
              <Filter size={13} /> Filtros
            </button>
            <div style={{ position: 'relative' }}>
              <button className="btn btn-blue" onClick={() => setMoreActionsOpen((v) => !v)}>
                Mais ações <ChevronDown size={13} />
              </button>
              {moreActionsOpen && (
                <div className="ir-dropdown ir-dropdown-right" style={{ width: 250 }}>
                  <button className="ir-dropdown-item" onClick={() => handleOptimizeRoute()}>
                    <Route size={14} color="#5C17D6" /> Roteirizar tarefas pendentes
                  </button>
                  <button
                    className="ir-dropdown-item"
                    onClick={() => {
                      setMoreActionsOpen(false);
                      setTransferModalOpen(true);
                    }}
                  >
                    <ArrowRightLeft size={14} color="#1E88E5" /> Transferir tarefas
                  </button>
                  <button
                    className="ir-dropdown-item"
                    onClick={() => {
                      setMoreActionsOpen(false);
                      setImportModalOpen(true);
                    }}
                  >
                    <Upload size={14} color="#10B981" /> Importar via planilha (CSV)
                  </button>
                  <button
                    className="ir-dropdown-item"
                    onClick={() => {
                      setMoreActionsOpen(false);
                      setBulkDeleteModalOpen(true);
                    }}
                  >
                    <Trash2 size={14} color="#EF4444" /> Remover tarefas por período
                  </button>
                  <button className="ir-dropdown-item" onClick={exportCsv}>
                    <Download size={14} color="#1E88E5" /> Exportar Agenda (CSV)
                  </button>
                  <button
                    className="ir-dropdown-item"
                    onClick={() => {
                      setMoreActionsOpen(false);
                      refreshTasks();
                    }}
                  >
                    <RefreshCw size={14} color="#6b7280" /> Atualizar Agenda
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Filters Bar */}
        {filtersOpen && (
          <div
            style={{
              padding: '10px 16px',
              background: '#f8f9fc',
              borderBottom: '1px solid var(--ir-border)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <input
              className="ir-input"
              placeholder="Buscar por título, código ou cliente..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
            />
            <select className="ir-select" value={filterCollab} onChange={(e) => setFilterCollab(e.target.value)}>
              <option value="todos">Todos os colaboradores</option>
              {collaborators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select className="ir-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="todos">Todos os status</option>
              <option value="agendada">Agendada</option>
              <option value="em_andamento">Em andamento</option>
              <option value="finalizada">Finalizada</option>
              <option value="atrasada">Atrasada</option>
            </select>
            <select className="ir-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="todos">Todos os tipos</option>
              <option value="Vistoria">Vistoria</option>
              <option value="Manutenção">Manutenção</option>
              <option value="Inspeção">Inspeção</option>
              <option value="Entrega de Chaves">Entrega de Chaves</option>
            </select>
          </div>
        )}

        {/* VIEW: MÊS */}
        {viewMode === 'mes' && calGranularity === 'mes' && (
          <div className="ir-cal-grid">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="ir-cal-header">
                {wd}
              </div>
            ))}

            {calendarCells.map((cell) => {
              const dayTasks = tasksByDate[cell.dateStr] || [];
              const visibleTasks = dayTasks.slice(0, 6);
              const overflow = dayTasks.length - visibleTasks.length;
              const isToday = cell.dateStr === '2026-12-03';

              return (
                <div
                  key={cell.dateStr}
                  className={`ir-cal-cell ${!cell.isCurrentMonth ? 'outside' : ''} ${isToday ? 'today' : ''}`}
                >
                  <div className="ir-cal-day-num">
                    <span className="day-badge">{cell.dayNum}</span>
                    <button
                      onClick={() =>
                        openNewTaskModal({ scheduled_date: cell.dateStr, scheduled_time: '09:00', end_time: '10:00' })
                      }
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#9ca3af',
                        fontSize: 13,
                        lineHeight: 1,
                        padding: '0 3px',
                      }}
                      title={`Adicionar tarefa em ${cell.dateStr}`}
                    >
                      +
                    </button>
                  </div>

                  {visibleTasks.map((t) => (
                    <button
                      key={t.id}
                      className="ir-task-pill"
                      onClick={() => setSelectedTask(t)}
                      title={`${t.scheduled_time || ''} - ${t.title} (${t.collaborator_name || 'Sem técnico'})`}
                    >
                      <span
                        className="ir-dot"
                        style={{ backgroundColor: STATUS_DOT_COLOR[t.status] || '#1E88E5' }}
                      />
                      <span style={{ fontWeight: 700, color: '#111827', flexShrink: 0 }}>
                        {t.scheduled_time || '09:00'}
                      </span>
                      <span
                        style={{
                          color: '#374151',
                          textTransform: 'uppercase',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {t.title}
                      </span>
                    </button>
                  ))}

                  {overflow > 0 && (
                    <button
                      onClick={() => setDayModalDate(cell.dateStr)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#4b5563',
                        fontSize: 11,
                        fontWeight: 600,
                        textAlign: 'left',
                        padding: '2px 4px',
                        marginTop: 1,
                      }}
                    >
                      mais +{overflow}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW: SEMANA */}
        {viewMode === 'mes' && calGranularity === 'semana' && (
          <div className="ir-cal-grid">
            {weekCells.map((wc) => (
              <div key={wc.dateStr} className="ir-cal-header">
                {wc.weekday} ({wc.dayNum})
              </div>
            ))}
            {weekCells.map((wc) => {
              const dayTasks = tasksByDate[wc.dateStr] || [];
              return (
                <div key={wc.dateStr} className="ir-cal-cell" style={{ minHeight: 340 }}>
                  {dayTasks.map((t) => (
                    <button key={t.id} className="ir-task-pill" onClick={() => setSelectedTask(t)}>
                      <span className="ir-dot" style={{ backgroundColor: STATUS_DOT_COLOR[t.status] }} />
                      <strong>{t.scheduled_time}</strong>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW: DIA */}
        {viewMode === 'mes' && calGranularity === 'dia' && (
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <label style={{ fontWeight: 600 }}>Data:</label>
              <input type="date" className="ir-input" style={{ width: 170 }} value={selectedDateStr} onChange={(e) => setSelectedDateStr(e.target.value)} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(tasksByDate[selectedDateStr] || []).map((t) => (
                <div
                  key={t.id}
                  onClick={() => setSelectedTask(t)}
                  className="ir-card"
                  style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                >
                  <div>
                    <strong>{t.scheduled_time} • {t.title}</strong>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{t.address} — {t.collaborator_name || 'Sem colaborador'}</div>
                  </div>
                  <span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: LISTA */}
        {viewMode === 'lista' && (
          <div style={{ overflowX: 'auto' }}>
            <table className="ir-table">
              <thead>
                <tr>
                  <th>OS</th>
                  <th>Data / Hora</th>
                  <th>Tarefa / Cliente</th>
                  <th>Tipo</th>
                  <th>Colaborador</th>
                  <th>Endereço</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {scheduledTasks.map((t) => (
                  <tr key={t.id} onClick={() => setSelectedTask(t)} style={{ cursor: 'pointer' }}>
                    <td style={{ fontWeight: 700, color: 'var(--ir-purple)' }}>{t.code}</td>
                    <td>
                      <strong>{t.scheduled_date}</strong> • {t.scheduled_time}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{t.title}</div>
                      <div style={{ fontSize: 11.5, color: '#6b7280' }}>{t.client_name}</div>
                    </td>
                    <td>{t.task_type}</td>
                    <td>{t.collaborator_name || 'Não atribuído'}</td>
                    <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.address}
                    </td>
                    <td>
                      <span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW: CALENDÁRIO */}
        {viewMode === 'calendario' && (
          <div style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
            {Object.entries(tasksByDate)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([dateKey, list]) => (
                <div key={dateKey} className="ir-card" style={{ padding: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: 'var(--ir-purple)', borderBottom: '1px solid #f1f5f9', paddingBottom: 6 }}>
                    {dateKey} ({list.length} tarefas)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {list.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        style={{
                          textAlign: 'left',
                          padding: '7px 9px',
                          borderRadius: 5,
                          border: '1px solid #e5e7eb',
                          background: '#fafbfc',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <span className="ir-dot" style={{ background: STATUS_DOT_COLOR[t.status] }} />
                        <div style={{ overflow: 'hidden' }}>
                          <div style={{ fontWeight: 700, fontSize: 12 }}>
                            {t.scheduled_time} • {t.title}
                          </div>
                          <div style={{ fontSize: 11, color: '#6b7280' }}>{t.collaborator_name || 'Sem técnico'}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* VIEW: LINHA DO TEMPO */}
        {viewMode === 'timeline' && (
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <label style={{ fontWeight: 600, fontSize: 12.5 }}>Dia da Linha do Tempo:</label>
              <input
                type="date"
                className="ir-input"
                style={{ width: 170 }}
                value={selectedDateStr}
                onChange={(e) => setSelectedDateStr(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {collaborators.map((col) => {
                const colTasks = (tasksByDate[selectedDateStr] || []).filter(
                  (t) => t.collaborator_id === col.id
                );
                return (
                  <div
                    key={col.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '210px 1fr',
                      border: '1px solid var(--ir-border)',
                      borderRadius: 6,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ padding: '10px 12px', background: '#fafbfc', borderRight: '1px solid var(--ir-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: col.avatar_color,
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: 11,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {col.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>{col.name}</div>
                        <div style={{ fontSize: 11, color: '#6b7280' }}>{colTasks.length} tarefas</div>
                      </div>
                    </div>

                    <div style={{ padding: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', background: '#fff' }}>
                      {colTasks.length === 0 ? (
                        <span style={{ color: '#9ca3af', fontSize: 12 }}>Sem tarefas agendadas para este dia</span>
                      ) : (
                        colTasks.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setSelectedTask(t)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: 5,
                              border: `1px solid ${STATUS_DOT_COLOR[t.status]}`,
                              background: '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <span className="ir-dot" style={{ background: STATUS_DOT_COLOR[t.status] }} />
                            <strong>{t.scheduled_time}</strong>
                            <span>{t.title}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Transferir Tarefas Modal */}
      {transferModalOpen && (
        <div className="ir-backdrop" onClick={() => setTransferModalOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Transferir Tarefas entre Colaboradores</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setTransferModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleBulkTransfer} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>De (Colaborador atual)</label>
              <select className="ir-select" value={transferForm.from_collaborator_id} onChange={(e) => setTransferForm({ ...transferForm, from_collaborator_id: e.target.value })}>
                <option value="todos">Todos no período</option>
                {collaborators.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Para (Novo colaborador) *</label>
              <select className="ir-select" required value={transferForm.to_collaborator_id} onChange={(e) => setTransferForm({ ...transferForm, to_collaborator_id: e.target.value })}>
                <option value="">Selecione...</option>
                {collaborators.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input type="date" className="ir-input" value={transferForm.start_date} onChange={(e) => setTransferForm({ ...transferForm, start_date: e.target.value })} />
                <input type="date" className="ir-input" value={transferForm.end_date} onChange={(e) => setTransferForm({ ...transferForm, end_date: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setTransferModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-blue">Transferir</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Delete Modal */}
      {bulkDeleteModalOpen && (
        <div className="ir-backdrop" onClick={() => setBulkDeleteModalOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Remover Tarefas por Período</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setBulkDeleteModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleBulkDelete} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input type="date" className="ir-input" value={bulkDeleteForm.start_date} onChange={(e) => setBulkDeleteForm({ ...bulkDeleteForm, start_date: e.target.value })} />
                <input type="date" className="ir-input" value={bulkDeleteForm.end_date} onChange={(e) => setBulkDeleteForm({ ...bulkDeleteForm, end_date: e.target.value })} />
              </div>
              <select className="ir-select" value={bulkDeleteForm.status} onChange={(e) => setBulkDeleteForm({ ...bulkDeleteForm, status: e.target.value })}>
                <option value="todos">Todos os status</option>
                <option value="agendada">Somente Agendadas</option>
                <option value="atrasada">Somente Atrasadas</option>
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setBulkDeleteModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn" style={{ background: '#EF4444', color: '#fff' }}>Confirmar Remoção</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {importModalOpen && (
        <div className="ir-backdrop" onClick={() => setImportModalOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Importar Tarefas via Planilha (CSV)</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setImportModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleImport} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ fontSize: 12, color: '#6b7280' }}>
                Formato por linha: <code>Título;Tipo;Data(YYYY-MM-DD);Horário;Endereço</code>
              </p>
              <textarea className="ir-textarea" rows={5} value={importText} onChange={(e) => setImportText(e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setImportModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-blue">Importar para Agenda</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Day Overflow Modal */}
      {dayModalDate && (
        <div className="ir-backdrop" onClick={() => setDayModalDate(null)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Tarefas de {dayModalDate}</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setDayModalDate(null)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(tasksByDate[dayModalDate] || []).map((t) => (
                <button
                  key={t.id}
                  className="ir-task-pill"
                  style={{ padding: '6px 8px', border: '1px solid #e5e7eb' }}
                  onClick={() => {
                    setDayModalDate(null);
                    setSelectedTask(t);
                  }}
                >
                  <span className="ir-dot" style={{ background: STATUS_DOT_COLOR[t.status] }} />
                  <strong>{t.scheduled_time}</strong>
                  <span>{t.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tutorial Modal */}
      {tutorialOpen && (
        <div className="ir-backdrop" onClick={() => setTutorialOpen(false)}>
          <div className="ir-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ir-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Tutorial — Planejamento Indique Rotas</strong>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setTutorialOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <p>1. Expanda <strong>Tarefas sem agendamento</strong> para filtrar, agendar ou roteirizar automaticamente.</p>
              <p>2. Alterne entre <strong>Lista</strong>, <strong>Calendário</strong>, <strong>Linha do tempo</strong> e <strong>Mês / Semana / Dia</strong>.</p>
              <p>3. Use <strong>Mais ações</strong> para transferir tarefas em lote, importar CSV ou remover tarefas por período.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
