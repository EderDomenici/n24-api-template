import express from 'express';
import controllerAdmin from '../controllers/controllerAdmin.js';
import { validate } from '../middlewares/validatorMiddleware.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  createUserRequestSchema,
  loginRequestSchema,
  updateUserRequestSchema,
  changePasswordRequestSchema,
  listUsersQuerySchema,
  UserIdSchema,
} from '../validators/validatorAdmin.js';

const routes = express.Router();

// Public route
/**
 * @openapi
 * /admin/login:
 *   post:
 *     summary: Login para administradores
 *     tags: [Admin Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *     responses:
 *       '200':
 *         description: Login bem-sucedido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 user: { $ref: '#/components/schemas/User' }
 */
routes.post('/login', validate(loginRequestSchema), controllerAdmin.login);

// All routes below this are protected
routes.use(authMiddleware);

/**
 * @openapi
 * /admin/me:
 *   get:
 *     summary: (Protected) Retorna os dados do usuário logado
 *     tags: [Admin Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
routes.get('/me', controllerAdmin.getMe);

// Protected routes
/**
 * @openapi
 * /admin/users:
 *   post:
 *     summary: (Protected) Cria um novo usuário administrador
 *     tags: [Admin Users]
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
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *     responses:
 *       '201':
 *         description: Usuário criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/User' }
 */
routes.post(
  '/users',
  validate(createUserRequestSchema),
  controllerAdmin.createUser
);

// Rotas de gerenciamento de usuários
/**
 * @openapi
 * /admin/users:
 *   get:
 *     summary: (Protected) Lista todos os usuários administradores
 *     tags: [Admin Users]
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
 *         name: active
 *         schema: { type: boolean }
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
 *                     $ref: '#/components/schemas/User'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     total: { type: integer }
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     totalPages: { type: integer }
 */
routes.get('/users', validate(listUsersQuerySchema), controllerAdmin.listUsers);

/**
 * @openapi
 * /admin/users/{id}:
 *   get:
 *     summary: (Protected) Busca um usuário administrador específico
 *     tags: [Admin Users]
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
 *               $ref: '#/components/schemas/User'
 *       '404': { description: Usuário não encontrado }
 */
routes.get('/users/:id', validate(UserIdSchema), controllerAdmin.getUser);

/**
 * @openapi
 * /admin/users/{id}:
 *   put:
 *     summary: (Protected) Atualiza um usuário administrador
 *     tags: [Admin Users]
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
 *               email: { type: string, format: email }
 *               active: { type: boolean }
 *     responses:
 *       '200':
 *         description: Usuário atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/User' }
 *       '404': { description: Usuário não encontrado }
 */
routes.put(
  '/users/:id',
  validate(updateUserRequestSchema),
  controllerAdmin.updateUser
);

/**
 * @openapi
 * /admin/users/{id}/password:
 *   patch:
 *     summary: (Protected) Altera a senha de um usuário administrador
 *     tags: [Admin Users]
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
 *               currentPassword: { type: string, format: password }
 *               newPassword: { type: string, format: password }
 *     responses:
 *       '204': { description: Senha alterada com sucesso }
 *       '404': { description: Usuário não encontrado }
 */
routes.patch(
  '/users/:id/password',
  validate(changePasswordRequestSchema),
  controllerAdmin.changePassword
);

/**
 * @openapi
 * /admin/users/{id}:
 *   delete:
 *     summary: (Protected) Desativa um usuário administrador (soft delete)
 *     tags: [Admin Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       '204': { description: Usuário desativado com sucesso }
 *       '404': { description: Usuário não encontrado }
 */
routes.delete('/users/:id', validate(UserIdSchema), controllerAdmin.deleteUser);

export default routes;
