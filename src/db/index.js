import Database from "better-sqlite3";
export const db = new Database(process.env.DB_PATH || "tasks.db");
db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT, role TEXT DEFAULT 'user');
CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, user_id INTEGER, title TEXT, done INTEGER DEFAULT 0, archived INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS task_tags (id INTEGER PRIMARY KEY, task_id INTEGER, tag TEXT);
CREATE INDEX IF NOT EXISTS idx_task_tags_tag ON task_tags (tag);`);
