import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma, prisma } from '../src/database/prisma.js';

describe('API de Administração', () => {
  let adminCookie;
  let server;
  let createdUserId;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();
  });

  afterAll(async () => {
    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  // Caminhos Felizes

  it('GET /admin/me - deve retornar o usuário logado', async () => {
    const response = await request(app)
      .get('/admin/me')
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user).toHaveProperty('email');
  });

  it('POST /admin/users - deve criar um novo usuário', async () => {
    const userPayload = {
      name: 'Test User',
      email: `test-user-${Date.now()}@example.com`,
      password: 'Password123!',
    };

    const response = await request(app)
      .post('/admin/users')
      .set('Cookie', adminCookie)
      .send(userPayload);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty(
      'message',
      'Usuário criado com sucesso'
    );
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('id');
    createdUserId = response.body.data.id;
  });

  it('GET /admin/users - deve retornar uma lista de usuários', async () => {
    const response = await request(app)
      .get('/admin/users')
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it('GET /admin/users/{id} - deve retornar um único usuário', async () => {
    const response = await request(app)
      .get(`/admin/users/${createdUserId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id', createdUserId);
  });

  it('PUT /admin/users/{id} - deve atualizar um usuário', async () => {
    const updatedUserPayload = {
      name: 'Updated Test User',
    };

    const response = await request(app)
      .put(`/admin/users/${createdUserId}`)
      .set('Cookie', adminCookie)
      .send(updatedUserPayload);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty(
      'message',
      'Usuário atualizado com sucesso.'
    );
    expect(response.body.data.name).toBe(updatedUserPayload.name);
  });

  it('DELETE /admin/users/{id} - deve desativar um usuário', async () => {
    const response = await request(app)
      .delete(`/admin/users/${createdUserId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(204);

    const deactivatedUser = await prisma.user.findUnique({
      where: { id: createdUserId },
    });
    expect(deactivatedUser.active).toBe(false);
  });

  // Caminhos de Exceção

  it('POST /admin/users - deve retornar 400 para dados inválidos', async () => {
    const invalidPayload = {
      name: 'Test',
      email: 'invalid-email',
      password: 'short',
    };
    const response = await request(app)
      .post('/admin/users')
      .set('Cookie', adminCookie)
      .send(invalidPayload);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('GET /admin/users/{id} - deve retornar 404 para usuário inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .get(`/admin/users/${nonExistentId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(404);
  });

  it('PUT /admin/users/{id} - deve retornar 404 para usuário inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .put(`/admin/users/${nonExistentId}`)
      .set('Cookie', adminCookie)
      .send({ name: 'This should fail' });

    expect(response.status).toBe(404);
  });

  it('DELETE /admin/users/{id} - deve retornar 404 para usuário inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .delete(`/admin/users/${nonExistentId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(404);
  });

  it('GET /admin/me - deve retornar 401 para usuário não autenticado', async () => {
    const response = await request(app).get('/admin/me');
    expect(response.status).toBe(401);
  });
});
