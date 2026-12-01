const express = require("express");

const { Pool } = require("pg");
const app = express();
const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "food_journal",
  user: "qsy"
});
const meals = [
  { name: "Pasta", date: "2026-12-01", rating: 4 },
  { name: "Soup", date: "2026-11-30", rating: 5 }
];
app.use(express.json());
app.use(express.static("."));
app.get("/meals", async function (request, response) {
  try {
    const result = await pool.query(
  "SELECT id, name, to_char(date, 'YYYY-MM-DD') AS date, restaurant, rating, notes FROM meals"
);
    response.json(result.rows);
  } catch (error) {
    console.error(error);
    response.status(500).send("Could not load meals");
  }
});
app.get("/meals", function (request, response) {
  response.json(meals);
});
app.post("/meals", function (request, response) {
  const meal = request.body;
  meals.push(meal);
  console.log(meal);

  response.status(201).json(meal);
});
app.listen(3000, function () {
  console.log("Server is running on http://localhost:3000");
});