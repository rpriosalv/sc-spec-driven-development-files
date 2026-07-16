import sqlite3 from 'sqlite3';

export interface DatabaseConnection {
  run: (sql: string, params?: unknown[]) => Promise<{ lastID: number; changes: number }>;
  all: <T = unknown>(sql: string, params?: unknown[]) => Promise<T>;
  get: <T = unknown>(sql: string, params?: unknown[]) => Promise<T | undefined>;
  close: () => Promise<void>;
}

class SqliteDatabase implements DatabaseConnection {
  constructor(private readonly connection: sqlite3.Database) {}

  run(sql: string, params: unknown[] = []) {
    return new Promise<{ lastID: number; changes: number }>((resolve, reject) => {
      this.connection.run(sql, params, function (error) {
        if (error) {
          reject(error);
          return;
        }

        resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  }

  all<T = unknown>(sql: string, params: unknown[] = []) {
    return new Promise<T>((resolve, reject) => {
      this.connection.all(sql, params, (error, rows) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(rows as T);
      });
    });
  }

  get<T = unknown>(sql: string, params: unknown[] = []) {
    return new Promise<T | undefined>((resolve, reject) => {
      this.connection.get(sql, params, (error, row) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(row as T | undefined);
      });
    });
  }

  close() {
    return new Promise<void>((resolve, reject) => {
      this.connection.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
}

let database: DatabaseConnection | null = null;

export async function getDatabase(): Promise<DatabaseConnection> {
  if (database) {
    return database;
  }

  const connection = await openDatabase();
  const sqliteConnection = new SqliteDatabase(connection);

  await new Promise<void>((resolve, reject) => {
    connection.exec(`
      CREATE TABLE IF NOT EXISTS agents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ailments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS therapies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        notes TEXT NOT NULL,
        scheduled_for TEXT NOT NULL
      );
    `, (error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  const agentCount = await sqliteConnection.get<{ count: number }>('SELECT COUNT(*) as count FROM agents');
  if (!agentCount || agentCount.count === 0) {
    await sqliteConnection.run("INSERT INTO agents (name) VALUES ('Rex-7')");
    await sqliteConnection.run("INSERT INTO agents (name) VALUES ('Mina-2')");
  }

  const ailmentCount = await sqliteConnection.get<{ count: number }>('SELECT COUNT(*) as count FROM ailments');
  if (!ailmentCount || ailmentCount.count === 0) {
    await sqliteConnection.run("INSERT INTO ailments (name) VALUES ('Battery drain')");
    await sqliteConnection.run("INSERT INTO ailments (name) VALUES ('Overthinking loop')");
  }

  const therapyCount = await sqliteConnection.get<{ count: number }>('SELECT COUNT(*) as count FROM therapies');
  if (!therapyCount || therapyCount.count === 0) {
    await sqliteConnection.run("INSERT INTO therapies (name) VALUES ('Reboot ritual')");
    await sqliteConnection.run("INSERT INTO therapies (name) VALUES ('Quiet mode')");
  }

  const appointmentCount = await sqliteConnection.get<{ count: number }>('SELECT COUNT(*) as count FROM appointments');
  if (!appointmentCount || appointmentCount.count === 0) {
    await sqliteConnection.run("INSERT INTO appointments (agent_id, title, notes, scheduled_for) VALUES (1, 'Check-in', 'Battery inspection', '2026-07-16T10:00:00')");
    await sqliteConnection.run("INSERT INTO appointments (agent_id, title, notes, scheduled_for) VALUES (2, 'Therapy session', 'Reset routine', '2026-07-16T14:30:00')");
  }

  database = sqliteConnection;
  return database;
}

function openDatabase(): Promise<sqlite3.Database> {
  return new Promise((resolve, reject) => {
    const connection = new sqlite3.Database('./agentclinic.db', (error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(connection);
    });
  });
}
