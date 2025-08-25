const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const removeImageBackground = require("./removeBg");

const app = express();
app.use(express.static("public"));
app.use(express.json());

// Multer setup
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, "input" + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

app.post("/remove-bg", upload.single("image"), async (req, res) => {
  try {
    const { url } = req.body;
    let inputPath;

    if (url) {
      inputPath = url;
    } else if (req.file) {
      inputPath = req.file.path;
    } else {
      return res.status(400).json({ error: "No image provided" });
    }

    const outputPath = `uploads/output.png`;

    // Call background remover
    await removeImageBackground(inputPath, outputPath);

    // Send file as blob response instead of base64
    res.sendFile(path.resolve(outputPath));
  } catch (err) {
    console.error("Backend Error:", err);
    res.status(500).json({ error: "Error removing background" });
  }
});

module.exports = app;
