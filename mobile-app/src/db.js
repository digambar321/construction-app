import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('buildvihar.db');

const DEMO_USER = {
  _id: 'local-user-1',
  name: 'Admin User',
  email: 'admin@buildvihar.com',
  password: 'Admin@123',
  role: 'admin',
  companyId: 'company-build-vihar',
};

const DEMO_PROJECTS = [
  {
    _id: 'project-1',
    name: 'Skyline Residency',
    location: 'Bengaluru',
    site: 'Phase 1',
    status: 'IN_PROGRESS',
    progress: 68,
    contractValue: 24500000,
    createdBy: 'Admin User',
    description: 'Luxury residential construction project.',
    companyId: 'company-build-vihar',
  },
  {
    _id: 'project-2',
    name: 'Metro Tower',
    location: 'Hyderabad',
    site: 'Main Block',
    status: 'PLANNING',
    progress: 24,
    contractValue: 18250000,
    createdBy: 'Project Manager',
    description: 'Commercial tower planning and utilities setup.',
    companyId: 'company-build-vihar',
  },
];

const DEMO_TASKS = [
  {
    _id: 'task-1',
    title: 'Foundation inspection',
    description: 'Verify structural column layout and soil compaction.',
    projectId: 'project-1',
    status: 'IN_PROGRESS',
    dueDate: '',
    assignedTo: 'Site Engineer',
  },
  {
    _id: 'task-2',
    title: 'Material delivery check',
    description: 'Confirm cement and steel arrival for next cycle.',
    projectId: 'project-1',
    status: 'TODO',
    dueDate: '',
    assignedTo: 'Procurement',
  },
  {
    _id: 'task-3',
    title: 'Plot boundary survey',
    description: 'Finalize land boundary and utility map.',
    projectId: 'project-2',
    status: 'TODO',
    dueDate: '',
    assignedTo: 'Survey Team',
  },
];

export function initDatabase() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT,
      companyId TEXT
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT,
      customerId TEXT,
      location TEXT,
      site TEXT,
      status TEXT,
      progress INTEGER,
      contractValue REAL,
      createdBy TEXT,
      description TEXT,
      companyId TEXT
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT,
      description TEXT,
      projectId TEXT,
      status TEXT,
      dueDate TEXT,
      assignedTo TEXT
    );
  `);

  ensureLocalSeedData();
}

function ensureLocalSeedData() {
  const userExists = db.getFirstSync('SELECT 1 FROM users WHERE email = ?', [DEMO_USER.email]);
  if (!userExists) {
    db.runSync(
      'INSERT INTO users (id, name, email, password, role, companyId) VALUES (?, ?, ?, ?, ?, ?)',
      [DEMO_USER._id, DEMO_USER.name, DEMO_USER.email, DEMO_USER.password, DEMO_USER.role, DEMO_USER.companyId]
    );
  }

  const projectCount = db.getFirstSync('SELECT COUNT(*) AS count FROM projects');
  if (!projectCount || Number(projectCount.count) === 0) {
    DEMO_PROJECTS.forEach((project) => {
      db.runSync(
        `INSERT INTO projects (id, name, customerId, location, site, status, progress, contractValue, createdBy, description, companyId)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          project._id,
          project.name,
          project.customerId || '',
          project.location,
          project.site,
          project.status,
          Number(project.progress || 0),
          Number(project.contractValue || 0),
          project.createdBy,
          project.description,
          project.companyId,
        ]
      );
    });
  }

  const taskCount = db.getFirstSync('SELECT COUNT(*) AS count FROM tasks');
  if (!taskCount || Number(taskCount.count) === 0) {
    DEMO_TASKS.forEach((task) => {
      db.runSync(
        `INSERT INTO tasks (id, title, description, projectId, status, dueDate, assignedTo)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [task._id, task.title, task.description, task.projectId, task.status, task.dueDate || '', task.assignedTo]
      );
    });
  }
}

export function validateLocalLogin(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const matchingUser = db.getFirstSync(
    'SELECT * FROM users WHERE email = ? AND password = ?',
    [cleanEmail, password]
  );

  if (!matchingUser) return null;

  return {
    _id: matchingUser.id,
    name: matchingUser.name,
    email: matchingUser.email,
    role: matchingUser.role,
    companyId: matchingUser.companyId,
  };
}

export function saveProjects(projects) {
  db.runSync('DELETE FROM projects');
  projects.forEach((project) => {
    db.runSync(
      `INSERT INTO projects (id, name, customerId, location, site, status, progress, contractValue, createdBy, description, companyId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project._id || project.id || `project-${Date.now()}-${Math.random()}`,
        project.name || '',
        project.customerId || '',
        project.location || '',
        project.site || '',
        project.status || 'PLANNING',
        Number(project.progress || 0),
        Number(project.contractValue || 0),
        project.createdBy || '',
        project.description || '',
        project.companyId || '',
      ]
    );
  });
}

export function upsertProject(project) {
  const projectId = project._id || project.id || `project-${Date.now()}-${Math.random()}`;
  const existing = db.getFirstSync('SELECT 1 FROM projects WHERE id = ?', [projectId]);
  if (existing) {
    db.runSync(
      `UPDATE projects SET name = ?, customerId = ?, location = ?, site = ?, status = ?, progress = ?, contractValue = ?, createdBy = ?, description = ?, companyId = ? WHERE id = ?`,
      [
        project.name || '',
        project.customerId || '',
        project.location || '',
        project.site || '',
        project.status || 'PLANNING',
        Number(project.progress || 0),
        Number(project.contractValue || 0),
        project.createdBy || '',
        project.description || '',
        project.companyId || '',
        projectId,
      ]
    );
  } else {
    db.runSync(
      `INSERT INTO projects (id, name, customerId, location, site, status, progress, contractValue, createdBy, description, companyId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        projectId,
        project.name || '',
        project.customerId || '',
        project.location || '',
        project.site || '',
        project.status || 'PLANNING',
        Number(project.progress || 0),
        Number(project.contractValue || 0),
        project.createdBy || '',
        project.description || '',
        project.companyId || '',
      ]
    );
  }
  return projectId;
}

export function getLocalProjects() {
  return db.getAllSync(`SELECT * FROM projects ORDER BY name COLLATE NOCASE ASC`);
}

export function saveTasks(tasks) {
  db.runSync('DELETE FROM tasks');
  tasks.forEach((task) => {
    db.runSync(
      `INSERT INTO tasks (id, title, description, projectId, status, dueDate, assignedTo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        task._id || task.id || `task-${Date.now()}-${Math.random()}`,
        task.title || task.name || '',
        task.description || '',
        task.projectId || '',
        task.status || 'TODO',
        task.dueDate || '',
        task.assignedTo?.name || task.assignedTo || '',
      ]
    );
  });
}

export function getLocalTasks(projectId) {
  if (!projectId) {
    return db.getAllSync(`SELECT * FROM tasks ORDER BY title COLLATE NOCASE ASC`);
  }

  return db.getAllSync(
    `SELECT * FROM tasks WHERE projectId = ? ORDER BY title COLLATE NOCASE ASC`,
    [projectId]
  );
}

export function clearLocalData() {
  db.runSync('DELETE FROM projects');
  db.runSync('DELETE FROM tasks');
}
