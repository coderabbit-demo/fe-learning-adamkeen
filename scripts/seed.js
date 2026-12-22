// Seeds two demo users and a few tasks. Safe to run repeatedly.
import { db } from "../src/db/index.js";

db.prepare("INSERT OR IGNORE INTO users (id, email, name) VALUES (1, 'alice@acme.test', 'Alice')").run();
db.prepare("INSERT OR IGNORE INTO users (id, email, name) VALUES (2, 'bob@acme.test', 'Bob')").run();

if (db.prepare("SELECT COUNT(*) AS n FROM tasks").get().n === 0) {
  const add = db.prepare("INSERT INTO tasks (user_id, title, done) VALUES (?, ?, ?)");
  add.run(1, "Write Q1 planning doc", 0);
  add.run(1, "Review onboarding checklist", 0);
  add.run(1, "Book team offsite", 1);
  add.run(1, "Update billing FAQ", 1);
  add.run(2, "Bob's private task", 0);
  add.run(2, "Renew conference pass", 1);
}
console.log("seeded");
