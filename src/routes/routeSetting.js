import express from 'express';
import controllerSetting from '../controllers/controllerSetting.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { updateSettingsSchema } from '../validators/validatorSetting.js';

const routes = express.Router();

routes.use(authMiddleware);

/**
 * @openapi
 * /admin/settings:
 *   get:
 *     summary: (Protected) Busca todas as configurações da loja
 *     tags: [Admin Settings]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Setting'
 */
routes.get('/', controllerSetting.getSettings);

/**
 * @openapi
 * /admin/settings:
 *   put:
 *     summary: (Protected) Cria ou atualiza múltiplas configurações
 *     tags: [Admin Settings]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Setting'
 *           example:
 *             settingKey1: "value1"
 *             settingKey2: "value2"
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Setting'
 */
routes.put(
  '/',
  validate(updateSettingsSchema),
  controllerSetting.updateSettings
);

export default routes;
