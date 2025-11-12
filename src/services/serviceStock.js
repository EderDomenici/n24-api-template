import { prisma } from '../database/prisma.js';
import AppError from '../errors/AppError.js';

/**
 * Este é o serviço principal para todas as operações de estoque.
 * Ele é projetado para ser chamado por outros serviços (como o de Pedidos)
 * ou diretamente pelos controllers (para ajustes manuais).
 */
export default {
  /**
   * Cria uma movimentação de estoque e atualiza o contador no produto.
   * Esta é a função central e deve ser usada dentro de uma transação Prisma
   * quando chamada por outra operação (ex: criar pedido).
   * @param {object} params
   * @param {number} params.productId - O ID do produto.
   * @param {number} params.quantityChange - A quantidade a ser alterada (+ para entrada, - para saída).
   * @param {string} params.reason - O motivo da movimentação (ex: 'ORDER_CREATED').
   * @param {number} [params.orderId] - O ID do pedido associado, se houver.
   * @param {object} params.tx - O cliente de transação do Prisma.
   */
  async createMovement({
    productId,
    quantityChange,
    reason,
    orderId = null,
    tx,
  }) {
    const prismaClient = tx || prisma;

    const product = await prismaClient.product.findUnique({
      where: { id: productId },
      select: { inStock: true, name: true },
    });

    if (!product) {
      throw new AppError(
        `Produto com ID ${productId} não encontrado para movimentação de estoque.`
      );
    }

    const newStock = product.inStock + quantityChange;

    if (newStock < 0) {
      throw new AppError(
        `Estoque insuficiente para o produto: ${product.name}.`
      );
    }

    await prismaClient.product.update({
      where: { id: productId },
      data: { inStock: newStock },
    });

    const stockMovement = await prismaClient.stockMovement.create({
      data: {
        productId,
        quantityChange,
        reason,
        orderId,
      },
    });

    return stockMovement;
  },

  /**
   * Realiza um ajuste manual no estoque de um produto.
   * Usado por administradores para entradas de lote, perdas, etc.
   * @param {object} params
   * @param {number} params.productId - O ID do produto.
   * @param {number} params.quantity - A quantidade a ser adicionada/removida.
   * @param {string} params.reason - A descrição do motivo do ajuste.
   */
  async adjustStock({ productId, quantity, reason }) {
    if (typeof quantity !== 'number' || quantity === 0) {
      throw new AppError(
        'A quantidade para ajuste deve ser um número diferente de zero.'
      );
    }
    if (!reason || reason.trim() === '') {
      throw new AppError('O motivo do ajuste é obrigatório.');
    }

    return prisma.$transaction(async (tx) => {
      const movement = await this.createMovement({
        productId,
        quantityChange: quantity,
        reason,
        tx,
      });
      return movement;
    });
  },

  /**
   * Busca o histórico de movimentações de um produto específico.
   * @param {object} params
   * @param {number} params.productId - O ID do produto.
   */
  async getHistory({ productId }) {
    const productExists = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!productExists) {
      throw new AppError('Produto não encontrado.', 404);
    }

    const movements = await prisma.stockMovement.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          select: {
            id: true,
            customerName: true,
          },
        },
      },
    });

    return movements;
  },
};
