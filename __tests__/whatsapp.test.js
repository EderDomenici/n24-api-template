import request from 'supertest';
import app from '../src/app.js';
import WhatsappProvider from '../src/providers/WhatsappProvider.js';
import AppEventEmitter from '../src/events/AppEventEmitter.js';
import { AppEvents } from '../src/events/events.js';

// Mock do WhatsappProvider para não enviar mensagens reais durante os testes
jest.mock('../src/providers/WhatsappProvider.js', () => ({
  sendMessage: jest.fn().mockResolvedValue({ sid: 'SM-test-sid' }),
}));

describe('Integração com Webhook do WhatsApp', () => {
  let emitSpy;

  beforeEach(() => {
    // Limpa os mocks antes de cada teste
    jest.clearAllMocks();
    // Espiona o método 'emit' para verificar se os eventos são disparados
    emitSpy = jest.spyOn(AppEventEmitter, 'emit');
  });

  afterEach(() => {
    // Restaura o spy depois de cada teste
    emitSpy.mockRestore();
  });

  it('deve receber uma mensagem, disparar uma mensagem de boas-vindas e responder com 200 OK', async () => {
    const twilioPayload = {
      From: 'whatsapp:+5511999998888',
      To: 'whatsapp:+14155238886',
      Body: 'Olá, tudo bem?',
      MessageSid: 'SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    };

    const response = await request(app)
      .post('/whatsapp/webhook')
      .send(twilioPayload);

    // 1. Verifica se a resposta para o Twilio está correta
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/xml');
    expect(response.text).toBe(
      '<?xml version="1.0" encoding="UTF-8"?><Response/>'
    );

    // 2. Verifica se o evento WHATSAPP_MESSAGE_RECEIVED foi emitido corretamente
    expect(emitSpy).toHaveBeenCalledWith(AppEvents.WHATSAPP_MESSAGE_RECEIVED, {
      from: twilioPayload.From,
      to: twilioPayload.To,
      body: twilioPayload.Body,
      originalPayload: twilioPayload,
    });

    // 3. Verifica se a mensagem de boas-vindas foi enviada
    // O listener é assíncrono, então damos um pequeno tempo para ele executar
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(WhatsappProvider.sendMessage).toHaveBeenCalledTimes(1);

    const sendMessageCall = WhatsappProvider.sendMessage.mock.calls[0];
    const recipient = sendMessageCall[0];
    const messageBody = sendMessageCall[1];

    expect(recipient).toBe(twilioPayload.From); // A resposta deve ser para quem enviou
    expect(messageBody).toMatch(/Bem-vindo\(a\) à N24!/); // Verifica se contém a mensagem de boas-vindas
    expect(messageBody).toContain(process.env.CLIENT_URL); // Verifica se contém o link do catálogo
  });
});
