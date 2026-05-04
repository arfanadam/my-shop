import db from './src/lib/db';

const sampleProducts = [
  {
    name: 'Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
    price: 79.99,
    category: 'electronics',
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    stock: 45
  },
  {
    name: 'Cotton T-Shirt',
    description: 'Comfortable 100% cotton t-shirt available in multiple colors.',
    price: 19.99,
    category: 'clothing',
    image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    stock: 150
  },
  {
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with 12-cup capacity and auto-shutoff.',
    price: 49.99,
    category: 'kitchen',
    image_url: 'https://images.unsplash.com/photo-1517668808822-9ebb08a3d077?w=400',
    stock: 30
  },
  {
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical keyboard with Cherry MX switches and aluminum frame.',
    price: 129.99,
    category: 'electronics',
    image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    stock: 25
  },
  {
    name: 'Yoga Mat',
    description: 'Non-slip yoga mat with carrying strap, 6mm thickness.',
    price: 29.99,
    category: 'sports',
    image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
    stock: 60
  },
  {
    name: 'Notebook Set',
    description: 'Pack of 3 premium notebooks with dotted pages and hardcover.',
    price: 24.99,
    category: 'office',
    image_url: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400',
    stock: 100
  }
];

const stmt = db.prepare(
  `INSERT INTO products (name, description, price, category, image_url, stock)
   VALUES (?, ?, ?, ?, ?, ?)`
);

const insert = db.transaction((products) => {
  for (const p of products) {
    stmt.run(p.name, p.description, p.price, p.category, p.image_url, p.stock);
  }
});

insert(sampleProducts);

console.log('Sample data inserted successfully!');
db.close();