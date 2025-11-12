import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/database/prisma.js';
import bcrypt from 'bcrypt';

export const loginAsAdmin = async () => {
  const password = 'Password123!';
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Test Admin',
      email: `test-admin-${Date.now()}@example.com`,
      password: hashedPassword,
      active: true,
    },
  });

  const response = await request(app)
    .post('/admin/login')
    .send({ email: admin.email, password });

  return response.headers['set-cookie'];
};
