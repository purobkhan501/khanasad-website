import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const galleryDir = path.join(root, "public/images/gallery");
const imagesDir = path.join(root, "public/images");
mkdirSync(galleryDir, { recursive: true });

const sources: { input: string; output: string; width: number }[] = [
  { input: "desk.jpg", output: "desk.webp", width: 1400 },
  { input: "library2.jpg", output: "library.webp", width: 1280 },
  { input: "rain-window.jpg", output: "monsoon.webp", width: 1349 },
  { input: "padma-boat.jpg", output: "river.webp", width: 1280 },
  { input: "open-book.jpg", output: "open-book.webp", width: 1280 },
  { input: "arch.jpg", output: "arches.webp", width: 1200 },
  { input: "old-dhaka.jpg", output: "old-dhaka.webp", width: 1200 },
];

async function processPhotos() {
  for (const item of sources) {
    const inputPath = path.join(galleryDir, item.input);
    const outputPath = path.join(galleryDir, item.output);
    await sharp(inputPath)
      .rotate()
      .resize({ width: item.width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(outputPath);
    console.log(`photo → ${item.output}`);
  }
}

async function makePaperTexture() {
  const width = 1600;
  const height = 2000;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" seed="11" stitchTiles="stitch" result="noise"/>
        <feColorMatrix in="noise" type="saturate" values="0"/>
      </filter>
      <radialGradient id="warm" cx="28%" cy="16%" r="90%">
        <stop offset="0%" stop-color="#fbf7ee"/>
        <stop offset="52%" stop-color="#f2ebdc"/>
        <stop offset="100%" stop-color="#e6dac5"/>
      </radialGradient>
      <linearGradient id="shadow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6b5b43" stop-opacity="0.10"/>
        <stop offset="45%" stop-color="#6b5b43" stop-opacity="0"/>
        <stop offset="100%" stop-color="#3a3022" stop-opacity="0.08"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#warm)"/>
    <rect width="100%" height="100%" filter="url(#grain)" opacity="0.085"/>
    <rect width="100%" height="100%" fill="url(#shadow)"/>
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(path.join(imagesDir, "paper.webp"));
  console.log("art → paper.webp");
}

async function makePortraitPlaceholder() {
  const width = 1200;
  const height = 1500;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <filter id="grain2" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="4" stitchTiles="stitch" result="n"/>
        <feColorMatrix in="n" type="saturate" values="0"/>
      </filter>
      <radialGradient id="bg2" cx="50%" cy="35%" r="80%">
        <stop offset="0%" stop-color="#f7f1e5"/>
        <stop offset="100%" stop-color="#e4d7c0"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="#d9ccb6"/>
    <rect x="34" y="34" width="${width - 68}" height="${height - 68}" fill="url(#bg2)" stroke="#c4b298" stroke-width="1"/>
    <rect x="52" y="52" width="${width - 104}" height="${height - 104}" fill="none" stroke="#6e2b2f" stroke-opacity="0.35" stroke-width="1"/>
    <rect width="100%" height="100%" filter="url(#grain2)" opacity="0.075"/>

    <g opacity="0.92">
      <circle cx="600" cy="640" r="150" fill="none" stroke="#55604a" stroke-opacity="0.35" stroke-width="1.4"/>
      <circle cx="600" cy="640" r="166" fill="none" stroke="#55604a" stroke-opacity="0.16" stroke-width="1"/>
      <path d="M600 545 C646 590 660 640 660 674 C660 726 632 756 600 778 C568 756 540 726 540 674 C540 640 554 590 600 545 Z"
            fill="none" stroke="#6e2b2f" stroke-opacity="0.55" stroke-width="2"/>
      <line x1="600" y1="585" x2="600" y2="742" stroke="#6e2b2f" stroke-opacity="0.45" stroke-width="1.4"/>
      <circle cx="600" cy="640" r="13" fill="none" stroke="#6e2b2f" stroke-opacity="0.45" stroke-width="1.4"/>
    </g>

    <line x1="120" y1="1010" x2="1080" y2="1010" stroke="#8a7b63" stroke-opacity="0.35" stroke-width="1"/>
    <text x="600" y="1090" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
          font-size="31" letter-spacing="8" fill="#55604a">PORTRAIT</text>
    <text x="600" y="1142" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
          font-size="17" letter-spacing="4" fill="#7c715f">AWAITING VERIFICATION</text>
    <line x1="120" y1="1195" x2="1080" y2="1195" stroke="#8a7b63" stroke-opacity="0.25" stroke-width="1"/>
    <text x="600" y="1320" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
          font-size="19" fill="#7c715f">AZIZUR RAHMAN KHAN ASAD</text>
    <text x="600" y="1362" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
          font-size="13" letter-spacing="3" fill="#8f836e">LITERARY ARCHIVE · 2026</text>
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(path.join(imagesDir, "portrait-placeholder.webp"));
  console.log("art → portrait-placeholder.webp");
}

async function makeOpenGraph() {
  const width = 1200;
  const height = 630;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <filter id="grain3" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="8" stitchTiles="stitch" result="n"/>
        <feColorMatrix in="n" type="saturate" values="0"/>
      </filter>
      <radialGradient id="ogbg" cx="22%" cy="18%" r="95%">
        <stop offset="0%" stop-color="#faf5ea"/>
        <stop offset="60%" stop-color="#f1e9d8"/>
        <stop offset="100%" stop-color="#e5d8c1"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#ogbg)"/>
    <rect width="100%" height="100%" filter="url(#grain3)" opacity="0.08"/>
    <rect x="64" y="64" width="2" height="${height - 128}" fill="#6e2b2f" opacity="0.7"/>
    <text x="112" y="138" font-family="Georgia, 'Times New Roman', serif" font-size="16"
          letter-spacing="6" fill="#55604a">THE OFFICIAL LITERARY ARCHIVE</text>
    <text x="112" y="260" font-family="Georgia, 'Times New Roman', serif" font-size="72" fill="#1b1a16">Azizur Rahman</text>
    <text x="112" y="342" font-family="Georgia, 'Times New Roman', serif" font-size="72" fill="#1b1a16">Khan Asad</text>
    <text x="114" y="408" font-family="Georgia, 'Times New Roman', serif" font-size="22"
          letter-spacing="3" fill="#55604a">WRITER · ESSAYIST · THINKER</text>
    <line x1="112" y1="472" x2="1088" y2="472" stroke="#8a7b63" stroke-opacity="0.4" stroke-width="1"/>
    <text x="112" y="524" font-family="Georgia, 'Times New Roman', serif" font-size="17"
          letter-spacing="1" fill="#6f6555">Essays · Literature · History · Philosophy</text>
    <g transform="translate(1000, 508)">
      <circle cx="0" cy="0" r="42" fill="none" stroke="#6e2b2f" stroke-opacity="0.5" stroke-width="1.4"/>
      <path d="M0 -28 C22 -8 26 10 26 22 C26 34 15 42 0 48 C-15 42 -26 34 -26 22 C-26 10 -22 -8 0 -28 Z"
            fill="none" stroke="#6e2b2f" stroke-opacity="0.7" stroke-width="1.4"/>
      <line x1="0" y1="-10" x2="0" y2="32" stroke="#6e2b2f" stroke-opacity="0.6" stroke-width="1.2"/>
    </g>
  </svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(imagesDir, "og-default.png"));
  console.log("art → og-default.png");
}

async function clean() {
  const keep = new Set(["desk.webp", "library.webp", "monsoon.webp", "river.webp", "open-book.webp", "arches.webp", "old-dhaka.webp"]);
  const fs = await import("node:fs/promises");
  for (const file of await fs.readdir(galleryDir)) {
    if (!keep.has(file)) {
      rmSync(path.join(galleryDir, file));
      console.log(`removed → ${file}`);
    }
  }
}

async function main() {
  await processPhotos();
  await makePaperTexture();
  await makePortraitPlaceholder();
  await makeOpenGraph();
  await clean();
  console.log("✓ assets ready");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
