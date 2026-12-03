import React, { useState } from 'react';
import { RefreshCw, Save, Copy, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';

export const ConfiguracoesPage: React.FC = () => {
  const { settings, refreshAll } = useApp();
  const [companyName, setCompanyName] = useState(settings.company_name);
  const [webhookUrl, setWebhookUrl] = useState(settings.webhook_url);
  const [copied, setCopied] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updateSettings({ company_name: companyName, webhook_url: webhookUrl });
    await refreshAll();
    setSavedMsg('Configurações salvas no banco de dados!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleRegenToken = async () => {
    await api.regenerateToken();
    await refreshAll();
    setSavedMsg('Novo token API gerado com sucesso!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const copyToken = () => {
    navigator.clipboard.writeText(settings.api_token || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ padding: '20px', maxWidth: 820, margin: '0 auto' }}>
      <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14 }}>Configurações & Integração API</h2>

      {savedMsg && (
        <div style={{ padding: '10px 14px', background: '#dcfce7', color: '#166534', borderRadius: 6, marginBottom: 14, fontWeight: 600 }}>
          {savedMsg}
        </div>
      )}

      <div className="ir-card" style={{ padding: 18, marginBottom: 16 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Integração & Chaves de Acesso</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>APP KEY (Fixa)</label>
            <input className="ir-input" readOnly value={settings.app_key} style={{ background: '#f9fafb', fontFamily: 'monospace' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>API Token</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="ir-input" readOnly value={settings.api_token} style={{ background: '#f9fafb', fontFamily: 'monospace' }} />
              <button type="button" className="btn btn-outline" onClick={copyToken}>
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copiado' : 'Copiar'}
              </button>
              <button type="button" className="btn btn-purple" onClick={handleRegenToken}>
                <RefreshCw size={14} /> Gerar novo token
              </button>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="ir-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700 }}>Dados da Conta</h3>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Nome da Empresa</label>
          <input className="ir-input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>URL de Webhook (Retornos)</label>
          <input className="ir-input" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-blue">
            <Save size={14} /> Salvar Configurações
          </button>
        </div>
      </form>
    </div>
  );
};
