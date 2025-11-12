import { Router } from 'express';
import controllerDashboard from '../controllers/controllerDashboard.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

/**
 * @openapi
 * /admin/dashboard/summary:
 *   get:
 *     summary: (Protected) Retorna um sumário de dados para o dashboard
 *     tags: [Admin Dashboard]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: object
 *                   properties:
 *                     pendingOrders: { type: 'integer', example: 5 }
 *                     salesToday: { type: 'number', format: 'float', example: 1250.75 }
 *                     totalActiveProducts: { type: 'integer', example: 152 }
 *                     uniqueCustomers: { type: 'integer', example: 42 }
 *       '401':
 *         description: Não autorizado
 */
router.get('/summary', authMiddleware, controllerDashboard.getSummary);

/**
 * @openapi
 * /admin/dashboard/sales-chart:
 *   get:
 *     summary: (Protected) Retorna dados de vendas para gráfico dos últimos 7 dias
 *     tags: [Admin Dashboard]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   date: { type: string, format: date }
 *                   sales: { type: number }
 *       '401':
 *         description: Não autorizado
 */
router.get('/sales-chart', authMiddleware, controllerDashboard.getSalesChart);

export default router;
