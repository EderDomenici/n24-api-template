export const toUserDTO = (user) => {
  if (!user) return null;

  const { password, ...userDTO } = user;
  return userDTO;
};
