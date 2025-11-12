import request from 'supertest';
import app from '../src/app.js';
import { loginAsAdmin } from './helpers.js';
import { disconnectPrisma, prisma } from '../src/database/prisma.js';

describe('API de Configurações', () => {
  let adminCookie;
  let server;

  beforeAll(async () => {
    server = app.listen();
    adminCookie = await loginAsAdmin();

    // Cria configurações iniciais para o teste
    await prisma.setting.createMany({
      data: [
        { key: 'store_name', value: 'Test Store' },
        { key: 'store_phone', value: '1234567890' },
        { key: 'is_public', value: 'true' }, // Uma configuração pública
        { key: 'secret_key', value: 'a-secret-value' }, // Uma configuração privada
      ],
      skipDuplicates: true,
    });
  });

  afterAll(async () => {
    // Limpa as configurações
    await prisma.setting.deleteMany({});
    await disconnectPrisma();
    await new Promise((resolve) => server.close(resolve));
  });

  describe('API Pública (/settings/public)', () => {
    it('GET /settings/public - deve retornar apenas as configurações públicas', async () => {
      const response = await request(app).get('/settings/public');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('store_name', 'Test Store');
      expect(response.body).toHaveProperty('store_phone', '1234567890');
      // Não deve incluir configurações privadas
      expect(response.body).not.toHaveProperty('secret_key');
    });
  });

  describe('API de Administração (/admin/settings)', () => {
    // Caminhos Felizes
    it('PUT /admin/settings - deve criar ou atualizar configurações', async () => {
      const settingsPayload = {
        store_name: 'My Awesome Store',
        delivery_fee: '10.50',
      };

      const response = await request(app)
        .put('/admin/settings')
        .set('Cookie', adminCookie)
        .send(settingsPayload);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('store_name', 'My Awesome Store');
      expect(response.body).toHaveProperty('delivery_fee', '10.50');
    });

    it('GET /admin/settings - deve retornar todas as configurações para um administrador', async () => {
      const response = await request(app)
        .get('/admin/settings')
        .set('Cookie', adminCookie);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('store_name', 'My Awesome Store');
      expect(response.body).toHaveProperty('delivery_fee', '10.50');
      expect(response.body).toHaveProperty('secret_key'); // Administradores devem ver todas as chaves
    });

    // Caminhos de Exceção
    it('GET /admin/settings - deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app).get('/admin/settings');
      expect(response.status).toBe(401);
    });

    it('PUT /admin/settings - deve retornar 401 para usuário não autenticado', async () => {
      const response = await request(app)
        .put('/admin/settings')
        .send({ new_setting: 'new_value' });

      expect(response.status).toBe(401);
    });

    it('PUT /admin/settings - deve retornar 400 para dados inválidos', async () => {
      const invalidPayload = {
        store_name: { nested: 'object' }, // Valor inválido, deveria ser uma string
      };

      const response = await request(app)
        .put('/admin/settings')
        .set('Cookie', adminCookie)
        .send(invalidPayload);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });
});
