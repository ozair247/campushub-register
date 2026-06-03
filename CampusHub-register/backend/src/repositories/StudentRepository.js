import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const StudentRepository = {
  async findById(studentId) {
    return await prisma.student.findUnique({
      where: { id: studentId }
    });
  },

  async findByEmail(email) {
    return await prisma.student.findUnique({
      where: { universityEmail: email }
    });
  },

  async findAll() {
    return await prisma.student.findMany();
  }
};

export default StudentRepository;
