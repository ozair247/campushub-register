import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import StudentRepository from '../repositories/StudentRepository.js';

const AuthService = {
  async login(email, password) {
    const student = await StudentRepository.findByEmail(email);
    
    if (!student) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    const isValidPassword = await bcrypt.compare(password, student.passwordHash);
    
    if (!isValidPassword) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    if (!student.emailVerified) {
      throw { status: 403, message: 'Please verify your email address before logging in.' };
    }

    const token = jwt.sign(
      { id: student.id, email: student.universityEmail },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return {
      token,
      student: {
        id: student.id,
        name: student.name,
        email: student.universityEmail
      }
    };
  }
};

export default AuthService;
