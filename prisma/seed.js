import 'dotenv/config';
import jwt from 'jsonwebtoken';
import readline from 'readline';
import adminService from '../src/services/serviceAdmin.js';
import { createUserRequestSchema } from '../src/validators/validatorAdmin.js';
import AppError from '../src/errors/AppError.js';
import { prisma } from '../src/database/prisma.js';
import bcrypt from 'bcrypt';

// Valores default (podem ser sobrescritos por variáveis de ambiente)
// Padrões: cria/atualiza o usuário admin@admin.com com senha Admin@1234
const DEFAULT_EMAIL = process.env.ADMIN_EMAIL || 'admin@admin.com';
const DEFAULT_NAME = process.env.ADMIN_NAME || 'Admin';
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@1234';

function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(question, (ans) => {
      rl.close();
      resolve(ans);
    })
  );
}

async function main() {
  if (!process.env.JWT_SECRET) {
    console.error('ERRO: variável de ambiente JWT_SECRET não definida.');
    process.exit(1);
  }

  // Permite sobrescrever via prompt se o usuário quiser
  const useDefaults =
    (process.env.GENERATE_ADMIN_USE_DEFAULTS || 'true').toLowerCase() ===
    'true';

  let email = DEFAULT_EMAIL;
  let name = DEFAULT_NAME;
  let password = DEFAULT_PASSWORD;

  if (!useDefaults) {
    email = (await prompt(`Email (${DEFAULT_EMAIL}): `)) || DEFAULT_EMAIL;
    name = (await prompt(`Name (${DEFAULT_NAME}): `)) || DEFAULT_NAME;
    password =
      (await prompt(`Password (${DEFAULT_PASSWORD}): `)) || DEFAULT_PASSWORD;
  }

  // Validar com Zod
  try {
    createUserRequestSchema.parse({ email, name, password });
  } catch (err) {
    console.error('Dados inválidos:', err.errors || err.message || err);
    process.exit(1);
  }

  try {
    const newUser = await adminService.createUser({ email, name, password });
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log(
      JSON.stringify(
        {
          message: 'Usuário criado com sucesso',
          email,
          password,
          token,
        },
        null,
        2
      )
    );
    process.exit(0);
  } catch (err) {
    // Se usuário já existe, atualiza a senha diretamente e gera token
    if (err instanceof AppError && err.statusCode === 409) {
      try {
        const existing = await prisma.user.findUnique({
          where: { email },
          select: { id: true, email: true },
        });
        if (!existing) {
          console.error(
            'Usuário indicado como existente, mas não encontrado no banco.'
          );
          process.exit(2);
        }

        const hashed = await bcrypt.hash(password, 10);
        await prisma.user.update({
          where: { id: existing.id },
          data: { password: hashed, active: true },
        });

        // Obter usuário sem senha
        const user = await prisma.user.findUnique({
          where: { id: existing.id },
          select: { id: true, email: true, name: true },
        });

        const token = jwt.sign(
          { id: user.id, email: user.email, role: 'admin' },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );

        console.log(
          JSON.stringify(
            {
              message: 'Usuário já existente - senha atualizada e token gerado',
              email,
              password,
              token,
            },
            null,
            2
          )
        );
        process.exit(0);
      } catch (updateErr) {
        console.error(
          'Falha ao atualizar senha do usuário existente:',
          updateErr.message || updateErr
        );
        process.exit(2);
      }
    }

    console.error('Erro ao criar usuário:', err.message || err);
    process.exit(2);
  }
}

main();
