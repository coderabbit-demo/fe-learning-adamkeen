let filter = "all";
let tasks = [];
const $ = (id) => document.getElementById(id);
const headers = () => ({ "content-type": "application/json", authorization: `Bearer ${$("user").value}` });

async function load() {
  const qs = filter === "all" ? "" : `?status=${filter}`;
  tasks = await (await fetch(`/tasks${qs}`, { headers: headers() })).json();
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
  const open = tasks.filter((t) => !t.done).length;
  $("count").textContent = `${open} open of ${tasks.length} shown`;
}

async function toggle(task, done) {
  await fetch(`/tasks/${task.id}`, { method: "PATCH", headers: headers(), body: JSON.stringify({ done }) });
  task.done = done ? 1 : 0;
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
  // Show the new task right away, but only if it belongs in the active tab.
  if (filter !== "done") tasks.unshift(created);
  $("title").value = "";
  render();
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
