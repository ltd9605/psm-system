import { AppError, normalizeAliases, parseInteger, validateListFilters } from "../utils/AppError.js";
import * as employeeRepo from "./employee.repository.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export async function getRoles() {
  return await employeeRepo.findRoles();
}

async function validateEmployeeRole(roleId) {
  const role = await employeeRepo.findRoleById(parseInteger(roleId, "role_id"));
  if (!role) throw new AppError("Role is not assignable to employees", 400);
  return role.id;
}

async function normalizeEmployee(data, creating) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new AppError("Invalid employee data", 400);
  }
  const { full_name, username, phone, email, password, status, role_id } = data;
  if (typeof full_name !== "string" || !full_name.trim() || full_name.length > 100) {
    throw new AppError("Invalid employee full_name", 400);
  }
  if (typeof username !== "string" || !/^[A-Za-z0-9_.-]{3,50}$/.test(username)) {
    throw new AppError("Invalid employee username", 400);
  }
  if (phone != null && phone !== "" && (typeof phone !== "string" || !/^\+?[0-9]{9,15}$/.test(phone))) {
    throw new AppError("Invalid employee phone", 400);
  }
  if (status !== undefined && !["ACTIVE", "INACTIVE"].includes(status)) {
    throw new AppError("Invalid employee status", 400);
  }
  const setsPassword = creating || (password !== undefined && password !== "");
  if (setsPassword &&
      (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72)) {
    throw new AppError("Password must contain at least 8 characters and at most 72 UTF-8 bytes", 400);
  }

  const normalizedEmail = normalizeEmployeeEmail(email);
  const roleId = await validateEmployeeRole(role_id);
  return {
    full_name: full_name.trim(), username, phone: phone ?? null, email: normalizedEmail,
    status, role_id: roleId,
    password: setsPassword ? await bcrypt.hash(password, SALT_ROUNDS) : undefined,
  };
}

function normalizeEmployeeEmail(email) {
  if (email === undefined || email === null) return email;
  if (typeof email !== "string") {
    throw new AppError("Invalid employee email", 400);
  }
  const value = email.trim();
  if (value.length > 255 || (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    throw new AppError("Invalid employee email", 400);
  }
  return value || null;
}

export async function getEmployees(filters = {}) {
  filters = normalizeAliases(filters, { role_id: "roleId" });
  validateListFilters(filters, { ids: ["roleId"], statuses: ["ACTIVE", "INACTIVE"] });
  return await employeeRepo.findEmployees(filters);
}

export async function getEmployeeById(id) {
  const employee = await employeeRepo.findEmployeeById(parseInteger(id, "employee id"));
  if (!employee) {
    throw new AppError("Employee not found", 404);
  }
  return employee;
}

export async function createEmployee(data) {
  const newId = await employeeRepo.createEmployee(await normalizeEmployee(data, true));
  return await getEmployeeById(newId);
}

export async function updateEmployee(id, data) {
  id = parseInteger(id, "employee id");
  const affectedRows = await employeeRepo.updateEmployee(id, await normalizeEmployee(data, false));
  if (affectedRows === 0) {
    throw new AppError("Employee not found or no changes made", 404);
  }
  return await getEmployeeById(id);
}

export async function deleteEmployee(id) {
  const affectedRows = await employeeRepo.softDeleteEmployee(parseInteger(id, "employee id"));
  if (affectedRows === 0) {
    throw new AppError("Employee not found", 404);
  }
  return { message: "Employee deleted (soft deleted) successfully" };
}
