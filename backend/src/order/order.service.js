import { AppError, normalizeAliases, parseInteger, validateDateRange, validateListFilters } from "../utils/AppError.js";
import * as orderRepo from "./order.repository.js";
import * as invoiceService from "../invoice/invoice.service.js";

const TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

function isEmployee(actor) {
  return actor?.userType === "EMPLOYEE" &&
    ["EMPLOYEE", "MANAGER", "ADMIN"].includes(actor.role);
}

export async function getOrders(filters = {}) {
  filters = normalizeAliases(filters, {
    customer_id: "customerId", employee_id: "employeeId", start_date: "startDate", end_date: "endDate",
  });
  validateDateRange(filters);
  validateListFilters(filters, { ids: ["customerId", "employeeId"], statuses: Object.keys(TRANSITIONS) });
  return await orderRepo.findOrders(filters);
}

export async function getOrderStats(filters = {}) {
  filters = normalizeAliases(filters, { start_date: "startDate", end_date: "endDate" });
  validateDateRange(filters);
  return await orderRepo.getOrderStats(filters);
}

export async function getOrderById(id, actor) {
  const order = await orderRepo.findOrderById(parseInteger(id, "order id"));
  if (!order) {
    throw new AppError("Order not found", 404);
  }
  if (actor && !isEmployee(actor) &&
      !(actor.userType === "CUSTOMER" && String(actor.userId) === String(order.customer_id))) {
    throw new AppError("Order not found", 404);
  }
  return order;
}

export async function createOrder(data, actor) {
  if (!isEmployee(actor)) throw new AppError("Employee permission required", 403);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new AppError("Invalid order data", 400);
  }
  if (data.status !== undefined && data.status !== "PENDING") {
    throw new AppError("New orders must have status PENDING", 400);
  }
  if (data.complete_now !== undefined && typeof data.complete_now !== "boolean") {
    throw new AppError("complete_now must be a boolean", 400);
  }
  const customerId = data.customer_id == null ? null : parseInteger(data.customer_id, "customer_id");
  for (const [field, maxLength] of [["customer_name", 100], ["customer_phone", 20], ["shipping_address", 255]]) {
    if (data[field] != null && (typeof data[field] !== "string" || data[field].length > maxLength)) {
      throw new AppError(`${field} must be a string of at most ${maxLength} characters`, 400);
    }
  }
  const items = Array.isArray(data.items) ? data.items : [];

  if (items.length === 0) {
    throw new AppError("Order must contain at least one item", 400);
  }

  const orderItems = items.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new AppError("Invalid order item", 400);
    }
    return {
      product_id: parseInteger(item.product_id, "product_id"),
      quantity: parseInteger(item.quantity, "quantity"),
    };
  });

  const orderCode = data.order_code === "" ? undefined : data.order_code;
  if (orderCode != null && (typeof orderCode !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/.test(orderCode))) {
    throw new AppError("Invalid order_code", 400);
  }

  const orderInput = {
    order_code: orderCode,
    customer_id: customerId,
    employee_id: actor.userId,
    customer_name: data.customer_name,
    customer_phone: data.customer_phone,
    shipping_address: data.shipping_address,
    items: orderItems,
  };
  if (!data.complete_now) {
    return await getOrderById(await orderRepo.createOrderWithItems(orderInput));
  }

  const { order, approval, completion } = await orderRepo.withOrderTransaction(async (connection) => {
    const id = await orderRepo.createOrderWithItems(orderInput, connection);
    const approval = await applyOrderStatus(id, "CONFIRMED", undefined, actor, connection);
    const completion = await applyOrderStatus(id, "COMPLETED", undefined, actor, connection);
    return { order: await orderRepo.findOrderById(id, connection), approval, completion };
  });
  logOrderTransition(approval);
  logOrderTransition(completion);
  return order;
}

async function applyOrderStatus(id, status, cancelReason, actor, connection) {
  if (typeof status !== "string" || !Object.hasOwn(TRANSITIONS, status)) {
    throw new AppError("Invalid order status", 400);
  }
  if (!isEmployee(actor) && !(actor?.userType === "CUSTOMER" && status === "CANCELLED")) {
    throw new AppError("Forbidden", 403);
  }
  if (status === "CANCELLED" &&
      (typeof cancelReason !== "string" || !cancelReason.trim() || cancelReason.trim().length > 255)) {
    throw new AppError("Cancellation reason must contain between 1 and 255 characters", 400);
  }

  const order = await orderRepo.findOrderForUpdate(id, connection);
  if (!order || (actor.userType === "CUSTOMER" && String(order.customer_id) !== String(actor.userId))) {
    throw new AppError("Order not found", 404);
  }
  if (!Object.hasOwn(TRANSITIONS, order.status) || !TRANSITIONS[order.status].includes(status)) {
    throw new AppError(`Cannot change ${order.status} -> ${status}`, 409);
  }
  if (actor.userType === "CUSTOMER" && order.status !== "PENDING") {
    throw new AppError("Only pending orders can be cancelled by customers", 409);
  }

  const changes = { status };
  const timestamp = { CONFIRMED: "confirmed_at", COMPLETED: "completed_at", CANCELLED: "cancelled_at" }[status];
  changes[timestamp] = new Date();
  // DATETIME has second precision; prevent rounding into the next day.
  changes[timestamp].setMilliseconds(0);
  if (status === "CONFIRMED" && order.employee_id === null) {
    changes.employee_id = actor.userId;
  }
  if (status === "CANCELLED") {
    await orderRepo.restoreOrderStock(id, connection);
    changes.cancel_reason = cancelReason.trim();
  }
  await orderRepo.updateOrder(id, changes, connection);
  if (status === "COMPLETED") {
    await invoiceService.createInvoiceForOrder({ ...order, ...changes }, actor.userId, connection);
  }
  return {
    actorId: actor.userId, actorType: actor.userType, orderId: order.id,
    fromStatus: order.status, toStatus: status, occurredAt: changes[timestamp].toISOString(),
  };
}

function logOrderTransition(transition) {
  console.info("[Order status changed]", transition);
}

async function changeOrderStatus(id, status, cancelReason, actor) {
  id = parseInteger(id, "order id");
  const { order, transition } = await orderRepo.withOrderTransaction(async (connection) => {
    const transition = await applyOrderStatus(id, status, cancelReason, actor, connection);
    return { order: await orderRepo.findOrderById(id, connection), transition };
  });
  logOrderTransition(transition);
  return order;
}

export async function cancelOrder(id, cancelReason, actor) {
  return await changeOrderStatus(id, "CANCELLED", cancelReason, actor);
}

export async function updateOrder(id, data, actor) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new AppError("Invalid order data", 400);
  }
  if (data.status !== undefined) {
    if (Object.keys(data).some((key) => !["status", "cancel_reason"].includes(key))) {
      throw new AppError("Status changes cannot include other order fields", 400);
    }
    if (data.status === "CANCELLED") {
      return await cancelOrder(id, data.cancel_reason, actor);
    }
    return await changeOrderStatus(id, data.status, data.cancel_reason, actor);
  }
  if (["confirmed_at", "completed_at", "cancelled_at"].some((key) => data[key] !== undefined)) {
    throw new AppError("Order lifecycle timestamps are set by status actions", 400);
  }
  const allowed = { customer_name: 100, customer_phone: 20, shipping_address: 255 };
  const keys = Object.keys(data);
  if (!keys.length || keys.some((key) => !Object.hasOwn(allowed, key))) {
    throw new AppError("Only customer_name, customer_phone and shipping_address can be edited", 400);
  }
  for (const key of keys) {
    if (data[key] === null && key !== "customer_name") continue;
    if (typeof data[key] !== "string" || data[key].length > allowed[key] ||
        (key === "customer_name" && !data[key].trim())) {
      throw new AppError(`Invalid ${key}`, 400);
    }
  }
  if (!isEmployee(actor)) throw new AppError("Employee permission required", 403);
  id = parseInteger(id, "order id");
  const connection = await orderRepo.getConnection();
  try {
    await connection.beginTransaction();
    const order = await orderRepo.findOrderForUpdate(id, connection);
    if (!order) throw new AppError("Order not found", 404);
    if (!["PENDING", "CONFIRMED"].includes(order.status)) {
      throw new AppError("Terminal orders cannot be edited", 409);
    }
    await orderRepo.updateOrder(id, data, connection);
    const result = await orderRepo.findOrderById(id, connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteOrder(id, cancelReason, actor) {
  const order = await cancelOrder(id, cancelReason, actor);
  return { message: "Order cancelled successfully", order };
}
