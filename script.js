console.log("JavaScript is connected");
const form = document.getElementById("meal-form");
let meals = JSON.parse(localStorage.getItem("meals")) || [];
let editingIndex = null;
const mealList = document.getElementById("meal-list");

const emptyMessage = document.getElementById("empty-message");

if (meals.length > 0) {
  emptyMessage.hidden = true;
}
meals.sort(function (a, b) {
  return b.date.localeCompare(a.date);
});
meals.forEach(function (meal, index) {
  const savedMeal = document.createElement("li");
  let ratingText = "";
  if (meal.rating) {
    ratingText = " - Rating: " + meal.rating;
  }
  let restaurantText = "";

  if (meal.restaurant) {
    restaurantText = " - " + meal.restaurant;
  }
  let notesText = "";

  if (meal.notes) {
    notesText = " - " + meal.notes;
  }
  savedMeal.textContent =
    meal.name + " - " + meal.date + restaurantText + ratingText + notesText;

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", function () {
    meals.splice(index, 1);
    localStorage.setItem("meals", JSON.stringify(meals));
    location.reload();
  });
  const editButton = document.createElement("button");
  editButton.textContent = "Edit";
  editButton.addEventListener("click", function () {
    document.querySelector("#meal-form button").textContent = "Update";
    document.getElementById("cancel-edit").hidden = false;
    editingIndex = index;
    document.getElementById("meal-name").value = meal.name;
    document.getElementById("meal-date").value = meal.date;
    document.getElementById("restaurant").value = meal.restaurant;
    document.getElementById("rating").value = meal.rating;
    document.getElementById("notes").value = meal.notes;
  });
  savedMeal.appendChild(editButton);
  savedMeal.appendChild(deleteButton);
  mealList.appendChild(savedMeal);
});

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const mealName = document.getElementById("meal-name").value.trim();
  if (mealName === "") {
    alert("Please enter a meal name.");
    document.getElementById("meal-name").focus();
    return;
  }
  console.log(mealName);
  const mealDate = document.getElementById("meal-date").value;
  const mealList = document.getElementById("meal-list");
  const newMeal = document.createElement("li");
  const restaurant = document.getElementById("restaurant").value.trim();
  const rating = document.getElementById("rating").value;
  const notes = document.getElementById("notes").value.trim();
  const meal = {
    name: mealName,
    date: mealDate,
    restaurant: restaurant,
    rating: rating,
    notes: notes,
  };

  if (editingIndex === null) {
    meals.push(meal);
  } else {
    meals[editingIndex] = meal;
  }
  localStorage.setItem("meals", JSON.stringify(meals));
  newMeal.textContent =
    mealName +
    " - " +
    mealDate +
    " - " +
    restaurant +
    " - Rating: " +
    rating +
    " - " +
    notes;
  mealList.appendChild(newMeal);
  form.reset();
  location.reload();
});
const cancelButton = document.getElementById("cancel-edit");

cancelButton.addEventListener("click", function () {
  editingIndex = null;
  form.reset();
  document.querySelector("#meal-form button").textContent = "Save";
  cancelButton.hidden = true;
});
fetch("/meals")
  .then(function (response) {
    return response.json();
  })
  .then(function (meals) {
  const backendList = document.getElementById("backend-meal");

  meals.forEach(function (meal) {
    const listItem = document.createElement("li");
    listItem.textContent =
  meal.name + " - " + meal.date + " - Rating: " + meal.rating;
    backendList.appendChild(listItem);
  });
});

  