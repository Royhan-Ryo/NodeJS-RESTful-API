const clean = (obj) => {
  if (Array.isArray(obj)) return obj.map(clean);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const key of Object.keys(obj)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      out[key] = clean(obj[key]);
    }
    return out;
  }
  return obj;
};

module.exports = (req, res, next) => {
  req.body = clean(req.body);
  next();
};
