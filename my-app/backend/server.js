// server.js
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// --------------------
// Multer setup for image uploads
// --------------------
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // folder to save images
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Serve uploaded images statically
app.use("/uploads", express.static("uploads"));

// --------------------
// In-memory user store (for demo; use DB in production)
// --------------------
let users = [];

// --------------------
// SIGN UP
// --------------------
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  users.push({ name, email, password: hashedPassword });
  return res.status(201).json({ message: "User created successfully" });
});

// --------------------
// SIGN IN
// --------------------
app.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  return res.status(200).json({ message: "Login successful", name: user.name });
});

// IMAGE UPLOAD & CROP DETECTION
app.post("/upload-image", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;

  // Simulate crop detection (replace with real AI model later)
  const detectedCrop = {
    name: "Wheat",
    icon: "🌾",
    yield: "3.5 - 4.2 tons/acre",
    growth: "4-6 months",
    price: "$650-750/ton",
  };

  return res.status(200).json({
    message: "Image uploaded and crop detected successfully",
    imageUrl,
    crop: detectedCrop,
  });
});
// --------------------
// In-memory equipment store
// --------------------
let equipmentStore = [];

// ADD EQUIPMENT
app.post("/equipment/add", (req, res) => {
  const { ownerName, equipmentName, type, price, contact } = req.body;

  if (!ownerName || !equipmentName || !type || !price || !contact) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const newEquipment = {
    id: Date.now(), // simple unique ID
    ownerName,
    equipmentName,
    type,
    price,
    contact,
  };

  equipmentStore.push(newEquipment);
  return res.status(201).json({ message: "Equipment added", equipment: newEquipment });
});

// LIST EQUIPMENT
app.get("/equipment/list", (req, res) => {
  return res.status(200).json({ equipment: equipmentStore });
});

// --------------------
// Start server
// --------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
