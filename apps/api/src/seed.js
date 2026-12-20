/**
 * Seed script — mirrors the product catalogue from apps/main/src/lib/products.js
 * Run: node src/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');
const Product = require('./models/Product');
const connectDB = require('./config/database');

// ─── Source data (mirrors apps/main/src/lib/products.js) ─────────────────────

const flowersOnly = [
  'https://png.pngtree.com/png-clipart/20240329/original/pngtree-romantic-flower-bouquet-png-image_14708894.png',
  'https://rosepng.com/wp-content/uploads/elementor/thumbs/s11728_flower_bouquet_isolated_on_white_background_-stylize__b2ea2f82-3e1b-44ff-b867-86d5cd2f1ce0_0-photoroom-png-photoroom_11zon-qlajlwvjk9wegt7s8u2vsrhnqxqqu992d12ierjo2o.png',
  'https://static.vecteezy.com/system/resources/thumbnails/041/940/385/small/ai-generated-gift-wrapped-bouquet-of-flowers-for-valentines-and-wedding-isolated-on-transparent-background-free-png.png',
  'https://png.pngtree.com/png-vector/20240802/ourmid/pngtree-colorful-bouquet-of-flowers-clipart-illustration-png-image_13346341.png',
  'https://static.vecteezy.com/system/resources/previews/045/654/648/non_2x/pink-flower-in-bokeh-on-transparent-background-png.png',
  'https://www.pngmagic.com/image_small/rose-bouquet-png-for-birthday_SR8.webp',
  'https://www.pngmagic.com/image_small/rose-bouquet-png-floral-png_EGVJ.webp',
  'https://png.pngtree.com/png-clipart/20240306/original/pngtree-3d-rose-bouquet-png-image_14525465.png',
  'https://i.pinimg.com/originals/31/b5/0b/31b50b1c2460bf2207cafaa0f0ec8850.png',
  'https://rosepng.com/wp-content/uploads/2024/02/s11728_flower_bouquet_isolated_on_white_background_-stylize__3701b238-b7af-418d-967d-225bf6113dd7_1-photoroom-png-photoroom_11zon.png',
  'https://png.pngtree.com/png-clipart/20241112/original/pngtree-flower-bouquet-png-image_16936472.png',
];

const flowerTypes = [
  'Bouquet', 'Arrangement', 'Bunch', 'Posy', 'Spray',
  'Corsage', 'Wreath', 'Nosegay', 'Garland', 'Centerpiece', 'Display',
];

const stemCounts = [5, 8, 10, 12, 15, 18, 20, 24, 30, 36, 50];

// Collection key → { display name, slug, color, description }
const collections = {
  'Cecil': { name: 'Rose Harvest', slug: 'rose-harvest', color: 'Earth', description: 'A rich selection of autumnal blooms hand-arranged in classic style.' },
  'Antigo Light Blue': { name: 'Sky Blossom', slug: 'sky-blossom', color: 'Blue', description: 'Delicate blue-hued blossoms evoking calm skies and tranquil mornings.' },
  'Antigo Blue': { name: 'Indigo Bloom', slug: 'indigo-bloom', color: 'Blue', description: 'Bold blue flowers arranged with a sense of timeless elegance.' },
  'Antigo Creme': { name: 'Ivory Petal', slug: 'ivory-petal', color: 'Creme', description: 'Creamy white blooms with vintage charm, perfect for any occasion.' },
  'Miami': { name: 'Tropicana', slug: 'tropicana', color: 'Blue', description: 'Vibrant tropical flowers that bring the energy of the coast indoors.' },
  'Midori': { name: 'Jungle Orchid', slug: 'jungle-orchid', color: 'Earth', description: 'Lush green foliage and exotic blooms inspired by the deep jungle.' },
  'Kiryu': { name: 'Cherry Blossom', slug: 'cherry-blossom', color: 'Blue', description: 'Refined Japanese-inspired arrangements with deep, meditative beauty.' },
  'Jory': { name: 'Ocean Dahlia', slug: 'ocean-dahlia', color: 'Blue', description: 'Bold, high-gloss petals that catch the light like the ocean on a sunny day.' },
  'Coco Green': { name: 'Emerald Garden', slug: 'emerald-garden', color: 'Green', description: 'Nature-inspired organic arrangements in verdant, earthy greens.' },
  'Coco Pink': { name: 'Blush Garden', slug: 'blush-garden', color: 'Pink', description: 'Soft, romantic pink blooms blending modern elegance with natural beauty.' },
  'Coco Blue': { name: 'Cobalt Garden', slug: 'cobalt-garden', color: 'Blue', description: 'Artisan blue flower arrangements fusing nature and modern design.' },
  'Eccentric': { name: 'Wild Meadow', slug: 'wild-meadow', color: 'Blue', description: 'Swirling, eclectic bouquets bursting with unexpected colour combinations.' },
  'Sandy Loam Grey': { name: 'Silver Mist', slug: 'silver-mist', color: 'Grey', description: 'Subtle, muted arrangements reminiscent of a serene dawn on the beach.' },
  'Sandy Loam Blue': { name: 'Coastal Iris', slug: 'coastal-iris', color: 'Blue', description: 'Bold, striking arrangements in a temptingly soft blue.' },
  'Wisteria': { name: 'Wisteria', slug: 'wisteria', color: 'Green', description: 'Lush, trailing wisteria-inspired arrangements in vibrant greens.' },
  'Light Blue Sea': { name: 'Sea Lavender', slug: 'sea-lavender', color: 'Blue', description: 'Gentle blues and whites evoking sea foam and golden sunlight.' },
  'Lotus': { name: 'Lotus', slug: 'lotus', color: 'Blue', description: 'Turquoise and aqua blooms with dramatic dark-edged accents.' },
  'Ruston': { name: 'Dark Velvet', slug: 'dark-velvet', color: 'Earth', description: 'Deep, rich chocolate-hued flowers with an enticingly textured finish.' },
  'Barolo': { name: 'Rustic Peony', slug: 'rustic-peony', color: 'White', description: 'Rustic blue and cream florals with a warm, cosy character.' },
};

// ─── Seed ────────────────────────────────────────────────────────────────────

async function seed() {
  await connectDB();

  console.log('Clearing existing categories and products...');
  await Product.deleteMany({});
  await Category.deleteMany({});

  let productIndex = 0;
  let totalProducts = 0;

  for (const [originalKey, col] of Object.entries(collections)) {
    // Create category
    const category = await Category.create({
      name: col.name,
      slug: col.slug,
      parent: null,
      isActive: true,
    });

    // Create one product per flowerType for this collection
    for (const flowerType of flowerTypes) {
      const stemCount = stemCounts[productIndex % stemCounts.length];
      const image = flowersOnly[productIndex % flowersOnly.length];

      await Product.create({
        name: `${col.name} ${flowerType}`,
        description: col.description,
        basePrice: stemCount * 2.5,
        images: [image],
        category: category._id,
        tags: [col.color, flowerType],
        isActive: true,
      });

      productIndex++;
      totalProducts++;
    }

    console.log(`  ✓ ${col.name} — ${flowerTypes.length} products`);
  }

  console.log(`\nDone. Inserted ${Object.keys(collections).length} categories and ${totalProducts} products.`);
  await mongoose.disconnect();
}

// ─── Shift seeder ────────────────────────────────────────────────────────────

async function seedShifts() {
  await connectDB();

  const shifts = [
    {
      label: 'Morning',
      icon: '🌅',
      startTime: '08:00',
      endTime: '12:00',
      bookBefore: 60,
      isActive: true,
    },
    {
      label: 'Afternoon',
      icon: '☀️',
      startTime: '12:00',
      endTime: '17:00',
      bookBefore: 60,
      isActive: true,
    },
    {
      label: 'Evening',
      icon: '🌙',
      startTime: '17:00',
      endTime: '21:00',
      bookBefore: 60,
      isActive: true,
    },
  ];

  const result = await Product.updateMany({}, { $set: { shifts } });
  console.log(`Done. Applied 3 shifts to ${result.modifiedCount} products.`);
  await mongoose.disconnect();
}

// ─── Entry point ─────────────────────────────────────────────────────────────

seedShifts()
// const arg = process.argv[2];

// if (arg === 'shifts') {
//   seedShifts().catch((err) => {
//     console.error(err);
//     process.exit(1);
//   });
// } else {
//   seed().catch((err) => {
//     console.error(err);
//     process.exit(1);
//   });
// }
