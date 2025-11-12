import { z } from 'zod';

export const createProductRequestSchema = z.object({
  name: z.string({ error: 'Nome é obrigatório' }).min(1, 'Nome é obrigatório'),

  description: z.string().max(500, 'Descrição muito longa').nullish(),

  price: z.coerce
    .number({ error: 'O Preço é obrigatório e deve ser um número' })
    .positive('Preço deve ser positivo'),

  img_url: z.url().nullish(),

  isActive: z.boolean().default(false),

  inStock: z.coerce
    .number({ error: 'Estoque deve ser um número' })
    .int('Estoque deve ser um número inteiro')
    .min(0, 'Estoque não pode ser negativo'),

  brand: z
    .string({ error: 'Marca é obrigatória' })
    .min(1, 'Marca não pode estar vazia')
    .max(100, 'Marca muito longa'),

  categoryId: z.coerce
    .number({
      invalid_type_error: 'O ID da categoria deve ser um número.',
    })
    .int({ message: 'O ID da categoria deve ser um número inteiro.' })
    .positive({ message: 'O ID da categoria deve ser um número positivo.' })
    .optional(),
});

export const updateProductRequestSchema = z
  .object({
    id: z.coerce
      .number({ error: 'ID na URL deve ser um número' })
      .int('ID deve ser um número inteiro')
      .positive('ID deve ser positivo'),

    name: z.string().min(1, 'Nome não pode estar vazio').optional(),

    description: z.string().max(500, 'Descrição muito longa').nullish(),

    price: z.coerce.number().positive('Preço deve ser positivo').optional(),

    img_url: z.url().nullish(),

    isActive: z.boolean().optional(),

    inStock: z.coerce
      .number()
      .int('Estoque deve ser um número inteiro')
      .min(0, 'Estoque não pode ser negativo')
      .optional(),

    brand: z
      .string()
      .min(1, 'Marca não pode estar vazia')
      .max(100, 'Marca muito longa')
      .optional(),

    categoryId: z.coerce
      .number({
        invalid_type_error: 'O ID da categoria deve ser um número.',
      })
      .int({ message: 'O ID da categoria deve ser um número inteiro.' })
      .positive({ message: 'O ID da categoria deve ser um número positivo.' })
      .optional(),
  })
  .refine(
    (data) => {
      const updateFields = Object.keys(data).filter((key) => key !== 'id');
      return updateFields.length > 0;
    },
    {
      message: 'Pelo menos um campo deve ser fornecido para atualização',
    }
  );

export const productIdRequestSchema = z.object({
  id: z.coerce
    .number()
    .int('ID deve ser um número inteiro')
    .positive('ID deve ser positivo'),
});

export const adminListProductsRequestSchema = z.object({
  page: z.coerce
    .number({
      invalid_type_error: "O parâmetro 'page' deve ser um número.",
    })
    .int({ message: 'A página deve ser um número inteiro.' })
    .positive({ message: 'A página deve ser um número positivo.' })
    .optional(),

  limit: z.coerce
    .number({
      invalid_type_error: "O parâmetro 'limit' deve ser um número.",
    })
    .int({ message: 'O limite deve ser um número inteiro.' })
    .positive({ message: 'O limite deve ser um número positivo.' })
    .max(100, { message: 'O limite máximo por página é 100.' })
    .optional(),

  search: z
    .string({
      invalid_type_error: "O parâmetro 'search' deve ser um texto.",
    })
    .optional(),
});

export const storefrontListProductsRequestSchema = z.object({
  page: z.coerce
    .number({
      invalid_type_error: "O parâmetro 'page' deve ser um número.",
    })
    .int({ message: 'A página deve ser um número inteiro.' })
    .positive({ message: 'A página deve ser um número positivo.' })
    .optional(),

  limit: z.coerce
    .number({
      invalid_type_error: "O parâmetro 'limit' deve ser um número.",
    })
    .int({ message: 'O limite deve ser um número inteiro.' })
    .positive({ message: 'O limite deve ser um número positivo.' })
    .max(100, { message: 'O limite máximo por página é 100.' })
    .optional(),

  search: z
    .string({
      invalid_type_error: "O parâmetro 'search' deve ser um texto.",
    })
    .optional(),

  ordernation: z
    .string({
      invalid_type_error: "O parâmetro 'ordernation' deve ser um texto.",
    })
    .optional(),

  categoryId: z.coerce
    .number({
      invalid_type_error: "O parâmetro 'categoryId' deve ser um número.",
    })
    .int({ message: 'O ID da categoria deve ser um número inteiro.' })
    .positive({ message: 'O ID da categoria deve ser um número positivo.' })
    .optional(),

  categorySlug: z
    .string({
      invalid_type_error: "O parâmetro 'categorySlug' deve ser um texto.",
    })
    .optional(),
});

export const adjustStockRequestSchema = z.object({
  id: z.coerce
    .number()
    .int('ID deve ser um número inteiro')
    .positive('ID deve ser positivo'),
  quantity: z.coerce
    .number({
      error: 'Quantidade é obrigatória e deve ser um número',
    })
    .refine((val) => val !== 0, {
      message: 'A quantidade não pode ser zero.',
    }),
  reason: z
    .string({
      error: 'Motivo é obrigatório',
    })
    .min(1, 'O motivo não pode estar vazio.'),
});
