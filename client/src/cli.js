import { TasksClient } from "./client.js";
import { summarize, formatList } from "./summary.js";

const client = new TasksClient({
  baseUrl: process.env.TASKS_API || "http://localhost:3000",
  userId: process.env.TASKS_USER || "1",
});
const tasks = await client.list();
console.log(formatList(tasks));
console.log(summarize(tasks));
