const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/**
 * Tambah watermark "ASC" kecil, transparan, dan elegan (anti-comot) secara lokal tanpa limit AI.
 * Pemakaian:
 *   node scripts/watermark-asc.js <inputFile> [outputFile] [opacityScale]
 * Contoh:
 *   node scripts/watermark-asc.js foto.jpg foto-wm.webp
 *   node scripts/watermark-asc.js foto.jpg foto-wm.jpg 1.2
 */
async function addAscWatermark(inputPath, outputPath, opacityScale = 1.0) {
  const meta = await sharp(inputPath).metadata();
  const width = meta.width || 1000;
  const height = meta.height || 1500;

  const baseDim = Math.min(width, height);
  const fontSize = Math.max(13, Math.round(baseDim * 0.025));
  const stepX = Math.round(fontSize * 7.2);
  const stepY = Math.round(fontSize * 5.4);

  const darkAlpha = Math.min(0.45, +(0.16 * opacityScale).toFixed(3));
  const lightAlpha = Math.min(0.45, +(0.20 * opacityScale).toFixed(3));

  const marks = [];
  let row = 0;
  for (let y = -stepY; y <= height + stepY; y += stepY) {
    const offsetX = row % 2 === 0 ? 0 : Math.round(stepX / 2);
    for (let x = -stepX; x <= width + stepX; x += stepX) {
      const cx = x + offsetX;
      const cy = y;
      // Dual-tone: soft white halo (terlihat di kain hitam/gelap) + soft olive-charcoal core (terlihat di background putih)
      marks.push(
        `<g transform="translate(${cx},${cy}) rotate(-28)">` +
          `<text x="0" y="0" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="600" letter-spacing="${Math.round(fontSize * 0.28)}" fill="rgba(255,255,255,${lightAlpha})" stroke="rgba(255,255,255,${lightAlpha})" stroke-width="0.9">ASC</text>` +
          `<text x="0" y="0" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="600" letter-spacing="${Math.round(fontSize * 0.28)}" fill="rgba(68,78,52,${darkAlpha})">ASC</text>` +
        `</g>`
      );
    }
    row++;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${marks.join('\n    ')}
  </svg>`;

  const ext = path.extname(outputPath).toLowerCase();
  let pipeline = sharp(inputPath).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]);

  if (ext === '.webp') {
    pipeline = pipeline.webp({ quality: 90 });
  } else if (ext === '.png') {
    pipeline = pipeline.png({ compressionLevel: 8 });
  } else {
    pipeline = pipeline.jpeg({ quality: 92, mozjpeg: true });
  }

  await pipeline.toFile(outputPath);
  const stat = fs.statSync(outputPath);
  console.log(`✅ Watermark ASC selesai: ${outputPath} (${width}x${height}, ${(stat.size / 1024).toFixed(1)} KB)`);
}

if (require.main === module) {
  const input = process.argv[2];
  const output = process.argv[3] || input.replace(/(\.[^.]+)$/, '-asc-wm$1');
  const scale = parseFloat(process.argv[4] || '1.0');
  if (!input) {
    console.error('Usage: node scripts/watermark-asc.js <inputFile> [outputFile] [opacityScale]');
    process.exit(1);
  }
  addAscWatermark(input, output, scale).catch((err) => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
}

module.exports = { addAscWatermark };
