import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import type {
  AppSettings,
  Client,
  Collaborator,
  Equipment,
  NotificationItem,
  ServiceItem,
  Task,
} from '../types';

interface AppContextType {
  loading: boolean;
  settings: AppSettings;
  collaborators: Collaborator[];
  clients: Client[];
  equipments: Equipment[];
  services: ServiceItem[];
  notifications: NotificationItem[];
  tasks: Task[];
  unscheduledTasks: Task[];
  selectedTask: Task | null;
  setSelectedTask: (task: Task | null) => void;
  taskModalOpen: boolean;
  taskModalDefaults: Partial<Task> | null;
  openNewTaskModal: (defaults?: Partial<Task>) => void;
  closeNewTaskModal: () => void;
  refreshAll: () => Promise<void>;
  refreshTasks: () => Promise<void>;
  createTask: (data: Partial<Task>) => Promise<Task>;
  updateTask: (id: number, data: Partial<Task>) => Promise<Task>;
  deleteTask: (id: number) => Promise<void>;
  dismissBanner: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  brand_name: 'Indique Rotas',
  company_name: 'Indik Assessoria Imobiliaria',
  user_name: 'Gabriel',
  user_email: 'gestao@indikassessoria.com.br',
  app_key: 'IR-APP-9F42-8810-INDIK',
  api_token: '',
  webhook_url: '',
  banner_dismissed: '0',
};

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskModalDefaults, setTaskModalDefaults] = useState<Partial<Task> | null>(null);

  const refreshTasks = useCallback(async () => {
    const allTasks = await api.getTasks();
    setTasks(allTasks);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [boot, allTasks] = await Promise.all([api.getBootstrap(), api.getTasks()]);
      setSettings(boot.settings || defaultSettings);
      setCollaborators(boot.collaborators || []);
      setClients(boot.clients || []);
      setEquipments(boot.equipments || []);
      setServices(boot.services || []);
      setNotifications(boot.notifications || []);
      setTasks(allTasks || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const unscheduledTasks = tasks.filter(
    (t) => !t.scheduled_date || t.status === 'sem_agendamento'
  );

  const openNewTaskModal = (defaults?: Partial<Task>) => {
    setTaskModalDefaults(defaults || null);
    setTaskModalOpen(true);
  };

  const closeNewTaskModal = () => {
    setTaskModalOpen(false);
    setTaskModalDefaults(null);
  };

  const createTask = async (data: Partial<Task>) => {
    const created = await api.createTask(data);
    await refreshTasks();
    return created;
  };

  const updateTask = async (id: number, data: Partial<Task>) => {
    const updated = await api.updateTask(id, data);
    await refreshTasks();
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask(updated);
    }
    return updated;
  };

  const deleteTask = async (id: number) => {
    await api.deleteTask(id);
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask(null);
    }
    await refreshTasks();
  };

  const dismissBanner = async () => {
    setSettings((prev) => ({ ...prev, banner_dismissed: '1' }));
    await api.updateSettings({ banner_dismissed: '1' });
  };

  const markAllNotificationsRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: 1 })));
  };

  return (
    <AppContext.Provider
      value={{
        loading,
        settings,
        collaborators,
        clients,
        equipments,
        services,
        notifications,
        tasks,
        unscheduledTasks,
        selectedTask,
        setSelectedTask,
        taskModalOpen,
        taskModalDefaults,
        openNewTaskModal,
        closeNewTaskModal,
        refreshAll,
        refreshTasks,
        createTask,
        updateTask,
        deleteTask,
        dismissBanner,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
