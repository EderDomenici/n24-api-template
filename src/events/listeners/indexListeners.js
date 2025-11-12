import logger from '../../config/logger.js';
import OrderStatusListener from './OrderStatusListener.js';
import WhatsappMessageListener from './WhatsappMessageListener.js';
import { registerOrderPushListeners } from './OrderPushListener.js';

export function registerListeners() {
  logger.info('[indexListeners] Registrando listeners de eventos');

  OrderStatusListener.register();
  WhatsappMessageListener.register();
  registerOrderPushListeners();

  logger.info('[indexListeners] Listeners de eventos registrados com sucesso');
}
