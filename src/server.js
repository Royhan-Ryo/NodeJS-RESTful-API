require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) {
  console.error("Missing required env: MONGODB_URI and JWT_SECRET must be set");
  process.exit(1);
}

connectDB()
  .then(() =>
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`),
    ),
  )
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });
