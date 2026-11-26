const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const isString = (v) => typeof v === "string" && v.trim() !== "";

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" },
  );

exports.register = async (req, res) => {
  const { username, email, password } = req.body;

  // cek tipe string juga mencegah NoSQL injection (misal {"$ne": null})
  if (!isString(username) || !isString(email) || !isString(password)) {
    return res.status(400).json({
      success: false,
      message: "username, email, and password are required",
    });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid email format" });
  }
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    // role sengaja tidak diambil dari body, selalu "user"
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "User registered",
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username or email already taken",
      });
    }
    throw err;
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!isString(email) || !isString(password)) {
    return res.status(400).json({
      success: false,
      message: "email and password are required",
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password",
  );
  const isMatch = user && (await bcrypt.compare(password, user.password));

  if (!isMatch) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }

  res.json({
    success: true,
    message: "Login successful",
    token: generateToken(user),
    data: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
};

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  res.json({ success: true, data: user });
};
