import { parseInteger } from "../utils/AppError.js";
import * as productService from "./product.service.js";

export async function getProducts(req, res) {
  const result = await productService.getProducts(req.query);
  return res.status(200).json({ message: "Get products successfully", data: result.products, pagination: result.pagination });
}

export async function getAdminProducts(req, res) {
  const result = await productService.getAdminProducts(req.query);
  return res.status(200).json({ message: "Get all products successfully", data: result.products, pagination: result.pagination });
}

export async function getProductById(req, res) {
  const product = await productService.getProductById(parseInteger(req.params.id, "product id"));
  return res.status(200).json({ message: "Get product successfully", data: product });
}

export async function createProduct(req, res) {
  const product = await productService.createProduct(req.body);
  return res.status(201).json({ message: "Create product successfully", data: product });
}

export async function updateProduct(req, res) {
  const product = await productService.updateProduct(parseInteger(req.params.id, "product id"), req.body);
  return res.status(200).json({ message: "Update product successfully", data: product });
}

export async function deleteProduct(req, res) {
  await productService.deleteProduct(parseInteger(req.params.id, "product id"));
  return res.status(200).json({ message: "Delete product successfully" });
}

export async function checkProductQuantity(req, res) {
  const quantity = req.query.quantity === undefined ? undefined : parseInteger(req.query.quantity, "quantity");
  const result = await productService.checkProductQuantity(parseInteger(req.params.id, "product id"), quantity);
  return res.status(200).json({ message: "Check product quantity successfully", data: result });
}
