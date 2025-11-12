import { getPagination } from '../utils/pagination.js';
import { prisma } from '../database/prisma.js';
import cache from '../config/cache.js';
import AppError from '../errors/AppError.js';
import {
  toAdminOrderDTO,
  toAdminOrderDetailDTO,
  toStorefrontOrderDTO,
} from '../mappers/orderMapper.js';
import AppEventEmitter from '../events/AppEventEmitter.js';
import { AppEvents } from '../events/events.js';
import serviceStock from './serviceStock.js';

export default {
  // -------------------- ADMIN ---------------------
  async adminIndex({ page, limit, status, search }) {
    const where = {};

    const { pageNumber, limitNumber, skip } = getPagination(page, limit);

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerPhone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.order.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return {
      data: orders.map(toAdminOrderDTO),
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
      },
    };
  },

  async adminShowOrder({ id }) {
    const cacheKey = `order_details_${id}`;
    const cachedOrder = cache.get(cacheKey);

    if (cachedOrder) {
      return cachedOrder;
    }

    const order = await prisma.order.findUnique({
      where: { id: parseInt(id) },
      include: {
        OrderItem: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new AppError('Pedido Não encontrado', 404);
    }

    const formattedOrder = toAdminOrderDetailDTO(order);
    cache.set(cacheKey, formattedOrder, 60);

    return formattedOrder;
  },

  async adminUpdateStatus({ id, status }) {
    const orderExists = await prisma.order.findUnique({
      where: { id: parseInt(id) },
    });

    if (!orderExists) {
      throw new AppError('Pedido não encontrado.', 404);
    }

    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status: status },
    });

    cache.del([
      'admin_orders',
      `order_details_${id}`,
      `storefront_order_details_${id}`,
    ]);

    AppEventEmitter.emit(AppEvents.ORDER_STATUS_UPDATED, updatedOrder);

    return toAdminOrderDTO(updatedOrder);
  },

  async adminCancelOrder({ id }) {
    const order = await prisma.order.findUnique({
      where: { id: parseInt(id) },
      include: { OrderItem: true },
    });

    if (!order) {
      throw new AppError('Pedido não encontrado.', 404);
    }

    const cancelableStatuses = ['pendente', 'em_preparo', 'aceito'];

    if (!cancelableStatuses.includes(order.status)) {
      throw new AppError('Este pedido não pode mais ser cancelado.', 400);
    }

    const canceledOrder = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: parseInt(id) },
        data: { status: 'cancelado' },
      });

      for (const item of order.OrderItem) {
        await serviceStock.createMovement({
          productId: item.productId,
          quantityChange: item.quantity,
          reason: 'ORDER_CANCELED',
          orderId: updatedOrder.id,
          tx,
        });
      }

      return updatedOrder;
    });

    cache.del([
      'admin_orders',
      `order_details_${id}`,
      `storefront_order_details_${id}`,
    ]);

    AppEventEmitter.emit(AppEvents.ORDER_CANCELED, canceledOrder);
    return toAdminOrderDTO(canceledOrder);
  },

  // -------------------- STOREFRONT ---------------------
  async storefrontCreateOrder({
    customerName,
    customerPhone,
    deliveryAddress,
    OrderItem,
  }) {
    const itemsId = OrderItem.map((item) => item.id);

    const productsData = await prisma.product.findMany({
      where: { id: { in: itemsId } },
    });

    const finalProductsData = OrderItem.map((item) => {
      const productInfo = productsData.find(
        (product) => product.id === item.id
      );
      if (!productInfo) {
        throw new AppError(
          `Produto com ID: ${item.id} não foi encontrado.`,
          400
        );
      }
      if (item.quantity > productInfo.inStock) {
        throw new AppError(
          `O produto ${productInfo.name} não possui essa quantidade em estoque!`,
          400
        );
      }
      return { ...item, ...productInfo, id: item.id };
    });

    const totalAmount = finalProductsData.reduce(
      (sum, product) => sum + product.price * product.quantity,
      0
    );

    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          customerName,
          customerPhone,
          deliveryAddress,
          totalPrice: parseFloat(totalAmount),
          status: 'pendente',
          OrderItem: {
            create: finalProductsData.map((product) => ({
              productId: product.id,
              quantity: parseInt(product.quantity),
              priceAtPurchase: parseFloat(product.price),
            })),
          },
        },
        include: { OrderItem: { include: { product: true } } },
      });

      for (const product of finalProductsData) {
        await serviceStock.createMovement({
          productId: product.id,
          quantityChange: -product.quantity,
          orderId: createdOrder.id,
          tx,
        });
      }

      return createdOrder;
    });

    cache.del('admin_orders');

    AppEventEmitter.emit(AppEvents.NEW_ORDER_CREATED, order);

    return toStorefrontOrderDTO(order);
  },

  async storefrontShowOrder({ id }) {
    const cacheKey = `storefront_order_details_${id}`;
    const cachedOrder = cache.get(cacheKey);

    if (cachedOrder) {
      return cachedOrder;
    }

    const order = await prisma.order.findUnique({
      where: { id: parseInt(id) },
      include: {
        OrderItem: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new AppError('Pedido Não encontrado', 404);
    }

    const formattedOrder = toStorefrontOrderDTO(order);

    cache.set(cacheKey, formattedOrder, 60);

    return formattedOrder;
  },
};
