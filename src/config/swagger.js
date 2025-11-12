import swaggerJsdoc from 'swagger-jsdoc';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'N24 API',
      version: '1.0.0',
      description:
        'Documentação da API para gerenciamento de produtos, pedidos e usuários.',
      contact: {
        name: 'Seu Nome',
        email: 'seuemail@example.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de Desenvolvimento',
      },
    ],

    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
          description:
            'Cookie httpOnly com JWT gerado no login. O cookie é automaticamente enviado pelo navegador.',
        },
      },
      schemas: {
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'ID do produto' },
            name: { type: 'string', description: 'Nome do produto' },
            description: {
              type: 'string',
              description: 'Descrição do produto',
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Preço do produto',
            },
            imgUrl: {
              type: 'object',
              description:
                'Objeto contendo as URLs das imagens do produto em vários tamanhos.',
              properties: {
                original: {
                  type: 'string',
                  format: 'uri',
                  description:
                    'URL da imagem em tamanho original (convertida para WebP)',
                },
                '200x200': {
                  type: 'string',
                  format: 'uri',
                  description:
                    'URL da imagem redimensionada para 200x200 pixels',
                },
                '600x600': {
                  type: 'string',
                  format: 'uri',
                  description:
                    'URL da imagem redimensionada para 600x600 pixels',
                },
                '800x800': {
                  type: 'string',
                  format: 'uri',
                  description:
                    'URL da imagem redimensionada para 800x800 pixels',
                },
              },
              example: {
                original: 'https://example.com/image-original.webp',
                '200x200': 'https://example.com/image-200x200.webp',
                '600x600': 'https://example.com/image-600x600.webp',
                '800x800': 'https://example.com/image-800x800.webp',
              },
            },
            isActive: {
              type: 'boolean',
              description: 'Indica se o produto está ativo',
            },
            inStock: { type: 'integer', description: 'Quantidade em estoque' },
            brand: { type: 'string', description: 'Marca do produto' },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de criação',
            },
          },
        },
        AdminOrder: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'ID do pedido' },
            customerName: { type: 'string', description: 'Nome do cliente' },
            customerPhone: {
              type: 'string',
              description: 'Telefone do cliente',
            },
            deliveryAddress: {
              type: 'string',
              description: 'Endereço de entrega',
            },
            status: {
              type: 'string',
              enum: [
                'pendente',
                'aceito',
                'em_preparo',
                'enviado',
                'entregue',
                'cancelado',
              ],
              description: 'Status do pedido',
            },
            totalPrice: {
              type: 'number',
              format: 'float',
              description: 'Preço total do pedido',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de criação do pedido',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data da última atualização do pedido',
            },
          },
        },
        AdminOrderDetail: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            customerName: { type: 'string' },
            customerPhone: { type: 'string' },
            deliveryAddress: { type: 'string' },
            status: { type: 'string' },
            totalPrice: { type: 'number', format: 'float' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  quantity: { type: 'integer' },
                  priceAtPurchase: { type: 'number', format: 'float' },
                  product: { $ref: '#/components/schemas/Product' },
                },
              },
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            active: { type: 'boolean' },
          },
        },
        Setting: {
          type: 'object',
          description:
            'Objeto contendo pares de chave-valor das configurações da loja',
          additionalProperties: {
            type: 'string',
          },
        },
        StorefrontProduct: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            brand: { type: 'string' },
            price: { type: 'number', format: 'float' },
            imgUrl: {
              type: 'object',
              description:
                'Objeto contendo as URLs das imagens do produto em vários tamanhos.',
              properties: {
                original: { type: 'string', format: 'uri' },
                '200x200': { type: 'string', format: 'uri' },
                '600x600': { type: 'string', format: 'uri' },
                '800x800': { type: 'string', format: 'uri' },
              },
            },
            inStock: { type: 'integer', description: 'Quantidade em estoque' },
            available: {
              type: 'boolean',
              description: 'Indica se o produto está disponível em estoque.',
            },
          },
        },
        StockMovement: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID da movimentação de estoque',
            },
            productId: { type: 'integer', description: 'ID do produto' },
            orderId: {
              type: 'integer',
              description: 'ID do pedido associado (opcional)',
            },
            quantityChange: {
              type: 'integer',
              description:
                'Mudança na quantidade (+ para entrada, - para saída)',
            },
            reason: {
              type: 'string',
              description:
                'Motivo da movimentação (ex: ORDER_CREATED, MANUAL_ADJUSTMENT)',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data e hora da movimentação',
            },
          },
        },
        AdjustStockRequest: {
          type: 'object',
          required: ['quantity', 'reason'],
          properties: {
            quantity: {
              type: 'integer',
              description:
                'Quantidade a ser ajustada (+ para adicionar, - para remover)',
            },
            reason: {
              type: 'string',
              description:
                'Motivo do ajuste (ex: "Entrada de novo lote", "Perda")',
            },
          },
        },
        StorefrontOrder: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            status: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            totalPrice: { type: 'number', format: 'float' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  quantity: { type: 'integer' },
                  priceAtPurchase: { type: 'number', format: 'float' },
                  name: { type: 'string' },
                  brand: { type: 'string' },
                  imgUrl: {
                    type: 'object',
                    description:
                      'Objeto contendo as URLs das imagens do produto.',
                    properties: {
                      original: { type: 'string', format: 'uri' },
                      '200x200': { type: 'string', format: 'uri' },
                      '600x600': { type: 'string', format: 'uri' },
                      '800x800': { type: 'string', format: 'uri' },
                    },
                  },
                },
              },
            },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'ID da categoria' },
            name: { type: 'string', description: 'Nome da categoria' },
            slug: {
              type: 'string',
              description: 'Slug da categoria para URLs amigáveis',
            },
          },
        },
        CreateOrder: {
          type: 'object',
          required: [
            'customer_name',
            'customer_phone',
            'delivery_address',
            'OrderItem',
          ],
          properties: {
            customer_name: { type: 'string', description: 'Nome do cliente' },
            customer_phone: {
              type: 'string',
              description: 'Telefone do cliente',
            },
            delivery_address: {
              type: 'string',
              description: 'Endereço de entrega',
            },
            OrderItem: {
              type: 'array',
              description: 'Array de itens do pedido',
              items: {
                type: 'object',
                required: ['id', 'quantity'],
                properties: {
                  id: { type: 'integer', description: 'ID do produto' },
                  quantity: {
                    type: 'integer',
                    description: 'Quantidade do produto',
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  apis: ['./src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

export default swaggerDocs;
