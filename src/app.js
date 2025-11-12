import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import logger from './config/logger.js';
import helmet from 'helmet';
import rateLimiter from './config/rateLimitConfig.js';

//SWAGGER
import swaggerUi from 'swagger-ui-express';
import swaggerDocs from './config/swagger.js';
//SWAGGER

import adminRoute from './routes/routeAdmin.js';
import adminOrderRoute from './routes/routeOrder.js';
import adminProductRoute from './routes/routeProduct.js';
import settingRoute from './routes/routeSetting.js';
import publicSettingsRoute from './routes/publicSettingsRoute.js';
import dashboardRoute from './routes/routeDashboard.js';
import storeFrontOrderRoute from './routes/storeFrontOrder.js';
import storefrontProductRoute from './routes/storefrontProduct.js';
import storeFrontCategoryRoute from './routes/storeFrontCategory.js';
import adminCategoryRoute from './routes/routeCategory.js';
import pushNotificationRoute from './routes/routePushNotification.js';

import AppError from './errors/AppError.js';
import { registerListeners } from './events/listeners/indexListeners.js';

const app = express();
app.set('trust proxy', 1);

// --- Início da Configuração do Swagger ---

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerDocs);
});
// ---------------- Fim da Configuração do Swagger ----------------

// ------------ Config de Middle e outros ----------------
app.use(pinoHttp({ logger }));
app.use(
  cors({
    origin: [process.env.CLIENT_URL, 'http://localhost:5173'],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
registerListeners();
app.use(rateLimiter);
//----------------- HEALTH CHECK ------------------------------
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});
//----------------- HEALTH CHECK ------------------------------

// ------------- API Routes -------------------------------
app.use('/admin', adminRoute);
app.use('/admin', pushNotificationRoute);
app.use('/admin/orders', adminOrderRoute);
app.use('/admin/products', adminProductRoute);
app.use('/admin/categories', adminCategoryRoute);
app.use('/admin/settings', settingRoute);
app.use('/admin/dashboard', dashboardRoute);

app.use('/settings', publicSettingsRoute);
app.use('/products', storefrontProductRoute);
app.use('/categories', storeFrontCategoryRoute);
app.use('/orders', storeFrontOrderRoute);

// ------------- API Routes -------------------------------

// -------------- Tratamento de Erros ---------------------
app.use((err, req, res, next) => {
  logger.error({ err, req }, 'Ocorreu um erro na aplicação');

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Recurso não encontrado.' });
  }

  if (err.code === 'P2002') {
    const field = err.meta?.target?.join(', ');
    return res.status(409).json({ error: `O campo ${field} já está em uso.` });
  }

  return res.status(500).json({ error: 'Internal Server Error' });
});

// -------------- Tratamento de Erros ----------------------------

export default app;
