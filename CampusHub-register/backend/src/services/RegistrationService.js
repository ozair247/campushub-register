import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import EventRepository from '../repositories/EventRepository.js';
import RegistrationRepository from '../repositories/RegistrationRepository.js';
import StudentRepository from '../repositories/StudentRepository.js';
import QRCodeService from './QRCodeService.js';
import { NotificationService } from './NotificationService.js';

const prisma = new PrismaClient();

const RegistrationService = {
  async isAlreadyRegistered(studentId, eventId) {
    const existing = await RegistrationRepository.findByStudentAndEvent(studentId, eventId);
    return existing !== null;
  },

  async registerStudent(studentId, eventId) {
    // Step 2: Fetch event by eventId
    const event = await EventRepository.findById(eventId);
    if (!event) {
      throw { status: 404, message: 'Event not found' };
    }

    // Step 3: Check availableSpots > 0
    if (event.availableSpots <= 0) {
      throw { status: 400, message: 'This event is full. No more registrations accepted.' };
    }

    // Step 4: Check if already registered
    const alreadyRegistered = await this.isAlreadyRegistered(studentId, eventId);
    if (alreadyRegistered) {
      throw { status: 409, message: 'You are already registered for this event.' };
    }

    // Step 5: Generate QR code
    const qrCodeData = uuidv4();
    let qrCodeImageUrl;
    try {
      qrCodeImageUrl = await QRCodeService.generateQRCode(qrCodeData);
    } catch (error) {
      console.error('QR code generation failed:', error);
      throw { status: 500, message: 'System error. Please try again later.' };
    }

    // Step 6: Atomic transaction - insert registration and decrement availableSpots
    let registration;
    try {
      registration = await prisma.$transaction(async (tx) => {
        // Insert registration record
        const newRegistration = await tx.registration.create({
          data: {
            studentId,
            eventId,
            qrCodeData,
            qrCodeImageUrl
          },
          include: {
            student: true,
            event: true
          }
        });

        // Decrement availableSpots with atomic condition check
        const updatedEvent = await tx.event.update({
          where: { 
            id: eventId,
            availableSpots: { gt: 0 }
          },
          data: {
            availableSpots: {
              decrement: 1
            }
          }
        });

        return newRegistration;
      });
    } catch (error) {
      console.error('Transaction failed:', error);
      // If the error is due to the atomic condition (record not found with availableSpots > 0)
      if (error.code === 'P2025') {
        throw { status: 400, message: 'This event is full. No more registrations accepted.' };
      }
      throw { status: 500, message: 'System error. Please try again later.' };
    }

    // Step 7: Send confirmation email asynchronously (do not await)
    const student = await StudentRepository.findById(studentId);
    if (student && student.emailVerified) {
      Promise.resolve().then(async () => {
        try {
          await NotificationService.sendConfirmationEmail(
            student.universityEmail,
            event,
            qrCodeImageUrl
          );
        } catch (emailError) {
          console.error('Email sending failed (non-blocking):', emailError);
        }
      });
    }

    // Step 8: Return registration
    return registration;
  },

  async getStudentRegistrations(studentId) {
    return await RegistrationRepository.findByStudent(studentId);
  }
};

export default RegistrationService;
