let filter = "all";
let query = "";
let tasks = [];
let openTotal = 0;
const $ = (id) => document.getElementById(id);
const headers = () => ({ "content-type": "application/json", authorization: `Bearer ${$("user").value}` });

async function load() {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("status", filter);
  if (query) params.set("q", query);
  const qs = params.toString() ? `?${params}` : "";
  tasks = await (await fetch(`/tasks${qs}`, { headers: headers() })).json();
  // The header badge always shows the user's total open tasks, whatever the tab or search.
  const all = await (await fetch("/tasks?status=open", { headers: headers() })).json();
  openTotal = all.length;
  render();
}

function render() {
  $("list").innerHTML = "";
  for (const t of tasks) {
    const li = document.createElement("li");
    li.className = t.done ? "done" : "";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = !!t.done;
    box.setAttribute("aria-label", `Mark "${t.title}" done`);
    box.onchange = () => toggle(t, box.checked);
    const label = document.createElement("span");
    label.textContent = t.title;
    li.append(box, label);
    $("list").append(li);
  }
  $("empty").hidden = tasks.length > 0;
  const open = tasks.filter((t) => !t.done).length;
  $("count").textContent = `${open} open of ${tasks.length} shown`;
  $("badge").textContent = `${openTotal} open`;
}

async function toggle(task, done) {
  await fetch(`/tasks/${task.id}`, { method: "PATCH", headers: headers(), body: JSON.stringify({ done }) });
  task.done = done ? 1 : 0;
  openTotal += done ? -1 : 1;
  // Drop it from the list if it no longer matches the active filter.
  if (filter === "open" && done) tasks = tasks.filter((t) => t.id !== task.id);
  if (filter === "done" && !done) tasks = tasks.filter((t) => t.id !== task.id);
  render();
}

$("add").onsubmit = async (e) => {
  e.preventDefault();
  const title = $("title").value.trim();
  if (!title) return;
  const res = await fetch("/tasks", { method: "POST", headers: headers(), body: JSON.stringify({ title }) });
  const created = await res.json();
  openTotal += 1;
  // Show the new task right away, but only if it belongs in the active tab and search.
  const matchesSearch = !query || created.title.toLowerCase().includes(query.toLowerCase());
  if (filter !== "done" && matchesSearch) tasks.unshift(created);
  $("title").value = "";
  render();
};

$("clear").onclick = async () => {
  await fetch("/tasks/completed", { method: "DELETE", headers: headers() });
  load();
};

let timer;
$("search").oninput = (e) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    query = e.target.value.trim();
    load();
  }, 200);
};

document.querySelectorAll(".tabs button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll(".tabs button").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    filter = b.dataset.filter;
    load();
  };
});
$("user").onchange = load;
load();
