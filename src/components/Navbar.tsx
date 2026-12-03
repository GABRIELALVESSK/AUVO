import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Plus,
  Calendar,
  MapPin,
  ClipboardList,
  Users,
  Building2,
  Wrench,
  Briefcase,
  DollarSign,
  BarChart3,
  MessageSquare,
  LifeBuoy,
  Sparkles,
  Settings,
  KeyRound,
  Info,
  X,
  Route,
  CheckCheck,
  FileText,
  FileSignature,
  Package,
  ListChecks,
  Star,
  FolderTree,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    settings,
    notifications,
    openNewTaskModal,
    dismissBanner,
    markAllNotificationsRead,
  } = useApp();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const go = (path: string) => {
    setOpenMenu(null);
    navigate(path);
  };

  const isActive = (prefixes: string[]) =>
    prefixes.some((p) => location.pathname.startsWith(p));

  return (
    <div ref={navRef}>
      <header className="ir-navbar">
        <div className="ir-nav-left">
          <button
            className="ir-brand-badge"
            onClick={() => go('/planejamento')}
            title="Indique Rotas"
          >
            <Route size={14} strokeWidth={2.5} />
            <span>Indique Rotas</span>
          </button>

          {/* Operação */}
          <div className="ir-nav-item">
            <button
              className={`ir-nav-btn ${isActive(['/planejamento', '/tarefas', '/monitoramento', '/orcamentos', '/contratos', '/pesquisa-satisfacao']) ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'operacao' ? null : 'operacao')}
            >
              <span>Operação</span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'operacao' && (
              <div className="ir-dropdown">
                <button className="ir-dropdown-item" onClick={() => go('/planejamento')}>
                  <Calendar size={15} color="#5C17D6" />
                  <span>Planejamento (Agenda)</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/tarefas')}>
                  <ClipboardList size={15} color="#5C17D6" />
                  <span>Tarefas e Ordens de Serviço</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/monitoramento')}>
                  <MapPin size={15} color="#5C17D6" />
                  <span>Monitoramento & Rotas</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/orcamentos')}>
                  <FileText size={15} color="#5C17D6" />
                  <span>Orçamentos</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/contratos')}>
                  <FileSignature size={15} color="#5C17D6" />
                  <span>Contratos & PMOC</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/pesquisa-satisfacao')}>
                  <Star size={15} color="#5C17D6" />
                  <span>Pesquisa de Satisfação</span>
                </button>
              </div>
            )}
          </div>

          {/* Cadastros */}
          <div className="ir-nav-item">
            <button
              className={`ir-nav-btn ${isActive(['/gerenciarClientes', '/gerenciarGruposClientes', '/clientes', '/colaboradores', '/equipamentos', '/servicos', '/produtos', '/questionarios']) ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'cadastros' ? null : 'cadastros')}
            >
              <span>Cadastros</span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'cadastros' && (
              <div className="ir-dropdown">
                <button className="ir-dropdown-item" onClick={() => go('/gerenciarClientes/cliente')}>
                  <Building2 size={15} color="#5C17D6" />
                  <span>Clientes</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/gerenciarGruposClientes')}>
                  <FolderTree size={15} color="#5C17D6" />
                  <span>Grupos de Clientes</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/colaboradores')}>
                  <Users size={15} color="#5C17D6" />
                  <span>Colaboradores</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/equipamentos')}>
                  <Wrench size={15} color="#5C17D6" />
                  <span>Equipamentos</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/produtos')}>
                  <Package size={15} color="#5C17D6" />
                  <span>Produtos & Estoque</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/servicos')}>
                  <Briefcase size={15} color="#5C17D6" />
                  <span>Tipos de Tarefa / Serviços</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/questionarios')}>
                  <ListChecks size={15} color="#5C17D6" />
                  <span>Questionários / Checklists</span>
                </button>
              </div>
            )}
          </div>

          {/* Financeiro */}
          <div className="ir-nav-item">
            <button
              className={`ir-nav-btn ${isActive(['/financeiro']) ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'financeiro' ? null : 'financeiro')}
            >
              <span>Financeiro</span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'financeiro' && (
              <div className="ir-dropdown">
                <button className="ir-dropdown-item" onClick={() => go('/financeiro')}>
                  <DollarSign size={15} color="#5C17D6" />
                  <span>Contas a Receber e Pagar</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/financeiro?tab=reembolso_km')}>
                  <Route size={15} color="#5C17D6" />
                  <span>Reembolso de KM</span>
                </button>
              </div>
            )}
          </div>

          {/* Relatórios */}
          <div className="ir-nav-item">
            <button
              className={`ir-nav-btn ${isActive(['/relatorios', '/relatorioTarefas']) ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'relatorios' ? null : 'relatorios')}
            >
              <span>Relatórios</span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'relatorios' && (
              <div className="ir-dropdown">
                <button className="ir-dropdown-item" onClick={() => go('/relatorioTarefas')}>
                  <ClipboardList size={15} color="#5C17D6" />
                  <span>Relatório de Tarefas</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/relatorios')}>
                  <BarChart3 size={15} color="#5C17D6" />
                  <span>Produtividade e Indicadores</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/relatorios?tab=km')}>
                  <MapPin size={15} color="#5C17D6" />
                  <span>KM Rodado & Despesas</span>
                </button>
              </div>
            )}
          </div>

          <button
            className={`ir-nav-btn ${isActive(['/desk']) ? 'active' : ''}`}
            onClick={() => go('/desk')}
          >
            <span>IndiqueDesk</span>
          </button>

          <button
            className={`ir-nav-btn ${isActive(['/chat']) ? 'active' : ''}`}
            onClick={() => go('/chat')}
          >
            <span>IndiqueChat</span>
          </button>

          <button
            className={`ir-nav-btn ${isActive(['/primeiros-passos']) ? 'active' : ''}`}
            onClick={() => go('/primeiros-passos')}
          >
            <span>Primeiros passos</span>
          </button>

          <button className="ir-nav-cta" onClick={() => openNewTaskModal()}>
            <Plus size={14} />
            <span>Nova tarefa</span>
          </button>
        </div>

        {/* Right utility area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="ir-nav-item">
            <button
              className="ir-nav-btn"
              style={{ position: 'relative', padding: '7px 9px' }}
              onClick={() => setOpenMenu(openMenu === 'notifs' ? null : 'notifs')}
              title="Notificações"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 3,
                    right: 4,
                    background: '#EF4444',
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 700,
                    borderRadius: 999,
                    minWidth: 15,
                    height: 15,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
            {openMenu === 'notifs' && (
              <div className="ir-dropdown ir-dropdown-right" style={{ width: 320, padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong style={{ fontSize: 13 }}>Notificações</strong>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '3px 8px', fontSize: 11.5 }}
                    onClick={markAllNotificationsRead}
                  >
                    <CheckCheck size={13} /> Marcar lidas
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p style={{ color: '#6b7280', fontSize: 12, padding: 8 }}>Nenhuma notificação.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: 8,
                          borderRadius: 6,
                          background: n.read ? '#f9fafb' : '#f3effd',
                          border: '1px solid #e5e7eb',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{n.title}</div>
                        <div style={{ fontSize: 11.5, color: '#4b5563', marginTop: 2 }}>{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="ir-nav-item">
            <button
              className="ir-nav-btn"
              onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.22)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                IA
              </span>
              <span style={{ maxWidth: 170, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {settings.company_name}
              </span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'user' && (
              <div className="ir-dropdown ir-dropdown-right" style={{ width: 230 }}>
                <div style={{ padding: '6px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: 4 }}>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>{settings.user_name}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{settings.user_email}</div>
                </div>
                <button className="ir-dropdown-item" onClick={() => go('/configuracoes?tab=integracao')}>
                  <KeyRound size={15} color="#5C17D6" />
                  <span>Integração & Token API</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/configuracoes')}>
                  <Settings size={15} color="#5C17D6" />
                  <span>Configurações da Conta</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/primeiros-passos')}>
                  <Sparkles size={15} color="#5C17D6" />
                  <span>Primeiros Passos</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/desk')}>
                  <LifeBuoy size={15} color="#5C17D6" />
                  <span>Central IndiqueDesk</span>
                </button>
                <button className="ir-dropdown-item" onClick={() => go('/chat')}>
                  <MessageSquare size={15} color="#5C17D6" />
                  <span>IndiqueChat Equipe</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Top Info Banner (igual ao Auvo) */}
      {settings.banner_dismissed !== '1' && (
        <div className="ir-info-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Info size={16} style={{ flexShrink: 0 }} />
            <span>
              Para retornos, acesse{' '}
              <button
                onClick={() => go('/configuracoes?tab=integracao')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0e4a6b',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Integração
              </button>{' '}
              no menu do usuário, clique em <strong>Gerar novo token</strong> e atualize o token nos sistemas integrados. A APP KEY continua a mesma. Se o novo token já foi gerado e atualizado, nenhuma ação é necessária.
            </span>
          </div>
          <button
            onClick={dismissBanner}
            style={{ background: 'none', border: 'none', color: '#1c5f85', padding: 2 }}
            title="Fechar aviso"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
