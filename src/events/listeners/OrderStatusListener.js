import AppEventEmitter from '../AppEventEmitter.js';
import { AppEvents } from '../events.js';
import WhatsappProvider from '../../providers/WhatsappProvider.js';
import { statusMessages } from '../../utils/statusMessages.js';
import { formatNumber } from '../../utils/formatNumber.js';
import logger from '../../config/logger.js';

class OrderStatusListener {
  register() {
    AppEventEmitter.on(AppEvents.NEW_ORDER_CREATED, this.handle.bind(this));
    AppEventEmitter.on(AppEvents.ORDER_STATUS_UPDATED, this.handle.bind(this));
    AppEventEmitter.on(AppEvents.ORDER_CANCELED, this.handle.bind(this));
  }

  async handle(order) {
    if (!order) {
      logger.warn(
        '[OrderStatusListener] Evento recebido sem "order" no payload.'
      );

      return;
    }

    let to;

    try {
      const message = statusMessages(order);

      to = formatNumber(order.customerPhone);

      if (!to) {
        logger.warn(
          `[OrderStatusListener] Não foi possível determinar o número de telefone do cliente para o pedido ${order.id}. Mensagem de status não enviada.`
        );

        return;
      }

      const response = await WhatsappProvider.sendMessage(to, message);

      logger.info(
        `[OrderStatusListener] Mensagem de status do pedido ${order.id} enviada para ${to} SIDE: ${response.id}}`
      );
    } catch (e) {
      logger.error(
        `[OrderStatusListener] Erro ao enviar mensagem de status do pedido ${order.id} para ${to}: ${e}`
      );

      AppEventEmitter.emit(AppEvents.NOTIFICATION_SEND_FAILED, {
        orderId: order.id,

        phone: to,

        error: e.message,
      });
    }
  }
}

export default new OrderStatusListener();
