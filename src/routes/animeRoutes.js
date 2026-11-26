const router = require("express").Router();
const c = require("../controllers/animeController");
const validateAnime = require("../middleware/validateAnime");
const { authenticate, requireRole } = require("../middleware/auth");

const adminOnly = [authenticate, requireRole(["admin"])];

router
  .route("/")
  .get(c.getAnimes)
  .post(adminOnly, validateAnime, c.createAnime);
router
  .route("/:id")
  .get(c.getAnime)
  .put(adminOnly, validateAnime, c.updateAnime)
  .delete(adminOnly, c.deleteAnime);

module.exports = router;
