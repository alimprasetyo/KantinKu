import type { Category, Order, Product } from '../types';

export const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Makanan Berat', slug: 'makanan-berat' },
  { id: 2, name: 'Minuman', slug: 'minuman' },
  { id: 3, name: 'Camilan', slug: 'camilan' },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    categoryId: 1,
    categoryName: 'Makanan Berat',
    name: 'Nasi Goreng Spesial',
    description:
      'Nasi goreng bumbu rempah khas kantin dengan telur mata sapi, suwiran ayam, acar segar, dan kerupuk renyah.',
    price: 15000,
    imageUrl:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    isAvailable: true,
  },
  {
    id: 2,
    categoryId: 1,
    categoryName: 'Makanan Berat',
    name: 'Ayam Geprek Sambal Bawang',
    description:
      'Ayam goreng tepung renyah digeprek dengan sambal bawang pedas gurih, disajikan hangat bersama nasi putih dan lalapan.',
    price: 16000,
    imageUrl:
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    isAvailable: true,
  },
  {
    id: 3,
    categoryId: 1,
    categoryName: 'Makanan Berat',
    name: 'Mie Goreng Jawa',
    description:
      'Mie kuning tumis kecap manis dengan sayuran segar, bakso iris, dan taburan bawang goreng gurih.',
    price: 13000,
    imageUrl:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    isAvailable: true,
  },
  {
    id: 4,
    categoryId: 1,
    categoryName: 'Makanan Berat',
    name: 'Bakso Urat Komplit',
    description:
      'Bakso urat daging sapi kenyal dengan kuah kaldu gurih, mie bihun, tahu putih, pangsit goreng, dan seledri.',
    price: 15000,
    imageUrl:
      'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    isAvailable: true,
  },
  {
    id: 5,
    categoryId: 1,
    categoryName: 'Makanan Berat',
    name: 'Soto Ayam Lamongan',
    description:
      'Soto ayam kuah kuning kaya rempah lengkap dengan koya gurih, suwiran ayam, telur rebus, dan perasan jeruk nipis.',
    price: 14000,
    imageUrl:
      'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    isAvailable: true,
  },
  {
    id: 6,
    categoryId: 2,
    categoryName: 'Minuman',
    name: 'Es Teh Manis',
    description:
      'Teh melati seduh segar dengan gula pasir murni dan es batu melimpah, pas menemani makan siang di kampus.',
    price: 4000,
    imageUrl:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    isAvailable: true,
  },
  {
    id: 7,
    categoryId: 2,
    categoryName: 'Minuman',
    name: 'Es Jeruk Segar',
    description:
      'Perasan jeruk peras asli yang manis dan menyegarkan dengan tambahan es batu dingin.',
    price: 6000,
    imageUrl:
      'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    isAvailable: true,
  },
  {
    id: 8,
    categoryId: 2,
    categoryName: 'Minuman',
    name: 'Kopi Susu Gula Aren',
    description:
      'Espresso arabika pilihan dipadukan dengan susu segar creamy dan manisnya gula aren nusantara.',
    price: 12000,
    imageUrl:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    isAvailable: true,
  },
  {
    id: 9,
    categoryId: 3,
    categoryName: 'Camilan',
    name: 'Pisang Goreng Keju',
    description:
      'Pisang kepok goreng krispi dengan taburan keju parut dan susu kental manis cokelat.',
    price: 8000,
    imageUrl:
      'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    isAvailable: true,
  },
  {
    id: 10,
    categoryId: 3,
    categoryName: 'Camilan',
    name: 'Tahu Crispy Pedas',
    description:
      'Potongan tahu putih goreng tepung super renyah dengan bumbu tabur cabai dan bawang gurih.',
    price: 7000,
    imageUrl:
      'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    isAvailable: true,
  },
];

export const INITIAL_MOCK_ORDERS: Order[] = [
  {
    id: 101,
    orderCode: 'KTK-20261202-001',
    customerName: 'Budi Santoso',
    customerPhone: '081234567890',
    notes: 'Sambal dipisah ya Bu',
    paymentMethod: 'CASH_ON_PICKUP',
    totalPrice: 20000,
    status: 'ready',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    items: [
      {
        id: 1,
        productId: 2,
        productName: 'Ayam Geprek Sambal Bawang',
        unitPrice: 16000,
        quantity: 1,
        subtotal: 16000,
        imageUrl: MOCK_PRODUCTS[1].imageUrl,
      },
      {
        id: 2,
        productId: 6,
        productName: 'Es Teh Manis',
        unitPrice: 4000,
        quantity: 1,
        subtotal: 4000,
        imageUrl: MOCK_PRODUCTS[5].imageUrl,
      },
    ],
  },
  {
    id: 102,
    orderCode: 'KTK-20261202-002',
    customerName: 'Budi Santoso',
    customerPhone: '081234567890',
    notes: 'Tidak pakai seledri',
    paymentMethod: 'CASH_ON_PICKUP',
    totalPrice: 27000,
    status: 'processing',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    items: [
      {
        id: 3,
        productId: 4,
        productName: 'Bakso Urat Komplit',
        unitPrice: 15000,
        quantity: 1,
        subtotal: 15000,
        imageUrl: MOCK_PRODUCTS[3].imageUrl,
      },
      {
        id: 4,
        productId: 8,
        productName: 'Kopi Susu Gula Aren',
        unitPrice: 12000,
        quantity: 1,
        subtotal: 12000,
        imageUrl: MOCK_PRODUCTS[7].imageUrl,
      },
    ],
  },
  {
    id: 103,
    orderCode: 'KTK-20261201-014',
    customerName: 'Budi Santoso',
    customerPhone: '081234567890',
    paymentMethod: 'CASH_ON_PICKUP',
    totalPrice: 19000,
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    items: [
      {
        id: 5,
        productId: 1,
        productName: 'Nasi Goreng Spesial',
        unitPrice: 15000,
        quantity: 1,
        subtotal: 15000,
        imageUrl: MOCK_PRODUCTS[0].imageUrl,
      },
      {
        id: 6,
        productId: 6,
        productName: 'Es Teh Manis',
        unitPrice: 4000,
        quantity: 1,
        subtotal: 4000,
        imageUrl: MOCK_PRODUCTS[5].imageUrl,
      },
    ],
  },
];
