import { z } from 'zod';

export const EmailSchema = z.object({
  email: z
    .email({ error: 'E-mail inválido.' })
    .min(1, { error: 'E-mail é obrigatório.' })
    .max(100, { error: 'E-mail muito longo.' })
    .toLowerCase(),
});

export const NameSchema = z.object({
  name: z
    .string({ error: 'Nome é obrigatório.' })
    .min(1, { error: 'Nome é obrigatório.' })
    .max(100, { error: 'Nome muito longo.' })
    .regex(/^[a-zA-ZÀ-ÿ\s']+$/, { message: 'Nome deve conter apenas letras.' }),
});

export const PasswordSchema = z.object({
  password: z
    .string({ error: 'Senha é obrigatória.' })
    .min(8, { error: 'Senha deve ter no mínimo 8 caracteres.' })
    .max(50, { error: 'Senha muito longa.' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
      message:
        'Senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial.',
    }),
});

export const UserIdSchema = z.object({
  id: z.coerce
    .number({ error: 'ID deve ser um número.' })
    .int({ error: 'ID deve ser um número inteiro.' })
    .positive({ error: 'ID deve ser positivo.' }),
});

export const createUserRequestSchema = EmailSchema.extend(
  NameSchema.shape
).extend(PasswordSchema.shape);

export const loginRequestSchema = EmailSchema.extend(PasswordSchema.shape);

export const updateUserRequestSchema = z
  .object({
    id: z.coerce
      .number({ error: 'ID deve ser um número.' })
      .int({ message: 'ID deve ser um número inteiro.' })
      .positive({ message: 'ID deve ser positivo.' }),

    name: z
      .string({ error: 'Nome deve ser um texto.' })
      .min(1, { message: 'Nome é obrigatório.' })
      .max(100, { message: 'Nome muito longo.' })
      .regex(/^[a-zA-ZÀ-ÿ\s']+$/, {
        message: 'Nome deve conter apenas letras.',
      })
      .optional(),

    email: z
      .email({ error: 'E-mail inválido.' })
      .min(1, { error: 'E-mail é obrigatório.' })
      .max(100, { error: 'E-mail muito longo.' })
      .optional(),

    active: z
      .boolean({ error: 'O status de ativação deve ser um booleano.' })
      .optional(),
  })
  .refine(
    (data) => {
      return Object.keys(data).some((key) => key !== 'id');
    },
    { message: 'Pelo menos um campo deve ser fornecido para atualização.' }
  );

export const changePasswordRequestSchema = z.object({
  id: z.coerce
    .number({ error: 'ID deve ser um número.' })
    .int({ message: 'ID deve ser um número inteiro.' })
    .positive({ message: 'ID deve ser positivo.' }),

  currentPassword: z
    .string({ error: 'Senha atual é obrigatória.' })
    .min(1, { message: 'Senha atual é obrigatória.' }),

  newPassword: z
    .string({ error: 'Nova senha é obrigatória.' })
    .min(8, { message: 'Nova senha deve ter no mínimo 8 caracteres.' })
    .max(50, { message: 'Nova senha muito longa.' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
      message:
        'Nova senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial.',
    }),
});

export const listUsersQuerySchema = z.object({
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

  active: z.coerce
    .boolean({ error: 'O filtro "active" deve ser um booleano.' })
    .optional(),

  search: z
    .string({ error: 'O termo de busca deve ser um texto.' })
    .max(50, { message: 'Termo de busca muito longo.' })
    .optional(),
});
