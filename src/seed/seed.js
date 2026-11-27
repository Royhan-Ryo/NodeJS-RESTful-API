require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const Anime = require("../models/anime");
const User = require("../models/User");
const animes = require("./anime.json");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    // Anime: lewati yang judulnya sudah ada (tidak menghapus data apa pun)
    let added = 0;
    for (const a of animes) {
      const res = await Anime.updateOne(
        { title: a.title },
        { $setOnInsert: a },
        { upsert: true, runValidators: true },
      );
      if (res.upsertedCount) added++;
    }
    console.log(
      `Anime: ${added} ditambahkan, ${animes.length - added} sudah ada`,
    );

    // Admin: hanya dibuat kalau ADMIN_EMAIL dan ADMIN_PASSWORD diisi
    const {
      ADMIN_USERNAME = "admin",
      ADMIN_EMAIL,
      ADMIN_PASSWORD,
    } = process.env;
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
      const email = ADMIN_EMAIL.toLowerCase();
      const exists = await User.findOne({ email });
      if (exists) {
        console.log("Admin: sudah ada, dilewati");
      } else {
        await User.create({
          username: ADMIN_USERNAME,
          email,
          password: await bcrypt.hash(ADMIN_PASSWORD, 10),
          role: "admin",
        });
        console.log(`Admin dibuat: ${email}`);
      }
    } else {
      console.log("Admin: dilewati (ADMIN_EMAIL/ADMIN_PASSWORD tidak diisi)");
    }
  } catch (err) {
    console.error("Seed gagal:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
