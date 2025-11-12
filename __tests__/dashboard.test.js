import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma } from '../src/database/prisma.js';

describe('API de Dashboard', () => {
  let adminCookie;
  let server;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();
  });

  afterAll(async () => {
    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  describe('Caminhos Felizes', () => {
    it('GET /admin/dashboard/summary - deve retornar os dados de resumo', async () => {
      const response = await request(app)
        .get('/admin/dashboard/summary')
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('summary');
      expect(response.body.summary).toHaveProperty('pendingOrders');
      expect(response.body.summary).toHaveProperty('salesToday');
      expect(response.body.summary).toHaveProperty('totalActiveProducts');
      expect(response.body.summary).toHaveProperty('uniqueCustomers');
    });

    it('GET /admin/dashboard/sales-chart - deve retornar os dados do gráfico de vendas', async () => {
      const response = await request(app)
        .get('/admin/dashboard/sales-chart')
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Caminhos de Exceção e Erros', () => {
    it('GET /admin/dashboard/summary - deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app).get('/admin/dashboard/summary');
      expect(response.status).toBe(401);
    });

    it('GET /admin/dashboard/sales-chart - deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app).get('/admin/dashboard/sales-chart');
      expect(response.status).toBe(401);
    });
  });
});
