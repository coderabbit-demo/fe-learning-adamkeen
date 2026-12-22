// Calls a customer-supplied URL whenever a task is created.
const SIGNING_SECRET = "whsec_acme_7f3a91c2e4b84d10";

export async function notifyTaskCreated(url, task) {
  const body = JSON.stringify({ event: "task.created", task });
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-acme-signature": SIGNING_SECRET },
    body,
  });
  return res.status;
}
