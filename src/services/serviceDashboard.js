import { prisma } from '../database/prisma.js';

export default {
  async getSummary() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      pendingOrders,
      salesTodayResult,
      totalActiveProducts,
      uniqueCustomersResult,
    ] = await prisma.$transaction([
      prisma.order.count({
        where: { status: 'pendente' },
      }),

      prisma.order.aggregate({
        _sum: {
          totalPrice: true,
        },
        where: {
          status: 'entregue',
          createdAt: {
            gte: today,
          },
        },
      }),

      prisma.product.count({
        where: {
          isActive: true,
          deletedAt: null,
        },
      }),

      prisma.order.findMany({
        distinct: ['customerPhone'],
        select: {
          customerPhone: true,
        },
      }),
    ]);

    const salesToday = salesTodayResult._sum.totalPrice || 0;
    const uniqueCustomers = uniqueCustomersResult.length;

    return {
      pendingOrders,
      salesToday,
      totalActiveProducts,
      uniqueCustomers,
    };
  },

  async getSalesChart() {
    const salesData = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);

      const salesResult = await prisma.order.aggregate({
        _sum: {
          totalPrice: true,
        },
        where: {
          status: {
            in: ['aceito', 'em_preparo', 'enviado', 'entregue'],
          },
          createdAt: {
            gte: date,
            lt: nextDay,
          },
        },
      });

      salesData.push({
        date: date.toISOString().split('T')[0],
        sales: salesResult._sum.totalPrice || 0,
      });
    }

    return salesData;
  },
};
