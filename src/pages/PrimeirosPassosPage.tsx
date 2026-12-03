import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export const PrimeirosPassosPage: React.FC = () => {
  const navigate = useNavigate();

  const steps = [
    { title: '1. Cadastre seus Clientes e Imóveis', desc: 'Importe ou adicione os endereços e contatos para agilizar as vistorias.', to: '/clientes', done: true },
    { title: '2. Configure sua Equipe de Campo', desc: 'Adicione vistoriadores e defina a taxa de reembolso por KM.', to: '/colaboradores', done: true },
    { title: '3. Planeje e Agende Ordens de Serviço', desc: 'Distribua as tarefas na agenda mensal ou linha do tempo.', to: '/planejamento', done: true },
    { title: '4. Gere seu Token de Integração', desc: 'Configure a chave API para retornos e webhooks externos.', to: '/configuracoes?tab=integracao', done: false },
  ];

  return (
    <div style={{ padding: '20px', maxWidth: 880, margin: '0 auto' }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Primeiros Passos no Indique Rotas</h2>
      <p style={{ color: '#6b7280', marginBottom: 18 }}>
        Guia rápido para colocar toda a operação de campo e roteirização em funcionamento.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {steps.map((s) => (
          <div key={s.title} className="ir-card" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={22} color={s.done ? '#10B981' : '#D1D5DB'} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{s.title}</div>
                <div style={{ color: '#6b7280', fontSize: 12.5 }}>{s.desc}</div>
              </div>
            </div>
            <button className="btn btn-purple" onClick={() => navigate(s.to)}>
              Acessar <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
