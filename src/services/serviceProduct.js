import {
  toAdminProductDTO,
  toStorefrontProductDTO,
} from '../mappers/productMapper.js';
import { getPagination } from '../utils/pagination.js';
import StorageProdiver from '../providers/StorageProdiver.js';
import ImageProcessorProvider from '../providers/ImageProcessorProvider.js';
import fs from 'fs/promises';
import path from 'path';
import { prisma } from '../database/prisma.js';
import cache from '../config/cache.js';
import AppError from '../errors/AppError.js';

const uploadFolder = path.resolve(process.cwd(), 'tmp', 'uploads');

export default {
  // -------------------- ADMIN ---------------------

  async adminIndex({ page, limit, search }) {
    const where = {
      deletedAt: null,
    };

    const { pageNumber, limitNumber, skip } = getPagination(page, limit);

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        include: {
          category: true,
        },
        skip,
        take: limitNumber,
        orderBy: { brand: 'asc' },
      }),
      prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return {
      data: products.map(toAdminProductDTO),
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
      },
    };
  },

  async adminProductDetails(id) {
    const cacheKey = `product_details_${id}`;
    const cachedProduct = cache.get(cacheKey);

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new AppError('Produto não encontrado', 404);
    }

    const productDTO = toAdminProductDTO(product);
    cache.set(cacheKey, productDTO, 180);

    return productDTO;
  },

  async createProduct(productData) {
    const product = await prisma.product.create({
      data: productData,
    });

    cache.del(['admin_products', 'storefront_products']);

    return product;
  },

  async updateProduct(id, productData) {
    const productExists = await prisma.product.findUnique({
      where: { id },
    });

    if (!productExists) {
      throw new AppError('Produto não encontrado', 404);
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: productData,
    });

    cache.del('admin_products');
    cache.del('storefront_products');
    cache.del(`product_details_${id}`);

    return updatedProduct;
  },

  async deleteProduct(id) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new AppError('Produto não encontrado', 404);
    }

    await prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    cache.del('admin_products');
    cache.del('storefront_products');
    cache.del(`product_details_${id}`);
  },

  async updateProductImage({ productId, fileName }) {
    const tempFilePath = path.join(uploadFolder, fileName);
    const uploadedFileNames = [];

    try {
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new AppError('Produto não encontrado.', 404);
      }

      if (product.imgUrl && typeof product.imgUrl === 'object') {
        const oldImages = product.imgUrl;
        const deletePromises = Object.values(oldImages).map((url) => {
          const oldFileName = url.split('/').pop();
          return StorageProdiver.deleteFile(oldFileName);
        });
        await Promise.all(deletePromises);
      }

      const fileBuffer = await fs.readFile(tempFilePath);
      const imageProcessor = new ImageProcessorProvider();
      const processedImages = await imageProcessor.process(fileBuffer);

      const newImageUrls = {};
      const originalFileNameWithoutExt = path.parse(fileName).name;

      const savePromises = Object.entries(processedImages).map(
        async ([suffix, buffer]) => {
          const newFileName = `${originalFileNameWithoutExt}-${suffix}.webp`;
          uploadedFileNames.push(newFileName);
          const url = await StorageProdiver.save(
            buffer,
            newFileName,
            'image/webp'
          );
          newImageUrls[suffix] = url;
        }
      );

      await Promise.all(savePromises);

      const updatedProduct = await prisma.product.update({
        where: { id: productId },
        data: { imgUrl: newImageUrls },
      });

      cache.del(`product_details_${productId}`);

      return updatedProduct;
    } catch (error) {
      if (uploadedFileNames.length > 0) {
        console.error(
          'Erro durante a atualização, revertendo upload de imagens...'
        );
        const deletePromises = uploadedFileNames.map((name) =>
          StorageProdiver.deleteFile(name)
        );
        await Promise.all(deletePromises).catch((deleteError) => {
          console.error(
            'Falha crítica ao deletar arquivos órfãos no R2:',
            deleteError
          );
        });
      }
      throw error;
    } finally {
      await fs.unlink(tempFilePath).catch((err) => {
        console.error(
          `Falha ao deletar arquivo temporário ${tempFilePath}:`,
          err
        );
      });
    }
  },

  // -------------------- STOREFRONT ---------------------
  async storeFrontIndex({
    page,
    limit,
    search,
    ordernation,
    categoryId,
    categorySlug,
  }) {
    const where = {
      isActive: true,
      deletedAt: null,
    };
    const orderBy = {};

    const { pageNumber, limitNumber, skip } = getPagination(page, limit);

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (categorySlug) {
      where.category = {
        slug: categorySlug,
      };
    }

    if (ordernation) {
      const [field, direction] = ordernation.split('_');

      if (field && (direction === 'asc' || direction === 'desc')) {
        orderBy[field] = direction;
      }
    } else {
      orderBy.brand = 'asc';
    }

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        include: {
          category: true,
        },
        skip,
        take: limitNumber,
        orderBy,
      }),
      prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return {
      data: products.map(toStorefrontProductDTO),
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
      },
    };
  },

  async storeFrontProductDetails(id) {
    const cacheKey = `product_details_${id}`;
    const cachedProduct = cache.get(cacheKey);

    if (cachedProduct) {
      return cachedProduct;
    }

    const product = await prisma.product.findUnique({
      where: {
        id,
        isActive: true,
        deletedAt: null,
      },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new AppError('Produto não encontrado', 404);
    }

    const productDTO = toStorefrontProductDTO(product);
    cache.set(cacheKey, productDTO, 600);

    return productDTO;
  },
};
