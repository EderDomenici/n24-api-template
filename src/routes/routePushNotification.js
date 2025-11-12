import { Router } from 'express';
import * as pushController from '../controllers/pushSubscription.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

/**
 * @swagger
 * /admin/push-subscription:
 *   post:
 *     summary: Salvar subscription de push notification
 *     tags: [Push Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               subscription:
 *                 type: object
 *                 properties:
 *                   endpoint:
 *                     type: string
 *                   keys:
 *                     type: object
 *                     properties:
 *                       p256dh:
 *                         type: string
 *                       auth:
 *                         type: string
 *     responses:
 *       200:
 *         description: Subscription salva com sucesso
 *       400:
 *         description: Subscription inválida
 *       500:
 *         description: Erro ao salvar subscription
 */
router.post(
  '/push-subscription',
  authMiddleware,
  pushController.saveSubscription
);

/**
 * @swagger
 * /admin/push-subscription:
 *   delete:
 *     summary: Remover subscription de push notification
 *     tags: [Push Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription removida com sucesso
 *       500:
 *         description: Erro ao remover subscription
 */
router.delete(
  '/push-subscription',
  authMiddleware,
  pushController.deleteSubscription
);

/**
 * @swagger
 * /admin/vapid-public-key:
 *   get:
 *     summary: Obter VAPID public key para push notifications
 *     tags: [Push Notifications]
 *     responses:
 *       200:
 *         description: VAPID public key retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 publicKey:
 *                   type: string
 */
router.get('/vapid-public-key', pushController.getVapidPublicKey);

export default router;
