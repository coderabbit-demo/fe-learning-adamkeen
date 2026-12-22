// Thin client for the Acme Tasks API.
export class TasksClient {
  constructor({ baseUrl, userId, fetchImpl = fetch }) {
    this.baseUrl = baseUrl;
    this.userId = userId;
    this.fetch = fetchImpl;
  }

  headers() {
    return { "content-type": "application/json", authorization: `Bearer ${this.userId}` };
  }

  async list() {
    const res = await this.fetch(`${this.baseUrl}/tasks`, { headers: this.headers() });
    if (!res.ok) throw new Error(`list failed: ${res.status}`);
    return res.json();
  }

  async create(title) {
    const res = await this.fetch(`${this.baseUrl}/tasks`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error(`create failed: ${res.status}`);
    const body = await res.json();
    return body.id;
  }
}
