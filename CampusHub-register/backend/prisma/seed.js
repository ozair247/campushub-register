import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const seed = async () => {
  console.log('Starting seed...');

  // Hash passwords
  const passwordHash1 = await bcrypt.hash('password123', 10);
  const passwordHash2 = await bcrypt.hash('password123', 10);

  // Create students
  const student1 = await prisma.student.upsert({
    where: { universityEmail: 'john.doe@campushub.edu' },
    update: {},
    create: {
      name: 'John Doe',
      universityEmail: 'john.doe@campushub.edu',
      passwordHash: passwordHash1,
      emailVerified: true
    }
  });

  const student2 = await prisma.student.upsert({
    where: { universityEmail: 'jane.smith@campushub.edu' },
    update: {},
    create: {
      name: 'Jane Smith',
      universityEmail: 'jane.smith@campushub.edu',
      passwordHash: passwordHash2,
      emailVerified: true
    }
  });

  console.log('Created students:', student1.name, student2.name);

  // Delete existing events to prevent duplicates
  await prisma.registration.deleteMany({});
  await prisma.event.deleteMany({});

  // Create events
  const event1 = await prisma.event.create({
    data: {
      title: 'Tech Career Fair 2026',
      society: 'Computer Science Society',
      date: new Date('2026-06-15T10:00:00Z'),
      location: 'Main Hall, Building A',
      capacity: 50,
      availableSpots: 50
    }
  });

  const event2 = await prisma.event.create({
    data: {
      title: 'AI Workshop: Machine Learning Basics',
      society: 'AI Club',
      date: new Date('2026-06-20T14:00:00Z'),
      location: 'Lab 301, Science Building',
      capacity: 30,
      availableSpots: 1
    }
  });

  const event3 = await prisma.event.create({
    data: {
      title: 'Startup Pitch Competition',
      society: 'Entrepreneurship Club',
      date: new Date('2026-06-25T09:00:00Z'),
      location: 'Auditorium, Student Center',
      capacity: 100,
      availableSpots: 100
    }
  });

  console.log('Created events:', event1.title, event2.title, event3.title);
  console.log('Seed completed successfully!');
};

seed()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
