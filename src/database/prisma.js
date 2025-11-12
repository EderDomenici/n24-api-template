import { PrismaClient } from '../../generated/prisma/index.js';

let prismaInstance = null;

/**
 * Retorna uma instância única do Prisma Client
 * @returns {PrismaClient}
 */
export function getPrismaClient() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      log:
        process.env.NODE_ENV === 'test'
          ? [] // Sem logs em testes
          : ['error', 'warn'],
    });
  }

  return prismaInstance;
}

/**
 * Desconecta e reseta a instância do Prisma
 * Útil para testes
 * @returns {Promise<void>}
 */
export async function disconnectPrisma() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
  }
}

export function resetPrismaInstance() {
  prismaInstance = null;
}

export const prisma = getPrismaClient();

if (process.env.NODE_ENV !== 'test') {
  process.on('beforeExit', async () => {
    await disconnectPrisma();
  });
}
