export const getPagination = (page = 1, limit = 20) => {
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const limitNumber = Math.max(1, parseInt(limit, 10) || 20);
  const skip = (pageNumber - 1) * limitNumber;

  return { pageNumber, limitNumber, skip };
};
