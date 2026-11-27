const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const { apiLimiter, authLimiter } = require("./middleware/rateLimit");
const noSqlSanitize = require("./middleware/noSqlSanitize");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(noSqlSanitize);
app.use("/api", apiLimiter);

app.use("/api/auth/login", authLimiter);
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/anime", require("./routes/animeRoutes"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
