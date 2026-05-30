require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: "AeroPulse ANC Headphones",
    description: "Experience absolute acoustic pureness with active hybrid noise cancellation, tailored high-fidelity drivers, and 45-hour playback in a beautiful glassmorphic sandblasted silver chassis.",
    price: 349.99,
    category: "Tech",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600",
    stock: 12
  },
  {
    name: "Classic Chronograph Minimal",
    description: "Swiss movements embedded in a titanium-alloy unibody with a custom HSL matte blue dial and double-domed sapphire crystal. Complemented by a full-grain vegetable-tanned leather strap.",
    price: 499.00,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600",
    stock: 8
  },
  {
    name: "Tuscan Leather Weekender Bag",
    description: "Handcrafted in Florence using vegetable-tanned Tuscan leather. Features padded brass accents, a separate luxury shoe suite, and micro-velvet interior lining.",
    price: 289.50,
    category: "Fashion",
    imageUrl: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=600",
    stock: 15
  },
  {
    name: "Minimalist Mechanical Keyboard",
    description: "Crafted in an anodized CNC aluminium housing. Equipped with hot-swappable lubed linear switches, custom doubleshot PBT keycaps in premium retro tones, and multi-mode wireless connection.",
    price: 189.00,
    category: "Tech",
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=600",
    stock: 20
  },
  {
    name: "Aura Glass Table Lamp",
    description: "A gorgeous hand-blown ribbed smoked glass sculpture housing a smart filament LED core. Casts a warm glowing ambient halo, matching modern premium dark mode workspaces.",
    price: 125.00,
    category: "Home Decor",
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600",
    stock: 10
  },
  {
    name: "Cashmere Trenchcoat Charcoal",
    description: "Woven in Yorkshire using ultra-fine Mongolian cashmere and organic virgin wool. Cut in a slim silhouette with water-repellent yarn coatings and handcrafted horn buttons.",
    price: 799.00,
    category: "Fashion",
    imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600",
    stock: 5
  },
  {
    name: "Designer Matte Glass Vase",
    description: "Frosted Scandinavian ceramic with geometric contours. Perfect for staging dried botanicals on natural marble or quartz console tables.",
    price: 75.00,
    category: "Home Decor",
    imageUrl: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&q=80&w=600",
    stock: 25
  },
  {
    name: "Walnut Monitor Desk Shelf",
    description: "A solid American walnut shelf elevating your monitor to eye level. Promotes better posture and clears desk space, featuring space for keyboard storage and cork lining.",
    price: 149.00,
    category: "Home Decor",
    imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=600",
    stock: 7
  },
  {
    name: "Ceramic V60 Dripper Set",
    description: "Exquisite hand-glazed ceramic coffee dripper matching the ShopMart minimalist lifestyle. Comes with a heat-resistant server pot and 40-pack unbleached filter papers.",
    price: 45.00,
    category: "Home Decor",
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600",
    stock: 30
  },
  {
    name: "Carbon Slim Cardholder",
    description: "RFID-blocking aerospace-grade carbon fiber casing. Elastic expansion weave comfortably carries up to 12 cards, plus a integrated titanium cash clip.",
    price: 65.00,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1627124124068-fe44afcdba83?auto=format&fit=crop&q=80&w=600",
    stock: 40
  },
  {
    name: "Ergonomic Mesh Chair",
    description: "High-performance breathable elastic mesh backrest with responsive Lumbar system. Fully adjustable 3D armrests and quiet aluminum casters for executive comfort.",
    price: 399.00,
    category: "Home Decor",
    imageUrl: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=600",
    stock: 14
  },
  {
    name: "AeroTouch Quartz Watch",
    description: "Minimalist dial featuring sub-seconds chronometer dials. Housed in surgical 316L stainless steel casing and fitted with a sleek metal mesh chain-link strap.",
    price: 599.00,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=600",
    stock: 6
  },
  {
    name: "Merino Wool Knit Scarf",
    description: "Knitted from 100% fine Merino wool fibers in an elegant ribbed stitch pattern. Soft on skin and perfectly insulated, matching any winter ensemble.",
    price: 85.00,
    category: "Fashion",
    imageUrl: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&q=80&w=600",
    stock: 18
  },
  // ──── Electronics ────
  {
    name: "ProDisplay 4K Monitor",
    description: "32-inch IPS panel with 144Hz refresh rate, HDR600, and factory-calibrated Delta-E<2 color accuracy. USB-C single-cable connectivity and built-in KVM switch.",
    price: 749.00,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=600",
    stock: 9
  },
  {
    name: "Smart Home Hub Pro",
    description: "Thread and Matter-compatible smart home controller. Centralizes lighting, climate, security cameras, and speakers with local AI processing — zero cloud dependency.",
    price: 199.00,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=600",
    stock: 22
  },
  {
    name: "Wireless Charging Pad Trio",
    description: "MagSafe-compatible tri-coil charging station for simultaneous phone, watch, and earbuds charging. Aerospace titanium frame with temperature-regulated smart coils.",
    price: 89.00,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&q=80&w=600",
    stock: 35
  },
  // ──── Sports ────
  {
    name: "Carbon Trail Running Shoes",
    description: "Engineered with a full-length carbon fiber plate and high-rebound foam midsole. The mesh upper uses adaptive ventilation zones for maximum breathability on technical terrain.",
    price: 229.00,
    category: "Sports",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600",
    stock: 16
  },
  {
    name: "Titanium Gym Water Bottle",
    description: "Aircraft-grade Grade 5 titanium construction. Double-wall vacuum insulated to keep drinks cold for 36 hours. Weighs just 168g and rated for mountaineering use.",
    price: 79.00,
    category: "Sports",
    imageUrl: "https://images.unsplash.com/photo-1570303345338-e1f0eddf4946?auto=format&fit=crop&q=80&w=600",
    stock: 28
  },
  {
    name: "Smart Jump Rope Pro",
    description: "Bluetooth-connected jump rope with a precision ball-bearing handle and auto-counting LCD display. Tracks calories, jumps, speed, and workout history via companion app.",
    price: 55.00,
    category: "Sports",
    imageUrl: "https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&q=80&w=600",
    stock: 40
  },
  {
    name: "Premium Yoga Mat Cork",
    description: "Natural cork surface provides superior grip when wet — ideal for hot yoga. Non-slip tree rubber base. Antimicrobial, biodegradable, and 5mm comfort cushion.",
    price: 95.00,
    category: "Sports",
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=600",
    stock: 20
  },
  // ──── Beauty ────
  {
    name: "Vitamin C Radiance Serum",
    description: "20% stabilized L-Ascorbic Acid formula with hyaluronic acid and ferulic acid. Clinically proven to reduce hyperpigmentation and boost collagen synthesis in 28 days.",
    price: 68.00,
    category: "Beauty",
    imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&q=80&w=600",
    stock: 50
  },
  {
    name: "Jade Face Roller Set",
    description: "Authentic Xiuyan jade dual-ended roller with a separate Gua Sha stone. Reduces puffiness, boosts circulation, and improves product absorption after serums.",
    price: 42.00,
    category: "Beauty",
    imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&q=80&w=600",
    stock: 33
  },
  {
    name: "Professional Hair Dryer",
    description: "2400W ionic hair dryer with far-infrared heat technology. Reduces drying time by 40% while eliminating frizz. Six heat/speed combinations and a magnetic nozzle system.",
    price: 189.00,
    category: "Beauty",
    imageUrl: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&q=80&w=600",
    stock: 11
  },
  // ──── More Accessories ────
  {
    name: "Minimalist Leather Belt",
    description: "Full-grain Italian calfskin leather with a solid stainless steel roller buckle. Edges are heat-burnished and wax-polished for a refined look that ages beautifully.",
    price: 110.00,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600",
    stock: 19
  },
  {
    name: "Aviator Sunglasses Gold",
    description: "Handcrafted with 24K gold-plated titanium frames and polarized gradient lenses. UV400 certified with a protective hard-shell case and micro-fiber cleaning pouch.",
    price: 249.00,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=600",
    stock: 13
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/premium_ecommerce');
    console.log('Database connected for ShopMart seeding...');
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('Old products cleared.');
    
    // Insert new ones
    await Product.insertMany(sampleProducts);
    console.log('ShopMart premium inventory successfully seeded!');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding encountered an error:', error);
    process.exit(1);
  }
};

seedDatabase();
