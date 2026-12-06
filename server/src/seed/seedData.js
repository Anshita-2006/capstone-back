import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import { connectDB, disconnectDB } from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const CATEGORIES_SEED = [
  {
    name: 'Audio & Headphones',
    description: 'Studio headphones, wireless earbuds, and acoustic gear.',
    icon: 'Headphones',
    accentColor: '#4f46e5',
  },
  {
    name: 'Workspace & Tech',
    description: 'Mechanical keyboards, ergonomic stands, and smart desk essentials.',
    icon: 'Laptop',
    accentColor: '#0284c7',
  },
  {
    name: 'Smart Wearables',
    description: 'Fitness trackers, AMOLED smartwatches, and everyday bands.',
    icon: 'Watch',
    accentColor: '#0d9488',
  },
  {
    name: 'Home & Living',
    description: 'Ambient lamps, smart mugs, and minimalist decor.',
    icon: 'Lamp',
    accentColor: '#d97706',
  },
  {
    name: 'Travel & Carry',
    description: 'Weatherproof tech backpacks, sleeves, and organizers.',
    icon: 'Briefcase',
    accentColor: '#7c3aed',
  },
  {
    name: 'Accessories',
    description: 'GaN fast chargers, braided cables, and MagSafe hubs.',
    icon: 'Zap',
    accentColor: '#e11d48',
  },
];

export async function seedDatabase({ force = false } = {}) {
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0 && !force) {
    return { seeded: false };
  }

  if (force) {
    await Promise.all([
      Order.deleteMany({}),
      Review.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      Coupon.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  // 1. Users (Admin & Demo Customer)
  const adminUser = await User.create({
    name: 'Anshita Admin',
    email: 'admin@cartaura.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '9876543210',
  });

  const customerUser = await User.create({
    name: 'Aarav Sharma',
    email: 'customer@cartaura.com',
    password: 'Customer@123',
    role: 'customer',
    phone: '9811223344',
    addresses: [
      {
        label: 'Home',
        fullName: 'Aarav Sharma',
        phone: '9811223344',
        street: '42 Maple Residency, Sector 14',
        city: 'Gurugram',
        state: 'Haryana',
        postalCode: '122001',
        country: 'India',
        isDefault: true,
      },
    ],
  });

  // 2. Categories
  const createdCategories = await Category.create(CATEGORIES_SEED);
  const catByName = Object.fromEntries(createdCategories.map((c) => [c.name, c._id]));

  // 3. Products
  const productsSeed = [
    {
      name: 'AeroPulse ANC Wireless Headphones',
      sku: 'AUD-101',
      description:
        'Flagship hybrid active noise-cancelling over-ear headphones with 45-hour battery life, multipoint Bluetooth 5.4, and custom 40mm titanium drivers.',
      highlights: [
        '42dB Hybrid Active Noise Cancellation',
        '45 hours playback + 10-min USB-C fast charge',
        'Memory foam protein-leather ear cushions',
      ],
      price: 6499,
      compareAtPrice: 8999,
      category: catByName['Audio & Headphones'],
      brand: 'SonicVibe',
      stock: 24,
      lowStockThreshold: 5,
      images: ['/products/headphones.svg'],
      tags: ['wireless', 'anc', 'bluetooth', 'headphones'],
      featured: true,
      soldCount: 48,
    },
    {
      name: 'KeyCraft 75% Aluminum Mechanical Keyboard',
      sku: 'WRK-201',
      description:
        'Gasket-mounted CNC aluminum mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and tri-mode wireless connectivity.',
      highlights: [
        'CNC anodized aluminum frame with gasket mount',
        'Tri-mode: 2.4GHz, Bluetooth 5.2, USB-C wired',
        'Hot-swappable 5-pin PCB with south-facing RGB',
      ],
      price: 5299,
      compareAtPrice: 6999,
      category: catByName['Workspace & Tech'],
      brand: 'KeyCraft',
      stock: 16,
      lowStockThreshold: 5,
      images: ['/products/keyboard.svg'],
      tags: ['keyboard', 'mechanical', 'wireless', 'desk'],
      featured: true,
      soldCount: 37,
    },
    {
      name: 'ChronoFit AMOLED Smartwatch Pro',
      sku: 'WBL-301',
      description:
        'Ultra-bright 1.43-inch AMOLED display smartwatch with dual-band GPS, continuous SpO2 & heart-rate monitoring, and 14-day endurance.',
      highlights: [
        '1.43" 60Hz AMOLED sapphire glass display',
        '5ATM water resistance & 110+ workout modes',
        'Bluetooth calling + 14-day typical battery',
      ],
      price: 4499,
      compareAtPrice: 5999,
      category: catByName['Smart Wearables'],
      brand: 'ChronoFit',
      stock: 32,
      lowStockThreshold: 6,
      images: ['/products/smartwatch.svg'],
      tags: ['smartwatch', 'fitness', 'amoled', 'gps'],
      featured: true,
      soldCount: 62,
    },
    {
      name: 'LumiArc Minimalist Desk Lamp',
      sku: 'HOM-401',
      description:
        'Stepless touch-dimming architectural LED desk lamp with CRI 97+ eye-care illumination, wireless Qi charging base, and warm-to-daylight presets.',
      highlights: [
        'CRI 97+ flicker-free studio lighting',
        'Integrated 15W Qi wireless phone charger',
        '3 color temperatures (2700K - 6000K)',
      ],
      price: 2499,
      compareAtPrice: 3299,
      category: catByName['Home & Living'],
      brand: 'LumiHome',
      stock: 4,
      lowStockThreshold: 5,
      images: ['/products/lamp.svg'],
      tags: ['lamp', 'lighting', 'desk', 'qi'],
      featured: false,
      soldCount: 29,
    },
    {
      name: 'NomadShield 22L Tech Backpack',
      sku: 'TRV-501',
      description:
        'Water-repellent ballistic nylon commuter backpack featuring a suspended 16-inch laptop vault, hidden RFID pocket, and luggage pass-through.',
      highlights: [
        '1680D weatherproof ballistic nylon shell',
        'Padded suspended 16" laptop + tablet sleeves',
        'YKK AquaGuard zippers & breathable back panel',
      ],
      price: 3199,
      compareAtPrice: 4199,
      category: catByName['Travel & Carry'],
      brand: 'NomadGear',
      stock: 19,
      lowStockThreshold: 5,
      images: ['/products/backpack.svg'],
      tags: ['backpack', 'laptop', 'travel', 'waterproof'],
      featured: true,
      soldCount: 41,
    },
    {
      name: 'VoltCore 100W GaN 4-Port Charger',
      sku: 'ACC-601',
      description:
        'Pocket-sized Gallium Nitride fast charger with 3x USB-C PD 3.0 ports and 1x USB-A QC port to power laptops, tablets, and phones simultaneously.',
      highlights: [
        '100W total GaN III power output',
        'Smart thermal protection & foldable pins',
        'Includes 1.5m 100W braided E-Marker cable',
      ],
      price: 2199,
      compareAtPrice: 2999,
      category: catByName['Accessories'],
      brand: 'VoltCore',
      stock: 45,
      lowStockThreshold: 8,
      images: ['/products/charger.svg'],
      tags: ['gan', 'charger', 'usbc', 'fast-charge'],
      featured: false,
      soldCount: 74,
    },
    {
      name: 'StudioBuds Pro Spatial Earbuds',
      sku: 'AUD-102',
      description:
        'Compact stem-style true wireless earbuds with adaptive transparency, head-tracked spatial audio, and IPX5 sweat protection.',
      highlights: [
        '11mm dynamic acoustic drivers + spatial audio',
        '32 hours combined case battery + wireless charging',
        '6-mic AI environmental noise reduction',
      ],
      price: 3499,
      compareAtPrice: 4999,
      category: catByName['Audio & Headphones'],
      brand: 'SonicVibe',
      stock: 28,
      lowStockThreshold: 5,
      images: ['/products/earbuds.svg'],
      tags: ['earbuds', 'tws', 'audio', 'wireless'],
      featured: false,
      soldCount: 53,
    },
    {
      name: 'ErgoLift CNC Laptop Riser Stand',
      sku: 'WRK-202',
      description:
        'Precision-milled anodized aluminum stand elevating screens by 15cm for healthy posture with open airflow cooling and anti-slip silicone pads.',
      highlights: [
        'Supports 11" to 17" laptops up to 8 kg',
        'Foldable portable design with cable channel',
        'Bead-blasted aluminum matching modern ultrabooks',
      ],
      price: 1499,
      compareAtPrice: 1999,
      category: catByName['Workspace & Tech'],
      brand: 'KeyCraft',
      stock: 3,
      lowStockThreshold: 5,
      images: ['/products/stand.svg'],
      tags: ['stand', 'ergonomic', 'aluminum', 'laptop'],
      featured: false,
      soldCount: 65,
    },
    {
      name: 'BrewTemp Smart Insulated Mug',
      sku: 'HOM-402',
      description:
        'Double-wall ceramic-coated stainless travel mug with digital OLED lid display and 12-hour temperature retention for coffee or tea.',
      highlights: [
        '380ml capacity with spill-proof 360° lock lid',
        'Live touch-activated temperature display',
        'BPA-free medical-grade 316 stainless steel',
      ],
      price: 1299,
      compareAtPrice: 1799,
      category: catByName['Home & Living'],
      brand: 'LumiHome',
      stock: 38,
      lowStockThreshold: 6,
      images: ['/products/mug.svg'],
      tags: ['mug', 'smart', 'coffee', 'desk'],
      featured: false,
      soldCount: 44,
    },
    {
      name: 'HubX 8-in-1 USB-C Thunderbolt Dock',
      sku: 'ACC-602',
      description:
        'Ultra-slim aluminum multiport hub adding 4K 60Hz HDMI, Gigabit Ethernet, 100W PD pass-through, SD/TF 3.0 readers, and 3x USB 3.2 ports.',
      highlights: [
        '4K @ 60Hz crisp external monitor output',
        '10Gbps high-speed data transfer ports',
        'Plug-and-play across macOS, Windows & Linux',
      ],
      price: 2799,
      compareAtPrice: 3599,
      category: catByName['Accessories'],
      brand: 'VoltCore',
      stock: 22,
      lowStockThreshold: 5,
      images: ['/products/hub.svg'],
      tags: ['usbc', 'hub', 'hdmi', 'dock'],
      featured: false,
      soldCount: 31,
    },
    {
      name: 'GlideMaster Precision Wireless Mouse',
      sku: 'WRK-203',
      description:
        'Ergonomic silent-click productivity mouse featuring an electromagnetic fast-scroll wheel, 4000 DPI darkfield sensor, and multi-device switching.',
      highlights: [
        'Tracks smoothly even on glass surfaces',
        'Pair up to 3 computers via Bluetooth or dongle',
        '70-day battery per USB-C charge',
      ],
      price: 2899,
      compareAtPrice: 3699,
      category: catByName['Workspace & Tech'],
      brand: 'KeyCraft',
      stock: 15,
      lowStockThreshold: 5,
      images: ['/products/mouse.svg'],
      tags: ['mouse', 'wireless', 'ergonomic', 'productivity'],
      featured: true,
      soldCount: 39,
    },
    {
      name: 'CableVault Hard-Shell Tech Organizer',
      sku: 'TRV-502',
      description:
        'Crush-resistant EVA travel organizer pouch with elastic loops, mesh dividers, and dedicated Apple Pencil / SSD slots.',
      highlights: [
        'Water-resistant matte EVA protective shell',
        '180° flat lay-open accordion pockets',
        'Compact footprint fits any backpack sleeve',
      ],
      price: 899,
      compareAtPrice: 1299,
      category: catByName['Travel & Carry'],
      brand: 'NomadGear',
      stock: 50,
      lowStockThreshold: 8,
      images: ['/products/organizer.svg'],
      tags: ['pouch', 'travel', 'organizer', 'accessories'],
      featured: false,
      soldCount: 58,
    },
  ];

  const createdProducts = await Product.create(productsSeed);

  // 4. Coupons
  const nextMonth = new Date();
  nextMonth.setDate(nextMonth.getDate() + 45);

  await Coupon.create([
    {
      code: 'WELCOME15',
      description: '15% off on orders above ₹1,500 (max ₹1,000 discount)',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 1500,
      maxDiscountAmount: 1000,
      expiresAt: nextMonth,
      usageLimit: 500,
      isActive: true,
    },
    {
      code: 'FLAT500',
      description: 'Flat ₹500 off on orders above ₹3,500',
      discountType: 'fixed',
      discountValue: 500,
      minOrderAmount: 3500,
      maxDiscountAmount: 0,
      expiresAt: nextMonth,
      usageLimit: 200,
      isActive: true,
    },
  ]);

  // 5. Sample Order + Verified Review for Customer
  const headphones = createdProducts[0];
  const charger = createdProducts[5];

  const sampleSubtotal = headphones.price + charger.price;
  const sampleTax = Math.round(sampleSubtotal * 0.05);
  const sampleOrder = await Order.create({
    orderNumber: 'CA-20261201-DEMO',
    user: customerUser._id,
    items: [
      {
        product: headphones._id,
        name: headphones.name,
        sku: headphones.sku,
        image: headphones.images[0],
        price: headphones.price,
        quantity: 1,
      },
      {
        product: charger._id,
        name: charger.name,
        sku: charger.sku,
        image: charger.images[0],
        price: charger.price,
        quantity: 1,
      },
    ],
    shippingAddress: {
      fullName: 'Aarav Sharma',
      phone: '9811223344',
      street: '42 Maple Residency, Sector 14',
      city: 'Gurugram',
      state: 'Haryana',
      postalCode: '122001',
      country: 'India',
    },
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    subtotal: sampleSubtotal,
    discountAmount: 0,
    shippingFee: 0,
    taxAmount: sampleTax,
    totalAmount: sampleSubtotal + sampleTax,
    status: 'Shipped',
    trackingNumber: 'TRK-8F4A92C1',
    estimatedDelivery: new Date(Date.now() + 2 * 86400000),
    statusHistory: [
      { status: 'Placed', note: 'Order placed by customer.', updatedAt: new Date(Date.now() - 86400000 * 2) },
      { status: 'Confirmed', note: 'UPI payment confirmed.', updatedAt: new Date(Date.now() - 86400000 * 2) },
      { status: 'Packed', note: 'Quality checked and packed at Gurugram Hub.', updatedAt: new Date(Date.now() - 86400000) },
      { status: 'Shipped', note: 'Dispatched via BlueDart Express.', updatedAt: new Date(Date.now() - 3600000 * 8), updatedBy: adminUser._id },
    ],
  });

  // Sample Reviews
  await Review.create([
    {
      product: headphones._id,
      user: customerUser._id,
      rating: 5,
      title: 'Incredible ANC and marathon battery',
      comment:
        'Used these on a 6-hour flight and daily metro commutes. The noise cancellation blocks engine rumble cleanly and the cushions stay comfortable.',
      verifiedPurchase: true,
    },
    {
      product: charger._id,
      user: customerUser._id,
      rating: 5,
      title: 'One charger for laptop and phone',
      comment: 'Charges my MacBook and phone together without overheating. Very compact.',
      verifiedPurchase: true,
    },
  ]);

  await Review.recalculateProductRating(headphones._id);
  await Review.recalculateProductRating(charger._id);

  // Give customer a sample wishlist item
  customerUser.wishlist = [createdProducts[1]._id, createdProducts[2]._id];
  await customerUser.save();

  console.log(
    `[Seed] Populated ${createdCategories.length} categories, ${createdProducts.length} products, 2 coupons, 1 demo order (${sampleOrder.orderNumber}), and 2 demo users.`
  );
  return { seeded: true };
}

// Run directly via `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedData.js');
if (isDirectRun) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase({ force: true });
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    }
  })();
}
