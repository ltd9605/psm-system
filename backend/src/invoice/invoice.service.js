import { AppError, normalizeAliases, parseInteger, validateDateRange, validateListFilters } from "../utils/AppError.js";
import * as invoiceRepo from "./invoice.repository.js";

export async function getInvoices(filters = {}) {
  filters = normalizeAliases(filters, {
    order_id: "orderId", employee_id: "employeeId", start_date: "startDate", end_date: "endDate",
  });
  validateDateRange(filters);
  validateListFilters(filters, { ids: ["orderId", "employeeId"] });
  return await invoiceRepo.findInvoices(filters);
}

export async function getInvoiceById(id) {
  const invoice = await invoiceRepo.findInvoiceById(parseInteger(id, "invoice id"));
  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }
  return invoice;
}

export async function createInvoiceForOrder(order, employeeId, connection) {
  if (!connection || order.status !== "COMPLETED") {
    throw new AppError("Invoice requires a completed order transaction", 409);
  }
  if (!Number.isSafeInteger(Number(employeeId)) || Number(employeeId) <= 0) {
    throw new AppError("Invoice requires an authenticated employee", 403);
  }
  if (await invoiceRepo.findInvoiceByOrderId(order.id, connection)) {
    throw new AppError("Order already has an invoice", 409);
  }
  try {
    return await invoiceRepo.createInvoice({
      invoice_code: `INV-O${order.id}`,
      order_id: order.id,
      employee_id: employeeId,
      total_amount: order.total_amount,
    }, connection, order.completed_at);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("Invoice conflict; order completion was not applied", 409);
    }
    throw error;
  }
}

export async function createInvoice() {
  throw new AppError("Invoices are created only when completing an order", 405);
}

export async function updateInvoice() {
  throw new AppError("Invoices are read-only", 405);
}

export async function deleteInvoice() {
  throw new AppError("Invoice history cannot be deleted", 405);
}
