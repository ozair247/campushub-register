import express from 'express';
import EventRepository from '../repositories/EventRepository.js';
import RegistrationService from '../services/RegistrationService.js';
import authenticateToken from '../middleware/auth.js';

const router = express.Router();

// GET /api/events - Get all events (no auth required)
router.get('/', async (req, res) => {
  try {
    const events = await EventRepository.findAll();
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// POST /api/events/:id/register - Register for an event (auth required)
router.post('/:id/register', authenticateToken, async (req, res) => {
  try {
    const studentId = req.user.id;
    const eventId = req.params.id;

    const registration = await RegistrationService.registerStudent(studentId, eventId);
    
    res.status(201).json({
      success: true,
      registration: {
        id: registration.id,
        eventId: registration.eventId,
        registrationDate: registration.registrationDate,
        qrCodeImageUrl: registration.qrCodeImageUrl
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.status) {
      res.status(error.status).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'System error. Please try again later.' });
    }
  }
});

export default router;
