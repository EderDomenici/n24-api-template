import express from 'express';
import controllerSetting from '../controllers/controllerSetting.js';

const routes = express.Router();

/**
 * @openapi
 * /settings/public:
 *   get:
 *     summary: Busca configurações públicas da loja (sem autenticação)
 *     description: Retorna APENAS configurações públicas e não sensíveis da loja que os clientes precisam saber
 *     tags: [Public Settings]
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 store_name:
 *                   type: string
 *                   example: "N24 Tabacaria"
 *                 store_phone:
 *                   type: string
 *                   example: "18997398258"
 *                 store_address:
 *                   type: string
 *                   example: "Rua das Flores, 1098, Centro"
 *                 delivery_fee:
 *                   type: string
 *                   example: "5.00"
 *                 free_delivery_minimum:
 *                   type: string
 *                   example: "50.00"
 *                 min_order_value:
 *                   type: string
 *                   example: "8.00"
 *                 max_delivery_distance:
 *                   type: string
 *                   example: "10"
 *                 allow_pickup:
 *                   type: string
 *                   example: "true"
 *                 monday_open:
 *                   type: string
 *                   example: "08:00"
 *                 monday_close:
 *                   type: string
 *                   example: "18:00"
 *                 monday_closed:
 *                   type: string
 *                   example: "false"
 *                 thursday_closed:
 *                   type: string
 *                   example: "true"
 *                 store_status:
 *                   type: string
 *                   enum: [open, closed, busy]
 *                   example: "open"
 *                   description: "Status calculado automaticamente baseado nos horários"
 */
routes.get('/public', controllerSetting.getPublicSettings);

export default routes;
