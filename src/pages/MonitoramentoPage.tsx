import React from 'react';
import { MapPin, Battery, Navigation, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MonitoramentoPage: React.FC = () => {
  const { collaborators, tasks, setSelectedTask } = useApp();

  const todayTasks = tasks.filter((t) => t.scheduled_date === '2026-12-03');

  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Monitoramento & Rotas em Tempo Real</h2>
        <p style={{ color: '#6b7280', fontSize: 12.5 }}>
          Acompanhamento de GPS da equipe externa e roteirização do dia (03/12/2026)
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 14 }}>
        {/* Left: Team Telemetry */}
        <div className="ir-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <strong style={{ fontSize: 13.5 }}>Equipe em Campo ({collaborators.length})</strong>
          {collaborators.map((c) => {
            const cTasks = todayTasks.filter((t) => t.collaborator_id === c.id);
            return (
              <div
                key={c.id}
                style={{
                  padding: 10,
                  borderRadius: 6,
                  border: '1px solid var(--ir-border)',
                  background: '#fafbfc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: c.avatar_color,
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {c.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>{c.role}</div>
                    </div>
                  </div>
                  <span
                    className="badge"
                    style={{
                      background: c.gps_active ? '#dcfce7' : '#f3f4f6',
                      color: c.gps_active ? '#166534' : '#6b7280',
                    }}
                  >
                    {c.status.replace('_', ' ')}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 11.5, color: '#4b5563' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Navigation size={12} color={c.gps_active ? '#10B981' : '#9CA3AF'} />
                    GPS {c.gps_active ? 'Ativo' : 'Off'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Battery size={12} /> {c.battery_level}%
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {c.last_seen}
                  </span>
                </div>
                <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--ir-purple)', fontWeight: 600 }}>
                  {cTasks.length} visitas na rota de hoje
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Visual Route Map + Stop Sequence */}
        <div className="ir-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              height: 290,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #e8f0fe 0%, #ede9fe 100%)',
              border: '1px solid #d8d4f2',
              position: 'relative',
              overflow: 'hidden',
              padding: 16,
            }}
          >
            <div style={{ fontWeight: 700, color: '#4b10b5', fontSize: 13 }}>
              Mapa Operacional • Rio de Janeiro (Zona Sul / Centro)
            </div>
            <p style={{ fontSize: 11.5, color: '#5b5f73' }}>
              Pontos georreferenciados das visitas agendadas e posição atual dos técnicos
            </p>

            {/* Pins */}
            {collaborators.slice(0, 4).map((c, idx) => (
              <div
                key={c.id}
                style={{
                  position: 'absolute',
                  left: `${18 + idx * 21}%`,
                  top: `${34 + (idx % 2) * 26}%`,
                  background: '#ffffff',
                  border: `2px solid ${c.avatar_color}`,
                  borderRadius: 999,
                  padding: '4px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                <MapPin size={13} color={c.avatar_color} />
                {c.name.split(' ')[0]}
              </div>
            ))}
          </div>

          <div>
            <strong style={{ fontSize: 13.5 }}>Sequência de Visitas Hoje (03/12/2026)</strong>
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {todayTasks.map((t, i) => (
                <div
                  key={t.id}
                  onClick={() => setSelectedTask(t)}
                  style={{
                    padding: '9px 12px',
                    border: '1px solid var(--ir-border)',
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'var(--ir-purple-light)',
                        color: 'var(--ir-purple)',
                        fontWeight: 700,
                        fontSize: 11,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {t.scheduled_time} • {t.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#6b7280' }}>
                        {t.address} — Técnico: {t.collaborator_name || 'Não atribuído'}
                      </div>
                    </div>
                  </div>
                  <span className={`badge badge-${t.status}`}>
                    {t.status === 'finalizada' && <CheckCircle2 size={12} />}
                    {t.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
