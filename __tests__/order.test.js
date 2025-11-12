import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma, prisma } from '../src/database/prisma.js';

describe('API de Pedidos', () => {
  let adminCookie;
  let server;
  let createdProduct;
  let createdOrder;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();

    // Cria um produto para ser usado nos pedidos
    createdProduct = await prisma.product.create({
      data: {
        name: `Test Product for Order ${Date.now()}`,
        price: 10.99,
        inStock: 100,
        brand: 'Test Brand',
      },
    });
  });

  afterAll(async () => {
    // Limpa os dados de teste criados na ordem correta para evitar violações de chave estrangeira
    await prisma.stockMovement.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.user.deleteMany({});

    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  describe('API da Loja (/orders)', () => {
    it('POST /orders - deve criar um novo pedido e diminuir o estoque', async () => {
      const orderPayload = {
        customer_name: 'Test Customer',
        customer_phone: '1234567890',
        delivery_address: '123 Test St',
        OrderItem: [
          {
            id: createdProduct.id,
            quantity: 2,
          },
        ],
      };

      const response = await request(app).post('/orders').send(orderPayload);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty(
        'message',
        'Pedido criado com sucesso!'
      );
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      createdOrder = response.body.data;

      // Verifica a dedução do estoque
      const updatedProduct = await prisma.product.findUnique({
        where: { id: createdProduct.id },
      });
      expect(updatedProduct.inStock).toBe(98);

      // Verifica o registro de movimento de estoque
      const movement = await prisma.stockMovement.findFirst({
        where: {
          productId: createdProduct.id,
          orderId: createdOrder.id,
        },
      });
      expect(movement).not.toBeNull();
      expect(movement.quantityChange).toBe(-2);
      expect(movement.reason).toBe('ORDER_CREATED');
    });

    it('GET /orders/{id} - deve recuperar um pedido existente', async () => {
      const response = await request(app).get(`/orders/${createdOrder.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', createdOrder.id);
    });

    it('POST /orders - deve retornar 400 para dados inválidos', async () => {
      const response = await request(app)
        .post('/orders')
        .send({ customerName: 'Test' }); // Campos obrigatórios ausentes

      expect(response.status).toBe(400);
    });

    it('GET /orders/{id} - deve retornar 404 para pedido inexistente', async () => {
      const response = await request(app).get('/orders/999999');
      expect(response.status).toBe(404);
    });
  });

  describe('API de Administração (/admin/orders)', () => {
    it('GET /admin/orders - deve retornar uma lista de pedidos', async () => {
      const response = await request(app)
        .get('/admin/orders')
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('GET /admin/orders/{id} - deve recuperar um único pedido', async () => {
      const response = await request(app)
        .get(`/admin/orders/${createdOrder.id}`)
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', createdOrder.id);
    });

    it('PATCH /admin/orders/{id} - deve atualizar o status do pedido', async () => {
      const response = await request(app)
        .patch(`/admin/orders/${createdOrder.id}`)
        .set('Cookie', adminCookie)
        .send({ status: 'aceito' });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('aceito');
    });

    it('DELETE /admin/orders/{id}/cancel - deve cancelar um pedido e reabastecer os produtos', async () => {
      // Cria um produto e pedido dedicados para este teste para garantir o isolamento
      const productForCancelTest = await prisma.product.create({
        data: {
          name: 'Cancel Test Product',
          price: 25.0,
          inStock: 10,
          brand: 'Cancel Brand',
        },
      });

      const orderToCancel = await prisma.order.create({
        data: {
          customerName: 'Cancel Customer',
          customerPhone: '9876543210',
          deliveryAddress: '456 Cancel Ave',
          status: 'pendente',
          OrderItem: {
            create: {
              productId: productForCancelTest.id,
              quantity: 3,
              priceAtPurchase: 25.0,
            },
          },
        },
      });
      // Decrementa manualmente o estoque para a configuração do teste
      await prisma.product.update({
        where: { id: productForCancelTest.id },
        data: { inStock: { decrement: 3 } },
      });

      const response = await request(app)
        .delete(`/admin/orders/${orderToCancel.id}/cancel`)
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('cancelado');

      // Verifica se o estoque foi reabastecido
      const updatedProduct = await prisma.product.findUnique({
        where: { id: productForCancelTest.id },
      });
      expect(updatedProduct.inStock).toBe(10);

      // Verifica o registro de movimento de estoque
      const movement = await prisma.stockMovement.findFirst({
        where: {
          productId: productForCancelTest.id,
          orderId: orderToCancel.id,
          reason: 'ORDER_CANCELED',
        },
      });
      expect(movement).not.toBeNull();
      expect(movement.quantityChange).toBe(3);
    });

    it('GET /admin/orders - deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app).get('/admin/orders');
      expect(response.status).toBe(401);
    });

    it('PATCH /admin/orders/{id} - deve retornar 404 para pedido inexistente', async () => {
      const response = await request(app)
        .patch('/admin/orders/999999')
        .set('Cookie', adminCookie)
        .send({ status: 'aceito' });

      expect(response.status).toBe(404);
    });
  });
});
