console.log("JavaScript is connected");
const form = document.getElementById("meal-form");

form.addEventListener("submit", function (event) {
  event.preventDefault();
 const mealName = document.getElementById("meal-name").value;
console.log(mealName);
const mealDate = document.getElementById("meal-date").value;
const mealList = document.getElementById("meal-list");
const newMeal = document.createElement("li");
const restaurant = document.getElementById("restaurant").value;
const rating = document.getElementById("rating").value;
const notes = document.getElementById("notes").value;

newMeal.textContent = mealName + " - " + mealDate + " - " + restaurant + " - Rating: " + rating + " - " + notes;
mealList.appendChild(newMeal);
form.reset();
});