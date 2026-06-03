import express from 'express';
import AuthService from '../services/AuthService.js';

const router = express.Router();

// POST /api/auth/login - Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await AuthService.login(email, password);
    
    res.json(result);
  } catch (error) {
    console.error('Login error:', error);
    
    if (error.status) {
      res.status(error.status).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  }
});

export default router;
