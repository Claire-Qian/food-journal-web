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
    emptyMessage.textContent =
      "Could not load meals. Please refresh and try again.";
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
    if (meal.has_image) {
      const image = document.createElement("img");
      image.className = "meal-image";
      image.src = "/meals/" + meal.id + "/image";
      image.alt = meal.name;
      item.appendChild(image);
    }
    const heading = document.createElement("h3");
    heading.textContent = meal.name;
    const date = document.createElement("p");
    date.className = "meal-date";
    date.textContent = meal.date;
    const details = document.createElement("p");
    details.className = "meal-details";
    details.textContent = [
      meal.restaurant,
      meal.rating ? "Rating: " + meal.rating + "/5" : "",
      meal.notes,
    ]
      .filter(Boolean)
      .join(" · ");
    const actions = document.createElement("div");
    actions.className = "meal-actions";

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function () {
      editingMealId = meal.id;
      document.getElementById("meal-image").value = "";
      document.getElementById("meal-name").value = meal.name;
      document.getElementById("meal-date").value = meal.date;
      document.getElementById("restaurant").value = meal.restaurant ?? "";
      document.getElementById("rating").value = meal.rating ?? "";
      document.getElementById("notes").value = meal.notes ?? "";
      saveButton.textContent = "Update";
      document.getElementById("form-title").textContent = "Edit meal";
      cancelButton.hidden = false;
      document.getElementById("meal-name").focus();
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

    actions.append(editButton, deleteButton);
    item.append(date, heading, details, actions);
    mealList.appendChild(item);
  });
}

function resetForm() {
  editingMealId = null;
  form.reset();
  saveButton.textContent = "Save";
  document.getElementById("form-title").textContent = "Add a meal";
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
  const imageFile = document.getElementById("meal-image").files[0];
  if (
    imageFile &&
    (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type) ||
      imageFile.size > 5 * 1024 * 1024)
  ) {
    alert("Please choose a JPEG, PNG or WebP image up to 5 MB.");
    return;
  }
  const url = editingMealId === null ? "/meals" : "/meals/" + editingMealId;
  const method = editingMealId === null ? "POST" : "PUT";

  saveButton.disabled = true;
  try {
    if (imageFile) {
      meal.image = await new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onload = function () {
          resolve(reader.result);
        };
        reader.onerror = function () {
          reject(new Error("Could not read image"));
        };
        reader.readAsDataURL(imageFile);
      });
    }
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
