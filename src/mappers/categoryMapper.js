export const toCategoryDTO = (category) => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});
