import adminService from '../services/serviceAdmin.js';
import jwt from 'jsonwebtoken';
import { cookieConfig, devCookieConfig } from '../config/cookieConfig.js';

export default {
  async createUser(req, res) {
    const userData = req.validatedData;
    const newUser = await adminService.createUser(userData);

    return res.status(201).json({
      message: 'Usuário criado com sucesso',
      data: newUser,
    });
  },

  async login(req, res) {
    const userData = req.validatedData;
    const user = await adminService.login(userData);

    const expiresIn = userData.rememberMe ? '7d' : '24h';
    const maxAge = userData.rememberMe
      ? 7 * 24 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: 'admin',
      },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    const config =
      process.env.NODE_ENV === 'production'
        ? { ...cookieConfig, maxAge }
        : { ...devCookieConfig, maxAge };

    res.cookie('token', token, config);

    return res.status(200).json({
      message: 'Login realizado com sucesso',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  },

  async logout(req, res) {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });

    return res.status(200).json({ message: 'Logout realizado com sucesso' });
  },

  async getMe(req, res) {
    const userId = req.user.id;
    const user = await adminService.getUser(userId);

    if (!user) {
      return res.status(401).json({
        message: 'Não autenticado',
      });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  },

  async listUsers(req, res) {
    const queryParams = req.validatedData;
    const result = await adminService.listUsers(queryParams);

    return res.status(200).json(result);
  },

  async getUser(req, res) {
    const { id } = req.validatedData;
    const user = await adminService.getUser(id);

    return res.status(200).json(user);
  },

  async updateUser(req, res) {
    const { id } = req.validatedData;
    const data = req.body;
    const updatedUser = await adminService.updateUser(id, data);
    return res.status(200).json({
      message: 'Usuário atualizado com sucesso.',
      data: updatedUser,
    });
  },

  async changePassword(req, res) {
    const { id, ...passwordData } = req.validatedData;
    await adminService.changePassword(id, passwordData);
    return res.status(200).json({ message: 'Senha alterada com sucesso.' });
  },

  async deleteUser(req, res) {
    const { id } = req.validatedData;
    await adminService.deleteUser(id);
    return res.status(204).send();
  },
};
