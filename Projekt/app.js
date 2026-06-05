const API_BASE = "https://api.spoonacular.com";
const API_KEY = "0b68acfc620348db9dfafa5950250b1f";
const STORAGE_KEYS = {
  favorites: "jidlplan:favorites",
  plan: "jidlplan:weekly-plan",
  customItems: "jidlplan:custom-shopping",
  checkedItems: "jidlplan:checked-shopping",
};

const DAYS = ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"];
const SLOTS = [
  { id: "breakfast", label: "Snídaně" },
  { id: "lunch", label: "Oběd" },
  { id: "dinner", label: "Večeře" },
];

const state = {
  recipes: [],
  selectedRecipe: null,
  favorites: loadStorage(STORAGE_KEYS.favorites, []),
  plan: loadStorage(STORAGE_KEYS.plan, createEmptyPlan()),
  customItems: loadStorage(STORAGE_KEYS.customItems, []),
  checkedItems: loadStorage(STORAGE_KEYS.checkedItems, []),
};

const FALLBACK_RECIPES = [
  {
    idMeal: "local-1",
    strMeal: "Kuřecí těstoviny se zeleninou",
    strMealThumb: "assets/icon.svg",
    strArea: "Domácí",
    strCategory: "Chicken",
    strInstructions:
      "Uvař těstoviny podle návodu. Na pánvi opeč kuřecí maso, přidej papriku, rajčata a trochu smetany. Smíchej s těstovinami a dochuť solí, pepřem a bylinkami.",
    strIngredient1: "kuřecí prsa",
    strMeasure1: "400 g",
    strIngredient2: "těstoviny",
    strMeasure2: "300 g",
    strIngredient3: "paprika",
    strMeasure3: "1 ks",
    strIngredient4: "rajčata",
    strMeasure4: "2 ks",
    strIngredient5: "smetana",
    strMeasure5: "150 ml",
  },
  {
    idMeal: "local-2",
    strMeal: "Rajčatová polévka",
    strMealThumb: "assets/icon.svg",
    strArea: "Italské",
    strCategory: "Starter",
    strInstructions:
      "Na oleji osmahni cibuli a česnek, přidej rajčata a vývar. Vař přibližně 20 minut, rozmixuj a dochuť bazalkou. Podávej s pečivem.",
    strIngredient1: "rajčata v plechovce",
    strMeasure1: "2 plechovky",
    strIngredient2: "cibule",
    strMeasure2: "1 ks",
    strIngredient3: "česnek",
    strMeasure3: "2 stroužky",
    strIngredient4: "zeleninový vývar",
    strMeasure4: "500 ml",
    strIngredient5: "bazalka",
    strMeasure5: "1 hrst",
  },
  {
    idMeal: "local-3",
    strMeal: "Rýže s tuňákem a vejcem",
    strMealThumb: "assets/icon.svg",
    strArea: "Rychlé",
    strCategory: "Seafood",
    strInstructions:
      "Uvař rýži a vejce. Tuňáka smíchej s kukuřicí, rýží a trochou jogurtu. Přidej vejce, osol, opepři a podávej jako rychlý oběd.",
    strIngredient1: "rýže",
    strMeasure1: "250 g",
    strIngredient2: "tuňák",
    strMeasure2: "1 plechovka",
    strIngredient3: "vejce",
    strMeasure3: "2 ks",
    strIngredient4: "kukuřice",
    strMeasure4: "1 malá plechovka",
    strIngredient5: "bílý jogurt",
    strMeasure5: "2 lžíce",
  },
  {
    idMeal: "local-4",
    strMeal: "Ovesná snídaně s ovocem",
    strMealThumb: "assets/icon.svg",
    strArea: "Snídaně",
    strCategory: "Breakfast",
    strInstructions:
      "Ovesné vločky krátce povař v mléce. Přidej med, ovoce a ořechy. Hotovou kaši můžeš uložit do krabičky i na další den.",
    strIngredient1: "ovesné vločky",
    strMeasure1: "80 g",
    strIngredient2: "mléko",
    strMeasure2: "250 ml",
    strIngredient3: "banán",
    strMeasure3: "1 ks",
    strIngredient4: "med",
    strMeasure4: "1 lžíce",
    strIngredient5: "ořechy",
    strMeasure5: "1 hrst",
  },
];

const elements = {
  searchForm: document.querySelector("#searchForm"),
  searchInput: document.querySelector("#searchInput"),
  categorySelect: document.querySelector("#categorySelect"),
  randomButton: document.querySelector("#randomButton"),
  recipeGrid: document.querySelector("#recipeGrid"),
  recipeCount: document.querySelector("#recipeCount"),
  favoriteCount: document.querySelector("#favoriteCount"),
  plannedCount: document.querySelector("#plannedCount"),
  messageBox: document.querySelector("#messageBox"),
  plannerGrid: document.querySelector("#plannerGrid"),
  favoritesList: document.querySelector("#favoritesList"),
  shoppingList: document.querySelector("#shoppingList"),
  recipeDialog: document.querySelector("#recipeDialog"),
  recipeDetail: document.querySelector("#recipeDetail"),
  closeDialogButton: document.querySelector("#closeDialogButton"),
  clearPlanButton: document.querySelector("#clearPlanButton"),
  customItemForm: document.querySelector("#customItemForm"),
  customItemInput: document.querySelector("#customItemInput"),
  recipeTemplate: document.querySelector("#recipeCardTemplate"),
};

document.addEventListener("DOMContentLoaded", initApp);

async function initApp() {
  bindEvents();
  renderFallbackCategories();
  state.recipes = FALLBACK_RECIPES;
  renderRecipes();
  renderPlanner();
  renderFavorites();
  renderShoppingList();
  updateStats();
  registerServiceWorker();

  await loadCategories();
  await searchRecipes("chicken");
}

function bindEvents() {
  elements.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchRecipes(elements.searchInput.value.trim());
  });

  elements.categorySelect.addEventListener("change", () => {
    const category = elements.categorySelect.value;
    if (category) {
      loadCategory(category);
    } else {
      searchRecipes(elements.searchInput.value.trim());
    }
  });

  elements.randomButton.addEventListener("click", loadRandomRecipe);
  elements.closeDialogButton.addEventListener("click", () => elements.recipeDialog.close());
  elements.clearPlanButton.addEventListener("click", clearPlan);

  elements.customItemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addCustomShoppingItem(elements.customItemInput.value.trim());
  });

  elements.recipeDialog.addEventListener("click", (event) => {
    if (event.target === elements.recipeDialog) {
      elements.recipeDialog.close();
    }
  });
}

async function apiGet(endpoint) {
  const separator = endpoint.includes("?") ? "&" : "?";
  const url = `${API_BASE}/${endpoint}${separator}apiKey=${API_KEY}`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  } catch (error) {
    window.clearTimeout(timeoutId);
    throw new Error("API není momentálně dostupné.");
  }
}

// Převede Spoonacular recept na stejnou strukturu jako zbytek kódu používá
function normalizeMeal(meal) {
  if (!meal) return null;

  const normalized = {
    idMeal: String(meal.id),
    strMeal: meal.title || "",
    strMealThumb: meal.image || "assets/icon.svg",
    strArea: meal.cuisines?.[0] || "",
    strCategory: meal.dishTypes?.[0] || "",
    strInstructions: meal.instructions
      ? meal.instructions.replace(/<[^>]*>/g, "").trim()
      : "",
  };

  // Ingredience z extendedIngredients
  if (Array.isArray(meal.extendedIngredients)) {
    meal.extendedIngredients.slice(0, 20).forEach((ing, index) => {
      const i = index + 1;
      const amount = ing.measures?.metric?.amount
        ? `${Math.round(ing.measures.metric.amount * 10) / 10} ${ing.measures.metric.unitShort || ""}`.trim()
        : "";
      normalized[`strIngredient${i}`] = ing.nameClean || ing.name || "";
      normalized[`strMeasure${i}`] = amount;
    });
  }

  return normalized;
}

async function loadCategories() {
  // Spoonacular nemá endpoint pro kategorie – použijeme kuchyně (cuisines)
  const CUISINES = [
    "African", "American", "British", "Chinese", "French",
    "Greek", "Indian", "Italian", "Japanese", "Korean",
    "Mediterranean", "Mexican", "Middle Eastern", "Spanish", "Thai",
  ];

  CUISINES.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    elements.categorySelect.append(option);
  });
}

async function searchRecipes(query) {
  const safeQuery = query || "chicken";
  setLoading(true);
  elements.searchInput.value = safeQuery;
  elements.categorySelect.value = "";

  try {
    const data = await apiGet(
      `recipes/complexSearch?query=${encodeURIComponent(safeQuery)}&number=12&addRecipeInformation=true`
    );
    state.recipes = (data.results || []).map(normalizeMeal);
    renderRecipes();
    if (!state.recipes.length) {
      showMessage(`Pro "${safeQuery}" se nenašly žádné recepty.`);
    } else {
      elements.messageBox.hidden = true;
    }
  } catch (error) {
    state.recipes = findFallbackRecipes(safeQuery);
    renderRecipes();
    showMessage("Externí API není dostupné, zobrazuji lokální ukázkové recepty.");
  } finally {
    setLoading(false);
  }
}

async function loadCategory(category) {
  setLoading(true);
  try {
    const data = await apiGet(
      `recipes/complexSearch?cuisine=${encodeURIComponent(category)}&number=12&addRecipeInformation=true`
    );
    state.recipes = (data.results || []).map(normalizeMeal).filter(Boolean);
    renderRecipes();
    elements.messageBox.hidden = true;
  } catch (error) {
    state.recipes = FALLBACK_RECIPES.filter((recipe) => recipe.strCategory === category);
    renderRecipes();
    showMessage("Externí API není dostupné, zobrazuji lokální recepty z vybrané kategorie.");
  } finally {
    setLoading(false);
  }
}

async function loadRandomRecipe() {
  setLoading(true);
  try {
    const data = await apiGet("recipes/random?number=12");
    state.recipes = (data.recipes || []).map(normalizeMeal);
    renderRecipes();
    if (state.recipes[0]) {
      openRecipeDetail(state.recipes[0].idMeal);
    }
  } catch (error) {
    state.recipes = [FALLBACK_RECIPES[Math.floor(Math.random() * FALLBACK_RECIPES.length)]];
    renderRecipes();
    openRecipeDetail(state.recipes[0].idMeal);
    showMessage("Externí API není dostupné, vybral jsem náhodný lokální recept.");
  } finally {
    setLoading(false);
  }
}

async function fetchMealDetail(id) {
  if (id.startsWith("local-")) {
    return FALLBACK_RECIPES.find((recipe) => recipe.idMeal === id) || null;
  }
  try {
    const data = await apiGet(`recipes/${encodeURIComponent(id)}/information`);
    return normalizeMeal(data);
  } catch {
    return null;
  }
}

function renderFallbackCategories() {
  const categories = [...new Set(FALLBACK_RECIPES.map((recipe) => recipe.strCategory))];
  categories.forEach((category) => {
    if ([...elements.categorySelect.options].some((option) => option.value === category)) return;
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    elements.categorySelect.append(option);
  });
}

function findFallbackRecipes(query) {
  const normalizedQuery = query.toLowerCase();
  const results = FALLBACK_RECIPES.filter((recipe) => {
    return (
      recipe.strMeal.toLowerCase().includes(normalizedQuery) ||
      recipe.strCategory.toLowerCase().includes(normalizedQuery) ||
      recipe.strArea.toLowerCase().includes(normalizedQuery)
    );
  });
  return results.length ? results : FALLBACK_RECIPES;
}

function renderRecipes() {
  elements.recipeGrid.innerHTML = "";

  state.recipes.forEach((recipe) => {
    const card = elements.recipeTemplate.content.cloneNode(true);
    const article = card.querySelector(".recipe-card");
    const image = card.querySelector("img");
    const meta = card.querySelector(".recipe-meta");
    const title = card.querySelector("h3");
    const detailButton = card.querySelector('[data-action="detail"]');
    const favoriteButton = card.querySelector('[data-action="favorite"]');

    article.dataset.id = recipe.idMeal;
    image.src = recipe.strMealThumb;
    image.alt = recipe.strMeal;
    meta.textContent = [recipe.strArea, recipe.strCategory].filter(Boolean).join(" • ");
    title.textContent = recipe.strMeal;

    updateFavoriteButton(favoriteButton, recipe.idMeal);
    detailButton.addEventListener("click", () => openRecipeDetail(recipe.idMeal));
    favoriteButton.addEventListener("click", () => toggleFavorite(recipe));

    elements.recipeGrid.append(card);
  });

  updateStats();
}

async function openRecipeDetail(id) {
  let recipe = findKnownRecipe(id);
  if (!recipe || !recipe.strInstructions) {
    recipe = await fetchMealDetail(id);
  }

  if (!recipe) {
    showMessage("Detail receptu se nepodařilo načíst.");
    return;
  }

  state.selectedRecipe = recipe;
  const ingredients = getIngredients(recipe);
  elements.recipeDetail.innerHTML = `
    <div class="detail-layout">
      <img src="${recipe.strMealThumb}" alt="${escapeHtml(recipe.strMeal)}" />
      <div class="detail-body">
        <p class="eyebrow">Detail receptu</p>
        <h2>${escapeHtml(recipe.strMeal)}</h2>
        <div class="detail-tags">${escapeHtml([recipe.strArea, recipe.strCategory].filter(Boolean).join(" • "))}</div>
        <div class="plan-form">
          <label>Den
            <select id="planDaySelect">${DAYS.map((day) => `<option value="${day}">${day}</option>`).join("")}</select>
          </label>
          <label>Jídlo
            <select id="planSlotSelect">${SLOTS.map((slot) => `<option value="${slot.id}">${slot.label}</option>`).join("")}</select>
          </label>
          <button id="addToPlanButton" type="button">Naplánovat</button>
        </div>
        <h3>Suroviny</h3>
        <ul class="ingredient-list">${ingredients.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h3>Postup</h3>
        <p class="instructions">${escapeHtml(recipe.strInstructions || "Postup není u receptu uveden.")}</p>
      </div>
    </div>
  `;

  elements.recipeDetail.querySelector("#addToPlanButton").addEventListener("click", () => {
    const day = elements.recipeDetail.querySelector("#planDaySelect").value;
    const slot = elements.recipeDetail.querySelector("#planSlotSelect").value;
    addRecipeToPlan(recipe, day, slot);
  });

  elements.recipeDialog.showModal();
}

function toggleFavorite(recipe) {
  const exists = state.favorites.some((item) => item.idMeal === recipe.idMeal);
  state.favorites = exists
    ? state.favorites.filter((item) => item.idMeal !== recipe.idMeal)
    : [...state.favorites, simplifyRecipe(recipe)];

  saveStorage(STORAGE_KEYS.favorites, state.favorites);
  renderRecipes();
  renderFavorites();
  updateStats();
}

function renderFavorites() {
  elements.favoritesList.innerHTML = "";

  if (!state.favorites.length) {
    elements.favoritesList.innerHTML = `<p class="empty-list">Zatím nemáš uložený žádný recept.</p>`;
    return;
  }

  state.favorites.forEach((recipe) => {
    const item = document.createElement("div");
    item.className = "mini-list-item";
    item.innerHTML = `
      <img src="${recipe.strMealThumb}" alt="${escapeHtml(recipe.strMeal)}" />
      <strong>${escapeHtml(recipe.strMeal)}</strong>
      <button type="button">Detail</button>
    `;
    item.querySelector("button").addEventListener("click", () => openRecipeDetail(recipe.idMeal));
    elements.favoritesList.append(item);
  });
}

function addRecipeToPlan(recipe, day, slot) {
  state.plan[day][slot] = simplifyRecipe(recipe, true);
  saveStorage(STORAGE_KEYS.plan, state.plan);
  renderPlanner();
  renderShoppingList();
  updateStats();
  elements.recipeDialog.close();
}

function renderPlanner() {
  elements.plannerGrid.innerHTML = "";

  DAYS.forEach((day) => {
    const column = document.createElement("article");
    column.className = "day-column";
    column.innerHTML = `<h3>${day}</h3>`;

    SLOTS.forEach((slot) => {
      const recipe = state.plan[day]?.[slot.id];
      const slotElement = document.createElement("div");
      slotElement.className = "meal-slot";
      slotElement.innerHTML = `<span>${slot.label}</span>`;

      if (recipe) {
        slotElement.innerHTML += `
          <div class="planned-meal">
            <img src="${recipe.strMealThumb}" alt="${escapeHtml(recipe.strMeal)}" />
            <strong>${escapeHtml(recipe.strMeal)}</strong>
            <button type="button" aria-label="Odebrat">×</button>
          </div>
        `;
        slotElement.querySelector("button").addEventListener("click", () => removeFromPlan(day, slot.id));
      } else {
        slotElement.innerHTML += `<p class="empty-slot">Volné místo</p>`;
      }

      column.append(slotElement);
    });

    elements.plannerGrid.append(column);
  });
}

function removeFromPlan(day, slot) {
  state.plan[day][slot] = null;
  saveStorage(STORAGE_KEYS.plan, state.plan);
  renderPlanner();
  renderShoppingList();
  updateStats();
}

function clearPlan() {
  state.plan = createEmptyPlan();
  state.checkedItems = [];
  saveStorage(STORAGE_KEYS.plan, state.plan);
  saveStorage(STORAGE_KEYS.checkedItems, state.checkedItems);
  renderPlanner();
  renderShoppingList();
  updateStats();
}

function renderShoppingList() {
  const plannedItems = collectPlannedIngredients().map((text) => ({ text, custom: false }));
  const customItems = state.customItems.map((text) => ({ text, custom: true }));
  const allItems = [...plannedItems, ...customItems];
  elements.shoppingList.innerHTML = "";

  if (!allItems.length) {
    elements.shoppingList.innerHTML = `<p class="empty-list">Nákupní seznam se vytvoří po přidání receptu do plánu.</p>`;
    return;
  }

  allItems.forEach(({ text, custom }) => {
    const itemKey = normalizeItem(text);
    const item = document.createElement("label");
    item.className = `shopping-item ${state.checkedItems.includes(itemKey) ? "is-done" : ""}`;
    item.innerHTML = `
      <input type="checkbox" ${state.checkedItems.includes(itemKey) ? "checked" : ""} />
      <span>${escapeHtml(text)}</span>
      ${custom ? `<button type="button" aria-label="Odebrat položku">×</button>` : `<span aria-hidden="true"></span>`}
    `;

    item.querySelector("input").addEventListener("change", (event) => {
      toggleCheckedItem(itemKey, event.target.checked);
    });

    if (custom) {
      item.querySelector("button").addEventListener("click", (event) => {
        event.preventDefault();
        removeShoppingItem(text);
      });
    }

    elements.shoppingList.append(item);
  });
}

function addCustomShoppingItem(text) {
  if (!text) return;
  state.customItems = [...new Set([...state.customItems, text])];
  elements.customItemInput.value = "";
  saveStorage(STORAGE_KEYS.customItems, state.customItems);
  renderShoppingList();
}

function removeShoppingItem(text) {
  state.customItems = state.customItems.filter((item) => item !== text);
  state.checkedItems = state.checkedItems.filter((item) => item !== normalizeItem(text));
  saveStorage(STORAGE_KEYS.customItems, state.customItems);
  saveStorage(STORAGE_KEYS.checkedItems, state.checkedItems);
  renderShoppingList();
}

function toggleCheckedItem(key, checked) {
  state.checkedItems = checked
    ? [...new Set([...state.checkedItems, key])]
    : state.checkedItems.filter((item) => item !== key);
  saveStorage(STORAGE_KEYS.checkedItems, state.checkedItems);
  renderShoppingList();
}

function collectPlannedIngredients() {
  const items = [];
  DAYS.forEach((day) => {
    SLOTS.forEach((slot) => {
      const recipe = state.plan[day]?.[slot.id];
      if (recipe?.ingredients) {
        items.push(...recipe.ingredients);
      }
    });
  });
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "cs"));
}

function findKnownRecipe(id) {
  return (
    state.recipes.find((recipe) => recipe.idMeal === id) ||
    state.favorites.find((recipe) => recipe.idMeal === id) ||
    DAYS.flatMap((day) => SLOTS.map((slot) => state.plan[day]?.[slot.id])).find((recipe) => recipe?.idMeal === id)
  );
}

function simplifyRecipe(recipe, includeIngredients = false) {
  return {
    idMeal: recipe.idMeal,
    strMeal: recipe.strMeal,
    strMealThumb: recipe.strMealThumb,
    strArea: recipe.strArea,
    strCategory: recipe.strCategory,
    ingredients: includeIngredients ? getIngredients(recipe) : recipe.ingredients || [],
  };
}

function getIngredients(recipe) {
  const ingredients = [];
  for (let index = 1; index <= 20; index += 1) {
    const ingredient = recipe[`strIngredient${index}`]?.trim();
    const measure = recipe[`strMeasure${index}`]?.trim();
    if (ingredient) {
      ingredients.push([measure, ingredient].filter(Boolean).join(" "));
    }
  }
  return ingredients;
}

function updateFavoriteButton(button, id) {
  const isFavorite = state.favorites.some((item) => item.idMeal === id);
  button.textContent = isFavorite ? "★" : "☆";
  button.classList.toggle("is-active", isFavorite);
  button.setAttribute("aria-label", isFavorite ? "Odebrat z oblíbených" : "Přidat do oblíbených");
}

function updateStats() {
  elements.recipeCount.textContent = state.recipes.length.toString();
  elements.favoriteCount.textContent = state.favorites.length.toString();
  elements.plannedCount.textContent = countPlannedMeals().toString();
}

function countPlannedMeals() {
  return DAYS.reduce((total, day) => {
    return total + SLOTS.filter((slot) => Boolean(state.plan[day]?.[slot.id])).length;
  }, 0);
}

function createEmptyPlan() {
  return DAYS.reduce((plan, day) => {
    plan[day] = SLOTS.reduce((slots, slot) => {
      slots[slot.id] = null;
      return slots;
    }, {});
    return plan;
  }, {});
}

function showMessage(text, soft = false) {
  elements.messageBox.textContent = text;
  elements.messageBox.hidden = false;
  elements.messageBox.style.background = soft ? "#eef7ee" : "#fff3d2";
}

function setLoading(isLoading) {
  elements.searchForm.querySelectorAll("button, input, select").forEach((control) => {
    control.disabled = isLoading;
  });
}

function loadStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeItem(text) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {
      showMessage("Service worker se nepodařilo registrovat. Aplikace ale funguje online.");
    });
  }
}