// Variables globales
let tasks = [];
let currentFilter = "all";
let editingTaskId = null;

// Références DOM
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const statsText = document.getElementById("statsText");
const filterBtns = document.querySelectorAll(".filter-btn");

// Initialisation
loadTasks();
addEventListeners();

function addEventListeners() {
  // Ajouter une tâche
  addBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
  });

  // Filtres
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
      currentFilter = e.target.dataset.filter;
      renderTasks();
    });
  });
}

// CRÉER (Create) - Ajouter une tâche
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    alert("Veuillez entrer une tâche !");
    return;
  }

  const task = {
    id: Date.now(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  taskInput.value = "";
  saveTasks();
  renderTasks();
}

// LIRE (Read) - Charger les tâches
function loadTasks() {
  const stored = localStorage.getItem("tasks");
  if (stored) {
    tasks = JSON.parse(stored);
    renderTasks();
  }
}

// Sauvegarder dans localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// AFFICHER (Read) - Rendre les tâches
function renderTasks() {
  taskList.innerHTML = "";

  let filteredTasks = tasks;
  if (currentFilter === "active") {
    filteredTasks = tasks.filter((t) => !t.completed);
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter((t) => t.completed);
  }

  if (filteredTasks.length === 0) {
    taskList.innerHTML =
      '<div class="empty-state">Aucune tâche à afficher</div>';
  } else {
    filteredTasks.forEach((task) => {
      const li = createTaskElement(task);
      taskList.appendChild(li);
    });
  }

  updateStats();
}

// Créer un élément de tâche
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `task-item ${task.completed ? "completed" : ""}`;
  li.dataset.id = task.id;

  // Checkbox
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => toggleTask(task.id));

  // Texte de la tâche
  const textSpan = document.createElement("span");
  textSpan.className = "task-text";
  textSpan.textContent = task.text;
  textSpan.contentEditable = false;
  textSpan.addEventListener("dblclick", () =>
    enableEdit(task.id, textSpan)
  );
  textSpan.addEventListener("blur", () => saveEdit(task.id, textSpan));
  textSpan.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      textSpan.blur();
    }
  });

  // Boutons d'action
  const actionsDiv = document.createElement("div");
  actionsDiv.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "edit-btn";
  editBtn.textContent = "✏️ Éditer";
  editBtn.addEventListener("click", () => enableEdit(task.id, textSpan));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "🗑️ Supprimer";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(checkbox);
  li.appendChild(textSpan);
  li.appendChild(actionsDiv);

  return li;
}

// MODIFIER (Update) - Marquer comme complété
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

// MODIFIER (Update) - Activer l'édition
function enableEdit(id, textElement) {
  if (editingTaskId !== null) return;

  editingTaskId = id;
  textElement.contentEditable = true;
  textElement.focus();

  // Sélectionner tout le texte
  const range = document.createRange();
  range.selectNodeContents(textElement);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// MODIFIER (Update) - Sauvegarder l'édition
function saveEdit(id, textElement) {
  if (editingTaskId === null) return;

  const newText = textElement.textContent.trim();

  if (newText === "") {
    alert("La tâche ne peut pas être vide !");
    renderTasks();
    editingTaskId = null;
    return;
  }

  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.text = newText;
    saveTasks();
  }

  textElement.contentEditable = false;
  editingTaskId = null;
  renderTasks();
}

// SUPPRIMER (Delete) - Supprimer une tâche
function deleteTask(id) {
  if (confirm("Êtes-vous sûr de vouloir supprimer cette tâche ?")) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  }
}

// Mettre à jour les statistiques
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;

  if (total === 0) {
    statsText.textContent = "Aucune tâche";
  } else {
    statsText.textContent = `Total: ${total} | Actives: ${active} | Terminées: ${completed}`;
  }
}

