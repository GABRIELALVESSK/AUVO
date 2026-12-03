const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { db } = require('./db.cjs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Helper to get settings as object
function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM app_settings').all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Indique Rotas API', timestamp: new Date().toISOString() });
});

// Bootstrap data
app.get('/api/bootstrap', (_req, res) => {
  const settings = getSettingsMap();
  const collaborators = db.prepare('SELECT * FROM collaborators ORDER BY name ASC').all();
  const clients = db.prepare('SELECT * FROM clients ORDER BY name ASC').all();
  const services = db.prepare('SELECT * FROM services ORDER BY name ASC').all();
  const equipments = db.prepare(`
    SELECT e.*, c.name AS client_name
    FROM equipments e
    LEFT JOIN clients c ON c.id = e.client_id
    ORDER BY e.name ASC
  `).all();
  const notifications = db.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 20').all();
  const unscheduledCount = db.prepare("SELECT COUNT(*) AS c FROM tasks WHERE scheduled_date IS NULL OR status = 'sem_agendamento'").get().c;

  res.json({
    settings,
    collaborators,
    clients,
    services,
    equipments,
    notifications,
    unscheduledCount,
  });
});

// ==================== TASKS ====================
const TASK_SELECT = `
  SELECT t.*,
         c.name AS client_name,
         c.neighborhood AS client_neighborhood,
         col.name AS collaborator_name,
         col.avatar_color AS collaborator_color,
         e.name AS equipment_name,
         s.name AS service_name
  FROM tasks t
  LEFT JOIN clients c ON c.id = t.client_id
  LEFT JOIN collaborators col ON col.id = t.collaborator_id
  LEFT JOIN equipments e ON e.id = t.equipment_id
  LEFT JOIN services s ON s.id = t.service_id
`;

app.get('/api/tasks', (req, res) => {
  const { month, status, collaborator_id, client_id, task_type, unscheduled, search } = req.query;
  const where = [];
  const params = [];

  if (unscheduled === 'true') {
    where.push("(t.scheduled_date IS NULL OR t.status = 'sem_agendamento')");
  } else if (unscheduled === 'false') {
    where.push("(t.scheduled_date IS NOT NULL AND t.status != 'sem_agendamento')");
  }

  if (month) {
    // e.g. 2026-12 -> include boundary days visible in calendar grid
    where.push("strftime('%Y-%m', t.scheduled_date) = ? OR (t.scheduled_date >= date(? || '-01', '-6 days') AND t.scheduled_date <= date(? || '-01', '+1 month', '+6 days'))");
    params.push(month, month, month);
  }
  if (status && status !== 'todos') {
    where.push('t.status = ?');
    params.push(status);
  }
  if (collaborator_id && collaborator_id !== 'todos') {
    where.push('t.collaborator_id = ?');
    params.push(Number(collaborator_id));
  }
  if (client_id && client_id !== 'todos') {
    where.push('t.client_id = ?');
    params.push(Number(client_id));
  }
  if (task_type && task_type !== 'todos') {
    where.push('t.task_type = ?');
    params.push(task_type);
  }
  if (search) {
    where.push('(t.title LIKE ? OR t.code LIKE ? OR c.name LIKE ? OR t.address LIKE ?)');
    const q = `%${search}%`;
    params.push(q, q, q, q);
  }

  const sql = `${TASK_SELECT} ${where.length ? 'WHERE ' + where.map(w => `(${w})`).join(' AND ') : ''} ORDER BY t.scheduled_date ASC, t.scheduled_time ASC, t.id DESC`;
  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

app.post('/api/tasks', (req, res) => {
  const b = req.body;
  const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) + 2601 AS nextNum FROM tasks').get();
  const code = b.code || `OS-${maxRow.nextNum}`;
  const isUnscheduled = !b.scheduled_date;
  const status = b.status || (isUnscheduled ? 'sem_agendamento' : 'agendada');
  const defaultChecklist = JSON.stringify(b.checklist || [
    { id: 'c1', label: 'Fotos da fachada e acesso principal', done: false },
    { id: 'c2', label: 'Conferência técnica no local', done: false },
    { id: 'c3', label: 'Coleta de assinatura digital do responsável', done: false },
  ]);

  let address = b.address || '';
  if (!address && b.client_id) {
    const cl = db.prepare('SELECT address FROM clients WHERE id = ?').get(Number(b.client_id));
    if (cl) address = cl.address;
  }

  const info = db.prepare(`
    INSERT INTO tasks (
      code, title, client_id, collaborator_id, equipment_id, service_id,
      task_type, priority, status, scheduled_date, scheduled_time, end_time,
      address, description, checklist_json, km_driven, expense_value,
      service_value, team_name, questionnaire_id, estimated_duration,
      keyword, external_code, checkin_type, repeat_task,
      use_satisfaction_survey, auto_send_os, attachments_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    code,
    b.title || b.description || 'Nova Tarefa',
    b.client_id ? Number(b.client_id) : null,
    b.collaborator_id ? Number(b.collaborator_id) : null,
    b.equipment_id ? Number(b.equipment_id) : null,
    b.service_id ? Number(b.service_id) : null,
    b.task_type || 'Vistoria',
    b.priority || 'normal',
    status,
    b.scheduled_date || null,
    b.scheduled_time || null,
    b.end_time || null,
    address,
    b.description || '',
    defaultChecklist,
    Number(b.km_driven || 0),
    Number(b.expense_value || 0),
    Number(b.service_value || 0),
    b.team_name || null,
    b.questionnaire_id ? Number(b.questionnaire_id) : null,
    b.estimated_duration || '01:00',
    b.keyword || null,
    b.external_code || null,
    b.checkin_type || 'Padrão do colaborador',
    b.repeat_task ? 1 : 0,
    b.use_satisfaction_survey !== undefined ? (b.use_satisfaction_survey ? 1 : 0) : 1,
    b.auto_send_os ? 1 : 0,
    JSON.stringify(b.attachments || [])
  );

  const created = db.prepare(`${TASK_SELECT} WHERE t.id = ?`).get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Tarefa não encontrada' });

  const b = req.body;
  const fields = [
    'title', 'client_id', 'collaborator_id', 'equipment_id', 'service_id',
    'task_type', 'priority', 'status', 'scheduled_date', 'scheduled_time',
    'end_time', 'address', 'description', 'checklist_json', 'photos_count',
    'signature_done', 'checkin_at', 'checkout_at', 'km_driven', 'expense_value', 'rating'
  ];

  const updates = [];
  const params = [];
  for (const f of fields) {
    if (b[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(b[f]);
    }
  }
  if (updates.length > 0) {
    updates.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  }

  const updated = db.prepare(`${TASK_SELECT} WHERE t.id = ?`).get(id);
  res.json(updated);
});

app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.post('/api/tasks/bulk-transfer', (req, res) => {
  const { from_collaborator_id, to_collaborator_id, start_date, end_date } = req.body;
  const where = ['1=1'];
  const params = [Number(to_collaborator_id)];
  if (from_collaborator_id && from_collaborator_id !== 'todos') {
    where.push('collaborator_id = ?');
    params.push(Number(from_collaborator_id));
  }
  if (start_date) {
    where.push('scheduled_date >= ?');
    params.push(start_date);
  }
  if (end_date) {
    where.push('scheduled_date <= ?');
    params.push(end_date);
  }
  const info = db.prepare(`UPDATE tasks SET collaborator_id = ?, updated_at = datetime('now') WHERE ${where.join(' AND ')}`).run(...params);
  res.json({ ok: true, updated: info.changes });
});

app.post('/api/tasks/bulk-delete', (req, res) => {
  const { start_date, end_date, status } = req.body;
  const where = ['scheduled_date >= ?', 'scheduled_date <= ?'];
  const params = [start_date, end_date];
  if (status && status !== 'todos') {
    where.push('status = ?');
    params.push(status);
  }
  const info = db.prepare(`DELETE FROM tasks WHERE ${where.join(' AND ')}`).run(...params);
  res.json({ ok: true, deleted: info.changes });
});

app.post('/api/tasks/optimize-route', (req, res) => {
  const { date, task_ids } = req.body;
  const targetDate = date || '2026-12-03';
  const collabs = db.prepare("SELECT id FROM collaborators WHERE status != 'offline' ORDER BY id ASC").all();
  if (!collabs.length) return res.json({ ok: false, updated: 0 });

  let targets = [];
  if (Array.isArray(task_ids) && task_ids.length > 0) {
    const placeholders = task_ids.map(() => '?').join(',');
    targets = db.prepare(`SELECT * FROM tasks WHERE id IN (${placeholders})`).all(...task_ids);
  } else {
    targets = db.prepare("SELECT * FROM tasks WHERE scheduled_date IS NULL OR status = 'sem_agendamento'").all();
  }

  let hour = 9;
  let updated = 0;
  targets.forEach((t, idx) => {
    const col = collabs[idx % collabs.length];
    const startTime = `${String(hour).padStart(2, '0')}:00`;
    const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
    db.prepare(`
      UPDATE tasks
      SET collaborator_id = ?, scheduled_date = ?, scheduled_time = ?, end_time = ?, status = 'agendada', updated_at = datetime('now')
      WHERE id = ?
    `).run(col.id, targetDate, startTime, endTime, t.id);
    if ((idx + 1) % collabs.length === 0) hour = Math.min(17, hour + 1);
    updated++;
  });
  res.json({ ok: true, updated, date: targetDate });
});

app.post('/api/tasks/import', (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ error: 'items deve ser uma lista' });
  let maxNum = db.prepare('SELECT COALESCE(MAX(id), 0) + 2601 AS nextNum FROM tasks').get().nextNum;
  const insert = db.prepare(`
    INSERT INTO tasks (code, title, task_type, priority, status, scheduled_date, scheduled_time, address, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  let created = 0;
  for (const it of items) {
    if (!it.title) continue;
    const hasDate = Boolean(it.scheduled_date);
    insert.run(
      `OS-${maxNum++}`,
      it.title,
      it.task_type || 'Vistoria',
      it.priority || 'normal',
      hasDate ? 'agendada' : 'sem_agendamento',
      it.scheduled_date || null,
      it.scheduled_time || (hasDate ? '09:00' : null),
      it.address || '',
      it.description || 'Importado via planilha'
    );
    created++;
  }
  res.status(201).json({ ok: true, created });
});

// ==================== CLIENTS & CLIENT GROUPS ====================
app.get('/api/client-groups', (_req, res) => {
  const rows = db.prepare(`
    SELECT g.*, (SELECT COUNT(*) FROM clients c WHERE c.group_id = g.id) AS total_clients
    FROM client_groups g
    ORDER BY g.name ASC
  `).all();
  res.json(rows);
});

app.post('/api/client-groups', (req, res) => {
  const b = req.body;
  const info = db.prepare('INSERT INTO client_groups (name, description, color) VALUES (?, ?, ?)')
    .run(b.name, b.description || '', b.color || '#5C17D6');
  res.status(201).json(db.prepare('SELECT * FROM client_groups WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/client-groups/:id', (req, res) => {
  db.prepare('DELETE FROM client_groups WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

app.get('/api/clients', (_req, res) => {
  const rows = db.prepare(`
    SELECT c.*,
      g.name AS group_name,
      (SELECT COUNT(*) FROM tasks t WHERE t.client_id = c.id) AS total_tasks,
      (SELECT COUNT(*) FROM equipments e WHERE e.client_id = c.id) AS total_equipments
    FROM clients c
    LEFT JOIN client_groups g ON g.id = c.group_id
    ORDER BY c.name ASC
  `).all();
  res.json(rows);
});

app.post('/api/clients', (req, res) => {
  const b = req.body;
  const info = db.prepare(`
    INSERT INTO clients (name, cnpj_cpf, segment, address, neighborhood, city, state, contact_name, phone, email, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    b.name, b.cnpj_cpf || '', b.segment || 'Residencial', b.address || '',
    b.neighborhood || '', b.city || 'Rio de Janeiro', b.state || 'RJ',
    b.contact_name || '', b.phone || '', b.email || '', b.notes || ''
  );
  res.status(201).json(db.prepare('SELECT * FROM clients WHERE id = ?').get(info.lastInsertRowid));
});

app.patch('/api/clients/:id', (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const fields = ['name', 'cnpj_cpf', 'segment', 'address', 'neighborhood', 'city', 'state', 'contact_name', 'phone', 'email', 'notes'];
  const updates = [];
  const params = [];
  for (const f of fields) {
    if (b[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(b[f]);
    }
  }
  if (updates.length) {
    params.push(id);
    db.prepare(`UPDATE clients SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  }
  res.json(db.prepare('SELECT * FROM clients WHERE id = ?').get(id));
});

app.delete('/api/clients/:id', (req, res) => {
  db.prepare('DELETE FROM clients WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== COLLABORATORS ====================
app.get('/api/collaborators', (_req, res) => {
  const rows = db.prepare(`
    SELECT col.*,
      (SELECT COUNT(*) FROM tasks t WHERE t.collaborator_id = col.id) AS total_tasks,
      (SELECT COUNT(*) FROM tasks t WHERE t.collaborator_id = col.id AND t.status = 'finalizada') AS completed_tasks
    FROM collaborators col
    ORDER BY col.name ASC
  `).all();
  res.json(rows);
});

app.post('/api/collaborators', (req, res) => {
  const b = req.body;
  const info = db.prepare(`
    INSERT INTO collaborators (name, role, email, phone, status, avatar_color, gps_active, battery_level, last_seen, km_rate)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    b.name, b.role || 'Vistoriador', b.email || '', b.phone || '',
    b.status || 'online', b.avatar_color || '#5C17D6',
    b.gps_active !== undefined ? Number(b.gps_active) : 1,
    Number(b.battery_level || 100), 'Agora', Number(b.km_rate || 1.45)
  );
  res.status(201).json(db.prepare('SELECT * FROM collaborators WHERE id = ?').get(info.lastInsertRowid));
});

app.patch('/api/collaborators/:id', (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const fields = ['name', 'role', 'email', 'phone', 'status', 'avatar_color', 'gps_active', 'battery_level', 'km_rate'];
  const updates = [];
  const params = [];
  for (const f of fields) {
    if (b[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(b[f]);
    }
  }
  if (updates.length) {
    params.push(id);
    db.prepare(`UPDATE collaborators SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  }
  res.json(db.prepare('SELECT * FROM collaborators WHERE id = ?').get(id));
});

app.delete('/api/collaborators/:id', (req, res) => {
  db.prepare('DELETE FROM collaborators WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== EQUIPMENTS ====================
app.get('/api/equipments', (_req, res) => {
  const rows = db.prepare(`
    SELECT e.*, c.name AS client_name
    FROM equipments e
    LEFT JOIN clients c ON c.id = e.client_id
    ORDER BY e.id DESC
  `).all();
  res.json(rows);
});

app.post('/api/equipments', (req, res) => {
  const b = req.body;
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 1001 AS n FROM equipments').get().n;
  const info = db.prepare(`
    INSERT INTO equipments (code, name, brand, model, serial_number, client_id, last_maintenance, next_maintenance, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    b.code || `EQ-${nextId}`, b.name, b.brand || '', b.model || '',
    b.serial_number || '', b.client_id ? Number(b.client_id) : null,
    b.last_maintenance || null, b.next_maintenance || null,
    b.status || 'ativo', b.notes || ''
  );
  res.status(201).json(db.prepare('SELECT * FROM equipments WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/equipments/:id', (req, res) => {
  db.prepare('DELETE FROM equipments WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== SERVICES ====================
app.get('/api/services', (_req, res) => {
  res.json(db.prepare('SELECT * FROM services ORDER BY name ASC').all());
});

app.post('/api/services', (req, res) => {
  const b = req.body;
  const info = db.prepare(`
    INSERT INTO services (name, category, default_duration_min, price, description, active)
    VALUES (?, ?, ?, ?, ?, 1)
  `).run(b.name, b.category || 'Vistoria', Number(b.default_duration_min || 60), Number(b.price || 0), b.description || '');
  res.status(201).json(db.prepare('SELECT * FROM services WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/services/:id', (req, res) => {
  db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== FINANCIAL ====================
app.get('/api/financial', (_req, res) => {
  const rows = db.prepare(`
    SELECT f.*, c.name AS client_name, col.name AS collaborator_name
    FROM financial_entries f
    LEFT JOIN clients c ON c.id = f.client_id
    LEFT JOIN collaborators col ON col.id = f.collaborator_id
    ORDER BY f.due_date DESC, f.id DESC
  `).all();
  res.json(rows);
});

app.post('/api/financial', (req, res) => {
  const b = req.body;
  const info = db.prepare(`
    INSERT INTO financial_entries (type, description, category, client_id, collaborator_id, amount, due_date, status, payment_method)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    b.type || 'receita', b.description, b.category || 'Serviços',
    b.client_id ? Number(b.client_id) : null,
    b.collaborator_id ? Number(b.collaborator_id) : null,
    Number(b.amount || 0), b.due_date || '2026-12-15',
    b.status || 'pendente', b.payment_method || 'PIX'
  );
  res.status(201).json(db.prepare('SELECT * FROM financial_entries WHERE id = ?').get(info.lastInsertRowid));
});

app.patch('/api/financial/:id', (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  db.prepare('UPDATE financial_entries SET status = ?, paid_date = ? WHERE id = ?')
    .run(b.status || 'pago', b.status === 'pago' ? new Date().toISOString().slice(0, 10) : null, id);
  res.json(db.prepare('SELECT * FROM financial_entries WHERE id = ?').get(id));
});

app.delete('/api/financial/:id', (req, res) => {
  db.prepare('DELETE FROM financial_entries WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== REPORTS ====================
app.get('/api/reports/summary', (_req, res) => {
  const statusCounts = db.prepare('SELECT status, COUNT(*) AS count FROM tasks GROUP BY status').all();
  const typeCounts = db.prepare('SELECT task_type, COUNT(*) AS count FROM tasks GROUP BY task_type').all();
  const collabProductivity = db.prepare(`
    SELECT col.id, col.name, col.avatar_color,
      COUNT(t.id) AS total_tasks,
      SUM(CASE WHEN t.status = 'finalizada' THEN 1 ELSE 0 END) AS finished_tasks,
      COALESCE(SUM(t.km_driven), 0) AS total_km,
      COALESCE(SUM(t.photos_count), 0) AS total_photos
    FROM collaborators col
    LEFT JOIN tasks t ON t.collaborator_id = col.id
    GROUP BY col.id
    ORDER BY finished_tasks DESC
  `).all();
  const financialSummary = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'receita' THEN amount ELSE 0 END), 0) AS total_receitas,
      COALESCE(SUM(CASE WHEN type = 'receita' AND status = 'pago' THEN amount ELSE 0 END), 0) AS receitas_pagas,
      COALESCE(SUM(CASE WHEN type != 'receita' THEN amount ELSE 0 END), 0) AS total_despesas
    FROM financial_entries
  `).get();

  res.json({ statusCounts, typeCounts, collabProductivity, financialSummary });
});

// ==================== DESK & CHAT ====================
app.get('/api/desk', (_req, res) => {
  const rows = db.prepare(`
    SELECT d.*, c.name AS client_name, col.name AS collaborator_name
    FROM desk_tickets d
    LEFT JOIN clients c ON c.id = d.client_id
    LEFT JOIN collaborators col ON col.id = d.collaborator_id
    ORDER BY d.id DESC
  `).all();
  res.json(rows);
});

app.post('/api/desk', (req, res) => {
  const b = req.body;
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 401 AS n FROM desk_tickets').get().n;
  const info = db.prepare(`
    INSERT INTO desk_tickets (code, subject, client_id, collaborator_id, priority, status, channel, description)
    VALUES (?, ?, ?, ?, ?, 'aberto', ?, ?)
  `).run(
    `TK-${nextId}`, b.subject, b.client_id ? Number(b.client_id) : null,
    b.collaborator_id ? Number(b.collaborator_id) : null,
    b.priority || 'media', b.channel || 'Portal', b.description || ''
  );
  res.status(201).json(db.prepare('SELECT * FROM desk_tickets WHERE id = ?').get(info.lastInsertRowid));
});

app.patch('/api/desk/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare("UPDATE desk_tickets SET status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(req.body.status, id);
  res.json(db.prepare('SELECT * FROM desk_tickets WHERE id = ?').get(id));
});

app.get('/api/chat', (_req, res) => {
  res.json(db.prepare('SELECT * FROM chat_messages ORDER BY id ASC').all());
});

app.post('/api/chat', (req, res) => {
  const b = req.body;
  const info = db.prepare(`
    INSERT INTO chat_messages (channel_name, sender_name, sender_role, message)
    VALUES (?, ?, ?, ?)
  `).run(b.channel_name || 'Operação Campo - Zona Sul', b.sender_name || 'Gabriel (Gestor)', b.sender_role || 'Gestor', b.message);
  res.status(201).json(db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(info.lastInsertRowid));
});

// ==================== NOTIFICATIONS & SETTINGS ====================
app.get('/api/notifications', (_req, res) => {
  res.json(db.prepare('SELECT * FROM notifications ORDER BY id DESC').all());
});

app.patch('/api/notifications/read-all', (_req, res) => {
  db.prepare('UPDATE notifications SET read = 1').run();
  res.json({ ok: true });
});

app.get('/api/settings', (_req, res) => {
  res.json(getSettingsMap());
});

app.patch('/api/settings', (req, res) => {
  const upsert = db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  for (const [k, v] of Object.entries(req.body || {})) {
    upsert.run(k, String(v));
  }
  res.json(getSettingsMap());
});

app.post('/api/settings/regenerate-token', (_req, res) => {
  const newToken = 'tok_live_indiquerotas_' + crypto.randomBytes(8).toString('hex');
  db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run('api_token', newToken);
  res.json({ api_token: newToken });
});

// ==================== BUDGETS (ORÇAMENTOS) ====================
app.get('/api/budgets', (_req, res) => {
  const rows = db.prepare(`
    SELECT b.*, c.name AS client_name
    FROM budgets b
    LEFT JOIN clients c ON c.id = b.client_id
    ORDER BY b.id DESC
  `).all();
  res.json(rows);
});

app.post('/api/budgets', (req, res) => {
  const b = req.body;
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 101 AS n FROM budgets').get().n;
  const info = db.prepare(`
    INSERT INTO budgets (code, client_id, title, total_value, status, valid_until, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`ORC-${nextId}`, b.client_id ? Number(b.client_id) : null, b.title, Number(b.total_value || 0), b.status || 'enviado', b.valid_until || '2026-12-30', b.notes || '');
  res.status(201).json(db.prepare('SELECT * FROM budgets WHERE id = ?').get(info.lastInsertRowid));
});

app.patch('/api/budgets/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('UPDATE budgets SET status = ? WHERE id = ?').run(req.body.status, id);
  res.json(db.prepare('SELECT * FROM budgets WHERE id = ?').get(id));
});

app.post('/api/budgets/:id/convert-to-task', (req, res) => {
  const id = Number(req.params.id);
  const budget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(id);
  if (!budget) return res.status(404).json({ error: 'Orçamento não encontrado' });
  const nextNum = db.prepare('SELECT COALESCE(MAX(id), 0) + 2601 AS n FROM tasks').get().n;
  const info = db.prepare(`
    INSERT INTO tasks (code, title, client_id, task_type, priority, status, scheduled_date, scheduled_time, description)
    VALUES (?, ?, ?, 'Vistoria', 'normal', 'agendada', ?, '09:00', ?)
  `).run(`OS-${nextNum}`, budget.title, budget.client_id, req.body.scheduled_date || '2026-12-04', `Gerado a partir do orçamento ${budget.code}`);
  db.prepare("UPDATE budgets SET status = 'aprovado' WHERE id = ?").run(id);
  res.status(201).json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid));
});

// ==================== CONTRACTS (CONTRATOS / PMOC) ====================
app.get('/api/contracts', (_req, res) => {
  const rows = db.prepare(`
    SELECT ct.*, c.name AS client_name
    FROM contracts ct
    LEFT JOIN clients c ON c.id = ct.client_id
    ORDER BY ct.id DESC
  `).all();
  res.json(rows);
});

app.post('/api/contracts', (req, res) => {
  const b = req.body;
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM contracts').get().n;
  const info = db.prepare(`
    INSERT INTO contracts (code, client_id, title, frequency, monthly_value, next_visit_date, status)
    VALUES (?, ?, ?, ?, ?, ?, 'ativo')
  `).run(`CTR-0${nextId}`, b.client_id ? Number(b.client_id) : null, b.title, b.frequency || 'mensal', Number(b.monthly_value || 0), b.next_visit_date || '2026-12-20');
  res.status(201).json(db.prepare('SELECT * FROM contracts WHERE id = ?').get(info.lastInsertRowid));
});

app.post('/api/contracts/:id/generate-task', (req, res) => {
  const id = Number(req.params.id);
  const ct = db.prepare('SELECT * FROM contracts WHERE id = ?').get(id);
  if (!ct) return res.status(404).json({ error: 'Contrato não encontrado' });
  const nextNum = db.prepare('SELECT COALESCE(MAX(id), 0) + 2601 AS n FROM tasks').get().n;
  const info = db.prepare(`
    INSERT INTO tasks (code, title, client_id, task_type, priority, status, scheduled_date, scheduled_time, description)
    VALUES (?, ?, ?, 'Inspeção', 'normal', 'agendada', ?, '10:00', ?)
  `).run(`OS-${nextNum}`, ct.title, ct.client_id, ct.next_visit_date || '2026-12-15', `Visita preventiva do contrato ${ct.code}`);
  res.status(201).json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid));
});

// ==================== PRODUCTS (ESTOQUE) ====================
app.get('/api/products', (_req, res) => {
  res.json(db.prepare('SELECT * FROM products ORDER BY name ASC').all());
});

app.post('/api/products', (req, res) => {
  const b = req.body;
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM products').get().n;
  const info = db.prepare(`
    INSERT INTO products (code, name, category, stock_qty, min_stock, unit_price)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(`PRD-0${nextId}`, b.name, b.category || 'Materiais', Number(b.stock_qty || 0), Number(b.min_stock || 5), Number(b.unit_price || 0));
  res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== QUESTIONNAIRES & SURVEYS ====================
app.get('/api/questionnaires', (_req, res) => {
  res.json(db.prepare('SELECT * FROM questionnaires ORDER BY id DESC').all());
});

app.post('/api/questionnaires', (req, res) => {
  const b = req.body;
  const info = db.prepare('INSERT INTO questionnaires (name, task_type, questions_json) VALUES (?, ?, ?)')
    .run(b.name, b.task_type || 'Vistoria', JSON.stringify(b.questions || []));
  res.status(201).json(db.prepare('SELECT * FROM questionnaires WHERE id = ?').get(info.lastInsertRowid));
});

app.get('/api/surveys', (_req, res) => {
  const rows = db.prepare(`
    SELECT s.*, c.name AS client_name, col.name AS collaborator_name, t.code AS task_code
    FROM satisfaction_surveys s
    LEFT JOIN clients c ON c.id = s.client_id
    LEFT JOIN collaborators col ON col.id = s.collaborator_id
    LEFT JOIN tasks t ON t.id = s.task_id
    ORDER BY s.id DESC
  `).all();
  res.json(rows);
});

// Serve built frontend if dist/ exists
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Indique Rotas server running at http://localhost:${PORT}`);
});
