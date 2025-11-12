import pushNotificationService from '../services/pushNotification.service.js';
import logger from '../config/logger.js';

export const saveSubscription = async (req, res) => {
  try {
    const { subscription } = req.body;
    const userId = req.user.id;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({ error: 'Subscription inválida' });
    }

    await pushNotificationService.saveSubscription(userId, subscription);

    res.json({ message: 'Subscription salva com sucesso' });
  } catch (error) {
    logger.error('Erro ao salvar subscription:', error);
    res.status(500).json({ error: 'Erro ao salvar subscription' });
  }
};

export const deleteSubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    await pushNotificationService.deleteSubscription(userId);

    res.json({ message: 'Subscription removida com sucesso' });
  } catch (error) {
    logger.error('Erro ao remover subscription:', error);
    res.status(500).json({ error: 'Erro ao remover subscription' });
  }
};

export const getVapidPublicKey = async (req, res) => {
  res.json({
    publicKey: process.env.VAPID_PUBLIC_KEY,
  });
};
