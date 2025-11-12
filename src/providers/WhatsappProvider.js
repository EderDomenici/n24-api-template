import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';
import logger from '../config/logger.js';
import AppEventEmitter from '../events/AppEventEmitter.js';
import { AppEvents } from '../events/events.js';

class WhatsappProvider {
  constructor() {
    const puppeteerOptions = {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
      ],
    };

    if (process.env.NODE_ENV === 'production') {
      puppeteerOptions.executablePath = '/usr/bin/chromium-browser';
    }

    this.client = new Client({
      authStrategy: new LocalAuth({ dataPath: 'tmp/whatsapp-session' }),
      puppeteer: puppeteerOptions,
    });

    this.initialize();
  }

  initialize() {
    logger.info('[WhatsappProvider] Inicializando cliente do WhatsApp...');

    this.client.on('qr', (qr) => {
      logger.info(
        '[WhatsappProvider] QR Code recebido. Escaneie com seu celular.'
      );

      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qr)}&size=200x200`;
      logger.info(`[WhatsappProvider] Link para o QR Code: ${qrCodeUrl}`);
      qrcode.generate(qr, { small: true });
    });

    this.client.on('ready', () => {
      logger.info(
        '[WhatsappProvider] Cliente do WhatsApp está pronto e conectado!'
      );
    });

    this.client.on('auth_failure', (msg) => {
      logger.error(`[WhatsappProvider] Falha na autenticação: ${msg}`);
    });

    this.client.on('disconnected', (reason) => {
      logger.warn(`[WhatsappProvider] Cliente desconectado: ${reason}`);
    });

    this.client.on('message', async (message) => {
      try {
        const contact = await message.getContact();
        const fromNumber = contact.id._serialized;

        AppEventEmitter.emit(AppEvents.WHATSAPP_MESSAGE_RECEIVED, {
          from: fromNumber,
          to: message.to,
          body: message.body,
          originalPayload: message,
        });
      } catch (e) {
        logger.error(
          `[WhatsappProvider] Erro ao processar mensagem recebida: ${e.message}`
        );
      }
    });

    this.client.initialize().catch((err) => {
      logger.error(`[WhatsappProvider] Erro ao inicializar o cliente: ${err}`);
    });
  }

  /**
   * Envia uma mensagem para um número específico.
   * @param {string} to - Número do destinatário (ex: '5511999998888').
   * @param {string} message - Conteúdo da mensagem.
   */
  async sendMessage(to, message) {
    try {
      const formattedNumber = `${to.replace('+', '')}@c.us`;

      const response = await this.client.sendMessage(formattedNumber, message);
      logger.info(`[WhatsappProvider] Mensagem enviada para ${to}`);
      return response;
    } catch (e) {
      logger.error(
        `[WhatsappProvider] Erro ao enviar mensagem para ${to}: ${e.message}`
      );
      return null;
    }
  }
}

export default new WhatsappProvider();
