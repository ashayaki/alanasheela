const sharp = require('sharp');
const path = require('path');

async function main() {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error('Usage: node scripts/save-clean-webp.js <inputPath> <outputPath>');
    process.exit(1);
  }
  const absOut = path.resolve(outputPath);
  const info = await sharp(inputPath).webp({ quality: 86 }).toFile(absOut);
  console.log(`✅ Clean WebP selesai: ${absOut} (${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
