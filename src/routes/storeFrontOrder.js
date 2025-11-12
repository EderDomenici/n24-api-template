import express from 'express';
import controllerOrder from '../controllers/controllerOrder.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import {
  createOrderRequestSchema,
  orderIdRequestSchema,
} from '../validators/validatorOrder.js';

const routes = express.Router();

// STOREFRONT ROUTES

/**
 * @openapi
 * /orders:
 *   post:
 *     summary: Cria um novo pedido
 *     tags: [Storefront Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrder'
 *     responses:
 *       '201':
 *         description: Criado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/StorefrontOrder'
 */
routes.post(
  '/',
  validate(createOrderRequestSchema),
  controllerOrder.storefrontCreateOrder
);

/**
 * @openapi
 * /orders/{id}:
 *   get:
 *     summary: Consulta o status de um pedido
 *     tags: [Storefront Orders]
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
 *               $ref: '#/components/schemas/StorefrontOrder'
 *       '404': { description: Não encontrado }
 */
routes.get(
  '/:id',
  validate(orderIdRequestSchema),
  controllerOrder.storefrontShowOrder
);

export default routes;
