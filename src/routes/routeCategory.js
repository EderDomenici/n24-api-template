import express from 'express';
import controllerCategory from '../controllers/controllerCategory.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  listCategoriesSchema,
} from '../validators/validatorCategory.js';

const routes = express.Router();

routes.use(authMiddleware);

/**
 * @openapi
 * /admin/categories:
 *   get:
 *     summary: (Protected) Lista todas as categorias
 *     tags: [Admin Categories]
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
 *                     $ref: '#/components/schemas/Category'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     total: { type: integer }
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     totalPages: { type: integer }
 */
routes.get('/', validate(listCategoriesSchema), controllerCategory.adminIndex);

/**
 * @openapi
 * /admin/categories:
 *   post:
 *     summary: (Protected) Cria uma nova categoria
 *     tags: [Admin Categories]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               slug: { type: string, description: "Opcional. Se não for fornecido, será gerado a partir do nome." }
 *             required:
 *               - name
 *     responses:
 *       '201':
 *         description: Criado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/Category' }
 */
routes.post(
  '/',
  validate(createCategorySchema),
  controllerCategory.createCategory
);

/**
 * @openapi
 * /admin/categories/{id}:
 *   get:
 *     summary: (Protected) Busca uma categoria específica pelo ID
 *     tags: [Admin Categories]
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
 *               $ref: '#/components/schemas/Category'
 *       '404': { description: Categoria não encontrada }
 */
routes.get(
  '/:id',
  validate(categoryIdSchema),
  controllerCategory.getCategoryById
);

/**
 * @openapi
 * /admin/categories/{id}:
 *   put:
 *     summary: (Protected) Atualiza uma categoria
 *     tags: [Admin Categories]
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
 *               name: { type: string }
 *               slug: { type: string }
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/Category' }
 *       '404': { description: Categoria não encontrada }
 */
routes.put(
  '/:id',
  validate(updateCategorySchema),
  controllerCategory.updateCategory
);

/**
 * @openapi
 * /admin/categories/{id}:
 *   delete:
 *     summary: (Protected) Deleta uma categoria (soft delete)
 *     tags: [Admin Categories]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '204': { description: Categoria deletada com sucesso }
 *       '404': { description: Categoria não encontrada }
 */
routes.delete(
  '/:id',
  validate(categoryIdSchema),
  controllerCategory.deleteCategory
);

export default routes;
