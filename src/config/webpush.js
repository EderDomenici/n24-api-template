import webpush from 'web-push';
import logger from './logger.js';

const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:admin@n24.com';

if (!vapidPublicKey || !vapidPrivateKey) {
  logger.warn(
    '⚠️ VAPID keys não configuradas. Push notifications desabilitadas.'
  );
} else {
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  logger.info('✅ Web Push configurado com sucesso');
}

export default webpush;
