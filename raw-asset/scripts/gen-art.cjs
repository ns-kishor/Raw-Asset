// Procedural product artwork for Raw Asset — deterministic, premium, no external assets.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "prisma/catalog.json"), "utf8"));
const productsDir = path.join(root, "public/products");
const collectionsDir = path.join(root, "public/collections");
fs.mkdirSync(productsDir, { recursive: true });
fs.mkdirSync(collectionsDir, { recursive: true });

function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function hash(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function wrapTitle(title, maxChars = 19) {
  const words = title.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function wrapText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const grain = `
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.055"/></feComponentTransfer>
  </filter>`;

function cover(product, category) {
  const accent = category.accent;
  const seed = hash(product.slug);
  const variant = seed % 6;
  const titleLines = wrapTitle(product.name);
  const titleSize = titleLines.length > 2 ? 66 : titleLines.some((l) => l.length > 15) ? 70 : 82;
  const titleBlock = titleLines
    .map(
      (line, index) =>
        `<tspan x="76" y="${262 + index * (titleSize + 10)}">${escapeXml(line)}</tspan>`,
    )
    .join("");

  let art = "";
  if (variant === 0) {
    art = `
      <circle cx="905" cy="390" r="235" fill="none" stroke="${accent}" stroke-width="2.5" opacity="0.75"/>
      <circle cx="905" cy="390" r="165" fill="${accent}" opacity="0.14"/>
      <path d="M905 225 A165 165 0 0 1 1070 390 L905 390 Z" fill="${accent}" opacity="0.55"/>
      <circle cx="1130" cy="180" r="14" fill="#0A0A0A"/>
      <circle cx="710" cy="640" r="7" fill="#0A0A0A" opacity="0.5"/>`;
  } else if (variant === 1) {
    art = `
      <g opacity="0.9">
        <rect x="760" y="150" width="90" height="420" rx="45" fill="${accent}" opacity="0.16"/>
        <rect x="880" y="230" width="90" height="420" rx="45" fill="${accent}" opacity="0.42"/>
        <rect x="1000" y="90" width="90" height="460" rx="45" fill="${accent}"/>
        <rect x="1120" y="330" width="90" height="260" rx="45" fill="#0A0A0A" opacity="0.9"/>
      </g>`;
  } else if (variant === 2) {
    art = `
      <g transform="rotate(45 940 380)">
        <rect x="790" y="230" width="300" height="300" rx="40" fill="${accent}" opacity="0.13"/>
        <rect x="845" y="285" width="190" height="190" rx="24" fill="${accent}" opacity="0.38"/>
        <circle cx="940" cy="380" r="52" fill="#0A0A0A"/>
      </g>
      <circle cx="660" cy="660" r="12" fill="${accent}"/>
      <path d="M690 170 L790 170" stroke="#0A0A0A" stroke-width="3" stroke-linecap="round"/>`;
  } else if (variant === 3) {
    art = `
      <g fill="none" stroke="${accent}" stroke-width="3">
        <path d="M760 660 A260 260 0 0 1 1020 400" opacity="0.55"/>
        <path d="M800 660 A220 220 0 0 1 1020 440" opacity="0.8"/>
        <path d="M840 660 A180 180 0 0 1 1020 480" opacity="1"/>
      </g>
      <circle cx="1020" cy="400" r="96" fill="${accent}" opacity="0.2"/>
      <rect x="700" y="150" width="150" height="8" rx="4" fill="#0A0A0A" opacity="0.7"/>`;
  } else if (variant === 4) {
    art = `
      <g transform="rotate(-24 940 400)" opacity="0.85">
        <rect x="760" y="210" width="380" height="14" rx="7" fill="${accent}"/>
        <rect x="720" y="270" width="380" height="14" rx="7" fill="${accent}" opacity="0.55"/>
        <rect x="800" y="330" width="380" height="14" rx="7" fill="#0A0A0A"/>
        <rect x="840" y="390" width="380" height="14" rx="7" fill="${accent}" opacity="0.3"/>
        <rect x="780" y="450" width="380" height="14" rx="7" fill="${accent}"/>
      </g>
      <circle cx="710" cy="170" r="9" fill="#0A0A0A"/>`;
  } else {
    art = `
      <rect x="800" y="150" width="240" height="240" rx="30" fill="${accent}" opacity="0.18"/>
      <rect x="900" y="260" width="240" height="240" rx="30" fill="${accent}" opacity="0.5"/>
      <rect x="1000" y="370" width="180" height="180" rx="26" fill="#0A0A0A" opacity="0.85"/>
      <circle cx="720" cy="620" r="46" fill="${accent}" opacity="0.35"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>${grain}
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#0A0A0A" stroke-width="1" opacity="0.055"/>
    </pattern>
  </defs>
  <rect width="1200" height="900" fill="#F5F1E8"/>
  <rect width="1200" height="900" fill="url(#grid)"/>
  ${art}
  <rect width="1200" height="900" filter="url(#grain)" opacity="0.5"/>
  <g font-family="Inter, 'Helvetica Neue', Arial, sans-serif">
    <text x="76" y="168" font-size="15" font-weight="600" letter-spacing="4.5" fill="#0A0A0A" opacity="0.55">RAW ASSET · ${escapeXml(category.name.toUpperCase())}</text>
    <text font-size="${titleSize}" font-weight="600" letter-spacing="-2.5" fill="#0A0A0A">${titleBlock}</text>
    <text x="76" y="${262 + titleLines.length * (titleSize + 10) + 26}" font-size="19" fill="#0A0A0A" opacity="0.55" letter-spacing="0.2">${escapeXml(product.tagline)}</text>
    <line x1="76" y1="790" x2="1124" y2="790" stroke="#0A0A0A" stroke-width="1.5" opacity="0.15"/>
    <text x="76" y="830" font-size="14" font-weight="600" letter-spacing="2.2" fill="#0A0A0A" opacity="0.6">INSTANT DOWNLOAD · ${escapeXml(product.formats.toUpperCase())}</text>
    <text x="1124" y="830" text-anchor="end" font-size="14" fill="#0A0A0A" opacity="0.45" letter-spacing="1.5">${escapeXml(product.productType.toUpperCase())}</text>
  </g>
</svg>`;
}

function detailScreen(category, variant) {
  const accent = category.accent;
  const isA = variant === "a";
  const bars = isA
    ? [0.35, 0.6, 0.45, 0.78, 0.55, 0.9, 0.65]
    : [0.7, 0.45, 0.8, 0.5, 0.9, 0.6, 0.75];
  const cards = isA ? 3 : 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>${grain}</defs>
  <rect width="1200" height="900" fill="#F8F8F6"/>
  <g>
    <rect x="60" y="60" width="1080" height="780" rx="20" fill="#FFFFFF" stroke="#0A0A0A" stroke-opacity="0.09"/>
    <rect x="60" y="60" width="1080" height="56" rx="20" fill="#F5F1E8"/>
    <rect x="60" y="96" width="1080" height="20" fill="#F5F1E8"/>
    <circle cx="88" cy="88" r="6" fill="#0A0A0A" opacity="0.18"/>
    <circle cx="110" cy="88" r="6" fill="#0A0A0A" opacity="0.18"/>
    <circle cx="132" cy="88" r="6" fill="#0A0A0A" opacity="0.18"/>
    <rect x="160" y="78" width="220" height="20" rx="10" fill="#0A0A0A" opacity="0.06"/>
    ${isA ? `
    <rect x="60" y="116" width="220" height="724" fill="#FBFAF7"/>
    <rect x="92" y="150" width="150" height="14" rx="7" fill="#0A0A0A" opacity="0.75"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="92" y="${200 + i * 46}" width="${150 - (i % 2) * 30}" height="12" rx="6" fill="#0A0A0A" opacity="${i === 0 ? 0.55 : 0.16}"/>`).join("")}
    <g transform="translate(320 160)">
      ${[0, 1, 2].map((i) => `
        <g transform="translate(${i * 262} 0)">
          <rect width="236" height="128" rx="16" fill="#F8F8F6" stroke="#0A0A0A" stroke-opacity="0.06"/>
          <rect x="20" y="22" width="90" height="10" rx="5" fill="#0A0A0A" opacity="0.25"/>
          <rect x="20" y="48" width="120" height="22" rx="8" fill="${accent}" opacity="0.85"/>
          <rect x="20" y="90" width="80" height="9" rx="4" fill="#0A0A0A" opacity="0.15"/>
        </g>`).join("")}
      <g transform="translate(0 168)">
        <rect width="760" height="420" rx="16" fill="#F8F8F6" stroke="#0A0A0A" stroke-opacity="0.06"/>
        ${bars.map((h, i) => `<rect x="${50 + i * 96}" y="${340 - h * 250}" width="56" height="${h * 250}" rx="8" fill="${i % 3 === 1 ? accent : "#0A0A0A"}" opacity="${i % 3 === 1 ? 0.8 : 0.14}"/>`).join("")}
        <line x1="40" y1="340" x2="720" y2="340" stroke="#0A0A0A" stroke-opacity="0.08"/>
      </g>
    </g>` : `
    <g transform="translate(120 150)">
      ${Array.from({ length: cards }).map((_, i) => {
        const x = (i % 3) * 250;
        const y = Math.floor(i / 3) * 230;
        return `<g transform="translate(${x} ${y})">
          <rect width="226" height="206" rx="16" fill="#F8F8F6" stroke="#0A0A0A" stroke-opacity="0.06"/>
          <rect x="16" y="16" width="194" height="98" rx="10" fill="${accent}" opacity="${0.16 + (i % 3) * 0.14}"/>
          <rect x="16" y="130" width="140" height="12" rx="6" fill="#0A0A0A" opacity="0.6"/>
          <rect x="16" y="154" width="180" height="9" rx="4" fill="#0A0A0A" opacity="0.16"/>
          <rect x="16" y="176" width="72" height="18" rx="9" fill="#0A0A0A" opacity="0.85"/>
        </g>`;
      }).join("")}
    </g>`}
  </g>
  <rect width="1200" height="900" filter="url(#grain)" opacity="0.4"/>
</svg>`;
}

function collectionCover(collection, categories) {
  const accents = collection.productSlugs.map((slug) => {
    const product = catalog.products.find((p) => p.slug === slug);
    const cat = categories.find((c) => c.slug === product?.categorySlug);
    return cat?.accent ?? "#B08968";
  });
  const lines = wrapTitle(collection.name, 16);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>${grain}</defs>
  <rect width="1200" height="675" fill="#F5F1E8"/>
  <g opacity="0.95">
    <rect x="760" y="90" width="340" height="240" rx="22" fill="${accents[0] ?? "#0A0A0A"}" opacity="0.18"/>
    <rect x="860" y="210" width="300" height="240" rx="22" fill="${accents[1] ?? "#0A0A0A"}" opacity="0.35"/>
    <rect x="940" y="330" width="260" height="240" rx="22" fill="${accents[2] ?? "#0A0A0A"}" opacity="0.6"/>
    <circle cx="800" cy="560" r="42" fill="${accents[3] ?? accents[0] ?? "#0A0A0A"}" opacity="0.45"/>
  </g>
  <rect width="1200" height="675" filter="url(#grain)" opacity="0.45"/>
  <g font-family="Inter, 'Helvetica Neue', Arial, sans-serif">
    <text x="80" y="150" font-size="14" font-weight="600" letter-spacing="4" fill="#0A0A0A" opacity="0.5">CURATED COLLECTION · ${collection.productSlugs.length} ASSETS</text>
    ${lines.map((line, i) => `<text x="80" y="${230 + i * 74}" font-size="56" font-weight="600" letter-spacing="-1.8" fill="#0A0A0A">${escapeXml(line)}</text>`).join("")}
    ${wrapText(collection.description, 62).slice(0, 2).map((line, i) => `<text x="80" y="${230 + lines.length * 74 + 18 + i * 26}" font-size="17" fill="#0A0A0A" opacity="0.55">${escapeXml(line)}</text>`).join("")}
  </g>
</svg>`;
}

const categories = catalog.categories;
for (const product of catalog.products) {
  const category = categories.find((c) => c.slug === product.categorySlug);
  fs.writeFileSync(path.join(productsDir, `${product.slug}.svg`), cover(product, category));
}

for (const category of categories) {
  fs.writeFileSync(path.join(productsDir, `${category.slug}-a.svg`), detailScreen(category, "a"));
  fs.writeFileSync(path.join(productsDir, `${category.slug}-b.svg`), detailScreen(category, "b"));
}

for (const collection of catalog.collections) {
  fs.writeFileSync(path.join(collectionsDir, `${collection.slug}.svg`), collectionCover(collection, categories));
}

fs.writeFileSync(
  path.join(productsDir, "placeholder.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <rect width="1200" height="900" fill="#F5F1E8"/>
  <circle cx="600" cy="400" r="140" fill="none" stroke="#0A0A0A" stroke-opacity="0.12" stroke-width="2"/>
  <rect x="560" y="360" width="80" height="80" rx="16" fill="#0A0A0A" opacity="0.06"/>
  <text x="600" y="610" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" letter-spacing="3" fill="#0A0A0A" opacity="0.35">PREVIEW COMING SOON</text>
</svg>`,
);

console.log(`Generated ${catalog.products.length} covers, ${categories.length * 2} detail screens, ${catalog.collections.length} collection covers.`);
