/**
 * Seed grocery_product with real catalog + Unsplash image URLs.
 * Usage: node scripts/seed-catalog.mjs
 */
import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017';
const dbName = 'grocery_product';

const categories = [
  {
    name: 'Fruits',
    slug: 'fruits',
    description: 'Fresh seasonal fruits',
    imageUrl:
      'https://images.unsplash.com/photo-1619566636858-adf3ef4644b9?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Dairy',
    slug: 'dairy',
    description: 'Milk, yogurt, cheese & more',
    imageUrl:
      'https://images.unsplash.com/photo-1628088062853-0d1828b0b5d7?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Snacks',
    slug: 'snacks',
    description: 'Crunchy bites & treats',
    imageUrl:
      'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=800&q=80',
  },
];

/** @type {Array<Omit<Record<string, unknown>, 'categorySlug'> & { categorySlug: string }>} */
const products = [
  // Fruits
  {
    categorySlug: 'fruits',
    sku: 'BANANA-1KG',
    name: 'Banana',
    slug: 'banana',
    description: 'Ripe yellow bananas, perfect for snacking or smoothies.',
    price: 48,
    mrp: 60,
    unit: 'KG',
    unitSize: 1,
    stock: 120,
    tags: ['fruit', 'fresh'],
    images: [
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'fruits',
    sku: 'APPLE-1KG',
    name: 'Red Apple',
    slug: 'red-apple',
    description: 'Crisp and sweet red apples.',
    price: 160,
    mrp: 190,
    unit: 'KG',
    unitSize: 1,
    stock: 80,
    tags: ['fruit', 'fresh'],
    images: [
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'fruits',
    sku: 'ORANGE-1KG',
    name: 'Orange',
    slug: 'orange',
    description: 'Juicy oranges packed with vitamin C.',
    price: 90,
    mrp: 110,
    unit: 'KG',
    unitSize: 1,
    stock: 95,
    tags: ['fruit', 'citrus'],
    images: [
      'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'fruits',
    sku: 'STRAWBERRY-250G',
    name: 'Strawberries',
    slug: 'strawberries',
    description: 'Sweet seasonal strawberries.',
    price: 120,
    mrp: 150,
    unit: 'G',
    unitSize: 250,
    stock: 60,
    tags: ['fruit', 'berries'],
    images: [
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'fruits',
    sku: 'MANGO-1KG',
    name: 'Alphonso Mango',
    slug: 'alphonso-mango',
    description: 'Premium Alphonso mangoes.',
    price: 280,
    mrp: 350,
    unit: 'KG',
    unitSize: 1,
    stock: 45,
    tags: ['fruit', 'seasonal'],
    images: [
      'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80',
    ],
  },
  // Dairy
  {
    categorySlug: 'dairy',
    sku: 'MILK-1L',
    name: 'Fresh Milk',
    slug: 'fresh-milk',
    description: 'Farm-fresh full cream milk, 1 litre.',
    price: 62,
    mrp: 68,
    unit: 'L',
    unitSize: 1,
    stock: 200,
    tags: ['dairy', 'milk'],
    images: [
      'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'dairy',
    sku: 'YOGURT-400G',
    name: 'Greek Yogurt',
    slug: 'greek-yogurt',
    description: 'Thick creamy Greek-style yogurt.',
    price: 85,
    mrp: 99,
    unit: 'G',
    unitSize: 400,
    stock: 90,
    tags: ['dairy', 'yogurt'],
    images: [
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'dairy',
    sku: 'CHEESE-200G',
    name: 'Cheddar Cheese',
    slug: 'cheddar-cheese',
    description: 'Aged cheddar cheese block.',
    price: 210,
    mrp: 240,
    unit: 'G',
    unitSize: 200,
    stock: 70,
    tags: ['dairy', 'cheese'],
    images: [
      'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'dairy',
    sku: 'BUTTER-100G',
    name: 'Salted Butter',
    slug: 'salted-butter',
    description: 'Creamy salted butter for cooking & baking.',
    price: 58,
    mrp: 65,
    unit: 'G',
    unitSize: 100,
    stock: 110,
    tags: ['dairy', 'butter'],
    images: [
      'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'dairy',
    sku: 'EGGS-12',
    name: 'Farm Eggs (12 pcs)',
    slug: 'farm-eggs',
    description: 'Free-range farm eggs, pack of 12.',
    price: 95,
    mrp: 110,
    unit: 'PACK',
    unitSize: 12,
    stock: 150,
    tags: ['dairy', 'eggs'],
    images: [
      'https://images.unsplash.com/photo-1582722872440-2e0e4ff4c9c0?auto=format&fit=crop&w=800&q=80',
    ],
  },
  // Snacks
  {
    categorySlug: 'snacks',
    sku: 'CHIPS-150G',
    name: 'Potato Chips',
    slug: 'potato-chips',
    description: 'Classic salted potato chips.',
    price: 35,
    mrp: 40,
    unit: 'G',
    unitSize: 150,
    stock: 180,
    tags: ['snacks', 'chips'],
    images: [
      'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'snacks',
    sku: 'COOKIES-200G',
    name: 'Chocolate Cookies',
    slug: 'chocolate-cookies',
    description: 'Crispy chocolate chip cookies.',
    price: 75,
    mrp: 90,
    unit: 'G',
    unitSize: 200,
    stock: 100,
    tags: ['snacks', 'cookies'],
    images: [
      'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'snacks',
    sku: 'NUTS-250G',
    name: 'Mixed Nuts',
    slug: 'mixed-nuts',
    description: 'Roasted mixed nuts — almonds, cashews & more.',
    price: 299,
    mrp: 349,
    unit: 'G',
    unitSize: 250,
    stock: 75,
    tags: ['snacks', 'nuts'],
    images: [
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'snacks',
    sku: 'CHOCO-100G',
    name: 'Dark Chocolate',
    slug: 'dark-chocolate',
    description: '70% dark chocolate bar.',
    price: 120,
    mrp: 140,
    unit: 'G',
    unitSize: 100,
    stock: 85,
    tags: ['snacks', 'chocolate'],
    images: [
      'https://images.unsplash.com/photo-1606312619070-d48b205ad870?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    categorySlug: 'snacks',
    sku: 'POPCORN-100G',
    name: 'Butter Popcorn',
    slug: 'butter-popcorn',
    description: 'Movie-night butter popcorn.',
    price: 45,
    mrp: 55,
    unit: 'G',
    unitSize: 100,
    stock: 130,
    tags: ['snacks', 'popcorn'],
    images: [
      'https://images.unsplash.com/photo-1578849278619-e73505e9610f?auto=format&fit=crop&w=800&q=80',
    ],
  },
];

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  const now = new Date();

  await db.collection('products').deleteMany({});
  await db.collection('categories').deleteMany({});

  const catDocs = categories.map((c) => ({
    ...c,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }));
  const { insertedIds } = await db.collection('categories').insertMany(catDocs);
  const slugToId = {};
  Object.values(insertedIds).forEach((id, i) => {
    slugToId[catDocs[i].slug] = id;
  });

  const productDocs = products.map(({ categorySlug, ...p }) => ({
    ...p,
    categoryId: slugToId[categorySlug],
    currency: 'INR',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }));

  await db.collection('products').insertMany(productDocs);
  console.log(`Seeded ${catDocs.length} categories, ${productDocs.length} products with image URLs`);
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
