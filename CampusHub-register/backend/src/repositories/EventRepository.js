import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const EventRepository = {
  async findById(eventId) {
    return await prisma.event.findUnique({
      where: { id: eventId }
    });
  },

  async findAll() {
    return await prisma.event.findMany({
      orderBy: { date: 'asc' }
    });
  },

  async decrementAvailableSpots(eventId) {
    return await prisma.event.update({
      where: { id: eventId },
      data: {
        availableSpots: {
          decrement: 1
        }
      }
    });
  }
};

export default EventRepository;
