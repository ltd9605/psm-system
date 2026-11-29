import { AppError } from "../utils/AppError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import {
  findCustomerByUsername,
  createCustomer,
  findEmployeeByUsername,
} from "./auth.repository.js";

const SALT_ROUNDS = 10;

export function getCurrentUser(user, account) {
  return { id: account.id, fullName: account.full_name, username: account.username,
    phone: account.phone, email: account.email, address: account.address, type: user.userType,
    ...(user.userType === "EMPLOYEE" && { role: user.role, roleId: account.role_id }) };
}

function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

export async function registerCustomer(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new AppError("Invalid customer data", 400);
  }
  const { fullName, username, password, phone, email, address } = data;

  if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 100) {
    throw new AppError("Full name must contain between 1 and 100 characters", 400);
  }
  if (typeof username !== "string" || !/^[A-Za-z0-9_.-]{3,50}$/.test(username) || username.toLowerCase() === "walkin-pos") {
    throw new AppError("Username must contain 3-50 letters, digits, dots, underscores or hyphens", 400);
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new AppError("Password must contain at least 8 characters and at most 72 UTF-8 bytes", 400);
  }
  if (typeof phone !== "string" || !/^\+?[0-9]{9,15}$/.test(phone)) {
    throw new AppError("Invalid phone number", 400);
  }
  if (email != null && (typeof email !== "string" || email.length > 255 ||
      (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
    throw new AppError("Invalid email", 400);
  }
  if (address != null && (typeof address !== "string" || address.length > 255)) {
    throw new AppError("Address must contain at most 255 characters", 400);
  }

  const existingCustomer = await findCustomerByUsername(username);

  if (existingCustomer) {
    throw new AppError("Username already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  let customerId;
  try {
    customerId = await createCustomer({
      fullName: fullName.trim(),
      username,
      password: hashedPassword,
      phone,
      email: email || null,
      address: address || null,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("Username already exists", 409);
    }
    throw error;
  }

  return {
    id: customerId,
    username,
  };
}

function validateLogin(username, password) {
  if (typeof username !== "string" || !username || typeof password !== "string" || !password) {
    throw new AppError("Username and password are required", 400);
  }
  if (username.length > 50 || Buffer.byteLength(password, "utf8") > 72) {
    throw new AppError("Invalid username or password length", 400);
  }
}

export async function loginCustomer(username, password) {
  validateLogin(username, password);

  const customer = await findCustomerByUsername(username);

  if (!customer || customer.status !== "ACTIVE" || customer.username?.toLowerCase() === "walkin-pos" ||
      typeof customer.password !== "string" || !customer.password) {
    throw new AppError("Invalid username or password", 401);
  }

  const passwordMatched = await bcrypt.compare(password, customer.password);

  if (!passwordMatched) {
    throw new AppError("Invalid username or password", 401);
  }

  const token = generateToken({
    userId: customer.id,
    userType: "CUSTOMER",
  });

  return {
    token,
    user: {
      id: customer.id,
      fullName: customer.full_name,
      username: customer.username,
      type: "CUSTOMER",
    },
  };
}

export async function loginEmployee(username, password) {
  validateLogin(username, password);

  const employee = await findEmployeeByUsername(username);

  if (!employee || typeof employee.password !== "string" || !employee.password) {
    throw new AppError("Invalid username or password", 401);
  }

  if (employee.status !== "ACTIVE") {
    throw new AppError("Employee account is inactive", 401);
  }
  if (!["ADMIN", "MANAGER", "EMPLOYEE"].includes(employee.role_name)) {
    throw new AppError("Employee role is not authorized", 403);
  }

  const passwordMatched = await bcrypt.compare(password, employee.password);

  if (!passwordMatched) {
    throw new AppError("Invalid username or password", 401);
  }

  const token = generateToken({
    userId: employee.id,
    userType: "EMPLOYEE",
    role: employee.role_name,
  });

  return {
    token,
    user: {
      id: employee.id,
      fullName: employee.full_name,
      username: employee.username,
      type: "EMPLOYEE",
      role: employee.role_name,
    },
  };
}
