require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db")
  .then(() =>
    app.listen(process.env.PORT || 3000, () => console.log("Server running")),
  )
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });

connectDB().then(() => {
  app.listen(process.env.PORT, () =>
    console.log(`Server running on http://localhost:${process.env.PORT}`),
  );
});
