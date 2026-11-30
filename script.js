console.log("JavaScript is connected");
const form = document.getElementById("meal-form");

form.addEventListener("submit", function (event) {
  event.preventDefault();
 const mealName = document.getElementById("meal-name").value;
console.log(mealName);
const mealList = document.getElementById("meal-list");
const newMeal = document.createElement("li");

newMeal.textContent = mealName;
mealList.appendChild(newMeal);
});