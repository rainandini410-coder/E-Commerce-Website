/**
 * data/products.js
 * Mock product database — in production this comes from Spring Boot REST API
 * GET /api/products
 */

const PRODUCTS_DB = [
  {
    id: 1, name: "Sony WH-1000XM5", cat: "Electronics",
    price: 24999, original: 32999, emoji: "🎧",
    rating: 4.8, reviews: 2341, badge: "SALE",
    tags: ["wireless", "noise-cancelling", "premium"],
    desc: "Industry-leading noise cancellation with Dual Noise Sensor technology. Up to 30-hour battery life with quick charge (10 min = 5 hours). Perfect for travel, work, and everyday listening.",
    stock: 12
  },
  {
    id: 2, name: "iPhone 15 Pro Case", cat: "Electronics",
    price: 1499, original: null, emoji: "📱",
    rating: 4.5, reviews: 876, badge: "NEW",
    tags: ["apple", "protection", "slim"],
    desc: "Precision-fit case designed for iPhone 15 Pro. Military-grade drop protection (MIL-STD-810H) with an ultra-slim 1.2mm profile. Wireless charging compatible.",
    stock: 48
  },
  {
    id: 3, name: "Mechanical Keyboard", cat: "Electronics",
    price: 8999, original: 11999, emoji: "⌨️",
    rating: 4.7, reviews: 543, badge: "SALE",
    tags: ["gaming", "RGB", "mechanical"],
    desc: "Full RGB mechanical gaming keyboard with Cherry MX Red switches. Hot-swappable PCB, aluminum frame, and per-key RGB lighting with 16M color options.",
    stock: 7
  },
  {
    id: 4, name: "Linen Blazer", cat: "Fashion",
    price: 3499, original: 5999, emoji: "🧥",
    rating: 4.3, reviews: 234, badge: "SALE",
    tags: ["formal", "linen", "summer"],
    desc: "Breathable linen blazer perfect for summer formals. Tailored slim-fit cut with a stretch lining for all-day comfort. Available in Navy, Beige, and Slate.",
    stock: 20
  },
  {
    id: 5, name: "Leather Sneakers", cat: "Fashion",
    price: 4999, original: null, emoji: "👟",
    rating: 4.6, reviews: 891, badge: "NEW",
    tags: ["leather", "casual", "premium"],
    desc: "Handcrafted full-grain leather sneakers with cushioned memory-foam insole and durable rubber outsole. Designed for all-day wear.",
    stock: 15
  },
  {
    id: 6, name: "Silk Kurta Set", cat: "Fashion",
    price: 2799, original: 3999, emoji: "👘",
    rating: 4.4, reviews: 412, badge: null,
    tags: ["ethnic", "silk", "festive"],
    desc: "Pure silk kurta set with intricate thread embroidery. Comes with matching palazzo pants. Perfect for festive occasions and cultural events.",
    stock: 30
  },
  {
    id: 7, name: "Ceramic Diffuser", cat: "Home",
    price: 1299, original: null, emoji: "🕯️",
    rating: 4.9, reviews: 1203, badge: "NEW",
    tags: ["aroma", "wellness", "home"],
    desc: "Ultrasonic ceramic essential oil diffuser with 7 ambient light modes and auto shut-off. 400ml capacity runs up to 8 hours continuously.",
    stock: 60
  },
  {
    id: 8, name: "Ergonomic Chair", cat: "Home",
    price: 18999, original: 24999, emoji: "🪑",
    rating: 4.7, reviews: 678, badge: "SALE",
    tags: ["office", "lumbar", "ergonomic"],
    desc: "Premium ergonomic office chair with 4D adjustable armrests, lumbar support, adjustable headrest, and breathable mesh back. BIFMA certified.",
    stock: 5
  },
  {
    id: 9, name: "Atomic Habits", cat: "Books",
    price: 499, original: 699, emoji: "📗",
    rating: 4.9, reviews: 5621, badge: "SALE",
    tags: ["self-help", "habits", "bestseller"],
    desc: "James Clear's #1 New York Times Bestseller. A proven framework for improving every day. Learn how tiny changes in behaviour lead to remarkable results.",
    stock: 100
  },
  {
    id: 10, name: "Deep Work", cat: "Books",
    price: 399, original: null, emoji: "📘",
    rating: 4.7, reviews: 3241, badge: null,
    tags: ["productivity", "focus", "career"],
    desc: "Cal Newport's essential guide to achieving focused success in a distracted world. Rules for focused success in a distracted world.",
    stock: 85
  },
  {
    id: 11, name: "4K Webcam", cat: "Electronics",
    price: 6499, original: 7999, emoji: "📷",
    rating: 4.5, reviews: 321, badge: "SALE",
    tags: ["4K", "streaming", "WFH"],
    desc: "Ultra HD 4K webcam with autofocus, built-in noise-cancelling dual mic, and HDR. Works plug-and-play with all major platforms — Zoom, Teams, OBS.",
    stock: 18
  },
  {
    id: 12, name: "Minimalist Watch", cat: "Fashion",
    price: 7999, original: null, emoji: "⌚",
    rating: 4.8, reviews: 1432, badge: "NEW",
    tags: ["minimalist", "leather", "Swiss"],
    desc: "Swiss-inspired minimalist timepiece with sapphire crystal glass, genuine Italian leather strap, and Japanese quartz movement. Waterproof to 30m.",
    stock: 22
  },
];