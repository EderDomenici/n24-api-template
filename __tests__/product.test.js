import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma, prisma } from '../src/database/prisma.js';

describe('API de Produto', () => {
  let adminCookie;
  let server;
  let createdProductId;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();
  });

  afterAll(async () => {
    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  // Caminhos Felizes

  it('GET /admin/products - deve retornar uma lista de produtos para um administrador autenticado', async () => {
    const response = await request(app)
      .get('/admin/products')
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it('POST /admin/products - deve criar um novo produto', async () => {
    const productPayload = {
      name: 'Test Product',
      description: 'This is a test product',
      price: 99.99,
      inStock: 10,
      brand: 'Test Brand',
      isActive: true,
    };

    const response = await request(app)
      .post('/admin/products')
      .set('Cookie', adminCookie)
      .send(productPayload);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty(
      'message',
      'Produto criado com sucesso'
    );
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.name).toBe(productPayload.name);
    createdProductId = response.body.data.id;
  });

  it('GET /admin/products/{id} - deve retornar um único produto por ID', async () => {
    const response = await request(app)
      .get(`/admin/products/${createdProductId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id', createdProductId);
    expect(response.body).toHaveProperty('name', 'Test Product');
  });

  it('PUT /admin/products/{id} - deve atualizar um produto', async () => {
    const updatedProductPayload = {
      name: 'Updated Test Product',
    };

    const response = await request(app)
      .put(`/admin/products/${createdProductId}`)
      .set('Cookie', adminCookie)
      .send(updatedProductPayload);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty(
      'message',
      'Produto atualizado com sucesso'
    );
    expect(response.body).toHaveProperty('data');
    expect(response.body.data.name).toBe(updatedProductPayload.name);

    const updatedProduct = await prisma.product.findUnique({
      where: { id: createdProductId },
    });
    expect(updatedProduct.name).toBe(updatedProductPayload.name);
  });

  it('DELETE /admin/products/{id} - deve fazer um soft delete em um produto', async () => {
    const productToDelete = await prisma.product.create({
      data: {
        name: 'Product to be deleted',
        price: 10.0,
        inStock: 5,
        brand: 'Delete Brand',
      },
    });

    const response = await request(app)
      .delete(`/admin/products/${productToDelete.id}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(204);

    const deletedProduct = await prisma.product.findUnique({
      where: { id: productToDelete.id },
    });
    expect(deletedProduct.deletedAt).not.toBeNull();
  });

  it('GET /admin/products - deve lidar com a paginação corretamente', async () => {
    // Cria 3 produtos para testar a paginação
    await prisma.product.createMany({
      data: [
        { name: 'Product A', price: 10, inStock: 1, brand: 'Brand A' },
        { name: 'Product B', price: 20, inStock: 2, brand: 'Brand B' },
        { name: 'Product C', price: 30, inStock: 3, brand: 'Brand C' },
      ],
    });

    const response = await request(app)
      .get('/admin/products?page=2&limit=1')
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta.page).toBe(2);
    expect(response.body.meta.limit).toBe(1);
  });

  it('GET /admin/products - deve lidar com a busca corretamente', async () => {
    await prisma.product.create({
      data: {
        name: 'Unique Search Product',
        price: 40,
        inStock: 4,
        brand: 'Search Brand',
      },
    });

    const response = await request(app)
      .get('/admin/products?search=Unique Search Product')
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].name).toBe('Unique Search Product');
  });

  // Caminhos de Exceção

  it('POST /admin/products - deve retornar 400 para dados inválidos', async () => {
    const invalidPayload = { name: '' }; // Campos obrigatórios ausentes
    const response = await request(app)
      .post('/admin/products')
      .set('Cookie', adminCookie)
      .send(invalidPayload);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('GET /admin/products/{id} - deve retornar 404 para produto inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .get(`/admin/products/${nonExistentId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Produto não encontrado');
  });

  it('PUT /admin/products/{id} - deve retornar 404 para produto inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .put(`/admin/products/${nonExistentId}`)
      .set('Cookie', adminCookie)
      .send({ name: 'This should fail' });

    expect(response.status).toBe(404);
  });

  it('DELETE /admin/products/{id} - deve retornar 404 para produto inexistente', async () => {
    const nonExistentId = 999999;
    const response = await request(app)
      .delete(`/admin/products/${nonExistentId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(404);
  });

  it('GET /admin/products - deve retornar 401 para usuário não autenticado', async () => {
    const response = await request(app).get('/admin/products');
    expect(response.status).toBe(401);
  });

  it('POST /admin/products - deve retornar 401 para usuário não autenticado', async () => {
    const productPayload = {
      name: 'Test Product',
      description: 'This is a test product',
      price: 99.99,
      inStock: 10,
      brand: 'Test Brand',
      isActive: true,
    };

    const response = await request(app)
      .post('/admin/products')
      .send(productPayload);

    expect(response.status).toBe(401);
  });
});
