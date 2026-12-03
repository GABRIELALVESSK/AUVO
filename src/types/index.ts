export type TaskStatus = 'agendada' | 'em_andamento' | 'finalizada' | 'atrasada' | 'sem_agendamento' | 'cancelada';

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Task {
  id: number;
  code: string;
  title: string;
  client_id: number | null;
  collaborator_id: number | null;
  equipment_id: number | null;
  service_id: number | null;
  task_type: string;
  priority: string;
  status: TaskStatus;
  scheduled_date: string | null;
  scheduled_time: string | null;
  end_time: string | null;
  address: string;
  description: string;
  checklist_json: string;
  photos_count: number;
  signature_done: number;
  checkin_at: string | null;
  checkout_at: string | null;
  km_driven: number;
  expense_value: number;
  rating: number | null;
  client_name?: string;
  client_neighborhood?: string;
  collaborator_name?: string;
  collaborator_color?: string;
  equipment_name?: string;
  service_name?: string;
}

export interface Client {
  id: number;
  name: string;
  cnpj_cpf: string;
  segment: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  contact_name: string;
  phone: string;
  email: string;
  lat?: number;
  lng?: number;
  notes: string;
  total_tasks?: number;
  total_equipments?: number;
}

export interface Collaborator {
  id: number;
  name: string;
  role: string;
  email: string;
  phone: string;
  status: string;
  avatar_color: string;
  gps_active: number;
  battery_level: number;
  last_seen: string;
  lat?: number;
  lng?: number;
  km_rate: number;
  total_tasks?: number;
  completed_tasks?: number;
}

export interface Equipment {
  id: number;
  code: string;
  name: string;
  brand: string;
  model: string;
  serial_number: string;
  client_id: number | null;
  client_name?: string;
  last_maintenance: string | null;
  next_maintenance: string | null;
  status: string;
  notes: string;
}

export interface ServiceItem {
  id: number;
  name: string;
  category: string;
  default_duration_min: number;
  price: number;
  description: string;
  active: number;
}

export interface FinancialEntry {
  id: number;
  type: 'receita' | 'despesa' | 'reembolso_km';
  description: string;
  category: string;
  client_id: number | null;
  collaborator_id: number | null;
  client_name?: string;
  collaborator_name?: string;
  amount: number;
  due_date: string;
  paid_date: string | null;
  status: 'pendente' | 'pago' | 'atrasado';
  payment_method: string;
}

export interface DeskTicket {
  id: number;
  code: string;
  subject: string;
  client_id: number | null;
  collaborator_id: number | null;
  client_name?: string;
  collaborator_name?: string;
  priority: string;
  status: 'aberto' | 'em_atendimento' | 'resolvido';
  channel: string;
  description: string;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  channel_name: string;
  sender_name: string;
  sender_role: string;
  message: string;
  created_at: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  read: number;
  created_at: string;
}

export interface AppSettings {
  brand_name: string;
  company_name: string;
  user_name: string;
  user_email: string;
  app_key: string;
  api_token: string;
  webhook_url: string;
  banner_dismissed: string;
  [key: string]: string;
}
