import serviceSetting from '../services/serviceSetting.js';

export default {
  async getSettings(req, res) {
    const settings = await serviceSetting.getAllSettings();
    return res.status(200).json(settings);
  },

  async getPublicSettings(req, res) {
    try {
      const settings = await serviceSetting.getPublicSettings();

      if (process.env.NODE_ENV === 'development') {
        console.log(
          '📋 Configurações públicas enviadas:',
          Object.keys(settings)
        );
      }

      return res.status(200).json(settings);
    } catch (error) {
      console.error('❌ Erro ao buscar configurações públicas:', error);

      return res.status(500).json({
        error: 'Erro interno do servidor',
        message: 'Não foi possível carregar as configurações da loja',
      });
    }
  },

  async updateSettings(req, res) {
    const updatedSettings = await serviceSetting.updateSettings(
      req.validatedData
    );
    return res.status(200).json(updatedSettings);
  },
};
