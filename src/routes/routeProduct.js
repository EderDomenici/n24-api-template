import express from 'express';
import controllerProduct from '../controllers/controllerProduct.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import upload from '../config/uploadConfig.js';
import {
  createProductRequestSchema,
  updateProductRequestSchema,
  productIdRequestSchema,
  adminListProductsRequestSchema,
  adjustStockRequestSchema,
} from '../validators/validatorProduct.js';

const routes = express.Router();

routes.use(authMiddleware);

// ADMIN PRODUCT ROUTES

/**
 * @openapi
 * /admin/products:
 *   get:
 *     summary: (Admin) Lista todos os produtos
 *     tags: [Admin Products]
 *     security:
 *       - cookieAuth: []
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
 *                     $ref: '#/components/schemas/Product'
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
  validate(adminListProductsRequestSchema),
  controllerProduct.adminIndex
);

/**
 * @openapi
 * /admin/products/{id}:
 *   get:
 *     summary: (Admin) Detalhes de um produto
 *     tags: [Admin Products]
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
 *               $ref: '#/components/schemas/Product'
 */
routes.get(
  '/:id',
  validate(productIdRequestSchema),
  controllerProduct.adminProductDetails
);

/**
 * @openapi
 * /admin/products:
 *   post:
 *     summary: (Admin) Cria um novo produto
 *     tags: [Admin Products]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["name", "price", "inStock", "brand"]
 *             properties:
 *               name:
 *                 type: string
 *                 description: "Nome do produto"
 *               description:
 *                 type: string
 *                 description: "Descrição do produto"
 *               price:
 *                 type: number
 *                 format: float
 *                 description: "Preço do produto"
 *               inStock:
 *                 type: integer
 *                 description: "Quantidade em estoque"
 *               brand:
 *                 type: string
 *                 description: "Marca do produto"
 *               isActive:
 *                 type: boolean
 *                 description: "Indica se o produto está ativo"
 *                 default: false
 *               categoryId:
 *                 type: integer
 *                 description: "ID da categoria associada"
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
 *                   $ref: '#/components/schemas/Product'
 */
routes.post(
  '/',
  validate(createProductRequestSchema),
  controllerProduct.createProduct
);

/**
 * @openapi
 * /admin/products/{id}:
 *   put:
 *     summary: (Admin) Atualiza um produto
 *     tags: [Admin Products]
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
 *               name:
 *                 type: string
 *                 description: "Nome do produto"
 *               description:
 *                 type: string
 *                 description: "Descrição do produto"
 *               price:
 *                 type: number
 *                 format: float
 *                 description: "Preço do produto"
 *               inStock:
 *                 type: integer
 *                 description: "Quantidade em estoque"
 *               brand:
 *                 type: string
 *                 description: "Marca do produto"
 *               isActive:
 *                 type: boolean
 *                 description: "Indica se o produto está ativo"
 *               categoryId:
 *                 type: integer
 *                 description: "ID da categoria associada"
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 */
routes.put(
  '/:id',
  validate(updateProductRequestSchema),
  controllerProduct.updateProduct
);

/**
 * @openapi
 * /admin/products/{id}:
 *   delete:
 *     summary: (Admin) Deleta um produto (soft delete)
 *     tags: [Admin Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '204':
 *         description: No Content
 */
routes.delete(
  '/:id',
  validate(productIdRequestSchema),
  controllerProduct.deleteProduct
);

/**
 * @openapi
 * /admin/products/{id}/image:
 *   patch:
 *     summary: (Admin) Atualiza a imagem de um produto
 *     tags: [Admin Products]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 */
routes.patch(
  '/:id/image',
  validate(productIdRequestSchema),
  upload.single('image'),
  controllerProduct.updateImg
);

// STOCK ROUTES

/**
 * @openapi
 * /admin/products/{id}/stock:
 *   post:
 *     summary: (Admin) Ajusta o estoque de um produto
 *     tags: [Admin Products]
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
 *             $ref: '#/components/schemas/AdjustStockRequest'
 *     responses:
 *       '200':
 *         description: Estoque ajustado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/StockMovement' }
 *       '400':
 *         description: "Requisição inválida (ex: quantidade zero, motivo vazio, estoque insuficiente)"
 *       '401':
 *         description: Não autorizado
 *       '404':
 *         description: Produto não encontrado
 */
routes.post(
  '/:id/stock',
  validate(adjustStockRequestSchema),
  controllerProduct.adjustStock
);

/**
 * @openapi
 * /admin/products/{id}/stock/history:
 *   get:
 *     summary: (Admin) Retorna o histórico de movimentações de estoque de um produto
 *     tags: [Admin Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '200':
 *         description: Histórico de movimentações de estoque
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/StockMovement'
 *       '401':
 *         description: Não autorizado
 *       '404':
 *         description: Produto não encontrado
 */
routes.get(
  '/:id/stock/history',
  validate(productIdRequestSchema),
  controllerProduct.getStockHistory
);

export default routes;
