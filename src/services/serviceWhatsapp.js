import AppEventEmitter from '../events/AppEventEmitter.js';
import { AppEvents } from '../events/events.js';
import logger from '../config/logger.js';

class WhatsappService {
  /**
   * Processa a mensagem de entrada do webhook do Twilio.
   * @param {object} payload - O corpo da requisição vindo do Twilio.
   */
  handleIncomingMessage(payload) {
    try {
      const from = payload.From; // Ex: 'whatsapp:+14155238886'
      const to = payload.To; // Ex: 'whatsapp:+15005550006'
      const body = payload.Body;

      logger.info(`[WhatsappService] Mensagem recebida de ${from}: "${body}"`);

      AppEventEmitter.emit(AppEvents.WHATSAPP_MESSAGE_RECEIVED, {
        from,
        to,
        body,
        originalPayload: payload,
      });

      return { success: true, message: 'Message processed' };
    } catch (error) {
      logger.error(
        `[WhatsappService] Erro ao processar mensagem recebida: ${error.message}`
      );
      return { success: false, message: 'Failed to process message' };
    }
  }
}

export default new WhatsappService();
