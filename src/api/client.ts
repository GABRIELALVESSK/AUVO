const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Erro HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  getBootstrap: () => request<any>('/bootstrap'),

  // Tasks
  getTasks: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`/tasks${qs}`);
  },
  createTask: (data: any) => request<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: number, data: any) => request<any>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTask: (id: number) => request<any>(`/tasks/${id}`, { method: 'DELETE' }),
  bulkTransferTasks: (data: any) => request<any>('/tasks/bulk-transfer', { method: 'POST', body: JSON.stringify(data) }),
  bulkDeleteTasks: (data: any) => request<any>('/tasks/bulk-delete', { method: 'POST', body: JSON.stringify(data) }),
  optimizeRoute: (data: any) => request<any>('/tasks/optimize-route', { method: 'POST', body: JSON.stringify(data) }),
  importTasks: (items: any[]) => request<any>('/tasks/import', { method: 'POST', body: JSON.stringify({ items }) }),

  // Budgets, Contracts, Products, Questionnaires, Surveys
  getBudgets: () => request<any[]>('/budgets'),
  createBudget: (data: any) => request<any>('/budgets', { method: 'POST', body: JSON.stringify(data) }),
  updateBudget: (id: number, data: any) => request<any>(`/budgets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  convertBudgetToTask: (id: number, scheduled_date?: string) => request<any>(`/budgets/${id}/convert-to-task`, { method: 'POST', body: JSON.stringify({ scheduled_date }) }),

  getContracts: () => request<any[]>('/contracts'),
  createContract: (data: any) => request<any>('/contracts', { method: 'POST', body: JSON.stringify(data) }),
  generateContractTask: (id: number) => request<any>(`/contracts/${id}/generate-task`, { method: 'POST' }),

  getProducts: () => request<any[]>('/products'),
  createProduct: (data: any) => request<any>('/products', { method: 'POST', body: JSON.stringify(data) }),
  deleteProduct: (id: number) => request<any>(`/products/${id}`, { method: 'DELETE' }),

  getQuestionnaires: () => request<any[]>('/questionnaires'),
  createQuestionnaire: (data: any) => request<any>('/questionnaires', { method: 'POST', body: JSON.stringify(data) }),

  getSurveys: () => request<any[]>('/surveys'),

  // Clients & Client Groups
  getClientGroups: () => request<any[]>('/client-groups'),
  createClientGroup: (data: any) => request<any>('/client-groups', { method: 'POST', body: JSON.stringify(data) }),
  deleteClientGroup: (id: number) => request<any>(`/client-groups/${id}`, { method: 'DELETE' }),
  getClients: () => request<any[]>('/clients'),
  createClient: (data: any) => request<any>('/clients', { method: 'POST', body: JSON.stringify(data) }),
  updateClient: (id: number, data: any) => request<any>(`/clients/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteClient: (id: number) => request<any>(`/clients/${id}`, { method: 'DELETE' }),

  // Collaborators
  getCollaborators: () => request<any[]>('/collaborators'),
  createCollaborator: (data: any) => request<any>('/collaborators', { method: 'POST', body: JSON.stringify(data) }),
  updateCollaborator: (id: number, data: any) => request<any>(`/collaborators/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteCollaborator: (id: number) => request<any>(`/collaborators/${id}`, { method: 'DELETE' }),

  // Equipments
  getEquipments: () => request<any[]>('/equipments'),
  createEquipment: (data: any) => request<any>('/equipments', { method: 'POST', body: JSON.stringify(data) }),
  deleteEquipment: (id: number) => request<any>(`/equipments/${id}`, { method: 'DELETE' }),

  // Services
  getServices: () => request<any[]>('/services'),
  createService: (data: any) => request<any>('/services', { method: 'POST', body: JSON.stringify(data) }),
  deleteService: (id: number) => request<any>(`/services/${id}`, { method: 'DELETE' }),

  // Financial
  getFinancial: () => request<any[]>('/financial'),
  createFinancial: (data: any) => request<any>('/financial', { method: 'POST', body: JSON.stringify(data) }),
  updateFinancial: (id: number, data: any) => request<any>(`/financial/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteFinancial: (id: number) => request<any>(`/financial/${id}`, { method: 'DELETE' }),

  // Reports
  getReportsSummary: () => request<any>('/reports/summary'),

  // Desk & Chat
  getDeskTickets: () => request<any[]>('/desk'),
  createDeskTicket: (data: any) => request<any>('/desk', { method: 'POST', body: JSON.stringify(data) }),
  updateDeskTicket: (id: number, data: any) => request<any>(`/desk/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getChatMessages: () => request<any[]>('/chat'),
  sendChatMessage: (data: any) => request<any>('/chat', { method: 'POST', body: JSON.stringify(data) }),

  // Notifications & Settings
  getNotifications: () => request<any[]>('/notifications'),
  markAllNotificationsRead: () => request<any>('/notifications/read-all', { method: 'PATCH' }),
  getSettings: () => request<any>('/settings'),
  updateSettings: (data: any) => request<any>('/settings', { method: 'PATCH', body: JSON.stringify(data) }),
  regenerateToken: () => request<{ api_token: string }>('/settings/regenerate-token', { method: 'POST' }),
};
