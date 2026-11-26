const Joi = require("joi");

const animeSchema = Joi.object({
  title: Joi.string().trim().min(1).required(),
  synopsis: Joi.string().required(),
  genres: Joi.array().items(Joi.string()).min(1).required(),
  source: Joi.array().items(Joi.string()).min(1).required(),
  episodes: Joi.number().integer().min(0),
  status: Joi.string().valid("upcoming", "airing", "finished"),
  releaseYear: Joi.number().integer().min(1900).max(2100),
  studio: Joi.string(),
});

const validateAnime = (req, res, next) => {
  const { error, value } = animeSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: error.details.map((d) => d.message),
    });
  }
  req.body = value;
  next();
};

module.exports = validateAnime;
