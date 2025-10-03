// ========================================
// 1. RÉCUPÉRATION DES ÉLÉMENTS DOM
// ========================================

// Récupère l'élément HTML qui contiendra la grille de Pokémon
const container = document.getElementById("pokemon-container");

// Récupère l'élément HTML qui affiche l'animation de chargement
const loading = document.getElementById("loading");

// ========================================
// 2. FONCTION POUR RÉCUPÉRER UN POKÉMON
// ========================================

// Fonction asynchrone qui récupère les données d'un Pokémon par son ID
// @param {number} id - Le numéro du Pokémon (1 à 150)
// @returns {Promise<Object|null>} - Les données du Pokémon ou null en cas d'erreur
async function fetchPokemon(id) {
  try {
    // Fait une requête HTTP GET vers l'API PokéAPI
    // fetch() retourne une Promise qui se résout avec la réponse HTTP
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${id}`
    );

    // Vérifie si la requête a réussi (status 200-299)
    // Si échec (404, 500, etc.), lance une erreur
    if (!response.ok) throw new Error("Erreur de chargement");

    // Convertit la réponse JSON en objet JavaScript
    // response.json() retourne aussi une Promise
    return await response.json();
  } catch (error) {
    // En cas d'erreur (réseau, API indisponible, etc.)
    // Affiche l'erreur dans la console du navigateur
    console.error(`Erreur pour le Pokémon ${id}:`, error);

    // Retourne null pour indiquer l'échec
    return null;
  }
}

// ========================================
// 3. FONCTION POUR CRÉER UNE CARTE POKÉMON
// ========================================

// Fonction qui crée un élément HTML pour afficher un Pokémon
// @param {Object} pokemon - Les données du Pokémon depuis l'API
// @returns {HTMLElement} - L'élément div de la carte
function createPokemonCard(pokemon) {
  // Si le Pokémon est null (erreur de chargement), retourne une chaîne vide
  if (!pokemon) return "";

  // Crée un nouvel élément <div> pour la carte
  const card = document.createElement("div");

  // Ajoute la classe CSS 'pokemon-card' pour le style
  card.className = "pokemon-card";

  // Traite le tableau des types du Pokémon
  // pokemon.types est un tableau comme: [{type: {name: "grass"}}, {type: {name: "poison"}}]
  const types = pokemon.types
    .map((typeInfo) => {
      // Extrait le nom du type (ex: "fire", "water")
      const typeName = typeInfo.type.name;

      // Crée un badge HTML avec la classe CSS correspondante
      // La classe type-fire, type-water, etc. définit la couleur
      return `<span class="type-badge type-${typeName}">${typeName}</span>`;
    })
    .join(""); // join('') concatène tous les badges en une seule chaîne

  // Définit le contenu HTML de la carte avec template literals
  card.innerHTML = `
                <div class="pokemon-id">#${String(pokemon.id).padStart(
    3,
    "0"
  )}</div>
                <img class="pokemon-image" 
                     src="${pokemon.sprites.other["official-artwork"]
      .front_default || pokemon.sprites.front_default
    }" 
                     alt="${pokemon.name}"
                     loading="lazy">
                <div class="pokemon-name">${pokemon.name}</div>
                <div class="pokemon-types">${types}</div>
            `;
  // Explications du innerHTML :
  // - String(pokemon.id).padStart(3, '0') : Convertit l'ID en string et ajoute des zéros devant (1 → "001")
  // - pokemon.sprites.other['official-artwork'].front_default : Image haute qualité
  // - || pokemon.sprites.front_default : Fallback si l'artwork n'existe pas
  // - loading="lazy" : Charge l'image uniquement quand elle devient visible (optimisation)
  // - ${types} : Insère les badges de types créés précédemment

  // Retourne l'élément carte créé
  return card;
}

// ========================================
// 4. FONCTION PRINCIPALE DE CHARGEMENT
// ========================================

// Fonction asynchrone qui charge tous les 150 Pokémon
async function loadAllPokemon() {
  try {
    // Crée un tableau vide pour stocker les Promises
    const promises = [];

    // Boucle de 1 à 150 (les 150 premiers Pokémon)
    for (let i = 1; i <= 150; i++) {
      // Pour chaque ID, lance une requête API (sans attendre)
      // Ajoute la Promise au tableau
      promises.push(fetchPokemon(i));
    }
    // À ce stade, les 150 requêtes sont lancées en parallèle !

    // Promise.all() attend que TOUTES les requêtes soient terminées
    // Retourne un tableau avec tous les résultats dans l'ordre
    const pokemonList = await Promise.all(promises);

    // Cache l'animation de chargement
    loading.style.display = "none";

    // Parcourt chaque Pokémon récupéré
    pokemonList.forEach((pokemon) => {
      // Vérifie que le Pokémon existe (pas null)
      if (pokemon) {
        // Crée la carte HTML du Pokémon
        const card = createPokemonCard(pokemon);

        // Ajoute la carte au conteneur dans le DOM
        // appendChild() insère l'élément à la fin du conteneur
        container.appendChild(card);
      }
    });
  } catch (error) {
    // En cas d'erreur globale (problème réseau majeur)

    // Cache l'animation de chargement
    loading.style.display = "none";

    // Affiche un message d'erreur à l'utilisateur
    container.innerHTML = `
                    <div class="error">
                        <h2>❌ Erreur de chargement</h2>
                        <p>Impossible de charger les Pokémon. Veuillez réessayer plus tard.</p>
                    </div>
                `;

    // Affiche l'erreur dans la console pour le développeur
    console.error("Erreur:", error);
  }
}

// ========================================
// 5. LANCEMENT DE L'APPLICATION
// ========================================

// Appelle la fonction principale dès que le script est chargé
// Le chargement des Pokémon démarre immédiatement
loadAllPokemon();