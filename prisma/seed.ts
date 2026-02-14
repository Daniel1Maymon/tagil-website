import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@tagil.com' },
    update: {},
    create: {
      email: 'admin@tagil.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('Created admin user:', admin.email);

  // Create sample customer
  const customerPassword = await bcrypt.hash('customer123', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      password: customerPassword,
      name: 'Test Customer',
      role: 'CUSTOMER',
    },
  });
  console.log('Created customer user:', customer.email);

  // Create menu products
  const chocolateCake = await prisma.product.create({
    data: {
      name_en: 'Chocolate Cake',
      name_he: 'עוגת שוקולד',
      description_en: 'Rich chocolate cake made with premium Belgian chocolate',
      description_he: 'עוגת שוקולד עשירה עם שוקולד בלגי מובחר',
      basePrice: 120,
      image: '/chocolatecake.jpg',
      tags: JSON.stringify(['chocolate', 'popular']),
      isActive: true,
      options: {
        create: [
          {
            type: 'SIZE',
            name_en: 'Size',
            name_he: 'גודל',
            required: true,
            multiSelect: false,
            values: [
              { value_en: 'Small (6-8 servings)', value_he: 'קטן (6-8 מנות)', priceModifier: 0 },
              { value_en: 'Medium (10-12 servings)', value_he: 'בינוני (10-12 מנות)', priceModifier: 50 },
              { value_en: 'Large (15-20 servings)', value_he: 'גדול (15-20 מנות)', priceModifier: 100 },
            ],
          },
          {
            type: 'ADDON',
            name_en: 'Extras',
            name_he: 'תוספות',
            required: false,
            multiSelect: true,
            values: [
              { value_en: 'Chocolate chips', value_he: 'שבבי שוקולד', priceModifier: 15 },
              { value_en: 'Fresh berries', value_he: 'פירות יער טריים', priceModifier: 20 },
              { value_en: 'Custom message', value_he: 'הקדשה אישית', priceModifier: 10 },
            ],
          },
        ],
      },
    },
  });
  console.log('Created product:', chocolateCake.name_en);

  const chocolatePie = await prisma.product.create({
    data: {
      name_en: 'Chocolate Pie',
      name_he: 'פאי שוקולד',
      description_en: 'Decadent chocolate pie with rich chocolate filling and whipped cream',
      description_he: 'פאי שוקולד מפנק עם מילוי שוקולד עשיר וקצפת',
      basePrice: 110,
      image: '/chocolatepie.jpg',
      tags: JSON.stringify(['chocolate', 'pie']),
      isActive: true,
      options: {
        create: [
          {
            type: 'SIZE',
            name_en: 'Size',
            name_he: 'גודל',
            required: true,
            multiSelect: false,
            values: [
              { value_en: 'Small (6-8 servings)', value_he: 'קטן (6-8 מנות)', priceModifier: 0 },
              { value_en: 'Medium (10-12 servings)', value_he: 'בינוני (10-12 מנות)', priceModifier: 40 },
              { value_en: 'Large (15-20 servings)', value_he: 'גדול (15-20 מנות)', priceModifier: 80 },
            ],
          },
          {
            type: 'FLAVOR',
            name_en: 'Filling',
            name_he: 'מילוי',
            required: false,
            multiSelect: false,
            values: [
              { value_en: 'Vanilla cream', value_he: 'קרם וניל', priceModifier: 0 },
              { value_en: 'Chocolate ganache', value_he: 'גנאש שוקולד', priceModifier: 15 },
              { value_en: 'Fresh fruit', value_he: 'פירות טריים', priceModifier: 20 },
            ],
          },
        ],
      },
    },
  });
  console.log('Created product:', chocolatePie.name_en);

  const lemonTart = await prisma.product.create({
    data: {
      name_en: 'Lemon Tart',
      name_he: 'טארט לימון',
      description_en: 'Refreshing lemon tart with tangy lemon curd and buttery crust',
      description_he: 'טארט לימון מרענן עם קרם לימון חמצמץ ובצק חמאתי',
      basePrice: 95,
      image: '/lemontart.jpg',
      tags: JSON.stringify(['lemon', 'tart', 'citrus']),
      isActive: true,
      options: {
        create: [
          {
            type: 'SIZE',
            name_en: 'Size',
            name_he: 'גודל',
            required: true,
            multiSelect: false,
            values: [
              { value_en: 'Small (8 servings)', value_he: 'קטן (8 מנות)', priceModifier: 0 },
              { value_en: 'Large (12 servings)', value_he: 'גדול (12 מנות)', priceModifier: 60 },
            ],
          },
          {
            type: 'ADDON',
            name_en: 'Topping',
            name_he: 'תוספת עליונה',
            required: false,
            multiSelect: false,
            values: [
              { value_en: 'Plain', value_he: 'רגיל', priceModifier: 0 },
              { value_en: 'Strawberry sauce', value_he: 'רוטב תותים', priceModifier: 15 },
              { value_en: 'Caramel drizzle', value_he: 'קרמל', priceModifier: 15 },
              { value_en: 'Chocolate ganache', value_he: 'גנאש שוקולד', priceModifier: 20 },
            ],
          },
        ],
      },
    },
  });
  console.log('Created product:', lemonTart.name_en);

  // Create sample coupons
  const welcomeCoupon = await prisma.coupon.create({
    data: {
      code: 'WELCOME10',
      type: 'PERCENTAGE',
      value: 10,
      minOrder: 100,
      isActive: true,
    },
  });
  console.log('Created coupon:', welcomeCoupon.code);

  const summerCoupon = await prisma.coupon.create({
    data: {
      code: 'SUMMER25',
      type: 'FIXED',
      value: 25,
      minOrder: 150,
      expiresAt: new Date('2026-08-31'),
      isActive: true,
    },
  });
  console.log('Created coupon:', summerCoupon.code);

  console.log('Seed completed!');
  console.log('\nTest credentials:');
  console.log('Admin: admin@tagil.com / admin123');
  console.log('Customer: customer@example.com / customer123');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
