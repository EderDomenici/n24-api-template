import serviceProduct from '../services/serviceProduct.js';
import serviceStock from '../services/serviceStock.js';
import AppError from '../errors/AppError.js';

export default {
  // -------------------- ADMIN ---------------------
  async adminIndex(req, res) {
    const queryParams = req.query;
    const products = await serviceProduct.adminIndex(queryParams);
    return res.status(200).json(products);
  },

  async adminProductDetails(req, res) {
    const { id } = req.validatedData;
    const product = await serviceProduct.adminProductDetails(id);
    return res.status(200).json(product);
  },

  async createProduct(req, res) {
    const productData = req.validatedData;
    const product = await serviceProduct.createProduct(productData);
    return res.status(201).json({
      message: 'Produto criado com sucesso',
      data: product,
    });
  },

  async updateProduct(req, res) {
    const { id, ...productData } = req.validatedData;
    const product = await serviceProduct.updateProduct(id, productData);
    return res.status(200).json({
      message: 'Produto atualizado com sucesso',
      data: product,
    });
  },

  async deleteProduct(req, res) {
    const { id } = req.validatedData;
    await serviceProduct.deleteProduct(id);
    return res.status(204).send();
  },

  async updateImg(req, res) {
    const { id } = req.validatedData;

    if (!req.file) {
      throw new AppError('Nenhum arquivo de imagem foi enviado.', 400);
    }

    const { filename } = req.file;

    const product = await serviceProduct.updateProductImage({
      productId: id,
      fileName: filename,
    });

    return res.status(200).json({
      message: 'Imagem do produto atualizada com sucesso',
      data: product,
    });
  },

  async adjustStock(req, res) {
    const { id } = req.params;
    const { quantity, reason } = req.body;

    const movement = await serviceStock.adjustStock({
      productId: parseInt(id, 10),
      quantity,
      reason,
    });

    return res.status(200).json({
      message: 'Estoque ajustado com sucesso.',
      data: movement,
    });
  },

  async getStockHistory(req, res) {
    const { id } = req.params;
    const history = await serviceStock.getHistory({
      productId: parseInt(id, 10),
    });
    return res.status(200).json(history);
  },

  // -------------------- STOREFRONT ---------------------
  async storeFrontIndex(req, res) {
    const { page, limit, search, ordernation, categoryId, categorySlug } =
      req.query;

    const products = await serviceProduct.storeFrontIndex({
      page,
      limit,
      search,
      ordernation,
      categoryId,
      categorySlug,
    });
    return res.status(200).json(products);
  },

  async storeFrontShowProduct(req, res) {
    const { id } = req.validatedData;
    const product = await serviceProduct.storeFrontProductDetails(id);
    return res.status(200).json(product);
  },
};
