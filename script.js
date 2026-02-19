const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

const columns = {
  todo: document.getElementById("todo"),
  progress: document.getElementById("progress"),
  done: document.getElementById("done")
};

const STORAGE_KEY = "kanbanBoard_v2_classic";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  { id: Date.now() + 1, text: "Finish DSA assignment", status: "todo" },
  { id: Date.now() + 2, text: "Build mini project for resume", status: "progress" },
  { id: Date.now() + 3, text: "Submit lab record", status: "done" }
];

// -----------------------------
// Save
// -----------------------------
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// -----------------------------
// Render
// -----------------------------
function render() {
  Object.values(columns).forEach(col => col.innerHTML = "");

  tasks.forEach(task => {
    const el = document.createElement("div");
    el.className = "task";
    el.draggable = true;
    el.dataset.id = task.id;

    el.innerHTML = `
      <p>${escapeHTML(task.text)}</p>
      <div class="actions">
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;

    // Drag events
    el.addEventListener("dragstart", () => {
      el.classList.add("dragging");
    });

    el.addEventListener("dragend", () => {
      el.classList.remove("dragging");
    });

    // Actions
    el.querySelector(".delete").onclick = () => deleteTask(task.id);
    el.querySelector(".edit").onclick = () => editTask(task.id);

    columns[task.status].appendChild(el);
  });

  saveTasks();
}

// -----------------------------
// Safe HTML
// -----------------------------
function escapeHTML(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// -----------------------------
// Task Actions
// -----------------------------
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.unshift({
    id: Date.now(),
    text,
    status: "todo"
  });

  taskInput.value = "";
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const newText = prompt("Edit task:", task.text);
  if (!newText) return;

  const cleaned = newText.trim();
  if (!cleaned) return;

  task.text = cleaned;
  render();
}

// -----------------------------
// Drag & Drop
// -----------------------------
document.querySelectorAll(".task-list").forEach(list => {
  list.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    if (!dragging) return;
    list.appendChild(dragging);
  });

  list.addEventListener("drop", e => {
    const dragging = document.querySelector(".dragging");
    if (!dragging) return;

    const id = Number(dragging.dataset.id);
    const column = list.parentElement.dataset.status;

    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.status = column;
    render();
  });
});

// -----------------------------
// Events
// -----------------------------
addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", e => e.key === "Enter" && addTask());

// -----------------------------
// Start
// -----------------------------
render();