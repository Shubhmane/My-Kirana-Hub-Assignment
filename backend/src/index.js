const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/database");
const { User } = require("./models");
const bcrypt = require("bcryptjs");

const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const storeRoutes = require("./routes/stores");
const ownerRoutes = require("./routes/owner");

const app = express();

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || origin.startsWith("http://localhost")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/owner", ownerRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 5000;

const seedAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ where: { role: "admin" } });
    if (!adminExists) {
      await User.create({
        name: "System Administrator Account",
        email: "admin@storerating.com",
        password: "Admin@1234",
        address: "123 Admin Street, System City, Platform HQ",
        role: "admin",
      });
      console.log(
        "Default admin user created: admin@storerating.com / Admin@1234",
      );
    }
  } catch (err) {
    console.error("Seed error:", err.message);
  }
};

sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log("Database synchronized successfully.");
    await seedAdminUser();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to database:", err);
    process.exit(1);
  });
