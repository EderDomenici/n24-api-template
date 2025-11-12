import { getPagination } from '../utils/pagination.js';
import { prisma } from '../database/prisma.js';
import AppError from '../errors/AppError.js';
import { toCategoryDTO } from '../mappers/categoryMapper.js';

export default {
  async adminIndex({ page, limit, search }) {
    const where = {
      deletedAt: null,
    };

    const { pageNumber, limitNumber, skip } = getPagination(page, limit);

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [categories, total] = await prisma.$transaction([
      prisma.category.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: { name: 'asc' },
      }),
      prisma.category.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return {
      data: categories.map(toCategoryDTO),
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
      },
    };
  },

  async createCategory({ name, slug }) {
    const existingCategory = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      throw new AppError('Categoria ja Cadastrada', 409);
    }

    const newCategory = await prisma.category.create({
      data: {
        name,
        slug,
      },
    });

    return toCategoryDTO(newCategory);
  },

  async updateCategory(id, { name, slug }) {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new AppError('Categoria não encontrada', 404);
    }

    if (slug) {
      const existingCategoryWithSlug = await prisma.category.findFirst({
        where: {
          slug,
          id: { not: id },
        },
      });

      if (existingCategoryWithSlug) {
        throw new AppError('Slug já em uso por outra categoria', 409);
      }
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
      },
    });

    return toCategoryDTO(updatedCategory);
  },

  async getCategoryById(id) {
    const category = await prisma.category.findUnique({
      where: { id: parseInt(id), deletedAt: null },
    });

    if (!category) {
      throw new AppError('Categoria não encontrada', 404);
    }

    return toCategoryDTO(category);
  },

  async deleteCategory(id) {
    const category = await prisma.category.findUnique({
      where: { id: parseInt(id) },
    });
    if (!category) {
      throw new AppError('Categoria não encontrada', 404);
    }

    const deletedCategory = await prisma.category.update({
      where: { id: parseInt(id) },
      data: { deletedAt: new Date() },
    });

    return toCategoryDTO(deletedCategory);
  },

  async storefrontIndex({ page, limit, search }) {
    const where = {
      deletedAt: null,
    };

    const { pageNumber, limitNumber, skip } = getPagination(page, limit);

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [categories, total] = await prisma.$transaction([
      prisma.category.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: { name: 'asc' },
      }),
      prisma.category.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return {
      data: categories.map(toCategoryDTO),
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
      },
    };
  },
};
