import test from "node:test";
import assert from "node:assert";
import http from "node:http";
import { notifyTaskCreated } from "../src/lib/webhook.js";

test("notifyTaskCreated posts the task to the webhook", async () => {
  let received;
  const server = http.createServer((req, res) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => { received = JSON.parse(data); res.end("ok"); });
  });
  await new Promise((r) => server.listen(0, r));
  const status = await notifyTaskCreated(`http://127.0.0.1:${server.address().port}/hook`, { id: 1, title: "a" });
  server.close();
  assert.equal(status, 200);
  assert.equal(received.event, "task.created");
});
