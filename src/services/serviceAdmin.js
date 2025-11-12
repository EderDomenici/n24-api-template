import { getPagination } from '../utils/pagination.js';
import { prisma } from '../database/prisma.js';
import bcrypt from 'bcrypt';
import AppError from '../errors/AppError.js';
import { toUserDTO } from '../mappers/userMapper.js';

export default {
  async createUser({ email, name, password }) {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError('E-mail já cadastrado', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        active: true,
      },
    });

    return toUserDTO(newUser);
  },

  async login({ email, password }) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError('Usuário ou Senha inválido.', 401);
    }

    if (!user.active) {
      throw new AppError('Usuário inativo. Contate o administrador.', 403);
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      throw new AppError('Usuário ou Senha inválido.', 401);
    }

    return toUserDTO(user);
  },

  async listUsers({ page, limit, active, search }) {
    const where = {};

    if (active !== undefined) {
      where.active = active;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const { pageNumber, limitNumber, skip } = getPagination(page, limit);

    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: { name: 'asc' },
      }),
      prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return {
      data: users.map(toUserDTO),
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
      },
    };
  },

  async getUser(id) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    return toUserDTO(user);
  },

  async updateUser(id, { name, email, active }) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    if (email) {
      const existingEmail = await prisma.user.findFirst({
        where: { email, NOT: { id } },
      });
      if (existingEmail) {
        throw new AppError(
          'Este e-mail já está em uso por outro usuário.',
          409
        );
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { name, email, active },
    });

    return toUserDTO(updatedUser);
  },

  async changePassword(id, { oldPassword, newPassword }) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    const isValidPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidPassword) {
      throw new AppError('Senha antiga incorreta.', 403);
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });
  },

  async deleteUser(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    await prisma.user.update({
      where: { id },
      data: { active: false },
    });
  },
};
