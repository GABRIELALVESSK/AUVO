import React, { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { TaskStatus } from '../types';

type TabKey = 'geral' | 'equipamentos' | 'valores' | 'anexos' | 'notificacoes';

export const TaskFormModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    taskModalOpen,
    taskModalDefaults,
    closeNewTaskModal,
    clients,
    collaborators,
    equipments,
    services,
    createTask,
    updateTask,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabKey>('geral');
  const [questionnaires, setQuestionnaires] = useState<any[]>([]);

  // Left card state
  const [targetMode, setTargetMode] = useState<'cliente' | 'endereco'>('cliente');
  const [clientSearch, setClientSearch] = useState('');
  const [clientId, setClientId] = useState('');
  const [address, setAddress] = useState('');
  const [executorMode, setExecutorMode] = useState<'colaborador' | 'equipe'>('colaborador');
  const [collaboratorId, setCollaboratorId] = useState('');
  const [teamName, setTeamName] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-03');
  const [scheduledTime, setScheduledTime] = useState('07:52');
  const [repeatTask, setRepeatTask] = useState(false);

  // Right card state
  const [description, setDescription] = useState('');
  const [taskType, setTaskType] = useState('');
  const [questionnaireId, setQuestionnaireId] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('01:00');
  const [keyword, setKeyword] = useState('');
  const [priority, setPriority] = useState('alta');
  const [externalCode, setExternalCode] = useState('');
  const [checkinType, setCheckinType] = useState('Padrão do colaborador');
  const [useSatisfactionSurvey, setUseSatisfactionSurvey] = useState(false);
  const [autoSendOs, setAutoSendOs] = useState(false);

  // Extra tabs state
  const [equipmentId, setEquipmentId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [serviceValue, setServiceValue] = useState('0');
  const [expenseValue, setExpenseValue] = useState('0');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (taskModalOpen) {
      api.getQuestionnaires().then(setQuestionnaires).catch(() => {});
      setActiveTab('geral');
      setTargetMode('cliente');
      const cid = taskModalDefaults?.client_id ? String(taskModalDefaults.client_id) : '';
      setClientId(cid);
      const cl = clients.find((c) => String(c.id) === cid);
      setClientSearch(cl ? cl.name : '');
      setAddress(taskModalDefaults?.address || '');
      setExecutorMode('colaborador');
      setCollaboratorId(taskModalDefaults?.collaborator_id ? String(taskModalDefaults.collaborator_id) : '');
      setTeamName('');
      setScheduledDate(taskModalDefaults?.scheduled_date ?? '2026-12-03');
      setScheduledTime(taskModalDefaults?.scheduled_time || '07:52');
      setRepeatTask(false);
      setDescription(taskModalDefaults?.title || taskModalDefaults?.description || '');
      setTaskType(taskModalDefaults?.task_type || '');
      setQuestionnaireId('');
      setEstimatedDuration('01:00');
      setKeyword('');
      setPriority(taskModalDefaults?.priority || 'alta');
      setExternalCode('');
      setCheckinType('Padrão do colaborador');
      setUseSatisfactionSurvey(false);
      setAutoSendOs(false);
      setEquipmentId(taskModalDefaults?.equipment_id ? String(taskModalDefaults.equipment_id) : '');
      setServiceId(taskModalDefaults?.service_id ? String(taskModalDefaults.service_id) : '');
      setServiceValue('0');
      setExpenseValue(String(taskModalDefaults?.expense_value || 0));
      setAttachments([]);
    }
  }, [taskModalOpen, taskModalDefaults, clients]);

  if (!taskModalOpen) return null;

  const isEditing = Boolean(taskModalDefaults?.id);
  const matchingClients = clients.filter((c) =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const selectClient = (c: any) => {
    setClientId(String(c.id));
    setClientSearch(c.name);
    setAddress(c.address);
    if (!description) setDescription(c.name);
  };

  const buildPayload = () => ({
    title: description.trim() || clientSearch.trim() || 'Nova Tarefa',
    description: description.trim(),
    client_id: targetMode === 'cliente' && clientId ? Number(clientId) : null,
    collaborator_id: executorMode === 'colaborador' && collaboratorId ? Number(collaboratorId) : null,
    team_name: executorMode === 'equipe' ? teamName : null,
    equipment_id: equipmentId ? Number(equipmentId) : null,
    service_id: serviceId ? Number(serviceId) : null,
    task_type: taskType || 'Vistoria',
    questionnaire_id: questionnaireId ? Number(questionnaireId) : null,
    estimated_duration: estimatedDuration,
    keyword,
    priority,
    external_code: externalCode,
    checkin_type: checkinType,
    repeat_task: repeatTask,
    use_satisfaction_survey: useSatisfactionSurvey,
    auto_send_os: autoSendOs,
    scheduled_date: scheduledDate || null,
    scheduled_time: scheduledDate ? scheduledTime : null,
    end_time: scheduledDate ? scheduledTime : null,
    address,
    service_value: Number(serviceValue || 0),
    expense_value: Number(expenseValue || 0),
    attachments,
    status: (scheduledDate ? 'agendada' : 'sem_agendamento') as TaskStatus,
  });

  const handleSave = async (keepOpen: boolean) => {
    if (!description.trim()) {
      alert('Preencha a Descrição da tarefa*');
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      if (isEditing && taskModalDefaults?.id) {
        await updateTask(taskModalDefaults.id, payload);
      } else {
        await createTask(payload);
      }
      if (keepOpen) {
        setDescription('');
        setClientId('');
        setClientSearch('');
        setExternalCode('');
        setKeyword('');
      } else {
        closeNewTaskModal();
      }
    } finally {
      setSaving(false);
    }
  };

  const underlineStyle: React.CSSProperties = {
    border: 'none',
    borderBottom: '1px solid #d1d5db',
    borderRadius: 0,
    padding: '6px 2px',
    width: '100%',
    outline: 'none',
    background: 'transparent',
    fontSize: 13,
  };

  return (
    <div className="ir-drawer-backdrop" onClick={closeNewTaskModal}>
      <div
        style={{
          width: 980,
          maxWidth: '94vw',
          height: '100%',
          background: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 32px rgba(0,0,0,0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Purple Header (igual ao Auvo) */}
        <div
          style={{
            background: '#5c17d6',
            color: '#ffffff',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600 }}>
            <Plus size={18} strokeWidth={2.5} />
            <span>{isEditing ? `Editar tarefa ${taskModalDefaults?.code}` : 'Cadastrar nova tarefa'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              onClick={closeNewTaskModal}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.65)',
                color: '#fff',
                borderRadius: 4,
                padding: '4px 10px',
                fontSize: 11.5,
              }}
            >
              Trocar para versão antiga
            </button>
            <button
              type="button"
              onClick={closeNewTaskModal}
              style={{ background: 'none', border: 'none', color: '#fff', padding: 2 }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 5 Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 24,
            padding: '0 20px',
            borderBottom: '1px solid #e5e7eb',
            background: '#ffffff',
          }}
        >
          {[
            ['geral', 'Geral'],
            ['equipamentos', 'Equipamentos'],
            ['valores', 'Valores'],
            ['anexos', 'Anexos'],
            ['notificacoes', 'Notificações e pesquisas'],
          ].map(([k, label]) => {
            const active = activeTab === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setActiveTab(k as TabKey)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: active ? '2.5px solid #5c17d6' : '2.5px solid transparent',
                  padding: '11px 2px',
                  fontSize: 13,
                  fontWeight: active ? 600 : 500,
                  color: active ? '#5c17d6' : '#4b5563',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 18, background: '#fafafa' }}>
          {activeTab === 'geral' && (
            <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 16 }}>
              {/* Left Card */}
              <div className="ir-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Tarefa para</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 10 }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        checked={targetMode === 'cliente'}
                        onChange={() => setTargetMode('cliente')}
                        style={{ accentColor: '#5c17d6' }}
                      />
                      <span>Cliente</span>
                      <button
                        type="button"
                        onClick={() => {
                          closeNewTaskModal();
                          navigate('/gerenciarClientes/cliente');
                        }}
                        style={{ background: 'none', border: 'none', color: '#5c17d6', fontWeight: 600, fontSize: 12 }}
                      >
                        + Novo
                      </button>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        checked={targetMode === 'endereco'}
                        onChange={() => setTargetMode('endereco')}
                        style={{ accentColor: '#5c17d6' }}
                      />
                      <span>Endereço</span>
                    </label>
                  </div>

                  {targetMode === 'cliente' ? (
                    <div style={{ position: 'relative' }}>
                      <input
                        style={underlineStyle}
                        placeholder="Busca de clientes cadastrados"
                        value={clientSearch}
                        onChange={(e) => {
                          setClientSearch(e.target.value);
                          setClientId('');
                        }}
                      />
                      {clientSearch && !clientId && matchingClients.length > 0 && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            background: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: 6,
                            boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
                            maxHeight: 160,
                            overflowY: 'auto',
                            zIndex: 20,
                          }}
                        >
                          {matchingClients.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => selectClient(c)}
                              style={{
                                display: 'block',
                                width: '100%',
                                textAlign: 'left',
                                padding: '7px 10px',
                                border: 'none',
                                background: '#fff',
                                borderBottom: '1px solid #f3f4f6',
                              }}
                            >
                              <div style={{ fontWeight: 600, fontSize: 12.5 }}>{c.name}</div>
                              <div style={{ fontSize: 11, color: '#6b7280' }}>{c.address}</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      style={underlineStyle}
                      placeholder="Digite o endereço completo..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  )}
                </div>

                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Tarefa será executada por</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 10 }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        checked={executorMode === 'colaborador'}
                        onChange={() => setExecutorMode('colaborador')}
                        style={{ accentColor: '#5c17d6' }}
                      />
                      <span>Colaborador</span>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        checked={executorMode === 'equipe'}
                        onChange={() => setExecutorMode('equipe')}
                        style={{ accentColor: '#5c17d6' }}
                      />
                      <span>Equipe</span>
                    </label>
                  </div>

                  {executorMode === 'colaborador' ? (
                    <select
                      style={underlineStyle}
                      value={collaboratorId}
                      onChange={(e) => setCollaboratorId(e.target.value)}
                    >
                      <option value="">Não informar</option>
                      {collaborators.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select style={underlineStyle} value={teamName} onChange={(e) => setTeamName(e.target.value)}>
                      <option value="">Selecione uma equipe...</option>
                      <option value="Equipe Zona Sul">Equipe Zona Sul</option>
                      <option value="Equipe Centro">Equipe Centro</option>
                      <option value="Equipe Manutenção">Equipe Manutenção</option>
                    </select>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Agendamento</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>Data</div>
                      <input
                        type="date"
                        style={underlineStyle}
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>Hora</div>
                      <input
                        type="time"
                        style={underlineStyle}
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                      />
                    </div>
                  </div>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 14, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={repeatTask}
                      onChange={(e) => setRepeatTask(e.target.checked)}
                    />
                    <span>Repetir tarefa</span>
                  </label>
                </div>
              </div>

              {/* Right Card */}
              <div className="ir-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
                    Descrição da tarefa<span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    style={underlineStyle}
                    placeholder="Ex: Vistoria de entrada - Apto 1201"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Tipo de tarefa</label>
                    <select style={underlineStyle} value={taskType} onChange={(e) => setTaskType(e.target.value)}>
                      <option value="">Selecione...</option>
                      <option value="Vistoria">Vistoria</option>
                      <option value="Manutenção">Manutenção</option>
                      <option value="Inspeção">Inspeção</option>
                      <option value="Entrega de Chaves">Entrega de Chaves</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Questionário</label>
                    <select style={underlineStyle} value={questionnaireId} onChange={(e) => setQuestionnaireId(e.target.value)}>
                      <option value="">Selecione...</option>
                      {questionnaires.map((q) => (
                        <option key={q.id} value={q.id}>
                          {q.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Duração estimada</label>
                    <input
                      style={underlineStyle}
                      placeholder="hh:mm"
                      value={estimatedDuration}
                      onChange={(e) => setEstimatedDuration(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Palavra chave</label>
                    <input style={underlineStyle} value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Prioridade</label>
                    <select style={underlineStyle} value={priority} onChange={(e) => setPriority(e.target.value)}>
                      <option value="alta">Alta</option>
                      <option value="normal">Normal</option>
                      <option value="baixa">Baixa</option>
                      <option value="urgente">Urgente</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Código externo</label>
                    <input style={underlineStyle} value={externalCode} onChange={(e) => setExternalCode(e.target.value)} />
                  </div>
                </div>

                <div style={{ maxWidth: 260 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Tipo de check-in</label>
                  <select style={underlineStyle} value={checkinType} onChange={(e) => setCheckinType(e.target.value)}>
                    <option value="Padrão do colaborador">Padrão do colaborador</option>
                    <option value="GPS Obrigatório">GPS Obrigatório</option>
                    <option value="QR Code">QR Code</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 22, paddingTop: 6 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={useSatisfactionSurvey}
                      onChange={(e) => setUseSatisfactionSurvey(e.target.checked)}
                    />
                    <span>Usar pesquisa de satisfação</span>
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={autoSendOs}
                      onChange={(e) => setAutoSendOs(e.target.checked)}
                    />
                    <span>Envio automático de OS</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'equipamentos' && (
            <div className="ir-card" style={{ padding: 16 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Vincular Equipamento</label>
              <select className="ir-select" value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)}>
                <option value="">Nenhum equipamento</option>
                {equipments.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.code} - {eq.name} ({eq.client_name || 'Sem cliente'})
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'valores' && (
            <div className="ir-card" style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Serviço</label>
                <select
                  className="ir-select"
                  value={serviceId}
                  onChange={(e) => {
                    setServiceId(e.target.value);
                    const s = services.find((x) => String(x.id) === e.target.value);
                    if (s) setServiceValue(String(s.price));
                  }}
                >
                  <option value="">Selecione...</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (R$ {s.price})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Valor do Serviço (R$)</label>
                <input className="ir-input" type="number" step="0.01" value={serviceValue} onChange={(e) => setServiceValue(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Despesa Prevista (R$)</label>
                <input className="ir-input" type="number" step="0.01" value={expenseValue} onChange={(e) => setExpenseValue(e.target.value)} />
              </div>
            </div>
          )}

          {activeTab === 'anexos' && (
            <div className="ir-card" style={{ padding: 16 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Adicionar Anexo (Nome ou URL)</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input
                  className="ir-input"
                  placeholder="Ex: planta-apartamento.pdf"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-purple"
                  onClick={() => {
                    if (attachmentUrl.trim()) {
                      setAttachments((prev) => [...prev, attachmentUrl.trim()]);
                      setAttachmentUrl('');
                    }
                  }}
                >
                  Adicionar
                </button>
              </div>
              {attachments.map((a, i) => (
                <div key={i} style={{ padding: '6px 10px', border: '1px solid #e5e7eb', borderRadius: 4, marginBottom: 4 }}>
                  {a}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'notificacoes' && (
            <div className="ir-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={useSatisfactionSurvey} onChange={(e) => setUseSatisfactionSurvey(e.target.checked)} />
                <span>Enviar pesquisa de satisfação ao cliente após o check-out</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={autoSendOs} onChange={(e) => setAutoSendOs(e.target.checked)} />
                <span>Enviar Ordem de Serviço em PDF automaticamente por e-mail / WhatsApp</span>
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 18px',
            borderTop: '1px solid #e5e7eb',
            background: '#ffffff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button type="button" className="btn btn-outline" onClick={closeNewTaskModal}>
            <X size={14} /> Fechar
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            {!isEditing && (
              <button
                type="button"
                className="btn"
                style={{ background: '#14c38e', color: '#ffffff', fontWeight: 600 }}
                disabled={saving}
                onClick={() => handleSave(true)}
              >
                <Save size={14} /> Salvar e incluir outra tarefa
              </button>
            )}
            <button
              type="button"
              className="btn"
              style={{ background: '#14c38e', color: '#ffffff', fontWeight: 600 }}
              disabled={saving}
              onClick={() => handleSave(false)}
            >
              <Save size={14} /> {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
