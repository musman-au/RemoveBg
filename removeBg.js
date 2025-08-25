const { removeBackground } = require("@imgly/background-removal-node");
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");
const { pathToFileURL } = require("url");

async function downloadImage(url, outputPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download image: ${res.statusText}`);
  const buffer = await res.buffer();
  fs.writeFileSync(outputPath, buffer);
  return outputPath;
}

async function removeImageBackground(inputPath, outputPath = "output.png") {
  try {
    let finalInput = inputPath;

    if (inputPath.startsWith("http")) {
      const tempPath = path.join(__dirname, "uploads", "temp.png");
      await downloadImage(inputPath, tempPath);
      finalInput = tempPath;
    }

    const fileUrl = pathToFileURL(finalInput).href;

    const blob = await removeBackground(fileUrl);
    const buffer = Buffer.from(await blob.arrayBuffer());
    fs.writeFileSync(outputPath, buffer);

    console.log(`Background Successfully Removed`);
    return outputPath;
  } catch (error) {
    console.error("Error in removeImageBackground:", error);
    throw error;
  }
}

module.exports = removeImageBackground;
