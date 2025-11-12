export const cookieConfig = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 24 * 60 * 60 * 1000,
  path: '/',
};

export const devCookieConfig = {
  ...cookieConfig,
  secure: false,
  sameSite: 'lax',
};
