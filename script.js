const form = document.getElementById("meal-form");
const mealList = document.getElementById("meal-list");
const emptyMessage = document.getElementById("empty-message");
const cancelButton = document.getElementById("cancel-edit");
const saveButton = form.querySelector('button[type="submit"]');
let editingMealId = null;

async function loadMeals() {
  try {
    const response = await fetch("/meals");
    if (!response.ok) throw new Error("Could not load meals");
    const meals = await response.json();
    displayMeals(meals);
  } catch (error) {
    console.error(error);
    emptyMessage.textContent = "Could not load meals. Please refresh and try again.";
    emptyMessage.hidden = false;
  }
}

function displayMeals(meals) {
  mealList.replaceChildren();
  emptyMessage.textContent = "No meals yet. Add your first meal above.";
  emptyMessage.hidden = meals.length > 0;
  meals.sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });

  meals.forEach(function (meal) {
    const item = document.createElement("li");
    let details = meal.name + " - " + meal.date;
    if (meal.restaurant) details += " - " + meal.restaurant;
    if (meal.rating) details += " - Rating: " + meal.rating;
    if (meal.notes) details += " - " + meal.notes;
    item.textContent = details;

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function () {
      editingMealId = meal.id;
      document.getElementById("meal-name").value = meal.name;
      document.getElementById("meal-date").value = meal.date;
      document.getElementById("restaurant").value = meal.restaurant ?? "";
      document.getElementById("rating").value = meal.rating ?? "";
      document.getElementById("notes").value = meal.notes ?? "";
      saveButton.textContent = "Update";
      cancelButton.hidden = false;
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", async function () {
      try {
        const response = await fetch("/meals/" + meal.id, { method: "DELETE" });
        if (!response.ok) throw new Error("Could not delete meal");
        if (editingMealId === meal.id) resetForm();
        await loadMeals();
      } catch (error) {
        console.error(error);
        alert("Could not delete meal. Please try again.");
      }
    });

    item.append(editButton, deleteButton);
    mealList.appendChild(item);
  });
}

function resetForm() {
  editingMealId = null;
  form.reset();
  saveButton.textContent = "Save";
  cancelButton.hidden = true;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const name = document.getElementById("meal-name").value.trim();
  if (!name) {
    alert("Please enter a meal name.");
    document.getElementById("meal-name").focus();
    return;
  }

  const meal = {
    name: name,
    date: document.getElementById("meal-date").value,
    restaurant: document.getElementById("restaurant").value.trim(),
    rating: document.getElementById("rating").value,
    notes: document.getElementById("notes").value.trim(),
  };
  const url = editingMealId === null ? "/meals" : "/meals/" + editingMealId;
  const method = editingMealId === null ? "POST" : "PUT";

  saveButton.disabled = true;
  try {
    const response = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(meal),
    });
    if (!response.ok) throw new Error("Could not save meal");
    resetForm();
    await loadMeals();
  } catch (error) {
    console.error(error);
    alert("Could not save meal. Please try again.");
  } finally {
    saveButton.disabled = false;
  }
});

cancelButton.addEventListener("click", resetForm);
loadMeals();
