import rateLimit from 'express-rate-limit';

const configLimiter = {
  windowMs: 15 * 60 * 1000,
  max: 200,
  message:
    'Muitas Requisições eviadas deste IP, por favor, tente novamente mais tarde.',
};

const rateLimiter = rateLimit(configLimiter);

export default rateLimiter;
