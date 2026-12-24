import "dotenv/config";
import app from "./app.js";
import { pool } from "./config/db.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});

pool
  .query("SELECT NOW()")
  .then((res) => console.log("Database connected:", res.rows[0].now))
  .catch((err) => console.error("Database connection error:", err.message));
