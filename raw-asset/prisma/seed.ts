import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import catalog from "./catalog.json";

const db = new PrismaClient();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PRIVATE_ROOT = process.env.PRIVATE_STORAGE_ROOT
  ? path.isAbsolute(process.env.PRIVATE_STORAGE_ROOT)
    ? process.env.PRIVATE_STORAGE_ROOT
    : path.resolve(ROOT, process.env.PRIVATE_STORAGE_ROOT)
  : path.join(ROOT, ".data/private");

type CatalogProduct = (typeof catalog.products)[number];
type Category = (typeof catalog.categories)[number];

const LICENSES = [
  {
    code: "PERSONAL",
    name: "Personal License",
    shortName: "Personal",
    description:
      "Use in unlimited personal and non-commercial projects. No client work, no resale, no redistribution.",
    commercialUse: false,
    resaleAllowed: false,
    displayOrder: 0,
  },
  {
    code: "COMMERCIAL",
    name: "Commercial License",
    shortName: "Commercial",
    description:
      "Use in unlimited commercial projects, including client work. Up to 5 team seats. No resale of the asset itself.",
    commercialUse: true,
    resaleAllowed: false,
    displayOrder: 1,
  },
  {
    code: "EXTENDED",
    name: "Extended License",
    shortName: "Extended",
    description:
      "Commercial use for unlimited projects and up to 25 seats, including paid products where the asset is a core value.",
    commercialUse: true,
    resaleAllowed: true,
    displayOrder: 2,
  },
];

// ── minimal ZIP writer (stored, no compression) ──────────────

function crc32(buffer: Buffer): number {
  const fn = (zlib as unknown as { crc32?: (buf: Buffer) => number }).crc32;
  if (fn) return fn(buffer) >>> 0;
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZip(entries: { name: string; data: Buffer }[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const crc = crc32(entry.data);
    const size = entry.data.length;

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(size, 18);
    local.writeUInt32LE(size, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(size, 20);
    central.writeUInt32LE(size, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);

    localParts.push(local, nameBuf, entry.data);
    centralParts.push(central, nameBuf);
    offset += 30 + nameBuf.length + size;
  }

  const centralBuffer = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuffer.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuffer, end]);
}

function paddedContent(product: CatalogProduct): string {
  const lines: string[] = [];
  const blocks = ["layout", "components", "guidelines", "assets", "source"];
  let i = 0;
  while (lines.join("\n").length < 170_000) {
    const block = blocks[i % blocks.length];
    lines.push(
      `${product.name} — ${block} reference ${String(i + 1).padStart(4, "0")}`,
      "This file is part of the Raw Asset demo delivery. In a production download it would contain",
      `the full ${product.formats} package, documentation and source assets.`,
      "",
    );
    i += 1;
  }
  return lines.join("\n");
}

function productFiles(product: CatalogProduct) {
  const coverSvg = fs.readFileSync(path.join(ROOT, "public/products", `${product.slug}.svg`));
  const readme = `# ${product.name}\n\n${product.tagline}\n\nVersion: ${product.versionNotes ? "1.0" : "1.0"}\n\nIncluded:\n${(product.included as string[]).map((item) => `- ${item}`).join("\n")}\n\nRequirements: ${product.requirements}\n\nLicense: Personal / Commercial / Extended (see license terms).\n\n© Raw Asset. This is a sandbox deliverable file for demonstration.\n`;
  return buildZip([
    { name: `${product.slug}/README.md`, data: Buffer.from(readme, "utf8") },
    { name: `${product.slug}/cover.svg`, data: coverSvg },
    { name: `${product.slug}/source/pack.txt`, data: Buffer.from(paddedContent(product), "utf8") },
  ]);
}

async function main() {
  console.log("Seeding Raw Asset…");

  // Clean slate (development seed only)
  await Promise.all([
    db.review.deleteMany(),
    db.downloadLog.deleteMany(),
    db.payment.deleteMany(),
    db.orderItem.deleteMany(),
    db.order.deleteMany(),
    db.cartItem.deleteMany(),
    db.cart.deleteMany(),
    db.wishlistItem.deleteMany(),
    db.wishlist.deleteMany(),
    db.collectionProduct.deleteMany(),
    db.collection.deleteMany(),
    db.productLicense.deleteMany(),
    db.productTagLink.deleteMany(),
    db.productTag.deleteMany(),
    db.productFile.deleteMany(),
    db.productVersion.deleteMany(),
    db.productImage.deleteMany(),
    db.product.deleteMany(),
    db.subcategory.deleteMany(),
    db.category.deleteMany(),
    db.license.deleteMany(),
    db.session.deleteMany(),
    db.emailVerificationToken.deleteMany(),
    db.passwordResetToken.deleteMany(),
    db.userProfile.deleteMany(),
    db.user.deleteMany(),
    db.siteSetting.deleteMany(),
    db.contactMessage.deleteMany(),
  ]);

  fs.rmSync(PRIVATE_ROOT, { recursive: true, force: true });
  fs.mkdirSync(PRIVATE_ROOT, { recursive: true });

  // Licenses
  const licenseMap = new Map<string, string>();
  for (const license of LICENSES) {
    const row = await db.license.create({ data: license });
    licenseMap.set(license.code, row.id);
  }

  // Categories + subcategories
  const categoryMap = new Map<string, { id: string; subcategories: Map<string, string> }>();
  for (const category of catalog.categories) {
    const created = await db.category.create({
      data: {
        slug: category.slug,
        name: category.name,
        description: category.description,
        iconName: category.iconName,
        displayOrder: catalog.categories.indexOf(category),
      },
    });
    const subMap = new Map<string, string>();
    for (const sub of category.subcategories) {
      const subRow = await db.subcategory.create({
        data: {
          categoryId: created.id,
          slug: sub.slug,
          name: sub.name,
          displayOrder: category.subcategories.indexOf(sub),
        },
      });
      subMap.set(sub.slug, subRow.id);
    }
    categoryMap.set(category.slug, { id: created.id, subcategories: subMap });
  }

  // Tags
  const tagMap = new Map<string, string>();
  for (const product of catalog.products) {
    for (const tag of product.tags) {
      if (!tagMap.has(tag)) {
        const row = await db.productTag.create({
          data: { slug: tag.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: tag },
        });
        tagMap.set(tag, row.id);
      }
    }
  }

  // Products
  const productMap = new Map<string, { id: string; slug: string; price: number; name: string }>();
  let counter = 0;
  for (const product of catalog.products) {
    const category = categoryMap.get(product.categorySlug)!;
    const subcategoryId = category.subcategories.get(product.subcategorySlug)!;
    const publishedAt = new Date(Date.now() - product.publishedDaysAgo * 24 * 60 * 60 * 1000);

    const created = await db.product.create({
      data: {
        slug: product.slug,
        name: product.name,
        tagline: product.tagline,
        description: product.description,
        categoryId: category.id,
        subcategoryId,
        status: "PUBLISHED",
        productType: product.productType,
        formats: product.formats,
        software: product.software,
        features: JSON.stringify(product.features),
        included: JSON.stringify(product.included),
        requirements: product.requirements,
        price: product.price * 100,
        originalPrice: product.originalPrice ? product.originalPrice * 100 : null,
        salesCount: product.salesCount,
        isFeatured: product.isFeatured ?? false,
        versionLabel: "1.0",
        publishedAt,
        createdAt: new Date(publishedAt.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    await db.productImage.createMany({
      data: [
        {
          productId: created.id,
          url: `/products/${product.slug}.svg`,
          alt: `${product.name} cover artwork`,
          displayOrder: 0,
          isPrimary: true,
        },
        {
          productId: created.id,
          url: `/products/${product.categorySlug}-a.svg`,
          alt: `${product.name} preview — dashboard layout`,
          displayOrder: 1,
          isPrimary: false,
        },
        {
          productId: created.id,
          url: `/products/${product.categorySlug}-b.svg`,
          alt: `${product.name} preview — component grid`,
          displayOrder: 2,
          isPrimary: false,
        },
      ],
    });

    const version = await db.productVersion.create({
      data: {
        productId: created.id,
        label: "1.0",
        notes: product.versionNotes ?? "Initial release.",
        releasedAt: publishedAt,
      },
    });

    const zipBuffer = productFiles(product);
    const relativeDir = path.join(product.slug, "v1-0");
    fs.mkdirSync(path.join(PRIVATE_ROOT, relativeDir), { recursive: true });
    const fileName = `${product.slug}-v1-0.zip`;
    fs.writeFileSync(path.join(PRIVATE_ROOT, relativeDir, fileName), zipBuffer);

    await db.productFile.create({
      data: {
        productId: created.id,
        versionId: version.id,
        storageKey: path.join(relativeDir, fileName),
        fileName,
        format: "ZIP",
        mimeType: "application/zip",
        sizeBytes: zipBuffer.length,
        checksum: crypto.createHash("sha256").update(zipBuffer).digest("hex"),
      },
    });

    for (const [code, licenseId] of licenseMap) {
      const base = product.price * 100;
      const price =
        code === "PERSONAL" ? base : code === "COMMERCIAL" ? Math.round(base * 2) : Math.round(base * 3.5);
      await db.productLicense.create({
        data: { productId: created.id, licenseId, price, isDefault: code === "PERSONAL" },
      });
    }

    await db.productTagLink.createMany({
      data: product.tags.map((tag) => ({ productId: created.id, tagId: tagMap.get(tag)! })),
    });

    productMap.set(product.slug, { id: created.id, slug: product.slug, price: product.price * 100, name: product.name });
    counter += 1;
  }
  console.log(`Created ${counter} products with private files.`);

  // Collections
  for (const collection of catalog.collections) {
    const created = await db.collection.create({
      data: {
        slug: collection.slug,
        name: collection.name,
        description: collection.description,
        coverUrl: `/collections/${collection.slug}.svg`,
        displayOrder: catalog.collections.indexOf(collection),
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    });
    let order = 0;
    for (const slug of collection.productSlugs) {
      const product = productMap.get(slug);
      if (!product) continue;
      await db.collectionProduct.create({
        data: { collectionId: created.id, productId: product.id, displayOrder: order },
      });
      order += 1;
    }
  }

  // Users
  const demoPassword = await bcrypt.hash("Demo@1234", 12);
  const demo = await db.user.create({
    data: {
      email: "demo@rawasset.com",
      name: "Alex Rivera",
      passwordHash: demoPassword,
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          company: "Northwind Studio",
          jobTitle: "Product Designer",
          bio: "Building calm, useful interfaces. Always hunting for flexible UI kits.",
          website: "https://northwind.studio",
        },
      },
    },
  });

  const reviewerPassword = await bcrypt.hash("Reviewer@1234", 12);
  const reviewers = await Promise.all(
    [
      { name: "Priya Shah", email: "priya@example.com", company: "Fieldnote" },
      { name: "Marcus Lee", email: "marcus@example.com", company: "Ledger & Co" },
      { name: "Sofia Rossi", email: "sofia@example.com", company: "Studio Otto" },
      { name: "Daniel Okafor", email: "daniel@example.com", company: "Playbook Labs" },
    ].map(
      (person) =>
        db.user.create({
          data: {
            email: person.email,
            name: person.name,
            passwordHash: reviewerPassword,
            emailVerifiedAt: new Date(),
            profile: { create: { company: person.company } },
            wishlist: { create: {} },
          },
        }),
    ),
  );

  // Orders helper
  type OrderInput = {
    user: { id: string; email: string; name: string };
    number: string;
    items: { slug: string; license: string }[];
    status: "PAID" | "FAILED" | "PENDING";
    daysAgo: number;
  };

  let orderNumberSeq = 1000;
  async function createOrder(input: OrderInput) {
    const rows = [];
    let subtotal = 0;
    let discount = 0;
    const itemsData: {
      productId: string;
      productName: string;
      licenseId: string;
      licenseName: string;
      unitPrice: number;
      price: number;
    }[] = [];

    for (const item of input.items) {
      const product = productMap.get(item.slug);
      if (!product) continue;
      const productRow = await db.product.findUnique({
        where: { id: product.id },
        include: { licenses: { include: { license: true } } },
      });
      if (!productRow) continue;
      const chosen = productRow.licenses.find((entry) => entry.license.code === item.license) ?? productRow.licenses[0];
      const price = chosen.price;
      const original = productRow.originalPrice ?? price;
      itemsData.push({
        productId: productRow.id,
        productName: productRow.name,
        licenseId: chosen.licenseId,
        licenseName: chosen.license.name,
        unitPrice: price,
        price,
      });
      subtotal += original;
      discount += original - price;
    }

    const total = itemsData.reduce((sum, item) => sum + item.price, 0);
    const placedAt = new Date(Date.now() - input.daysAgo * 24 * 60 * 60 * 1000);

    const order = await db.order.create({
      data: {
        number: input.number,
        userId: input.user.id,
        status: input.status,
        subtotal,
        discount,
        total,
        currency: "USD",
        provider: "sandbox",
        customerEmail: input.user.email,
        customerName: input.user.name,
        placedAt,
        paidAt: input.status === "PAID" ? new Date(placedAt.getTime() + 5 * 60 * 1000) : null,
        items: {
          create: itemsData,
        },
      },
    });

    await db.payment.create({
      data: {
        orderId: order.id,
        provider: "sandbox",
        providerRef: `sb_seed_${orderNumberSeq}`,
        method: "card",
        amount: total,
        currency: "USD",
        status: input.status === "PAID" ? "PAID" : input.status === "FAILED" ? "FAILED" : "PENDING",
        createdAt: placedAt,
        metadata: JSON.stringify({ simulated: true }),
      },
    });

    return order;
  }

  // Demo purchases: 2 paid orders + 1 failed checkout
  await createOrder({
    user: demo,
    number: "RA-1042",
    items: [
      { slug: "aurora-saas-dashboard-ui-kit", license: "PERSONAL" },
      { slug: "mono-icon-pack", license: "COMMERCIAL" },
    ],
    status: "PAID",
    daysAgo: 34,
  });
  await createOrder({
    user: demo,
    number: "RA-1187",
    items: [
      { slug: "prompt-forge", license: "PERSONAL" },
      { slug: "ledger-pro-tracker", license: "PERSONAL" },
    ],
    status: "PAID",
    daysAgo: 9,
  });
  await createOrder({
    user: demo,
    number: "RA-1203",
    items: [{ slug: "grotesk-variable-family", license: "PERSONAL" }],
    status: "FAILED",
    daysAgo: 2,
  });

  // Reviewers' purchases + reviews
  const reviewBodies = [
    {
      rating: 5,
      title: "Worth it on the first project",
      body: "Clean structure, sensible naming and no unnecessary decoration. I shipped a client dashboard in a day instead of a week.",
    },
    {
      rating: 4,
      title: "Very solid, minor gaps",
      body: "The core components are excellent and the tokens make retheming painless. A few edge-case states are missing, but nothing that blocked us.",
    },
    {
      rating: 5,
      title: "Exactly as described",
      body: "Files are organized, documentation is clear, and the quality is a step above what I expected at this price.",
    },
    {
      rating: 4,
      title: "Good value for the price",
      body: "Saves real setup time. I adjusted a handful of styles to fit our brand and everything else just worked.",
    },
    {
      rating: 5,
      title: "My new starting point",
      body: "Well built and easy to extend. The license terms are clear and the download arrived instantly. Highly recommended.",
    },
    {
      rating: 4,
      title: "Practical and polished",
      body: "Not a magic bullet — you still need to do the work — but it removes most of the boring parts. Support answered a licensing question quickly.",
    },
  ];

  const reviewerOrders = [
    { user: reviewers[0], number: "RA-1011", items: [{ slug: "aurora-saas-dashboard-ui-kit", license: "COMMERCIAL" }], daysAgo: 70 },
    { user: reviewers[0], number: "RA-1098", items: [{ slug: "notion-creator-os", license: "PERSONAL" }], daysAgo: 44 },
    { user: reviewers[1], number: "RA-1030", items: [{ slug: "drift-tailwind-components", license: "COMMERCIAL" }], daysAgo: 61 },
    { user: reviewers[1], number: "RA-1150", items: [{ slug: "saas-foundry-boilerplate", license: "COMMERCIAL" }], daysAgo: 18 },
    { user: reviewers[2], number: "RA-1052", items: [{ slug: "golden-hour-luts", license: "PERSONAL" }], daysAgo: 55 },
    { user: reviewers[2], number: "RA-1210", items: [{ slug: "thumb-studio", license: "PERSONAL" }], daysAgo: 7 },
    { user: reviewers[3], number: "RA-1075", items: [{ slug: "prompt-forge", license: "PERSONAL" }], daysAgo: 39 },
    { user: reviewers[3], number: "RA-1199", items: [{ slug: "pixel-grove-game-assets", license: "COMMERCIAL" }], daysAgo: 3 },
  ];

  const ordersForReview: { orderId: string; items: { orderItemId: string; productId: string }[] }[] = [];
  for (const input of reviewerOrders) {
    const order = await createOrder({ ...input, status: "PAID" });
    const items = await db.orderItem.findMany({ where: { orderId: order.id } });
    ordersForReview.push({ orderId: order.id, items: items.map((item) => ({ orderItemId: item.id, productId: item.productId })) });
  }

  let reviewIndex = 0;
  for (const entry of ordersForReview) {
    for (const item of entry.items) {
      const template = reviewBodies[reviewIndex % reviewBodies.length];
      const product = catalog.products.find((p) => productMap.get(p.slug)?.id === item.productId);
      if (!product) continue;
      const owner = reviewerOrders[reviewIndex % reviewerOrders.length].user;
      await db.review.create({
        data: {
          productId: item.productId,
          userId: owner.id,
          orderItemId: item.orderItemId,
          rating: template.rating,
          title: template.title,
          body: template.body,
          verified: true,
          createdAt: new Date(Date.now() - (reviewIndex % 5 + 1) * 3 * 24 * 60 * 60 * 1000),
        },
      });
      reviewIndex += 1;
    }
  }

  // Recompute cached ratings
  for (const product of catalog.products) {
    const row = productMap.get(product.slug)!;
    const aggregate = await db.review.aggregate({ where: { productId: row.id }, _avg: { rating: true } });
    const count = await db.review.count({ where: { productId: row.id } });
    await db.product.update({
      where: { id: row.id },
      data: { ratingAvg: Number(aggregate._avg.rating?.toFixed(2) ?? 0), ratingCount: count },
    });
  }

  // Demo cart + wishlist
  await db.cart.create({
    data: {
      userId: demo.id,
      items: {
        create: [
          {
            productId: productMap.get("editorial-wordpress-theme")!.id,
            licenseId: licenseMap.get("PERSONAL"),
          },
          {
            productId: productMap.get("sable-display-typeface")!.id,
            licenseId: licenseMap.get("PERSONAL"),
          },
        ],
      },
    },
  });
  await db.wishlist.create({
    data: {
      userId: demo.id,
      items: {
        create: [
          { productId: productMap.get("perspective-3d-mockups")!.id },
          { productId: productMap.get("ops-pilot-blueprints")!.id },
          { productId: productMap.get("kinetic-motion-graphics")!.id },
        ],
      },
    },
  });

  // Settings + support inbox
  await db.siteSetting.createMany({
    data: [
      { key: "announcement", value: "Instant delivery · Lifetime updates · Secure checkout" },
      { key: "checkoutNote", value: "Digital purchase. Files unlock in your account the moment payment is confirmed." },
      { key: "downloadLimitPerProduct", value: "10" },
      { key: "supportHours", value: "Mon–Fri, 9:00–18:00 (UTC+6)" },
    ],
  });

  await db.contactMessage.createMany({
    data: [
      {
        name: "Priya Shah",
        email: "priya@example.com",
        subject: "Commercial license question",
        message: "Hi — I bought the dashboard kit with a commercial license. Can I use it in a client project that will be sold to their customers?",
        status: "NEW",
      },
      {
        name: "Tom Becker",
        email: "tom@example.com",
        subject: "Download link not working",
        message: "My download button loads but the file never starts. I tried two browsers. Order number is RA-1199.",
        status: "NEW",
      },
    ],
  });

  console.log("Seed complete.");
  console.log(`Demo login: demo@rawasset.com / Demo@1234`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
