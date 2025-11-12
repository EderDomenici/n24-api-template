import eventEmitter from '../AppEventEmitter.js';
import pushNotificationService from '../../services/pushNotification.service.js';
import logger from '../../config/logger.js';

export function registerOrderPushListeners() {
  // Novo pedido criado
  eventEmitter.on('order:created', async (order) => {
    try {
      await pushNotificationService.notifyNewOrder(order);
    } catch (error) {
      logger.error('Erro ao enviar notificação de novo pedido:', error);
    }
  });

  // Status do pedido mudou
  eventEmitter.on('order:status_changed', async ({ order, newStatus }) => {
    try {
      await pushNotificationService.notifyOrderStatusChanged(order, newStatus);
    } catch (error) {
      logger.error('Erro ao enviar notificação de mudança de status:', error);
    }
  });

  // Estoque baixo
  eventEmitter.on('product:low_stock', async (product) => {
    try {
      await pushNotificationService.notifyLowStock(product);
    } catch (error) {
      logger.error('Erro ao enviar notificação de estoque baixo:', error);
    }
  });

  logger.info('Order push listeners registrados');
}
