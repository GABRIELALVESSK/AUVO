const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'indique_rotas.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS collaborators (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'online',
    avatar_color TEXT NOT NULL DEFAULT '#5C17D6',
    gps_active INTEGER NOT NULL DEFAULT 1,
    battery_level INTEGER NOT NULL DEFAULT 92,
    last_seen TEXT,
    lat REAL,
    lng REAL,
    km_rate REAL NOT NULL DEFAULT 1.45,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS client_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT NOT NULL DEFAULT '#5C17D6',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cnpj_cpf TEXT,
    segment TEXT,
    group_id INTEGER REFERENCES client_groups(id) ON DELETE SET NULL,
    address TEXT NOT NULL,
    neighborhood TEXT,
    city TEXT DEFAULT 'Rio de Janeiro',
    state TEXT DEFAULT 'RJ',
    contact_name TEXT,
    phone TEXT,
    email TEXT,
    lat REAL,
    lng REAL,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS equipments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    serial_number TEXT,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    last_maintenance TEXT,
    next_maintenance TEXT,
    status TEXT NOT NULL DEFAULT 'ativo',
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    default_duration_min INTEGER NOT NULL DEFAULT 45,
    price REAL NOT NULL DEFAULT 0,
    description TEXT,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    collaborator_id INTEGER REFERENCES collaborators(id) ON DELETE SET NULL,
    equipment_id INTEGER REFERENCES equipments(id) ON DELETE SET NULL,
    service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
    task_type TEXT NOT NULL DEFAULT 'Vistoria',
    priority TEXT NOT NULL DEFAULT 'normal',
    status TEXT NOT NULL DEFAULT 'agendada',
    scheduled_date TEXT,
    scheduled_time TEXT,
    end_time TEXT,
    address TEXT,
    description TEXT,
    checklist_json TEXT DEFAULT '[]',
    photos_count INTEGER NOT NULL DEFAULT 0,
    signature_done INTEGER NOT NULL DEFAULT 0,
    checkin_at TEXT,
    checkout_at TEXT,
    km_driven REAL NOT NULL DEFAULT 0,
    expense_value REAL NOT NULL DEFAULT 0,
    service_value REAL NOT NULL DEFAULT 0,
    team_name TEXT,
    questionnaire_id INTEGER,
    estimated_duration TEXT DEFAULT '01:00',
    keyword TEXT,
    external_code TEXT,
    checkin_type TEXT DEFAULT 'Padrão do colaborador',
    repeat_task INTEGER NOT NULL DEFAULT 0,
    use_satisfaction_survey INTEGER NOT NULL DEFAULT 1,
    auto_send_os INTEGER NOT NULL DEFAULT 0,
    attachments_json TEXT DEFAULT '[]',
    rating INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS financial_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    collaborator_id INTEGER REFERENCES collaborators(id) ON DELETE SET NULL,
    task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
    amount REAL NOT NULL DEFAULT 0,
    due_date TEXT NOT NULL,
    paid_date TEXT,
    status TEXT NOT NULL DEFAULT 'pendente',
    payment_method TEXT DEFAULT 'PIX',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS desk_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    subject TEXT NOT NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    collaborator_id INTEGER REFERENCES collaborators(id) ON DELETE SET NULL,
    priority TEXT NOT NULL DEFAULT 'media',
    status TEXT NOT NULL DEFAULT 'aberto',
    channel TEXT NOT NULL DEFAULT 'Portal',
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel_name TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_role TEXT NOT NULL DEFAULT 'equipe',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info',
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    total_value REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'enviado',
    valid_until TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    frequency TEXT NOT NULL DEFAULT 'mensal',
    monthly_value REAL NOT NULL DEFAULT 0,
    next_visit_date TEXT,
    status TEXT NOT NULL DEFAULT 'ativo',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Materiais',
    stock_qty INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER NOT NULL DEFAULT 5,
    unit_price REAL NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS questionnaires (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    task_type TEXT NOT NULL DEFAULT 'Vistoria',
    questions_json TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS satisfaction_surveys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    collaborator_id INTEGER REFERENCES collaborators(id) ON DELETE SET NULL,
    score INTEGER NOT NULL DEFAULT 5,
    comment TEXT,
    answered_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function seedIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM collaborators').get().c;
  if (count > 0) return;

  const insertSetting = db.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)');
  insertSetting.run('brand_name', 'Indique Rotas');
  insertSetting.run('company_name', 'Indik Assessoria Imobiliaria');
  insertSetting.run('user_name', 'Gabriel');
  insertSetting.run('user_email', 'gestao@indikassessoria.com.br');
  insertSetting.run('app_key', 'IR-APP-9F42-8810-INDIK');
  insertSetting.run('api_token', 'tok_live_indiquerotas_7b9e3a12f4c8');
  insertSetting.run('webhook_url', 'https://api.indiquerotas.com.br/webhooks/retorno');
  insertSetting.run('banner_dismissed', '0');

  const insertCollab = db.prepare(`
    INSERT INTO collaborators (name, role, email, phone, status, avatar_color, gps_active, battery_level, last_seen, lat, lng, km_rate)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const collabs = [
    ['Carlos Eduardo', 'Vistoriador Sênior', 'carlos@indik.com.br', '(21) 99812-3301', 'em_rota', '#5C17D6', 1, 88, 'Há 2 min', -22.9711, -43.1822, 1.50],
    ['Mariana Costa', 'Técnica de Campo', 'mariana@indik.com.br', '(21) 99744-1190', 'em_atendimento', '#1E88E5', 1, 74, 'Agora', -22.9836, -43.2045, 1.45],
    ['Rafael Oliveira', 'Vistoriador Pleno', 'rafael@indik.com.br', '(21) 99650-8821', 'online', '#10B981', 1, 95, 'Há 1 min', -22.9665, -43.1789, 1.45],
    ['Fernanda Lima', 'Analista de Rotas', 'fernanda@indik.com.br', '(21) 99511-4022', 'online', '#F59E0B', 1, 61, 'Há 5 min', -22.9519, -43.2105, 1.40],
    ['Lucas Mendes', 'Vistoriador Júnior', 'lucas@indik.com.br', '(21) 99432-7710', 'offline', '#6B7280', 0, 29, 'Há 45 min', -22.9321, -43.1755, 1.40],
  ];
  for (const c of collabs) insertCollab.run(...c);

  const insertGroup = db.prepare('INSERT INTO client_groups (name, description, color) VALUES (?, ?, ?)');
  insertGroup.run('Condomínios Zona Sul', 'Condomínios residenciais em Copacabana e Ipanema', '#5C17D6');
  insertGroup.run('Imóveis Residenciais', 'Apartamentos e casas de locação mensal', '#1E88E5');
  insertGroup.run('Edifícios Comerciais', 'Salas, lojas e escritórios no Centro e Zona Sul', '#10B981');
  insertGroup.run('Coberturas & Alto Padrão', 'Imóveis VIP com inspeção especial', '#F59E0B');

  const insertClient = db.prepare(`
    INSERT INTO clients (name, cnpj_cpf, segment, group_id, address, neighborhood, city, state, contact_name, phone, email, lat, lng, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const clients = [
    ['SOLAR PRINCESA F', '12.345.678/0001-10', 'Condomínio Residencial', 1, 'Av. Princesa Isabel, 320', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Síndico Roberto', '(21) 2541-1020', 'adm@solarprincesa.com.br', -22.9632, -43.1731, 'Portaria 24h, retirar chave na recepção.'],
    ['SOLAR 430 | 1201', '23.456.789/0001-20', 'Imóvel Residencial', 2, 'Rua Barata Ribeiro, 430 - Apto 1201', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Ana Paula', '(21) 98821-4400', 'anapaula@email.com', -22.9685, -43.1842, 'Vistoria de entrada programada.'],
    ['FRANCO | 1019', '34.567.890/0001-30', 'Edifício Comercial', 3, 'Av. Nossa Sra. de Copacabana, 1019', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Marcos Franco', '(21) 98112-9090', 'contato@francoimoveis.com.br', -22.9765, -43.1895, 'Autorizar entrada com CPF.'],
    ['TOULON | 1218', '45.678.901/0001-40', 'Condomínio', 1, 'Rua Visconde de Pirajá, 1218', 'Ipanema', 'Rio de Janeiro', 'RJ', 'Helena Souza', '(21) 2287-4500', 'toulon@condominio.com.br', -22.9841, -43.2082, 'Chave com zelador.'],
    ['PORTO BELLO | 121', '56.789.012/0001-50', 'Residencial', 2, 'Rua Prudente de Morais, 121', 'Ipanema', 'Rio de Janeiro', 'RJ', 'Ricardo Alves', '(21) 99200-3100', 'ricardo@portobello.com.br', -22.9862, -43.1991, 'Verificar medidores de água e gás.'],
    ['DOIS DE AGOSTO', '67.890.123/0001-60', 'Residencial', 2, 'Rua Dois de Agosto, 88', 'Botafogo', 'Rio de Janeiro', 'RJ', 'Patrícia Gomes', '(21) 99123-7788', 'patricia@doisdeagosto.com', -22.9508, -43.1839, 'Cliente acompanha vistoria.'],
    ['SISAL ATLANTICO', '78.901.234/0001-70', 'Frente Mar', 1, 'Av. Atlântica, 2100', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Eduardo Pires', '(21) 2548-9900', 'sisal@atlantico.com.br', -22.9698, -43.1802, 'Acesso pela garagem B.'],
    ['AYRES SALDANHA', '89.012.345/0001-80', 'Residencial', 2, 'Rua Aires Saldanha, 140', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Juliana Reis', '(21) 98765-1234', 'juliana@ayressaldanha.com', -22.9752, -43.1877, 'Vistoria de saída com fotos.'],
    ['OURO NEGRO AA', '90.123.456/0001-90', 'Comercial', 3, 'Av. Rio Branco, 156 - Sala 904', 'Centro', 'Rio de Janeiro', 'RJ', 'Sérgio Teixeira', '(21) 2221-3344', 'sergio@ouronegro.com.br', -22.9055, -43.1773, 'Horário comercial apenas.'],
    ['ARIANA | 2 202', '11.222.333/0001-01', 'Residencial', 2, 'Rua Bolívar, 202 - Bloco 2', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Ariana Dias', '(21) 98444-5566', 'ariana@dias.com', -22.9740, -43.1901, 'Testar fechadura eletrônica.'],
    ['ANA BASTOS | 1212', '22.333.444/0001-02', 'Residencial', 2, 'Rua Figueiredo de Magalhães, 1212', 'Copacabana', 'Rio de Janeiro', 'RJ', 'Ana Bastos', '(21) 99333-2211', 'ana@bastos.com.br', -22.9672, -43.1878, ''],
    ['VISTA | 1215', '33.444.555/0001-03', 'Cobertura', 4, 'Av. Vieira Souto, 1215', 'Ipanema', 'Rio de Janeiro', 'RJ', 'Bruno Martins', '(21) 99888-7766', 'bruno@vistaipanema.com', -22.9871, -43.2015, 'Inspeção completa + drone.'],
  ];
  for (const cl of clients) insertClient.run(...cl);

  const insertEquip = db.prepare(`
    INSERT INTO equipments (code, name, brand, model, serial_number, client_id, last_maintenance, next_maintenance, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const equips = [
    ['EQ-1001', 'Fechadura Digital Biométrica', 'Intelbras', 'FR 700', 'SN-INT-88912', 1, '2026-10-15', '2026-12-20', 'ativo', 'Bateria trocada em outubro'],
    ['EQ-1002', 'Central de Ar Split Inverter 24k', 'Daikin', 'FTXS24', 'SN-DK-44210', 4, '2026-09-10', '2026-12-10', 'manutencao', 'Limpeza de filtros e dreno'],
    ['EQ-1003', 'Medidor Digital Energia Trifásico', 'Landis+Gyr', 'E650', 'SN-LG-77123', 7, '2026-11-01', '2027-02-01', 'ativo', 'Leitura mensal automática'],
    ['EQ-1004', 'Câmera CFTV IP Dome 4MP', 'Hikvision', 'DS-2CD2143', 'SN-HK-30911', 9, '2026-08-22', '2026-12-05', 'alerta', 'Sinal intermitente no hall'],
    ['EQ-1005', 'Aquecedor a Gás Digital 32L', 'Rinnai', 'E32', 'SN-RN-55190', 12, '2026-10-30', '2027-01-30', 'ativo', 'Pressão de gás verificada'],
  ];
  for (const eq of equips) insertEquip.run(...eq);

  const insertService = db.prepare(`
    INSERT INTO services (name, category, default_duration_min, price, description, active)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const services = [
    ['Vistoria de Entrada', 'Vistoria', 60, 280.00, 'Laudo fotográfico completo de entrada de locação.', 1],
    ['Vistoria de Saída', 'Vistoria', 75, 320.00, 'Conferência comparativa de saída com termo de entrega.', 1],
    ['Manutenção Preventiva', 'Manutenção', 90, 450.00, 'Inspeção técnica preventiva de instalações e equipamentos.', 1],
    ['Entrega de Chaves', 'Logística', 30, 110.00, 'Entrega presencial com protocolo e assinatura digital.', 1],
    ['Inspeção Predial / PMOC', 'Técnica', 120, 680.00, 'Auditoria técnica periódica com checklist normativo.', 1],
  ];
  for (const s of services) insertService.run(...s);

  const insertTask = db.prepare(`
    INSERT INTO tasks (
      code, title, client_id, collaborator_id, equipment_id, service_id,
      task_type, priority, status, scheduled_date, scheduled_time, end_time,
      address, description, checklist_json, photos_count, signature_done, km_driven, expense_value
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const defaultChecklist = JSON.stringify([
    { id: 'c1', label: 'Fotos da fachada e acesso principal', done: true },
    { id: 'c2', label: 'Conferência de chaves e fechaduras', done: true },
    { id: 'c3', label: 'Leitura de medidores (água/luz/gás)', done: false },
    { id: 'c4', label: 'Coleta de assinatura digital do responsável', done: false },
  ]);

  // Tarefas de Dezembro 2026 (espelhando o layout real observado em /planejamento)
  const scheduledTasks = [
    // 2026-11-30 (Segunda-feira da primeira semana visível no calendário de Dezembro 2026)
    ['OS-2601', 'SOLAR PRINCESA F', 1, 1, 1, 1, 'Vistoria', 'normal', 'finalizada', '2026-11-30', '09:05', '09:50', 'Av. Princesa Isabel, 320 - Copacabana', 'Vistoria de entrada apartamento 502.', defaultChecklist, 18, 1, 6.4, 0],
    ['OS-2602', 'SOLAR 430 | 1201', 2, 2, null, 1, 'Vistoria', 'alta', 'finalizada', '2026-11-30', '09:05', '10:00', 'Rua Barata Ribeiro, 430 - Apto 1201', 'Conferência de pintura e elétrica.', defaultChecklist, 24, 1, 4.2, 15],
    ['OS-2603', 'FRANCO | 1019', 3, 3, null, 4, 'Entrega de Chaves', 'normal', 'atrasada', '2026-11-30', '09:10', '09:40', 'Av. Nossa Sra. de Copacabana, 1019', 'Entrega de chaves ao novo locatário.', defaultChecklist, 4, 0, 5.1, 0],
    ['OS-2604', 'TOULON | 1218 |', 4, 1, 2, 3, 'Manutenção', 'alta', 'finalizada', '2026-11-30', '09:15', '10:30', 'Rua Visconde de Pirajá, 1218', 'Manutenção preventiva split sala.', defaultChecklist, 12, 1, 7.8, 45],
    ['OS-2605', 'PORTO BELLO | 121', 5, 4, null, 2, 'Vistoria', 'normal', 'atrasada', '2026-11-30', '09:20', '10:20', 'Rua Prudente de Morais, 121', 'Vistoria de saída com inventário.', defaultChecklist, 31, 0, 8.0, 0],
    ['OS-2606', 'DOIS DE AGOSTO', 6, 2, null, 1, 'Vistoria', 'normal', 'finalizada', '2026-11-30', '09:20', '10:15', 'Rua Dois de Agosto, 88 - Botafogo', 'Vistoria completa imóvel térreo.', defaultChecklist, 15, 1, 9.5, 0],

    // 2026-12-01 (Terça)
    ['OS-2607', 'SISAL ATLANTICO |', 7, 1, 3, 5, 'Inspeção', 'normal', 'finalizada', '2026-12-01', '09:05', '10:05', 'Av. Atlântica, 2100 - Copacabana', 'Inspeção mensal de medidores e áreas comuns.', defaultChecklist, 10, 1, 5.3, 0],
    ['OS-2608', 'AYRES SALDANHA', 8, 2, null, 2, 'Vistoria', 'alta', 'finalizada', '2026-12-01', '09:10', '10:10', 'Rua Aires Saldanha, 140', 'Vistoria de saída com fotos HD.', defaultChecklist, 42, 1, 3.8, 0],
    ['OS-2609', 'OURO NEGRO AA', 9, 3, 4, 3, 'Manutenção', 'urgente', 'atrasada', '2026-12-01', '09:15', '10:30', 'Av. Rio Branco, 156 - Centro', 'Verificar câmera IP sem sinal no hall.', defaultChecklist, 6, 0, 12.4, 28],
    ['OS-2610', 'ARIANA | 2 202', 10, 4, null, 1, 'Vistoria', 'normal', 'em_andamento', '2026-12-01', '09:20', '10:10', 'Rua Bolívar, 202 - Bloco 2', 'Testar fechadura e registrar laudo.', defaultChecklist, 11, 0, 4.0, 0],
    ['OS-2611', 'ANA BASTOS | 1212', 11, 1, null, 4, 'Entrega de Chaves', 'normal', 'finalizada', '2026-12-01', '09:20', '09:50', 'Rua Figueiredo de Magalhães, 1212', 'Protocolo assinado pela proprietária.', defaultChecklist, 3, 1, 2.9, 0],
    ['OS-2612', 'VISTA | 1215 |', 12, 2, 5, 5, 'Inspeção', 'alta', 'agendada', '2026-12-01', '09:20', '11:00', 'Av. Vieira Souto, 1215 - Ipanema', 'Inspeção cobertura e aquecedor.', defaultChecklist, 0, 0, 6.1, 0],

    // 2026-12-02 (Quarta)
    ['OS-2613', 'SOLAR PRINCESA F', 1, 3, 1, 1, 'Vistoria', 'normal', 'finalizada', '2026-12-02', '09:05', '09:55', 'Av. Princesa Isabel, 320', 'Vistoria unidade 804.', defaultChecklist, 22, 1, 5.0, 0],
    ['OS-2614', 'SOLAR 430 | 1201', 2, 1, null, 2, 'Vistoria', 'normal', 'finalizada', '2026-12-02', '09:05', '10:00', 'Rua Barata Ribeiro, 430', 'Revistoria pós-reparo hidráulico.', defaultChecklist, 14, 1, 4.1, 0],
    ['OS-2615', 'FRANCO | 1019', 3, 2, null, 1, 'Vistoria', 'normal', 'agendada', '2026-12-02', '09:10', '10:10', 'Av. Nossa Sra. de Copacabana, 1019', 'Vistoria sala comercial 305.', defaultChecklist, 0, 0, 3.5, 0],
    ['OS-2616', 'TOULON | 1218 |', 4, 4, 2, 3, 'Manutenção', 'alta', 'em_andamento', '2026-12-02', '09:15', '10:45', 'Rua Visconde de Pirajá, 1218', 'Troca de capacitor condensadora.', defaultChecklist, 5, 0, 7.2, 85],
    ['OS-2617', 'PORTO BELLO | 121', 5, 1, null, 4, 'Entrega de Chaves', 'normal', 'finalizada', '2026-12-02', '09:20', '09:50', 'Rua Prudente de Morais, 121', 'Entrega cópia reserva.', defaultChecklist, 2, 1, 6.8, 0],
    ['OS-2618', 'DOIS DE AGOSTO', 6, 3, null, 2, 'Vistoria', 'normal', 'atrasada', '2026-12-02', '09:20', '10:20', 'Rua Dois de Agosto, 88', 'Conferência final de saída.', defaultChecklist, 9, 0, 9.0, 0],

    // 2026-12-03 (Quinta - Hoje!)
    ['OS-2619', 'SISAL ATLANTICO |', 7, 1, 3, 1, 'Vistoria', 'alta', 'em_andamento', '2026-12-03', '09:05', '10:05', 'Av. Atlântica, 2100', 'Vistoria de entrada frente mar.', defaultChecklist, 16, 0, 5.4, 0],
    ['OS-2620', 'AYRES SALDANHA', 8, 2, null, 2, 'Vistoria', 'normal', 'agendada', '2026-12-03', '09:10', '10:10', 'Rua Aires Saldanha, 140', 'Vistoria de saída apartamento 301.', defaultChecklist, 0, 0, 4.0, 0],
    ['OS-2621', 'OURO NEGRO AA', 9, 3, 4, 3, 'Manutenção', 'urgente', 'agendada', '2026-12-03', '09:15', '10:30', 'Av. Rio Branco, 156', 'Substituição de cabo de rede CFTV.', defaultChecklist, 0, 0, 11.2, 35],
    ['OS-2622', 'ARIANA | 2 202', 10, 4, null, 1, 'Vistoria', 'normal', 'agendada', '2026-12-03', '09:20', '10:20', 'Rua Bolívar, 202', 'Vistoria de entrada padrão.', defaultChecklist, 0, 0, 3.9, 0],
    ['OS-2623', 'ANA BASTOS | 1212', 11, 1, null, 4, 'Entrega de Chaves', 'normal', 'agendada', '2026-12-03', '14:00', '14:30', 'Rua Figueiredo de Magalhães, 1212', 'Retirada de chaves com inquilino.', defaultChecklist, 0, 0, 2.5, 0],
    ['OS-2624', 'VISTA | 1215 |', 12, 2, 5, 5, 'Inspeção', 'alta', 'agendada', '2026-12-03', '15:30', '17:00', 'Av. Vieira Souto, 1215', 'Auditoria PMOC cobertura.', defaultChecklist, 0, 0, 6.5, 0],

    // Outros dias de Dezembro 2026
    ['OS-2625', 'SOLAR PRINCESA F', 1, 1, 1, 1, 'Vistoria', 'normal', 'agendada', '2026-12-04', '09:30', '10:30', 'Av. Princesa Isabel, 320', 'Vistoria unidade 1102.', defaultChecklist, 0, 0, 5.2, 0],
    ['OS-2626', 'TOULON | 1218 |', 4, 2, 2, 3, 'Manutenção', 'normal', 'agendada', '2026-12-07', '10:00', '11:30', 'Rua Visconde de Pirajá, 1218', 'Revisão elétrica quadro geral.', defaultChecklist, 0, 0, 7.1, 0],
    ['OS-2627', 'SISAL ATLANTICO |', 7, 3, null, 2, 'Vistoria', 'alta', 'agendada', '2026-12-08', '09:00', '10:15', 'Av. Atlântica, 2100', 'Vistoria de saída cobertura.', defaultChecklist, 0, 0, 5.6, 0],
    ['OS-2628', 'OURO NEGRO AA', 9, 4, 4, 5, 'Inspeção', 'normal', 'agendada', '2026-12-10', '14:00', '15:30', 'Av. Rio Branco, 156', 'Inspeção trimestral corporativa.', defaultChecklist, 0, 0, 12.0, 0],
    ['OS-2629', 'VISTA | 1215 |', 12, 1, 5, 1, 'Vistoria', 'alta', 'agendada', '2026-12-14', '09:15', '10:30', 'Av. Vieira Souto, 1215', 'Vistoria de entrada novo contrato.', defaultChecklist, 0, 0, 6.3, 0],
    ['OS-2630', 'PORTO BELLO | 121', 5, 2, null, 4, 'Entrega de Chaves', 'normal', 'agendada', '2026-12-18', '11:00', '11:30', 'Rua Prudente de Morais, 121', 'Entrega oficial de chaves.', defaultChecklist, 0, 0, 6.7, 0],
  ];

  // Tarefas sem agendamento (aparecem no accordion "Tarefas sem agendamento")
  const unscheduledTasks = [
    ['OS-2631', 'SOLAR 430 | 1201 - Revistoria Elétrica', 2, null, null, 3, 'Manutenção', 'alta', 'sem_agendamento', null, null, null, 'Rua Barata Ribeiro, 430 - Apto 1201', 'Aguardando disponibilidade do inquilino.', defaultChecklist, 0, 0, 0, 0],
    ['OS-2632', 'FRANCO | 1019 - Laudo Fotográfico', 3, null, null, 1, 'Vistoria', 'normal', 'sem_agendamento', null, null, null, 'Av. Nossa Sra. de Copacabana, 1019', 'Pendente definição de horário.', defaultChecklist, 0, 0, 0, 0],
    ['OS-2633', 'AYRES SALDANHA - Entrega de Chaves', 8, null, null, 4, 'Entrega de Chaves', 'normal', 'sem_agendamento', null, null, null, 'Rua Aires Saldanha, 140', 'Aguardando assinatura do contrato.', defaultChecklist, 0, 0, 0, 0],
    ['OS-2634', 'DOIS DE AGOSTO - Inspeção Hidráulica', 6, null, null, 5, 'Inspeção', 'urgente', 'sem_agendamento', null, null, null, 'Rua Dois de Agosto, 88', 'Relato de infiltração na cozinha.', defaultChecklist, 0, 0, 0, 0],
    ['OS-2635', 'ARIANA | 2 202 - Troca de Fechadura', 10, null, 1, 3, 'Manutenção', 'normal', 'sem_agendamento', null, null, null, 'Rua Bolívar, 202 - Bloco 2', 'Peça solicitada ao fornecedor.', defaultChecklist, 0, 0, 0, 0],
  ];

  for (const t of [...scheduledTasks, ...unscheduledTasks]) {
    insertTask.run(...t);
  }

  const insertFin = db.prepare(`
    INSERT INTO financial_entries (type, description, category, client_id, collaborator_id, task_id, amount, due_date, paid_date, status, payment_method)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const fins = [
    ['receita', 'Vistoria de Entrada - Solar Princesa F', 'Serviços de Vistoria', 1, 1, 1, 280.00, '2026-12-05', '2026-12-01', 'pago', 'PIX'],
    ['receita', 'Vistoria de Entrada - Solar 430 | 1201', 'Serviços de Vistoria', 2, 2, 2, 280.00, '2026-12-05', '2026-12-02', 'pago', 'Boleto'],
    ['receita', 'Manutenção Preventiva - Toulon | 1218', 'Manutenção', 4, 1, 4, 450.00, '2026-12-10', null, 'pendente', 'Boleto'],
    ['receita', 'Inspeção Predial - Sisal Atlântico', 'Inspeção Técnica', 7, 1, 7, 680.00, '2026-12-12', null, 'pendente', 'Transferência'],
    ['despesa', 'Peças Manutenção Split - Toulon', 'Materiais', 4, 4, 16, 85.00, '2026-12-02', '2026-12-02', 'pago', 'Cartão Corporativo'],
    ['reembolso_km', 'Reembolso KM - Carlos Eduardo (Nov/Dez)', 'Deslocamento', null, 1, null, 142.50, '2026-12-05', null, 'pendente', 'PIX'],
    ['reembolso_km', 'Reembolso KM - Mariana Costa (Nov/Dez)', 'Deslocamento', null, 2, null, 98.60, '2026-12-05', '2026-12-01', 'pago', 'PIX'],
    ['receita', 'Contrato Recorrente Dezembro - Ouro Negro AA', 'Contratos', 9, 3, 9, 1250.00, '2026-11-30', null, 'atrasado', 'Boleto'],
  ];
  for (const f of fins) insertFin.run(...f);

  const insertTicket = db.prepare(`
    INSERT INTO desk_tickets (code, subject, client_id, collaborator_id, priority, status, channel, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const tickets = [
    ['TK-401', 'Solicitação de segunda via do laudo fotográfico', 1, 1, 'normal', 'aberto', 'Portal', 'Cliente solicitou PDF atualizado com todas as fotos em alta resolução.'],
    ['TK-402', 'Câmera IP do hall principal offline desde ontem', 9, 3, 'alta', 'em_atendimento', 'WhatsApp', 'Equipe técnica já acionada para substituição do cabo de rede.'],
    ['TK-403', 'Reagendamento de vistoria de saída para 14h', 8, 2, 'media', 'resolvido', 'E-mail', 'Horário ajustado na agenda do vistoriador.'],
  ];
  for (const tk of tickets) insertTicket.run(...tk);

  const insertChat = db.prepare(`
    INSERT INTO chat_messages (channel_name, sender_name, sender_role, message)
    VALUES (?, ?, ?, ?)
  `);
  const chats = [
    ['Operação Campo - Zona Sul', 'Carlos Eduardo', 'Vistoriador Sênior', 'Bom dia! Já fiz check-in no SISAL ATLANTICO, iniciando fotos da sala.'],
    ['Operação Campo - Zona Sul', 'Gabriel (Gestor)', 'Gestor', 'Perfeito Carlos, assim que finalizar siga para o próximo ponto da rota.'],
    ['Operação Campo - Zona Sul', 'Mariana Costa', 'Técnica de Campo', 'Chaves do AYRES SALDANHA já estão comigo, saindo em 10 min.'],
    ['Suporte Indique Rotas', 'Assistente Indique Rotas', 'Sistema', 'Bem-vindo ao IndiqueChat! Como posso ajudar sua operação hoje?'],
  ];
  for (const ch of chats) insertChat.run(...ch);

  const insertNotif = db.prepare(`
    INSERT INTO notifications (title, message, type, read)
    VALUES (?, ?, ?, ?)
  `);
  const notifs = [
    ['Check-in realizado', 'Carlos Eduardo iniciou atendimento em SISAL ATLANTICO às 09:05.', 'info', 0],
    ['OS em atraso', 'OS-2609 (OURO NEGRO AA) ultrapassou o horário previsto.', 'warning', 0],
    ['Laudo finalizado', 'OS-2614 (SOLAR 430 | 1201) teve assinatura digital coletada.', 'success', 1],
  ];
  for (const n of notifs) insertNotif.run(...n);

  const insertBudget = db.prepare(`
    INSERT INTO budgets (code, client_id, title, total_value, status, valid_until, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertBudget.run('ORC-101', 1, 'Vistoria Completa + Laudo Drone', 850.00, 'aprovado', '2026-12-20', 'Aprovado pelo síndico Roberto.');
  insertBudget.run('ORC-102', 4, 'Manutenção Preventiva Split 24k + Limpeza', 620.00, 'enviado', '2026-12-18', 'Aguardando retorno da administradora.');
  insertBudget.run('ORC-103', 9, 'Adequação CFTV Hall Principal', 1480.00, 'rascunho', '2026-12-25', 'Inclui 40m de cabo blindado.');

  const insertContract = db.prepare(`
    INSERT INTO contracts (code, client_id, title, frequency, monthly_value, next_visit_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertContract.run('CTR-01', 1, 'PMOC & Vistorias Mensais - Solar Princesa', 'mensal', 1200.00, '2026-12-15', 'ativo');
  insertContract.run('CTR-02', 7, 'Inspeção Predial Recorrente - Sisal Atlântico', 'mensal', 1650.00, '2026-12-18', 'ativo');
  insertContract.run('CTR-03', 9, 'Contrato Manutenção CFTV - Ouro Negro', 'trimestral', 1250.00, '2027-01-10', 'ativo');

  const insertProd = db.prepare(`
    INSERT INTO products (code, name, category, stock_qty, min_stock, unit_price)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertProd.run('PRD-01', 'Fechadura Digital Intelbras FR 700', 'Segurança', 6, 3, 680.00);
  insertProd.run('PRD-02', 'Capacitor 45uF Split Inverter', 'Climatização', 2, 5, 65.00);
  insertProd.run('PRD-03', 'Cabo Coaxial / Rede Cat6 (Rolo 100m)', 'Infraestrutura', 4, 2, 240.00);
  insertProd.run('PRD-04', 'Kit Lacre Medidor Água/Gás', 'Vistoria', 38, 15, 12.50);

  const insertQuest = db.prepare(`
    INSERT INTO questionnaires (name, task_type, questions_json)
    VALUES (?, ?, ?)
  `);
  insertQuest.run('Checklist Padrão Vistoria de Entrada', 'Vistoria', JSON.stringify([
    'Estado da pintura e paredes', 'Funcionamento de portas e fechaduras', 'Leitura do medidor de energia e água', 'Assinatura digital do locatário'
  ]));
  insertQuest.run('Checklist Manutenção PMOC Climatização', 'Manutenção', JSON.stringify([
    'Limpeza de filtros e bandeja de dreno', 'Medição de corrente do compressor', 'Verificação de pressão do gás refrigerante'
  ]));

  const insertSurvey = db.prepare(`
    INSERT INTO satisfaction_surveys (task_id, client_id, collaborator_id, score, comment)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertSurvey.run(1, 1, 1, 5, 'Vistoria muito rápida e laudo com fotos bem nítidas.');
  insertSurvey.run(2, 2, 2, 5, 'Atendimento pontual às 09:05.');
  insertSurvey.run(4, 4, 1, 4, 'Técnico resolveu o problema no ar-condicionado.');
}

seedIfEmpty();

module.exports = { db };
