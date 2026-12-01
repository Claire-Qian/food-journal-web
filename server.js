const express = require("express");

const { Pool } = require("pg");
const app = express();
const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "food_journal",
  user: "qsy"
});
app.use(express.json({ limit: "8mb" }));
app.use(express.static("."));

// Store image bytes in PostgreSQL so meal photos survive server restarts.
function readImage(dataUrl) {
  if (!dataUrl) return null;
  if (typeof dataUrl !== "string") throw new Error("Invalid image");
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) throw new Error("Choose a JPEG, PNG or WebP image");
  const data = Buffer.from(match[2], "base64");
  if (data.length > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller");
  const isJpeg = data.length >= 3 && data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const isPng = data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP";
  if ((match[1] === "image/jpeg" && !isJpeg) || (match[1] === "image/png" && !isPng) || (match[1] === "image/webp" && !isWebp)) throw new Error("Invalid image file");
  return { data, type: match[1] };
}

app.get("/meals", async function (request, response) {
  try {
    const result = await pool.query(
  "SELECT id, name, to_char(date, 'YYYY-MM-DD') AS date, restaurant, rating, notes, (image_data IS NOT NULL) AS has_image FROM meals"
);
    response.json(result.rows);
  } catch (error) {
    console.error(error);
    response.status(500).send("Could not load meals");
  }
});
app.get("/meals/:id/image", async function (request, response) {
  try {
    const result = await pool.query("SELECT image_data, image_type FROM meals WHERE id = $1", [request.params.id]);
    if (!result.rows[0]?.image_data) return response.sendStatus(404);
    response.set("Cache-Control", "no-store");
    response.type(result.rows[0].image_type).send(result.rows[0].image_data);
  } catch (error) {
    console.error(error);
    response.sendStatus(500);
  }
});
app.post("/meals", async function (request, response) {
  const meal = request.body;

  try {
    let image;
    try { image = readImage(meal.image); } catch (error) { return response.status(400).send(error.message); }
    const result = await pool.query(
      "INSERT INTO meals (name, date, restaurant, rating, notes, image_data, image_type) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, name, date, restaurant, rating, notes",
      [meal.name, meal.date, meal.restaurant || null, meal.rating || null, meal.notes || null, image?.data || null, image?.type || null]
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
    let image;
    try { image = readImage(meal.image); } catch (error) { return response.status(400).send(error.message); }
    const result = await pool.query(
      "UPDATE meals SET name = $1, date = $2, restaurant = $3, rating = $4, notes = $5, image_data = COALESCE($7, image_data), image_type = COALESCE($8, image_type) WHERE id = $6 RETURNING id, name, date, restaurant, rating, notes",
      [meal.name, meal.date, meal.restaurant || null, meal.rating || null, meal.notes || null, request.params.id, image?.data || null, image?.type || null]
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
async function startServer() {
  try {
    await pool.query("ALTER TABLE meals ADD COLUMN IF NOT EXISTS image_data BYTEA, ADD COLUMN IF NOT EXISTS image_type TEXT");
    const port = process.env.PORT || 3000;
    app.listen(port, function () {
      console.log("Server is running on http://localhost:" + port);
    });
  } catch (error) {
    console.error("Could not prepare the database:", error.message);
    await pool.end();
    process.exitCode = 1;
  }
}
startServer();
