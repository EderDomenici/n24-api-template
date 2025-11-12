import serviceCategory from '../services/serviceCategory.js';

export default {
  //---------------- Admin Category ---------------------------------------
  async adminIndex(req, res) {
    const queryParams = req.validatedData;
    const categories = await serviceCategory.adminIndex(queryParams);
    return res.status(200).json(categories);
  },

  async createCategory(req, res) {
    const categoryData = req.validatedData;
    const category = await serviceCategory.createCategory(categoryData);
    return res.status(201).json({
      message: 'Categoria criada com sucesso',
      data: category,
    });
  },

  async getCategoryById(req, res) {
    const { id } = req.validatedData;
    const category = await serviceCategory.getCategoryById(id);
    return res.status(200).json(category);
  },

  async updateCategory(req, res) {
    const { id, ...data } = req.validatedData;
    const category = await serviceCategory.updateCategory(id, data);
    return res.status(200).json({
      message: 'Categoria atualizada com sucesso',
      data: category,
    });
  },

  async deleteCategory(req, res) {
    const { id } = req.validatedData;
    await serviceCategory.deleteCategory(id);
    return res.status(204).send();
  },
  //---------------- Admin Category ---------------------------------------

  //---------------- Storefront Category ---------------------------------------
  async storefrontIndex(req, res) {
    const queryParams = req.query;
    const categories = await serviceCategory.storefrontIndex(queryParams);
    return res.status(200).json(categories);
  },
};
