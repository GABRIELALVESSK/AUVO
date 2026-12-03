import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Clock,
  User,
  Building2,
  CheckSquare,
  Square,
  Camera,
  FileSignature,
  Trash2,
  Play,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ChecklistItem, TaskStatus } from '../types';

const STATUS_LABELS: Record<TaskStatus, string> = {
  agendada: 'Agendada',
  em_andamento: 'Em andamento',
  finalizada: 'Finalizada',
  atrasada: 'Atrasada',
  sem_agendamento: 'Sem agendamento',
  cancelada: 'Cancelada',
};

export const TaskDetailDrawer: React.FC = () => {
  const { selectedTask, setSelectedTask, collaborators, updateTask, deleteTask, openNewTaskModal } = useApp();
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    if (selectedTask) {
      try {
        setChecklist(JSON.parse(selectedTask.checklist_json || '[]'));
      } catch {
        setChecklist([]);
      }
    }
  }, [selectedTask]);

  if (!selectedTask) return null;

  const toggleCheck = async (id: string) => {
    const next = checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c));
    setChecklist(next);
    await updateTask(selectedTask.id, { checklist_json: JSON.stringify(next) });
  };

  const handleStatusChange = async (status: TaskStatus) => {
    const patch: any = { status };
    if (status === 'em_andamento' && !selectedTask.checkin_at) {
      patch.checkin_at = new Date().toISOString();
    }
    if (status === 'finalizada') {
      patch.checkout_at = new Date().toISOString();
      patch.signature_done = 1;
    }
    await updateTask(selectedTask.id, patch);
  };

  const handleCollabChange = async (colId: string) => {
    await updateTask(selectedTask.id, {
      collaborator_id: colId ? Number(colId) : null,
    });
  };

  const handleDelete = async () => {
    await deleteTask(selectedTask.id);
  };

  return (
    <div className="ir-drawer-backdrop" onClick={() => setSelectedTask(null)}>
      <div className="ir-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--ir-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#fafbfc',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 12, color: 'var(--ir-purple)' }}>
                {selectedTask.code}
              </span>
              <span className={`badge badge-${selectedTask.status}`}>
                {STATUS_LABELS[selectedTask.status] || selectedTask.status}
              </span>
            </div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 3 }}>{selectedTask.title}</h3>
          </div>
          <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setSelectedTask(null)}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 18, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick Status Actions */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {selectedTask.status !== 'em_andamento' && selectedTask.status !== 'finalizada' && (
              <button className="btn btn-purple" onClick={() => handleStatusChange('em_andamento')}>
                <Play size={14} /> Fazer Check-in
              </button>
            )}
            {selectedTask.status !== 'finalizada' && (
              <button
                className="btn"
                style={{ background: '#10B981', color: '#fff' }}
                onClick={() => handleStatusChange('finalizada')}
              >
                <CheckCircle2 size={14} /> Finalizar OS
              </button>
            )}
            <button
              className="btn btn-outline"
              onClick={() => {
                const t = selectedTask;
                setSelectedTask(null);
                openNewTaskModal(t);
              }}
            >
              <Calendar size={14} /> Reagendar
            </button>
          </div>

          {/* Status & Collaborator */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
                Status
              </label>
              <select
                className="ir-select"
                value={selectedTask.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
              >
                <option value="agendada">Agendada</option>
                <option value="em_andamento">Em andamento</option>
                <option value="finalizada">Finalizada</option>
                <option value="atrasada">Atrasada</option>
                <option value="sem_agendamento">Sem agendamento</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>
                Colaborador Responsável
              </label>
              <select
                className="ir-select"
                value={selectedTask.collaborator_id || ''}
                onChange={(e) => handleCollabChange(e.target.value)}
              >
                <option value="">Sem colaborador</option>
                {collaborators.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Info Grid */}
          <div className="ir-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building2 size={15} color="#6b7280" />
              <span>
                <strong>Cliente:</strong> {selectedTask.client_name || 'Não vinculado'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={15} color="#6b7280" />
              <span>
                <strong>Endereço:</strong> {selectedTask.address || 'Sem endereço'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={15} color="#6b7280" />
              <span>
                <strong>Agendamento:</strong>{' '}
                {selectedTask.scheduled_date
                  ? `${selectedTask.scheduled_date} às ${selectedTask.scheduled_time || '--:--'}`
                  : 'Sem agendamento'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={15} color="#6b7280" />
              <span>
                <strong>Tipo / Prioridade:</strong> {selectedTask.task_type} • {selectedTask.priority}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 4 }}>Orientações da Ordem de Serviço</div>
            <p style={{ color: '#4b5563', background: '#f9fafb', padding: 10, borderRadius: 6, border: '1px solid #e5e7eb' }}>
              {selectedTask.description || 'Nenhuma observação informada.'}
            </p>
          </div>

          {/* Checklist */}
          <div>
            <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 6 }}>
              Checklist em Campo ({checklist.filter((c) => c.done).length}/{checklist.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                    background: item.done ? '#f0fdf4' : '#ffffff',
                    textAlign: 'left',
                  }}
                >
                  {item.done ? <CheckSquare size={16} color="#10B981" /> : <Square size={16} color="#9ca3af" />}
                  <span style={{ textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#6b7280' : '#111827' }}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Evidences */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="ir-card" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Camera size={16} color="#5C17D6" />
              <div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>Fotos Anexadas</div>
                <strong>{selectedTask.photos_count} fotos</strong>
              </div>
            </div>
            <div className="ir-card" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileSignature size={16} color="#5C17D6" />
              <div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>Assinatura Digital</div>
                <strong>{selectedTask.signature_done ? 'Coletada' : 'Pendente'}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 18px',
            borderTop: '1px solid var(--ir-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button className="btn btn-ghost" style={{ color: '#EF4444' }} onClick={handleDelete}>
            <Trash2 size={14} /> Excluir Tarefa
          </button>
          <button className="btn btn-outline" onClick={() => setSelectedTask(null)}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
