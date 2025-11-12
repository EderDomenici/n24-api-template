import app from './src/app.js';
import dotenv from 'dotenv';
import logger from './src/config/logger.js';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: envFile });

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    logger.info(`Servidor está rodando 🚀 na porta ${PORT}`);
  });

  process.on('SIGTERM', () => {
    server.close(() => {
      logger.info('Servidor encerrado');
    });
  });
}

export default app;
