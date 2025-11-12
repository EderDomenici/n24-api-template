import express from 'express';
import controllerProduct from '../controllers/controllerProduct.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import {
  productIdRequestSchema,
  storefrontListProductsRequestSchema,
} from '../validators/validatorProduct.js';

const routes = express.Router();

// STOREFRONT PRODUCT ROUTES

/**
 * @openapi
 * /products:
 *   get:
 *     summary: Lista produtos para clientes
 *     tags: [Storefront Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1, description: "Número da página" }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20, description: "Limite de itens por página" }
 *       - in: query
 *         name: search
 *         schema: { type: string, description: "Termo de busca para nome ou marca" }
 *       - in: query
 *         name: ordination
 *         schema: { type: string, description: "Critério de ordenação (ex: price_asc, price_desc)" }
 *       - in: query
 *         name: categoryId
 *         schema: { type: integer, description: "Filtra produtos pelo ID da categoria" }
 *       - in: query
 *         name: categorySlug
 *         schema: { type: string, description: "Filtra produtos pelo slug da categoria" }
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
 *                     $ref: '#/components/schemas/StorefrontProduct'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 */
routes.get(
  '/',
  validate(storefrontListProductsRequestSchema),
  controllerProduct.storeFrontIndex
);

/**
 * @openapi
 * /products/{id}:
 *   get:
 *     summary: Detalhes de um produto para clientes
 *     tags: [Storefront Products]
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
 *               $ref: '#/components/schemas/StorefrontProduct'
 */
routes.get(
  '/:id',
  validate(productIdRequestSchema),
  controllerProduct.storeFrontShowProduct
);

export default routes;
