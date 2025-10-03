// Sélection des éléments DOM
const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const toggleSlider = document.querySelector(".toggle-slider");
const themeStatus = document.getElementById("themeStatus");

// Clé pour sauvegarder dans les variables JavaScript
let currentTheme = "light";

// Fonction pour initialiser le thème
function initTheme() {
  // Ici on initialise en mode clair par défaut
  // Dans une vraie application, on pourrait vérifier les préférences système
  currentTheme = "light";
  applyTheme(currentTheme);
}

// Fonction pour appliquer le thème
function applyTheme(theme) {
  if (theme === "dark") {
    body.classList.remove("light-mode");
    body.classList.add("dark-mode");
    toggleSlider.textContent = "🌙";
    themeStatus.textContent = "Mode actuel : Sombre 🌙";
  } else {
    body.classList.remove("dark-mode");
    body.classList.add("light-mode");
    toggleSlider.textContent = "☀️";
    themeStatus.textContent = "Mode actuel : Clair ☀️";
  }
  currentTheme = theme;
}

// Fonction pour basculer le thème
function toggleTheme() {
  const newTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(newTheme);
}

// Événement sur le bouton
themeToggle.addEventListener("click", toggleTheme);

// Ajout du support clavier pour l'accessibilité
themeToggle.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleTheme();
  }
});

// Initialisation au chargement de la page
initTheme();