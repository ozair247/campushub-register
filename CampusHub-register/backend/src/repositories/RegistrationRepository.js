import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const RegistrationRepository = {
  async save(registration) {
    return await prisma.registration.create({
      data: registration,
      include: {
        student: true,
        event: true
      }
    });
  },

  async findByStudentAndEvent(studentId, eventId) {
    return await prisma.registration.findUnique({
      where: {
        studentId_eventId: {
          studentId,
          eventId
        }
      }
    });
  },

  async findByStudent(studentId) {
    return await prisma.registration.findMany({
      where: { studentId },
      include: {
        event: true
      },
      orderBy: { registrationDate: 'desc' }
    });
  },

  async backfillQRCodes() {
    // Find registrations without qrCodeImageUrl
    const registrationsWithoutQR = await prisma.registration.findMany({
      where: {
        qrCodeImageUrl: null
      }
    });

    // Backfill QR codes for existing registrations
    for (const registration of registrationsWithoutQR) {
      const QRCodeService = (await import('../services/QRCodeService.js')).default;
      const qrCodeImageUrl = await QRCodeService.generateQRCode(registration.qrCodeData);
      
      await prisma.registration.update({
        where: { id: registration.id },
        data: { qrCodeImageUrl }
      });
    }

    return registrationsWithoutQR.length;
  }
};

export default RegistrationRepository;
