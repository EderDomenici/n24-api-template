import serviceDashboard from '../services/serviceDashboard.js';

export default {
  async getSummary(req, res, next) {
    try {
      const summary = await serviceDashboard.getSummary();
      return res.status(200).json({ summary });
    } catch (error) {
      next(error);
    }
  },

  async getSalesChart(req, res, next) {
    try {
      const salesData = await serviceDashboard.getSalesChart();
      return res.status(200).json(salesData);
    } catch (error) {
      next(error);
    }
  },
};
