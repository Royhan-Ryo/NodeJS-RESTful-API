const Anime = require("../models/anime");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.getAnimes = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const filter = {};
  if (typeof req.query.genre === "string") filter.genres = req.query.genre;
  if (typeof req.query.status === "string") filter.status = req.query.status;
  if (typeof req.query.search === "string") {
    filter.title = { $regex: escapeRegex(req.query.search), $options: "i" };
  }

  const [data, total] = await Promise.all([
    Anime.find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort("-createdAt"),
    Anime.countDocuments(filter),
  ]);

  res.json({ success: true, page, limit, total, data });
};

exports.getAnime = async (req, res) => {
  const anime = await Anime.findById(req.params.id);
  if (!anime)
    return res.status(404).json({ success: false, message: "Anime not found" });
  res.json({ success: true, data: anime });
};

exports.createAnime = async (req, res) => {
  try {
    const anime = await Anime.create(req.body);
    res.status(201).json({ success: true, data: anime });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Anime already exists" });
    }
    throw err;
  }
};

exports.updateAnime = async (req, res) => {
  const anime = await Anime.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!anime)
    return res.status(404).json({ success: false, message: "Anime not found" });
  res.json({ success: true, data: anime });
};

exports.deleteAnime = async (req, res) => {
  const anime = await Anime.findByIdAndDelete(req.params.id);
  if (!anime)
    return res.status(404).json({ success: false, message: "Anime not found" });
  res.json({ success: true, message: "Anime deleted" });
};
