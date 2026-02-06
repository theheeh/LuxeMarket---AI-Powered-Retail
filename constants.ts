import { Product, User, Order } from './types';

export const ACCENT_COLOR = '#0d9488'; // Teal-600

export const CATEGORIES = ['All', 'Bags', 'Jewelry', 'Timepieces', 'Accessories'];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'The Minimalist Tote',
    price: 495,
    category: 'Bags',
    description: 'Handcrafted from Italian vegetable-tanned leather. Features a spacious interior and a detachable pouch. A staple for the modern professional.',
    images: ['https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=800', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=800'],
    rating: 4.9,
    reviews: 128,
    stock: 15,
    isNew: true
  },
  {
    id: '2',
    name: 'Obsidian Chronograph',
    price: 850,
    category: 'Timepieces',
    description: 'A matte black stainless steel timepiece with sapphire crystal glass and Swiss movement. Water-resistant up to 50m.',
    images: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=800'],
    rating: 4.7,
    reviews: 84,
    stock: 8,
    isOnSale: true,
    salePrice: 795
  },
  {
    id: '3',
    name: 'Pearl Drop Earrings',
    price: 220,
    category: 'Jewelry',
    description: 'Freshwater pearls suspended from 14k gold hoops. Elegant, timeless, and perfect for evening wear.',
    images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800'],
    rating: 4.8,
    reviews: 45,
    stock: 22
  },
  {
    id: '4',
    name: 'Silk Heritage Scarf',
    price: 150,
    category: 'Accessories',
    description: '100% Mulberry silk scarf featuring a bespoke botanical print. Hand-rolled edges.',
    images: ['https://images.unsplash.com/photo-1601924994987-69e2c70cb313?auto=format&fit=crop&q=80&w=800'],
    rating: 4.6,
    reviews: 32,
    stock: 40
  },
  {
    id: '5',
    name: 'Signet Ring Gold',
    price: 340,
    category: 'Jewelry',
    description: 'Solid 18k gold signet ring. Can be engraved. A modern heirloom.',
    images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800'],
    rating: 5.0,
    reviews: 12,
    stock: 5
  },
  {
    id: '6',
    name: 'Canvas Weekender',
    price: 285,
    category: 'Bags',
    description: 'Durable waxed canvas with full-grain leather handles. Perfect for short getaways.',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800'],
    rating: 4.5,
    reviews: 67,
    stock: 18
  },
  {
    id: '7',
    name: 'Aviator Sunglasses',
    price: 195,
    category: 'Accessories',
    description: 'Classic aviator frames with polarized lenses. 100% UV protection.',
    images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=800'],
    rating: 4.7,
    reviews: 156,
    stock: 30
  }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: "Elena R.",
    role: "Fashion Editor",
    text: "LuxeMarket redefines online luxury. The AI Stylist found me the perfect gala accessories in seconds."
  },
  {
    id: 2,
    name: "James T.",
    role: "Architect",
    text: "Minimalist design, maximum quality. The shopping experience is as refined as the products."
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord_1',
    date: '2024-03-10',
    items: [
      { ...INITIAL_PRODUCTS[0], quantity: 1 }
    ],
    total: 495,
    status: 'delivered'
  },
  {
    id: 'ord_2',
    date: '2024-03-15',
    items: [
      { ...INITIAL_PRODUCTS[2], quantity: 2 }
    ],
    total: 440,
    status: 'shipped'
  }
];

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Administrator',
    email: 'admin@luxe.com',
    role: 'admin',
    points: 0,
    orders: []
  },
  {
    id: 'u2',
    name: 'Jane Doe',
    email: 'user@luxe.com',
    role: 'user',
    points: 1250,
    orders: INITIAL_ORDERS
  }
];
