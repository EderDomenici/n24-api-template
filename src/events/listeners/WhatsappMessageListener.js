import AppEventEmitter from '../AppEventEmitter.js';
import { AppEvents } from '../events.js';
import WhatsappProvider from '../../providers/WhatsappProvider.js';
import logger from '../../config/logger.js';

class WhatsappMessageListener {
  register() {
    AppEventEmitter.on(
      AppEvents.WHATSAPP_MESSAGE_RECEIVED,
      this.handle.bind(this)
    );
  }

  /**
   * @param {object} payload
   * @param {string} payload.from - Número que enviou a mensagem.
   * @param {string} payload.body - Conteúdo da mensagem.
   * @param {object} payload.originalPayload - O objeto de mensagem original de whatsapp-web.js.
   */
  async handle({ originalPayload }) {
    const from = originalPayload.from;
    const body = originalPayload.body;

    logger.info(
      `[WhatsappMessageListener] Processando mensagem de ${from}: "${body}"`
    );

    try {
      const greeting = this.getGreeting();
      const catalogLink = process.env.CLIENT_URL;

      if (!catalogLink) {
        logger.warn(
          '[WhatsappMessageListener] A variável de ambiente CLIENT_URL não está definida. O link do catálogo não será enviado.'
        );
      }

      const message = `${greeting} Seja bem-vindo(a) à Narguile 24 Horas!

Nossa equipe está agora automatizada para melhor atendê-lo(a).

Para explorar nosso catálogo completo de produtos e fazer seu pedido de forma rápida e conveniente, acesse nosso site:
${catalogLink || 'o nosso catálogo online'}

Estamos à disposição para qualquer dúvida!`;

      await originalPayload.reply(message);

      logger.info(
        `[WhatsappMessageListener] Mensagem de boas-vindas enviada para ${from}.`
      );
    } catch (error) {
      logger.error(
        `[WhatsappMessageListener] Erro ao enviar mensagem de boas-vindas para ${from}: ${error.message}`
      );
      AppEventEmitter.emit(AppEvents.NOTIFICATION_SEND_FAILED, {
        phone: from,
        error: error.message,
        context: 'Welcome Message',
      });
    }
  }

  /**
   * Retorna uma saudação baseada na hora atual.
   * @returns {string}
   */
  getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return 'Bom dia!';
    } else if (hour >= 12 && hour < 18) {
      return 'Boa tarde!';
    } else {
      return 'Boa noite!';
    }
  }
}

export default new WhatsappMessageListener();
