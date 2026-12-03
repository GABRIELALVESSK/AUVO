import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { FloatingChatWidget } from './components/FloatingChatWidget';
import { PlanejamentoPage } from './pages/PlanejamentoPage';
import { TarefasPage } from './pages/TarefasPage';
import { MonitoramentoPage } from './pages/MonitoramentoPage';
import { ClientesPage } from './pages/ClientesPage';
import { ColaboradoresPage } from './pages/ColaboradoresPage';
import { EquipamentosPage } from './pages/EquipamentosPage';
import { ServicosPage } from './pages/ServicosPage';
import { FinanceiroPage } from './pages/FinanceiroPage';
import { RelatoriosPage } from './pages/RelatoriosPage';
import { DeskPage } from './pages/DeskPage';
import { ChatPage } from './pages/ChatPage';
import { PrimeirosPassosPage } from './pages/PrimeirosPassosPage';
import { ConfiguracoesPage } from './pages/ConfiguracoesPage';
import { OrcamentosPage } from './pages/OrcamentosPage';
import { ContratosPage } from './pages/ContratosPage';
import { ProdutosPage } from './pages/ProdutosPage';
import { QuestionariosPage } from './pages/QuestionariosPage';
import { PesquisaSatisfacaoPage } from './pages/PesquisaSatisfacaoPage';
import { GruposClientesPage } from './pages/GruposClientesPage';
import { RelatorioTarefasPage } from './pages/RelatorioTarefasPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Navigate to="/planejamento" replace />} />
            <Route path="/planejamento" element={<PlanejamentoPage />} />
            <Route path="/tarefas" element={<TarefasPage />} />
            <Route path="/monitoramento" element={<MonitoramentoPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/gerenciarClientes/cliente" element={<ClientesPage />} />
            <Route path="/gerenciarGruposClientes" element={<GruposClientesPage />} />
            <Route path="/colaboradores" element={<ColaboradoresPage />} />
            <Route path="/equipamentos" element={<EquipamentosPage />} />
            <Route path="/servicos" element={<ServicosPage />} />
            <Route path="/financeiro" element={<FinanceiroPage />} />
            <Route path="/relatorios" element={<RelatoriosPage />} />
            <Route path="/relatorioTarefas" element={<RelatorioTarefasPage />} />
            <Route path="/desk" element={<DeskPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/primeiros-passos" element={<PrimeirosPassosPage />} />
            <Route path="/configuracoes" element={<ConfiguracoesPage />} />
            <Route path="/orcamentos" element={<OrcamentosPage />} />
            <Route path="/contratos" element={<ContratosPage />} />
            <Route path="/produtos" element={<ProdutosPage />} />
            <Route path="/questionarios" element={<QuestionariosPage />} />
            <Route path="/pesquisa-satisfacao" element={<PesquisaSatisfacaoPage />} />
            <Route path="*" element={<Navigate to="/planejamento" replace />} />
          </Routes>
        </main>
        <TaskFormModal />
        <TaskDetailDrawer />
        <FloatingChatWidget />
      </div>
    </AppProvider>
  );
};

export default App;
