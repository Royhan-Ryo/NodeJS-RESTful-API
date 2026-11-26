const mongoose = require("mongoose");

const animeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, unique: true },
    synopsis: { type: String, required: true },
    genres: { type: [String], required: true },
    source: { type: [String], required: true },
    episodes: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["upcoming", "airing", "finished"],
      default: "upcoming",
    },
    releaseYear: { type: Number },
    studio: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Anime", animeSchema);
