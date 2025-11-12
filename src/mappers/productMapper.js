export const toAdminProductDTO = (product) => ({
  id: product.id,
  name: product.name,
  brand: product.brand,
  price: product.price,
  description: product.description,
  imgUrl: product.imgUrl,
  inStock: product.inStock,
  isActive: product.isActive,
  createdAt: product.createdAt,
  category: product.category
    ? { id: product.category.id, name: product.category.name }
    : null,
});

export const toStorefrontProductDTO = (product) => ({
  id: product.id,
  name: product.name,
  brand: product.brand,
  price: product.price,
  imgUrl: product.imgUrl,
  inStock: product.inStock,
  available: product.inStock > 0,
  category: product.category
    ? {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
      }
    : null,
});
