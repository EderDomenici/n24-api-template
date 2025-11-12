import { z } from 'zod';
import logger from '../config/logger.js';

export const validate = (schema) => {
  return (req, res, next) => {
    try {
      const dataToValidate = {
        ...req.body,
        ...req.params,
        ...req.query,
      };

      const validatedData = schema.parse(dataToValidate);

      req.validatedData = validatedData;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Dados de entrada inválidos',
          details: error.issues.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }

      logger.error({ err: error }, 'Erro inesperado na validação.');
      return res.status(500).json({
        error: 'Erro interno na validação',
      });
    }
  };
};

export const validateIdParam = (req, res, next) => {
  try {
    const idSchema = z.coerce
      .number({
        error: 'ID deve ser um número',
      })
      .int('ID deve ser um número inteiro')
      .positive('ID deve ser positivo');

    const validatedId = idSchema.parse(req.params.id);
    req.validatedId = validatedId;
    next();
  } catch (error) {
    return res.status(400).json({
      error: 'ID inválido',
      details: error.issues || error.errors,
    });
  }
};
