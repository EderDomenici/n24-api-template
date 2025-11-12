import express from 'express';
import controllerCategory from '../controllers/controllerCategory.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import { listCategoriesSchema } from '../validators/validatorCategory.js';

const routes = express.Router();

/**
 * @openapi
 * /categories:
 *   get:
 *     summary: Lista todas as categorias para o storefront
 *     tags: [Storefront Categories]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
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
 *                     $ref: '#/components/schemas/Category'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     total: { type: integer }
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     totalPages: { type: integer }
 */
routes.get(
  '/',
  validate(listCategoriesSchema),
  controllerCategory.storefrontIndex
);

export default routes;
