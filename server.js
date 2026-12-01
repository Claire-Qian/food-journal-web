const express = require("express");

const { Pool } = require("pg");
const app = express();
const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "food_journal",
  user: "qsy"
});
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
app.post("/meals", async function (request, response) {
  const meal = request.body;

  try {
    const result = await pool.query(
      "INSERT INTO meals (name, date, restaurant, rating, notes) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [meal.name, meal.date, meal.restaurant || null, meal.rating || null, meal.notes || null]
    );

    response.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    response.status(500).send("Could not save meal");
  }
});
app.delete("/meals/:id", async function (request, response) {
  try {
    const result = await pool.query(
      "DELETE FROM meals WHERE id = $1 RETURNING *",
      [request.params.id]
    );

    if (result.rowCount === 0) {
      return response.status(404).send("Meal not found");
    }

    response.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    response.status(500).send("Could not delete meal");
  }
});
app.put("/meals/:id", async function (request, response) {
  const meal = request.body;

  try {
    const result = await pool.query(
      "UPDATE meals SET name = $1, date = $2, restaurant = $3, rating = $4, notes = $5 WHERE id = $6 RETURNING *",
      [meal.name, meal.date, meal.restaurant || null, meal.rating || null, meal.notes || null, request.params.id]
    );

    if (result.rowCount === 0) {
      return response.status(404).send("Meal not found");
    }

    response.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    response.status(500).send("Could not update meal");
  }
});
app.listen(3000, function () {
  console.log("Server is running on http://localhost:3000");
});
