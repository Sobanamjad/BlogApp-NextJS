// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('Starting database seed...');

  // === Same connection setup as in lib/prisma.ts ===
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is not set in .env');
  }

  const adapter = new PrismaPg({
    connectionString,
    // Optional: add if you ever get SSL/handshake issues (unlikely on local)
    // ssl: { rejectUnauthorized: false },
  });

  const prisma = new PrismaClient({
    log: ['query', 'error'], // optional, same as your app
    adapter,                 // ← this is the critical line!
  });

  // Pehle purane data clear kar do (optional - comment out if you want to keep existing data)
  // await prisma.post.deleteMany();
  // await prisma.user.deleteMany();

  const users = [];

  // 10 users
  for (let i = 0; i < 10; i++) {
    const name = faker.person.fullName();
    const email = faker.internet.email({
      firstName: name.split(' ')[0],
      lastName: name.split(' ')[1] || '',
    }).toLowerCase();

    const password = await bcrypt.hash('password123', 10); // change this in real apps

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        password,
      },
    });

    users.push(user);
    console.log(`Created/Found user: ${user.email}`);
  }

  // 20 posts per user
  for (const user of users) {
        for (let j = 0; j < 20; j++) {
            await prisma.post.create({
                data: {
                title: faker.lorem.sentence({ min: 4, max: 8 }),
                content: faker.lorem.paragraphs(3),  // ← fixed 3 paragraphs (realistic blog post length)
                authorId: user.id,
                createdAt: faker.date.past({ years: 1.5 }),
                },
            });
        }
        console.log(`Created 20 posts for ${user.name}`);
    }
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    // Important: disconnect properly
    // (prisma from this file is different instance)
    process.exit(0);
  });