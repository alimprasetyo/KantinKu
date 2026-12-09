import 'dotenv/config';
import { ensureDatabaseExists } from '../config/database';
import { Admin, Category, Product, sequelize } from '../models';
import { hashPassword } from '../utils/auth';

const SEED_CATEGORIES = [
  { name: 'Makanan Berat', slug: 'makanan-berat' },
  { name: 'Minuman', slug: 'minuman' },
  { name: 'Camilan', slug: 'camilan' },
];

export async function seedAdminIfEmpty(): Promise<void> {
  const existingAdminCount = await Admin.count();
  if (existingAdminCount > 0) {
    return;
  }

  const adminName = process.env.ADMIN_NAME?.trim() || 'Admin KantinKu';
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.warn(
      '[Seeder] ADMIN_EMAIL atau ADMIN_PASSWORD belum diatur di .env. Akun admin tidak diinisialisasi.'
    );
    return;
  }

  await Admin.create({
    name: adminName,
    email: adminEmail,
    passwordHash: hashPassword(adminPassword),
  });

  console.log(`[Seeder] Akun admin (${adminEmail}) berhasil diinisialisasi.`);
}

export async function seedIfEmpty(): Promise<void> {
  await seedAdminIfEmpty();

  const existingCount = await Category.count();
  if (existingCount > 0) {
    return;
  }

  const createdCategories = await Category.bulkCreate(SEED_CATEGORIES, {
    returning: true,
  });

  const catMap = new Map(createdCategories.map((c) => [c.slug, c.id]));

  await Product.bulkCreate([
    {
      categoryId: catMap.get('makanan-berat')!,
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
      categoryId: catMap.get('makanan-berat')!,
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
      categoryId: catMap.get('makanan-berat')!,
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
      categoryId: catMap.get('makanan-berat')!,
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
      categoryId: catMap.get('makanan-berat')!,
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
      categoryId: catMap.get('minuman')!,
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
      categoryId: catMap.get('minuman')!,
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
      categoryId: catMap.get('minuman')!,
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
      categoryId: catMap.get('camilan')!,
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
      categoryId: catMap.get('camilan')!,
      name: 'Tahu Crispy Pedas',
      description:
        'Potongan tahu putih goreng tepung super renyah dengan bumbu tabur cabai dan bawang gurih.',
      price: 7000,
      imageUrl:
        'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80',
      isPopular: false,
      isAvailable: true,
    },
  ]);

  console.log('[Seeder] Data kategori dan menu KantinKu berhasil diisi.');
}

async function runStandaloneSeed(): Promise<void> {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    await sequelize.sync();
    await seedIfEmpty();
    console.log('[Seeder] Selesai.');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder] Gagal:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  runStandaloneSeed();
}
