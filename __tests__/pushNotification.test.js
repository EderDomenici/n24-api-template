import { jest } from '@jest/globals';
import { prisma } from '../src/database/prisma.js';

const mockWebpush = {
  sendNotification: jest.fn(),
};

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

jest.unstable_mockModule('../src/config/webpush.js', () => ({
  default: mockWebpush,
}));

jest.unstable_mockModule('../src/config/logger.js', () => ({
  default: mockLogger,
}));

// Import the service after mocking its dependencies
const { default: pushNotificationService } = await import(
  '../src/services/pushNotification.service.js'
);

describe('Serviço de Notificação Push', () => {
  let user;

  beforeAll(async () => {
    // Cria um usuário mock para o teste
    user = await prisma.user.create({
      data: {
        name: 'Test User',
        email: `test.user.${Date.now()}@example.com`,
        password: 'password',
        active: true,
      },
    });
  });

  beforeEach(() => {
    // Limpa todos os mocks antes de cada teste
    jest.clearAllMocks();
  });

  describe('salvarInscricao', () => {
    it('deve salvar uma nova inscrição de push', async () => {
      const subscription = {
        endpoint: 'https://example.com/endpoint1',
        keys: {
          p256dh: 'p256dh_key',
          auth: 'auth_key',
        },
      };

      await pushNotificationService.saveSubscription(user.id, subscription);

      const dbSubscription = await prisma.pushSubscription.findFirst({
        where: { userId: user.id },
      });

      expect(dbSubscription).not.toBeNull();
      expect(dbSubscription.endpoint).toBe(subscription.endpoint);
      expect(dbSubscription.p256dh).toBe(subscription.keys.p256dh);
    });

    it('deve atualizar uma inscrição de push existente', async () => {
      const subscription = {
        endpoint: 'https://example.com/endpoint2',
        keys: {
          p256dh: 'p256dh_key_initial',
          auth: 'auth_key_initial',
        },
      };
      await pushNotificationService.saveSubscription(user.id, subscription);

      const updatedSubscription = {
        ...subscription,
        keys: {
          p256dh: 'p256dh_key_updated',
          auth: 'auth_key_updated',
        },
      };
      await pushNotificationService.saveSubscription(
        user.id,
        updatedSubscription
      );

      const dbSubscription = await prisma.pushSubscription.findFirst({
        where: { endpoint: subscription.endpoint },
      });

      expect(dbSubscription.p256dh).toBe(updatedSubscription.keys.p256dh);
    });
  });

  describe('deletarInscricao', () => {
    it('deve deletar todas as inscrições de um usuário', async () => {
      const subscription1 = {
        endpoint: 'https://example.com/endpoint3',
        keys: { p256dh: 'p256dh_key', auth: 'auth_key' },
      };
      await pushNotificationService.saveSubscription(user.id, subscription1);

      await pushNotificationService.deleteSubscription(user.id);

      const dbSubscriptions = await prisma.pushSubscription.findMany({
        where: { userId: user.id },
      });

      expect(dbSubscriptions.length).toBe(0);
    });
  });

  describe('enviarNotificacao', () => {
    it('deve chamar webpush.sendNotification com o payload correto', async () => {
      const subscription = {
        id: 1,
        userId: user.id,
        endpoint: 'https://example.com/endpoint4',
        p256dh: 'p256dh_key',
        auth: 'auth_key',
      };
      const payload = { title: 'Test Notification' };

      mockWebpush.sendNotification.mockResolvedValueOnce();

      await pushNotificationService.sendNotification(subscription, payload);

      expect(mockWebpush.sendNotification).toHaveBeenCalledWith(
        {
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth },
        },
        JSON.stringify(payload)
      );
    });

    it('deve deletar a inscrição se webpush.sendNotification lançar um erro 410', async () => {
      const subscriptionData = {
        endpoint: 'https://example.com/endpoint5',
        keys: { p256dh: 'p256dh_key', auth: 'auth_key' },
      };
      const savedSub = await pushNotificationService.saveSubscription(
        user.id,
        subscriptionData
      );

      const error = new Error('Gone');
      error.statusCode = 410;
      mockWebpush.sendNotification.mockRejectedValueOnce(error);

      await expect(
        pushNotificationService.sendNotification(savedSub, {})
      ).rejects.toThrow('Gone');

      const dbSubscription = await prisma.pushSubscription.findUnique({
        where: { id: savedSub.id },
      });

      expect(dbSubscription).toBeNull();
    });
  });

  describe('notificarNovoPedido', () => {
    it('deve enviar notificações para todas as inscrições de administradores ativos', async () => {
      const adminUser = await prisma.user.create({
        data: {
          name: 'Admin User',
          email: `admin.user.${Date.now()}@example.com`,
          password: 'password',
          active: true,
        },
      });
      const subscription = {
        endpoint: 'https://example.com/admin_endpoint',
        keys: { p256dh: 'p256dh_key', auth: 'auth_key' },
      };
      await pushNotificationService.saveSubscription(
        adminUser.id,
        subscription
      );

      const order = {
        id: 123,
        customerName: 'Test Customer',
        totalPrice: 99.99,
      };

      mockWebpush.sendNotification.mockResolvedValue();

      await pushNotificationService.notifyNewOrder(order);

      expect(mockWebpush.sendNotification).toHaveBeenCalled();
    });

    it('não deve lançar erro se nenhuma inscrição for encontrada', async () => {
      await prisma.pushSubscription.deleteMany({});
      const order = {
        id: 124,
        customerName: 'Another Customer',
        totalPrice: 50,
      };

      await expect(
        pushNotificationService.notifyNewOrder(order)
      ).resolves.not.toThrow();
    });
  });
});
