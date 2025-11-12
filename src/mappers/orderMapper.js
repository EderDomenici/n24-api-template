import { toAdminProductDTO, toStorefrontProductDTO } from './productMapper.js';

export const toAdminOrderDTO = (order) => {
  if (!order) return null;
  return {
    id: order.id,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    status: order.status,
    totalPrice: order.totalPrice,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
};

export const toAdminOrderDetailDTO = (order) => {
  if (!order) return null;
  return {
    id: order.id,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    status: order.status,
    totalPrice: order.totalPrice,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items:
      order.OrderItem?.map((item) => ({
        quantity: item.quantity,
        priceAtPurchase: item.priceAtPurchase,
        product: toAdminProductDTO(item.product),
      })) || [],
  };
};

export const toStorefrontOrderDTO = (order) => {
  if (!order) return null;
  return {
    id: order.id,
    status: order.status,
    createdAt: order.createdAt,
    totalPrice: order.totalPrice,
    items:
      order.OrderItem?.map((item) => ({
        quantity: item.quantity,
        priceAtPurchase: item.priceAtPurchase,
        product: toStorefrontProductDTO(item.product),
      })) || [],
  };
};
