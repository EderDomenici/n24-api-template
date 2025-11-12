import { z } from 'zod';

export const updateSettingsSchema = z
  .record(z.string(), z.string())
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Pelo menos uma configuração deve ser fornecida para atualização.',
  });
