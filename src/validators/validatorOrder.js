import { z } from 'zod';

export const OrderItemSchema = z.object({
  id: z.coerce
    .number({ error: 'ID do produto deve ser um número.' })
    .int({ message: 'ID do produto deve ser um número inteiro.' })
    .positive({ message: 'ID do produto deve ser positivo.' }),
  quantity: z.coerce
    .number({ error: 'Quantidade deve ser um número.' })
    .int({ message: 'Quantidade deve ser um número inteiro.' })
    .min(1, { message: 'Quantidade deve ser no mínimo 1.' }),
});

export const CustomerSchema = z.object({
  customer_name: z
    .string({ error: 'Nome do cliente é obrigatório.' })
    .min(1, { message: 'Nome do cliente é obrigatório.' })
    .max(100, { message: 'Nome muito longo.' }),

  customer_phone: z
    .string({ error: 'Telefone do cliente é obrigatório.' })
    .min(10, { message: 'Telefone deve ter pelo menos 10 dígitos.' })
    .max(15, { message: 'Telefone muito longo.' })
    .regex(/^[\d\s\-\+\(\)]+$/, {
      message:
        'Telefone deve conter apenas números e caracteres de formatação.',
    }),
});

export const DeliverySchema = z.object({
  delivery_address: z
    .string({ error: 'Endereço de entrega é obrigatório.' })
    .min(1, { message: 'Endereço de entrega é obrigatório.' })
    .max(200, { message: 'Endereço muito longo.' }),
});

export const OrderItemsArraySchema = z.object({
  OrderItem: z
    .array(OrderItemSchema)
    .min(1, { message: 'Pedido deve conter pelo menos um item.' }),
});

export const createOrderRequestSchema = CustomerSchema.extend(
  DeliverySchema.shape
)
  .extend(OrderItemsArraySchema.shape)
  .refine(
    (data) => {
      const ids = data.OrderItem.map((item) => item.id);
      return new Set(ids).size === ids.length;
    },
    { message: 'Não é permitido produtos duplicados no pedido.' }
  );

export const orderIdRequestSchema = z.object({
  id: z.coerce
    .number({ error: 'ID deve ser um número.' })
    .int({ message: 'ID deve ser um número inteiro.' })
    .positive({ message: 'ID deve ser positivo.' }),
});

const validStatuses = [
  'pendente',
  'aceito',
  'em_preparo',
  'enviado',
  'entregue',
  'cancelado',
];

export const OrderStatusSchema = z.object({
  status: z.enum(validStatuses, {
    error: `Status deve ser um dos valores: ${validStatuses.join(', ')}`,
  }),
});

export const updateOrderStatusRequestSchema = orderIdRequestSchema.extend(
  OrderStatusSchema.shape
);

export const PaginationSchema = z.object({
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
});

export const OrderFiltersSchema = z.object({
  status: z.enum(validStatuses, { error: 'Status inválido.' }).optional(),
});

export const indexOrdersQuerySchema = PaginationSchema.extend(
  OrderFiltersSchema.shape
);
