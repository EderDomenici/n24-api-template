import { z } from 'zod';
import { createSlug } from '../utils/createSlug.js';

export const categoryIdSchema = z.object({
  id: z.coerce
    .number({ error: 'ID deve ser um número.' })
    .int({ error: 'ID deve ser um número inteiro.' })
    .positive({ error: 'ID deve ser positivo.' }),
});

export const createCategorySchema = z
  .object({
    name: z
      .string({ error: 'Nome é obrigatório.' })
      .min(1, { error: 'Nome é obrigatório.' })
      .max(100, { error: 'Nome muito longo.' }),
    slug: z
      .string({ error: 'Slug é obrigatório.' })
      .min(1, { error: 'Slug é obrigatório.' })
      .max(100, { error: 'Slug muito longo.' })
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'Slug inválido.' })
      .optional(),
  })
  .transform((data) => {
    if (!data.slug) {
      data.slug = createSlug(data.name);
    }
    return data;
  });

export const updateCategorySchema = z
  .object({
    id: z.coerce
      .number({ error: 'ID deve ser um número.' })
      .int({ message: 'ID deve ser um número inteiro.' })
      .positive({ message: 'ID deve ser positivo.' }),
    name: z
      .string({ error: 'Nome deve ser um texto.' })
      .min(1, { message: 'Nome é obrigatório.' })
      .max(100, { message: 'Nome muito longo.' })
      .optional(),
    slug: z
      .string({ error: 'Slug deve ser um texto.' })
      .min(1, { message: 'Slug é obrigatório.' })
      .max(100, { message: 'Slug muito longo.' })
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'Slug inválido.' })
      .optional(),
  })
  .refine(
    (data) => {
      return Object.keys(data).some((key) => key !== 'id');
    },
    { message: 'Pelo menos um campo deve ser fornecido para atualização.' }
  );

export const listCategoriesSchema = z.object({
  page: z.coerce
    .number({ error: 'Página deve ser um número.' })
    .int({ message: 'Página deve ser um número inteiro.' })
    .min(1, { message: 'Página deve ser no mínimo 1.' })
    .optional()
    .default(1),
  limit: z.coerce
    .number({ error: 'Limite deve ser um número.' })
    .int({ message: 'Limite deve ser um número inteiro.' })
    .min(1, { message: 'Limite deve ser no mínimo 1.' })
    .max(100, { message: 'Limite máximo é 100.' })
    .optional()
    .default(20),
  search: z
    .string({ error: 'O termo de busca deve ser um texto.' })
    .max(50, { message: 'Termo de busca muito longo.' })
    .optional(),
});
