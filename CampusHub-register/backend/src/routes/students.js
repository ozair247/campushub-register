import express from 'express';
import RegistrationService from '../services/RegistrationService.js';
import authenticateToken from '../middleware/auth.js';

const router = express.Router();

// GET /api/students/me/registrations - Get student's registrations (auth required)
router.get('/me/registrations', authenticateToken, async (req, res) => {
  try {
    const studentId = req.user.id;
    const registrations = await RegistrationService.getStudentRegistrations(studentId);
    
    res.json(registrations);
  } catch (error) {
    console.error('Error fetching registrations:', error);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

export default router;
