import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma, prisma } from '../src/database/prisma.js';

describe('API de Estoque', () => {
  let adminCookie;
  let server;
  let product;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();

    // Cria um produto para ser usado nos testes
    product = await prisma.product.create({
      data: {
        name: 'Stock Test Product',
        price: 50.0,
        inStock: 10, // Estoque inicial
        brand: 'Stock Brand',
      },
    });
  });

  afterAll(async () => {
    // Limpa os dados criados
    await prisma.stockMovement.deleteMany({ where: { productId: product.id } });
    await prisma.product.delete({ where: { id: product.id } });
    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  describe('POST /admin/products/:id/stock', () => {
    it('deve adicionar estoque a um produto e criar um registro de movimento', async () => {
      const adjustmentPayload = {
        quantity: 5,
        reason: 'Entrada de novo lote',
      };

      const response = await request(app)
        .post(`/admin/products/${product.id}/stock`)
        .set('Cookie', adminCookie)
        .send(adjustmentPayload);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Estoque ajustado com sucesso.');

      // Verifica o estoque do produto
      const updatedProduct = await prisma.product.findUnique({
        where: { id: product.id },
      });
      expect(updatedProduct.inStock).toBe(15); // 10 (inicial) + 5

      // Verifica o registro de movimento
      const movement = await prisma.stockMovement.findFirst({
        where: {
          productId: product.id,
          reason: adjustmentPayload.reason,
        },
      });
      expect(movement).not.toBeNull();
      expect(movement.quantityChange).toBe(5);
    });

    it('deve remover estoque de um produto e criar um registro de movimento', async () => {
      const adjustmentPayload = {
        quantity: -3,
        reason: 'Ajuste de inventário - perda',
      };

      const response = await request(app)
        .post(`/admin/products/${product.id}/stock`)
        .set('Cookie', adminCookie)
        .send(adjustmentPayload);

      expect(response.status).toBe(200);

      // Verifica o estoque do produto (15 do teste anterior - 3)
      const updatedProduct = await prisma.product.findUnique({
        where: { id: product.id },
      });
      expect(updatedProduct.inStock).toBe(12);

      // Verifica o registro de movimento
      const movement = await prisma.stockMovement.findFirst({
        where: {
          productId: product.id,
          reason: adjustmentPayload.reason,
        },
      });
      expect(movement).not.toBeNull();
      expect(movement.quantityChange).toBe(-3);
    });

    it('deve retornar 400 se a quantidade for 0', async () => {
      const response = await request(app)
        .post(`/admin/products/${product.id}/stock`)
        .set('Cookie', adminCookie)
        .send({ quantity: 0, reason: 'Test' });

      expect(response.status).toBe(400);
    });

    it('deve retornar 400 se o motivo estiver ausente', async () => {
      const response = await request(app)
        .post(`/admin/products/${product.id}/stock`)
        .set('Cookie', adminCookie)
        .send({ quantity: 5 });

      expect(response.status).toBe(400);
    });

    it('deve retornar 400 se o ajuste resultar em estoque negativo', async () => {
      const response = await request(app)
        .post(`/admin/products/${product.id}/stock`)
        .set('Cookie', adminCookie)
        .send({ quantity: -100, reason: 'Invalid adjustment' }); // Estoque atual é 12

      expect(response.status).toBe(400);
      expect(response.body.error).toBe(
        'Estoque insuficiente para o produto: Stock Test Product.'
      );
    });

    it('deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app)
        .post(`/admin/products/${product.id}/stock`)
        .send({ quantity: 5, reason: 'Test' });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /admin/products/:id/stock/history', () => {
    it('deve retornar o histórico de movimentação de estoque para um produto', async () => {
      const response = await request(app)
        .get(`/admin/products/${product.id}/stock/history`)
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      // Após os dois ajustes acima, deve haver 2 movimentos
      expect(response.body.length).toBe(2);
      expect(response.body[0].quantityChange).toBe(-3); // Ordenado por data descrescente
      expect(response.body[1].quantityChange).toBe(5);
    });

    it('deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app).get(
        `/admin/products/${product.id}/stock/history`
      );
      expect(response.status).toBe(401);
    });

    it('deve retornar 404 para um produto inexistente', async () => {
      const nonExistentId = 999999;
      const response = await request(app)
        .get(`/admin/products/${nonExistentId}/stock/history`)
        .set('Cookie', adminCookie);

      expect(response.status).toBe(404);
    });
  });
});
