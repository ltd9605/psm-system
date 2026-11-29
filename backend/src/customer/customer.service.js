import { AppError, parseInteger, validateListFilters } from "../utils/AppError.js";
import * as customerRepo from "./customer.repository.js";
import bcrypt from "bcrypt";
import { registerCustomer } from "../auth/auth.service.js";
import * as orderService from "../order/order.service.js";

const SALT_ROUNDS = 10;

export async function getCustomers(filters = {}) {
  validateListFilters(filters);
  return await customerRepo.findCustomers(filters);
}

export async function getCustomerById(id) {
  const customer = await customerRepo.findCustomerById(parseInteger(id, "customer id"));
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }
  return customer;
}

export async function createCustomer(data) {
  const customer = await registerCustomer(data && {
    fullName: data.full_name,
    username: data.username,
    password: data.password,
    phone: data.phone,
    email: data.email,
    address: data.address,
  });
  return await getCustomerById(customer.id);
}

export async function updateCustomer(id, data) {
  const existing = await getCustomerById(id);
  const allowed = ["full_name", "username", "phone", "email", "address", "password"];
  if (!data || typeof data !== "object" || Array.isArray(data) || !Object.keys(data).length ||
      Object.keys(data).some((key) => !allowed.includes(key))) throw new AppError("Invalid customer fields", 400);
  const changes = { ...data };
  for (const [key, max] of Object.entries({ full_name: 100, username: 50, phone: 20, email: 255, address: 255 })) {
    if (changes[key] === undefined) continue;
    if (changes[key] === null && ["email", "address"].includes(key)) continue;
    if (typeof changes[key] !== "string" || changes[key].length > max) throw new AppError(`Invalid ${key}`, 400);
  }
  if (changes.full_name !== undefined && !changes.full_name.trim()) throw new AppError("Invalid full_name", 400);
  if (changes.username !== undefined && (!/^[A-Za-z0-9_.-]{3,50}$/.test(changes.username) ||
      changes.username.toLowerCase() === "walkin-pos")) throw new AppError("Invalid username", 400);
  if (changes.phone !== undefined && !/^\+?[0-9]{9,15}$/.test(changes.phone)) throw new AppError("Invalid phone", 400);
  if (changes.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(changes.email)) throw new AppError("Invalid email", 400);
  if (changes.password !== undefined) {
    if (changes.password === "") delete changes.password;
    else {
      if (typeof changes.password !== "string" || changes.password.length < 8 || Buffer.byteLength(changes.password, "utf8") > 72) {
        throw new AppError("Password must contain at least 8 characters and at most 72 UTF-8 bytes", 400);
      }
      changes.password = await bcrypt.hash(changes.password, SALT_ROUNDS);
    }
  }
  if (!Object.keys(changes).length) return existing;
  await customerRepo.updateCustomer(id, changes);
  return await getCustomerById(id);
}

export async function deleteCustomer(id) {
  const affectedRows = await customerRepo.deleteCustomer(parseInteger(id, "customer id"));
  if (affectedRows === 0) {
    throw new AppError("Customer not found", 404);
  }
  return { message: "Customer deleted successfully" };
}

export async function addProductToCart(customerId, productId, quantity) {
  return await customerRepo.setCartItem(parseInteger(customerId, "customer id"),
    parseInteger(productId, "productId"), parseInteger(quantity, "quantity", 1, 999), true);
}

export async function updateCartItem(customerId, productId, quantity) {
  return await customerRepo.setCartItem(parseInteger(customerId, "customer id"),
    parseInteger(productId, "productId"), parseInteger(quantity, "quantity", 1, 999), false);
}

export async function removeCartItem(customerId, productId) {
  customerId = parseInteger(customerId, "customer id");
  productId = parseInteger(productId, "productId");
  const cart = await customerRepo.getCartByCustomerId(customerId);
  if (!cart) throw new AppError("Cart not found", 404);

  const existingItem = await customerRepo.getCartItem(cart.id, productId);
  if (!existingItem) throw new AppError("Product not in cart", 400);

  await customerRepo.removeCartItem(existingItem.id);
  return { message: "Product removed from cart successfully" };
}

export async function getCart(customerId) {
  const customer = await getCustomerById(customerId);
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  let cart = await customerRepo.getCartWithItems(customerId);
  if (!cart) {
    const cartId = await customerRepo.createCart(customerId);
    return {
      id: cartId,
      customer_id: customerId,
      items: [],
      total_amount: 0,
    };
  }

  cart.total_amount = cart.items.reduce(
    (acc, item) => acc + Number(item.price) * item.quantity,
    0,
  );
  return cart;
}

export async function checkout(customerId, data = {}) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new AppError("Invalid checkout data", 400);
  }
  const { shipping_address } = data;
  if (shipping_address != null && (typeof shipping_address !== "string" || shipping_address.length > 255)) {
    throw new AppError("Invalid shipping_address", 400);
  }
  const customer = await getCustomerById(customerId);
  if (!customer) throw new AppError("Customer not found", 404);

  const cart = await customerRepo.getCartByCustomerId(customerId);
  if (!cart) {
    throw new AppError("Cart is empty", 400);
  }

  const orderId = await customerRepo.createOrderFromCart(
    customer,
    cart,
    shipping_address,
  );
  return { message: "Checkout successful", orderId };
}

export async function cancelOrder(customerId, orderId, cancelReason, actor) {
  if (actor?.userType !== "CUSTOMER" || String(actor.userId) !== String(customerId)) {
    throw new AppError("Forbidden", 403);
  }
  await orderService.cancelOrder(orderId, cancelReason, actor);
  return { message: "Order cancelled successfully" };
}

export async function getOrders(customerId, filters = {}) {
  validateListFilters(filters, { statuses: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"], pagination: false });
  const customer = await getCustomerById(customerId);
  if (!customer) throw new AppError("Customer not found", 404);

  return await customerRepo.getCustomerOrders(customerId, filters.status);
}

export async function getOrderById(customerId, orderId) {
  const customer = await getCustomerById(customerId);
  if (!customer) throw new AppError("Customer not found", 404);

  const order = await customerRepo.getCustomerOrderById(customerId, parseInteger(orderId, "order id"));
  if (!order) {
    throw new AppError(
      "Order not found or does not belong to this customer",
      404,
    );
  }
  return order;
}
