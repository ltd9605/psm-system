import { AppError, normalizeAliases, parseInteger } from "../utils/AppError.js";
import * as productRepository from "./product.repository.js";

export async function getProducts(filters = {}, includeInactive = false) {
  filters = normalizeAliases(filters, { brand_id: "brandId", min_price: "minPrice", max_price: "maxPrice" });
  if (Object.keys(filters).some((key) => /^(page|limit|offset|minPrice|maxPrice|brandId|search)\[/.test(key))) {
    throw new AppError("Invalid catalog filter", 400);
  }
  const scalarNumber = (value, field, integer = false) => {
    if (!["string", "number"].includes(typeof value) || String(value).trim() === "" ||
        !Number.isFinite(Number(value)) || (integer && !Number.isSafeInteger(Number(value)))) {
      throw new AppError(`Invalid ${field}`, 400);
    }
    return Number(value);
  };
  const limit = scalarNumber(filters.limit ?? 10, "limit", true);
  if (limit < 1 || limit > 100) throw new AppError("limit must be between 1 and 100", 400);
  const page = filters.page === undefined ? undefined : scalarNumber(filters.page, "page", true);
  if (page !== undefined && page < 1) throw new AppError("page must be positive", 400);
  const offset = filters.offset === undefined ? (page === undefined ? 0 : (page - 1) * limit)
    : scalarNumber(filters.offset, "offset", true);
  if (!Number.isSafeInteger(offset) || offset < 0 ||
      (page !== undefined && offset !== (page - 1) * limit)) {
    throw new AppError("Invalid or conflicting page and offset", 400);
  }
  const parsed = { limit, offset, search: filters.search };
  if (filters.search !== undefined && (typeof filters.search !== "string" || filters.search.length > 255)) {
    throw new AppError("Invalid search", 400);
  }
  for (const key of ["minPrice", "maxPrice", "brandId"]) {
    if (filters[key] === undefined) continue;
    parsed[key] = key === "brandId" ? parseInteger(filters[key], key) : scalarNumber(filters[key], key);
    if (parsed[key] < 0) {
      throw new AppError(`Invalid ${key}`, 400);
    }
  }
  if (parsed.minPrice !== undefined && parsed.maxPrice !== undefined && parsed.minPrice > parsed.maxPrice) {
    throw new AppError("minPrice must not exceed maxPrice", 400);
  }
  const result = await productRepository.findProducts(parsed, { includeInactive });
  return {
    products: result.products,
    pagination: { total: result.total, page: page ?? Math.floor(offset / limit) + 1,
      limit, offset, totalPages: Math.ceil(result.total / limit) },
  };
}

export async function getAdminProducts(filters) {
  return await getProducts(filters, true);
}

export async function getProductById(id) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) throw new AppError("Invalid product id", 400);
  const product = await productRepository.findProductById(id, { publicOnly: true });
  if (!product) throw new AppError("Product not found", 404);
  return product;
}

async function normalizeProductChanges(data) {
  data = normalizeAliases(data, { brand_id: "brandId", p_color: "color", image_url: "imageUrl" });
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new AppError("Invalid product data", 400);
  }
  const fields = ["brandId", "name", "storage", "color", "description", "price", "quantity", "imageUrl", "status"];
  if (!Object.keys(data).length || Object.keys(data).some((key) => !fields.includes(key))) {
    throw new AppError("Only supported product fields can be updated", 400);
  }
  const changes = { ...data };
  for (const [key, max] of Object.entries({ name: 150, storage: 50, color: 50, description: 255, imageUrl: 500 })) {
    if (changes[key] === undefined) continue;
    if (changes[key] === null && key !== "name") continue;
    if (typeof changes[key] !== "string" || changes[key].length > max ||
        (key === "name" && !changes[key].trim())) throw new AppError(`Invalid ${key}`, 400);
    if (key === "name") changes[key] = changes[key].trim();
  }
  if (changes.price !== undefined) {
    if (!["string", "number"].includes(typeof changes.price) || String(changes.price).trim() === "" ||
        !Number.isFinite(Number(changes.price)) || Number(changes.price) < 0 || Number(changes.price) > 9999999999999.99 ||
        !Number.isSafeInteger(Math.round(Number(changes.price) * 100)) ||
        Math.round(Number(changes.price) * 100) / 100 !== Number(changes.price)) {
      throw new AppError("Invalid price", 400);
    }
    changes.price = Number(changes.price);
  }
  if (changes.quantity !== undefined) {
    changes.quantity = parseInteger(changes.quantity, "quantity", 0);
  }
  if (changes.status !== undefined && !["ACTIVE", "INACTIVE", "DELETED"].includes(changes.status)) {
    throw new AppError("Invalid product status", 400);
  }
  if (changes.brandId !== undefined) {
    changes.brandId = parseInteger(changes.brandId, "brandId");
    if (!await productRepository.findBrandById(changes.brandId)) throw new AppError("Brand not found", 404);
  }
  if (changes.imageUrl) {
    let url;
    try { url = new URL(changes.imageUrl); } catch { throw new AppError("Invalid imageUrl", 400); }
    if (!["http:", "https:"].includes(url.protocol)) throw new AppError("Invalid imageUrl", 400);
    changes.imageUrl = url.href;
  }
  return changes;
}

export async function createProduct(data) {
  const changes = await normalizeProductChanges(data);
  if (["brandId", "name", "price", "quantity"].some((key) => changes[key] === undefined)) {
    throw new AppError("brandId, name, price and quantity are required", 400);
  }
  const productId = await productRepository.createProduct({ ...changes, status: changes.status ?? "ACTIVE" });
  return await productRepository.findProductById(productId);
}

export async function updateProduct(id, data) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError("Invalid product id", 400);
  }

  const existingProduct = await productRepository.findProductById(id);

  if (!existingProduct) {
    throw new AppError("Product not found", 404);
  }

  if (existingProduct.status === "DELETED") {
    throw new AppError("Deleted product cannot be modified", 400);
  }

  const changes = await normalizeProductChanges(data);
  if (!await productRepository.updateProduct(id, changes)) {
    throw new AppError("Product is no longer available for updates", 409);
  }

  return await productRepository.findProductById(id);
}
export async function deleteProduct(id) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError("Invalid product id", 400);
  }

  const product = await productRepository.findProductById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (product.status === "DELETED") {
    throw new AppError("Product already deleted", 400);
  }

  await productRepository.softDeleteProduct(id);
}

export async function checkProductQuantity(id, requestedQuantity) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError("Invalid product id", 400);
  }

  if (requestedQuantity !== undefined && (!Number.isSafeInteger(requestedQuantity) || requestedQuantity < 1)) {
    throw new AppError("Requested quantity must be a positive integer", 400);
  }
  const product = await productRepository.getProductQuantity(id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return {
    productId: id,
    availableQuantity: product.quantity,
    isSufficient:
      requestedQuantity !== undefined
        ? product.quantity >= requestedQuantity
        : true,
  };
}
