import { prisma } from '../database/prisma.js';
import webpush from '../config/webpush.js';
import logger from '../config/logger.js';

class PushNotificationService {
  async salvarInscricao(userId, subscription) {
    try {
      const result = await prisma.pushSubscription.upsert({
        where: {
          userId_endpoint: {
            userId: userId,
            endpoint: subscription.endpoint,
          },
        },
        update: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
        create: {
          userId: userId,
          endpoint: subscription.endpoint,
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      });

      logger.info(`Push subscription salva para user ${userId}`);
      return result;
    } catch (error) {
      logger.error('Erro ao salvar subscription:', error);
      throw error;
    }
  }

  async deletarInscricao(userId) {
    try {
      await prisma.pushSubscription.deleteMany({
        where: { userId },
      });

      logger.info(`Push subscriptions removidas para user ${userId}`);
    } catch (error) {
      logger.error('Erro ao deletar subscription:', error);
      throw error;
    }
  }

  async obterInscricoesDeAdminsAtivos() {
    try {
      return await prisma.pushSubscription.findMany({
        where: {
          user: {
            active: true,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    } catch (error) {
      logger.error('Erro ao buscar subscriptions:', error);
      return [];
    }
  }

  async enviarNotificacao(subscription, payload) {
    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh,
        auth: subscription.auth,
      },
    };

    try {
      await webpush.sendNotification(pushSubscription, JSON.stringify(payload));
      logger.info(`Notificação enviada para user ${subscription.userId}`);
    } catch (error) {
      logger.error(
        `Erro ao enviar notificação para user ${subscription.userId}:`,
        error
      );

      if (error.statusCode === 410) {
        await prisma.pushSubscription.delete({
          where: { id: subscription.id },
        });
        logger.info(`Subscription expirada removida: ${subscription.id}`);
      }

      throw error;
    }
  }

  async notificarNovoPedido(order) {
    const subscriptions = await this.obterInscricoesDeAdminsAtivos();

    if (subscriptions.length === 0) {
      logger.info('Nenhum admin inscrito para receber notificações');
      return;
    }

    const payload = {
      title: '🛒 Novo Pedido!',
      body: `Pedido #${order.id} de ${order.customerName} - R$ ${order.totalPrice?.toFixed(2) || '0.00'}`,
      type: 'new_order',
      orderId: order.id,
      tag: `order-${order.id}`,
      requireInteraction: true,
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      data: {
        url: `/admin/orders/${order.id}`,
      },
    };

    const promises = subscriptions.map((sub) =>
      this.enviarNotificacao(sub, payload).catch((err) => {
        logger.error(`Falha ao enviar para user ${sub.userId}:`, err.message);
      })
    );

    await Promise.allSettled(promises);
    logger.info(
      `Notificações de novo pedido enviadas para ${subscriptions.length} admins`
    );
  }

  async notificarEstoqueBaixo(product) {
    const subscriptions = await this.obterInscricoesDeAdminsAtivos();

    if (subscriptions.length === 0) return;

    const payload = {
      title: '⚠️ Estoque Baixo',
      body: `${product.name} está com apenas ${product.inStock} unidades`,
      type: 'low_stock',
      productId: product.id,
      tag: `stock-${product.id}`,
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      data: {
        url: `/admin/products/${product.id}`,
      },
    };

    const promises = subscriptions.map((sub) =>
      this.enviarNotificacao(sub, payload).catch((err) => {
        logger.error(`Falha ao enviar para user ${sub.userId}:`, err.message);
      })
    );

    await Promise.allSettled(promises);
    logger.info(
      `Notificações de estoque baixo enviadas para ${subscriptions.length} admins`
    );
  }

  async notificarMudancaDeStatusDoPedido(order, newStatus) {
    const subscriptions = await this.obterInscricoesDeAdminsAtivos();

    if (subscriptions.length === 0) return;

    const statusEmoji = {
      pendente: '⏳',
      aceito: '✅',
      em_preparo: '👨‍🍳',
      enviado: '🚚',
      entregue: '🎉',
      cancelado: '❌',
    };

    const payload = {
      title: `${statusEmoji[newStatus]} Pedido #${order.id}`,
      body: `Status alterado para: ${newStatus.toUpperCase()}`,
      type: 'order_status_changed',
      orderId: order.id,
      status: newStatus,
      tag: `order-${order.id}`,
      icon: '/icon-192x192.png',
      data: {
        url: `/admin/orders/${order.id}`,
      },
    };

    const promises = subscriptions.map((sub) =>
      this.enviarNotificacao(sub, payload).catch((err) => {
        logger.error(`Falha ao enviar para user ${sub.userId}:`, err.message);
      })
    );

    await Promise.allSettled(promises);
  }
}

export default new PushNotificationService();
