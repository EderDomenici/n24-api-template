import express from 'express';
import controllerOrder from '../controllers/controllerOrder.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  updateOrderStatusRequestSchema,
  orderIdRequestSchema,
  indexOrdersQuerySchema,
} from '../validators/validatorOrder.js';

const routes = express.Router();

routes.use(authMiddleware);

// ADMIN ROUTES

/**
 * @openapi
 * /admin/orders:
 *   get:
 *     summary: (Admin) Lista todos os pedidos
 *     tags: [Admin Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: ['pendente', 'aceito', 'em_preparo', 'enviado', 'entregue', 'cancelado'] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string, description: "Busca por nome ou telefone do cliente" }
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AdminOrder'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     total: { type: integer }
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     totalPages: { type: integer }
 */
routes.get('/', validate(indexOrdersQuerySchema), controllerOrder.adminIndex);

/**
 * @openapi
 * /admin/orders/{id}:
 *   get:
 *     summary: (Admin) Detalhe de um pedido
 *     tags: [Admin Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminOrderDetail'
 *       '404': { description: Não encontrado }
 */
routes.get(
  '/:id',
  validate(orderIdRequestSchema),
  controllerOrder.adminShowOrder
);

/**
 * @openapi
 * /admin/orders/{id}:
 *   patch:
 *     summary: (Admin) Atualiza status do pedido
 *     tags: [Admin Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: ['pendente', 'aceito', 'em_preparo', 'enviado', 'entregue', 'cancelado'] }
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/AdminOrder' }
 */
routes.patch(
  '/:id',
  validate(updateOrderStatusRequestSchema),
  controllerOrder.adminUpdateStatus
);

/**
 * @openapi
 * /admin/orders/{id}/cancel:
 *   delete:
 *     summary: (Admin) Cancela um pedido
 *     tags: [Admin Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/AdminOrder' }
 */
routes.delete(
  '/:id/cancel',
  validate(orderIdRequestSchema),
  controllerOrder.adminCancelOrder
);

export default routes;
