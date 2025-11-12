import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma, prisma } from '../src/database/prisma.js';

describe('API de Categoria', () => {
  let adminCookie;
  let server;
  let createdCategoryId;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();
  });

  afterAll(async () => {
    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  // Caminhos Felizes

  it('GET /admin/categories - deve retornar uma lista de categorias', async () => {
    const response = await request(app)
      .get('/admin/categories')
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it('POST /admin/categories - deve criar uma nova categoria', async () => {
    const categoryPayload = {
      name: `Test Category ${Date.now()}`,
    };

    const response = await request(app)
      .post('/admin/categories')
      .set('Cookie', adminCookie)
      .send(categoryPayload);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty(
      'message',
      'Categoria criada com sucesso'
    );
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('id');
    createdCategoryId = response.body.data.id;
  });

  it('GET /admin/categories/{id} - deve retornar uma única categoria', async () => {
    const response = await request(app)
      .get(`/admin/categories/${createdCategoryId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id', createdCategoryId);
  });

  it('PUT /admin/categories/{id} - deve atualizar uma categoria', async () => {
    const updatedCategoryPayload = {
      name: `Updated Test Category ${Date.now()}`,
    };

    const response = await request(app)
      .put(`/admin/categories/${createdCategoryId}`)
      .set('Cookie', adminCookie)
      .send(updatedCategoryPayload);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty(
      'message',
      'Categoria atualizada com sucesso'
    );
    expect(response.body.data.name).toBe(updatedCategoryPayload.name);
  });

  it('DELETE /admin/categories/{id} - deve fazer um soft delete em uma categoria', async () => {
    const response = await request(app)
      .delete(`/admin/categories/${createdCategoryId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(204);

    const deletedCategory = await prisma.category.findUnique({
      where: { id: createdCategoryId },
    });
    expect(deletedCategory.deletedAt).not.toBeNull();
  });

  // Caminhos de Exceção

  it('POST /admin/categories - deve retornar 400 para dados inválidos', async () => {
    const invalidPayload = { name: '' };
    const response = await request(app)
      .post('/admin/categories')
      .set('Cookie', adminCookie)
      .send(invalidPayload);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('GET /admin/categories/{id} - deve retornar 404 para categoria inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .get(`/admin/categories/${nonExistentId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(404);
  });

  it('PUT /admin/categories/{id} - deve retornar 404 para categoria inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .put(`/admin/categories/${nonExistentId}`)
      .set('Cookie', adminCookie)
      .send({ name: 'This should fail' });

    expect(response.status).toBe(404);
  });

  it('DELETE /admin/categories/{id} - deve retornar 404 para categoria inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .delete(`/admin/categories/${nonExistentId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(404);
  });

  it('GET /admin/categories - deve retornar 401 para usuário não autenticado', async () => {
    const response = await request(app).get('/admin/categories');
    expect(response.status).toBe(401);
  });
});
