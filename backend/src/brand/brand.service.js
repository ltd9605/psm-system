import { AppError, parseInteger, validateListFilters } from "../utils/AppError.js";
import * as brandRepo from "./brand.repository.js";

const BRAND_STATUSES = ["ACTIVE", "INACTIVE"];

function normalizeBrand(data, creating) {
  if (!data || typeof data !== "object" || Array.isArray(data) || !Object.keys(data).length ||
      Object.keys(data).some((field) => !["name", "description", "status"].includes(field))) {
    throw new AppError("Invalid brand fields", 400);
  }
  const { name, description, status } = data;
  if ((creating || name !== undefined) && (typeof name !== "string" || !name.trim() || name.length > 255)) {
    throw new AppError("Invalid brand name", 400);
  }
  if (description != null && (typeof description !== "string" || description.length > 255)) {
    throw new AppError("Invalid brand description", 400);
  }
  if (status !== undefined && !BRAND_STATUSES.includes(status)) {
    throw new AppError("Invalid brand status", 400);
  }
  return { name: name?.trim(), description, status };
}

export async function getBrands(filters = {}) {
  validateListFilters(filters, { statuses: BRAND_STATUSES, pagination: false });
  return await brandRepo.findBrands(filters);
}

export async function getBrandById(id) {
  const brand = await brandRepo.findBrandById(parseInteger(id, "brand id"));
  if (!brand) throw new AppError("Brand not found", 404);
  return brand;
}

export async function createBrand(data) {
  const newId = await brandRepo.createBrand(normalizeBrand(data, true));
  return await getBrandById(newId);
}

export async function updateBrand(id, data) {
  const affectedRows = await brandRepo.updateBrand(parseInteger(id, "brand id"), normalizeBrand(data, false));
  if (affectedRows === 0)
    throw new AppError("Brand not found or no changes made", 404);
  return await getBrandById(id);
}

export async function deleteBrand(id) {
  try {
    const affectedRows = await brandRepo.deleteBrand(parseInteger(id, "brand id"));
    if (affectedRows === 0) throw new AppError("Brand not found", 404);
    return { message: "Brand deleted successfully" };
  } catch (error) {
    // Handle foreign key constraint error if products exist for this brand
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      throw new AppError(
        "Cannot delete brand because it is currently linked to one or more products",
        400,
      );
    }
    throw error;
  }
}
