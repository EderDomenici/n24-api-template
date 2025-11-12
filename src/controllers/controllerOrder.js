import serviceOrder from '../services/serviceOrder.js';
import eventEmitter from '../events/AppEventEmitter.js';

export default {
  // -------------------- ADMIN ---------------------
  async adminIndex(req, res) {
    const result = await serviceOrder.adminIndex(req.query);
    return res.status(200).json(result);
  },

  async adminShowOrder(req, res) {
    const { id } = req.validatedData;
    const order = await serviceOrder.adminShowOrder({ id });
    return res.status(200).json(order);
  },

  async adminUpdateStatus(req, res) {
    const { id, ...statusData } = req.validatedData;
    const order = await serviceOrder.adminUpdateStatus({ id, ...statusData });

    eventEmitter.emit('order:status_changed', {
      order,
      newStatus: order.status,
    });

    return res.status(200).json({
      message: `Status do pedido atualizado para ${order.status}`,
      data: order,
    });
  },

  async adminCancelOrder(req, res) {
    const { id } = req.validatedData;
    const order = await serviceOrder.adminCancelOrder({ id });
    return res.status(200).json({
      message: 'Pedido cancelado com sucesso!',
      data: order,
    });
  },

  // -------------------- STOREFRONT ---------------------
  async storefrontCreateOrder(req, res) {
    const { customer_name, customer_phone, delivery_address, OrderItem } =
      req.validatedData;

    const order = await serviceOrder.storefrontCreateOrder({
      customerName: customer_name,
      customerPhone: customer_phone,
      deliveryAddress: delivery_address,
      OrderItem,
    });

    eventEmitter.emit('order:created', order);

    return res.status(201).json({
      message: 'Pedido criado com sucesso!',
      data: order,
    });
  },

  async storefrontShowOrder(req, res) {
    const { id } = req.validatedData;
    const order = await serviceOrder.storefrontShowOrder({ id });
    return res.status(200).json(order);
  },
};
